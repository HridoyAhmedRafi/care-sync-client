import type { AppointmentStatus } from "@/types/appointments"
import type {
  PaginationMeta,
  ProviderType,
  VerificationStatus,
} from "@/types/catalog"

export type AnalyticsRangePreset =
  | "today"
  | "7d"
  | "30d"
  | "month"
  | "year"
  | "custom"

export type TrendGranularity = "day" | "month"

export interface AnalyticsRangeInfo {
  preset: AnalyticsRangePreset
  from: string
  to: string
  timezone: "UTC"
  days: number
  granularity: TrendGranularity
}

export interface AnalyticsDateBasis {
  appointments: string
  revenue: string
  reviews: string
  timezone: "UTC"
}

export interface AppointmentTrendPoint {
  bucket: string
  count: number
}

export interface RevenueTrendPoint {
  bucket: string
  revenue: number
  payments: number
}

export interface DepartmentPerformanceItem {
  departmentId: string | null
  departmentName: string
  appointments: number
  completed: number
  completionRate: number
}

export interface StatusCountItem {
  status: AppointmentStatus
  count: number
}

export interface OperatorAnalyticsScope {
  providerId: string
  providerName: string
  providerType: ProviderType
  verificationStatus: VerificationStatus
  isActive: boolean
}

export interface OperatorAnalyticsSummary {
  totalAppointments: number
  pendingAppointments: number
  confirmedAppointments: number
  inProgressAppointments: number
  completedAppointments: number
  cancelledAppointments: number
  noShowAppointments: number
  completionRate: number
  totalRevenue: number
  currency: string
  paidPayments: number
  averageRating: number
  totalReviews: number
}

export interface OperatorAnalyticsOverview {
  scope: OperatorAnalyticsScope
  range: AnalyticsRangeInfo
  dateBasis: AnalyticsDateBasis
  summary: OperatorAnalyticsSummary
  statusBreakdown: StatusCountItem[]
  appointmentTrend: AppointmentTrendPoint[]
  revenueTrend: RevenueTrendPoint[]
  topDepartments: DepartmentPerformanceItem[]
}

export interface AdminAnalyticsSummary {
  totalUsers: number
  totalPatients: number
  totalOperators: number
  totalDoctors: number
  totalClinics: number
  totalProviders: number
  totalAppointments: number
  activeAppointments: number
  pendingAppointments: number
  confirmedAppointments: number
  inProgressAppointments: number
  completedAppointments: number
  cancelledAppointments: number
  noShowAppointments: number
  completionRate: number
  totalRevenue: number
  currency: string
  paidPayments: number
  averageRating: number
  totalReviews: number
}

export interface ProviderVerificationOverview {
  totalProviders: number
  pending: number
  approved: number
  rejected: number
  suspended: number
  active: number
}

export interface ProviderPerformanceItem {
  providerId: string
  name: string
  providerType: ProviderType
  verificationStatus: VerificationStatus
  isActive: boolean
  departments: string[]
  totalAppointments: number
  completedAppointments: number
  cancelledAppointments: number
  completionRate: number
  totalRevenue: number
  currency: string
  paidPayments: number
  averageRating: number
  totalReviews: number
}

export interface AdminAnalyticsOverview {
  range: AnalyticsRangeInfo
  dateBasis: AnalyticsDateBasis
  snapshotMetrics: string[]
  summary: AdminAnalyticsSummary
  appointmentTrend: AppointmentTrendPoint[]
  revenueTrend: RevenueTrendPoint[]
  topDepartments: DepartmentPerformanceItem[]
  providerVerification: ProviderVerificationOverview
  topProviders: ProviderPerformanceItem[]
}

export interface AdminAnalyticsDoctorsResponse {
  range: AnalyticsRangeInfo
  dateBasis: AnalyticsDateBasis
  providers: ProviderPerformanceItem[]
  pagination: PaginationMeta
}

export interface RevenueByProviderItem {
  providerId: string
  providerName: string
  revenue: number
  paidPayments: number
}

export interface AdminAnalyticsRevenue {
  range: AnalyticsRangeInfo
  dateBasis: AnalyticsDateBasis
  summary: {
    totalRevenue: number
    currency: string
    paidPayments: number
    averagePayment: number
  }
  revenueTrend: RevenueTrendPoint[]
  byProvider: RevenueByProviderItem[]
}

export interface AnalyticsRangeQuery {
  range: AnalyticsRangePreset
  from?: string
  to?: string
}

export type ProviderTypeFilter = "all" | ProviderType
export type VerificationStatusFilter = "all" | VerificationStatus

export interface AdminAnalyticsDoctorsQuery extends AnalyticsRangeQuery {
  providerType?: ProviderTypeFilter
  verificationStatus?: VerificationStatusFilter
  page?: number
  pageSize?: number
}
