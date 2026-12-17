"use client"

import { PageHeader } from "@/components/shared/page-header"
import { ImageUploadField } from "@/components/shared/image-upload-field"
import { ApprovalStatusBadge, RoleBadge } from "@/components/shared/status-badge"
import { ErrorState } from "@/components/shared/error-state"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiClientError, apiFetch } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { uploadImageFile } from "@/lib/image-upload"
import type { UserProfile } from "@/types/auth"
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Clock3,
  LayoutDashboard,
  Mail,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserRound,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { toast } from "sonner"

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).slice(0, 2)
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "CS"
}

function formatDate(value?: string) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date)
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading dashboard" role="status">
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <Skeleton className="h-56 rounded-3xl" />
        <Skeleton className="h-56 rounded-3xl" />
      </div>
      <Skeleton className="h-44 rounded-3xl" />
    </div>
  )
}

export default function DashboardPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)
  const [avatarUploading, setAvatarUploading] = useState(false)
  const [avatarError, setAvatarError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    apiFetch<{ user: UserProfile }>("/auth/me")
      .then((data) => {
        if (!active) return
        setProfile(data.user)
        setError(null)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof ApiClientError ? err.message : "Unable to load your profile."
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [reloadKey])

  const handleRetry = () => {
    setLoading(true)
    setError(null)
    setReloadKey((value) => value + 1)
  }

  if (loading) {
    return <DashboardSkeleton />
  }

  if (error || !profile) {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow="Overview"
          title="Your care dashboard"
          icon={LayoutDashboard}
        />
        <ErrorState
          title="We couldn't load your profile"
          message={error ?? "Profile not available."}
          onRetry={handleRetry}
        />
      </div>
    )
  }

  const isOperator = profile.role === "operator"
  const isAdmin = profile.role === "admin"
  const isPatient = profile.role === "user"

  const persistUserImage = async (image: string | null) => {
    const { error: updateError } = await authClient.updateUser({ image })
    if (updateError) {
      throw new Error(updateError.message ?? "Unable to update your profile photo.")
    }
  }

  const handleAvatarSelect = async (file: File) => {
    setAvatarUploading(true)
    setAvatarError(null)
    try {
      const result = await uploadImageFile(file)
      await persistUserImage(result.url)
      setProfile((current) => (current ? { ...current, image: result.url } : current))
      toast.success("Profile photo updated")
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Please check your connection and try again."
      setAvatarError(message)
      toast.error("Could not upload photo", { description: message })
    } finally {
      setAvatarUploading(false)
    }
  }

  const handleAvatarRemove = async () => {
    setAvatarUploading(true)
    setAvatarError(null)
    try {
      await persistUserImage(null)
      setProfile((current) => (current ? { ...current, image: null } : current))
      toast.success("Profile photo removed")
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Please check your connection and try again."
      setAvatarError(message)
      toast.error("Could not remove photo", { description: message })
    } finally {
      setAvatarUploading(false)
    }
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Overview"
        title={`Welcome back, ${profile.name.split(" ")[0]}`}
        description="A quick view of your CareSync profile, access level and what to do next."
        icon={LayoutDashboard}
        actions={
          <>
            {isOperator ? (
              <>
                <Button nativeButton={false} render={<Link href="/operator" />}>
                  <Stethoscope />
                  Operator area
                  <ArrowRight />
                </Button>
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<Link href="/operator/profile" />}
                >
                  <BadgeCheck />
                  Provider profile
                </Button>
              </>
            ) : null}
            {isAdmin ? (
              <Button nativeButton={false} render={<Link href="/admin" />}>
                <ShieldCheck />
                Admin approvals
                <ArrowRight />
              </Button>
            ) : null}
            {isPatient ? (
              <Button variant="outline" nativeButton={false} render={<Link href="/#how-it-works" />}>
                <Sparkles />
                Explore CareSync
              </Button>
            ) : null}
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <section className="relative overflow-hidden rounded-3xl bg-brand-deep p-6 text-white shadow-lift sm:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-deep via-primary-strong to-primary" />
            <div className="absolute inset-0 bg-dots-soft opacity-15" />
            <div className="absolute -top-20 -right-16 size-64 rounded-full bg-brand-sky/30 blur-3xl" />
            <div className="absolute -bottom-24 -left-10 size-56 rounded-full bg-brand-coral/20 blur-3xl" />
          </div>
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="size-16 ring-2 ring-white/25 after:hidden sm:size-18">
                {profile.image ? (
                  <AvatarImage src={profile.image} alt={profile.name} />
                ) : null}
                <AvatarFallback className="bg-white/15 text-lg font-bold text-white backdrop-blur-sm">
                  {getInitials(profile.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-[11px] font-bold tracking-[0.16em] text-white/55 uppercase">
                  CareSync member
                </p>
                <h2 className="mt-1 truncate text-xl font-extrabold tracking-tight sm:text-2xl">
                  {profile.name}
                </h2>
                <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-white/70">
                  <Mail className="size-3.5 shrink-0" />
                  {profile.email}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <RoleBadge
                    role={profile.role}
                    className="border-white/15 bg-white/10 text-white"
                  />
                </div>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs text-white/80 backdrop-blur-sm">
              <CalendarDays className="size-4 text-brand-mint" />
              <span>
                Joined <span className="font-semibold text-white">{formatDate(profile.createdAt)}</span>
              </span>
            </div>
          </div>
        </section>

        <Card id="account-details" className="scroll-mt-24 rounded-3xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BadgeCheck className="size-4.5 text-primary" />
              Account details
            </CardTitle>
            <CardDescription>
              Role and registration details assigned securely by the CareSync server.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <ImageUploadField
              id="account-image"
              label="Profile photo"
              value={profile.image}
              fallback={getInitials(profile.name)}
              onSelectFile={handleAvatarSelect}
              onRemove={profile.image ? () => void handleAvatarRemove() : undefined}
              disabled={avatarUploading}
              uploading={avatarUploading}
              error={avatarError}
              previewAlt={profile.name}
              size="sm"
              uploadLabel="Upload photo"
              replaceLabel="Replace photo"
              removeLabel="Remove photo"
              hint="PNG, JPG, WebP or GIF up to 5 MB."
              className="rounded-xl border border-border/60 bg-muted/30 px-3.5 py-3"
            />
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/30 px-3.5 py-3">
              <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <UserRound className="size-4 text-primary" />
                Account type
              </span>
              <span className="text-sm font-semibold text-foreground">
                {profile.accountType === "doctor" ? "Doctor / Clinic" : "Patient"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/30 px-3.5 py-3">
              <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <ShieldCheck className="size-4 text-primary" />
                Access level
              </span>
              <RoleBadge role={profile.role} />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/30 px-3.5 py-3">
              <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <BadgeCheck className="size-4 text-primary" />
                Email verified
              </span>
              <span className="text-sm font-semibold text-foreground">
                {profile.emailVerified ? "Verified" : "Not verified yet"}
              </span>
            </div>
            {isOperator ? (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/30 px-3.5 py-3">
                <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <Clock3 className="size-4 text-primary" />
                  Approval status
                </span>
                <ApprovalStatusBadge status={profile.approvalStatus} />
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      {isPatient ? (
        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle>Your patient workspace is ready</CardTitle>
            <CardDescription>
              Book consultations with verified doctors and clinics, then track your
              upcoming visits, appointment codes and visit history from one place.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                {
                  icon: CalendarDays,
                  title: "Appointments",
                  text: "Book and manage visits with verified clinicians.",
                },
                {
                  icon: Stethoscope,
                  title: "Care team",
                  text: "Find doctors and clinics that fit your needs.",
                },
                {
                  icon: ShieldCheck,
                  title: "Secure records",
                  text: "Your health details stay private and protected.",
                },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-border/60 bg-muted/25 p-4 transition-colors hover:border-primary/25 hover:bg-primary-soft/40"
                  >
                    <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary-strong">
                      <Icon className="size-4.5" />
                    </span>
                    <p className="mt-3 text-sm font-bold text-foreground">{item.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {item.text}
                    </p>
                  </div>
                )
              })}
            </div>
            <div className="flex flex-wrap gap-2 border-t border-border/60 pt-4">
              <Button
                size="sm"
                nativeButton={false}
                render={<Link href="/appointments" />}
              >
                <CalendarDays />
                My appointments
                <ArrowRight />
              </Button>
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<Link href="/doctors" />}
              >
                <Stethoscope />
                Find a doctor
              </Button>
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<Link href="/clinics" />}
              >
                Browse clinics
              </Button>
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<Link href="/departments" />}
              >
                Browse departments
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {isOperator && profile.approvalStatus === "pending" ? (
        <Alert variant="warning" className="p-5">
          <Clock3 className="size-5" />
          <AlertTitle>Your application is under review</AlertTitle>
          <AlertDescription className="mt-1">
            An administrator needs to approve your Doctor / Clinic account before
            operator features unlock. You can check your application status at any time.
          </AlertDescription>
          <div className="col-start-2 mt-3">
            <Button size="sm" variant="outline" nativeButton={false} render={<Link href="/operator" />}>
              View application status
              <ArrowRight />
            </Button>
          </div>
        </Alert>
      ) : null}

      {isOperator && profile.approvalStatus === "approved" ? (
        <Alert variant="success" className="p-5">
          <BadgeCheck className="size-5" />
          <AlertTitle>Operator access is active</AlertTitle>
          <AlertDescription className="mt-1">
            Your Doctor / Clinic account is approved. Manage your consultation slots,
            fees and appointment queue from the operator area.
          </AlertDescription>
          <div className="col-start-2 mt-3 flex flex-wrap gap-2">
            <Button size="sm" nativeButton={false} render={<Link href="/operator/slots" />}>
              Manage slots
              <ArrowRight />
            </Button>
            <Button
              size="sm"
              variant="outline"
              nativeButton={false}
              render={<Link href="/operator/appointments" />}
            >
              Appointment queue
            </Button>
            <Button
              size="sm"
              variant="outline"
              nativeButton={false}
              render={<Link href="/operator" />}
            >
              Operator area
            </Button>
          </div>
        </Alert>
      ) : null}

      {isOperator && profile.approvalStatus === "rejected" ? (
        <Alert variant="destructive" className="p-5">
          <ShieldCheck className="size-5" />
          <AlertTitle>Application not approved</AlertTitle>
          <AlertDescription className="mt-1">
            Your Doctor / Clinic application was rejected. Review the details in your
            operator area or contact a CareSync administrator.
          </AlertDescription>
          <div className="col-start-2 mt-3">
            <Button size="sm" variant="outline" nativeButton={false} render={<Link href="/operator" />}>
              View application details
              <ArrowRight />
            </Button>
          </div>
        </Alert>
      ) : null}

      {isAdmin ? (
        <Alert variant="info" className="p-5">
          <ShieldCheck className="size-5" />
          <AlertTitle>Administrator workspace</AlertTitle>
          <AlertDescription className="mt-1">
            Review pending provider profiles and documents, manage departments and
            approve or reject operator accounts from the admin console.
          </AlertDescription>
          <div className="col-start-2 mt-3">
            <Button size="sm" nativeButton={false} render={<Link href="/admin" />}>
              Open admin console
              <ArrowRight />
            </Button>
          </div>
        </Alert>
      ) : null}
    </div>
  )
}
