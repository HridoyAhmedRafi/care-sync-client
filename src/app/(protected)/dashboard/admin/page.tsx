import { DashboardOverview } from "@/components/dashboard/dashboard-overview"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Admin dashboard",
  description: "Monitor platform activity, providers, appointments and revenue.",
}

export default function AdminDashboardPage() {
  return <DashboardOverview expectedRole="admin" />
}
