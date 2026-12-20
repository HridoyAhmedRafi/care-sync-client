"use client"

import { ApprovalStatusBadge, RoleBadge } from "@/components/shared/status-badge"
import { ErrorState } from "@/components/shared/error-state"
import { ImageUploadField } from "@/components/shared/image-upload-field"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { ApiClientError, apiFetch } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { uploadImageFile } from "@/lib/image-upload"
import {
  fetchMyMedicalHistory,
  updateMyMedicalHistory,
  updateMyProfile,
} from "@/lib/profile"
import type { UserProfile } from "@/types/auth"
import { AlertCircle, BadgeCheck, Mail, Phone, Save, ShieldCheck, UserRound } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { toast } from "sonner"

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "CS"
}

export function ProfileManagement() {
  const { refetch: refetchSession } = authClient.useSession()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [name, setName] = useState("")
  const [image, setImage] = useState<string | null>(null)
  const [bio, setBio] = useState("")
  const [phone, setPhone] = useState("")
  const [medicalHistory, setMedicalHistory] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    apiFetch<{ user: UserProfile }>("/auth/me")
      .then(({ user }) => {
        if (!active) return
        setProfile(user)
        setName(user.name)
        setImage(user.image)
        setBio(user.bio ?? "")
        setPhone(user.phone ?? "")
        setError(null)
      })
      .catch((cause) => {
        if (!active) return
        setError(
          cause instanceof ApiClientError
            ? cause.message
            : "Unable to load your profile. Check your connection and try again."
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [reloadKey])

  useEffect(() => {
    if (profile?.role !== "user") return
    let active = true
    fetchMyMedicalHistory()
      .then((value) => {
        if (active) setMedicalHistory(value ?? "")
      })
      .catch((cause) => {
        if (!active) return
        const message =
          cause instanceof ApiClientError
            ? cause.message
            : "Unable to load your medical history."
        setError(message)
      })
    return () => {
      active = false
    }
  }, [profile?.role])

  const handleImageSelect = async (file: File) => {
    setUploading(true)
    setImageError(null)
    try {
      const uploaded = await uploadImageFile(file)
      setImage(uploaded.url)
    } catch (cause) {
      const message =
        cause instanceof ApiClientError
          ? cause.message
          : cause instanceof Error
            ? cause.message
            : "Unable to upload this image. Please try again."
      setImageError(message)
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async () => {
    if (!profile || name.trim().length < 2) {
      setError("Enter a name with at least 2 characters.")
      return
    }
    setSaving(true)
    setError(null)
    try {
      const updated = await updateMyProfile({
        name: name.trim(),
        image,
        bio: bio.trim() || null,
        phone: phone.trim() || null,
      })
      if (profile.role === "user") {
        await updateMyMedicalHistory(medicalHistory.trim() || null)
      }
      setProfile(updated)
      setName(updated.name)
      setImage(updated.image)
      setBio(updated.bio ?? "")
      setPhone(updated.phone ?? "")
      await refetchSession({ query: { disableCookieCache: true } })
      toast.success("Profile updated")
    } catch (cause) {
      const message =
        cause instanceof ApiClientError
          ? cause.message
          : "Unable to save your profile. Check your connection and try again."
      setError(message)
      toast.error("Could not save profile", { description: message })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6" role="status" aria-label="Loading profile">
        <Skeleton className="h-16 w-full max-w-xl rounded-2xl" />
        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <Skeleton className="h-96 rounded-3xl" />
          <Skeleton className="h-72 rounded-3xl" />
        </div>
      </div>
    )
  }

  if (error && !profile) {
    return (
      <div className="space-y-5">
        <PageHeader eyebrow="Account" title="Profile management" icon={UserRound} />
        <ErrorState
          title="Unable to load your profile"
          message={error}
          onRetry={() => {
            setLoading(true)
            setError(null)
            setReloadKey((value) => value + 1)
          }}
        />
      </div>
    )
  }

  if (!profile) return null

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account"
        title="Profile management"
        description="Update your CareSync account details. Your email and access settings are controlled by the account system."
        icon={UserRound}
      />

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle>Personal profile</CardTitle>
            <CardDescription>
              Changes apply only to your signed-in account. Email cannot be changed here.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <ImageUploadField
              id="profile-image"
              label="Profile photo"
              value={image}
              fallback={initials(name || profile.name)}
              onSelectFile={handleImageSelect}
              onRemove={image ? () => setImage(null) : undefined}
              disabled={saving}
              uploading={uploading}
              error={imageError}
              previewAlt={name || profile.name}
              hint="PNG, JPG, WebP or GIF up to 5 MB."
              className="rounded-2xl border border-border/60 bg-muted/20 p-4"
            />

            <div className="space-y-2">
              <Label htmlFor="profile-name">Full name</Label>
              <Input
                id="profile-name"
                autoComplete="name"
                maxLength={120}
                value={name}
                onChange={(event) => setName(event.target.value)}
                aria-invalid={Boolean(error && name.trim().length < 2)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-phone">Phone number (optional)</Label>
              <div className="relative">
                <Phone className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="profile-phone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={40}
                  placeholder="Add a contact number for your care team"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className="pl-9"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Optional. Only providers you book with can see this on your appointments.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-bio">Bio (optional)</Label>
              <Textarea
                id="profile-bio"
                maxLength={500}
                rows={4}
                placeholder="Share a short note for your care team"
                value={bio}
                onChange={(event) => setBio(event.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                {bio.length}/500 characters. Optional — leave blank to remove it.
              </p>
            </div>

            {profile.role === "user" ? (
              <div className="space-y-2">
                <Label htmlFor="profile-medical-history">
                  Medical history (optional)
                </Label>
                <Textarea
                  id="profile-medical-history"
                  maxLength={2000}
                  rows={5}
                  placeholder="Add allergies, ongoing conditions, or relevant care history"
                  value={medicalHistory}
                  onChange={(event) => setMedicalHistory(event.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  {medicalHistory.length}/2000 characters. This is private to you and
                  providers associated with your appointments.
                </p>
              </div>
            ) : null}

            <div className="space-y-2">
              <Label htmlFor="profile-email">Email address (read-only)</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="profile-email"
                  type="email"
                  value={profile.email}
                  readOnly
                  aria-readonly="true"
                  className="pl-9"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Email changes are not supported in Profile Management.
              </p>
            </div>

            {error ? (
              <p role="alert" className="flex items-start gap-2 text-sm text-destructive">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {error}
              </p>
            ) : null}

            <div className="flex justify-end border-t border-border/60 pt-4">
              <Button onClick={() => void handleSave()} disabled={saving || uploading}>
                <Save />
                {saving ? "Saving..." : "Save changes"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card className="rounded-3xl">
            <CardHeader>
              <CardTitle>Account access</CardTitle>
              <CardDescription>
                These security and verification details are read-only.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
                <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <UserRound className="size-4 text-primary" />
                  Role
                </span>
                <RoleBadge role={profile.role} />
              </div>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
                <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <ShieldCheck className="size-4 text-primary" />
                  Email verification
                </span>
                <span className="text-sm font-semibold text-foreground">
                  {profile.emailVerified ? "Verified" : "Not verified"}
                </span>
              </div>
              {profile.role === "operator" ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
                  <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <BadgeCheck className="size-4 text-primary" />
                    Account approval
                  </span>
                  <ApprovalStatusBadge status={profile.approvalStatus} />
                </div>
              ) : null}
            </CardContent>
          </Card>

          {profile.role === "operator" ? (
            <Card className="rounded-3xl border-primary/15 bg-gradient-to-br from-primary-soft/55 via-card to-card">
              <CardHeader>
                <CardTitle>Professional provider profile</CardTitle>
                <CardDescription>
                  Manage the clinical details shown to patients separately from your account identity.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<Link href="/operator/profile" />}
                >
                  Manage provider profile
                </Button>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  )
}
