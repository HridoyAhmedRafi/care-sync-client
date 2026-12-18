"use client"

import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { Pagination } from "@/components/shared/pagination"
import { PrescriptionDetailDialog } from "@/components/shared/prescription-detail-dialog"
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
import {
  CONSULTATION_MODE_LABELS,
  formatDate,
  formatDateOnly,
  formatTimeRange,
} from "@/lib/format"
import { fetchMyPrescriptions } from "@/lib/prescriptions"
import type { PaginationMeta } from "@/types/catalog"
import type { Prescription } from "@/types/prescriptions"
import { cn } from "cn"
import {
  CalendarDays,
  Clock3,
  FileText,
  Pill,
  RefreshCw,
  Stethoscope,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

const PAGE_SIZE = 6

function PrescriptionsSkeleton() {
  return (
    <div
      className="grid gap-4 lg:grid-cols-2"
      role="status"
      aria-label="Loading prescriptions"
    >
      {[1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className="space-y-4 rounded-3xl border border-border/70 bg-card p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-5 w-28 rounded-full" />
            <Skeleton className="h-5 w-24 rounded-full" />
          </div>
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-16 rounded-xl" />
          <Skeleton className="ml-auto h-8 w-32 rounded-lg" />
        </div>
      ))}
    </div>
  )
}

export function PatientPrescriptions() {
  const [page, setPage] = useState(1)
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    pageSize: PAGE_SIZE,
    totalPages: 0,
  })
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [viewId, setViewId] = useState<string | null>(null)

  const requestKey = `${page}|${reloadKey}`
  const loading = loadedKey !== requestKey

  useEffect(() => {
    let active = true
    fetchMyPrescriptions({ page, pageSize: PAGE_SIZE })
      .then((data) => {
        if (!active) return
        setPrescriptions(data.prescriptions)
        setPagination(data.pagination)
        setError(null)
        setLoadedKey(requestKey)
      })
      .catch((err) => {
        if (!active) return
        setPrescriptions([])
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Unable to load your prescriptions."
        )
        setLoadedKey(requestKey)
      })
    return () => {
      active = false
    }
  }, [page, reloadKey, requestKey])

  const refresh = () => setReloadKey((value) => value + 1)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Care"
        title="My prescriptions"
        description="Review every digital prescription issued after your consultations. Open a prescription to print or download the full document with consultation notes."
        icon={FileText}
        actions={
          <>
            <Button variant="outline" onClick={refresh} disabled={loading}>
              <RefreshCw className={cn(loading && "animate-spin")} />
              Refresh
            </Button>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/appointments" />}
            >
              <CalendarDays />
              My appointments
            </Button>
          </>
        }
      />

      <Card className="rounded-3xl">
        <CardHeader>
          <p className="text-xs text-muted-foreground">
            {loading
              ? "Loading prescriptions..."
              : `${pagination.total} prescription${pagination.total === 1 ? "" : "s"} issued to your account.`}
          </p>
        </CardHeader>
      </Card>

      {loading ? (
        <PrescriptionsSkeleton />
      ) : error ? (
        <ErrorState
          title="Unable to load prescriptions"
          message={error}
          onRetry={() => {
            setError(null)
            refresh()
          }}
        />
      ) : prescriptions.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No prescriptions yet"
          description="After an in-progress or completed consultation, your doctor can issue a digital prescription that will appear here."
          action={
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href="/appointments" />}
            >
              View my appointments
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            {prescriptions.map((prescription) => (
              <Card
                key={prescription.id}
                className="flex h-full flex-col rounded-3xl"
              >
                <CardHeader className="gap-3 pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge
                      variant="outline"
                      className="font-mono text-[11px] font-bold tracking-wide text-primary-strong"
                    >
                      {prescription.appointmentCode}
                    </Badge>
                    <Badge variant="brand">
                      <FileText />
                      Prescription
                    </Badge>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-teal to-primary-strong text-white shadow-soft">
                      <Stethoscope className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <CardTitle className="truncate text-base">
                        {prescription.doctorName}
                      </CardTitle>
                      <CardDescription className="mt-0.5 flex flex-wrap items-center gap-1.5">
                        <span>
                          Issued {formatDate(prescription.issuedAt)}
                        </span>
                        {prescription.appointment?.clinicName ? (
                          <Badge variant="outline" className="font-medium">
                            {prescription.appointment.clinicName}
                          </Badge>
                        ) : null}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col gap-4 pt-4">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="rounded-xl border border-border/60 bg-muted/25 px-3 py-2.5">
                      <p className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                        <CalendarDays className="size-3.5 text-primary" />
                        Appointment
                      </p>
                      {prescription.appointment ? (
                        <>
                          <p className="mt-1 text-sm font-semibold text-foreground">
                            {formatDateOnly(
                              prescription.appointment.date,
                              { weekday: true }
                            )}
                          </p>
                          <p className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock3 className="size-3" />
                            {formatTimeRange(
                              prescription.appointment.startTime,
                              prescription.appointment.endTime
                            )}{" "}
                            ·{" "}
                            {
                              CONSULTATION_MODE_LABELS[
                                prescription.appointment.mode
                              ]
                            }
                          </p>
                        </>
                      ) : (
                        <p className="mt-1 text-sm font-semibold text-foreground">
                          {prescription.appointmentCode}
                        </p>
                      )}
                    </div>
                    <div className="rounded-xl border border-border/60 bg-muted/25 px-3 py-2.5">
                      <p className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                        <Pill className="size-3.5 text-primary" />
                        Medicines
                      </p>
                      <p className="mt-1 text-sm font-semibold text-foreground">
                        {prescription.medicines.length} medicine
                        {prescription.medicines.length === 1 ? "" : "s"}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {prescription.medicines
                          .map((medicine) => medicine.name)
                          .join(", ")}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-border/60 bg-card px-3.5 py-3">
                    <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                      Diagnosis
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-foreground">
                      {prescription.diagnosis}
                    </p>
                  </div>

                  <div className="mt-auto flex items-center justify-end border-t border-border/60 pt-4">
                    <Button
                      size="sm"
                      onClick={() => setViewId(prescription.id)}
                    >
                      <FileText />
                      View &amp; print
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Pagination
            pagination={pagination}
            onPageChange={(nextPage) => {
              setPage(nextPage)
              window.scrollTo({ top: 0, behavior: "smooth" })
            }}
            disabled={loading}
          />
        </>
      )}

      <PrescriptionDetailDialog
        open={Boolean(viewId)}
        onOpenChange={(open) => {
          if (!open) setViewId(null)
        }}
        prescriptionId={viewId}
      />
    </div>
  )
}
