"use client";

import { authClient } from "@/lib/auth-client";
import { clearAccessToken } from "@/lib/api";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function SiteHeader() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const user = session?.user;
  const role = (user as { role?: string } | undefined)?.role;

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await authClient.signOut();
      clearAccessToken();
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          CareSync
        </Link>

        <nav className="flex items-center gap-2 text-sm">
          {isPending ? (
            <span className="text-muted-foreground">Loading...</span>
          ) : user ? (
            <>
              <Button variant="ghost" size="sm" render={<Link href="/dashboard" />}>
                Dashboard
              </Button>
              {role === "operator" ? (
                <Button variant="ghost" size="sm" render={<Link href="/operator" />}>
                  Operator
                </Button>
              ) : null}
              {role === "admin" ? (
                <Button variant="ghost" size="sm" render={<Link href="/admin" />}>
                  Admin
                </Button>
              ) : null}
              <span className="hidden px-2 text-muted-foreground sm:inline">
                {user.name} ({role ?? "user"})
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSignOut}
                disabled={signingOut}
              >
                {signingOut ? "Signing out..." : "Sign out"}
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" render={<Link href="/login" />}>
                Login
              </Button>
              <Button size="sm" render={<Link href="/register" />}>
                Create account
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
