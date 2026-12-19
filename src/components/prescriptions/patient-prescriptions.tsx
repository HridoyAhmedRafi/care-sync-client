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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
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
    <>
      <div
        className="hidden overflow-x-auto rounded-2xl border border-border/70 md:block"
        role="status"
        aria-label="Loading prescriptions"
      >
        <div className="min-w-[820px] space-y-3 p-4">
          <div className="grid grid-cols-[1.2fr_0.7fr_1fr_1.2fr_1.2fr_104px] gap-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <Skeleton key={item} className="h-4 w-20" />
            ))}
          </div>
          {[1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="grid grid-cols-[1.2fr_0.7fr_1fr_1.2fr_1.2fr_104px] items-center gap-3 border-t border-border/60 py-3"
            >
              <Skeleton className="h-10 w-40" />
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-10 w-28" />
              <Skeleton className="h-10 w-32" />
              <Skeleton className="h-10 w-32" />
              <Skeleton className="h-8 w-24" />
            </div>
          ))}
        </div>
      </div>
      <div
        className="grid gap-3 md:hidden"
        role="status"
        aria-label="Loading prescriptions"
      >
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="space-y-3 rounded-2xl border border-border/70 bg-card p-4"
          >
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-8 w-28" />
          </div>
        ))}
      </div>
    </>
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
          <div className="hidden overflow-x-auto rounded-2xl border border-border/70 bg-card md:block">
            <Table className="min-w-[920px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[190px]">Doctor / clinic</TableHead>
                  <TableHead className="w-[120px]">Prescription date</TableHead>
                  <TableHead className="w-[165px]">Appointment</TableHead>
                  <TableHead className="w-[190px]">Medicines</TableHead>
                  <TableHead className="w-[190px]">Diagnosis</TableHead>
                  <TableHead className="w-[130px] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {prescriptions.map((prescription) => {
                  const medicineNames = prescription.medicines
                    .map((medicine) => medicine.name)
                    .join(", ")
                  return (
                    <TableRow key={prescription.id}>
                      <TableCell>
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-teal to-primary-strong text-white dark:text-brand-deep">
                            <Stethoscope className="size-4.5" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-foreground">
                              {prescription.doctorName}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {prescription.appointment?.clinicName ??
                                "CareSync provider"}
                            </p>
                            <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                              {prescription.appointmentCode}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-foreground">
                        {formatDate(prescription.issuedAt)}
                      </TableCell>
                      <TableCell>
                        {prescription.appointment ? (
                          <>
                            <p className="text-sm font-semibold text-foreground">
                              {formatDateOnly(
                                prescription.appointment.date,
                                { weekday: true }
                              )}
                            </p>
                            <p className="text-xs text-muted-foreground">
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
                          <span className="text-xs text-muted-foreground">
                            {prescription.appointmentCode}
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <p className="text-xs font-semibold text-foreground">
                          {prescription.medicines.length} medicine
                          {prescription.medicines.length === 1 ? "" : "s"}
                        </p>
                        <p
                          className="line-clamp-2 text-xs text-muted-foreground"
                          title={medicineNames}
                        >
                          {medicineNames || "No medicines listed"}
                        </p>
                      </TableCell>
                      <TableCell>
                        <p
                          className="line-clamp-2 text-sm text-foreground"
                          title={prescription.diagnosis}
                        >
                          {prescription.diagnosis}
                        </p>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          onClick={() => setViewId(prescription.id)}
                        >
                          <FileText />
                          View &amp; print
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          <div className="grid gap-3 md:hidden">
            {prescriptions.map((prescription) => (
              <Card key={prescription.id} className="rounded-2xl">
                <CardHeader className="gap-3 p-4 pb-0">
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
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-teal to-primary-strong text-white dark:text-brand-deep">
                      <Stethoscope className="size-4.5" />
                    </span>
                    <div className="min-w-0">
                      <CardTitle className="truncate text-sm">
                        {prescription.doctorName}
                      </CardTitle>
                      <CardDescription className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs">
                        <span>Issued {formatDate(prescription.issuedAt)}</span>
                        {prescription.appointment?.clinicName ? (
                          <span>· {prescription.appointment.clinicName}</span>
                        ) : null}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 p-4">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-muted/30 px-3 py-2">
                      <p className="flex items-center gap-1 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                        <CalendarDays className="size-3.5 text-primary" />
                        Appointment
                      </p>
                      {prescription.appointment ? (
                        <>
                          <p className="mt-1 text-xs font-semibold text-foreground">
                            {formatDateOnly(prescription.appointment.date, {
                              weekday: true,
                            })}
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
                        <p className="mt-1 text-xs text-foreground">
                          {prescription.appointmentCode}
                        </p>
                      )}
                    </div>
                    <div className="rounded-xl bg-muted/30 px-3 py-2">
                      <p className="flex items-center gap-1 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                        <Pill className="size-3.5 text-primary" />
                        Medicines
                      </p>
                      <p className="mt-1 text-xs font-semibold text-foreground">
                        {prescription.medicines.length} medicine
                        {prescription.medicines.length === 1 ? "" : "s"}
                      </p>
                      <p className="line-clamp-2 text-xs text-muted-foreground">
                        {prescription.medicines
                          .map((medicine) => medicine.name)
                          .join(", ")}
                      </p>
                    </div>
                  </div>
                  <div className="rounded-xl bg-muted/30 px-3 py-2">
                    <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                      Diagnosis
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm text-foreground">
                      {prescription.diagnosis}
                    </p>
                  </div>
                  <div className="flex justify-end border-t border-border/60 pt-3">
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
