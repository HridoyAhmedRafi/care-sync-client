"use client"

import { DepartmentCard, DepartmentCardSkeleton } from "@/components/catalog/department-card"
import { DoctorCard, DoctorCardSkeleton } from "@/components/catalog/doctor-card"
import { ErrorState } from "@/components/shared/error-state"
import { Button } from "@/components/ui/button"
import { ApiClientError } from "@/lib/api"
import { fetchDepartments, fetchFeaturedSpecialists } from "@/lib/catalog"
import type { Department, PublicProvider } from "@/types/catalog"
import { ArrowRight, Building2, LayoutGrid, Stethoscope } from "lucide-react"
import Link from "next/link"
import { useCallback, useEffect, useState } from "react"

function useDiscovery<T>(
  initial: T,
  loader: () => Promise<T>,
  fallbackMessage: string
) {
  const [data, setData] = useState<T>(initial)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [loadedKey, setLoadedKey] = useState<number | null>(null)

  const loading = loadedKey !== reloadKey

  useEffect(() => {
    let active = true
    loader()
      .then((result) => {
        if (!active) return
        setData(result)
        setError(null)
        setLoadedKey(reloadKey)
      })
      .catch((err) => {
        if (!active) return
        setError(err instanceof ApiClientError ? err.message : fallbackMessage)
        setLoadedKey(reloadKey)
      })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadKey])

  const retry = useCallback(() => {
    setError(null)
    setReloadKey((value) => value + 1)
  }, [])
  return { data, loading, error, retry }
}

export function HomeDiscovery() {
  const specialists = useDiscovery<PublicProvider[]>(
    [],
    () => fetchFeaturedSpecialists(6),
    "Unable to load featured specialists."
  )
  const departments = useDiscovery<Department[]>(
    [],
    () => fetchDepartments(),
    "Unable to load departments."
  )

  return (
    <>
      <section className="border-b border-border/60 bg-gradient-to-b from-muted/35 to-background py-16 sm:py-20 lg:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold tracking-[0.18em] text-primary uppercase">
                Featured specialists
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                Meet verified doctors on{" "}
                <span className="font-display text-[1.1em] font-normal text-primary italic">
                  CareSync.
                </span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Every specialist below has been reviewed and approved by a
                CareSync administrator. Listings update live as new providers
                are verified.
              </p>
            </div>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/doctors" />}
            >
              <Stethoscope />
              Browse all doctors
              <ArrowRight />
            </Button>
          </div>

          <div className="mt-10">
            {specialists.error ? (
              <ErrorState
                title="Unable to load featured specialists"
                message={specialists.error}
                onRetry={specialists.retry}
              />
            ) : specialists.loading ? (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((item) => (
                  <DoctorCardSkeleton key={item} />
                ))}
              </div>
            ) : specialists.data.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
                <span className="mx-auto mb-4 inline-flex size-12 items-center justify-center rounded-2xl border border-primary/15 bg-primary-soft text-primary">
                  <Stethoscope className="size-5.5" />
                </span>
                <h3 className="text-base font-bold tracking-tight text-foreground">
                  No verified specialists listed yet
                </h3>
                <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
                  Approved doctor profiles will appear here automatically once
                  administrators finish verification.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-5"
                  nativeButton={false}
                  render={<Link href="/register" />}
                >
                  Apply as a doctor or clinic
                </Button>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {specialists.data.map((doctor) => (
                  <DoctorCard key={doctor.id} doctor={doctor} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 lg:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold tracking-[0.18em] text-primary uppercase">
                Departments
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                Browse care by{" "}
                <span className="font-display text-[1.1em] font-normal text-primary italic">
                  specialty.
                </span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Pick a department to see verified doctors in that specialty.
                Doctor and clinic counts come straight from approved profiles.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/departments" />}
              >
                <LayoutGrid />
                All departments
              </Button>
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/clinics" />}
              >
                <Building2 />
                Browse clinics
              </Button>
            </div>
          </div>

          <div className="mt-10">
            {departments.error ? (
              <ErrorState
                title="Unable to load departments"
                message={departments.error}
                onRetry={departments.retry}
              />
            ) : departments.loading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((item) => (
                  <DepartmentCardSkeleton key={item} />
                ))}
              </div>
            ) : departments.data.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
                <span className="mx-auto mb-4 inline-flex size-12 items-center justify-center rounded-2xl border border-primary/15 bg-primary-soft text-primary">
                  <LayoutGrid className="size-5.5" />
                </span>
                <h3 className="text-base font-bold tracking-tight text-foreground">
                  No active departments yet
                </h3>
                <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
                  Departments will appear here once an administrator activates
                  them.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {departments.data.map((department) => (
                  <DepartmentCard key={department.id} department={department} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
