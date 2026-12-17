import { DepartmentIcon } from "@/components/catalog/department-icon"
import { Badge } from "@/components/ui/badge"
import type { Department } from "@/types/catalog"
import { ArrowRight, Building2, Stethoscope } from "lucide-react"
import Link from "next/link"

export function DepartmentCard({ department }: { department: Department }) {
  return (
    <Link
      href={`/doctors?department=${encodeURIComponent(department.slug)}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border/70 bg-card p-5 shadow-soft transition-all duration-300 outline-none hover:-translate-y-1 hover:border-primary/35 hover:shadow-lift focus-visible:ring-4 focus-visible:ring-primary/20 sm:p-6"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-teal via-primary to-brand-sky opacity-70 transition-opacity group-hover:opacity-100"
      />
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-soft to-accent text-primary-strong shadow-soft transition-transform duration-300 group-hover:scale-105">
          <DepartmentIcon icon={department.icon} className="size-5.5" />
        </span>
        <span className="inline-flex size-8 items-center justify-center rounded-full border border-border/70 bg-card text-muted-foreground transition-all duration-300 group-hover:border-primary/30 group-hover:bg-primary-soft group-hover:text-primary-strong">
          <ArrowRight className="size-4" />
        </span>
      </div>

      <h3 className="mt-4 text-base font-bold tracking-tight text-foreground">
        {department.name}
      </h3>
      <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
        {department.description}
      </p>

      <div className="mt-5 flex flex-wrap gap-1.5">
        <Badge variant="secondary" className="font-medium">
          <Stethoscope />
          {department.doctorCount ?? 0}{" "}
          {(department.doctorCount ?? 0) === 1 ? "doctor" : "doctors"}
        </Badge>
        <Badge variant="secondary" className="font-medium">
          <Building2 />
          {department.clinicCount ?? 0}{" "}
          {(department.clinicCount ?? 0) === 1 ? "clinic" : "clinics"}
        </Badge>
      </div>

      <p className="mt-4 text-xs font-semibold text-primary">
        Browse {department.name} doctors
      </p>
    </Link>
  )
}

export function DepartmentCardSkeleton() {
  return (
    <div className="flex h-full flex-col rounded-3xl border border-border/70 bg-card p-6 shadow-soft">
      <div className="size-12 animate-pulse rounded-2xl bg-muted" />
      <div className="mt-4 h-4 w-32 animate-pulse rounded bg-muted" />
      <div className="mt-2 space-y-2">
        <div className="h-3 w-full animate-pulse rounded bg-muted" />
        <div className="h-3 w-4/5 animate-pulse rounded bg-muted" />
      </div>
      <div className="mt-5 flex gap-2">
        <div className="h-5 w-20 animate-pulse rounded-full bg-muted" />
        <div className="h-5 w-20 animate-pulse rounded-full bg-muted" />
      </div>
    </div>
  )
}
