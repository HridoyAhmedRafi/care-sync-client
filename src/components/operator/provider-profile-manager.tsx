"use client"

import { VerifiedBadge } from "@/components/catalog/verified-badge"
import { ErrorState } from "@/components/shared/error-state"
import { Spinner } from "@/components/shared/loading-state"
import { PageHeader } from "@/components/shared/page-header"
import { SelectField } from "@/components/shared/select-field"
import { VerificationStatusBadge } from "@/components/shared/status-badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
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
import { ApiClientError } from "@/lib/api"
import {
  createProviderProfile,
  fetchClinics,
  fetchDepartments,
  fetchOwnProviderProfile,
  fetchUploadStatus,
  submitProviderProfile,
  updateProviderProfile,
  uploadProfileImage,
} from "@/lib/catalog"
import {
  VERIFICATION_STATUS_LABELS,
  formatDate,
  getInitials,
} from "@/lib/format"
import type {
  ConsultationMode,
  Department,
  ProviderProfile,
  ProviderType,
  PublicProvider,
} from "@/types/catalog"
import { cn } from "cn"
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Ban,
  Building2,
  CheckCircle2,
  Clock3,
  ExternalLink,
  FileText,
  GraduationCap,
  ImagePlus,
  MapPin,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
  Stethoscope,
  Upload,
  Video,
  Wallet,
  XCircle,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react"
import { toast } from "sonner"

interface ProviderFormState {
  providerType: ProviderType
  name: string
  image: string
  bio: string
  departmentIds: string[]
  qualificationsText: string
  licenseNumber: string
  experienceYears: string
  consultationFee: string
  location: string
  address: string
  consultationModes: ConsultationMode[]
  clinicId: string
  documentUrlsText: string
}

const DEFAULT_FORM: ProviderFormState = {
  providerType: "doctor",
  name: "",
  image: "",
  bio: "",
  departmentIds: [],
  qualificationsText: "",
  licenseNumber: "",
  experienceYears: "",
  consultationFee: "",
  location: "",
  address: "",
  consultationModes: ["in-person", "online"],
  clinicId: "",
  documentUrlsText: "",
}

type FormErrors = Partial<Record<keyof ProviderFormState, string>>

function profileToForm(profile: ProviderProfile): ProviderFormState {
  return {
    providerType: profile.providerType,
    name: profile.name,
    image: profile.image ?? "",
    bio: profile.bio,
    departmentIds: profile.departments.map((department) => department.id),
    qualificationsText: profile.qualifications.join("\n"),
    licenseNumber: profile.licenseNumber,
    experienceYears: String(profile.experienceYears),
    consultationFee: String(profile.consultationFee),
    location: profile.location,
    address: profile.address ?? "",
    consultationModes: profile.consultationModes,
    clinicId: profile.clinic?.id ?? "",
    documentUrlsText: profile.documentUrls.join("\n"),
  }
}

function parseLines(value: string): string[] {
  return Array.from(
    new Set(
      value
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
    )
  )
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result)
      else reject(new Error("Unable to read the selected file."))
    }
    reader.onerror = () => reject(new Error("Unable to read the selected file."))
    reader.readAsDataURL(file)
  })
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p
      id={`${id}-error`}
      role="alert"
      className="flex items-start gap-1.5 text-xs font-medium text-destructive"
    >
      <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
      {message}
    </p>
  )
}

function validateForm(
  form: ProviderFormState,
  existingProfile: ProviderProfile | null
): FormErrors {
  const errors: FormErrors = {}
  const isDoctor = form.providerType === "doctor"

  if (form.name.trim().length < 2) {
    errors.name = "Enter the display name patients will see (at least 2 characters)."
  }
  if (form.bio.trim().length < 20) {
    errors.bio = "Write a bio of at least 20 characters."
  }
  if (form.image.trim().length > 0 && !isHttpUrl(form.image.trim())) {
    errors.image = "Image URL must start with http:// or https://."
  }
  if (form.departmentIds.length === 0) {
    errors.departmentIds = "Select at least one department."
  }

  const qualifications = parseLines(form.qualificationsText)
  if (isDoctor && qualifications.length === 0) {
    errors.qualificationsText = "Add at least one qualification for a doctor profile."
  }

  if (form.licenseNumber.trim().length < 3) {
    errors.licenseNumber = "Enter the registration or license number (at least 3 characters)."
  }

  const experience = Number(form.experienceYears)
  if (
    form.experienceYears.trim().length === 0 ||
    !Number.isInteger(experience) ||
    experience < 0 ||
    experience > 80
  ) {
    errors.experienceYears = "Enter a whole number of years between 0 and 80."
  }

  const fee = Number(form.consultationFee)
  if (
    form.consultationFee.trim().length === 0 ||
    !Number.isFinite(fee) ||
    fee < 0 ||
    fee > 1_000_000
  ) {
    errors.consultationFee = "Enter a valid consultation fee (0 or greater)."
  }

  if (form.location.trim().length < 2) {
    errors.location = "Enter a city or area (at least 2 characters)."
  }

  if (form.consultationModes.length === 0) {
    errors.consultationModes = "Choose at least one consultation mode."
  }

  if (form.clinicId && form.providerType === "clinic") {
    errors.clinicId = "Only doctor profiles can be affiliated with a clinic."
  }

  const documents = parseLines(form.documentUrlsText)
  if (documents.length > 10) {
    errors.documentUrlsText = "Add at most 10 verification document URLs."
  } else if (documents.some((url) => !isHttpUrl(url))) {
    errors.documentUrlsText = "Every document link must be a valid http(s) URL."
  }

  if (existingProfile && existingProfile.providerType !== form.providerType) {
    errors.providerType = "Provider type cannot be changed after the profile is created."
  }

  return errors
}

function ProfileSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading provider profile">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-9 w-64 max-w-full" />
      <Skeleton className="h-32 rounded-3xl" />
      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <Skeleton className="h-[520px] rounded-3xl" />
        <Skeleton className="h-72 rounded-3xl" />
      </div>
    </div>
  )
}

function StatusBanner({
  profile,
  onResubmit,
  submitting,
}: {
  profile: ProviderProfile
  onResubmit: () => void
  submitting: boolean
}) {
  const status = profile.verificationStatus
  const publicHref =
    profile.providerType === "doctor"
      ? `/doctors/${profile.id}`
      : `/clinics/${profile.id}`

  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-3xl border p-5 shadow-soft sm:p-6",
        status === "pending" && "border-warning/35 bg-gradient-to-br from-warning/12 via-card to-card",
        status === "approved" && "border-success/30 bg-gradient-to-br from-success/12 via-card to-card",
        status === "rejected" && "border-destructive/30 bg-gradient-to-br from-destructive/10 via-card to-card",
        status === "suspended" && "border-border/70 bg-gradient-to-br from-muted/60 via-card to-card"
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <span
            className={cn(
              "inline-flex size-12 shrink-0 items-center justify-center rounded-2xl",
              status === "pending" && "bg-warning/18 text-warning",
              status === "approved" && "bg-success/15 text-success",
              status === "rejected" && "bg-destructive/12 text-destructive",
              status === "suspended" && "bg-muted text-muted-foreground"
            )}
          >
            {status === "pending" ? <Clock3 className="size-6" /> : null}
            {status === "approved" ? <BadgeCheck className="size-6" /> : null}
            {status === "rejected" ? <XCircle className="size-6" /> : null}
            {status === "suspended" ? <Ban className="size-6" /> : null}
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold tracking-tight text-foreground sm:text-xl">
                {status === "pending" && "Your profile is awaiting admin verification"}
                {status === "approved" && "Your profile is live in the public directory"}
                {status === "rejected" && "Your profile was not approved yet"}
                {status === "suspended" && "Your public listing is suspended"}
              </h2>
              <VerificationStatusBadge status={status} />
            </div>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {status === "pending" &&
                "An administrator will review your professional details and verification documents. Your profile stays hidden from public discovery until it is approved."}
              {status === "approved" &&
                "Patients can now find this profile in the public directory with a verified badge. Keep your details accurate and up to date."}
              {status === "rejected" &&
                "Review the administrator's reason below, update your profile details, then save or resubmit so it returns to the verification queue."}
              {status === "suspended" &&
                "This listing is hidden from public discovery and operator dashboard features remain restricted. Contact a CareSync administrator to request reactivation."}
            </p>

            {status === "rejected" && profile.rejectionReason ? (
              <div className="mt-3 rounded-xl border border-destructive/25 bg-card/80 px-3.5 py-3">
                <p className="text-[11px] font-bold tracking-wide text-destructive uppercase">
                  Administrator feedback
                </p>
                <p className="mt-1 text-sm text-foreground">{profile.rejectionReason}</p>
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col">
          {status === "approved" ? (
            <Button
              size="sm"
              variant="outline"
              nativeButton={false}
              render={<Link href={publicHref} />}
            >
              <ExternalLink />
              View public profile
            </Button>
          ) : null}
          {status === "rejected" ? (
            <Button
              size="sm"
              onClick={onResubmit}
              disabled={submitting}
            >
              {submitting ? (
                <Spinner className="size-3.5 [&>span:first-child]:border-current/25 [&>span:last-child]:border-t-current" />
              ) : (
                <Send />
              )}
              {submitting ? "Submitting..." : "Resubmit for review"}
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export function OperatorProfileManager() {
  const [profile, setProfile] = useState<ProviderProfile | null>(null)
  const [departments, setDepartments] = useState<Department[]>([])
  const [clinics, setClinics] = useState<PublicProvider[]>([])
  const [uploadConfigured, setUploadConfigured] = useState(false)
  const [loadedKey, setLoadedKey] = useState<number | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [loadErrorStatus, setLoadErrorStatus] = useState<number | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const loading = loadedKey !== reloadKey

  const [form, setForm] = useState<ProviderFormState>(DEFAULT_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let active = true
    Promise.all([
      fetchOwnProviderProfile(),
      fetchDepartments().catch(() => [] as Department[]),
      fetchClinics({ pageSize: 24 })
        .then((data) => data.clinics)
        .catch(() => [] as PublicProvider[]),
      fetchUploadStatus().catch(() => false),
    ])
      .then(([profileData, departmentList, clinicList, uploadOk]) => {
        if (!active) return
        setProfile(profileData)
        setDepartments(departmentList)
        setClinics(clinicList)
        setUploadConfigured(uploadOk)
        setForm(profileData ? profileToForm(profileData) : DEFAULT_FORM)
        setErrors({})
        setFormError(null)
        setLoadError(null)
        setLoadErrorStatus(null)
        setLoadedKey(reloadKey)
      })
      .catch((err) => {
        if (!active) return
        if (err instanceof ApiClientError) {
          setLoadError(err.message)
          setLoadErrorStatus(err.status)
        } else {
          setLoadError("Unable to load your provider profile.")
          setLoadErrorStatus(null)
        }
        setLoadedKey(reloadKey)
      })
    return () => {
      active = false
    }
  }, [reloadKey])

  const isEditing = Boolean(profile)
  const isDoctor = form.providerType === "doctor"

  const availableDepartments = useMemo(() => {
    const active = departments.map((department) => ({
      ...department,
      isActive: true,
    }))
    const known = new Set(active.map((department) => department.id))
    const inactiveAssigned = (profile?.departments ?? [])
      .filter((department) => !known.has(department.id))
      .map((department) => ({
        ...department,
        description: "",
        isActive: false,
        createdAt: "",
        updatedAt: "",
      }))
    return [...active, ...inactiveAssigned]
  }, [departments, profile])

  const handleRetry = () => {
    setLoadError(null)
    setLoadErrorStatus(null)
    setReloadKey((value) => value + 1)
  }

  const updateForm = <K extends keyof ProviderFormState>(
    key: K,
    value: ProviderFormState[K]
  ) => {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => {
      if (!current[key]) return current
      const next = { ...current }
      delete next[key]
      return next
    })
    if (formError) setFormError(null)
  }

  const toggleDepartment = (id: string) => {
    setForm((current) => {
      const selected = current.departmentIds.includes(id)
      return {
        ...current,
        departmentIds: selected
          ? current.departmentIds.filter((item) => item !== id)
          : [...current.departmentIds, id],
      }
    })
    setErrors((current) => {
      if (!current.departmentIds) return current
      const next = { ...current }
      delete next.departmentIds
      return next
    })
  }

  const toggleMode = (mode: ConsultationMode) => {
    setForm((current) => {
      const selected = current.consultationModes.includes(mode)
      return {
        ...current,
        consultationModes: selected
          ? current.consultationModes.filter((item) => item !== mode)
          : [...current.consultationModes, mode],
      }
    })
    setErrors((current) => {
      if (!current.consultationModes) return current
      const next = { ...current }
      delete next.consultationModes
      return next
    })
  }

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    const allowedTypes = ["image/png", "image/jpeg", "image/webp", "image/gif"]
    if (!allowedTypes.includes(file.type)) {
      toast.error("Unsupported image type", {
        description: "Upload a PNG, JPG, WebP or GIF image.",
      })
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image is too large", {
        description: "Profile images must be 5 MB or smaller.",
      })
      return
    }
    if (!uploadConfigured) {
      toast.info("Image uploads are not configured", {
        description:
          "Paste a direct https:// image URL instead. Profile uploads activate when the server has an ImgBB key.",
      })
      return
    }

    setUploading(true)
    try {
      const dataUrl = await readFileAsDataUrl(file)
      const safeName =
        file.name
          .replace(/\.[^.]+$/, "")
          .replace(/[^A-Za-z0-9 _-]/g, "")
          .trim()
          .slice(0, 40) || "profile"
      const result = await uploadProfileImage(dataUrl, safeName)
      updateForm("image", result.url)
      toast.success("Image uploaded", {
        description: "The image URL was added. Save your profile to apply it.",
      })
    } catch (err) {
      toast.error("Could not upload image", {
        description:
          err instanceof ApiClientError
            ? err.message
            : "Please check your connection and try again.",
      })
    } finally {
      setUploading(false)
    }
  }

  const buildPayload = () => {
    const documents = parseLines(form.documentUrlsText)
    const payload: Record<string, unknown> = {
      name: form.name.trim(),
      image: form.image.trim(),
      bio: form.bio.trim(),
      departmentIds: form.departmentIds,
      qualifications: parseLines(form.qualificationsText),
      licenseNumber: form.licenseNumber.trim(),
      experienceYears: Number(form.experienceYears),
      consultationFee: Number(form.consultationFee),
      location: form.location.trim(),
      address: form.address.trim(),
      consultationModes: form.consultationModes,
      documentUrls: documents,
    }
    if (!isEditing) {
      payload.providerType = form.providerType
    }
    if (isDoctor) {
      payload.clinicId = form.clinicId
    }
    return payload
  }

  const handleSubmit = async () => {
    const nextErrors = validateForm(form, profile)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setFormError("Please fix the highlighted fields before saving.")
      toast.error("Please review the form", {
        description: "Some required details are missing or invalid.",
      })
      return
    }

    setSaving(true)
    setErrors({})
    setFormError(null)
    const previousStatus = profile?.verificationStatus ?? null

    try {
      const saved = profile
        ? await updateProviderProfile(buildPayload())
        : await createProviderProfile(buildPayload())
      setProfile(saved)
      setForm(profileToForm(saved))

      if (!profile) {
        toast.success("Profile created and submitted", {
          description:
            "An administrator will review your profile before it appears in the public directory.",
        })
      } else if (
        previousStatus === "approved" &&
        saved.verificationStatus === "pending"
      ) {
        toast.success("Profile updated — re-review required", {
          description:
            "Verification details changed, so your profile is pending admin review and temporarily hidden from public discovery.",
        })
      } else if (previousStatus === "rejected") {
        toast.success("Profile updated and resubmitted", {
          description:
            "Your changes were saved and the profile is back in the verification queue.",
        })
      } else {
        toast.success("Profile updated", {
          description: "Your changes were saved successfully.",
        })
      }
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Please check your connection and try again."
      setFormError(message)
      toast.error(
        profile ? "Could not update profile" : "Could not create profile",
        { description: message }
      )
    } finally {
      setSaving(false)
    }
  }

  const handleResubmit = async () => {
    setSubmitting(true)
    setFormError(null)
    try {
      const updated = await submitProviderProfile()
      setProfile(updated)
      setForm(profileToForm(updated))
      toast.success("Profile resubmitted for verification", {
        description: "An administrator will review your profile again shortly.",
      })
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Please check your connection and try again."
      setFormError(message)
      toast.error("Could not resubmit profile", { description: message })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <ProfileSkeleton />
  }

  if (loadError) {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow="Operator workspace"
          title="Provider profile"
          icon={Stethoscope}
        />
        <ErrorState
          title={
            loadErrorStatus === 403
              ? "Operator access required"
              : "Unable to load your provider profile"
          }
          message={loadError}
          onRetry={loadErrorStatus === 403 ? undefined : handleRetry}
        />
        <Button variant="outline" nativeButton={false} render={<Link href="/dashboard" />}>
          Back to dashboard
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Operator workspace"
        title="Provider profile"
        description="Create and maintain the public profile patients see in the CareSync directory. Every profile is reviewed by an administrator before it goes live."
        icon={Stethoscope}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href="/operator" />}
            >
              <ArrowLeft />
              Application status
            </Button>
            <Button variant="outline" size="sm" onClick={handleRetry}>
              <RefreshCw />
              Reload
            </Button>
          </>
        }
      />

      {profile ? (
        <StatusBanner
          profile={profile}
          onResubmit={() => void handleResubmit()}
          submitting={submitting}
        />
      ) : (
        <section className="relative overflow-hidden rounded-3xl border border-primary/25 bg-gradient-to-br from-primary-soft/70 via-card to-card p-5 shadow-soft sm:p-6">
          <div className="flex items-start gap-4">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-teal to-primary-strong text-white shadow-glow">
              <FileText className="size-5.5" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-foreground sm:text-xl">
                Create your provider profile
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Tell patients about your practice, specialties and consultation options.
                You can save your profile now — it enters the admin verification queue
                immediately and appears publicly once approved. Provider type (doctor or
                clinic) cannot be changed later.
              </p>
            </div>
          </div>
        </section>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[1.55fr_1fr]">
        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle className="text-lg">
              {isEditing ? "Profile details" : "New provider profile"}
            </CardTitle>
            <CardDescription>
              {profile?.verificationStatus === "approved"
                ? "Editing your name, license number, departments, qualifications or documents will send the profile back for admin re-review and temporarily hide it from public discovery."
                : "Fields marked with an asterisk are required. All information is validated on the server before it is saved."}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-7">
            <section className="space-y-4">
              <div className="flex items-center gap-2 border-b border-border/60 pb-2">
                <Stethoscope className="size-4 text-primary" />
                <h3 className="text-sm font-bold tracking-tight text-foreground">
                  Identity &amp; overview
                </h3>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="provider-type">Provider type *</Label>
                  <SelectField
                    id="provider-type"
                    value={form.providerType}
                    onChange={(event) =>
                      updateForm("providerType", event.target.value as ProviderType)
                    }
                    disabled={isEditing || saving}
                    options={[
                      { value: "doctor", label: "Doctor / Specialist" },
                      { value: "clinic", label: "Clinic / Medical center" },
                    ]}
                    error={errors.providerType}
                    hint={
                      isEditing
                        ? "Provider type is locked after the profile is created."
                        : "Choose carefully — this cannot be changed later."
                    }
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="provider-name">Display name *</Label>
                  <Input
                    id="provider-name"
                    value={form.name}
                    onChange={(event) => updateForm("name", event.target.value)}
                    placeholder={
                      isDoctor ? "Dr. Ayesha Rahman" : "CareSync Family Clinic"
                    }
                    maxLength={120}
                    disabled={saving}
                    aria-invalid={errors.name ? true : undefined}
                    aria-describedby={errors.name ? "provider-name-error" : undefined}
                  />
                  <FieldError id="provider-name" message={errors.name} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="provider-image">Profile image URL</Label>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                  <Avatar
                    className={cn(
                      "size-16 shrink-0 text-base",
                      form.providerType === "clinic" && "rounded-2xl after:rounded-2xl"
                    )}
                  >
                    {form.image.trim() && isHttpUrl(form.image.trim()) ? (
                      <AvatarImage src={form.image.trim()} alt={form.name || "Profile"} />
                    ) : null}
                    <AvatarFallback
                      className={cn(
                        "bg-gradient-to-br from-brand-teal to-primary-strong font-bold text-white",
                        form.providerType === "clinic" && "rounded-2xl"
                      )}
                    >
                      {form.providerType === "clinic" ? (
                        <Building2 className="size-5.5" />
                      ) : (
                        getInitials(form.name)
                      )}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 flex-1 space-y-2">
                    <Input
                      id="provider-image"
                      value={form.image}
                      onChange={(event) => updateForm("image", event.target.value)}
                      placeholder="https://example.com/profile-photo.jpg"
                      disabled={saving || uploading}
                      aria-invalid={errors.image ? true : undefined}
                      aria-describedby={errors.image ? "provider-image-error" : undefined}
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        className="hidden"
                        onChange={(event) => void handleFileChange(event)}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={saving || uploading}
                      >
                        {uploading ? (
                          <Spinner className="size-3.5 [&>span:first-child]:border-current/25 [&>span:last-child]:border-t-current" />
                        ) : (
                          <Upload />
                        )}
                        {uploading ? "Uploading..." : "Upload image"}
                      </Button>
                      {form.image.trim() ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => updateForm("image", "")}
                          disabled={saving || uploading}
                        >
                          Remove image
                        </Button>
                      ) : null}
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {uploadConfigured
                        ? "Upload a PNG, JPG, WebP or GIF up to 5 MB, or paste a public image URL. Only public profile photos belong here — never upload licenses or medical documents."
                        : "Image uploads are currently disabled on this server, so paste a public https:// image URL. Never use image hosts for licenses or medical documents."}
                    </p>
                    <FieldError id="provider-image" message={errors.image} />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="provider-bio">Professional bio *</Label>
                <Textarea
                  id="provider-bio"
                  value={form.bio}
                  onChange={(event) => updateForm("bio", event.target.value)}
                  placeholder={
                    isDoctor
                      ? "Describe your clinical focus, approach to patient care and areas of expertise..."
                      : "Describe your clinic, services, facilities and the care team..."
                  }
                  maxLength={2000}
                  rows={5}
                  disabled={saving}
                  aria-invalid={errors.bio ? true : undefined}
                  aria-describedby={errors.bio ? "provider-bio-error" : undefined}
                />
                <div className="flex items-center justify-between gap-2">
                  <FieldError id="provider-bio" message={errors.bio} />
                  <span className="ml-auto text-xs text-muted-foreground">
                    {form.bio.trim().length}/2000
                  </span>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-2 border-b border-border/60 pb-2">
                <GraduationCap className="size-4 text-primary" />
                <h3 className="text-sm font-bold tracking-tight text-foreground">
                  Departments &amp; specialty
                </h3>
              </div>

              <div className="space-y-2">
                <Label>
                  Departments *{" "}
                  <span className="font-normal text-muted-foreground">
                    ({form.departmentIds.length} selected)
                  </span>
                </Label>

                {availableDepartments.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border px-3.5 py-3 text-sm text-muted-foreground">
                    No active departments are available right now. Please try reloading
                    shortly.
                  </p>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {availableDepartments.map((department) => {
                      const orderIndex = form.departmentIds.indexOf(department.id)
                      const selected = orderIndex !== -1
                      return (
                        <button
                          key={department.id}
                          type="button"
                          onClick={() => toggleDepartment(department.id)}
                          aria-pressed={selected}
                          disabled={saving}
                          className={cn(
                            "flex items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-left text-sm font-semibold transition-all duration-200 outline-none focus-visible:ring-4 focus-visible:ring-primary/20 disabled:opacity-60",
                            selected
                              ? "border-primary/45 bg-primary-soft text-primary-strong shadow-2xs"
                              : "border-border/70 bg-card text-foreground hover:border-primary/30 hover:bg-muted/40"
                          )}
                        >
                          <span className="min-w-0">
                            <span className="block truncate">{department.name}</span>
                            {!department.isActive ? (
                              <span className="mt-0.5 block text-[11px] font-medium text-warning">
                                Currently inactive — remove or choose an active department
                              </span>
                            ) : orderIndex === 0 ? (
                              <span className="mt-0.5 block text-[11px] font-medium text-primary">
                                Primary specialty
                              </span>
                            ) : null}
                          </span>
                          {selected ? (
                            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
                              {orderIndex + 1}
                            </span>
                          ) : (
                            <span className="size-6 shrink-0 rounded-full border border-border" />
                          )}
                        </button>
                      )
                    })}
                  </div>
                )}
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Select departments in order — the first selected department is shown as
                  your primary specialty in the directory.
                </p>
                <FieldError id="provider-departments" message={errors.departmentIds} />
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-2 border-b border-border/60 pb-2">
                <ShieldCheck className="size-4 text-primary" />
                <h3 className="text-sm font-bold tracking-tight text-foreground">
                  Credentials &amp; practice details
                </h3>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="provider-license">
                    {isDoctor ? "License / registration number *" : "Clinic registration number *"}
                  </Label>
                  <Input
                    id="provider-license"
                    value={form.licenseNumber}
                    onChange={(event) =>
                      updateForm("licenseNumber", event.target.value)
                    }
                    placeholder={isDoctor ? "e.g. BMDC-A12345" : "e.g. REG-2026-001"}
                    maxLength={60}
                    disabled={saving}
                    aria-invalid={errors.licenseNumber ? true : undefined}
                    aria-describedby={
                      errors.licenseNumber ? "provider-license-error" : undefined
                    }
                    className="font-mono"
                  />
                  <FieldError id="provider-license" message={errors.licenseNumber} />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="provider-experience">
                    {isDoctor ? "Years of experience *" : "Years in operation *"}
                  </Label>
                  <Input
                    id="provider-experience"
                    type="number"
                    min={0}
                    max={80}
                    step={1}
                    inputMode="numeric"
                    value={form.experienceYears}
                    onChange={(event) =>
                      updateForm("experienceYears", event.target.value)
                    }
                    placeholder="e.g. 10"
                    disabled={saving}
                    aria-invalid={errors.experienceYears ? true : undefined}
                    aria-describedby={
                      errors.experienceYears ? "provider-experience-error" : undefined
                    }
                  />
                  <FieldError id="provider-experience" message={errors.experienceYears} />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="provider-fee" className="flex items-center gap-1.5">
                    <Wallet className="size-3.5 text-primary" />
                    Consultation fee (USD) *
                  </Label>
                  <Input
                    id="provider-fee"
                    type="number"
                    min={0}
                    step="0.01"
                    inputMode="decimal"
                    value={form.consultationFee}
                    onChange={(event) =>
                      updateForm("consultationFee", event.target.value)
                    }
                    placeholder="e.g. 50"
                    disabled={saving}
                    aria-invalid={errors.consultationFee ? true : undefined}
                    aria-describedby={
                      errors.consultationFee ? "provider-fee-error" : undefined
                    }
                  />
                  <FieldError id="provider-fee" message={errors.consultationFee} />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="provider-location" className="flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-primary" />
                    City / location *
                  </Label>
                  <Input
                    id="provider-location"
                    value={form.location}
                    onChange={(event) => updateForm("location", event.target.value)}
                    placeholder="e.g. Dhaka"
                    maxLength={100}
                    disabled={saving}
                    aria-invalid={errors.location ? true : undefined}
                    aria-describedby={
                      errors.location ? "provider-location-error" : undefined
                    }
                  />
                  <FieldError id="provider-location" message={errors.location} />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="provider-address">Practice address (optional)</Label>
                <Textarea
                  id="provider-address"
                  value={form.address}
                  onChange={(event) => updateForm("address", event.target.value)}
                  placeholder="Street address, building, floor..."
                  maxLength={300}
                  rows={2}
                  disabled={saving}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="provider-qualifications">
                  {isDoctor ? "Qualifications *" : "Accreditations / certifications (optional)"}
                </Label>
                <Textarea
                  id="provider-qualifications"
                  value={form.qualificationsText}
                  onChange={(event) =>
                    updateForm("qualificationsText", event.target.value)
                  }
                  placeholder={
                    isDoctor
                      ? "MBBS\nFCPS Cardiology"
                      : "Joint Commission Accredited\nISO certified laboratory"
                  }
                  rows={3}
                  disabled={saving}
                  aria-invalid={errors.qualificationsText ? true : undefined}
                  aria-describedby={
                    errors.qualificationsText
                      ? "provider-qualifications-error"
                      : undefined
                  }
                />
                <p className="text-xs text-muted-foreground">
                  One qualification or accreditation per line.
                </p>
                <FieldError
                  id="provider-qualifications"
                  message={errors.qualificationsText}
                />
              </div>

              <div className="space-y-2">
                <Label>Consultation modes *</Label>
                <div className="grid gap-2 sm:grid-cols-2">
                  {(
                    [
                      {
                        value: "in-person",
                        label: "In-person visits",
                        description: "Patients visit your practice",
                        icon: Building2,
                      },
                      {
                        value: "online",
                        label: "Online consultations",
                        description: "Remote video consultations",
                        icon: Video,
                      },
                    ] as const
                  ).map((option) => {
                    const Icon = option.icon
                    const checked = form.consultationModes.includes(option.value)
                    return (
                      <label
                        key={option.value}
                        className={cn(
                          "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors",
                          checked
                            ? "border-primary/40 bg-primary-soft/70"
                            : "border-border/70 bg-card hover:border-primary/25"
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleMode(option.value)}
                          disabled={saving}
                          className="mt-0.5 size-4 shrink-0 accent-primary"
                        />
                        <span className="min-w-0">
                          <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                            <Icon className="size-4 text-primary" />
                            {option.label}
                          </span>
                          <span className="mt-0.5 block text-xs text-muted-foreground">
                            {option.description}
                          </span>
                        </span>
                      </label>
                    )
                  })}
                </div>
                <FieldError id="provider-modes" message={errors.consultationModes} />
              </div>

              {isDoctor ? (
                <div className="space-y-1.5">
                  <Label htmlFor="provider-clinic">Clinic affiliation (optional)</Label>
                  <SelectField
                    id="provider-clinic"
                    icon={Building2}
                    value={form.clinicId}
                    onChange={(event) => updateForm("clinicId", event.target.value)}
                    disabled={saving}
                    options={clinics.map((clinic) => ({
                      value: clinic.id,
                      label: `${clinic.name} — ${clinic.location}`,
                    }))}
                    placeholder="Independent practice (no clinic affiliation)"
                    error={errors.clinicId}
                    hint={
                      clinics.length === 0
                        ? "No approved clinics are listed yet. You can add an affiliation later once a clinic is verified."
                        : "Only approved, active clinics can be selected. The clinic will show your profile in its care team."
                    }
                  />
                </div>
              ) : null}
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-2 border-b border-border/60 pb-2">
                <FileText className="size-4 text-primary" />
                <h3 className="text-sm font-bold tracking-tight text-foreground">
                  Verification documents
                </h3>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="provider-documents">
                  Document links (optional, one https:// URL per line)
                </Label>
                <Textarea
                  id="provider-documents"
                  value={form.documentUrlsText}
                  onChange={(event) =>
                    updateForm("documentUrlsText", event.target.value)
                  }
                  placeholder={"https://secure-storage.example.com/license.pdf\nhttps://secure-storage.example.com/id-proof.pdf"}
                  rows={3}
                  disabled={saving}
                  aria-invalid={errors.documentUrlsText ? true : undefined}
                  aria-describedby={
                    errors.documentUrlsText ? "provider-documents-error" : undefined
                  }
                  className="font-mono text-xs"
                />
                <div className="flex items-start gap-2 rounded-xl border border-warning/30 bg-warning/10 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
                  <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-warning" />
                  <span>
                    These links are visible only to CareSync administrators during
                    verification and are never shown on public profiles. Use a secure
                    document store for licenses and ID proofs — do not upload private
                    medical documents to public image hosts.
                  </span>
                </div>
                <FieldError id="provider-documents" message={errors.documentUrlsText} />
              </div>
            </section>

            {formError ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive/6 px-4 py-3 text-sm font-medium text-destructive"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {formError}
              </div>
            ) : null}

            <div className="flex flex-col gap-2 border-t border-border/60 pt-5 sm:flex-row sm:items-center sm:justify-end">
              {isEditing && profile ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setForm(profileToForm(profile))
                    setErrors({})
                    setFormError(null)
                  }}
                  disabled={saving || submitting}
                >
                  Reset changes
                </Button>
              ) : null}
              <Button
                type="button"
                onClick={() => void handleSubmit()}
                disabled={saving || submitting || uploading}
              >
                {saving ? (
                  <Spinner className="size-4 [&>span:first-child]:border-current/25 [&>span:last-child]:border-t-current" />
                ) : isEditing ? (
                  <Save />
                ) : (
                  <Send />
                )}
                {saving
                  ? "Saving..."
                  : isEditing
                    ? "Save changes"
                    : "Create profile & submit for review"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-5 lg:sticky lg:top-24">
          {profile ? (
            <Card className="rounded-3xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Clock3 className="size-4.5 text-primary" />
                  Status history
                </CardTitle>
                <CardDescription>
                  Every verification decision and resubmission on this profile.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ol className="space-y-2.5">
                  {[...profile.statusHistory].reverse().map((event, index) => (
                    <li
                      key={`${event.status}-${event.changedAt}-${index}`}
                      className="flex items-start gap-3 rounded-xl border border-border/60 bg-muted/20 px-3.5 py-3"
                    >
                      <span
                        className={cn(
                          "mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg",
                          event.status === "approved" && "bg-success/12 text-success",
                          event.status === "pending" && "bg-warning/15 text-warning",
                          event.status === "rejected" && "bg-destructive/10 text-destructive",
                          event.status === "suspended" && "bg-muted text-muted-foreground"
                        )}
                      >
                        {event.status === "approved" ? (
                          <CheckCircle2 className="size-4" />
                        ) : event.status === "pending" ? (
                          <Clock3 className="size-4" />
                        ) : event.status === "rejected" ? (
                          <XCircle className="size-4" />
                        ) : (
                          <Ban className="size-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground">
                          {VERIFICATION_STATUS_LABELS[event.status]}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(event.changedAt)}
                          {event.note ? ` — ${event.note}` : ""}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          ) : null}

          <Card className="rounded-3xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <BadgeCheck className="size-4.5 text-primary" />
                Verification checklist
              </CardTitle>
              <CardDescription>
                What administrators look for before approving a profile.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                {
                  icon: ShieldCheck,
                  title: "Valid registration",
                  text: "License or clinic registration number matches your submitted documents.",
                },
                {
                  icon: GraduationCap,
                  title: "Clear credentials",
                  text: "Qualifications and specialty departments are complete and accurate.",
                },
                {
                  icon: ImagePlus,
                  title: "Public profile image",
                  text: "A clear profile photo or clinic image loaded from a public URL.",
                },
                {
                  icon: FileText,
                  title: "Private documents",
                  text: "Verification documents are shared as private links, never public image uploads.",
                },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <div key={item.title} className="flex items-start gap-3">
                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary-strong">
                      <Icon className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                        {item.text}
                      </p>
                    </div>
                  </div>
                )
              })}

              {profile?.verified ? (
                <div className="flex items-center gap-2 rounded-xl border border-success/25 bg-success/10 px-3.5 py-3">
                  <VerifiedBadge />
                  <span className="text-xs font-medium text-muted-foreground">
                    Verified on {formatDate(profile.verifiedAt)}
                  </span>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
