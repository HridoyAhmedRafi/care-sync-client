"use client"

import { DoctorBooking } from "@/components/catalog/doctor-booking"
import { VerifiedBadge } from "@/components/catalog/verified-badge"
import { DoctorReviews } from "@/components/reviews/doctor-reviews"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { StarRatingDisplay } from "@/components/shared/star-rating"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiClientError } from "@/lib/api"
import { fetchDoctor } from "@/lib/catalog"
import {
  CONSULTATION_MODE_LABELS,
  formatDate,
  formatFee,
  getInitials,
} from "@/lib/format"
import type { PublicProvider } from "@/types/catalog"
import {
  ArrowLeft,
  Award,
  Building2,
  CalendarClock,
  CheckCircle2,
  GraduationCap,
  MapPin,
  ShieldCheck,
  Star,
  Stethoscope,
  UserRoundX,
  Video,
  Wallet,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

function DoctorDetailSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading doctor profile">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-64 rounded-3xl" />
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <Skeleton className="h-44 rounded-3xl" />
          <Skeleton className="h-36 rounded-3xl" />
        </div>
        <Skeleton className="h-72 rounded-3xl" />
      </div>
    </div>
  )
}

export function DoctorDetail({ id }: { id: string }) {
  const [doctor, setDoctor] = useState<PublicProvider | null>(null)
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [errorStatus, setErrorStatus] = useState<number | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const requestKey = `${id}|${reloadKey}`
  const loading = loadedKey !== requestKey

  useEffect(() => {
    let active = true
    fetchDoctor(id)
      .then((data) => {
        if (!active) return
        setDoctor(data)
        setError(null)
        setErrorStatus(null)
        setLoadedKey(requestKey)
      })
      .catch((err) => {
        if (!active) return
        setDoctor(null)
        if (err instanceof ApiClientError) {
          setError(err.message)
          setErrorStatus(err.status)
        } else {
          setError("Unable to load this doctor profile.")
          setErrorStatus(null)
        }
        setLoadedKey(requestKey)
      })
    return () => {
      active = false
    }
  }, [id, requestKey])

  const handleRetry = () => {
    setError(null)
    setReloadKey((value) => value + 1)
  }

  return (
    <div className="relative">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 right-1/4 size-96 rounded-full bg-brand-mint/40 blur-3xl" />
        <div className="absolute bottom-0 -left-20 size-80 rounded-full bg-brand-sky/15 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <Link
          href="/doctors"
          className="inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-muted-foreground transition-colors hover:text-primary-strong"
        >
          <ArrowLeft className="size-4" />
          Back to doctors
        </Link>

        {loading ? (
          <DoctorDetailSkeleton />
        ) : errorStatus === 404 ? (
          <EmptyState
            icon={UserRoundX}
            title="Doctor profile not found"
            description="This profile may have been removed or is not publicly listed. Browse verified doctors to find available specialists."
            action={
              <Button nativeButton={false} render={<Link href="/doctors" />}>
                Browse verified doctors
              </Button>
            }
          />
        ) : error || !doctor ? (
          <ErrorState
            title="Unable to load this doctor"
            message={error ?? "Doctor profile unavailable."}
            onRetry={handleRetry}
          />
        ) : (
          <>
            <section className="relative overflow-hidden rounded-3xl bg-brand-deep p-6 text-white shadow-lift sm:p-8">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <div className="absolute inset-0 bg-gradient-to-br from-brand-deep via-primary-strong to-primary dark:via-brand-deep dark:to-brand-deep" />
                <div className="absolute inset-0 bg-dots-soft opacity-15" />
                <div className="absolute -top-20 -right-16 size-64 rounded-full bg-brand-sky/30 blur-3xl" />
                <div className="absolute -bottom-24 -left-10 size-56 rounded-full bg-brand-coral/20 blur-3xl" />
              </div>

              <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                  <Avatar className="size-22 shrink-0 text-xl ring-2 ring-white/25 after:hidden sm:size-26">
                    {doctor.image ? (
                      <AvatarImage src={doctor.image} alt={doctor.name} />
                    ) : null}
                    <AvatarFallback className="bg-white/15 font-bold text-white backdrop-blur-sm">
                      {getInitials(doctor.name)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0">
                    <p className="text-[11px] font-bold tracking-[0.16em] text-white/55 uppercase">
                      Verified specialist
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2.5">
                      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                        {doctor.name}
                      </h1>
                      {doctor.verified ? (
                        <VerifiedBadge className="border-white/15 bg-white/10 text-brand-mint" />
                      ) : null}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {doctor.departments.map((department) => (
                        <Badge
                          key={department.id}
                          className="border-white/15 bg-white/10 text-white"
                        >
                          <Stethoscope />
                          {department.name}
                        </Badge>
                      ))}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/75">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="size-4 text-brand-mint" />
                        {doctor.location}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Award className="size-4 text-brand-mint" />
                        {doctor.experienceYears}{" "}
                        {doctor.experienceYears === 1 ? "year" : "years"} experience
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Wallet className="size-4 text-brand-mint" />
                        {formatFee(doctor.consultationFee)} consultation
                      </span>
                      <a
                        href="#reviews"
                        className="inline-flex items-center gap-1.5 rounded-lg transition-colors hover:text-white"
                      >
                        <Star className="size-4 fill-amber-300 text-amber-300" />
                        {doctor.ratingCount > 0 ? (
                          <>
                            <span className="font-bold text-white">
                              {doctor.ratingAverage.toFixed(1)}
                            </span>
                            <span>
                              ({doctor.ratingCount} review
                              {doctor.ratingCount === 1 ? "" : "s"})
                            </span>
                          </>
                        ) : (
                          <span>No reviews yet</span>
                        )}
                      </a>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {doctor.consultationModes.map((mode) => (
                        <Badge
                          key={mode}
                          variant="outline"
                          className="border-white/20 bg-white/5 text-white"
                        >
                          {mode === "online" ? <Video /> : null}
                          {CONSULTATION_MODE_LABELS[mode]}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="w-full shrink-0 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm lg:w-64">
                  <p className="text-[11px] font-bold tracking-[0.16em] text-white/55 uppercase">
                    Consultation fee
                  </p>
                  <p className="mt-1 text-3xl font-extrabold tracking-tight">
                    {formatFee(doctor.consultationFee)}
                  </p>
                  <Button
                    className="mt-4 w-full bg-white bg-none text-brand-deep shadow-none hover:bg-white/90 hover:brightness-100"
                    nativeButton={false}
                    render={<a href="#book-appointment" />}
                  >
                    <CalendarClock />
                    Book appointment
                  </Button>
                  <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed text-white/65">
                    <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-brand-mint" />
                    Browse live availability and reserve a time with this verified
                    specialist.
                  </p>
                </div>
              </div>
            </section>

            <DoctorBooking doctor={doctor} />

            <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
              <div className="space-y-5">
                <Card className="rounded-3xl">
                  <CardHeader>
                    <CardTitle>About {doctor.name}</CardTitle>
                    <CardDescription>Professional background and approach to care.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                      {doctor.bio}
                    </p>
                  </CardContent>
                </Card>

                {doctor.qualifications.length > 0 ? (
                  <Card className="rounded-3xl">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <GraduationCap className="size-4.5 text-primary" />
                        Qualifications
                      </CardTitle>
                      <CardDescription>
                        Degrees and certifications submitted for verification.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <ul className="grid gap-2 sm:grid-cols-2">
                        {doctor.qualifications.map((qualification) => (
                          <li
                            key={qualification}
                            className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-muted/25 px-3.5 py-2.5 text-sm font-medium text-foreground"
                          >
                            <CheckCircle2 className="size-4 shrink-0 text-primary" />
                            {qualification}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ) : null}

                {doctor.clinic ? (
                  <Card className="rounded-3xl">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Building2 className="size-4.5 text-primary" />
                        Clinic affiliation
                      </CardTitle>
                      <CardDescription>
                        Verified clinic where this doctor practices.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-muted/25 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3.5">
                          <Avatar className="size-12 rounded-2xl after:rounded-2xl">
                            {doctor.clinic.image ? (
                              <AvatarImage
                                src={doctor.clinic.image}
                                alt={doctor.clinic.name}
                              />
                            ) : null}
                            <AvatarFallback className="rounded-2xl bg-gradient-to-br from-brand-teal to-primary-strong text-white dark:text-brand-deep">
                              <Building2 className="size-5" />
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-bold text-foreground">
                              {doctor.clinic.name}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                              <ShieldCheck className="size-3.5 text-success" />
                              Verified CareSync clinic
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          nativeButton={false}
                          render={<Link href={`/clinics/${doctor.clinic.id}`} />}
                        >
                          View clinic
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ) : null}
              </div>

              <div className="space-y-5">
                <Card className="rounded-3xl">
                  <CardHeader>
                    <CardTitle>Practice details</CardTitle>
                    <CardDescription>Information from this verified profile.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/30 px-3.5 py-3">
                      <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <Wallet className="size-4 text-primary" />
                        Consultation fee
                      </span>
                      <span className="text-sm font-semibold text-foreground">
                        {formatFee(doctor.consultationFee)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/30 px-3.5 py-3">
                      <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <Award className="size-4 text-primary" />
                        Experience
                      </span>
                      <span className="text-sm font-semibold text-foreground">
                        {doctor.experienceYears}{" "}
                        {doctor.experienceYears === 1 ? "year" : "years"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/30 px-3.5 py-3">
                      <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <MapPin className="size-4 text-primary" />
                        Location
                      </span>
                      <span className="text-right text-sm font-semibold text-foreground">
                        {doctor.location}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/30 px-3.5 py-3">
                      <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <Star className="size-4 text-amber-500" />
                        Patient rating
                      </span>
                      <StarRatingDisplay
                        value={doctor.ratingAverage}
                        count={doctor.ratingCount}
                      />
                    </div>
                    {doctor.address ? (
                      <div className="rounded-xl border border-border/60 bg-muted/30 px-3.5 py-3">
                        <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                          <MapPin className="size-4 text-primary" />
                          Practice address
                        </p>
                        <p className="mt-1.5 text-sm font-medium text-foreground">
                          {doctor.address}
                        </p>
                      </div>
                    ) : null}
                    <Separator />
                    <div className="rounded-xl border border-success/25 bg-success/10 px-3.5 py-3">
                      <p className="flex items-center gap-2 text-xs font-bold text-foreground">
                        <ShieldCheck className="size-4 text-success" />
                        Admin verified profile
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        Registration and credentials were reviewed by a CareSync
                        administrator. Listed since {formatDate(doctor.createdAt)}.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="rounded-3xl">
                  <CardHeader>
                    <CardTitle>Consultation modes</CardTitle>
                    <CardDescription>How this doctor offers consultations.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2.5">
                    {doctor.consultationModes.map((mode) => (
                      <div
                        key={mode}
                        className="flex items-center gap-3 rounded-xl border border-border/60 bg-muted/25 px-3.5 py-3"
                      >
                        <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary-strong">
                          {mode === "online" ? (
                            <Video className="size-4.5" />
                          ) : (
                            <MapPin className="size-4.5" />
                          )}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-foreground">
                            {CONSULTATION_MODE_LABELS[mode]}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {mode === "online"
                              ? "Remote video consultation"
                              : "Visit the practice in person"}
                          </p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>

            <DoctorReviews
              doctorId={doctor.id}
              initialSummary={{
                averageRating: doctor.ratingAverage,
                totalReviews: doctor.ratingCount,
              }}
            />
          </>
        )}
      </div>
    </div>
  )
}
