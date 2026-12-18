import type { PaginationMeta } from "@/types/catalog"

export type PaymentStatus = "unpaid" | "paid" | "failed" | "expired"
export type PaymentStatusFilter = PaymentStatus | "all"

export interface TransactionPatient {
  id: string
  name: string
  email: string
}

export interface Transaction {
  id: string
  code: string
  appointmentId: string
  appointmentCode: string
  slotId: string
  patientId: string
  providerId: string
  providerName: string
  patient?: TransactionPatient | null
  amount: number
  amountCents: number
  currency: string
  status: PaymentStatus
  stripeCheckoutSessionId: string | null
  stripePaymentIntentId: string | null
  stripeEventId: string | null
  failureReason: string | null
  paymentDeadline: string
  createdAt: string
  updatedAt: string
  paidAt: string | null
  failedAt: string | null
  expiredAt: string | null
}

export interface PaymentAppointmentSummary {
  id: string
  code: string
  status: string
  paymentStatus: PaymentStatus
  paymentDeadline: string | null
  paidAt: string | null
  providerName: string
  date: string
  startTime: string
  endTime: string
  mode: string
  consultationFee: number
  currency: string
}

export interface AppointmentPaymentInfo {
  appointmentId: string
  appointmentCode: string
  appointmentStatus: string
  paymentStatus: PaymentStatus
  paymentDeadline: string | null
  paidAt: string | null
  amount: number
  currency: string
  canPay: boolean
  paymentExpired: boolean
  activeTransaction: Transaction | null
  latestTransaction: Transaction | null
  serverTime: string
}

export interface CheckoutSessionResponse {
  checkoutUrl: string
  sessionId: string
  reused: boolean
  transaction: Transaction
  paymentDeadline: string
}

export interface CheckoutSessionResult {
  sessionId: string
  transaction: Transaction
  appointment: PaymentAppointmentSummary
  serverTime: string
}

export interface TransactionListResponse {
  transactions: Transaction[]
  pagination: PaginationMeta
}

export interface PatientTransactionQuery {
  status?: PaymentStatusFilter
  appointmentId?: string
  page?: number
  pageSize?: number
}

export interface AdminTransactionQuery {
  status?: PaymentStatusFilter
  q?: string
  from?: string
  to?: string
  appointmentId?: string
  patientId?: string
  providerId?: string
  page?: number
  pageSize?: number
}
