import { apiFetch } from "./api"
import { publicFetch } from "./public-api"
import type {
  AdminReview,
  AdminReviewListResponse,
  AdminReviewQuery,
  AdminReviewVisibilityInput,
  CreateReviewInput,
  DoctorReviewsResponse,
  PatientReview,
  PatientReviewListResponse,
  PatientReviewQuery,
  UpdateReviewInput,
} from "@/types/reviews"

function buildQuery(
  params: Record<string, string | number | undefined | null>
): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue
    const text = String(value).trim()
    if (text.length === 0) continue
    search.set(key, text)
  }
  const query = search.toString()
  return query ? `?${query}` : ""
}

export async function createReview(
  input: CreateReviewInput
): Promise<PatientReview> {
  const data = await apiFetch<{ review: PatientReview }>("/reviews", {
    method: "POST",
    body: JSON.stringify(input),
  })
  return data.review
}

export async function updateReview(
  reviewId: string,
  input: UpdateReviewInput
): Promise<PatientReview> {
  const data = await apiFetch<{ review: PatientReview }>(
    `/reviews/${encodeURIComponent(reviewId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    }
  )
  return data.review
}

export async function fetchMyReviews(
  query: PatientReviewQuery = {}
): Promise<PatientReviewListResponse> {
  const qs = buildQuery({
    appointmentId: query.appointmentId,
    page: query.page,
    pageSize: query.pageSize,
  })
  return apiFetch<PatientReviewListResponse>(`/reviews/my${qs}`)
}

export async function fetchDoctorReviews(
  doctorId: string,
  page = 1,
  pageSize = 6
): Promise<DoctorReviewsResponse> {
  const qs = buildQuery({ page, pageSize })
  return publicFetch<DoctorReviewsResponse>(
    `/doctors/${encodeURIComponent(doctorId)}/reviews${qs}`
  )
}

export async function fetchAdminReviews(
  query: AdminReviewQuery = {}
): Promise<AdminReviewListResponse> {
  const qs = buildQuery({
    visibility: query.visibility,
    q: query.q,
    page: query.page,
    pageSize: query.pageSize,
  })
  return apiFetch<AdminReviewListResponse>(`/admin/reviews${qs}`)
}

export async function fetchAdminReview(id: string): Promise<AdminReview> {
  const data = await apiFetch<{ review: AdminReview }>(
    `/admin/reviews/${encodeURIComponent(id)}`
  )
  return data.review
}

export async function setAdminReviewVisibility(
  reviewId: string,
  input: AdminReviewVisibilityInput
): Promise<AdminReview> {
  const data = await apiFetch<{ review: AdminReview }>(
    `/admin/reviews/${encodeURIComponent(reviewId)}/visibility`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    }
  )
  return data.review
}
