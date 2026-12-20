"use client"

import { FullPageLoader } from "@/components/shared/loading-state"
import { authClient } from "@/lib/auth-client"
import type { Role } from "@/types/auth"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

const ROLE_DASHBOARD_PATH: Record<Role, string> = {
  user: "/dashboard/patient",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
}

function isRole(value: unknown): value is Role {
  return value === "user" || value === "operator" || value === "admin"
}

export default function DashboardPage() {
  const { data: session, isPending } = authClient.useSession()
  const router = useRouter()
  const sessionRole: unknown = session?.user?.role
  const role = isRole(sessionRole) ? sessionRole : null

  useEffect(() => {
    if (isPending) {
      return
    }

    if (!session || !role) {
      router.replace("/login")
      return
    }

    router.replace(ROLE_DASHBOARD_PATH[role])
  }, [isPending, session, role, router])

  return <FullPageLoader message="Opening your dashboard..." />
}
