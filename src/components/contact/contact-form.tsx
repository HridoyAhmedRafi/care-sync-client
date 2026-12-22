"use client"

import { TextField } from "@/components/shared/text-field"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ApiClientError } from "@/lib/api"
import { submitSupportTicket } from "@/lib/support"
import type { SupportTicket } from "@/types/support"
import { cn } from "cn"
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Mail,
  MessageSquareText,
  Send,
  UserRound,
} from "lucide-react"
import { useState, type ChangeEvent, type FormEvent } from "react"

interface ContactFormValues {
  name: string
  email: string
  subject: string
  message: string
}

type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>

const INITIAL_VALUES: ContactFormValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateContactForm(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {}

  if (values.name.length < 2) {
    errors.name = "Enter your name (at least 2 characters)."
  } else if (values.name.length > 120) {
    errors.name = "Name must be at most 120 characters."
  }

  if (!EMAIL_PATTERN.test(values.email)) {
    errors.email = "Enter a valid email address."
  } else if (values.email.length > 254) {
    errors.email = "Email must be at most 254 characters."
  }

  if (values.subject.length < 3) {
    errors.subject = "Enter a subject (at least 3 characters)."
  } else if (values.subject.length > 160) {
    errors.subject = "Subject must be at most 160 characters."
  }

  if (values.message.length < 10) {
    errors.message = "Tell us a little more (at least 10 characters)."
  } else if (values.message.length > 4000) {
    errors.message = "Message must be at most 4000 characters."
  }

  return errors
}

export function ContactForm() {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES)
  const [errors, setErrors] = useState<ContactFormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [ticket, setTicket] = useState<SupportTicket | null>(null)

  const handleFieldChange =
    (field: keyof ContactFormValues) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value
      setValues((current) => ({ ...current, [field]: value }))
      setErrors((current) => {
        if (!current[field]) return current
        const next = { ...current }
        delete next[field]
        return next
      })
    }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed: ContactFormValues = {
      name: values.name.trim(),
      email: values.email.trim(),
      subject: values.subject.trim(),
      message: values.message.trim(),
    }
    const nextErrors = validateContactForm(trimmed)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setServerError(null)
      return
    }

    setSubmitting(true)
    setServerError(null)
    setTicket(null)
    try {
      const created = await submitSupportTicket(trimmed)
      setTicket(created)
      setValues(INITIAL_VALUES)
      setErrors({})
    } catch (error) {
      setServerError(
        error instanceof ApiClientError
          ? error.message
          : "We couldn't submit your message. Please try again.",
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={submitting}
      className="space-y-5"
    >
      {ticket ? (
        <Alert variant="success" className="rounded-2xl">
          <CheckCircle2 />
          <AlertTitle>Support ticket created</AlertTitle>
          <AlertDescription className="mt-1 space-y-1">
            <p>
              Your reference is{" "}
              <span className="font-mono font-semibold">{ticket.code}</span>. Keep it
              handy — our support team will reply to the email address you provided.
            </p>
          </AlertDescription>
        </Alert>
      ) : null}

      {serverError ? (
        <Alert variant="destructive" className="rounded-2xl">
          <AlertCircle />
          <AlertTitle>We couldn&apos;t submit your message</AlertTitle>
          <AlertDescription className="mt-1">{serverError}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="contact-name"
          name="name"
          label="Name"
          icon={UserRound}
          autoComplete="name"
          placeholder="Your full name"
          value={values.name}
          onChange={handleFieldChange("name")}
          error={errors.name}
          disabled={submitting}
          maxLength={120}
        />
        <TextField
          id="contact-email"
          name="email"
          type="email"
          label="Email"
          icon={Mail}
          autoComplete="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={handleFieldChange("email")}
          error={errors.email}
          disabled={submitting}
          maxLength={254}
        />
      </div>

      <TextField
        id="contact-subject"
        name="subject"
        label="Subject"
        icon={ClipboardList}
        placeholder="e.g. Appointment question, account help or feedback"
        value={values.subject}
        onChange={handleFieldChange("subject")}
        error={errors.subject}
        disabled={submitting}
        maxLength={160}
      />

      <div className="space-y-1.5">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea
          id="contact-message"
          name="message"
          rows={6}
          placeholder="Tell us how we can help. Include any relevant booking or account details, but never share passwords or full payment card numbers."
          value={values.message}
          onChange={handleFieldChange("message")}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={
            errors.message ? "contact-message-error" : "contact-message-hint"
          }
          disabled={submitting}
          maxLength={4000}
          className={cn(
            errors.message &&
              "border-destructive/60 focus-visible:border-destructive focus-visible:ring-destructive/12",
          )}
        />
        {errors.message ? (
          <p
            id="contact-message-error"
            role="alert"
            className="flex items-center gap-1.5 text-xs font-medium text-destructive"
          >
            <AlertCircle className="size-3.5 shrink-0" />
            {errors.message}
          </p>
        ) : (
          <p
            id="contact-message-hint"
            className="text-xs leading-relaxed text-muted-foreground"
          >
            Submitting this form creates a support ticket in the CareSync support queue.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MessageSquareText className="size-3.5 shrink-0 text-primary" />
          Please don&apos;t use this form for medical emergencies.
        </p>
        <Button type="submit" disabled={submitting} className="sm:min-w-52">
          {submitting ? (
            <Loader2 className="animate-spin" />
          ) : (
            <Send />
          )}
          {submitting ? "Submitting ticket..." : "Submit support ticket"}
        </Button>
      </div>
    </form>
  )
}
