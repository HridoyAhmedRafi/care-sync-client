"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import type { Department, ProviderSort } from "@/types/catalog"
import { cn } from "cn"
import { FilterX, MapPin, Search, SlidersHorizontal, Wallet } from "lucide-react"
import { useEffect, useState } from "react"

export interface CatalogFilterValue {
  q: string
  department: string
  location: string
  minFee: string
  maxFee: string
  sort: ProviderSort
}

export const EMPTY_CATALOG_FILTERS: CatalogFilterValue = {
  q: "",
  department: "",
  location: "",
  minFee: "",
  maxFee: "",
  sort: "relevance",
}

export const SORT_OPTIONS: Array<{ value: ProviderSort; label: string }> = [
  { value: "relevance", label: "Most relevant" },
  { value: "experience", label: "Most experienced" },
  { value: "fee_asc", label: "Fee: low to high" },
  { value: "fee_desc", label: "Fee: high to low" },
  { value: "newest", label: "Newest profiles" },
]

interface ProviderFiltersProps {
  value: CatalogFilterValue
  departments: Department[]
  locations: string[]
  onChange: (patch: Partial<CatalogFilterValue>) => void
  onReset: () => void
  noun: "doctor" | "clinic"
  className?: string
}

export function ProviderFilters({
  value,
  departments,
  locations,
  onChange,
  onReset,
  noun,
  className,
}: ProviderFiltersProps) {
  const [local, setLocal] = useState({
    q: value.q,
    minFee: value.minFee,
    maxFee: value.maxFee,
  })
  const [synced, setSynced] = useState({
    q: value.q,
    minFee: value.minFee,
    maxFee: value.maxFee,
  })

  if (
    synced.q !== value.q ||
    synced.minFee !== value.minFee ||
    synced.maxFee !== value.maxFee
  ) {
    setSynced({ q: value.q, minFee: value.minFee, maxFee: value.maxFee })
    setLocal({ q: value.q, minFee: value.minFee, maxFee: value.maxFee })
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (
        local.q !== value.q ||
        local.minFee !== value.minFee ||
        local.maxFee !== value.maxFee
      ) {
        onChange({ q: local.q, minFee: local.minFee, maxFee: local.maxFee })
      }
    }, 450)
    return () => window.clearTimeout(timer)
  }, [local, value.q, value.minFee, value.maxFee, onChange])

  const hasActiveFilters =
    value.q.trim().length > 0 ||
    value.department.length > 0 ||
    value.location.length > 0 ||
    value.minFee.trim().length > 0 ||
    value.maxFee.trim().length > 0 ||
    value.sort !== "relevance"

  return (
    <section
      aria-label={`Filter ${noun}s`}
      className={cn(
        "rounded-3xl border border-border/70 bg-card/90 p-4 shadow-soft backdrop-blur-sm sm:p-5",
        className
      )}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="catalog-search">Search {noun}s</Label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground/75"
              />
              <Input
                id="catalog-search"
                type="search"
                value={local.q}
                onChange={(event) =>
                  setLocal((current) => ({ ...current, q: event.target.value }))
                }
                placeholder={
                  noun === "doctor"
                    ? "Search by name, specialty or condition"
                    : "Search by clinic name or service"
                }
                className="pl-10.5"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:w-[22rem]">
            <div className="space-y-1.5">
              <Label htmlFor="catalog-department">Department</Label>
              <Select
                id="catalog-department"
                value={value.department}
                onChange={(event) => onChange({ department: event.target.value })}
              >
                <option value="">All departments</option>
                {departments.map((department) => (
                  <option key={department.id} value={department.slug}>
                    {department.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="catalog-location">Location</Label>
              <Select
                id="catalog-location"
                value={value.location}
                onChange={(event) => onChange({ location: event.target.value })}
              >
                <option value="">All locations</option>
                {locations.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.2fr_auto] lg:items-end">
          <div className="space-y-1.5">
            <Label htmlFor="catalog-min-fee" className="flex items-center gap-1.5">
              <Wallet className="size-3.5 text-primary" />
              Minimum fee
            </Label>
            <Input
              id="catalog-min-fee"
              type="number"
              min={0}
              inputMode="numeric"
              value={local.minFee}
              onChange={(event) =>
                setLocal((current) => ({
                  ...current,
                  minFee: event.target.value,
                }))
              }
              placeholder="Any"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="catalog-max-fee" className="flex items-center gap-1.5">
              <Wallet className="size-3.5 text-primary" />
              Maximum fee
            </Label>
            <Input
              id="catalog-max-fee"
              type="number"
              min={0}
              inputMode="numeric"
              value={local.maxFee}
              onChange={(event) =>
                setLocal((current) => ({
                  ...current,
                  maxFee: event.target.value,
                }))
              }
              placeholder="Any"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="catalog-sort" className="flex items-center gap-1.5">
              <SlidersHorizontal className="size-3.5 text-primary" />
              Sort by
            </Label>
            <Select
              id="catalog-sort"
              value={value.sort}
              onChange={(event) =>
                onChange({ sort: event.target.value as ProviderSort })
              }
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={onReset}
            disabled={!hasActiveFilters}
            className="h-11"
          >
            <FilterX />
            Clear filters
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-3.5 text-primary" />
            {locations.length > 0
              ? `${locations.length} location${locations.length === 1 ? "" : "s"} available`
              : "Locations appear as verified providers join"}
          </span>
          {value.department ? (
            <span className="rounded-full border border-primary/20 bg-primary-soft px-2.5 py-0.5 font-semibold text-primary-strong">
              {departments.find((item) => item.slug === value.department)?.name ??
                value.department}
            </span>
          ) : null}
          {value.location ? (
            <span className="rounded-full border border-primary/20 bg-primary-soft px-2.5 py-0.5 font-semibold text-primary-strong">
              {value.location}
            </span>
          ) : null}
        </div>
      </div>
    </section>
  )
}
