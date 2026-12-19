"use client";

import {
  DashboardShell,
  type DashboardUser,
} from "@/components/layout/dashboard-shell";
import { FullPageLoader } from "@/components/shared/loading-state";
import { authClient } from "@/lib/auth-client";
import { clearAccessToken, SESSION_EXPIRED_EVENT } from "@/lib/api";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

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

  const user = session.user as DashboardUser;

  return <DashboardShell user={user}>{children}</DashboardShell>;
}
