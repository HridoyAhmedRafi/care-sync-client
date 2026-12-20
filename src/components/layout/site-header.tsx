"use client";

import { Logo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ThemeSelector } from "@/components/layout/theme-selector";
import { clearAccessToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { Role } from "@/types/auth";
import { cn } from "cn";
import {
  ArrowRight,
  Building2,
  CalendarClock,
  CalendarDays,
  ChevronDown,
  LayoutDashboard,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  Sparkles,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

interface SessionUser {
  name?: string;
  email?: string;
  image?: string | null;
  role?: Role;
  approvalStatus?: string;
}

interface NavLink {
  href: string;
  label: string;
  icon?: LucideIcon;
}

interface CareNavLink extends NavLink {
  icon: LucideIcon;
}

const primaryLinks: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/doctors", label: "Find Specialists" },
];

const clinicDepartmentLinks: CareNavLink[] = [
  { href: "/clinics", label: "Clinics", icon: Building2 },
  { href: "/departments", label: "Departments", icon: LayoutGrid },
];

const publicLinks: NavLink[] = [
  { href: "/#how-it-works", label: "How It Works" },
  {
    href: "/ai-health-assistant",
    label: "AI Health Assistant",
    icon: Sparkles,
  },
];

function isLinkActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href.includes("#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getInitials(name?: string) {
  if (!name) return "CS";
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "CS";
}

function getRoleDashboardHref(role: Role) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "operator") return "/dashboard/operator";
  return "/dashboard/patient";
}

function getRoleMenuLinks(role: Role): CareNavLink[] {
  const dashboardLink: CareNavLink = {
    href: getRoleDashboardHref(role),
    label: "Dashboard",
    icon: LayoutDashboard,
  };
  const profileLink: CareNavLink = {
    href: "/profile",
    label: "Profile Settings",
    icon: UserRound,
  };

  if (role === "admin") {
    return [
      dashboardLink,
      {
        href: "/admin?tab=appointments",
        label: "Appointment Oversight",
        icon: CalendarClock,
      },
      profileLink,
    ];
  }

  if (role === "operator") {
    return [
      dashboardLink,
      {
        href: "/operator/appointments",
        label: "Schedule Queue",
        icon: CalendarClock,
      },
      profileLink,
    ];
  }

  return [
    dashboardLink,
    {
      href: "/appointments",
      label: "My Appointments",
      icon: CalendarDays,
    },
    profileLink,
  ];
}

export function SiteHeader() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const user = session?.user as SessionUser | undefined;
  const role: Role = user?.role ?? "user";
  const roleMenuLinks = getRoleMenuLinks(role);
  const careLinksActive = clinicDepartmentLinks.some((link) =>
    isLinkActive(pathname, link.href),
  );

  const handleSignOut = async () => {
    setSigningOut(true);
    setMobileOpen(false);
    try {
      await authClient.signOut();
      clearAccessToken();
      toast.success("Signed out securely");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Unable to sign out", {
        description: "Please check your connection and try again.",
      });
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Logo />
          <nav
            className="hidden items-center gap-0.5 xl:flex"
            aria-label="Main"
          >
            {primaryLinks.map((link) => {
              const active = isLinkActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "shrink-0 whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors xl:px-3 xl:text-sm",
                    active
                      ? "bg-primary-soft text-primary-strong"
                      : "text-muted-foreground hover:bg-primary-soft/70 hover:text-primary-strong",
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  {link.label}
                </Link>
              );
            })}

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors outline-none focus-visible:ring-4 focus-visible:ring-primary/20 xl:px-3 xl:text-sm",
                      careLinksActive
                        ? "bg-primary-soft text-primary-strong"
                        : "text-muted-foreground hover:bg-primary-soft/70 hover:text-primary-strong",
                    )}
                    aria-label="Open Clinics and Departments menu"
                  />
                }
              >
                Clinics &amp; Departments
                <ChevronDown className="size-3.5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>
                    Clinics &amp; Departments
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                {clinicDepartmentLinks.map((link) => {
                  const Icon = link.icon;
                  const active = isLinkActive(pathname, link.href);
                  return (
                    <DropdownMenuItem
                      key={link.href}
                      render={
                        <Link
                          href={link.href}
                          aria-current={active ? "page" : undefined}
                        />
                      }
                    >
                      <Icon />
                      {link.label}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            {publicLinks.map((link) => {
              const active = isLinkActive(pathname, link.href);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors xl:px-3 xl:text-sm",
                    active
                      ? "bg-primary-soft text-primary-strong"
                      : "text-muted-foreground hover:bg-primary-soft/70 hover:text-primary-strong",
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  {Icon ? <Icon className="size-3.5" /> : null}
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <ThemeSelector />
          {isPending ? (
            <div
              className="hidden items-center gap-2 sm:flex"
              aria-hidden="true"
            >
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
                    {user.image ? (
                      <AvatarImage
                        src={user.image}
                        alt={user.name ?? "Profile"}
                      />
                    ) : null}
                    <AvatarFallback className="bg-gradient-to-br from-brand-teal to-primary-strong text-[11px] font-bold text-white dark:text-brand-deep">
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
                  {roleMenuLinks.map((link) => {
                    const Icon = link.icon;
                    return (
                      <DropdownMenuItem
                        key={link.href}
                        render={<Link href={link.href} />}
                      >
                        <Icon />
                        {link.label}
                      </DropdownMenuItem>
                    );
                  })}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => void handleSignOut()}
                    disabled={signingOut}
                  >
                    <LogOut />
                    {signingOut ? "Signing out..." : "Log out"}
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
            className="rounded-xl xl:hidden"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={
              mobileOpen ? "Close navigation menu" : "Open navigation menu"
            }
          >
            {mobileOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {mobileOpen ? (
        <div
          id="mobile-nav"
          className="animate-fade-in border-t border-border/60 bg-background/95 px-4 py-4 backdrop-blur-xl xl:hidden"
        >
          {user ? (
            <div className="mb-4 flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-3 shadow-2xs">
              <Avatar className="size-10">
                {user.image ? (
                  <AvatarImage src={user.image} alt={user.name ?? "Profile"} />
                ) : null}
                <AvatarFallback className="bg-gradient-to-br from-brand-teal to-primary-strong text-xs font-bold text-white dark:text-brand-deep">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {user.name ?? "CareSync account"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {user.email}
                </p>
              </div>
              {role === "operator" && user.approvalStatus === "pending" ? (
                <Badge variant="warning" className="ml-auto shrink-0">
                  Pending
                </Badge>
              ) : null}
            </div>
          ) : null}

          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {primaryLinks.map((link) => {
              const active = isLinkActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary-soft text-primary-strong"
                      : "text-foreground/80 hover:bg-muted",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="my-1 rounded-xl border border-border/60 bg-muted/20 p-1.5">
              <p className="px-2 py-1 text-[10px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
                Clinics &amp; Departments
              </p>
              {clinicDepartmentLinks.map((link) => {
                const Icon = link.icon;
                const active = isLinkActive(pathname, link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-primary-soft text-primary-strong"
                        : "text-foreground/80 hover:bg-muted",
                    )}
                  >
                    <Icon className="size-4" />
                    {link.label}
                  </Link>
                );
              })}
            </div>

            {publicLinks.map((link) => {
              const active = isLinkActive(pathname, link.href);
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary-soft text-primary-strong"
                      : "text-foreground/80 hover:bg-muted",
                  )}
                >
                  {Icon ? <Icon className="size-4" /> : null}
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 grid gap-2 border-t border-border/60 pt-4">
            {user ? (
              <>
                <div className="grid gap-1">
                  {roleMenuLinks.map((link) => {
                    const Icon = link.icon;
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground/80 transition-colors hover:bg-muted"
                      >
                        <Icon className="size-4" />
                        {link.label}
                      </Link>
                    );
                  })}
                </div>
                <Button
                  variant="outline"
                  onClick={() => void handleSignOut()}
                  disabled={signingOut}
                >
                  <LogOut />
                  {signingOut ? "Signing out..." : "Log out"}
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={
                    <Link href="/login" onClick={() => setMobileOpen(false)} />
                  }
                >
                  <LogIn />
                  Sign in
                </Button>
                <Button
                  nativeButton={false}
                  render={
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                    />
                  }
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
  );
}
