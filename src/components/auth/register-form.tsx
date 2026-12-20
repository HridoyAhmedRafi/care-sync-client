"use client"

import { AuthCard, AuthDivider, AuthShell } from "@/components/auth/auth-shell"
import { GoogleIcon } from "@/components/auth/google-icon"
import { ApprovalStatusBadge, RoleBadge } from "@/components/shared/status-badge"
import { ImageUploadField } from "@/components/shared/image-upload-field"
import { Spinner } from "@/components/shared/loading-state"
import { PasswordField } from "@/components/shared/password-field"
import { TextField } from "@/components/shared/text-field"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { ApiClientError, clearAccessToken, fetchAuthProviders } from "@/lib/api"
import {
  buildAuthPageUrl,
  getSafeNextPath,
  readAuthErrorFromQuery,
} from "@/lib/auth-redirect"
import { authClient } from "@/lib/auth-client"
import { readFileAsDataUrl, uploadImageFile } from "@/lib/image-upload"
import {
  getSignupPasswordError,
  SIGNUP_PASSWORD_MIN_LENGTH,
} from "@/lib/password-validation"
import type { AccountType } from "@/types/auth"
import { cn } from "cn"
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock3,
  Info,
  Mail,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { toast } from "sonner"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const ACCOUNT_TYPES: Array<{
  value: AccountType
  title: string
  icon: typeof UserRound
}> = [
  {
    value: "patient",
    title: "Patient",
    icon: UserRound,
  },
  {
    value: "doctor",
    title: "Doctor / Clinic",
    icon: Stethoscope,
  },
]

interface FieldErrors {
  name?: string
  email?: string
  password?: string
  image?: string
}

interface RegisteredAccount {
  name: string
  email: string
  imageUrl: string
  accountType: AccountType
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).slice(0, 2)
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "CS"
}

function getPasswordStrength(password: string) {
  if (!password) return { score: 0, label: "Enter a password" }
  let score = 0
  if (password.length >= SIGNUP_PASSWORD_MIN_LENGTH) score += 1
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1
  if (password.length >= 10) score += 1
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1
  const labels = ["Too short", "Weak", "Fair", "Good", "Strong"]
  return { score, label: labels[score] }
}

export function RegisterForm() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [imageUploading, setImageUploading] = useState(false)
  const [registeredImageError, setRegisteredImageError] = useState<string | null>(null)
  const [accountType, setAccountType] = useState<AccountType>("patient")
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [googleEnabled, setGoogleEnabled] = useState<boolean | null>(null)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [registered, setRegistered] = useState<RegisteredAccount | null>(null)

  useEffect(() => {
    let active = true
    const oauthError = readAuthErrorFromQuery()
    if (oauthError) {
      // The URL is cleaned on first read, so this intentionally does not use
      // the `active` guard: StrictMode re-runs the effect after cleanup.
      queueMicrotask(() => {
        setError(oauthError)
        toast.error("Google sign-up failed", { description: oauthError })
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
    const nextErrors: FieldErrors = {}
    if (name.trim().length < 2) {
      nextErrors.name = "Enter your full name (at least 2 characters)."
    }
    if (!email.trim()) {
      nextErrors.email = "Enter your email address."
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = "Enter a valid email address."
    }
    if (!password) {
      nextErrors.password = "Create a password."
    } else {
      const passwordError = getSignupPasswordError(password)
      if (passwordError) {
        nextErrors.password = passwordError
      }
    }
    if (!imageFile) {
      nextErrors.image = "Upload a profile photo to continue."
    }
    setFieldErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleImageSelect = async (file: File) => {
    try {
      const preview = await readFileAsDataUrl(file)
      setImageFile(file)
      setImagePreview(preview)
      setRegisteredImageError(null)
      setFieldErrors((previous) =>
        previous.image ? { ...previous, image: undefined } : previous
      )
    } catch {
      toast.error("Could not read the selected image", {
        description: "Choose another image file and try again.",
      })
    }
  }

  const handleImageRemove = () => {
    setImageFile(null)
    setImagePreview(null)
    setRegisteredImageError(null)
    setFieldErrors((previous) => ({
      ...previous,
      image: "Upload a profile photo to continue.",
    }))
  }

  const uploadAndSaveUserImage = async (file: File): Promise<string> => {
    const result = await uploadImageFile(file)
    const { error: updateError } = await authClient.updateUser({ image: result.url })
    if (updateError) {
      throw new Error(updateError.message ?? "Unable to save your profile photo.")
    }
    return result.url
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    if (!validate()) return

    const selectedImage = imageFile
    if (!selectedImage) {
      setFieldErrors((previous) => ({
        ...previous,
        image: "Upload a profile photo to continue.",
      }))
      return
    }

    setSubmitting(true)
    try {
      const { error: authError } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        accountType,
      })

      if (authError) {
        const message =
          authError.message ?? "Unable to create your account. Please try again."
        setError(message)
        toast.error("Could not create account", { description: message })
        return
      }

      clearAccessToken()

      setImageUploading(true)
      let uploadedImageUrl = ""
      try {
        uploadedImageUrl = await uploadAndSaveUserImage(selectedImage)
        if (!uploadedImageUrl) {
          throw new Error("Unable to save your profile photo.")
        }
        setRegisteredImageError(null)
      } catch (err) {
        const message =
          err instanceof ApiClientError
            ? err.message
            : err instanceof Error
              ? err.message
              : "Please try again."
        setRegisteredImageError(message)
        setRegistered({
          name: name.trim(),
          email: email.trim(),
          imageUrl: "",
          accountType,
        })
        toast.error("Account created, but photo upload failed", {
          description: message,
        })
        return
      } finally {
        setImageUploading(false)
      }

      setRegistered({
        name: name.trim(),
        email: email.trim(),
        imageUrl: uploadedImageUrl,
        accountType,
      })
      toast.success(
        accountType === "doctor"
          ? "Application submitted for review"
          : "Your patient account is ready"
      )
    } catch {
      const message = "Unable to reach the CareSync server. Please try again."
      setError(message)
      toast.error("Connection problem", { description: message })
    } finally {
      setSubmitting(false)
    }
  }

  const handleRetryImageUpload = async () => {
    if (!imageFile || !registered) return
    setImageUploading(true)
    setRegisteredImageError(null)
    try {
      const url = await uploadAndSaveUserImage(imageFile)
      setRegistered((current) => (current ? { ...current, imageUrl: url } : current))
      toast.success("Profile photo uploaded", {
        description: "Your CareSync signup is complete.",
      })
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Please try again."
      setRegisteredImageError(message)
      toast.error("Could not upload photo", { description: message })
    } finally {
      setImageUploading(false)
    }
  }

  const handleGoogleSignUp = async () => {
    setError(null)
    setGoogleLoading(true)
    try {
      const nextPath = getSafeNextPath()
      const { error: authError } = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}${nextPath}`,
        errorCallbackURL: buildAuthPageUrl("/register", nextPath),
      })
      if (authError) {
        const message = authError.message ?? "Google sign-up failed. Please try again."
        setError(message)
        toast.error("Google sign-up failed", { description: message })
        setGoogleLoading(false)
      }
    } catch {
      const message = "Unable to start Google sign-up. Please try again."
      setError(message)
      toast.error("Connection problem", { description: message })
      setGoogleLoading(false)
    }
  }

  if (registered && !registered.imageUrl) {
    return (
      <AuthShell
        badge="One last step"
        headline={
          <>
            Almost there,
            <br />
            <span className="font-display text-[1.12em] font-normal text-brand-mint italic">
              add your photo.
            </span>
          </>
        }
      >
        <AuthCard className="animate-scale-in">
          <div className="flex flex-col items-center text-center">
            <span className="relative mb-5 inline-flex size-16 items-center justify-center rounded-2xl bg-warning/15 text-warning">
              <AlertCircle className="relative size-7" />
            </span>
            <p className="text-[11px] font-bold tracking-[0.16em] text-primary uppercase">
              Photo upload required
            </p>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-foreground">
              Finish setting up, {registered.name.split(" ")[0]}!
            </h1>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Your account was created, but your required profile photo could not be
              uploaded. Retry the upload to complete your signup.
            </p>
          </div>

          <div className="mt-6 rounded-2xl border border-border/70 bg-muted/30 p-4">
            <div className="flex items-center gap-3">
              <Avatar className="size-11">
                <AvatarFallback className="bg-gradient-to-br from-brand-teal to-primary-strong text-sm font-bold text-white dark:text-brand-deep">
                  {getInitials(registered.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {registered.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">{registered.email}</p>
              </div>
            </div>
          </div>

          <Alert variant="destructive" className="mt-4">
            <AlertCircle />
            <AlertDescription className="space-y-2.5">
              <p>
                The profile photo could not be uploaded:{" "}
                {registeredImageError ?? "Please try again."}
              </p>
              {imageFile ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleRetryImageUpload()}
                  disabled={imageUploading}
                >
                  {imageUploading ? (
                    <Spinner className="size-3.5 [&>span:first-child]:border-current/25 [&>span:last-child]:border-t-current" />
                  ) : null}
                  {imageUploading ? "Uploading..." : "Retry photo upload"}
                </Button>
              ) : null}
            </AlertDescription>
          </Alert>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5 text-primary" />
            You are already signed in on this device.
          </p>
        </AuthCard>
      </AuthShell>
    )
  }

  if (registered) {
    const isDoctor = registered.accountType === "doctor"
    return (
      <AuthShell
        badge={isDoctor ? "Application received" : "Welcome aboard"}
        headline={
          isDoctor ? (
            <>
              Your practice,
              <br />
              <span className="font-display text-[1.12em] font-normal text-brand-mint italic">
                one step closer.
              </span>
            </>
          ) : (
            <>
              Care that fits
              <br />
              <span className="font-display text-[1.12em] font-normal text-brand-mint italic">
                your life.
              </span>
            </>
          )
        }
      >
        <AuthCard className="animate-scale-in">
          <div className="flex flex-col items-center text-center">
            <span
              className={cn(
                "relative mb-5 inline-flex size-16 items-center justify-center rounded-2xl",
                isDoctor ? "bg-warning/15 text-warning" : "bg-success/12 text-success"
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-0 animate-pulse-ring rounded-2xl",
                  isDoctor ? "bg-warning/20" : "bg-success/20"
                )}
              />
              {isDoctor ? (
                <Clock3 className="relative size-7" />
              ) : (
                <CheckCircle2 className="relative size-7" />
              )}
            </span>
            <p className="text-[11px] font-bold tracking-[0.16em] text-primary uppercase">
              {isDoctor ? "Pending approval" : "Account created"}
            </p>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-foreground">
              {isDoctor
                ? `Application received, ${registered.name.split(" ")[0]}!`
                : `Welcome to CareSync, ${registered.name.split(" ")[0]}!`}
            </h1>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {isDoctor
                ? "Your Doctor / Clinic application is in the review queue. An administrator will approve or reject it shortly — you can track the status anytime."
                : "Your patient account is ready. Head to your dashboard to see your profile and access details."}
            </p>
          </div>

          <div className="mt-6 rounded-2xl border border-border/70 bg-muted/30 p-4">
            <div className="flex items-center gap-3">
              <Avatar className="size-11">
                {registered.imageUrl ? (
                  <AvatarImage src={registered.imageUrl} alt={registered.name} />
                ) : null}
                <AvatarFallback className="bg-gradient-to-br from-brand-teal to-primary-strong text-sm font-bold text-white dark:text-brand-deep">
                  {getInitials(registered.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {registered.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">{registered.email}</p>
              </div>
              <div className="ml-auto hidden sm:block">
                {isDoctor ? (
                  <ApprovalStatusBadge status="pending" />
                ) : (
                  <RoleBadge role="user" />
                )}
              </div>
            </div>
          </div>

          {registeredImageError ? (
            <Alert variant="destructive" className="mt-4">
              <AlertCircle />
              <AlertDescription className="space-y-2.5">
                <p>
                  Your account is ready, but the profile photo could not be uploaded:{" "}
                  {registeredImageError}
                </p>
                {imageFile ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void handleRetryImageUpload()}
                    disabled={imageUploading}
                  >
                    {imageUploading ? (
                      <Spinner className="size-3.5 [&>span:first-child]:border-current/25 [&>span:last-child]:border-t-current" />
                    ) : null}
                    {imageUploading ? "Uploading..." : "Retry photo upload"}
                  </Button>
                ) : null}
              </AlertDescription>
            </Alert>
          ) : null}

          {isDoctor ? (
            <ol className="mt-5 space-y-3">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-success/12 text-success">
                  <CheckCircle2 className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground">Account created</p>
                  <p className="text-xs text-muted-foreground">
                    Your operator profile is saved securely.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-warning/15 text-warning">
                  <Clock3 className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Administrator review
                    <span className="ml-2 rounded-full bg-warning/15 px-2 py-0.5 text-[10px] font-bold tracking-wide text-warning uppercase">
                      In progress
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    We verify every doctor and clinic before unlocking operator tools.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <Circle className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">
                    Full operator access
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Unlocks automatically after approval.
                  </p>
                </div>
              </li>
            </ol>
          ) : null}

          <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
            <Button
              nativeButton={false}
              render={
                <Link
                  href={isDoctor ? "/operator" : "/dashboard"}
                  onClick={() => clearAccessToken()}
                />
              }
            >
              {isDoctor ? "View application status" : "Go to dashboard"}
              <ArrowRight />
            </Button>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/dashboard" onClick={() => clearAccessToken()} />}
            >
              Open dashboard
            </Button>
          </div>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5 text-primary" />
            You are already signed in on this device.
          </p>
        </AuthCard>
      </AuthShell>
    )
  }

  const strength = getPasswordStrength(password)

  return (
    <AuthShell
      badge="Join CareSync"
      alignPanelToForm
      headline={
        <>
          Your health,
          <br />
          <span className="font-display text-[1.12em] font-normal text-brand-mint italic">
            in sync.
          </span>
        </>
      }
      subheadline="Create a patient account in moments, or apply as a doctor or clinic to join the CareSync network. Every provider is reviewed before access is granted."
    >
      <AuthCard>
        <div className="mb-6 space-y-2">
          <p className="text-[11px] font-bold tracking-[0.16em] text-primary uppercase">
            Get started
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-[1.7rem]">
            Create your CareSync account
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Choose how you will use CareSync. Your role and access level are assigned
            securely by the server.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <fieldset className="space-y-2.5">
            <legend className="text-[0.8125rem] font-semibold tracking-tight text-foreground/85">
              I&apos;m signing up as
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {ACCOUNT_TYPES.map((option) => {
                const selected = accountType === option.value
                const Icon = option.icon
                return (
                  <label
                    key={option.value}
                    className={cn(
                      "group relative cursor-pointer rounded-2xl border-2 p-4 transition-all duration-200 focus-within:ring-4 focus-within:ring-primary/20",
                      selected
                        ? "border-primary bg-primary-soft/80 shadow-soft"
                        : "border-border/70 bg-card hover:border-primary/35 hover:bg-muted/40"
                    )}
                  >
                    <input
                      type="radio"
                      name="accountType"
                      value={option.value}
                      checked={selected}
                      onChange={() => setAccountType(option.value)}
                      className="sr-only"
                    />
                    <span
                      className={cn(
                        "inline-flex size-10 items-center justify-center rounded-xl transition-colors",
                        selected
                          ? "bg-gradient-to-br from-brand-teal to-primary-strong text-white shadow-glow dark:text-brand-deep"
                          : "bg-muted text-muted-foreground group-hover:text-primary"
                      )}
                    >
                      <Icon className="size-5" />
                    </span>
                    <span className="mt-3 block text-sm font-bold text-foreground">
                      {option.title}
                    </span>
                    {selected ? (
                      <CheckCircle2 className="absolute top-3.5 right-3.5 size-5 text-primary" />
                    ) : (
                      <span className="absolute top-3.5 right-3.5 size-5 rounded-full border-2 border-border" />
                    )}
                  </label>
                )
              })}
            </div>
            {accountType === "doctor" ? (
              <Alert variant="info" className="py-3">
                <Info />
                <AlertDescription className="text-xs leading-relaxed">
                  Doctor / Clinic accounts start as <strong>pending operators</strong>.
                  You can sign in right away, but operator features unlock only after an
                  administrator approves your application.
                </AlertDescription>
              </Alert>
            ) : null}
          </fieldset>

          <div className="space-y-4">
            <TextField
              id="register-name"
              label="Full name"
              type="text"
              autoComplete="name"
              placeholder="Dr. Jane Doe"
              icon={UserRound}
              value={name}
              error={fieldErrors.name}
              onChange={(event) => {
                setName(event.target.value)
                if (fieldErrors.name) {
                  setFieldErrors((previous) => ({ ...previous, name: undefined }))
                }
              }}
            />

            <TextField
              id="register-email"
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

            <div className="space-y-2">
              <PasswordField
                id="register-password"
                label="Password"
                autoComplete="new-password"
                placeholder={`At least ${SIGNUP_PASSWORD_MIN_LENGTH} characters, A-Z and a-z`}
                value={password}
                error={fieldErrors.password}
                hint={
                  password
                    ? undefined
                    : "Use at least 6 characters with one uppercase and one lowercase letter."
                }
                onChange={(event) => {
                  setPassword(event.target.value)
                  if (fieldErrors.password) {
                    setFieldErrors((previous) => ({ ...previous, password: undefined }))
                  }
                }}
              />
              {password ? (
                <div className="flex items-center gap-2.5">
                  <div className="flex flex-1 gap-1" aria-hidden="true">
                    {[1, 2, 3, 4].map((step) => (
                      <span
                        key={step}
                        className={cn(
                          "h-1.5 flex-1 rounded-full transition-colors",
                          strength.score >= step
                            ? strength.score <= 1
                              ? "bg-destructive"
                              : strength.score === 2
                                ? "bg-warning"
                                : "bg-success"
                            : "bg-muted"
                        )}
                      />
                    ))}
                  </div>
                  <span
                    className={cn(
                      "w-20 text-right text-[11px] font-semibold",
                      strength.score <= 1
                        ? "text-destructive"
                        : strength.score === 2
                          ? "text-warning"
                          : "text-success"
                    )}
                  >
                    {strength.label}
                  </span>
                </div>
              ) : null}
            </div>

            <ImageUploadField
              id="register-image"
              label="Profile photo"
              required
              value={imagePreview}
              fallback={getInitials(name || "Care Sync")}
              onSelectFile={handleImageSelect}
              onRemove={imageFile ? handleImageRemove : undefined}
              disabled={submitting}
              uploading={imageUploading}
              error={fieldErrors.image}
              previewAlt="Profile preview"
              uploadLabel="Upload photo"
              replaceLabel="Change photo"
              removeLabel="Remove photo"
              hint="Upload a PNG, JPG, WebP or GIF up to 5 MB from your device to personalize your avatar."
            />
          </div>

          {error ? (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? (
              <>
                <Spinner className="size-4 [&>span:first-child]:border-white/25 [&>span:last-child]:border-t-white dark:[&>span:first-child]:border-brand-deep/25 dark:[&>span:last-child]:border-t-brand-deep" />
                {imageUploading
                  ? "Uploading your photo..."
                  : accountType === "doctor"
                    ? "Submitting application..."
                    : "Creating account..."}
              </>
            ) : (
              <>
                {accountType === "doctor" ? "Submit application" : "Create my account"}
                <ArrowRight />
              </>
            )}
          </Button>
        </form>

        <div className="my-5">
          <AuthDivider label="or continue with Google" />
        </div>

        <div className="space-y-2">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full"
            onClick={handleGoogleSignUp}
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
                {googleEnabled ? "Sign up with Google" : "Google sign-up not configured"}
              </>
            )}
          </Button>
          <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
            Google sign-up creates a patient account. To register a clinic, use the form
            above with the Doctor / Clinic option.
          </p>
        </div>

        <div className="mt-6 border-t border-border/60 pt-5 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-primary underline-offset-4 transition-colors hover:text-primary-strong hover:underline"
          >
            Sign in
          </Link>
        </div>
      </AuthCard>
    </AuthShell>
  )
}
