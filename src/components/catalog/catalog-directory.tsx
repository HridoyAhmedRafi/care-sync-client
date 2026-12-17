"use client"

import { ClinicCard, ClinicCardSkeleton } from "@/components/catalog/clinic-card"
import { DoctorCard, DoctorCardSkeleton } from "@/components/catalog/doctor-card"
import {
  EMPTY_CATALOG_FILTERS,
  ProviderFilters,
  type CatalogFilterValue,
} from "@/components/catalog/provider-filters"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { Pagination } from "@/components/shared/pagination"
import { Button } from "@/components/ui/button"
import { ApiClientError } from "@/lib/api"
import {
  fetchClinics,
  fetchDepartments,
  fetchDoctors,
  fetchLocations,
} from "@/lib/catalog"
import type {
  Department,
  PaginationMeta,
  ProviderSort,
  PublicProvider,
} from "@/types/catalog"
import { Building2, SearchX, Stethoscope } from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useEffect, useState } from "react"

const VALID_SORTS: ProviderSort[] = [
  "relevance",
  "fee_asc",
  "fee_desc",
  "experience",
  "newest",
]

interface CatalogDirectoryProps {
  kind: "doctor" | "clinic"
}

function parseSort(value: string | null): ProviderSort {
  if (value && (VALID_SORTS as string[]).includes(value)) {
    return value as ProviderSort
  }
  return "relevance"
}

function parsePage(value: string | null): number {
  const parsed = Number.parseInt(value ?? "1", 10)
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1
}

export function CatalogDirectory({ kind }: CatalogDirectoryProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const q = searchParams.get("q") ?? ""
  const department = searchParams.get("department") ?? ""
  const location = searchParams.get("location") ?? ""
  const minFee = searchParams.get("minFee") ?? ""
  const maxFee = searchParams.get("maxFee") ?? ""
  const sort = parseSort(searchParams.get("sort"))
  const page = parsePage(searchParams.get("page"))

  const filters: CatalogFilterValue = {
    q,
    department,
    location,
    minFee,
    maxFee,
    sort,
  }

  const [departments, setDepartments] = useState<Department[]>([])
  const [locations, setLocations] = useState<string[]>([])
  const [items, setItems] = useState<PublicProvider[]>([])
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page,
    pageSize: 9,
    totalPages: 0,
  })
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const isDoctor = kind === "doctor"
  const requestKey = `${isDoctor}|${q}|${department}|${location}|${minFee}|${maxFee}|${sort}|${page}|${reloadKey}`
  const loading = loadedKey !== requestKey

  useEffect(() => {
    let active = true
    Promise.all([fetchDepartments(), fetchLocations()])
      .then(([departmentList, locationList]) => {
        if (!active) return
        setDepartments(departmentList)
        setLocations(locationList)
      })
      .catch(() => {
        // Filter options are non-critical; the directory still works without them.
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true

    const query = {
      q,
      department,
      location,
      minFee,
      maxFee,
      sort,
      page,
      pageSize: 9,
    }

    const request = isDoctor
      ? fetchDoctors(query).then((data) => ({
          items: data.doctors,
          pagination: data.pagination,
        }))
      : fetchClinics(query).then((data) => ({
          items: data.clinics,
          pagination: data.pagination,
        }))

    request
      .then((data) => {
        if (!active) return
        setItems(data.items)
        setPagination(data.pagination)
        setError(null)
        setLoadedKey(requestKey)
      })
      .catch((err) => {
        if (!active) return
        setError(
          err instanceof ApiClientError
            ? err.message
            : `Unable to load ${isDoctor ? "doctors" : "clinics"}.`
        )
        setLoadedKey(requestKey)
      })

    return () => {
      active = false
    }
  }, [
    isDoctor,
    q,
    department,
    location,
    minFee,
    maxFee,
    sort,
    page,
    reloadKey,
    requestKey,
  ])

  const updateQuery = useCallback(
    (patch: Partial<CatalogFilterValue & { page?: number }>) => {
      const next = new URLSearchParams(searchParams.toString())
      const entries = Object.entries(patch) as Array<
        [keyof CatalogFilterValue | "page", string | number | undefined]
      >

      for (const [key, rawValue] of entries) {
        const value = rawValue === undefined ? "" : String(rawValue).trim()
        if (
          key === "sort" &&
          value === EMPTY_CATALOG_FILTERS.sort
        ) {
          next.delete(key)
          continue
        }
        if (value.length === 0) {
          next.delete(key)
        } else {
          next.set(key, value)
        }
      }

      if (patch.page === undefined) {
        next.delete("page")
      }

      const query = next.toString()
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      })
    },
    [pathname, router, searchParams]
  )

  const handleFilterChange = useCallback(
    (patch: Partial<CatalogFilterValue>) => {
      updateQuery({ ...patch, page: undefined })
    },
    [updateQuery]
  )

  const handleReset = useCallback(() => {
    router.replace(pathname, { scroll: false })
  }, [pathname, router])

  const handlePageChange = useCallback(
    (nextPage: number) => {
      updateQuery({ page: nextPage })
      window.scrollTo({ top: 0, behavior: "smooth" })
    },
    [updateQuery]
  )

  const handleRetry = () => {
    setError(null)
    setReloadKey((value) => value + 1)
  }

  const hasActiveFilters =
    q.length > 0 ||
    department.length > 0 ||
    location.length > 0 ||
    minFee.length > 0 ||
    maxFee.length > 0 ||
    sort !== "relevance"

  const Icon = isDoctor ? Stethoscope : Building2
  const noun = isDoctor ? "doctor" : "clinic"

  return (
    <div className="relative">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 right-0 size-96 rounded-full bg-brand-mint/40 blur-3xl" />
        <div className="absolute top-40 -left-24 size-80 rounded-full bg-brand-sky/15 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl space-y-7 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <PageHeader
          eyebrow="Find care"
          title={isDoctor ? "Find a verified doctor" : "Verified clinics & medical centers"}
          description={
            isDoctor
              ? "Search approved CareSync specialists by department, location and consultation fee. Every profile is reviewed by an administrator."
              : "Explore approved clinics, their specialties and the verified doctors practicing there."
          }
          icon={Icon}
          actions={
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href={isDoctor ? "/clinics" : "/doctors"} />}
            >
              {isDoctor ? <Building2 /> : <Stethoscope />}
              {isDoctor ? "Browse clinics" : "Browse doctors"}
            </Button>
          }
        />

        <ProviderFilters
          value={filters}
          departments={departments}
          locations={locations}
          onChange={handleFilterChange}
          onReset={handleReset}
          noun={noun}
        />

        <div id="catalog-results" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              {loading
                ? `Searching verified ${noun}s...`
                : `${pagination.total} verified ${noun}${pagination.total === 1 ? "" : "s"} found`}
            </p>
            {pagination.total > 0 && pagination.totalPages > 1 ? (
              <p className="text-xs font-medium text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages}
              </p>
            ) : null}
          </div>

          {loading ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div key={item}>
                  {isDoctor ? <DoctorCardSkeleton /> : <ClinicCardSkeleton />}
                </div>
              ))}
            </div>
          ) : error ? (
            <ErrorState
              title={`Unable to load ${noun}s`}
              message={error}
              onRetry={handleRetry}
            />
          ) : items.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title={
                hasActiveFilters
                  ? `No ${noun}s match these filters`
                  : `No verified ${noun}s yet`
              }
              description={
                hasActiveFilters
                  ? "Try broadening your search, clearing a filter, or choosing another department or location."
                  : isDoctor
                    ? "Approved doctors will appear here as soon as their profiles pass admin verification."
                    : "Approved clinics will appear here as soon as their profiles pass admin verification."
              }
              action={
                hasActiveFilters ? (
                  <Button variant="outline" onClick={handleReset}>
                    Clear all filters
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <>
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {items.map((provider) =>
                  isDoctor ? (
                    <DoctorCard key={provider.id} doctor={provider} />
                  ) : (
                    <ClinicCard key={provider.id} clinic={provider} />
                  )
                )}
              </div>
              <Pagination
                pagination={pagination}
                onPageChange={handlePageChange}
                disabled={loading}
              />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
