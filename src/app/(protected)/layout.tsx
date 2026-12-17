"use client";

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

  return (
    <main className="relative flex-1">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-primary-soft/80 via-primary-soft/30 to-transparent" />
        <div className="absolute -top-24 right-0 size-80 rounded-full bg-brand-mint/40 blur-3xl" />
        <div className="absolute top-40 -left-24 size-64 rounded-full bg-brand-sky/15 blur-3xl" />
      </div>
      <div className="relative mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {children}
      </div>
    </main>
  );
}
