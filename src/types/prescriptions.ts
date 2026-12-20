import type { ConsultationMode, PaginationMeta } from "@/types/catalog"

export interface PrescriptionMedicine {
  name: string
  dosage: string
  frequency: string
  duration: string
  instructions: string
}

export interface PrescriptionAppointmentSummary {
  id: string
  code: string
  date: string
  startTime: string
  endTime: string
  mode: ConsultationMode
  status: string
  providerName: string
  clinicName: string | null
}

export interface PrescriptionPatientSummary {
  id: string
  name: string
  email: string
  phone?: string | null
  bio?: string | null
}

export interface Prescription {
  id: string
  appointmentId: string
  appointmentCode: string
  doctorId: string
  doctorName: string
  patientId: string
  clinicId: string | null
  diagnosis: string
  consultationNotes: string
  medicines: PrescriptionMedicine[]
  advice: string
  followUpDate: string | null
  issuedAt: string
  createdAt: string
  updatedAt: string
  appointment: PrescriptionAppointmentSummary | null
  patient: PrescriptionPatientSummary | null
}

export interface PrescriptionListResponse {
  prescriptions: Prescription[]
  pagination: PaginationMeta
}

export interface PrescriptionMedicineInput {
  name: string
  dosage: string
  frequency: string
  duration: string
  instructions?: string
}

export interface PrescriptionInput {
  diagnosis: string
  consultationNotes?: string
  medicines: PrescriptionMedicineInput[]
  advice?: string
  followUpDate?: string
}

export interface PrescriptionQuery {
  q?: string
  page?: number
  pageSize?: number
}
