import { apiFetch } from "./api"
import type {
  AdminAnalyticsDoctorsQuery,
  AdminAnalyticsDoctorsResponse,
  AdminAnalyticsOverview,
  AdminAnalyticsRevenue,
  AnalyticsRangeQuery,
  OperatorAnalyticsOverview,
} from "@/types/analytics"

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

function rangeParams(query: AnalyticsRangeQuery) {
  return {
    range: query.range,
    from: query.range === "custom" ? query.from : undefined,
    to: query.range === "custom" ? query.to : undefined,
  }
}

export async function fetchOperatorAnalyticsOverview(
  query: AnalyticsRangeQuery
): Promise<OperatorAnalyticsOverview> {
  const qs = buildQuery(rangeParams(query))
  return apiFetch<OperatorAnalyticsOverview>(
    `/operator/analytics/overview${qs}`,
    { cache: "no-store" }
  )
}

export async function fetchAdminAnalyticsOverview(
  query: AnalyticsRangeQuery
): Promise<AdminAnalyticsOverview> {
  const qs = buildQuery(rangeParams(query))
  return apiFetch<AdminAnalyticsOverview>(
    `/admin/analytics/overview${qs}`,
    { cache: "no-store" }
  )
}

export async function fetchAdminAnalyticsDoctors(
  query: AdminAnalyticsDoctorsQuery
): Promise<AdminAnalyticsDoctorsResponse> {
  const qs = buildQuery({
    ...rangeParams(query),
    providerType:
      query.providerType && query.providerType !== "all"
        ? query.providerType
        : undefined,
    verificationStatus:
      query.verificationStatus && query.verificationStatus !== "all"
        ? query.verificationStatus
        : undefined,
    page: query.page,
    pageSize: query.pageSize,
  })
  return apiFetch<AdminAnalyticsDoctorsResponse>(
    `/admin/analytics/doctors${qs}`,
    { cache: "no-store" }
  )
}

export async function fetchAdminAnalyticsRevenue(
  query: AnalyticsRangeQuery
): Promise<AdminAnalyticsRevenue> {
  const qs = buildQuery(rangeParams(query))
  return apiFetch<AdminAnalyticsRevenue>(
    `/admin/analytics/revenue${qs}`,
    { cache: "no-store" }
  )
}
