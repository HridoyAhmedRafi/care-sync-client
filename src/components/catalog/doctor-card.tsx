import { VerifiedBadge } from "@/components/catalog/verified-badge"
import { StarRatingDisplay } from "@/components/shared/star-rating"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  CONSULTATION_MODE_LABELS,
  formatFee,
  getInitials,
} from "@/lib/format"
import type { PublicProvider } from "@/types/catalog"
import {
  ArrowRight,
  Award,
  Building2,
  GraduationCap,
  MapPin,
  Video,
  Wallet,
} from "lucide-react"
import Link from "next/link"

export function DoctorCard({ doctor }: { doctor: PublicProvider }) {
  const primaryDepartment = doctor.departments[0]

  return (
    <Card className="group flex h-full flex-col rounded-3xl transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lift">
      <div
        aria-hidden="true"
        className="h-1 shrink-0 bg-gradient-to-r from-brand-teal via-primary to-brand-sky opacity-70 transition-opacity group-hover:opacity-100"
      />
      <CardContent className="flex flex-1 flex-col gap-4 pt-5">
        <div className="flex items-start gap-3.5">
          <Avatar className="size-15 shrink-0 text-base">
            {doctor.image ? (
              <AvatarImage src={doctor.image} alt={doctor.name} />
            ) : null}
            <AvatarFallback className="bg-gradient-to-br from-brand-teal to-primary-strong font-bold text-white dark:text-brand-deep">
              {getInitials(doctor.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="text-base leading-snug font-bold tracking-tight text-foreground">
                {doctor.name}
              </h3>
              {doctor.verified ? <VerifiedBadge /> : null}
            </div>
            <p className="mt-1 text-sm font-medium text-primary-strong">
              {primaryDepartment?.name ?? "Specialist"}
            </p>
            {doctor.departments.length > 1 ? (
              <p className="mt-0.5 text-xs text-muted-foreground">
                {doctor.departments
                  .slice(1)
                  .map((department) => department.name)
                  .join(" · ")}
              </p>
            ) : null}
            <div className="mt-1.5">
              {doctor.ratingCount > 0 ? (
                <StarRatingDisplay
                  value={doctor.ratingAverage}
                  count={doctor.ratingCount}
                />
              ) : (
                <span className="text-[11px] font-medium text-muted-foreground">
                  No patient reviews yet
                </span>
              )}
            </div>
          </div>
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {doctor.bio}
        </p>

        {doctor.qualifications.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {doctor.qualifications.slice(0, 3).map((qualification) => (
              <Badge key={qualification} variant="secondary" className="font-medium">
                <GraduationCap />
                {qualification}
              </Badge>
            ))}
          </div>
        ) : null}

        <dl className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl border border-border/60 bg-muted/25 px-3 py-2.5">
            <dt className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
              <Award className="size-3.5 text-primary" />
              Experience
            </dt>
            <dd className="mt-1 text-sm font-bold text-foreground">
              {doctor.experienceYears}{" "}
              {doctor.experienceYears === 1 ? "year" : "years"}
            </dd>
          </div>
          <div className="rounded-xl border border-border/60 bg-muted/25 px-3 py-2.5">
            <dt className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
              <Wallet className="size-3.5 text-primary" />
              Consultation
            </dt>
            <dd className="mt-1 text-sm font-bold text-foreground">
              {formatFee(doctor.consultationFee)}
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-3.5 text-primary" />
            {doctor.location}
          </span>
          {doctor.clinic ? (
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="size-3.5 text-primary" />
              {doctor.clinic.name}
            </span>
          ) : null}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/60 pt-4">
          <div className="flex flex-wrap gap-1.5">
            {doctor.consultationModes.map((mode) => (
              <Badge key={mode} variant="info" className="font-medium">
                {mode === "online" ? <Video /> : null}
                {CONSULTATION_MODE_LABELS[mode]}
              </Badge>
            ))}
          </div>
          <Button
            size="sm"
            variant="outline"
            nativeButton={false}
            render={<Link href={`/doctors/${doctor.id}`} />}
          >
            View profile
            <ArrowRight />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export function DoctorCardSkeleton() {
  return (
    <div className="flex h-full flex-col gap-4 rounded-3xl border border-border/70 bg-card p-5 shadow-soft">
      <div className="flex items-center gap-3.5">
        <div className="size-15 shrink-0 animate-pulse rounded-full bg-muted" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-36 animate-pulse rounded bg-muted" />
          <div className="h-3 w-24 animate-pulse rounded bg-muted" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-3 w-full animate-pulse rounded bg-muted" />
        <div className="h-3 w-4/5 animate-pulse rounded bg-muted" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="h-14 animate-pulse rounded-xl bg-muted" />
        <div className="h-14 animate-pulse rounded-xl bg-muted" />
      </div>
      <div className="mt-auto h-9 animate-pulse rounded-xl bg-muted" />
    </div>
  )
}
