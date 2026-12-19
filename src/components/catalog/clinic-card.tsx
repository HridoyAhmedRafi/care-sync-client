import { VerifiedBadge } from "@/components/catalog/verified-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { formatFee } from "@/lib/format"
import type { PublicProvider } from "@/types/catalog"
import {
  ArrowRight,
  Building2,
  MapPin,
  Stethoscope,
  UsersRound,
  Wallet,
} from "lucide-react"
import Link from "next/link"

export function ClinicCard({ clinic }: { clinic: PublicProvider }) {
  return (
    <Card className="group flex h-full flex-col rounded-3xl transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lift">
      <div className="relative h-36 shrink-0 overflow-hidden bg-gradient-to-br from-brand-deep via-primary-strong to-primary dark:via-brand-deep dark:to-brand-deep">
        {clinic.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={clinic.image}
            alt={clinic.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-dots-soft opacity-15"
            />
            <span className="relative inline-flex size-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white backdrop-blur-sm">
              <Building2 className="size-6.5" />
            </span>
          </div>
        )}
        <div className="absolute top-3 right-3">
          {clinic.verified ? <VerifiedBadge className="shadow-xs" /> : null}
        </div>
      </div>

      <CardContent className="flex flex-1 flex-col gap-3.5 pt-5">
        <div>
          <h3 className="text-base font-bold tracking-tight text-foreground">
            {clinic.name}
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5 text-primary" />
            {clinic.location}
          </p>
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {clinic.bio}
        </p>

        {clinic.departments.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {clinic.departments.slice(0, 4).map((department) => (
              <Badge key={department.id} variant="secondary" className="font-medium">
                <Stethoscope />
                {department.name}
              </Badge>
            ))}
            {clinic.departments.length > 4 ? (
              <Badge variant="outline">+{clinic.departments.length - 4}</Badge>
            ) : null}
          </div>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/60 pt-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <UsersRound className="size-3.5 text-primary" />
              {clinic.doctorCount ?? 0}{" "}
              {(clinic.doctorCount ?? 0) === 1 ? "doctor" : "doctors"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Wallet className="size-3.5 text-primary" />
              {formatFee(clinic.consultationFee)}
            </span>
          </div>
          <Button
            size="sm"
            variant="outline"
            nativeButton={false}
            render={<Link href={`/clinics/${clinic.id}`} />}
          >
            View clinic
            <ArrowRight />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export function ClinicCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-soft">
      <div className="h-36 animate-pulse bg-muted" />
      <div className="flex flex-1 flex-col gap-3.5 p-5">
        <div className="h-4 w-40 animate-pulse rounded bg-muted" />
        <div className="h-3 w-24 animate-pulse rounded bg-muted" />
        <div className="space-y-2">
          <div className="h-3 w-full animate-pulse rounded bg-muted" />
          <div className="h-3 w-3/4 animate-pulse rounded bg-muted" />
        </div>
        <div className="mt-auto flex justify-between">
          <div className="h-4 w-28 animate-pulse rounded bg-muted" />
          <div className="h-8 w-24 animate-pulse rounded-lg bg-muted" />
        </div>
      </div>
    </div>
  )
}
