"use client"

import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Pagination } from "@/components/shared/pagination"
import { StarRatingDisplay } from "@/components/shared/star-rating"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiClientError } from "@/lib/api"
import { formatDate, formatDateTime, getInitials } from "@/lib/format"
import { fetchDoctorReviews } from "@/lib/reviews"
import type { PaginationMeta } from "@/types/catalog"
import type { DoctorRatingSummary, PublicReview } from "@/types/reviews"
import { MessageSquareText, Star } from "lucide-react"
import { useEffect, useState } from "react"

const PAGE_SIZE = 6

export function DoctorReviews({
  doctorId,
  initialSummary,
}: {
  doctorId: string
  initialSummary: DoctorRatingSummary
}) {
  const [page, setPage] = useState(1)
  const [reviews, setReviews] = useState<PublicReview[]>([])
  const [summary, setSummary] = useState<DoctorRatingSummary>(initialSummary)
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    pageSize: PAGE_SIZE,
    totalPages: 0,
  })
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const requestKey = `${doctorId}|${page}|${reloadKey}`
  const loading = loadedKey !== requestKey

  useEffect(() => {
    let active = true
    fetchDoctorReviews(doctorId, page, PAGE_SIZE)
      .then((data) => {
        if (!active) return
        setReviews(data.reviews)
        setSummary(data.summary)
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
            : "Unable to load patient reviews."
        )
        setLoadedKey(requestKey)
      })
    return () => {
      active = false
    }
  }, [doctorId, page, reloadKey, requestKey])

  return (
    <Card className="scroll-mt-24 rounded-3xl" id="reviews">
      <CardHeader className="gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-foreground">
              <MessageSquareText className="size-4.5 text-primary" />
              Patient reviews
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Verified feedback from patients who completed a consultation with
              this doctor. Reviews hidden by moderation are excluded.
            </p>
          </div>
          <div className="rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-3">
            <div className="flex items-center gap-2">
              <Star className="size-4.5 fill-amber-400 text-amber-400" />
              <span className="text-2xl font-extrabold tracking-tight text-foreground">
                {summary.totalReviews > 0
                  ? summary.averageRating.toFixed(1)
                  : "—"}
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                / 5
              </span>
            </div>
            <StarRatingDisplay
              value={summary.averageRating}
              count={summary.totalReviews}
              className="mt-1"
            />
            <p className="mt-1 text-[11px] font-medium text-muted-foreground">
              {summary.totalReviews === 0
                ? "No reviews yet"
                : `${summary.totalReviews} review${summary.totalReviews === 1 ? "" : "s"}`}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div
            className="space-y-3"
            role="status"
            aria-label="Loading patient reviews"
          >
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="space-y-3 rounded-2xl border border-border/60 bg-muted/20 p-4"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="size-9 rounded-full" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-3.5 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-4/5" />
              </div>
            ))}
          </div>
        ) : error ? (
          <ErrorState
            title="Unable to load patient reviews"
            message={error}
            onRetry={() => {
              setError(null)
              setReloadKey((value) => value + 1)
            }}
          />
        ) : reviews.length === 0 ? (
          <EmptyState
            icon={Star}
            title="No reviews yet"
            description="Reviews appear here after patients complete a consultation with this doctor."
          />
        ) : (
          <div className="space-y-4">
            <div className="grid gap-3 lg:grid-cols-2">
              {reviews.map((review) => (
                <article
                  key={review.id}
                  className="flex h-full flex-col gap-3 rounded-2xl border border-border/60 bg-muted/20 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar className="size-9">
                        <AvatarFallback className="bg-gradient-to-br from-brand-teal to-primary-strong text-[11px] font-bold text-white dark:text-brand-deep">
                          {getInitials(review.reviewerName)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-bold text-foreground">
                          {review.reviewerName}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          Verified patient · {formatDate(review.createdAt)}
                          {review.editedAt ? " · edited" : ""}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline" className="shrink-0 gap-1 font-semibold">
                      <Star className="fill-amber-400 text-amber-400" />
                      {review.rating}/5
                    </Badge>
                  </div>
                  <StarRatingDisplay
                    value={review.rating}
                    showValue={false}
                    size="sm"
                  />
                  {review.comment ? (
                    <p className="text-sm leading-relaxed whitespace-pre-line text-foreground/85">
                      {review.comment}
                    </p>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">
                      This patient left a rating without a written comment.
                    </p>
                  )}
                  {review.editedAt ? (
                    <p className="mt-auto text-[11px] text-muted-foreground">
                      Updated {formatDateTime(review.editedAt)}
                    </p>
                  ) : null}
                </article>
              ))}
            </div>
            <Pagination
              pagination={pagination}
              onPageChange={(nextPage) => {
                setPage(nextPage)
                document
                  .getElementById("reviews")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" })
              }}
              disabled={loading}
            />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
