"use client"

import { AdminOverview } from "@/components/dashboard/admin-overview"
import { OperatorOverview } from "@/components/dashboard/operator-overview"
import { PatientOverview } from "@/components/dashboard/patient-overview"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiClientError, apiFetch } from "@/lib/api"
import type { Role, UserProfile } from "@/types/auth"
import { LayoutDashboard } from "lucide-react"
import { useEffect, useState } from "react"

function DashboardSkeleton() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading dashboard">
      <div className="space-y-3">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <Skeleton key={item} className="h-32 rounded-3xl" />
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Skeleton className="h-72 rounded-3xl" />
        <Skeleton className="h-72 rounded-3xl" />
      </div>
    </div>
  )
}

export function DashboardOverview({
  expectedRole,
}: {
  expectedRole?: Role
}) {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    apiFetch<{ user: UserProfile }>("/auth/me")
      .then(({ user }) => {
        if (!active) return
        setProfile(user)
        setError(null)
      })
      .catch((cause) => {
        if (!active) return
        setError(
          cause instanceof ApiClientError
            ? cause.message
            : "Unable to load your dashboard."
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [reloadKey])

  if (loading) return <DashboardSkeleton />

  if (error || !profile) {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow="Overview"
          title="Your CareSync dashboard"
          icon={LayoutDashboard}
        />
        <ErrorState
          title="We couldn't load your dashboard"
          message={error ?? "Dashboard access is unavailable."}
          onRetry={() => {
            setLoading(true)
            setError(null)
            setReloadKey((value) => value + 1)
          }}
        />
      </div>
    )
  }

  if (expectedRole && profile.role !== expectedRole) {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow="Overview"
          title="Dashboard unavailable"
          icon={LayoutDashboard}
        />
        <ErrorState
          title="This dashboard is for a different account role"
          message="Open your own CareSync dashboard from the navigation menu to continue."
        />
      </div>
    )
  }

  if (profile.role === "admin") return <AdminOverview />
  if (profile.role === "operator") return <OperatorOverview profile={profile} />
  return <PatientOverview />
}
