import { ApiClientError, apiFetch, getAccessToken } from "./api"
import { API_BASE_URL } from "./auth-client"
import type {
  AdminTransactionQuery,
  AppointmentPaymentInfo,
  CheckoutSessionResponse,
  CheckoutSessionResult,
  PatientTransactionQuery,
  Transaction,
  TransactionListResponse,
} from "@/types/payments"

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

export async function createCheckoutSession(
  appointmentId: string
): Promise<CheckoutSessionResponse> {
  return apiFetch<CheckoutSessionResponse>("/payments/checkout", {
    method: "POST",
    body: JSON.stringify({ appointmentId }),
  })
}

export async function fetchAppointmentPaymentInfo(
  appointmentId: string
): Promise<AppointmentPaymentInfo> {
  const data = await apiFetch<{ payment: AppointmentPaymentInfo }>(
    `/payments/appointments/${encodeURIComponent(appointmentId)}`
  )
  return data.payment
}

export async function fetchMyTransactions(
  query: PatientTransactionQuery = {}
): Promise<TransactionListResponse> {
  const qs = buildQuery({
    status: query.status,
    appointmentId: query.appointmentId,
    page: query.page,
    pageSize: query.pageSize,
  })
  return apiFetch<TransactionListResponse>(`/payments${qs}`)
}

export async function fetchMyTransaction(id: string): Promise<Transaction> {
  const data = await apiFetch<{ transaction: Transaction }>(
    `/payments/${encodeURIComponent(id)}`
  )
  return data.transaction
}

export async function fetchCheckoutSessionStatus(
  sessionId: string
): Promise<CheckoutSessionResult> {
  return apiFetch<CheckoutSessionResult>(
    `/payments/checkout-sessions/${encodeURIComponent(sessionId)}`
  )
}

function parseReceiptFilename(header: string | null, fallback: string): string {
  if (!header) return fallback
  const match = /filename="?([^";]+)"?/i.exec(header)
  return match?.[1]?.trim() || fallback
}

export async function downloadPaymentReceipt(
  transactionId: string,
  fallbackCode?: string
): Promise<void> {
  const requestReceipt = async (forceRefresh: boolean) => {
    const token = await getAccessToken(forceRefresh)
    if (!token) {
      throw new ApiClientError(401, "Not authenticated. Please sign in again.")
    }
    return fetch(
      `${API_BASE_URL}/api/v1/payments/${encodeURIComponent(transactionId)}/receipt`,
      {
        method: "GET",
        credentials: "include",
        headers: { Authorization: `Bearer ${token}` },
      }
    )
  }

  let response = await requestReceipt(false)
  if (response.status === 401) {
    response = await requestReceipt(true)
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      message?: string
    } | null
    throw new ApiClientError(
      response.status,
      body?.message ?? "Unable to download the payment receipt."
    )
  }

  const blob = await response.blob()
  const filename = parseReceiptFilename(
    response.headers.get("content-disposition"),
    `CareSync-Receipt-${fallbackCode ?? transactionId}.html`
  )
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// ---- Admin transaction audit ----

export async function fetchAdminTransactions(
  query: AdminTransactionQuery = {}
): Promise<TransactionListResponse> {
  const qs = buildQuery({
    status: query.status,
    q: query.q,
    from: query.from,
    to: query.to,
    appointmentId: query.appointmentId,
    patientId: query.patientId,
    providerId: query.providerId,
    page: query.page,
    pageSize: query.pageSize,
  })
  return apiFetch<TransactionListResponse>(`/admin/transactions${qs}`)
}

export async function fetchAdminTransaction(id: string): Promise<Transaction> {
  const data = await apiFetch<{ transaction: Transaction }>(
    `/admin/transactions/${encodeURIComponent(id)}`
  )
  return data.transaction
}
