"use client"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Spinner } from "@/components/shared/loading-state"
import { Pagination } from "@/components/shared/pagination"
import { VerificationStatusBadge } from "@/components/shared/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { ApiClientError, apiFetch } from "@/lib/api"
import {
  CONSULTATION_MODE_LABELS,
  VERIFICATION_STATUS_LABELS,
  formatDate,
  formatFee,
  getInitials,
} from "@/lib/format"
import type {
  AdminProvider,
  PaginationMeta,
  ProviderType,
  VerificationStatus,
} from "@/types/catalog"
import { cn } from "cn"
import {
  Award,
  BadgeCheck,
  Ban,
  Building2,
  CheckCircle2,
  Clock3,
  ExternalLink,
  FileText,
  Inbox,
  Mail,
  MapPin,
  RefreshCw,
  RotateCcw,
  Search,
  Stethoscope,
  UserCheck,
  UserX,
  Video,
  Wallet,
  XCircle,
} from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"

type StatusFilter = VerificationStatus | "all"
type TypeFilter = ProviderType | "all"

const STATUS_FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: "pending", label: "Pending review" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "suspended", label: "Suspended" },
  { value: "all", label: "All statuses" },
]

const TYPE_FILTERS: Array<{ value: TypeFilter; label: string }> = [
  { value: "all", label: "All provider types" },
  { value: "doctor", label: "Doctors" },
  { value: "clinic", label: "Clinics" },
]

const PAGE_SIZE = 9

interface ConfirmState {
  provider: AdminProvider
  action: "approve" | "suspend" | "reactivate"
}

function ProviderTypeBadge({ type }: { type: ProviderType }) {
  return (
    <Badge variant={type === "doctor" ? "info" : "brand"}>
      {type === "doctor" ? <Stethoscope /> : <Building2 />}
      {type === "doctor" ? "Doctor" : "Clinic"}
    </Badge>
  )
}

function ProviderCard({
  provider,
  onView,
  onApprove,
  onReject,
  onSuspend,
  onReactivate,
}: {
  provider: AdminProvider
  onView: () => void
  onApprove: () => void
  onReject: () => void
  onSuspend: () => void
  onReactivate: () => void
}) {
  const Icon = provider.providerType === "doctor" ? Stethoscope : Building2

  return (
    <Card className="flex h-full flex-col rounded-3xl">
      <CardContent className="flex flex-1 flex-col gap-4 pt-5">
        <div className="flex items-start gap-3.5">
          <span
            className={cn(
              "inline-flex size-12 shrink-0 items-center justify-center rounded-2xl font-bold text-white shadow-soft dark:text-brand-deep",
              provider.providerType === "doctor"
                ? "bg-gradient-to-br from-brand-teal to-primary-strong"
                : "bg-gradient-to-br from-brand-deep to-primary dark:to-brand-deep dark:text-white"
            )}
          >
            {provider.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={provider.image}
                alt={provider.name}
                className="size-12 rounded-2xl object-cover"
              />
            ) : provider.providerType === "doctor" ? (
              <span>{getInitials(provider.name)}</span>
            ) : (
              <Icon className="size-5.5" />
            )}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="text-base leading-snug font-bold tracking-tight text-foreground">
                {provider.name}
              </h3>
              <ProviderTypeBadge type={provider.providerType} />
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              {provider.owner ? (
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="size-3.5 text-primary" />
                  {provider.owner.email}
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1.5">
                <Clock3 className="size-3.5 text-primary" />
                Updated {formatDate(provider.updatedAt)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <VerificationStatusBadge status={provider.verificationStatus} />
          {provider.verifiedAt ? (
            <Badge variant="outline" className="font-medium">
              <BadgeCheck />
              Verified {formatDate(provider.verifiedAt)}
            </Badge>
          ) : null}
          {provider.departments.slice(0, 3).map((department) => (
            <Badge key={department.id} variant="secondary" className="font-medium">
              {department.name}
            </Badge>
          ))}
          {provider.departments.length > 3 ? (
            <Badge variant="outline">+{provider.departments.length - 3}</Badge>
          ) : null}
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {provider.bio}
        </p>

        {provider.verificationStatus === "rejected" && provider.rejectionReason ? (
          <div className="rounded-xl border border-destructive/25 bg-destructive/6 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
            <span className="font-semibold text-destructive">Rejection reason: </span>
            {provider.rejectionReason}
          </div>
        ) : null}

        <dl className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
          <div className="rounded-xl border border-border/60 bg-muted/25 px-3 py-2.5">
            <dt className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
              <MapPin className="size-3.5 text-primary" />
              Location
            </dt>
            <dd className="mt-1 truncate text-sm font-bold text-foreground">
              {provider.location}
            </dd>
          </div>
          <div className="rounded-xl border border-border/60 bg-muted/25 px-3 py-2.5">
            <dt className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
              <Wallet className="size-3.5 text-primary" />
              Fee
            </dt>
            <dd className="mt-1 truncate text-sm font-bold text-foreground">
              {formatFee(provider.consultationFee)}
            </dd>
          </div>
          <div className="rounded-xl border border-border/60 bg-muted/25 px-3 py-2.5">
            <dt className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
              <Award className="size-3.5 text-primary" />
              Experience
            </dt>
            <dd className="mt-1 truncate text-sm font-bold text-foreground">
              {provider.experienceYears}{" "}
              {provider.experienceYears === 1 ? "year" : "years"}
            </dd>
          </div>
        </dl>

        <div className="mt-auto flex flex-wrap items-center justify-end gap-2 border-t border-border/60 pt-4">
          <Button variant="outline" size="sm" onClick={onView}>
            Review details
          </Button>

          {provider.verificationStatus === "pending" ||
          provider.verificationStatus === "rejected" ? (
            <Button size="sm" onClick={onApprove}>
              <UserCheck />
              Approve
            </Button>
          ) : null}
          {provider.verificationStatus === "pending" ? (
            <Button size="sm" variant="destructive" onClick={onReject}>
              <UserX />
              Reject
            </Button>
          ) : null}
          {provider.verificationStatus === "approved" ? (
            <Button size="sm" variant="destructive" onClick={onSuspend}>
              <Ban />
              Suspend
            </Button>
          ) : null}
          {provider.verificationStatus === "suspended" ? (
            <Button size="sm" onClick={onReactivate}>
              <RotateCcw />
              Reactivate
            </Button>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}

function ProviderReviewSkeleton() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2" role="status" aria-label="Loading providers">
      {[1, 2, 3, 4].map((item) => (
        <div key={item} className="min-w-0 space-y-4 rounded-3xl border border-border/70 bg-card p-5">
          <div className="flex min-w-0 items-center gap-3.5">
            <Skeleton className="size-12 rounded-2xl" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-4 w-44 max-w-full" />
              <Skeleton className="h-3 w-56 max-w-full" />
            </div>
          </div>
          <Skeleton className="h-5 w-40 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-4/5" />
          </div>
          <Skeleton className="h-14 rounded-xl" />
          <Skeleton className="ml-auto h-8 w-56 rounded-lg" />
        </div>
      ))}
    </div>
  )
}

export function ProviderReview() {
  const [status, setStatus] = useState<StatusFilter>("pending")
  const [type, setType] = useState<TypeFilter>("all")
  const [search, setSearch] = useState("")
  const [q, setQ] = useState("")
  const [page, setPage] = useState(1)
  const [providers, setProviders] = useState<AdminProvider[]>([])
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    pageSize: PAGE_SIZE,
    totalPages: 0,
  })
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const requestKey = `${status}|${type}|${q}|${page}|${reloadKey}`
  const loading = loadedKey !== requestKey

  const [detailProvider, setDetailProvider] = useState<AdminProvider | null>(null)
  const [confirmAction, setConfirmAction] = useState<ConfirmState | null>(null)
  const [busy, setBusy] = useState(false)
  const [rejectTarget, setRejectTarget] = useState<AdminProvider | null>(null)
  const [rejectReason, setRejectReason] = useState("")
  const [rejectError, setRejectError] = useState<string | null>(null)
  const [rejectBusy, setRejectBusy] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQ(search.trim())
      setPage(1)
    }, 400)
    return () => window.clearTimeout(timer)
  }, [search])

  useEffect(() => {
    let active = true

    const params = new URLSearchParams()
    params.set("status", status)
    params.set("type", type)
    params.set("page", String(page))
    params.set("pageSize", String(PAGE_SIZE))
    if (q) params.set("q", q)

    apiFetch<{ providers: AdminProvider[]; pagination: PaginationMeta }>(
      `/admin/providers?${params.toString()}`
    )
      .then((data) => {
        if (!active) return
        setProviders(data.providers)
        setPagination(data.pagination)
        setError(null)
        setLoadedKey(requestKey)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Unable to load provider profiles."
        )
        setLoadedKey(requestKey)
      })
    return () => {
      active = false
    }
  }, [status, type, q, page, reloadKey, requestKey])

  const refresh = useCallback(() => {
    setReloadKey((value) => value + 1)
  }, [])

  const handleRetry = () => {
    setError(null)
    refresh()
  }

  const handleConfirmAction = async () => {
    if (!confirmAction) return
    const { provider, action } = confirmAction
    setBusy(true)
    try {
      await apiFetch(`/admin/providers/${provider.id}/${action}`, {
        method: "PATCH",
        body: JSON.stringify({}),
      })
      const messages = {
        approve: {
          title: "Provider approved",
          description: `${provider.name} is now verified and visible in the public directory.`,
        },
        suspend: {
          title: "Provider suspended",
          description: `${provider.name} has been hidden from public discovery until reactivated.`,
        },
        reactivate: {
          title: "Provider reactivated",
          description: `${provider.name} is visible in the public directory again.`,
        },
      }[action]
      toast.success(messages.title, { description: messages.description })
      setConfirmAction(null)
      refresh()
    } catch (err) {
      toast.error("Could not update provider", {
        description:
          err instanceof ApiClientError
            ? err.message
            : "Please check your connection and try again.",
      })
    } finally {
      setBusy(false)
    }
  }

  const openRejectDialog = (provider: AdminProvider) => {
    setRejectReason("")
    setRejectError(null)
    setRejectTarget(provider)
  }

  const handleReject = async () => {
    if (!rejectTarget) return
    const reason = rejectReason.trim()
    if (reason.length < 3) {
      setRejectError("Please provide a clear rejection reason (at least 3 characters).")
      return
    }

    setRejectBusy(true)
    setRejectError(null)
    try {
      await apiFetch(`/admin/providers/${rejectTarget.id}/reject`, {
        method: "PATCH",
        body: JSON.stringify({ reason }),
      })
      toast.success("Provider application rejected", {
        description: `${rejectTarget.name} can see the rejection reason and resubmit after updating their profile.`,
      })
      setRejectTarget(null)
      refresh()
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Please check your connection and try again."
      setRejectError(message)
      toast.error("Could not reject provider", { description: message })
    } finally {
      setRejectBusy(false)
    }
  }

  const confirmCopy = confirmAction
    ? {
        approve: {
          title: "Approve this provider?",
          description: `${confirmAction.provider.name} will be marked verified and listed publicly in the directory. Their operator account approval status will also be updated.`,
          confirmLabel: "Approve provider",
          variant: "default" as const,
          icon: UserCheck,
        },
        suspend: {
          title: "Suspend this provider?",
          description: `${confirmAction.provider.name} will be removed from the public directory immediately. You can reactivate them later.`,
          confirmLabel: "Suspend provider",
          variant: "destructive" as const,
          icon: Ban,
        },
        reactivate: {
          title: "Reactivate this provider?",
          description: `${confirmAction.provider.name} will be restored to the public directory with their verified status.`,
          confirmLabel: "Reactivate provider",
          variant: "default" as const,
          icon: RotateCcw,
        },
      }[confirmAction.action]
    : null

  return (
    <div className="space-y-5">
      <Card className="rounded-3xl">
        <CardHeader className="gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <CardTitle className="text-lg">Provider verification queue</CardTitle>
              <CardDescription>
                Inspect professional details and submitted documents, then approve, reject,
                suspend or reactivate provider listings.
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={handleRetry} disabled={loading}>
              <RefreshCw className={cn(loading && "animate-spin")} />
              Refresh
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
            <div className="space-y-1.5">
              <Label htmlFor="provider-search">Search providers</Label>
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground/75"
                />
                <Input
                  id="provider-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Name, license number or location"
                  className="pl-10.5"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="provider-status-filter">Status</Label>
              <Select
                id="provider-status-filter"
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value as StatusFilter)
                  setPage(1)
                }}
              >
                {STATUS_FILTERS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="provider-type-filter">Provider type</Label>
              <Select
                id="provider-type-filter"
                value={type}
                onChange={(event) => {
                  setType(event.target.value as TypeFilter)
                  setPage(1)
                }}
              >
                {TYPE_FILTERS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            {loading
              ? "Loading provider profiles..."
              : `${pagination.total} provider profile${pagination.total === 1 ? "" : "s"} match the current filters.`}
          </p>
        </CardHeader>
      </Card>

      {loading ? (
        <ProviderReviewSkeleton />
      ) : error ? (
        <ErrorState
          title="Unable to load provider profiles"
          message={error}
          onRetry={handleRetry}
        />
      ) : providers.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No provider profiles match these filters"
          description="Try switching the status or provider type filter, or clear the search. New operator submissions will appear here as pending."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setStatus("all")
                setType("all")
                setSearch("")
                setQ("")
                setPage(1)
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            {providers.map((provider) => (
              <ProviderCard
                key={provider.id}
                provider={provider}
                onView={() => setDetailProvider(provider)}
                onApprove={() =>
                  setConfirmAction({ provider, action: "approve" })
                }
                onReject={() => openRejectDialog(provider)}
                onSuspend={() =>
                  setConfirmAction({ provider, action: "suspend" })
                }
                onReactivate={() =>
                  setConfirmAction({ provider, action: "reactivate" })
                }
              />
            ))}
          </div>
          <Pagination
            pagination={pagination}
            onPageChange={(nextPage) => {
              setPage(nextPage)
              window.scrollTo({ top: 0, behavior: "smooth" })
            }}
            disabled={loading}
          />
        </>
      )}

      <Dialog
        open={Boolean(detailProvider)}
        onOpenChange={(open) => {
          if (!open) setDetailProvider(null)
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          {detailProvider ? (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <ProviderTypeBadge type={detailProvider.providerType} />
                  <VerificationStatusBadge status={detailProvider.verificationStatus} />
                </div>
                <DialogTitle className="text-xl">{detailProvider.name}</DialogTitle>
                <DialogDescription>
                  {detailProvider.owner
                    ? `Owned by ${detailProvider.owner.name} (${detailProvider.owner.email})`
                    : "Provider profile details"}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-5">
                {detailProvider.verificationStatus === "rejected" &&
                detailProvider.rejectionReason ? (
                  <div className="rounded-xl border border-destructive/25 bg-destructive/6 px-4 py-3 text-sm">
                    <p className="text-xs font-bold tracking-wide text-destructive uppercase">
                      Rejection reason
                    </p>
                    <p className="mt-1 text-foreground">
                      {detailProvider.rejectionReason}
                    </p>
                  </div>
                ) : null}

                <div>
                  <h4 className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    Professional bio
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-foreground">
                    {detailProvider.bio}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
                    <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                      License / registration
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-foreground">
                      {detailProvider.licenseNumber}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
                    <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                      Location
                    </p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {detailProvider.location}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
                    <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                      Experience
                    </p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {detailProvider.experienceYears}{" "}
                      {detailProvider.experienceYears === 1 ? "year" : "years"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
                    <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                      Consultation fee
                    </p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {formatFee(detailProvider.consultationFee)}
                    </p>
                  </div>
                </div>

                {detailProvider.address ? (
                  <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3">
                    <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                      <MapPin className="size-3.5 text-primary" />
                      Address
                    </p>
                    <p className="mt-1 text-sm text-foreground">{detailProvider.address}</p>
                  </div>
                ) : null}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <h4 className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                      Departments
                    </h4>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {detailProvider.departments.map((department) => (
                        <Badge key={department.id} variant="secondary">
                          {department.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                      Consultation modes
                    </h4>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {detailProvider.consultationModes.map((mode) => (
                        <Badge key={mode} variant="info">
                          {mode === "online" ? <Video /> : null}
                          {CONSULTATION_MODE_LABELS[mode]}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                {detailProvider.qualifications.length > 0 ? (
                  <div>
                    <h4 className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                      Qualifications
                    </h4>
                    <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                      {detailProvider.qualifications.map((qualification) => (
                        <li
                          key={qualification}
                          className="flex items-center gap-2 rounded-lg border border-border/60 bg-card px-3 py-2 text-sm text-foreground"
                        >
                          <BadgeCheck className="size-4 shrink-0 text-primary" />
                          {qualification}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {detailProvider.clinic ? (
                  <div className="rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3 text-sm">
                    <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                      <Building2 className="size-3.5 text-primary" />
                      Clinic affiliation
                    </p>
                    <p className="mt-1 font-semibold text-foreground">
                      {detailProvider.clinic.name}
                    </p>
                  </div>
                ) : null}

                <div>
                  <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    <FileText className="size-3.5 text-primary" />
                    Verification documents
                  </h4>
                  {detailProvider.documentUrls.length === 0 ? (
                    <p className="mt-2 rounded-xl border border-dashed border-border px-3.5 py-3 text-sm text-muted-foreground">
                      No document links were submitted with this profile.
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-2">
                      {detailProvider.documentUrls.map((url, index) => (
                        <li key={`${url}-${index}`}>
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-card px-3.5 py-2.5 text-sm font-medium text-primary transition-colors hover:border-primary/35 hover:bg-primary-soft/50"
                          >
                            <span className="truncate">Document {index + 1}</span>
                            <ExternalLink className="size-4 shrink-0" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                    Document links are private to administrators and never exposed on public
                    provider profiles.
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                    Status history
                  </h4>
                  <ol className="mt-2 space-y-2.5">
                    {[...detailProvider.statusHistory].reverse().map((event, index) => (
                      <li
                        key={`${event.status}-${event.changedAt}-${index}`}
                        className="flex items-start gap-3 rounded-xl border border-border/60 bg-card px-3.5 py-3"
                      >
                        <span
                          className={cn(
                            "mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg",
                            event.status === "approved" && "bg-success/12 text-success",
                            event.status === "pending" && "bg-warning/15 text-warning",
                            event.status === "rejected" && "bg-destructive/10 text-destructive",
                            event.status === "suspended" &&
                              "bg-muted text-muted-foreground"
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
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setDetailProvider(null)}>
                  Close
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open && !rejectBusy) setRejectTarget(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <span className="mb-1 inline-flex size-11 items-center justify-center rounded-2xl bg-destructive/12 text-destructive">
              <UserX className="size-5" />
            </span>
            <DialogTitle>Reject provider application</DialogTitle>
            <DialogDescription>
              {rejectTarget
                ? `Explain why ${rejectTarget.name} was not approved. The operator will see this reason on their profile and can update and resubmit.`
                : ""}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <Label htmlFor="reject-reason">Rejection reason</Label>
            <Textarea
              id="reject-reason"
              value={rejectReason}
              onChange={(event) => {
                setRejectReason(event.target.value)
                if (rejectError) setRejectError(null)
              }}
              placeholder="e.g. License document is expired or not legible. Please upload a clear, current copy."
              maxLength={500}
              aria-invalid={rejectError ? true : undefined}
              disabled={rejectBusy}
            />
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>Minimum 3 characters, maximum 500.</span>
              <span>{rejectReason.length}/500</span>
            </div>
            {rejectError ? (
              <p role="alert" className="text-xs font-medium text-destructive">
                {rejectError}
              </p>
            ) : null}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRejectTarget(null)}
              disabled={rejectBusy}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => void handleReject()}
              disabled={rejectBusy}
            >
              {rejectBusy ? (
                <Spinner className="size-4 [&>span:first-child]:border-current/25 [&>span:last-child]:border-t-current" />
              ) : (
                <UserX />
              )}
              {rejectBusy ? "Rejecting..." : "Reject application"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onOpenChange={(open) => {
          if (!open && !busy) setConfirmAction(null)
        }}
        title={confirmCopy?.title ?? ""}
        description={confirmCopy?.description ?? ""}
        confirmLabel={confirmCopy?.confirmLabel}
        variant={confirmCopy?.variant ?? "default"}
        icon={confirmCopy?.icon}
        loading={busy}
        onConfirm={() => void handleConfirmAction()}
      />
    </div>
  )
}
