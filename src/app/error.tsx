"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import Link from "next/link";

export default function AppError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <main className="flex min-h-[60vh] flex-1 items-center justify-center px-4 py-16">
      <Card className="w-full max-w-lg rounded-[2rem] text-center">
        <CardContent className="space-y-5 py-8">
          <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <AlertTriangle className="size-6" />
          </span>
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              Something unexpected happened
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              CareSync couldn&apos;t complete this page. Your account and care records
              are unchanged. Please try again.
            </p>
          </div>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Button onClick={retry}>
              <RefreshCw />
              Try again
            </Button>
            <Button variant="outline" nativeButton={false} render={<Link href="/" />}>
              <Home />
              Return home
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
