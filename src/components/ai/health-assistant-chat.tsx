"use client";

import { DepartmentIcon } from "@/components/catalog/department-icon";
import { DoctorCard } from "@/components/catalog/doctor-card";
import { Spinner } from "@/components/shared/loading-state";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ApiClientError } from "@/lib/api";
import { sendHealthAssistantMessage } from "@/lib/ai-health";
import { authClient } from "@/lib/auth-client";
import { getInitials } from "@/lib/format";
import type {
  AiChatHistoryMessage,
  AiDepartmentRecommendation,
  AiHealthAssistantRequest,
  AiHealthAssistantResponse,
} from "@/types/ai";
import { cn } from "cn";
import {
  AlertCircle,
  ArrowRight,
  Bot,
  Building2,
  HeartPulse,
  Info,
  LockKeyhole,
  MessageCircleQuestion,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  User,
} from "lucide-react";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

const MAX_MESSAGE_LENGTH = 2000;
const CLIENT_TIMEOUT_MS = 35_000;

const DEFAULT_DISCLAIMER =
  "CareSync AI provides general health education and triage guidance only. It cannot diagnose conditions, prescribe or change medications, or replace a licensed healthcare professional. Always consult a qualified doctor about your health, and seek emergency care for urgent symptoms.";

const SUGGESTED_QUESTIONS = [
  "I've had a mild headache for two days. What could it be and when should I see a doctor?",
  "How can I manage cold symptoms at home?",
  "Which specialist should I see for persistent knee pain?",
  "What questions should I ask my doctor about seasonal allergies?",
];

interface SessionUserSummary {
  name?: string | null;
  image?: string | null;
  role?: string;
  accountType?: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  isEmergency?: boolean;
  recommendations?: AiHealthAssistantResponse["recommendations"];
  disclaimer?: string;
}

function buildHistory(messages: ChatMessage[]): AiChatHistoryMessage[] {
  const eligible = messages.filter(
    (message) => message.content.trim().length > 0,
  );
  const selected: AiChatHistoryMessage[] = [];
  let totalLength = 0;

  for (
    let index = eligible.length - 1;
    index >= 0 && selected.length < 6;
    index -= 1
  ) {
    const item = eligible[index];
    if (!item) continue;
    const content = item.content.trim().slice(0, 1000);
    if (totalLength + content.length > 4000) break;
    selected.unshift({ role: item.role, content });
    totalLength += content.length;
  }

  return selected;
}

export function HealthAssistantChat() {
  const { data: session, isPending } = authClient.useSession();
  const sessionUser = session?.user as SessionUserSummary | undefined;
  const isPatient = sessionUser?.role === "user";

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [failedPayload, setFailedPayload] =
    useState<AiHealthAssistantRequest | null>(null);

  const sendingRef = useRef(false);
  const shouldRefocusRef = useRef(false);
  const idRef = useRef(0);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const nextMessageId = () => {
    idRef.current += 1;
    return `ai-message-${idRef.current}`;
  };

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [messages, isSending, error]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (
      !isSending &&
      shouldRefocusRef.current &&
      sessionUser &&
      isPatient
    ) {
      shouldRefocusRef.current = false;
      textareaRef.current?.focus();
    }
  }, [isSending, sessionUser, isPatient]);

  const runRequest = async (
    payload: AiHealthAssistantRequest,
    appendUserMessage: boolean,
  ) => {
    if (sendingRef.current) return;

    sendingRef.current = true;
    setIsSending(true);
    setError(null);
    setFailedPayload(null);

    if (appendUserMessage) {
      const userMessage: ChatMessage = {
        id: nextMessageId(),
        role: "user",
        content: payload.message,
      };
      setMessages((previous) => [...previous, userMessage]);
      setInput("");
    }

    const controller = new AbortController();
    abortRef.current = controller;
    let didTimeout = false;
    const timeoutId = window.setTimeout(() => {
      didTimeout = true;
      controller.abort();
    }, CLIENT_TIMEOUT_MS);

    try {
      const response = await sendHealthAssistantMessage(payload, {
        signal: controller.signal,
      });
      const assistantMessage: ChatMessage = {
        id: nextMessageId(),
        role: "assistant",
        content: response.reply,
        isEmergency: response.isEmergency,
        recommendations: response.recommendations,
        disclaimer: response.disclaimer || DEFAULT_DISCLAIMER,
      };
      setMessages((previous) => [...previous, assistantMessage]);
    } catch (caught) {
      const message = didTimeout
        ? "The assistant took too long to respond. Please try again."
        : caught instanceof ApiClientError
          ? caught.message
          : "Something went wrong while contacting the AI Health Assistant. Please try again.";
      setError(message);
      setFailedPayload(payload);
    } finally {
      window.clearTimeout(timeoutId);
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      sendingRef.current = false;
      shouldRefocusRef.current = true;
      setIsSending(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sendingRef.current) return;

    const trimmed = input.trim();
    if (!trimmed) {
      setError("Enter a health question or concern.");
      textareaRef.current?.focus();
      return;
    }
    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      setError(
        `Message must be at most ${MAX_MESSAGE_LENGTH} characters.`,
      );
      return;
    }

    const payload: AiHealthAssistantRequest = {
      message: trimmed,
      history: buildHistory(messages),
    };
    void runRequest(payload, true);
  };

  const handleRetry = () => {
    if (!failedPayload || sendingRef.current) return;
    void runRequest(failedPayload, false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      if (!sendingRef.current) {
        event.currentTarget.form?.requestSubmit();
      }
    }
  };

  const handleSuggestion = (question: string) => {
    if (sendingRef.current) return;
    setInput(question);
    setError(null);
    textareaRef.current?.focus();
  };

  if (isPending) {
    return (
      <Card className="rounded-[2rem] border-primary/15 shadow-soft">
        <CardContent
          role="status"
          aria-live="polite"
          className="flex flex-col items-center justify-center gap-3 py-14 text-center"
        >
          <Spinner className="size-6" />
          <p className="text-sm font-medium text-muted-foreground">
            Checking your session...
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!sessionUser) {
    return (
      <Card className="rounded-[2rem] border-primary/15 shadow-soft">
        <CardHeader className="space-y-3">
          <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-soft to-accent text-primary-strong shadow-soft">
            <LockKeyhole className="size-5.5" />
          </span>
          <div className="space-y-1.5">
            <CardTitle className="text-xl">
              Sign in to use the AI Health Assistant
            </CardTitle>
            <CardDescription className="max-w-2xl leading-relaxed">
              The assistant is available to signed-in CareSync patients. Sign in
              with your patient account to ask general health questions and see
              verified CareSync care options.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-border/70 bg-muted/20 p-4">
              <ShieldCheck className="size-5 text-primary" />
              <p className="mt-2 text-sm font-bold text-foreground">
                Private by design
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Requests go through the CareSync server only and chats are not
                saved to your account.
              </p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-muted/20 p-4">
              <Stethoscope className="size-5 text-primary" />
              <p className="mt-2 text-sm font-bold text-foreground">
                Real care options
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Recommendations come from active departments and verified
                doctors in the CareSync directory.
              </p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-muted/20 p-4">
              <ShieldAlert className="size-5 text-destructive" />
              <p className="mt-2 text-sm font-bold text-foreground">
                Not for emergencies
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                For urgent symptoms, contact local emergency services
                immediately.
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              nativeButton={false}
              render={<Link href="/login?next=%2Fai-health-assistant" />}
            >
              <User />
              Sign in
            </Button>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/register" />}
            >
              Create patient account
              <ArrowRight />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!isPatient) {
    return (
      <Card className="rounded-[2rem] border-primary/15 shadow-soft">
        <CardHeader className="space-y-3">
          <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-warning/15 text-warning">
            <ShieldAlert className="size-5.5" />
          </span>
          <div className="space-y-1.5">
            <CardTitle className="text-xl">
              Available for patient accounts
            </CardTitle>
            <CardDescription className="max-w-2xl leading-relaxed">
              The AI Health Assistant is available to CareSync patient accounts
              only. Doctor, clinic and administrator accounts cannot use this
              feature.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <Button
            nativeButton={false}
            render={<Link href="/dashboard" />}
          >
            Open dashboard
            <ArrowRight />
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden rounded-[2rem] border-primary/15 shadow-soft">
      <CardHeader className="border-b border-border/60 bg-gradient-to-r from-primary-soft/60 via-card to-card">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-teal to-primary-strong text-white shadow-soft dark:text-brand-deep">
              <Bot className="size-5" />
            </span>
            <div>
              <CardTitle className="flex flex-wrap items-center gap-2 text-lg">
                CareSync AI Health Assistant
                <Badge variant="info">General guidance</Badge>
              </CardTitle>
              <CardDescription>
                Ask a general health question and get cautious education plus
                verified CareSync care options.
              </CardDescription>
            </div>
          </div>
          <Badge variant="success" className="w-fit gap-1.5">
            <ShieldCheck className="size-3.5" />
            Patient access
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="border-b border-border/60 bg-card px-4 py-3 sm:px-6">
          <Alert variant="info">
            <Info />
            <AlertTitle>General health information only</AlertTitle>
            <AlertDescription>
              {DEFAULT_DISCLAIMER} If you think you may be having a medical
              emergency, call your local emergency number immediately.
            </AlertDescription>
          </Alert>
        </div>

        <div
          ref={scrollRef}
          role="log"
          aria-live="polite"
          aria-relevant="additions text"
          aria-busy={isSending}
          className="max-h-[min(60vh,620px)] min-h-[340px] space-y-6 overflow-y-auto px-4 py-5 sm:px-6"
        >
          {messages.length === 0 && !isSending ? (
            <EmptyChat onSelect={handleSuggestion} disabled={isSending} />
          ) : null}

          {messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              user={sessionUser}
            />
          ))}

          {isSending ? <ThinkingBubble /> : null}

          {error ? (
            <ChatError
              message={error}
              onRetry={failedPayload ? handleRetry : undefined}
              retrying={isSending}
            />
          ) : null}
        </div>

        <form
          onSubmit={handleSubmit}
          aria-busy={isSending}
          className="border-t border-border/60 bg-muted/20 px-4 py-4 sm:px-6"
        >
          <div className="space-y-2">
            <label htmlFor="ai-health-message" className="sr-only">
              Your health question
            </label>
            <Textarea
              id="ai-health-message"
              ref={textareaRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={MAX_MESSAGE_LENGTH}
              rows={2}
              placeholder="Describe your symptoms or ask a general health question..."
              disabled={isSending}
              aria-describedby="ai-health-message-help"
              className="min-h-20 resize-none bg-card"
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p
                id="ai-health-message-help"
                className="text-xs leading-relaxed text-muted-foreground"
              >
                Press Enter to send, Shift + Enter for a new line. Do not share
                personal identifying information.
              </p>
              <div className="flex items-center justify-end gap-3">
                <span className="text-xs tabular-nums text-muted-foreground">
                  {input.length}/{MAX_MESSAGE_LENGTH}
                </span>
                <Button
                  type="submit"
                  disabled={isSending || input.trim().length === 0}
                  className="min-w-28"
                >
                  {isSending ? (
                    <>
                      <Spinner className="size-4" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send />
                      Send
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function EmptyChat({
  onSelect,
  disabled,
}: {
  onSelect: (question: string) => void;
  disabled: boolean;
}) {
  return (
    <div className="mx-auto max-w-2xl space-y-5 py-2 text-center">
      <div className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-soft to-accent text-primary-strong shadow-soft">
        <HeartPulse className="size-6" />
      </div>
      <div className="space-y-1.5">
        <h2 className="text-lg font-extrabold tracking-tight text-foreground">
          How can we help you understand your health?
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Share a symptom or general health question. The assistant offers
          education and triage guidance, not a diagnosis, and can point you to
          verified CareSync departments and doctors.
        </p>
      </div>
      <div>
        <p className="text-[11px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
          Suggested questions
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {SUGGESTED_QUESTIONS.map((question) => (
            <button
              key={question}
              type="button"
              onClick={() => onSelect(question)}
              disabled={disabled}
              className="group flex items-start gap-2.5 rounded-2xl border border-border/70 bg-card/80 p-3 text-left text-sm leading-relaxed text-foreground transition-all outline-none hover:border-primary/35 hover:bg-primary-soft/50 focus-visible:ring-4 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <MessageCircleQuestion className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>{question}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function MessageBubble({
  message,
  user,
}: {
  message: ChatMessage;
  user: SessionUserSummary;
}) {
  if (message.role === "user") {
    return (
      <div
        className="flex justify-end gap-2.5"
        data-chat-message="user"
      >
        <div
          className="max-w-[88%] rounded-2xl rounded-br-md bg-gradient-to-br from-primary to-primary-strong px-4 py-3 text-sm leading-relaxed break-words whitespace-pre-wrap text-primary-foreground shadow-soft sm:max-w-[80%]"
          data-chat-user-text
        >
          {message.content}
        </div>
        <Avatar className="mt-0.5 hidden size-8 shrink-0 sm:inline-flex">
          {user.image ? (
            <AvatarImage src={user.image} alt={user.name ?? "Patient"} />
          ) : null}
          <AvatarFallback className="bg-gradient-to-br from-brand-teal to-primary-strong text-[11px] font-bold text-white dark:text-brand-deep">
            {getInitials(user.name)}
          </AvatarFallback>
        </Avatar>
      </div>
    );
  }

  const recommendations = message.recommendations;
  const departments = recommendations?.departments ?? [];
  const doctors = recommendations?.doctors ?? [];
  const hasRecommendations =
    !message.isEmergency && (departments.length > 0 || doctors.length > 0);

  return (
    <div
      className="flex items-start gap-2.5 sm:gap-3.5"
      data-chat-message="assistant"
      data-chat-emergency={message.isEmergency ? "true" : undefined}
    >
      <span
        className={cn(
          "mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl shadow-soft",
          message.isEmergency
            ? "bg-destructive/12 text-destructive"
            : "bg-gradient-to-br from-brand-teal to-primary-strong text-white dark:text-brand-deep",
        )}
      >
        {message.isEmergency ? (
          <ShieldAlert className="size-4.5" />
        ) : (
          <Bot className="size-4.5" />
        )}
      </span>
      <div className="min-w-0 flex-1 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-foreground">CareSync AI</span>
          {message.isEmergency ? (
            <Badge variant="destructive">Emergency guidance</Badge>
          ) : (
            <Badge variant="secondary">General guidance</Badge>
          )}
        </div>

        {message.isEmergency ? (
          <Alert variant="destructive">
            <ShieldAlert />
            <AlertTitle>Seek emergency care now</AlertTitle>
            <AlertDescription className="whitespace-pre-wrap" data-chat-reply>
              {message.content}
            </AlertDescription>
          </Alert>
        ) : (
          <div
            className="rounded-2xl rounded-tl-md border border-border/70 bg-card px-4 py-3.5 text-sm leading-relaxed break-words whitespace-pre-wrap text-foreground shadow-2xs"
            data-chat-reply
          >
            {message.content}
          </div>
        )}

        {hasRecommendations ? (
          <div
            className="space-y-3 rounded-2xl border border-primary/15 bg-gradient-to-br from-primary-soft/45 via-card to-card p-4 shadow-2xs"
            data-chat-recommendations
          >
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Stethoscope className="size-4 text-primary" />
                <h3 className="text-sm font-bold tracking-tight text-foreground">
                  CareSync care options
                </h3>
              </div>
              <Badge variant="success" className="w-fit">
                Verified directory listings
              </Badge>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              These real CareSync listings are separate from the AI&apos;s
              general guidance. Availability, fees and appointment times are
              not reserved or guaranteed by the assistant.
            </p>

            {departments.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {departments.map((department) => (
                  <DepartmentRecommendationCard
                    key={department.id}
                    department={department}
                  />
                ))}
              </div>
            ) : null}

            {doctors.length > 0 ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    Verified doctors
                  </h4>
                  <Link
                    href="/doctors"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    Browse all
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {doctors.map((doctor) => (
                    <DoctorCard key={doctor.id} doctor={doctor} />
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        {message.disclaimer ? (
          <p
            className="text-[11px] leading-relaxed text-muted-foreground"
            data-chat-disclaimer
          >
            {message.disclaimer}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function DepartmentRecommendationCard({
  department,
}: {
  department: AiDepartmentRecommendation;
}) {
  return (
    <Link
      href={`/doctors?department=${encodeURIComponent(department.slug)}`}
      className="group flex items-start gap-3 rounded-2xl border border-border/70 bg-card p-3.5 shadow-2xs transition-all outline-none hover:border-primary/35 hover:shadow-soft focus-visible:ring-4 focus-visible:ring-primary/20"
    >
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-soft to-accent text-primary-strong">
        <DepartmentIcon icon={department.icon} className="size-5" />
      </span>
      <span className="min-w-0 flex-1 space-y-1">
        <span className="flex items-center justify-between gap-2">
          <span className="truncate text-sm font-bold text-foreground">
            {department.name}
          </span>
          <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
        </span>
        <span className="line-clamp-2 block text-xs leading-relaxed text-muted-foreground">
          {department.description}
        </span>
        <span className="flex flex-wrap gap-1.5 pt-0.5">
          <Badge variant="secondary" className="font-medium">
            <Stethoscope />
            {department.doctorCount}{" "}
            {department.doctorCount === 1 ? "doctor" : "doctors"}
          </Badge>
          <Badge variant="secondary" className="font-medium">
            <Building2 />
            {department.clinicCount}{" "}
            {department.clinicCount === 1 ? "clinic" : "clinics"}
          </Badge>
        </span>
      </span>
    </Link>
  );
}

function ThinkingBubble() {
  return (
    <div
      className="flex items-start gap-2.5 sm:gap-3.5"
      role="status"
      aria-live="polite"
      data-chat-loading
    >
      <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-teal to-primary-strong text-white shadow-soft dark:text-brand-deep">
        <Bot className="size-4.5" />
      </span>
      <div className="flex items-center gap-2.5 rounded-2xl rounded-tl-md border border-border/70 bg-card px-4 py-3 text-sm text-muted-foreground shadow-2xs">
        <Spinner className="size-4" />
        <span>CareSync AI is reviewing your question...</span>
      </div>
    </div>
  );
}

function ChatError({
  message,
  onRetry,
  retrying,
}: {
  message: string;
  onRetry?: () => void;
  retrying: boolean;
}) {
  return (
    <Alert variant="destructive" data-chat-error>
      <AlertCircle />
      <AlertTitle>Unable to get a response</AlertTitle>
      <AlertDescription className="space-y-3">
        <p>{message}</p>
        {onRetry ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onRetry}
            disabled={retrying}
          >
            <RefreshCw />
            Retry
          </Button>
        ) : null}
      </AlertDescription>
    </Alert>
  );
}
