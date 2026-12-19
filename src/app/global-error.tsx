"use client";

import "./globals.css";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f7fbfa] font-sans text-[#15313a]">
        <main className="flex min-h-screen items-center justify-center px-4 py-16">
          <section className="w-full max-w-lg rounded-3xl border border-[#dce8e5] bg-white p-8 text-center shadow-lg">
            <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <AlertTriangle className="size-6" />
            </span>
            <h1 className="mt-5 text-2xl font-bold">CareSync couldn&apos;t load</h1>
            <p className="mt-2 text-sm leading-6 text-[#64756f]">
              An unexpected application error occurred. Please try again.
            </p>
            <button
              type="button"
              onClick={retry}
              className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#087f73] px-5 text-sm font-semibold text-white"
            >
              <RefreshCw className="size-4" />
              Try again
            </button>
          </section>
        </main>
      </body>
    </html>
  );
}
