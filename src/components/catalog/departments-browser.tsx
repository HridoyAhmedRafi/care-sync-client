"use client"

import { DepartmentCard, DepartmentCardSkeleton } from "@/components/catalog/department-card"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { ApiClientError } from "@/lib/api"
import { fetchDepartments } from "@/lib/catalog"
import type { Department } from "@/types/catalog"
import { Building2, LayoutGrid, Stethoscope } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

export function DepartmentsBrowser() {
  const [departments, setDepartments] = useState<Department[]>([])
  const [loadedKey, setLoadedKey] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const loading = loadedKey !== reloadKey

  useEffect(() => {
    let active = true
    fetchDepartments()
      .then((data) => {
        if (!active) return
        setDepartments(data)
        setError(null)
        setLoadedKey(reloadKey)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Unable to load departments."
        )
        setLoadedKey(reloadKey)
      })
    return () => {
      active = false
    }
  }, [reloadKey])

  const handleRetry = () => {
    setError(null)
    setReloadKey((value) => value + 1)
  }

  return (
    <div className="relative">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 left-1/4 size-96 rounded-full bg-brand-mint/40 blur-3xl" />
        <div className="absolute right-0 bottom-0 size-80 rounded-full bg-brand-sky/15 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <PageHeader
          eyebrow="Departments"
          title="Browse care by department"
          description="Choose a specialty to see verified doctors in that department. Department counts come directly from approved CareSync profiles."
          icon={LayoutGrid}
          actions={
            <>
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<Link href="/doctors" />}
              >
                <Stethoscope />
                All doctors
              </Button>
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<Link href="/clinics" />}
              >
                <Building2 />
                All clinics
              </Button>
            </>
          }
        />

        {error ? (
          <ErrorState
            title="Unable to load departments"
            message={error}
            onRetry={handleRetry}
          />
        ) : loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <DepartmentCardSkeleton key={item} />
            ))}
          </div>
        ) : departments.length === 0 ? (
          <EmptyState
            icon={LayoutGrid}
            title="No active departments yet"
            description="Departments will appear here once an administrator activates them."
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map((department) => (
              <DepartmentCard key={department.id} department={department} />
            ))}
          </div>
        )}

        <section className="relative overflow-hidden rounded-[2rem] bg-brand-deep p-7 text-white shadow-lift sm:p-10">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-deep via-primary-strong to-primary dark:via-brand-deep dark:to-brand-deep" />
            <div className="absolute inset-0 bg-dots-soft opacity-15" />
            <div className="absolute -top-20 -right-16 size-64 rounded-full bg-brand-sky/25 blur-3xl" />
          </div>
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-[11px] font-bold tracking-[0.16em] text-white/60 uppercase">
                Not sure where to start?
              </p>
              <h2 className="mt-2 max-w-xl text-2xl font-extrabold tracking-tight sm:text-3xl">
                Search all verified doctors and clinics
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/70">
                Filter by location and consultation fee, or compare clinics by
                specialty and the doctors practicing there.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                size="lg"
                className="bg-white bg-none text-brand-deep shadow-none hover:bg-white/90 hover:brightness-100"
                nativeButton={false}
                render={<Link href="/doctors" />}
              >
                <Stethoscope />
                Find a doctor
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/25 bg-white/5 text-white hover:border-white/40 hover:bg-white/15 hover:text-white"
                nativeButton={false}
                render={<Link href="/clinics" />}
              >
                <Building2 />
                Browse clinics
              </Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
