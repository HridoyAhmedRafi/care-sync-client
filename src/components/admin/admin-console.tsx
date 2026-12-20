"use client"

import { AdminAnalytics } from "@/components/analytics/admin-analytics"
import { AdminAppointments } from "@/components/admin/admin-appointments"
import { AdminReviews } from "@/components/admin/admin-reviews"
import { AdminTransactions } from "@/components/admin/admin-transactions"
import { AdminUsers } from "@/components/admin/admin-users"
import { DepartmentManager } from "@/components/admin/department-manager"
import { OperatorApprovals } from "@/components/admin/operator-approvals"
import { ProviderReview } from "@/components/admin/provider-review"
import { PageHeader } from "@/components/shared/page-header"
import { cn } from "cn"
import {
  BadgeCheck,
  CalendarClock,
  ChartColumn,
  CreditCard,
  LayoutGrid,
  MessageSquareText,
  ShieldCheck,
  UserCog,
  UsersRound,
} from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"

type AdminTab =
  | "providers"
  | "departments"
  | "operators"
  | "users"
  | "appointments"
  | "transactions"
  | "reviews"
  | "analytics"

const TABS: Array<{
  id: AdminTab
  label: string
  hint: string
  icon: typeof ShieldCheck
}> = [
  {
    id: "providers",
    label: "Provider verification",
    hint: "Review, approve, reject, suspend",
    icon: BadgeCheck,
  },
  {
    id: "departments",
    label: "Departments",
    hint: "Create, edit, activate or remove",
    icon: LayoutGrid,
  },
  {
    id: "operators",
    label: "Operator accounts",
    hint: "Account-level approvals",
    icon: UsersRound,
  },
  {
    id: "users",
    label: "User roles",
    hint: "Manage patient, operator & admin roles",
    icon: UserCog,
  },
  {
    id: "appointments",
    label: "Appointments",
    hint: "Oversee platform bookings",
    icon: CalendarClock,
  },
  {
    id: "transactions",
    label: "Transactions",
    hint: "Audit Stripe payments",
    icon: CreditCard,
  },
  {
    id: "reviews",
    label: "Reviews",
    hint: "Moderate patient feedback",
    icon: MessageSquareText,
  },
  {
    id: "analytics",
    label: "Analytics",
    hint: "Platform insights & trends",
    icon: ChartColumn,
  },
]

function parseTab(value: string | null): AdminTab {
  if (
    value === "departments" ||
    value === "operators" ||
    value === "users" ||
    value === "appointments" ||
    value === "transactions" ||
    value === "reviews" ||
    value === "analytics"
  ) {
    return value
  }
  return "providers"
}

export function AdminConsole() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const tab = parseTab(searchParams.get("tab"))

  const setTab = (nextTab: AdminTab) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set("tab", nextTab)
    router.replace(`/admin?${params.toString()}`, { scroll: false })
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Administration"
        title="Admin console"
        description="Verify provider profiles, manage the department catalog, control which Doctor / Clinic accounts can access operator features, review and change platform user roles, oversee platform appointments, audit payment transactions, moderate patient reviews and monitor platform analytics."
        icon={ShieldCheck}
      />

      <div
        role="tablist"
        aria-label="Admin sections"
        className="grid gap-2 rounded-2xl border border-border/70 bg-card/80 p-2 shadow-soft sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        {TABS.map((item) => {
          const Icon = item.icon
          const active = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`admin-tab-${item.id}`}
              aria-selected={active}
              aria-controls={`admin-panel-${item.id}`}
              onClick={() => setTab(item.id)}
              className={cn(
                "flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-all duration-200 outline-none focus-visible:ring-4 focus-visible:ring-primary/20",
                active
                  ? "border-primary/35 bg-primary-soft text-primary-strong shadow-2xs"
                  : "border-transparent text-muted-foreground hover:border-border/70 hover:bg-muted/40 hover:text-foreground"
              )}
            >
              <span
                className={cn(
                  "inline-flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors",
                  active
                    ? "bg-gradient-to-br from-brand-teal to-primary-strong text-white shadow-soft dark:text-brand-deep"
                    : "bg-muted text-muted-foreground"
                )}
              >
                <Icon className="size-4.5" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold">{item.label}</span>
                <span
                  className={cn(
                    "block truncate text-[11px]",
                    active ? "text-primary-strong/75" : "text-muted-foreground"
                  )}
                >
                  {item.hint}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      <div
        role="tabpanel"
        id={`admin-panel-${tab}`}
        aria-labelledby={`admin-tab-${tab}`}
      >
        {tab === "providers" ? <ProviderReview /> : null}
        {tab === "departments" ? <DepartmentManager /> : null}
        {tab === "operators" ? <OperatorApprovals /> : null}
        {tab === "users" ? <AdminUsers /> : null}
        {tab === "appointments" ? <AdminAppointments /> : null}
        {tab === "transactions" ? <AdminTransactions /> : null}
        {tab === "reviews" ? <AdminReviews /> : null}
        {tab === "analytics" ? <AdminAnalytics /> : null}
      </div>
    </div>
  )
}
