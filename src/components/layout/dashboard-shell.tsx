"use client"

import { Logo } from "@/components/brand/logo"
import { FullPageLoader } from "@/components/shared/loading-state"
import { RoleBadge } from "@/components/shared/status-badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ThemeSelector } from "@/components/layout/theme-selector"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { clearAccessToken } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import type { Role } from "@/types/auth"
import { cn } from "cn"
import type { LucideIcon } from "lucide-react"
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarClock,
  CalendarDays,
  ChartColumn,
  ChevronDown,
  CreditCard,
  FileText,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquareText,
  ReceiptText,
  ShieldCheck,
  Stethoscope,
  UserRound,
  UsersRound,
  UserCog,
  X,
} from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState, type ReactNode } from "react"
import { toast } from "sonner"

export interface DashboardUser {
  name?: string
  email?: string
  image?: string | null
  role?: Role
  approvalStatus?: string
}

type NavItemId =
  | "overview"
  | "profile-management"
  | "appointments"
  | "payment-history"
  | "prescriptions"
  | "doctors"
  | "clinics"
  | "operator-application"
  | "operator-profile"
  | "operator-slots"
  | "operator-appointments"
  | "operator-prescriptions"
  | "operator-analytics"
  | "admin-operators"
  | "admin-providers"
  | "admin-departments"
  | "admin-appointments"
  | "admin-transactions"
  | "admin-reviews"
  | "admin-analytics"
  | "admin-users"

interface DashboardNavItem {
  id: NavItemId
  label: string
  href: string
  icon: LucideIcon
}

interface DashboardNavSection {
  label: string
  items: DashboardNavItem[]
}

const ROLE_COPY: Record<Role, { workspace: string; subtitle: string }> = {
  user: {
    workspace: "Patient workspace",
    subtitle: "Your care hub",
  },
  operator: {
    workspace: "Provider workspace",
    subtitle: "Doctor / Clinic portal",
  },
  admin: {
    workspace: "Admin workspace",
    subtitle: "Platform administration",
  },
}

function getOverviewHref(role: Role): string {
  if (role === "admin") return "/dashboard/admin"
  if (role === "operator") return "/dashboard/operator"
  return "/dashboard/patient"
}

function getNavSections(role: Role): DashboardNavSection[] {
  if (role === "admin") {
    return [
      {
        label: "Administration",
        items: [
          {
            id: "overview",
            label: "Overview",
            href: getOverviewHref(role),
            icon: LayoutDashboard,
          },
          {
            id: "admin-analytics",
            label: "Analytics",
            href: "/admin?tab=analytics",
            icon: ChartColumn,
          },
          {
            id: "admin-operators",
            label: "Operator Management",
            href: "/admin?tab=operators",
            icon: UsersRound,
          },
          {
            id: "admin-users",
            label: "User Management",
            href: "/admin/users",
            icon: UserCog,
          },
          {
            id: "admin-providers",
            label: "Provider Verification",
            href: "/admin?tab=providers",
            icon: BadgeCheck,
          },
          {
            id: "admin-departments",
            label: "Department Management",
            href: "/admin?tab=departments",
            icon: LayoutGrid,
          },
          {
            id: "admin-appointments",
            label: "Appointment Oversight",
            href: "/admin?tab=appointments",
            icon: CalendarClock,
          },
          {
            id: "admin-transactions",
            label: "Transaction Audit",
            href: "/admin?tab=transactions",
            icon: CreditCard,
          },
          {
            id: "admin-reviews",
            label: "Review Moderation",
            href: "/admin?tab=reviews",
            icon: MessageSquareText,
          },
          {
            id: "profile-management",
            label: "Profile Management",
            href: "/profile",
            icon: UserRound,
          },
        ],
      },
    ]
  }

  if (role === "operator") {
    return [
      {
        label: "Workspace",
        items: [
          {
            id: "overview",
            label: "Overview",
            href: getOverviewHref(role),
            icon: LayoutDashboard,
          },
          {
            id: "operator-profile",
            label: "Provider Profile",
            href: "/operator/profile",
            icon: Stethoscope,
          },
          {
            id: "operator-slots",
            label: "Slot Management",
            href: "/operator/slots",
            icon: CalendarDays,
          },
          {
            id: "operator-appointments",
            label: "Appointment Queue",
            href: "/operator/appointments",
            icon: CalendarClock,
          },
          {
            id: "operator-prescriptions",
            label: "Prescriptions",
            href: "/operator/prescriptions",
            icon: FileText,
          },
          {
            id: "operator-analytics",
            label: "Analytics",
            href: "/operator/analytics",
            icon: ChartColumn,
          },
          {
            id: "operator-application",
            label: "Application / Verification Status",
            href: "/operator",
            icon: BadgeCheck,
          },
          {
            id: "profile-management",
            label: "Profile Management",
            href: "/profile",
            icon: UserRound,
          },
        ],
      },
    ]
  }

  return [
    {
      label: "Workspace",
      items: [
        {
          id: "overview",
          label: "Overview",
          href: getOverviewHref(role),
          icon: LayoutDashboard,
        },
        {
          id: "appointments",
          label: "My Appointments",
          href: "/appointments",
          icon: CalendarDays,
        },
        {
          id: "payment-history",
          label: "Payment History",
          href: "/payment-history",
          icon: ReceiptText,
        },
        {
          id: "prescriptions",
          label: "My Prescriptions",
          href: "/prescriptions",
          icon: FileText,
        },
        {
          id: "doctors",
          label: "Find Doctors",
          href: "/doctors",
          icon: Stethoscope,
        },
        {
          id: "clinics",
          label: "Find Clinics",
          href: "/clinics",
          icon: Building2,
        },
        {
          id: "profile-management",
          label: "Profile Management",
          href: "/profile",
          icon: UserRound,
        },
      ],
    },
  ]
}

function getActiveItemId(
  pathname: string,
  searchParams: URLSearchParams,
  role: Role
): NavItemId | null {
  if (pathname === "/dashboard" || pathname === getOverviewHref(role)) {
    return "overview"
  }
  if (pathname === "/profile") {
    return "profile-management"
  }
  if (pathname === "/operator/profile" || pathname.startsWith("/operator/profile/")) {
    return role === "operator" ? "operator-profile" : null
  }
  if (pathname === "/operator/slots" || pathname.startsWith("/operator/slots/")) {
    return role === "operator" ? "operator-slots" : null
  }
  if (
    pathname === "/operator/appointments" ||
    pathname.startsWith("/operator/appointments/")
  ) {
    return role === "operator" ? "operator-appointments" : null
  }
  if (
    pathname === "/operator/prescriptions" ||
    pathname.startsWith("/operator/prescriptions/")
  ) {
    return role === "operator" ? "operator-prescriptions" : null
  }
  if (
    pathname === "/operator/analytics" ||
    pathname.startsWith("/operator/analytics/")
  ) {
    return role === "operator" ? "operator-analytics" : null
  }
  if (pathname === "/operator") {
    return role === "operator" ? "operator-application" : null
  }
  if (pathname === "/appointments") {
    return role === "user" ? "appointments" : null
  }
  if (pathname === "/payment-history") {
    return role === "user" ? "payment-history" : null
  }
  if (
    pathname === "/prescriptions" ||
    pathname.startsWith("/prescriptions/")
  ) {
    return role === "user" ? "prescriptions" : null
  }
  if (pathname === "/admin") {
    if (role !== "admin") return null
    const tab = searchParams.get("tab")
    if (tab === "operators") return "admin-operators"
    if (tab === "departments") return "admin-departments"
    if (tab === "appointments") return "admin-appointments"
    if (tab === "transactions") return "admin-transactions"
    if (tab === "reviews") return "admin-reviews"
    if (tab === "analytics") return "admin-analytics"
    return "admin-providers"
  }
  if (pathname === "/admin/users" || pathname.startsWith("/admin/users/")) {
    return role === "admin" ? "admin-users" : null
  }
  if (pathname === "/doctors" || pathname.startsWith("/doctors/")) {
    return "doctors"
  }
  if (pathname === "/clinics" || pathname.startsWith("/clinics/")) {
    return "clinics"
  }
  return null
}

function getInitials(name?: string) {
  if (!name) return "CS"
  const parts = name.trim().split(/\s+/).slice(0, 2)
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "CS"
}

function SidebarContent({
  roleCopy,
  sections,
  activeId,
  user,
  onNavigate,
  onSignOut,
  signingOut,
}: {
  roleCopy: { workspace: string; subtitle: string }
  sections: DashboardNavSection[]
  activeId: NavItemId | null
  user: DashboardUser
  onNavigate?: () => void
  onSignOut?: () => void
  signingOut: boolean
}) {
  return (
    <>
      <div className="px-4 pt-5">
        <div className="rounded-2xl border border-primary/15 bg-gradient-to-br from-primary-soft/85 via-card to-card p-3.5 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-teal to-primary-strong text-white shadow-soft dark:text-brand-deep">
              <ShieldCheck className="size-4.5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-foreground">
                {roleCopy.workspace}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {roleCopy.subtitle}
              </p>
            </div>
          </div>
        </div>
      </div>

      <nav
        className="flex-1 space-y-6 overflow-y-auto px-3 py-5"
        aria-label="Dashboard navigation"
      >
        {sections.map((section) => (
          <div key={section.label}>
            <p className="px-3 pb-2 text-[10px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
              {section.label}
            </p>
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon
                const active = item.id === activeId
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-200 outline-none focus-visible:ring-4 focus-visible:ring-primary/20",
                      active
                        ? "bg-primary-soft text-primary-strong shadow-2xs"
                        : "text-muted-foreground hover:translate-x-0.5 hover:bg-muted/70 hover:text-foreground"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-y-2 left-0 w-1 rounded-full bg-gradient-to-b from-brand-teal to-primary-strong transition-opacity duration-200",
                        active ? "opacity-100" : "opacity-0 group-hover:opacity-40"
                      )}
                    />
                    <span
                      className={cn(
                        "inline-flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors duration-200",
                        active
                          ? "bg-gradient-to-br from-brand-teal to-primary-strong text-white shadow-soft dark:text-brand-deep"
                          : "bg-muted/70 text-muted-foreground group-hover:bg-card group-hover:text-primary-strong"
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="space-y-3 border-t border-border/60 p-4">
        <div className="rounded-2xl border border-border/70 bg-muted/30 p-3">
          <div className="flex items-center gap-2.5">
            <Avatar className="size-9">
              {user.image ? (
                <AvatarImage src={user.image} alt={user.name ?? "Profile"} />
              ) : null}
              <AvatarFallback className="bg-gradient-to-br from-brand-teal to-primary-strong text-[11px] font-bold text-white dark:text-brand-deep">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-foreground">
                {user.name ?? "CareSync account"}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {user.email}
              </p>
            </div>
          </div>
        </div>
        {onSignOut ? (
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-start"
            onClick={onSignOut}
            disabled={signingOut}
          >
            <LogOut />
            {signingOut ? "Signing out..." : "Sign out"}
          </Button>
        ) : null}
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted/70 hover:text-primary-strong"
        >
          Back to public site
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </>
  )
}

export function DashboardShell({
  user,
  children,
}: {
  user: DashboardUser
  children: ReactNode
}) {
  return (
    <Suspense fallback={<FullPageLoader message="Loading your workspace..." />}>
      <DashboardShellContent user={user}>{children}</DashboardShellContent>
    </Suspense>
  )
}

function DashboardShellContent({
  user,
  children,
}: {
  user: DashboardUser
  children: ReactNode
}) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const role: Role = user.role ?? "user"
  const roleCopy = ROLE_COPY[role]
  const overviewHref = getOverviewHref(role)
  const sections = getNavSections(role)
  const activeId = getActiveItemId(pathname, searchParams, role)
  const activeItem = sections
    .flatMap((section) => section.items)
    .find((item) => item.id === activeId)
  const pageTitle = activeItem?.label ?? "Dashboard"

  const routeKey = `${pathname}?${searchParams.toString()}`
  const [lastRouteKey, setLastRouteKey] = useState(routeKey)
  if (routeKey !== lastRouteKey) {
    setLastRouteKey(routeKey)
    setMobileOpen(false)
  }

  useEffect(() => {
    if (!mobileOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false)
      }
    }
    document.addEventListener("keydown", handleKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [mobileOpen])

  const handleSignOut = async () => {
    setSigningOut(true)
    setMobileOpen(false)
    try {
      await authClient.signOut()
      clearAccessToken()
      toast.success("Signed out securely")
      router.replace("/login")
      router.refresh()
    } catch {
      toast.error("Unable to sign out", {
        description: "Please check your connection and try again.",
      })
    } finally {
      setSigningOut(false)
    }
  }

  const sidebarProps = {
    roleCopy,
    sections,
    activeId,
    user,
    signingOut,
  }

  return (
    <div className="relative flex min-h-screen w-full bg-background">
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-border/60 bg-card/70 backdrop-blur-xl lg:flex">
        <div className="flex h-16 items-center border-b border-border/60 px-5">
          <Logo href={overviewHref} />
        </div>
        <SidebarContent {...sidebarProps} />
      </aside>

      <div className="relative flex min-w-0 flex-1 flex-col">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-primary-soft/70 via-primary-soft/25 to-transparent" />
          <div className="absolute -top-24 right-0 size-80 rounded-full bg-brand-mint/35 blur-3xl" />
          <div className="absolute top-48 -left-24 size-64 rounded-full bg-brand-sky/15 blur-3xl" />
        </div>

        <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
          <div className="flex h-16 w-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                className="rounded-xl lg:hidden"
                onClick={() => setMobileOpen(true)}
                aria-label="Open dashboard navigation"
                aria-expanded={mobileOpen}
                aria-controls="dashboard-mobile-nav"
              >
                <Menu />
              </Button>
              <div className="min-w-0">
                <p className="hidden text-[10px] font-bold tracking-[0.16em] text-primary uppercase sm:block">
                  {roleCopy.workspace}
                </p>
                <h1 className="truncate text-base font-extrabold tracking-tight text-foreground sm:text-lg">
                  {pageTitle}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <ThemeSelector />
              {role === "operator" && user.approvalStatus === "pending" ? (
                <Badge variant="warning" className="hidden md:inline-flex">
                  Pending approval
                </Badge>
              ) : null}

              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      className="group inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/80 py-1 pr-2.5 pl-1 shadow-2xs transition-colors outline-none hover:border-primary/35 hover:bg-primary-soft/60 focus-visible:ring-4 focus-visible:ring-primary/20"
                      aria-label="Open account menu"
                    />
                  }
                >
                  <Avatar size="sm" className="size-8 after:border-white/40">
                    {user.image ? (
                      <AvatarImage src={user.image} alt={user.name ?? "Profile"} />
                    ) : null}
                    <AvatarFallback className="bg-gradient-to-br from-brand-teal to-primary-strong text-[11px] font-bold text-white dark:text-brand-deep">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-28 truncate text-sm font-semibold text-foreground sm:inline">
                    {user.name?.split(" ")[0] ?? "Account"}
                  </span>
                  <ChevronDown className="size-3.5 text-muted-foreground transition-transform group-data-[popup-open]:rotate-180" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="space-y-1 px-2.5 py-2">
                      <span className="block truncate text-sm font-semibold tracking-normal text-foreground normal-case">
                        {user.name ?? "CareSync account"}
                      </span>
                      <span className="block truncate text-xs font-normal tracking-normal text-muted-foreground normal-case">
                        {user.email}
                      </span>
                      <span className="mt-1.5 block">
                        <RoleBadge role={role} />
                      </span>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem render={<Link href={overviewHref} />}>
                    <LayoutDashboard />
                    Overview
                  </DropdownMenuItem>
                  <DropdownMenuItem render={<Link href="/" />}>
                    <ArrowRight />
                    Public website
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => void handleSignOut()}
                    disabled={signingOut}
                  >
                    <LogOut />
                    {signingOut ? "Signing out..." : "Sign out"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        <main className="relative flex-1">
          <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </div>
        </main>
      </div>

      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Dashboard navigation"
        >
          <button
            type="button"
            aria-label="Close dashboard navigation"
            className="absolute inset-0 animate-fade-in bg-brand-deep/45 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            id="dashboard-mobile-nav"
            className="animate-drawer-in relative flex h-full w-[min(20rem,86vw)] flex-col border-r border-border/70 bg-card shadow-lift"
          >
            <div className="flex h-16 items-center justify-between border-b border-border/60 px-4">
              <Logo href={overviewHref} size="sm" />
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setMobileOpen(false)}
                aria-label="Close dashboard navigation"
              >
                <X />
              </Button>
            </div>
            <SidebarContent
              {...sidebarProps}
              onNavigate={() => setMobileOpen(false)}
              onSignOut={() => void handleSignOut()}
            />
          </aside>
        </div>
      ) : null}
    </div>
  )
}
