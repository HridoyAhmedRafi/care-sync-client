"use client"

import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Spinner } from "@/components/shared/loading-state"
import { Pagination } from "@/components/shared/pagination"
import { StarRatingDisplay } from "@/components/shared/star-rating"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { ApiClientError } from "@/lib/api"
import { formatDateTime } from "@/lib/format"
import {
  fetchAdminReview,
  fetchAdminReviews,
  setAdminReviewVisibility,
} from "@/lib/reviews"
import type { PaginationMeta } from "@/types/catalog"
import type {
  AdminReview,
  ReviewVisibilityFilter,
} from "@/types/reviews"
import { cn } from "cn"
import {
  AlertCircle,
  Eye,
  EyeOff,
  Inbox,
  MessageSquareText,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Star,
} from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"

const PAGE_SIZE = 10

const VISIBILITY_FILTERS: Array<{
  value: ReviewVisibilityFilter
  label: string
}> = [
  { value: "all", label: "All visibility" },
  { value: "visible", label: "Visible" },
  { value: "hidden", label: "Hidden" },
]

function AdminReviewsSkeleton() {
  return (
    <div
      className="space-y-3 rounded-3xl border border-border/70 bg-card p-5"
      role="status"
      aria-label="Loading reviews"
    >
      <Skeleton className="h-5 w-52" />
      <div className="overflow-x-auto">
        <div className="min-w-[1040px] space-y-3">
          {[1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="grid grid-cols-[1.2fr_1fr_0.8fr_1.4fr_0.8fr_0.6fr] items-center gap-3"
            >
              <Skeleton className="h-10 w-40" />
              <Skeleton className="h-9 w-32" />
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-9 w-44" />
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="ml-auto h-8 w-20 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function VisibilityBadge({ visible }: { visible: boolean }) {
  return visible ? (
    <Badge variant="success">
      <Eye />
      Visible
    </Badge>
  ) : (
    <Badge variant="destructive">
      <EyeOff />
      Hidden
    </Badge>
  )
}

export function AdminReviews() {
  const [visibility, setVisibility] = useState<ReviewVisibilityFilter>("all")
  const [search, setSearch] = useState("")
  const [debouncedQ, setDebouncedQ] = useState("")
  const [page, setPage] = useState(1)
  const [reviews, setReviews] = useState<AdminReview[]>([])
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    pageSize: PAGE_SIZE,
    totalPages: 0,
  })
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = search.trim()
      setDebouncedQ((current) => (current === next ? current : next))
      setPage(1)
    }, 400)
    return () => window.clearTimeout(timer)
  }, [search])

  const requestKey = `${visibility}|${debouncedQ}|${page}|${reloadKey}`
  const loading = loadedKey !== requestKey

  useEffect(() => {
    let active = true
    fetchAdminReviews({
      visibility,
      q: debouncedQ || undefined,
      page,
      pageSize: PAGE_SIZE,
    })
      .then((data) => {
        if (!active) return
        setReviews(data.reviews)
        setPagination(data.pagination)
        setError(null)
        setLoadedKey(requestKey)
      })
      .catch((err) => {
        if (!active) return
        setReviews([])
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Unable to load platform reviews."
        )
        setLoadedKey(requestKey)
      })
    return () => {
      active = false
    }
  }, [visibility, debouncedQ, page, reloadKey, requestKey])

  const refresh = () => setReloadKey((value) => value + 1)

  const hasActiveFilters =
    visibility !== "all" || Boolean(search) || Boolean(debouncedQ)

  const clearFilters = () => {
    setVisibility("all")
    setSearch("")
    setDebouncedQ("")
    setPage(1)
  }

  const [detailId, setDetailId] = useState<string | null>(null)
  const [detail, setDetail] = useState<AdminReview | null>(null)
  const [detailLoadedKey, setDetailLoadedKey] = useState<string | null>(null)
  const [detailError, setDetailError] = useState<string | null>(null)
  const [detailReloadKey, setDetailReloadKey] = useState(0)

  const detailRequestKey = detailId
    ? `${detailId}|${detailReloadKey}`
    : null
  const detailLoading =
    Boolean(detailId) && detailLoadedKey !== detailRequestKey && !detailError

  useEffect(() => {
    if (!detailId) return
    let active = true
    const key = `${detailId}|${detailReloadKey}`
    fetchAdminReview(detailId)
      .then((data) => {
        if (!active) return
        setDetail(data)
        setDetailError(null)
        setDetailLoadedKey(key)
      })
      .catch((err) => {
        if (!active) return
        setDetail(null)
        setDetailError(
          err instanceof ApiClientError
            ? err.message
            : "Unable to load review details."
        )
        setDetailLoadedKey(key)
      })
    return () => {
      active = false
    }
  }, [detailId, detailReloadKey])

  const [moderationTarget, setModerationTarget] = useState<{
    review: AdminReview
    nextVisible: boolean
  } | null>(null)
  const [moderationReason, setModerationReason] = useState("")
  const [moderationError, setModerationError] = useState<string | null>(null)
  const [moderationBusy, setModerationBusy] = useState(false)

  const openModeration = (review: AdminReview, nextVisible: boolean) => {
    setModerationReason("")
    setModerationError(null)
    setModerationTarget({ review, nextVisible })
  }

  const handleModerationSubmit = async () => {
    if (!moderationTarget) return
    const { review, nextVisible } = moderationTarget
    setModerationBusy(true)
    setModerationError(null)
    try {
      await setAdminReviewVisibility(review.id, {
        isVisible: nextVisible,
        reason: moderationReason.trim() || undefined,
      })
      toast.success(nextVisible ? "Review restored" : "Review hidden", {
        description: nextVisible
          ? `Review ${review.appointmentCode} is visible on the doctor profile again.`
          : `Review ${review.appointmentCode} was hidden from public ratings.`,
      })
      setModerationTarget(null)
      refresh()
      if (detailId === review.id) {
        setDetailReloadKey((value) => value + 1)
      }
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Unable to update review visibility."
      setModerationError(message)
      toast.error("Moderation action failed", { description: message })
    } finally {
      setModerationBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <Card className="rounded-3xl">
        <CardHeader className="gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-foreground">
                <MessageSquareText className="size-4.5 text-primary" />
                Review moderation
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Inspect patient reviews, hide abusive or inaccurate feedback and
                restore reviews when appropriate. Hidden reviews are excluded
                from public doctor ratings.
              </p>
            </div>
            <Button variant="outline" onClick={refresh} disabled={loading}>
              <RefreshCw className={cn(loading && "animate-spin")} />
              Refresh
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_1.1fr_auto]">
            <div className="space-y-1.5">
              <Label htmlFor="admin-review-visibility">Visibility</Label>
              <Select
                id="admin-review-visibility"
                value={visibility}
                onChange={(event) => {
                  setVisibility(
                    event.target.value as ReviewVisibilityFilter
                  )
                  setPage(1)
                }}
              >
                {VISIBILITY_FILTERS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="admin-review-search">Search</Label>
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground/75"
                />
                <Input
                  id="admin-review-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Doctor, patient, appointment or comment"
                  className="pl-10.5"
                />
              </div>
            </div>
            <div className="flex items-end">
              <Button
                variant="outline"
                className="w-full"
                onClick={clearFilters}
                disabled={!hasActiveFilters}
              >
                Clear
              </Button>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            {loading
              ? "Loading reviews..."
              : `${pagination.total} review${pagination.total === 1 ? "" : "s"} match the current filters.`}
          </p>
        </CardHeader>
      </Card>

      {loading ? (
        <AdminReviewsSkeleton />
      ) : error ? (
        <ErrorState
          title="Unable to load reviews"
          message={error}
          onRetry={() => {
            setError(null)
            refresh()
          }}
        />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={
            hasActiveFilters
              ? "No reviews match these filters"
              : "No reviews submitted yet"
          }
          description={
            hasActiveFilters
              ? "Try a different visibility filter or search term."
              : "Patient reviews from completed consultations will appear here for moderation."
          }
          action={
            hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <Card className="overflow-hidden rounded-3xl">
            <CardContent className="p-0">
              <Table className="min-w-[1040px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>Doctor</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Comment</TableHead>
                    <TableHead>Visibility</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reviews.map((review) => (
                    <TableRow key={review.id}>
                      <TableCell>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {review.patient?.name ?? "Patient unavailable"}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {review.patient?.email ?? review.patientId}
                          </p>
                          <p className="font-mono text-[11px] font-semibold text-primary-strong">
                            {review.appointmentCode}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-foreground">
                        {review.doctorName}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <Star className="size-4 fill-amber-400 text-amber-400" />
                          <span className="text-sm font-bold text-foreground">
                            {review.rating}/5
                          </span>
                        </div>
                        <StarRatingDisplay
                          value={review.rating}
                          showValue={false}
                          className="mt-1"
                        />
                      </TableCell>
                      <TableCell>
                        {review.comment ? (
                          <p className="line-clamp-2 max-w-[260px] text-sm leading-relaxed text-muted-foreground">
                            {review.comment}
                          </p>
                        ) : (
                          <span className="text-xs text-muted-foreground italic">
                            No comment
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <VisibilityBadge visible={review.isVisible} />
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {formatDateTime(review.createdAt)}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setDetailId(review.id)}
                          >
                            <Eye />
                            View
                          </Button>
                          {review.isVisible ? (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => openModeration(review, false)}
                            >
                              <EyeOff />
                              Hide
                            </Button>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openModeration(review, true)}
                            >
                              <RotateCcw />
                              Restore
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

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

      {/* Review detail dialog */}
      <Dialog
        open={Boolean(detailId)}
        onOpenChange={(open) => {
          if (!open) {
            setDetailId(null)
            setDetail(null)
            setDetailError(null)
          }
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Review details</DialogTitle>
            <DialogDescription>
              Full review content, patient and moderation history.
            </DialogDescription>
          </DialogHeader>

          {detailLoading ? (
            <div
              className="space-y-3"
              role="status"
              aria-label="Loading review details"
            >
              <Skeleton className="h-24 rounded-2xl" />
              <Skeleton className="h-32 rounded-2xl" />
            </div>
          ) : detailError ? (
            <ErrorState
              title="Unable to load review"
              message={detailError}
              onRetry={() => {
                setDetailError(null)
                setDetailReloadKey((value) => value + 1)
              }}
            />
          ) : detail ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <VisibilityBadge visible={detail.isVisible} />
                <Badge variant="outline" className="font-mono font-semibold">
                  {detail.appointmentCode}
                </Badge>
                <StarRatingDisplay value={detail.rating} count={undefined} />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-border/60 bg-muted/25 px-4 py-3">
                  <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                    Patient
                  </p>
                  <p className="mt-1 text-sm font-bold text-foreground">
                    {detail.patient?.name ?? "Unavailable"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {detail.patient?.email ?? detail.patientId}
                  </p>
                </div>
                <div className="rounded-2xl border border-border/60 bg-muted/25 px-4 py-3">
                  <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                    Doctor
                  </p>
                  <p className="mt-1 text-sm font-bold text-foreground">
                    {detail.doctorName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Submitted {formatDateTime(detail.createdAt)}
                    {detail.editedAt
                      ? ` · edited ${formatDateTime(detail.editedAt)}`
                      : ""}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-border/60 bg-card p-4">
                <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                  Comment
                </p>
                {detail.comment ? (
                  <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-foreground">
                    {detail.comment}
                  </p>
                ) : (
                  <p className="mt-2 text-sm text-muted-foreground italic">
                    No written comment was provided.
                  </p>
                )}
              </div>

              {!detail.isVisible || detail.moderatedAt ? (
                <div className="rounded-2xl border border-border/60 bg-muted/25 px-4 py-3">
                  <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                    <ShieldCheck className="size-3.5 text-primary" />
                    Moderation
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {detail.moderatedAt
                      ? `Last moderated ${formatDateTime(detail.moderatedAt)}${detail.moderatedBy ? ` by admin ${detail.moderatedBy}` : ""}.`
                      : "No moderation actions recorded yet."}
                  </p>
                  {detail.moderationReason ? (
                    <p className="mt-1 text-sm font-medium text-foreground">
                      {detail.moderationReason}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}

          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailId(null)}>
              Close
            </Button>
            {detail ? (
              detail.isVisible ? (
                <Button
                  variant="destructive"
                  onClick={() => {
                    const target = detail
                    setDetailId(null)
                    openModeration(target, false)
                  }}
                >
                  <EyeOff />
                  Hide review
                </Button>
              ) : (
                <Button
                  onClick={() => {
                    const target = detail
                    setDetailId(null)
                    openModeration(target, true)
                  }}
                >
                  <RotateCcw />
                  Restore review
                </Button>
              )
            ) : null}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Moderation dialog */}
      <Dialog
        open={Boolean(moderationTarget)}
        onOpenChange={(open) => {
          if (!open && !moderationBusy) setModerationTarget(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          {moderationTarget ? (
            <>
              <DialogHeader>
                <span
                  className={cn(
                    "mb-1 inline-flex size-11 items-center justify-center rounded-2xl",
                    moderationTarget.nextVisible
                      ? "bg-primary-soft text-primary-strong"
                      : "bg-destructive/12 text-destructive"
                  )}
                >
                  {moderationTarget.nextVisible ? (
                    <RotateCcw className="size-5" />
                  ) : (
                    <ShieldAlert className="size-5" />
                  )}
                </span>
                <DialogTitle>
                  {moderationTarget.nextVisible
                    ? "Restore this review?"
                    : "Hide this review?"}
                </DialogTitle>
                <DialogDescription>
                  {moderationTarget.nextVisible
                    ? `Restore review ${moderationTarget.review.appointmentCode} so it appears on ${moderationTarget.review.doctorName}'s public profile and counts toward the rating.`
                    : `Hide review ${moderationTarget.review.appointmentCode} from ${moderationTarget.review.doctorName}'s public profile and exclude it from the rating summary. The patient will still see it marked as hidden.`}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-1.5">
                <Label htmlFor="moderation-reason">
                  Reason (optional)
                </Label>
                <Textarea
                  id="moderation-reason"
                  value={moderationReason}
                  onChange={(event) => {
                    setModerationReason(event.target.value)
                    if (moderationError) setModerationError(null)
                  }}
                  placeholder={
                    moderationTarget.nextVisible
                      ? "Note why this review is being restored."
                      : "Explain why this review is being hidden (shown to the patient when hidden)."
                  }
                  maxLength={500}
                  rows={3}
                  disabled={moderationBusy}
                />
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Maximum 500 characters.</span>
                  <span>{moderationReason.length}/500</span>
                </div>
              </div>

              {moderationError ? (
                <Alert variant="destructive">
                  <AlertCircle />
                  <AlertDescription>{moderationError}</AlertDescription>
                </Alert>
              ) : null}

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setModerationTarget(null)}
                  disabled={moderationBusy}
                >
                  Cancel
                </Button>
                <Button
                  variant={
                    moderationTarget.nextVisible ? "default" : "destructive"
                  }
                  onClick={() => void handleModerationSubmit()}
                  disabled={moderationBusy}
                >
                  {moderationBusy ? (
                    <Spinner className="size-4 [&>span:first-child]:border-current/25 [&>span:last-child]:border-t-current" />
                  ) : moderationTarget.nextVisible ? (
                    <RotateCcw />
                  ) : (
                    <EyeOff />
                  )}
                  {moderationBusy
                    ? "Saving..."
                    : moderationTarget.nextVisible
                      ? "Restore review"
                      : "Hide review"}
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
