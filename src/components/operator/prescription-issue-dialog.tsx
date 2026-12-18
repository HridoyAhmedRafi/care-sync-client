"use client"

import { Spinner } from "@/components/shared/loading-state"
import { Alert, AlertDescription } from "@/components/ui/alert"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ApiClientError } from "@/lib/api"
import { formatDateOnly, formatTimeRange } from "@/lib/format"
import { issuePrescription } from "@/lib/prescriptions"
import type { Appointment } from "@/types/appointments"
import {
  AlertCircle,
  CalendarClock,
  FilePlus2,
  Pill,
  Plus,
  Trash2,
} from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

interface MedicineRow {
  key: number
  name: string
  dosage: string
  frequency: string
  duration: string
  instructions: string
}

interface PrescriptionIssueDialogProps {
  appointment: Appointment
  onClose: () => void
  onIssued: () => void
}

let medicineRowKey = 0
function createMedicineRow(): MedicineRow {
  medicineRowKey += 1
  return {
    key: medicineRowKey,
    name: "",
    dosage: "",
    frequency: "",
    duration: "",
    instructions: "",
  }
}

export function PrescriptionIssueDialog({
  appointment,
  onClose,
  onIssued,
}: PrescriptionIssueDialogProps) {
  const [diagnosis, setDiagnosis] = useState("")
  const [consultationNotes, setConsultationNotes] = useState("")
  const [advice, setAdvice] = useState("")
  const [followUpDate, setFollowUpDate] = useState("")
  const [medicines, setMedicines] = useState<MedicineRow[]>(() => [
    createMedicineRow(),
  ])
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const updateMedicine = (
    key: number,
    field: keyof Omit<MedicineRow, "key">,
    value: string
  ) => {
    setMedicines((current) =>
      current.map((medicine) =>
        medicine.key === key ? { ...medicine, [field]: value } : medicine
      )
    )
    if (error) setError(null)
  }

  const addMedicine = () => {
    setMedicines((current) => [...current, createMedicineRow()])
  }

  const removeMedicine = (key: number) => {
    setMedicines((current) =>
      current.length <= 1
        ? current
        : current.filter((medicine) => medicine.key !== key)
    )
  }

  const validate = (): string | null => {
    if (!diagnosis.trim()) return "Diagnosis is required."
    if (medicines.length === 0) return "Add at least one medicine."
    for (let index = 0; index < medicines.length; index += 1) {
      const medicine = medicines[index]
      if (!medicine.name.trim()) {
        return `Medicine ${index + 1}: name is required.`
      }
      if (!medicine.dosage.trim()) {
        return `Medicine ${index + 1}: dosage is required.`
      }
      if (!medicine.frequency.trim()) {
        return `Medicine ${index + 1}: frequency is required.`
      }
      if (!medicine.duration.trim()) {
        return `Medicine ${index + 1}: duration is required.`
      }
    }
    return null
  }

  const handleSubmit = async () => {
    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }
    setBusy(true)
    setError(null)
    try {
      await issuePrescription(appointment.id, {
        diagnosis: diagnosis.trim(),
        consultationNotes: consultationNotes.trim(),
        medicines: medicines.map((medicine) => ({
          name: medicine.name.trim(),
          dosage: medicine.dosage.trim(),
          frequency: medicine.frequency.trim(),
          duration: medicine.duration.trim(),
          instructions: medicine.instructions.trim(),
        })),
        advice: advice.trim(),
        followUpDate: followUpDate.trim(),
      })
      toast.success("Prescription issued", {
        description: `${appointment.code} now has a digital prescription for ${appointment.patient?.name ?? "the patient"}.`,
      })
      onIssued()
      onClose()
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Unable to issue the prescription. Please try again."
      setError(message)
      toast.error("Could not issue prescription", { description: message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose()
      }}
    >
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <span className="mb-1 inline-flex size-11 items-center justify-center rounded-2xl bg-primary-soft text-primary-strong">
            <FilePlus2 className="size-5" />
          </span>
          <DialogTitle>Issue digital prescription</DialogTitle>
          <DialogDescription>
            {appointment.patient?.name ?? "Patient"} ·{" "}
            {formatDateOnly(appointment.date, { weekday: true })} ·{" "}
            {formatTimeRange(appointment.startTime, appointment.endTime)}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="font-mono font-semibold">
            {appointment.code}
          </Badge>
          <Badge variant="secondary" className="font-medium">
            {appointment.provider.name}
          </Badge>
        </div>

        <div className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="rx-diagnosis">Diagnosis</Label>
            <Textarea
              id="rx-diagnosis"
              value={diagnosis}
              onChange={(event) => {
                setDiagnosis(event.target.value)
                if (error) setError(null)
              }}
              placeholder="Primary diagnosis and clinical impression."
              maxLength={2000}
              rows={2}
              disabled={busy}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="rx-notes">Consultation notes</Label>
            <Textarea
              id="rx-notes"
              value={consultationNotes}
              onChange={(event) => setConsultationNotes(event.target.value)}
              placeholder="Symptoms, examination findings and consultation summary."
              maxLength={5000}
              rows={3}
              disabled={busy}
            />
            <p className="text-right text-xs text-muted-foreground">
              {consultationNotes.length}/5000
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                  <Pill className="size-4 text-primary" />
                  Medicines
                </h4>
                <p className="text-xs text-muted-foreground">
                  Add every medicine with dosage, frequency and duration.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addMedicine}
                disabled={busy || medicines.length >= 20}
              >
                <Plus />
                Add medicine
              </Button>
            </div>

            <div className="space-y-3">
              {medicines.map((medicine, index) => (
                <div
                  key={medicine.key}
                  className="rounded-2xl border border-border/70 bg-muted/20 p-4"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <p className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                      Medicine {index + 1}
                    </p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => removeMedicine(medicine.key)}
                      disabled={busy || medicines.length <= 1}
                      aria-label={`Remove medicine ${index + 1}`}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor={`rx-med-name-${medicine.key}`}>
                        Medicine name
                      </Label>
                      <Input
                        id={`rx-med-name-${medicine.key}`}
                        value={medicine.name}
                        onChange={(event) =>
                          updateMedicine(
                            medicine.key,
                            "name",
                            event.target.value
                          )
                        }
                        placeholder="e.g. Amoxicillin 500 mg capsule"
                        maxLength={200}
                        disabled={busy}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor={`rx-med-dosage-${medicine.key}`}>
                        Dosage
                      </Label>
                      <Input
                        id={`rx-med-dosage-${medicine.key}`}
                        value={medicine.dosage}
                        onChange={(event) =>
                          updateMedicine(
                            medicine.key,
                            "dosage",
                            event.target.value
                          )
                        }
                        placeholder="e.g. 1 capsule"
                        maxLength={120}
                        disabled={busy}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor={`rx-med-frequency-${medicine.key}`}>
                        Frequency
                      </Label>
                      <Input
                        id={`rx-med-frequency-${medicine.key}`}
                        value={medicine.frequency}
                        onChange={(event) =>
                          updateMedicine(
                            medicine.key,
                            "frequency",
                            event.target.value
                          )
                        }
                        placeholder="e.g. Every 8 hours"
                        maxLength={120}
                        disabled={busy}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor={`rx-med-duration-${medicine.key}`}>
                        Duration
                      </Label>
                      <Input
                        id={`rx-med-duration-${medicine.key}`}
                        value={medicine.duration}
                        onChange={(event) =>
                          updateMedicine(
                            medicine.key,
                            "duration",
                            event.target.value
                          )
                        }
                        placeholder="e.g. 7 days"
                        maxLength={120}
                        disabled={busy}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor={`rx-med-instructions-${medicine.key}`}>
                        Instructions (optional)
                      </Label>
                      <Input
                        id={`rx-med-instructions-${medicine.key}`}
                        value={medicine.instructions}
                        onChange={(event) =>
                          updateMedicine(
                            medicine.key,
                            "instructions",
                            event.target.value
                          )
                        }
                        placeholder="e.g. Take after meals"
                        maxLength={500}
                        disabled={busy}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="rx-advice">Advice (optional)</Label>
              <Textarea
                id="rx-advice"
                value={advice}
                onChange={(event) => setAdvice(event.target.value)}
                placeholder="Lifestyle guidance, warning signs and when to seek care."
                maxLength={2000}
                rows={3}
                disabled={busy}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rx-follow-up">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarClock className="size-3.5 text-primary" />
                  Follow-up date (optional)
                </span>
              </Label>
              <Input
                id="rx-follow-up"
                type="date"
                value={followUpDate}
                onChange={(event) => setFollowUpDate(event.target.value)}
                disabled={busy}
              />
              <p className="text-xs text-muted-foreground">
                Shown on the patient&apos;s printable prescription.
              </p>
            </div>
          </div>

          {error ? (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={() => void handleSubmit()} disabled={busy}>
            {busy ? (
              <Spinner className="size-4 [&>span:first-child]:border-current/25 [&>span:last-child]:border-t-current" />
            ) : (
              <FilePlus2 />
            )}
            {busy ? "Issuing..." : "Issue prescription"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
