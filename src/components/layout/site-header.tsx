"use client"

import { Logo } from "@/components/brand/logo"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { clearAccessToken } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import type { Role } from "@/types/auth"
import { cn } from "cn"
import {
  ArrowRight,
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  Stethoscope,
  X,
} from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

interface SessionUser {
  name?: string
  email?: string
  image?: string | null
  role?: Role
  approvalStatus?: string
}

const directoryLinks = [
  { href: "/doctors", label: "Doctors" },
  { href: "/clinics", label: "Clinics" },
  { href: "/departments", label: "Departments" },
]

const publicLinks = [
  { href: "/#why", label: "Why CareSync" },
  { href: "/#for-clinics", label: "For clinics" },
]

function getInitials(name?: string) {
  if (!name) return "CS"
  const parts = name.trim().split(/\s+/).slice(0, 2)
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "CS"
}

export function SiteHeader() {
  const { data: session, isPending } = authClient.useSession()
  const router = useRouter()
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const user = session?.user as SessionUser | undefined
  const role: Role = user?.role ?? "user"
  const isAuthenticated = Boolean(user)

  const appLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, show: true },
    { href: "/operator", label: "Operator", icon: Stethoscope, show: role === "operator" },
    { href: "/admin", label: "Admin", icon: ShieldCheck, show: role === "admin" },
  ].filter((link) => link.show)

  const handleSignOut = async () => {
    setSigningOut(true)
    setMobileOpen(false)
    try {
      await authClient.signOut()
      clearAccessToken()
      toast.success("Signed out securely")
      router.push("/")
      router.refresh()
    } catch {
      toast.error("Unable to sign out", {
        description: "Please check your connection and try again.",
      })
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main">
            {!isAuthenticated
              ? [...directoryLinks, ...publicLinks].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="rounded-lg px-2.5 py-2 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-primary-soft/70 hover:text-primary-strong xl:px-3 xl:text-sm"
                  >
                    {link.label}
                  </Link>
                ))
              : (
                  <>
                    {appLinks.map((link) => {
                      const Icon = link.icon
                      const active =
                        pathname === link.href || pathname.startsWith(`${link.href}/`)
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          className={cn(
                            "inline-flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors xl:px-3 xl:text-sm",
                            active
                              ? "bg-primary-soft text-primary-strong"
                              : "text-muted-foreground hover:bg-primary-soft/70 hover:text-primary-strong"
                          )}
                          aria-current={active ? "page" : undefined}
                        >
                          <Icon className="size-4" />
                          {link.label}
                        </Link>
                      )
                    })}
                    <span
                      aria-hidden="true"
                      className="mx-1.5 hidden h-5 w-px bg-border/80 xl:block"
                    />
                    {directoryLinks.map((link) => {
                      const active =
                        pathname === link.href || pathname.startsWith(`${link.href}/`)
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          className={cn(
                            "rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors xl:px-3 xl:text-sm",
                            active
                              ? "bg-primary-soft text-primary-strong"
                              : "text-muted-foreground hover:bg-primary-soft/70 hover:text-primary-strong"
                          )}
                          aria-current={active ? "page" : undefined}
                        >
                          {link.label}
                        </Link>
                      )
                    })}
                  </>
                )}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {isPending ? (
            <div className="hidden items-center gap-2 sm:flex" aria-hidden="true">
              <span className="h-8 w-20 animate-pulse rounded-lg bg-muted" />
              <span className="h-9 w-28 animate-pulse rounded-xl bg-muted" />
            </div>
          ) : user ? (
            <div className="hidden items-center gap-2 sm:flex">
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
                    {user.image ? <AvatarImage src={user.image} alt={user.name ?? "Profile"} /> : null}
                    <AvatarFallback className="bg-gradient-to-br from-brand-teal to-primary-strong text-[11px] font-bold text-white">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="max-w-28 truncate text-sm font-semibold text-foreground">
                    {user.name?.split(" ")[0] ?? "Account"}
                  </span>
                  <ChevronDown className="size-3.5 text-muted-foreground transition-transform group-data-[popup-open]:rotate-180" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="space-y-0.5 px-2.5 py-2">
                      <span className="block truncate text-sm font-semibold tracking-normal text-foreground normal-case">
                        {user.name ?? "CareSync account"}
                      </span>
                      <span className="block truncate text-xs font-normal tracking-normal text-muted-foreground normal-case">
                        {user.email}
                      </span>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  {appLinks.map((link) => {
                    const Icon = link.icon
                    return (
                      <DropdownMenuItem key={link.href} render={<Link href={link.href} />}>
                        <Icon />
                        {link.label}
                      </DropdownMenuItem>
                    )
                  })}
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
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button
                variant="ghost"
                size="sm"
                nativeButton={false}
                render={<Link href="/login" />}
              >
                <LogIn />
                Sign in
              </Button>
              <Button
                size="sm"
                nativeButton={false}
                render={<Link href="/register" />}
              >
                Get started
                <ArrowRight />
              </Button>
            </div>
          )}

          <Button
            variant="outline"
            size="icon"
            className="rounded-xl md:hidden"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {mobileOpen ? (
        <div
          id="mobile-nav"
          className="animate-fade-in border-t border-border/60 bg-background/95 px-4 py-4 backdrop-blur-xl md:hidden"
        >
          {user ? (
            <div className="mb-4 flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-3 shadow-2xs">
              <Avatar className="size-10">
                {user.image ? <AvatarImage src={user.image} alt={user.name ?? "Profile"} /> : null}
                <AvatarFallback className="bg-gradient-to-br from-brand-teal to-primary-strong text-xs font-bold text-white">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{user.name ?? "CareSync account"}</p>
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              </div>
              {role === "operator" && user.approvalStatus === "pending" ? (
                <Badge variant="warning" className="ml-auto shrink-0">
                  Pending
                </Badge>
              ) : null}
            </div>
          ) : null}

          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {isAuthenticated
              ? appLinks.map((link) => {
                  const Icon = link.icon
                  const active = pathname === link.href || pathname.startsWith(`${link.href}/`)
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-primary-soft text-primary-strong"
                          : "text-foreground/80 hover:bg-muted"
                      )}
                    >
                      <Icon className="size-4" />
                      {link.label}
                    </Link>
                  )
                })
              : publicLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2.5 text-sm font-medium text-foreground/80 transition-colors hover:bg-muted"
                  >
                    {link.label}
                  </Link>
                ))}

            <p className="mt-3 px-3 pb-1 text-[10px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
              Explore care
            </p>
            {directoryLinks.map((link) => {
              const active =
                pathname === link.href || pathname.startsWith(`${link.href}/`)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary-soft text-primary-strong"
                      : "text-foreground/80 hover:bg-muted"
                  )}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>

          <div className="mt-4 grid gap-2 border-t border-border/60 pt-4">
            {user ? (
              <Button variant="outline" onClick={() => void handleSignOut()} disabled={signingOut}>
                <LogOut />
                {signingOut ? "Signing out..." : "Sign out"}
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<Link href="/login" onClick={() => setMobileOpen(false)} />}
                >
                  <LogIn />
                  Sign in
                </Button>
                <Button
                  nativeButton={false}
                  render={<Link href="/register" onClick={() => setMobileOpen(false)} />}
                >
                  Get started
                  <ArrowRight />
                </Button>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  )
}
