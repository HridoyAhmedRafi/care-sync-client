"use client"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { fetchDepartments, fetchLocations } from "@/lib/catalog"
import type { Department } from "@/types/catalog"
import { MapPin, Search, Stethoscope } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useState, type FormEvent } from "react"

export function HeroSearch() {
  const router = useRouter()
  const [departments, setDepartments] = useState<Department[]>([])
  const [locations, setLocations] = useState<string[]>([])
  const [optionsLoading, setOptionsLoading] = useState(true)
  const [optionsError, setOptionsError] = useState(false)
  const [department, setDepartment] = useState("")
  const [location, setLocation] = useState("")

  useEffect(() => {
    let active = true

    Promise.all([fetchDepartments(), fetchLocations()])
      .then(([departmentList, locationList]) => {
        if (!active) return
        setDepartments(departmentList)
        setLocations(locationList)
        setOptionsError(false)
      })
      .catch(() => {
        if (!active) return
        setOptionsError(true)
      })
      .finally(() => {
        if (active) setOptionsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (department) params.set("department", department)
    if (location) params.set("location", location)
    const query = params.toString()
    router.push(query ? `/doctors?${query}` : "/doctors")
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Search verified specialists"
      className="mt-7 rounded-2xl border border-border/70 bg-card/85 p-3.5 shadow-soft backdrop-blur-sm sm:p-4"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
        <div className="space-y-1.5">
          <Label htmlFor="hero-specialty" className="text-xs">
            <Stethoscope className="size-3.5 text-primary" />
            Specialty / Department
          </Label>
          <Select
            id="hero-specialty"
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
            disabled={optionsLoading}
            aria-busy={optionsLoading}
          >
            <option value="">
              {optionsLoading ? "Loading specialties..." : "All specialties"}
            </option>
            {departments.map((item) => (
              <option key={item.id} value={item.slug}>
                {item.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="hero-city" className="text-xs">
            <MapPin className="size-3.5 text-primary" />
            City
          </Label>
          <Select
            id="hero-city"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            disabled={optionsLoading}
            aria-busy={optionsLoading}
          >
            <option value="">
              {optionsLoading ? "Loading cities..." : "All cities"}
            </option>
            {locations.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </div>

        <Button type="submit" className="h-11 lg:min-w-36">
          <Search />
          Search doctors
        </Button>
      </div>

      <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
        {optionsError
          ? "Specialty and city options could not be loaded right now. You can still browse the full verified directory."
          : "Search verified specialists by specialty and city. Results open in the live doctor directory with your filters applied."}
      </p>
    </form>
  )
}
