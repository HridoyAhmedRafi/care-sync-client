import { HealthAssistantChat } from "@/components/ai/health-assistant-chat";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  LockKeyhole,
  ShieldAlert,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "AI Health Assistant",
  description:
    "Ask general health questions, get cautious triage guidance and find verified CareSync departments and doctors.",
};

const trustNotes = [
  {
    icon: LockKeyhole,
    title: "Private by design",
    description:
      "AI requests go through the CareSync server only. The Gemini API key never reaches the browser, and chat messages are not saved to your account.",
  },
  {
    icon: Stethoscope,
    title: "Real CareSync listings",
    description:
      "Department and doctor recommendations come from active departments and approved, active doctors in the CareSync directory — never invented by the AI.",
  },
  {
    icon: ShieldAlert,
    title: "Emergencies",
    description:
      "The assistant cannot handle emergencies. For urgent symptoms, call your local emergency number or go to the nearest emergency department immediately.",
  },
];

export default function AiHealthAssistantPage() {
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-24 right-0 size-96 rounded-full bg-brand-mint/40 blur-3xl" />
        <div className="absolute top-40 -left-24 size-80 rounded-full bg-brand-sky/15 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <PageHeader
          eyebrow="CareSync AI"
          title="AI Health Assistant"
          description="Ask general health questions and get cautious education plus verified CareSync care options. The assistant does not diagnose conditions, prescribe or change medications, or handle emergencies."
          icon={Sparkles}
          actions={
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href="/doctors" />}
            >
              <Stethoscope />
              Find a specialist
            </Button>
          }
        />

        <HealthAssistantChat />

        <section aria-label="Important information about the AI Health Assistant">
          <div className="grid gap-4 md:grid-cols-3">
            {trustNotes.map((note) => {
              const Icon = note.icon;
              return (
                <Card key={note.title} className="rounded-3xl">
                  <CardHeader className="space-y-2.5">
                    <span className="inline-flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-soft to-accent text-primary-strong shadow-soft">
                      <Icon className="size-5" />
                    </span>
                    <CardTitle className="text-base">{note.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {note.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
