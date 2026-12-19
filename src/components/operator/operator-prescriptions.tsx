"use client"

import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { Pagination } from "@/components/shared/pagination"
import { PrescriptionDetailDialog } from "@/components/shared/prescription-detail-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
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
import { formatDate, formatDateOnly } from "@/lib/format"
import { fetchOperatorPrescriptions } from "@/lib/prescriptions"
import type { PaginationMeta } from "@/types/catalog"
import type { Prescription } from "@/types/prescriptions"
import { cn } from "cn"
import {
  CalendarClock,
  FileText,
  Inbox,
  Pill,
  RefreshCw,
  Search,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

const PAGE_SIZE = 10

function PrescriptionsTableSkeleton() {
  return (
    <div
      className="space-y-3 rounded-3xl border border-border/70 bg-card p-5"
      role="status"
      aria-label="Loading prescriptions"
    >
      <Skeleton className="h-5 w-52" />
      <div className="overflow-x-auto">
        <div className="min-w-[980px] space-y-3">
          {[1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="grid grid-cols-[1fr_1.2fr_1.3fr_1fr_0.8fr_0.5fr] items-center gap-3"
            >
              <Skeleton className="h-10 w-32" />
              <Skeleton className="h-9 w-36" />
              <Skeleton className="h-9 w-44" />
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-5 w-24" />
              <Skeleton className="ml-auto h-8 w-16 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function OperatorPrescriptions() {
  const [search, setSearch] = useState("")
  const [debouncedQ, setDebouncedQ] = useState("")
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

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = search.trim()
      setDebouncedQ((current) => (current === next ? current : next))
      setPage(1)
    }, 400)
    return () => window.clearTimeout(timer)
  }, [search])

  const requestKey = `${debouncedQ}|${page}|${reloadKey}`
  const loading = loadedKey !== requestKey

  useEffect(() => {
    let active = true
    fetchOperatorPrescriptions({
      q: debouncedQ || undefined,
      page,
      pageSize: PAGE_SIZE,
    })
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
            : "Unable to load prescriptions."
        )
        setLoadedKey(requestKey)
      })
    return () => {
      active = false
    }
  }, [debouncedQ, page, reloadKey, requestKey])

  const refresh = () => setReloadKey((value) => value + 1)

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Prescriptions"
        title="Issued prescriptions"
        description="Every digital prescription issued for your appointments. Open a prescription to review medicines, consultation notes or print a copy for the patient."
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
              render={<Link href="/operator/appointments" />}
            >
              <CalendarClock />
              Appointment queue
            </Button>
          </>
        }
      />

      <Card className="rounded-3xl">
        <CardHeader className="gap-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-full max-w-md space-y-1.5">
              <label
                htmlFor="operator-rx-search"
                className="text-sm font-semibold text-foreground"
              >
                Search prescriptions
              </label>
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground/75"
                />
                <Input
                  id="operator-rx-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Appointment code, patient or diagnosis"
                  className="pl-10.5"
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              {loading
                ? "Loading prescriptions..."
                : `${pagination.total} prescription${pagination.total === 1 ? "" : "s"} issued by your practice.`}
            </p>
          </div>
        </CardHeader>
      </Card>

      {loading ? (
        <PrescriptionsTableSkeleton />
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
          icon={Inbox}
          title={
            debouncedQ
              ? "No prescriptions match this search"
              : "No prescriptions issued yet"
          }
          description={
            debouncedQ
              ? "Try a different appointment code, patient name or diagnosis."
              : "Open an in-progress or completed appointment in your queue to issue a digital prescription."
          }
          action={
            debouncedQ ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch("")
                  setDebouncedQ("")
                  setPage(1)
                }}
              >
                Clear search
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={<Link href="/operator/appointments" />}
              >
                Go to appointment queue
              </Button>
            )
          }
        />
      ) : (
        <>
          <Card className="overflow-hidden rounded-3xl">
            <CardContent className="p-0">
              <Table className="min-w-[980px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Appointment</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Diagnosis</TableHead>
                    <TableHead>Medicines</TableHead>
                    <TableHead>Issued</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {prescriptions.map((prescription) => (
                    <TableRow key={prescription.id}>
                      <TableCell>
                        <div className="space-y-0.5">
                          <p className="font-mono text-xs font-bold tracking-wide text-primary-strong">
                            {prescription.appointmentCode}
                          </p>
                          {prescription.appointment ? (
                            <p className="text-xs text-muted-foreground">
                              {formatDateOnly(prescription.appointment.date, {
                                weekday: true,
                              })}
                            </p>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell>
                        {prescription.patient ? (
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-foreground">
                              {prescription.patient.name}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {prescription.patient.email}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            Patient unavailable
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <p className="line-clamp-2 max-w-[260px] text-sm text-foreground">
                          {prescription.diagnosis}
                        </p>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-medium">
                          <Pill />
                          {prescription.medicines.length}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {formatDate(prescription.issuedAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setViewId(prescription.id)}
                        >
                          <FileText />
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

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
