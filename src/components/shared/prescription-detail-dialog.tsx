"use client"

import { ErrorState } from "@/components/shared/error-state"
import { Spinner } from "@/components/shared/loading-state"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
  formatDateOnly,
  formatDateTime,
  formatTimeRange,
} from "@/lib/format"
import {
  downloadPrescription,
  fetchPrescription,
  printPrescription,
} from "@/lib/prescriptions"
import type { Prescription } from "@/types/prescriptions"
import {
  CalendarDays,
  Clock3,
  Download,
  FileText,
  Pill,
  Printer,
  RefreshCw,
  Stethoscope,
  UserRound,
} from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"

interface PrescriptionDetailDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  prescriptionId: string | null
}

export function PrescriptionDetailDialog({
  open,
  onOpenChange,
  prescriptionId,
}: PrescriptionDetailDialogProps) {
  const [prescription, setPrescription] = useState<Prescription | null>(null)
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [downloading, setDownloading] = useState(false)
  const [printing, setPrinting] = useState(false)

  const requestKey = prescriptionId ? `${prescriptionId}|${reloadKey}` : null
  const settled = Boolean(requestKey) && loadedKey === requestKey
  const loading = open && Boolean(requestKey) && !settled
  const visibleError = settled ? error : null

  useEffect(() => {
    if (!open || !prescriptionId) return
    let active = true
    const key = `${prescriptionId}|${reloadKey}`
    fetchPrescription(prescriptionId)
      .then((data) => {
        if (!active) return
        setPrescription(data)
        setError(null)
        setLoadedKey(key)
      })
      .catch((err) => {
        if (!active) return
        setPrescription(null)
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Unable to load this prescription."
        )
        setLoadedKey(key)
      })
    return () => {
      active = false
    }
  }, [open, prescriptionId, reloadKey])

  const handlePrint = async () => {
    if (!prescription) return
    setPrinting(true)
    try {
      await printPrescription(prescription.id, prescription.appointmentCode)
    } catch (err) {
      toast.error("Unable to open printable prescription", {
        description:
          err instanceof ApiClientError ? err.message : "Please try again.",
      })
    } finally {
      setPrinting(false)
    }
  }

  const handleDownload = async () => {
    if (!prescription) return
    setDownloading(true)
    try {
      await downloadPrescription(prescription.id, prescription.appointmentCode)
      toast.success("Prescription downloaded", {
        description: `${prescription.appointmentCode} prescription was saved to your device.`,
      })
    } catch (err) {
      toast.error("Unable to download prescription", {
        description:
          err instanceof ApiClientError ? err.message : "Please try again.",
      })
    } finally {
      setDownloading(false)
    }
  }

  const isInitialLoading = open && Boolean(prescriptionId) && loading

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="brand">
              <FileText />
              Digital prescription
            </Badge>
            {prescription ? (
              <Badge variant="outline" className="font-mono font-semibold">
                {prescription.appointmentCode}
              </Badge>
            ) : null}
          </div>
          <DialogTitle className="text-xl">
            {prescription
              ? `Prescription from ${prescription.doctorName}`
              : "Prescription details"}
          </DialogTitle>
          <DialogDescription>
            {prescription
              ? `Issued ${formatDateTime(prescription.issuedAt)} · ${prescription.medicines.length} medicine${prescription.medicines.length === 1 ? "" : "s"}`
              : "Review the diagnosis, medicines and consultation notes."}
          </DialogDescription>
        </DialogHeader>

        {isInitialLoading ? (
          <div className="space-y-4" role="status" aria-label="Loading prescription">
            <Skeleton className="h-20 rounded-2xl" />
            <Skeleton className="h-28 rounded-2xl" />
            <Skeleton className="h-40 rounded-2xl" />
          </div>
        ) : visibleError ? (
          <ErrorState
            title="Unable to load prescription"
            message={visibleError}
            onRetry={() => {
              setError(null)
              setReloadKey((value) => value + 1)
            }}
          />
        ) : prescription ? (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-border/60 bg-muted/25 px-4 py-3">
                <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                  <Stethoscope className="size-3.5 text-primary" />
                  Issued by
                </p>
                <p className="mt-1 text-sm font-bold text-foreground">
                  {prescription.doctorName}
                </p>
                {prescription.appointment?.clinicName ? (
                  <p className="text-xs text-muted-foreground">
                    {prescription.appointment.clinicName}
                  </p>
                ) : null}
              </div>
              <div className="rounded-2xl border border-border/60 bg-muted/25 px-4 py-3">
                <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                  <CalendarDays className="size-3.5 text-primary" />
                  Appointment
                </p>
                {prescription.appointment ? (
                  <>
                    <p className="mt-1 text-sm font-bold text-foreground">
                      {formatDateOnly(prescription.appointment.date, {
                        weekday: true,
                      })}
                    </p>
                    <p className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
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
                  <p className="mt-1 text-sm text-muted-foreground">
                    {prescription.appointmentCode}
                  </p>
                )}
              </div>
              {prescription.patient ? (
                <div className="rounded-2xl border border-border/60 bg-muted/25 px-4 py-3 sm:col-span-2">
                  <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                    <UserRound className="size-3.5 text-primary" />
                    Patient
                  </p>
                  <p className="mt-1 text-sm font-bold text-foreground">
                    {prescription.patient.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {prescription.patient.email}
                  </p>
                  {prescription.patient.phone ? (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Phone: {prescription.patient.phone}
                    </p>
                  ) : null}
                  {prescription.patient.bio ? (
                    <p className="mt-2 text-xs leading-relaxed whitespace-pre-line text-muted-foreground">
                      {prescription.patient.bio}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <section className="rounded-2xl border border-border/60 bg-card p-4">
                <h4 className="text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                  Diagnosis
                </h4>
                <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-foreground">
                  {prescription.diagnosis}
                </p>
              </section>
              {prescription.consultationNotes ? (
                <section className="rounded-2xl border border-border/60 bg-card p-4">
                  <h4 className="text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                    Consultation notes
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-foreground">
                    {prescription.consultationNotes}
                  </p>
                </section>
              ) : null}
            </div>

            <section className="rounded-2xl border border-border/60 bg-card p-4">
              <h4 className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                <Pill className="size-3.5 text-primary" />
                Medicines
              </h4>
              <div className="mt-3 overflow-x-auto">
                <Table className="min-w-[620px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Medicine</TableHead>
                      <TableHead>Dosage</TableHead>
                      <TableHead>Frequency</TableHead>
                      <TableHead>Duration</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {prescription.medicines.map((medicine, index) => (
                      <TableRow key={`${medicine.name}-${index}`}>
                        <TableCell>
                          <p className="text-sm font-semibold text-foreground">
                            {medicine.name}
                          </p>
                          {medicine.instructions ? (
                            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                              {medicine.instructions}
                            </p>
                          ) : null}
                        </TableCell>
                        <TableCell className="text-sm text-foreground">
                          {medicine.dosage}
                        </TableCell>
                        <TableCell className="text-sm text-foreground">
                          {medicine.frequency}
                        </TableCell>
                        <TableCell className="text-sm text-foreground">
                          {medicine.duration}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </section>

            <div className="grid gap-4 sm:grid-cols-2">
              {prescription.advice ? (
                <section className="rounded-2xl border border-border/60 bg-card p-4">
                  <h4 className="text-[11px] font-bold tracking-wide text-muted-foreground uppercase">
                    Advice
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-foreground">
                    {prescription.advice}
                  </p>
                </section>
              ) : null}
              {prescription.followUpDate ? (
                <section className="rounded-2xl border border-primary/20 bg-primary-soft/50 p-4">
                  <h4 className="text-[11px] font-bold tracking-wide text-primary-strong uppercase">
                    Follow-up date
                  </h4>
                  <p className="mt-2 text-sm font-bold text-foreground">
                    {formatDateOnly(prescription.followUpDate, {
                      weekday: true,
                    })}
                  </p>
                </section>
              ) : null}
            </div>
          </div>
        ) : null}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button
            variant="outline"
            onClick={() => void handlePrint()}
            disabled={!prescription || printing}
          >
            {printing ? (
              <Spinner className="size-4 [&>span:first-child]:border-current/25 [&>span:last-child]:border-t-current" />
            ) : (
              <Printer />
            )}
            {printing ? "Preparing..." : "Print"}
          </Button>
          <Button
            onClick={() => void handleDownload()}
            disabled={!prescription || downloading}
          >
            {downloading ? (
              <RefreshCw className="animate-spin" />
            ) : (
              <Download />
            )}
            {downloading ? "Downloading..." : "Download"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
