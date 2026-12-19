import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { FileQuestion, Home, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The CareSync page you requested could not be found.",
};

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-1 items-center justify-center px-4 py-16 sm:px-6">
      <section className="w-full max-w-xl text-center">
        <div className="mb-6 flex justify-center">
          <Logo size="lg" />
        </div>
        <div className="mx-auto flex size-16 items-center justify-center rounded-3xl border border-primary/15 bg-primary-soft text-primary-strong shadow-soft">
          <FileQuestion className="size-7" />
        </div>
        <p className="mt-6 text-xs font-bold tracking-[0.18em] text-primary uppercase">
          404 — Page not found
        </p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          We couldn&apos;t find that page
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          The link may be outdated or the address may have changed. You can
          return home or browse verified CareSync doctors.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button nativeButton={false} render={<Link href="/" />}>
            <Home />
            Return home
          </Button>
          <Button variant="outline" nativeButton={false} render={<Link href="/doctors" />}>
            <Search />
            Find specialists
          </Button>
        </div>
      </section>
    </main>
  );
}
