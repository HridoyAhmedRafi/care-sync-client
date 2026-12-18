import { ApiClientError, apiFetch, getAccessToken } from "./api"
import { API_BASE_URL } from "./auth-client"
import type {
  Prescription,
  PrescriptionInput,
  PrescriptionListResponse,
  PrescriptionQuery,
} from "@/types/prescriptions"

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

export async function issuePrescription(
  appointmentId: string,
  input: PrescriptionInput
): Promise<Prescription> {
  const data = await apiFetch<{ prescription: Prescription }>(
    `/appointments/${encodeURIComponent(appointmentId)}/prescriptions`,
    {
      method: "POST",
      body: JSON.stringify(input),
    }
  )
  return data.prescription
}

export async function fetchMyPrescriptions(
  query: PrescriptionQuery = {}
): Promise<PrescriptionListResponse> {
  const qs = buildQuery({
    page: query.page,
    pageSize: query.pageSize,
  })
  return apiFetch<PrescriptionListResponse>(`/prescriptions/my${qs}`)
}

export async function fetchOperatorPrescriptions(
  query: PrescriptionQuery = {}
): Promise<PrescriptionListResponse> {
  const qs = buildQuery({
    q: query.q,
    page: query.page,
    pageSize: query.pageSize,
  })
  return apiFetch<PrescriptionListResponse>(`/operator/prescriptions${qs}`)
}

export async function fetchPrescription(id: string): Promise<Prescription> {
  const data = await apiFetch<{ prescription: Prescription }>(
    `/prescriptions/${encodeURIComponent(id)}`
  )
  return data.prescription
}

function parseFilename(header: string | null, fallback: string): string {
  if (!header) return fallback
  const match = /filename="?([^";]+)"?/i.exec(header)
  return match?.[1]?.trim() || fallback
}

async function requestPrescriptionHtml(
  prescriptionId: string,
  download: boolean
): Promise<Response> {
  const request = async (forceRefresh: boolean) => {
    const token = await getAccessToken(forceRefresh)
    if (!token) {
      throw new ApiClientError(401, "Not authenticated. Please sign in again.")
    }
    const query = download ? "?download=1" : ""
    return fetch(
      `${API_BASE_URL}/api/v1/prescriptions/${encodeURIComponent(prescriptionId)}/print${query}`,
      {
        method: "GET",
        credentials: "include",
        headers: { Authorization: `Bearer ${token}` },
      }
    )
  }

  let response = await request(false)
  if (response.status === 401) {
    response = await request(true)
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      message?: string
    } | null
    throw new ApiClientError(
      response.status,
      body?.message ?? "Unable to load the prescription document."
    )
  }
  return response
}

export async function downloadPrescription(
  prescriptionId: string,
  fallbackCode?: string
): Promise<void> {
  const response = await requestPrescriptionHtml(prescriptionId, true)
  const blob = await response.blob()
  const filename = parseFilename(
    response.headers.get("content-disposition"),
    `CareSync-Prescription-${fallbackCode ?? prescriptionId}.html`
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

export async function printPrescription(
  prescriptionId: string,
  fallbackCode?: string
): Promise<void> {
  const printWindow = window.open("", "_blank")
  try {
    const response = await requestPrescriptionHtml(prescriptionId, false)
    const html = await response.text()
    if (printWindow) {
      printWindow.document.open()
      printWindow.document.write(html)
      printWindow.document.close()
      try {
        printWindow.opener = null
      } catch {
        // Ignore if the browser disallows clearing opener.
      }
      printWindow.focus()
      printWindow.setTimeout(() => {
        printWindow.focus()
        printWindow.print()
      }, 300)
      return
    }
    const blob = new Blob([html], { type: "text/html;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.target = "_blank"
    anchor.rel = "noopener noreferrer"
    anchor.download = `CareSync-Prescription-${fallbackCode ?? prescriptionId}.html`
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  } catch (error) {
    printWindow?.close()
    throw error
  }
}
