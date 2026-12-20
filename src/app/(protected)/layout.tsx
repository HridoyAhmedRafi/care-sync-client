"use client";

import {
  DashboardShell,
  type DashboardUser,
} from "@/components/layout/dashboard-shell";
import { FullPageLoader } from "@/components/shared/loading-state";
import { authClient } from "@/lib/auth-client";
import { clearAccessToken, SESSION_EXPIRED_EVENT } from "@/lib/api";
import type { Role } from "@/types/auth";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

const ROLE_HOME_PATH: Record<Role, string> = {
  user: "/dashboard/patient",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

function isRole(value: unknown): value is Role {
  return value === "user" || value === "operator" || value === "admin";
}

function matchesRoute(pathname: string, route: string): boolean {
  return pathname === route || pathname.startsWith(`${route}/`);
}

function canAccessDashboardRoute(pathname: string, role: Role): boolean {
  if (pathname === "/dashboard" || pathname === "/profile") {
    return true;
  }

  if (matchesRoute(pathname, "/dashboard/patient")) {
    return role === "user";
  }

  if (matchesRoute(pathname, "/dashboard/operator")) {
    return role === "operator";
  }

  if (matchesRoute(pathname, "/dashboard/admin")) {
    return role === "admin";
  }

  if (matchesRoute(pathname, "/operator")) {
    return role === "operator";
  }

  if (matchesRoute(pathname, "/admin")) {
    return role === "admin";
  }

  const patientRoutes = [
    "/appointments",
    "/payment-history",
    "/payments",
    "/prescriptions",
  ];
  return (
    patientRoutes.some((route) => matchesRoute(pathname, route)) &&
    role === "user"
  );
}

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const pathname = usePathname();
  const sessionRole: unknown = session?.user?.role;
  const role = isRole(sessionRole) ? sessionRole : null;
  const roleHomePath = role ? ROLE_HOME_PATH[role] : null;
  const canAccessRoute =
    role !== null && canAccessDashboardRoute(pathname, role);

  useEffect(() => {
    if (isPending) {
      return;
    }

    if (!session || !roleHomePath) {
      router.replace("/login");
      return;
    }

    if (!canAccessRoute) {
      router.replace(roleHomePath);
    }
  }, [isPending, session, roleHomePath, canAccessRoute, router]);

  useEffect(() => {
    const handleSessionExpired = () => {
      clearAccessToken();
      void authClient.signOut();
      const next = encodeURIComponent(pathname || "/dashboard");
      router.replace(`/login?reason=session_expired&next=${next}`);
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    };
  }, [pathname, router]);

  if (isPending) {
    return <FullPageLoader message="Checking your session..." />;
  }

  if (!session) {
    return null;
  }

  if (!roleHomePath || !canAccessRoute) {
    return <FullPageLoader message="Checking your access..." />;
  }

  const user = session.user as DashboardUser;

  return <DashboardShell user={user}>{children}</DashboardShell>;
}
