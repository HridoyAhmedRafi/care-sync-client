"use client"

import { ErrorState } from "@/components/shared/error-state"
import { Spinner } from "@/components/shared/loading-state"
import { PaymentStatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ApiClientError } from "@/lib/api"
import {
  formatDateTime,
  formatPaymentAmount,
  formatTimeRange,
} from "@/lib/format"
import {
  downloadPaymentReceipt,
  fetchCheckoutSessionStatus,
} from "@/lib/payments"
import type { CheckoutSessionResult } from "@/types/payments"
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Download,
  RefreshCw,
  TimerOff,
  XCircle,
} from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "sonner"

type PaymentResultMode = "success" | "cancel" | "failure"

const MAX_POLLS = 8
const POLL_INTERVAL_MS = 4000

function ResultShell({
  tone,
  icon: Icon,
  eyebrow,
  title,
  description,
  children,
}: {
  tone: "success" | "warning" | "danger" | "neutral"
  icon: typeof CheckCircle2
  eyebrow: string
  title: string
  description: string
  children?: React.ReactNode
}) {
  const toneClasses =
    tone === "success"
      ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
      : tone === "warning"
        ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
        : tone === "danger"
          ? "bg-destructive/12 text-destructive"
          : "bg-primary-soft text-primary-strong"

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <Card className="rounded-3xl">
        <CardHeader className="gap-4">
          <span
            className={`inline-flex size-14 items-center justify-center rounded-2xl ${toneClasses}`}
          >
            <Icon className="size-7" />
          </span>
          <div className="space-y-1.5">
            <p className="text-xs font-bold tracking-[0.14em] text-primary-strong uppercase">
              {eyebrow}
            </p>
            <CardTitle className="text-2xl">{title}</CardTitle>
            <CardDescription className="text-sm leading-relaxed">
              {description}
            </CardDescription>
          </div>
        </CardHeader>
        {children ? <CardContent className="space-y-5">{children}</CardContent> : null}
      </Card>
    </div>
  )
}

function AppointmentSummary({ result }: { result: CheckoutSessionResult }) {
  const { appointment, transaction } = result
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
        <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
          Appointment reference
        </p>
        <p className="mt-1 font-mono text-sm font-bold text-primary-strong">
          {appointment.code}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {appointment.providerName}
        </p>
      </div>
      <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
        <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
          Amount
        </p>
        <p className="mt-1 text-sm font-bold text-foreground">
          {formatPaymentAmount(transaction.amount, transaction.currency)}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Transaction {transaction.code}
        </p>
      </div>
      <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
        <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
          Appointment schedule
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-foreground">
          <CalendarDays className="size-3.5 text-primary" />
          {appointment.date}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {formatTimeRange(appointment.startTime, appointment.endTime)}
        </p>
      </div>
      <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
        <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
          Payment status
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <PaymentStatusBadge status={transaction.status} />
          <span className="text-xs text-muted-foreground">
            {appointment.status === "cancelled"
              ? "Appointment cancelled"
              : `Appointment ${appointment.status}`}
          </span>
        </div>
      </div>
    </div>
  )
}

export function PaymentResult({ mode }: { mode: PaymentResultMode }) {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id")
  const [result, setResult] = useState<CheckoutSessionResult | null>(null)
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [pollCount, setPollCount] = useState(0)
  const [downloading, setDownloading] = useState(false)

  const requestKey = sessionId ? `${sessionId}|${refreshKey}` : "none"
  const loading = Boolean(sessionId) && loadedKey !== requestKey

  useEffect(() => {
    if (!sessionId) return
    let active = true
    fetchCheckoutSessionStatus(sessionId)
      .then((data) => {
        if (!active) return
        setResult(data)
        setError(null)
        setLoadedKey(requestKey)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Unable to verify the payment status."
        )
        setLoadedKey(requestKey)
      })
    return () => {
      active = false
    }
  }, [sessionId, refreshKey, requestKey])

  const transactionStatus = result?.transaction.status
  const shouldPoll =
    mode === "success" &&
    transactionStatus === "unpaid" &&
    pollCount < MAX_POLLS &&
    loadedKey === requestKey

  useEffect(() => {
    if (!shouldPoll) return
    const timer = window.setTimeout(() => {
      setPollCount((count) => count + 1)
      setRefreshKey((key) => key + 1)
    }, POLL_INTERVAL_MS)
    return () => window.clearTimeout(timer)
  }, [shouldPoll, pollCount])

  const refresh = () => {
    setPollCount(0)
    setRefreshKey((key) => key + 1)
  }

  const handleDownloadReceipt = async () => {
    if (!result) return
    setDownloading(true)
    try {
      await downloadPaymentReceipt(result.transaction.id, result.transaction.code)
      toast.success("Receipt downloaded", {
        description: `${result.transaction.code} receipt was saved to your device.`,
      })
    } catch (err) {
      toast.error("Unable to download receipt", {
        description:
          err instanceof ApiClientError
            ? err.message
            : "Please try again in a moment.",
      })
    } finally {
      setDownloading(false)
    }
  }

  const actions = (
    <div className="flex flex-wrap items-center gap-2">
      <Button nativeButton={false} render={<Link href="/appointments" />}>
        <CalendarDays />
        Back to my appointments
      </Button>
      {sessionId ? (
        <Button variant="outline" onClick={refresh} disabled={loading}>
          <RefreshCw className={loading ? "animate-spin" : undefined} />
          Refresh status
        </Button>
      ) : null}
    </div>
  )

  const statusLine = result ? (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border/60 bg-card px-3.5 py-2.5 text-xs text-muted-foreground">
      <PaymentStatusBadge status={result.transaction.status} />
      {result.transaction.status === "paid" && result.transaction.paidAt
        ? `Verified paid on ${formatDateTime(result.transaction.paidAt)}`
        : result.transaction.status === "expired" && result.transaction.expiredAt
          ? `Expired on ${formatDateTime(result.transaction.expiredAt)}`
          : result.transaction.status === "failed" && result.transaction.failedAt
            ? `Failed on ${formatDateTime(result.transaction.failedAt)}`
            : "Awaiting Stripe confirmation"}
    </div>
  ) : null

  if (loading && !result) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <Card className="rounded-3xl">
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <Spinner className="size-6" />
            <p className="text-sm font-semibold text-foreground">
              Verifying your payment status...
            </p>
            <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
              CareSync checks the verified Stripe status on the server. Browser
              redirects never mark a payment as successful.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error && !result) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-4">
        <ErrorState
          title="Unable to verify payment status"
          message={error}
          onRetry={refresh}
        />
        <div className="flex justify-center">
          <Button nativeButton={false} render={<Link href="/appointments" />}>
            <CalendarDays />
            Back to my appointments
          </Button>
        </div>
      </div>
    )
  }

  if (mode === "success") {
    if (!sessionId) {
      return (
        <ResultShell
          tone="warning"
          icon={AlertTriangle}
          eyebrow="Payment status"
          title="Payment reference missing"
          description="This page needs the Stripe checkout session reference to verify a payment. Open your appointments to check the confirmed payment status."
        >
          <div className="flex justify-center sm:justify-start">{actions}</div>
        </ResultShell>
      )
    }

    if (!result) return null

    if (result.transaction.status === "paid") {
      return (
        <ResultShell
          tone="success"
          icon={CheckCircle2}
          eyebrow="Payment successful"
          title="Payment confirmed"
          description="Stripe has verified your payment and your appointment is marked as paid. Keep the receipt for your records."
        >
          <AppointmentSummary result={result} />
          {statusLine}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              onClick={() => void handleDownloadReceipt()}
              disabled={downloading}
            >
              {downloading ? (
                <RefreshCw className="animate-spin" />
              ) : (
                <Download />
              )}
              Download receipt
            </Button>
            {actions}
          </div>
        </ResultShell>
      )
    }

    if (result.transaction.status === "unpaid") {
      return (
        <ResultShell
          tone="warning"
          icon={Clock3}
          eyebrow="Payment processing"
          title="Waiting for Stripe confirmation"
          description="Your checkout is complete, but Stripe has not confirmed the payment yet. This can take a few moments for some payment methods. This page will check again automatically — your appointment is not marked as paid until Stripe verifies it."
        >
          <AppointmentSummary result={result} />
          {statusLine}
          {pollCount >= MAX_POLLS ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/8 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
              Stripe is still confirming this payment. You can safely leave this
              page; check your appointment or payment history later for the final
              verified status.
            </div>
          ) : (
            <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-2.5 text-xs text-muted-foreground">
              Automatic status check in progress...{" "}
              <button
                type="button"
                onClick={refresh}
                className="font-semibold text-primary-strong underline-offset-2 hover:underline"
              >
                Check now
              </button>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        </ResultShell>
      )
    }

    if (result.transaction.status === "failed") {
      return (
        <ResultShell
          tone="danger"
          icon={XCircle}
          eyebrow="Payment failed"
          title="Payment was not completed"
          description="Stripe reported that this payment attempt failed. No verified payment was recorded and your appointment remains unpaid."
        >
          <AppointmentSummary result={result} />
          {statusLine}
          {result.transaction.failureReason ? (
            <div className="rounded-xl border border-destructive/25 bg-destructive/6 px-3.5 py-3 text-xs text-muted-foreground">
              <span className="font-semibold text-destructive">Reason:</span>{" "}
              {result.transaction.failureReason}
            </div>
          ) : null}
          <p className="text-xs leading-relaxed text-muted-foreground">
            You can retry from My appointments while the payment window is still
            open.
          </p>
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        </ResultShell>
      )
    }

    return (
      <ResultShell
        tone="neutral"
        icon={TimerOff}
        eyebrow="Payment expired"
        title="The payment window expired"
        description="This checkout session is no longer active. If the 15-minute window passed without a verified payment, the appointment was cancelled automatically and the slot released."
      >
        <AppointmentSummary result={result} />
        {statusLine}
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      </ResultShell>
    )
  }

  if (mode === "cancel") {
    if (!sessionId) {
      return (
        <ResultShell
          tone="neutral"
          icon={CreditCard}
          eyebrow="Checkout cancelled"
          title="Payment was cancelled"
          description="No payment was taken. Return to your appointments to review the payment deadline and retry while time remains."
        >
          <div className="flex justify-center sm:justify-start">{actions}</div>
        </ResultShell>
      )
    }

    if (!result) return null

    if (result.transaction.status === "paid") {
      return (
        <ResultShell
          tone="success"
          icon={CheckCircle2}
          eyebrow="Payment already completed"
          title="This payment is already confirmed"
          description="Stripe has already verified this payment, so your appointment is marked as paid even though the checkout page was closed."
        >
          <AppointmentSummary result={result} />
          {statusLine}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              onClick={() => void handleDownloadReceipt()}
              disabled={downloading}
            >
              {downloading ? (
                <RefreshCw className="animate-spin" />
              ) : (
                <Download />
              )}
              Download receipt
            </Button>
            {actions}
          </div>
        </ResultShell>
      )
    }

    return (
      <ResultShell
        tone="warning"
        icon={CreditCard}
        eyebrow="Checkout cancelled"
        title="Payment was not completed"
        description="No verified payment was recorded. Your appointment remains unpaid, and you can retry before the 15-minute payment window closes. Cancelling checkout does not reset or extend the deadline."
      >
        <AppointmentSummary result={result} />
        {statusLine}
        {result.appointment.paymentDeadline &&
        result.transaction.status === "unpaid" ? (
          <p className="text-xs text-muted-foreground">
            Payment deadline: {formatDateTime(result.appointment.paymentDeadline)}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      </ResultShell>
    )
  }

  // Failure page
  if (!sessionId) {
    return (
      <ResultShell
        tone="danger"
        icon={XCircle}
        eyebrow="Payment failed"
        title="Payment was not completed"
        description="We could not find a checkout session reference. No verified payment is recorded from this page — check your appointments to see the real payment status and retry if time remains."
      >
        <div className="flex justify-center sm:justify-start">{actions}</div>
      </ResultShell>
    )
  }

  if (!result) return null

  if (result.transaction.status === "paid") {
    return (
      <ResultShell
        tone="success"
        icon={CheckCircle2}
        eyebrow="Payment already completed"
        title="This payment is already confirmed"
        description="Stripe has verified this payment, so your appointment is marked as paid."
      >
        <AppointmentSummary result={result} />
        {statusLine}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={() => void handleDownloadReceipt()}
            disabled={downloading}
          >
            {downloading ? <RefreshCw className="animate-spin" /> : <Download />}
            Download receipt
          </Button>
          {actions}
        </div>
      </ResultShell>
    )
  }

  if (result.transaction.status === "expired") {
    return (
      <ResultShell
        tone="neutral"
        icon={TimerOff}
        eyebrow="Payment expired"
        title="The payment window expired"
        description="This checkout session expired without a verified payment. Unpaid appointments are cancelled automatically after the 15-minute window and the slot is released."
      >
        <AppointmentSummary result={result} />
        {statusLine}
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      </ResultShell>
    )
  }

  return (
    <ResultShell
      tone="danger"
      icon={XCircle}
      eyebrow="Payment failed"
      title="Payment was not completed"
      description="Stripe did not confirm a successful payment for this attempt. No verified payment was recorded and your appointment remains unpaid. You can retry from My appointments while the payment window is still open."
    >
      <AppointmentSummary result={result} />
      {statusLine}
      {result.transaction.failureReason ? (
        <div className="rounded-xl border border-destructive/25 bg-destructive/6 px-3.5 py-3 text-xs text-muted-foreground">
          <span className="font-semibold text-destructive">Reason:</span>{" "}
          {result.transaction.failureReason}
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">{actions}</div>
    </ResultShell>
  )
}
