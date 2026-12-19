"use client"

import { DoctorCard } from "@/components/catalog/doctor-card"
import { VerifiedBadge } from "@/components/catalog/verified-badge"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiClientError } from "@/lib/api"
import { fetchClinic } from "@/lib/catalog"
import {
  CONSULTATION_MODE_LABELS,
  formatFee,
} from "@/lib/format"
import type { PublicProvider } from "@/types/catalog"
import {
  ArrowLeft,
  Building2,
  MapPin,
  ShieldCheck,
  Stethoscope,
  Stethoscope as StethoscopeIcon,
  UsersRound,
  Video,
  Wallet,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

function ClinicDetailSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading clinic profile">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-60 rounded-3xl" />
      <div className="grid gap-5 lg:grid-cols-3">
        <Skeleton className="h-40 rounded-3xl lg:col-span-2" />
        <Skeleton className="h-40 rounded-3xl" />
      </div>
      <Skeleton className="h-64 rounded-3xl" />
    </div>
  )
}

export function ClinicDetail({ id }: { id: string }) {
  const [clinic, setClinic] = useState<PublicProvider | null>(null)
  const [doctors, setDoctors] = useState<PublicProvider[]>([])
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [errorStatus, setErrorStatus] = useState<number | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const requestKey = `${id}|${reloadKey}`
  const loading = loadedKey !== requestKey

  useEffect(() => {
    let active = true
    fetchClinic(id)
      .then((data) => {
        if (!active) return
        setClinic(data.clinic)
        setDoctors(data.doctors)
        setError(null)
        setErrorStatus(null)
        setLoadedKey(requestKey)
      })
      .catch((err) => {
        if (!active) return
        setClinic(null)
        setDoctors([])
        if (err instanceof ApiClientError) {
          setError(err.message)
          setErrorStatus(err.status)
        } else {
          setError("Unable to load this clinic profile.")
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
          href="/clinics"
          className="inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-muted-foreground transition-colors hover:text-primary-strong"
        >
          <ArrowLeft className="size-4" />
          Back to clinics
        </Link>

        {loading ? (
          <ClinicDetailSkeleton />
        ) : errorStatus === 404 ? (
          <EmptyState
            icon={Building2}
            title="Clinic profile not found"
            description="This clinic may have been removed or is not publicly listed. Browse verified clinics to find available care centers."
            action={
              <Button nativeButton={false} render={<Link href="/clinics" />}>
                Browse verified clinics
              </Button>
            }
          />
        ) : error || !clinic ? (
          <ErrorState
            title="Unable to load this clinic"
            message={error ?? "Clinic profile unavailable."}
            onRetry={handleRetry}
          />
        ) : (
          <>
            <section className="relative overflow-hidden rounded-3xl bg-brand-deep text-white shadow-lift">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <div className="absolute inset-0 bg-gradient-to-br from-brand-deep via-primary-strong to-primary dark:via-brand-deep dark:to-brand-deep" />
                <div className="absolute inset-0 bg-dots-soft opacity-15" />
                <div className="absolute -top-20 -right-16 size-64 rounded-full bg-brand-sky/30 blur-3xl" />
                <div className="absolute -bottom-24 -left-10 size-56 rounded-full bg-brand-coral/20 blur-3xl" />
              </div>

              <div className="relative grid gap-0 lg:grid-cols-[1.2fr_1fr]">
                <div className="p-6 sm:p-8">
                  <p className="text-[11px] font-bold tracking-[0.16em] text-white/55 uppercase">
                    Verified clinic
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2.5">
                    <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                      {clinic.name}
                    </h1>
                    {clinic.verified ? (
                      <VerifiedBadge className="border-white/15 bg-white/10 text-brand-mint" />
                    ) : null}
                  </div>

                  <p className="mt-3 flex items-center gap-1.5 text-sm text-white/75">
                    <MapPin className="size-4 text-brand-mint" />
                    {clinic.location}
                  </p>

                  {clinic.departments.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {clinic.departments.map((department) => (
                        <Badge
                          key={department.id}
                          className="border-white/15 bg-white/10 text-white"
                        >
                          <Stethoscope />
                          {department.name}
                        </Badge>
                      ))}
                    </div>
                  ) : null}

                  <div className="mt-6 grid grid-cols-2 gap-3 sm:max-w-md">
                    <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
                      <p className="text-[10px] font-bold tracking-wide text-white/55 uppercase">
                        Doctors
                      </p>
                      <p className="mt-1 text-xl font-extrabold">
                        {doctors.length}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
                      <p className="text-[10px] font-bold tracking-wide text-white/55 uppercase">
                        Consultation fee
                      </p>
                      <p className="mt-1 text-xl font-extrabold">
                        {formatFee(clinic.consultationFee)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="relative min-h-56 overflow-hidden bg-white/5">
                  {clinic.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={clinic.image}
                      alt={clinic.name}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="inline-flex size-20 items-center justify-center rounded-3xl border border-white/20 bg-white/10 text-white backdrop-blur-sm">
                        <Building2 className="size-9" />
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </section>

            <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
              <Card className="rounded-3xl">
                <CardHeader>
                  <CardTitle>About {clinic.name}</CardTitle>
                  <CardDescription>Clinic overview and services.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                    {clinic.bio}
                  </p>
                  {clinic.qualifications.length > 0 ? (
                    <div>
                      <p className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                        Accreditations &amp; certifications
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {clinic.qualifications.map((qualification) => (
                          <Badge key={qualification} variant="secondary" className="font-medium">
                            {qualification}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </CardContent>
              </Card>

              <Card className="rounded-3xl">
                <CardHeader>
                  <CardTitle>Clinic details</CardTitle>
                  <CardDescription>Location and consultation options.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/30 px-3.5 py-3">
                    <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                      <MapPin className="size-4 text-primary" />
                      Location
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      {clinic.location}
                    </span>
                  </div>
                  {clinic.address ? (
                    <div className="rounded-xl border border-border/60 bg-muted/30 px-3.5 py-3">
                      <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <MapPin className="size-4 text-primary" />
                        Address
                      </p>
                      <p className="mt-1.5 text-sm font-medium text-foreground">
                        {clinic.address}
                      </p>
                    </div>
                  ) : null}
                  <div className="rounded-xl border border-border/60 bg-muted/30 px-3.5 py-3">
                    <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                      <Wallet className="size-4 text-primary" />
                      Consultation fee
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-foreground">
                      {formatFee(clinic.consultationFee)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/60 bg-muted/30 px-3.5 py-3">
                    <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                      <Video className="size-4 text-primary" />
                      Consultation modes
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {clinic.consultationModes.map((mode) => (
                        <Badge key={mode} variant="info" className="font-medium">
                          {CONSULTATION_MODE_LABELS[mode]}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl border border-success/25 bg-success/10 px-3.5 py-3">
                    <p className="flex items-center gap-2 text-xs font-bold text-foreground">
                      <ShieldCheck className="size-4 text-success" />
                      Admin verified clinic
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      This clinic was reviewed and approved by a CareSync
                      administrator before being listed publicly.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {clinic.departments.length > 0 ? (
              <Card className="rounded-3xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <StethoscopeIcon className="size-4.5 text-primary" />
                    Departments at this clinic
                  </CardTitle>
                  <CardDescription>
                    Select a department to browse verified doctors in that specialty.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  {clinic.departments.map((department) => (
                    <Button
                      key={department.id}
                      variant="outline"
                      size="sm"
                      nativeButton={false}
                      render={
                        <Link
                          href={`/doctors?department=${encodeURIComponent(department.slug)}`}
                        />
                      }
                    >
                      <Stethoscope />
                      {department.name}
                    </Button>
                  ))}
                </CardContent>
              </Card>
            ) : null}

            <section className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.16em] text-primary uppercase">
                    Care team
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                    Doctors at {clinic.name}
                  </h2>
                </div>
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <UsersRound className="size-4 text-primary" />
                  {doctors.length} verified{" "}
                  {doctors.length === 1 ? "doctor" : "doctors"}
                </p>
              </div>

              {doctors.length === 0 ? (
                <EmptyState
                  icon={StethoscopeIcon}
                  title="No doctors listed at this clinic yet"
                  description="Verified doctors affiliated with this clinic will appear here once they add the clinic to their profile."
                  action={
                    <Button
                      variant="outline"
                      nativeButton={false}
                      render={<Link href="/doctors" />}
                    >
                      Browse all doctors
                    </Button>
                  }
                />
              ) : (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {doctors.map((doctor) => (
                    <DoctorCard key={doctor.id} doctor={doctor} />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  )
}
