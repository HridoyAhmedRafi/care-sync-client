"use client"

import { ErrorState } from "@/components/shared/error-state"
import { Spinner } from "@/components/shared/loading-state"
import { StarRatingInput } from "@/components/shared/star-rating"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { ApiClientError } from "@/lib/api"
import { formatDateOnly, formatTimeRange } from "@/lib/format"
import { createReview, fetchMyReviews, updateReview } from "@/lib/reviews"
import type { Appointment } from "@/types/appointments"
import type { PatientReview } from "@/types/reviews"
import {
  AlertCircle,
  MessageSquareText,
  ShieldAlert,
  Star,
} from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"

interface ReviewDialogProps {
  appointment: Appointment
  onClose: () => void
  onSaved: () => void
}

export function ReviewDialog({
  appointment,
  onClose,
  onSaved,
}: ReviewDialogProps) {
  const existingReviewId = appointment.review?.id ?? null
  const isEdit = Boolean(existingReviewId)

  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")
  const [existingLoadedKey, setExistingLoadedKey] = useState<string | null>(
    isEdit ? null : "new"
  )
  const [loadError, setLoadError] = useState<string | null>(null)
  const [retryKey, setRetryKey] = useState(0)
  const [existingReview, setExistingReview] = useState<PatientReview | null>(
    null
  )
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const existingRequestKey =
    existingReviewId !== null ? `${existingReviewId}|${retryKey}` : null
  const loadingExisting =
    isEdit && existingLoadedKey !== existingRequestKey && !loadError

  useEffect(() => {
    if (!existingReviewId) return
    let active = true
    const key = `${existingReviewId}|${retryKey}`
    fetchMyReviews({
      appointmentId: appointment.id,
      page: 1,
      pageSize: 1,
    })
      .then((data) => {
        if (!active) return
        const review = data.reviews[0] ?? null
        if (!review) {
          setLoadError("We could not find your review for this appointment.")
        } else {
          setExistingReview(review)
          setRating(review.rating)
          setComment(review.comment ?? "")
          setLoadError(null)
        }
        setExistingLoadedKey(key)
      })
      .catch((err) => {
        if (!active) return
        setLoadError(
          err instanceof ApiClientError
            ? err.message
            : "Unable to load your existing review."
        )
        setExistingLoadedKey(key)
      })
    return () => {
      active = false
    }
  }, [appointment.id, existingReviewId, retryKey])

  const handleSubmit = async () => {
    if (rating < 1 || rating > 5) {
      setFormError("Select a rating from 1 to 5 stars.")
      return
    }
    setBusy(true)
    setFormError(null)
    try {
      const trimmed = comment.trim()
      if (existingReviewId) {
        await updateReview(existingReviewId, {
          rating,
          comment: trimmed,
        })
        toast.success("Review updated", {
          description: `Your feedback for ${appointment.provider.name} was updated.`,
        })
      } else {
        await createReview({
          appointmentId: appointment.id,
          rating,
          comment: trimmed || undefined,
        })
        toast.success("Review submitted", {
          description: `Thank you for reviewing ${appointment.provider.name}.`,
        })
      }
      onSaved()
      onClose()
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Unable to save your review. Please try again."
      setFormError(message)
      toast.error(isEdit ? "Could not update review" : "Could not submit review", {
        description: message,
      })
    } finally {
      setBusy(false)
    }
  }

  const hiddenByModeration =
    existingReview && !existingReview.isVisible
      ? existingReview.moderationReason ??
        "This review is currently hidden by platform moderation."
      : null

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose()
      }}
    >
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <span className="mb-1 inline-flex size-11 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-600">
            {isEdit ? (
              <Star className="size-5 fill-amber-400 text-amber-400" />
            ) : (
              <MessageSquareText className="size-5" />
            )}
          </span>
          <DialogTitle>
            {isEdit ? "Edit your review" : "Rate your consultation"}
          </DialogTitle>
          <DialogDescription>
            {appointment.provider.name} ·{" "}
            {formatDateOnly(appointment.date, { weekday: true })} ·{" "}
            {formatTimeRange(appointment.startTime, appointment.endTime)}
          </DialogDescription>
        </DialogHeader>

        {loadingExisting ? (
          <div
            className="space-y-4"
            role="status"
            aria-label="Loading your review"
          >
            <Skeleton className="h-12 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
          </div>
        ) : loadError ? (
          <ErrorState
            title="Unable to load your review"
            message={loadError}
            onRetry={() => {
              setLoadError(null)
              setRetryKey((value) => value + 1)
            }}
          />
        ) : (
          <div className="space-y-5">
            {hiddenByModeration ? (
              <Alert variant="destructive">
                <ShieldAlert />
                <AlertDescription>
                  This review is hidden from the public doctor profile.{" "}
                  {hiddenByModeration}
                </AlertDescription>
              </Alert>
            ) : null}

            <div className="space-y-2">
              <Label>Your rating</Label>
              <div className="flex flex-wrap items-center gap-3">
                <StarRatingInput
                  value={rating}
                  onChange={(value) => {
                    setRating(value)
                    if (formError) setFormError(null)
                  }}
                  disabled={busy}
                />
                <Badge variant="outline" className="font-semibold">
                  {rating > 0 ? `${rating} / 5` : "Not rated"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                {rating === 5
                  ? "Excellent"
                  : rating === 4
                    ? "Very good"
                    : rating === 3
                      ? "Good"
                      : rating === 2
                        ? "Fair"
                        : rating === 1
                          ? "Poor"
                          : "Choose a star rating from 1 to 5."}
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="review-comment">
                Comment (optional)
              </Label>
              <Textarea
                id="review-comment"
                value={comment}
                onChange={(event) => {
                  setComment(event.target.value)
                  if (formError) setFormError(null)
                }}
                placeholder="Share what went well or how your consultation could improve."
                maxLength={2000}
                rows={4}
                disabled={busy}
              />
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  Your name is shortened publicly (for example, &quot;A.
                  Patient&quot;).
                </span>
                <span>{comment.length}/2000</span>
              </div>
            </div>

            {formError ? (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button
            onClick={() => void handleSubmit()}
            disabled={busy || loadingExisting || Boolean(loadError) || rating < 1}
          >
            {busy ? (
              <Spinner className="size-4 [&>span:first-child]:border-current/25 [&>span:last-child]:border-t-current" />
            ) : (
              <Star />
            )}
            {busy
              ? "Saving..."
              : isEdit
                ? "Update review"
                : "Submit review"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
