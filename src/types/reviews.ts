import type { PaginationMeta } from "@/types/catalog"

export type ReviewVisibilityFilter = "all" | "visible" | "hidden"

export interface PublicReview {
  id: string
  doctorId: string
  rating: number
  comment: string | null
  reviewerName: string
  createdAt: string
  updatedAt: string
  editedAt: string | null
}

export interface PatientReview {
  id: string
  appointmentId: string
  appointmentCode: string
  doctorId: string
  doctorName: string
  clinicId: string | null
  rating: number
  comment: string | null
  isVisible: boolean
  moderationReason: string | null
  createdAt: string
  updatedAt: string
  editedAt: string | null
}

export interface AdminReviewPatient {
  id: string
  name: string
  email: string
}

export interface AdminReview extends PatientReview {
  patientId: string
  patient: AdminReviewPatient | null
  moderatedBy: string | null
  moderatedAt: string | null
}

export interface DoctorRatingSummary {
  averageRating: number
  totalReviews: number
}

export interface DoctorReviewsResponse {
  doctorId: string
  reviews: PublicReview[]
  summary: DoctorRatingSummary
  pagination: PaginationMeta
}

export interface PatientReviewListResponse {
  reviews: PatientReview[]
  pagination: PaginationMeta
}

export interface AdminReviewListResponse {
  reviews: AdminReview[]
  pagination: PaginationMeta
}

export interface CreateReviewInput {
  appointmentId: string
  rating: number
  comment?: string
}

export interface UpdateReviewInput {
  rating?: number
  comment?: string
}

export interface PatientReviewQuery {
  appointmentId?: string
  page?: number
  pageSize?: number
}

export interface AdminReviewQuery {
  visibility?: ReviewVisibilityFilter
  q?: string
  page?: number
  pageSize?: number
}

export interface AdminReviewVisibilityInput {
  isVisible: boolean
  reason?: string
}
