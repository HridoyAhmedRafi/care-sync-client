import { DashboardOverview } from "@/components/dashboard/dashboard-overview"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Operator dashboard",
  description: "Review your provider workspace, appointment activity and verification status.",
}

export default function OperatorDashboardPage() {
  return <DashboardOverview expectedRole="operator" />
}
