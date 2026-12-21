"use client";

import "./globals.css";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { Button } from "@/components/ui/button";
import { THEME_INITIALIZER_SCRIPT } from "@/lib/theme";

export default function GlobalError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: THEME_INITIALIZER_SCRIPT }}
        />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground">
        <ThemeProvider>
          <main className="flex min-h-screen items-center justify-center px-4 py-16">
            <section className="w-full max-w-lg rounded-3xl border border-border/70 bg-card p-8 text-center text-card-foreground shadow-soft">
              <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
                <AlertTriangle className="size-6" />
              </span>
              <h1 className="mt-5 text-2xl font-bold">
                CareSync couldn&apos;t load
              </h1>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                An unexpected application error occurred. Please try again.
              </p>
              <Button className="mt-6" onClick={retry}>
                <RefreshCw className="size-4" />
                Try again
              </Button>
            </section>
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
