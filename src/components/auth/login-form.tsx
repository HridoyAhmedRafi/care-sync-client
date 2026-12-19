"use client"

import { AuthCard, AuthDivider, AuthShell } from "@/components/auth/auth-shell"
import { GoogleIcon } from "@/components/auth/google-icon"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { PasswordField } from "@/components/shared/password-field"
import { Spinner } from "@/components/shared/loading-state"
import { TextField } from "@/components/shared/text-field"
import { clearAccessToken, fetchAuthProviders } from "@/lib/api"
import {
  buildAuthPageUrl,
  getSafeNextPath,
  readAuthErrorFromQuery,
} from "@/lib/auth-redirect"
import { authClient } from "@/lib/auth-client"
import { AlertCircle, ArrowRight, Mail, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "sonner"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [googleEnabled, setGoogleEnabled] = useState<boolean | null>(null)

  useEffect(() => {
    let active = true
    const oauthError = readAuthErrorFromQuery()
    const reason =
      typeof window !== "undefined"
        ? new URL(window.location.href).searchParams.get("reason")
        : null
    if (reason === "session_expired") {
      const message = "Your session has expired. Please sign in again."
      queueMicrotask(() => {
        setError(message)
        toast.info("Session ended", { description: message })
      })
    }
    if (oauthError) {
      // The URL is cleaned on first read, so this intentionally does not use
      // the `active` guard: StrictMode re-runs the effect after cleanup.
      queueMicrotask(() => {
        setError(oauthError)
        toast.error("Google sign-in failed", { description: oauthError })
      })
    }
    fetchAuthProviders()
      .then((providers) => {
        if (active) setGoogleEnabled(providers.google)
      })
      .catch(() => {
        if (active) setGoogleEnabled(false)
      })
    return () => {
      active = false
    }
  }, [])

  const validate = () => {
    const nextErrors: { email?: string; password?: string } = {}
    if (!email.trim()) {
      nextErrors.email = "Enter your email address."
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = "Enter a valid email address."
    }
    if (!password) {
      nextErrors.password = "Enter your password."
    }
    setFieldErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    if (!validate()) return

    setSubmitting(true)
    try {
      const { error: authError } = await authClient.signIn.email({
        email: email.trim(),
        password,
      })

      if (authError) {
        const message =
          authError.message ?? "Unable to sign in. Check your credentials and try again."
        setError(message)
        toast.error("Sign in failed", { description: message })
        return
      }

      clearAccessToken()
      toast.success("Welcome back to CareSync")
      router.push(getSafeNextPath())
      router.refresh()
    } catch {
      const message = "Unable to reach the CareSync server. Please try again."
      setError(message)
      toast.error("Connection problem", { description: message })
    } finally {
      setSubmitting(false)
    }
  }

  const handleGoogleLogin = async () => {
    setError(null)
    setGoogleLoading(true)
    try {
      const nextPath = getSafeNextPath()
      const { error: authError } = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}${nextPath}`,
        errorCallbackURL: buildAuthPageUrl("/login", nextPath),
      })
      if (authError) {
        const message = authError.message ?? "Google sign-in failed. Please try again."
        setError(message)
        toast.error("Google sign-in failed", { description: message })
        setGoogleLoading(false)
      }
    } catch {
      const message = "Unable to start Google sign-in. Please try again."
      setError(message)
      toast.error("Connection problem", { description: message })
      setGoogleLoading(false)
    }
  }

  return (
    <AuthShell badge="Welcome back">
      <AuthCard>
        <div className="mb-6 space-y-2">
          <p className="text-[11px] font-bold tracking-[0.16em] text-primary uppercase">
            Sign in
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-[1.7rem]">
            Welcome back to CareSync
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Pick up where you left off — your care team and appointments are waiting.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <TextField
            id="login-email"
            label="Email address"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            icon={Mail}
            value={email}
            error={fieldErrors.email}
            onChange={(event) => {
              setEmail(event.target.value)
              if (fieldErrors.email) {
                setFieldErrors((previous) => ({ ...previous, email: undefined }))
              }
            }}
          />

          <PasswordField
            id="login-password"
            label="Password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            error={fieldErrors.password}
            onChange={(event) => {
              setPassword(event.target.value)
              if (fieldErrors.password) {
                setFieldErrors((previous) => ({ ...previous, password: undefined }))
              }
            }}
          />

          {error ? (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <Button type="submit" size="lg" className="mt-1 w-full" disabled={submitting}>
            {submitting ? (
              <>
                <Spinner className="size-4 [&>span:first-child]:border-white/25 [&>span:last-child]:border-t-white dark:[&>span:first-child]:border-brand-deep/25 dark:[&>span:last-child]:border-t-brand-deep" />
                Signing in...
              </>
            ) : (
              <>
                Sign in securely
                <ArrowRight />
              </>
            )}
          </Button>
        </form>

        <div className="my-5">
          <AuthDivider />
        </div>

        <div className="space-y-2">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full"
            onClick={handleGoogleLogin}
            disabled={googleLoading || googleEnabled !== true}
          >
            {googleLoading || googleEnabled === null ? (
              <>
                <Spinner className="size-4" />
                {googleLoading ? "Redirecting to Google..." : "Checking Google sign-in..."}
              </>
            ) : (
              <>
                <GoogleIcon className="size-4.5" />
                {googleEnabled ? "Continue with Google" : "Google sign-in not configured"}
              </>
            )}
          </Button>
          {googleEnabled === false ? (
            <p className="text-center text-xs leading-relaxed text-muted-foreground">
              Google sign-in is enabled automatically once the server has OAuth
              credentials configured.
            </p>
          ) : null}
        </div>

        <div className="mt-6 border-t border-border/60 pt-5 text-center text-sm text-muted-foreground">
          New to CareSync?{" "}
          <Link
            href="/register"
            className="font-semibold text-primary underline-offset-4 transition-colors hover:text-primary-strong hover:underline"
          >
            Create an account
          </Link>
        </div>
      </AuthCard>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5 text-primary" />
        Doctors and clinics are verified by an administrator before gaining access.
      </p>
    </AuthShell>
  )
}
