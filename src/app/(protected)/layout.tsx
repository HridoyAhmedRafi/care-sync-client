"use client";

import {
  DashboardShell,
  type DashboardUser,
} from "@/components/layout/dashboard-shell";
import { FullPageLoader } from "@/components/shared/loading-state";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  if (isPending) {
    return <FullPageLoader message="Checking your session..." />;
  }

  if (!session) {
    return null;
  }

  const user = session.user as DashboardUser;

  return <DashboardShell user={user}>{children}</DashboardShell>;
}
