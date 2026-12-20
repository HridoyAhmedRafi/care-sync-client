import { DashboardOverview } from "@/components/dashboard/dashboard-overview"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Patient dashboard",
  description: "Track your appointments, prescriptions, payments and care activity.",
}

export default function PatientDashboardPage() {
  return <DashboardOverview expectedRole="user" />
}
