import type {
  ConsultationMode,
  PaginationMeta,
  ProviderType,
} from "@/types/catalog"
import type { PaymentStatus } from "@/types/payments"

export type SlotStatus = "available" | "booked" | "blocked";
export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "in-progress"
  | "completed"
  | "cancelled"
  | "no-show";
export type AppointmentStatusFilter = AppointmentStatus | "all";
export type AppointmentScope = "upcoming" | "past" | "all";
export type SlotScope = "upcoming" | "previous" | "all";

export interface SlotClinicSummary {
  id: string;
  name: string;
}

export interface PublicSlot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  consultationFee: number;
  mode: ConsultationMode;
  status: SlotStatus;
  available: boolean;
  clinic: SlotClinicSummary | null;
}

export interface SlotAvailabilityDay {
  date: string;
  totalSlots: number;
  availableSlots: number;
}

export interface DoctorAvailabilityResponse {
  doctorId: string;
  dates: SlotAvailabilityDay[];
}

export interface DoctorSlotsResponse {
  doctorId: string;
  date: string;
  slots: PublicSlot[];
}

export interface OperatorSlot {
  id: string;
  providerId: string;
  date: string;
  startTime: string;
  endTime: string;
  consultationFee: number;
  mode: ConsultationMode;
  status: SlotStatus;
  appointmentId: string | null;
  clinic: SlotClinicSummary | null;
  isPast: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canBlock: boolean;
  canUnblock: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SlotInput {
  date: string;
  startTime: string;
  endTime: string;
  consultationFee: number;
  mode: ConsultationMode;
}

export interface OperatorSlotQuery {
  scope?: SlotScope;
  status?: SlotStatus | "all";
  date?: string;
  page?: number;
  pageSize?: number;
}

export interface AppointmentProviderSummary {
  id: string;
  name: string;
  slug: string;
  providerType: ProviderType;
  image: string | null;
}

export interface AppointmentDepartment {
  id: string;
  name: string;
}

export interface AppointmentClinic {
  id: string;
  name: string;
}

export interface AppointmentPatientSummary {
  id: string;
  name: string;
  email: string;
  image: string | null;
  phone?: string | null;
  bio?: string | null;
}

export interface AppointmentStatusEvent {
  status: AppointmentStatus;
  changedAt: string;
  note: string | null;
}

export interface AppointmentPrescriptionLink {
  id: string;
  issuedAt: string;
}

export interface AppointmentReviewLink {
  id: string;
  rating: number;
  isVisible: boolean;
}

export interface Appointment {
  id: string;
  code: string;
  status: AppointmentStatus;
  symptoms: string | null;
  provider: AppointmentProviderSummary;
  department: AppointmentDepartment | null;
  clinic: AppointmentClinic | null;
  patient?: AppointmentPatientSummary | null;
  date: string;
  startTime: string;
  endTime: string;
  mode: ConsultationMode;
  consultationFee: number;
  paymentStatus: PaymentStatus;
  paymentCurrency: string;
  paymentDeadline: string | null;
  paidAt: string | null;
  canPay: boolean;
  paymentExpired: boolean;
  latestTransactionId: string | null;
  cancelledAt: string | null;
  cancelledBy: "patient" | "operator" | "system" | null;
  cancellationReason: string | null;
  statusHistory: AppointmentStatusEvent[];
  prescription: AppointmentPrescriptionLink | null;
  review: AppointmentReviewLink | null;
  canCancel: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AppointmentSymptomLog {
  appointmentId: string;
  appointmentCode: string;
  date: string;
  symptoms: string;
}

export interface AppointmentPrescriptionHistory {
  id: string;
  appointmentId: string;
  appointmentCode: string;
  issuedAt: string;
  diagnosis: string;
  consultationNotes: string;
  advice: string;
  followUpDate: string | null;
  medicines: Array<{
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
    instructions: string;
  }>;
}

export interface AppointmentMedicalContext {
  patient: AppointmentPatientSummary | null;
  currentSymptoms: string | null;
  medicalHistory: string | null;
  symptomLogs: AppointmentSymptomLog[];
  prescriptionHistory: AppointmentPrescriptionHistory[];
}

export interface AppointmentListResponse {
  appointments: Appointment[];
  pagination: PaginationMeta;
}

export interface PatientAppointmentQuery {
  scope?: AppointmentScope;
  status?: AppointmentStatusFilter;
  page?: number;
  pageSize?: number;
}

export interface OperatorAppointmentQuery {
  scope?: AppointmentScope;
  status?: AppointmentStatusFilter;
  date?: string;
  q?: string;
  page?: number;
  pageSize?: number;
}

export interface AdminAppointmentQuery {
  status?: AppointmentStatusFilter;
  providerId?: string;
  provider?: string;
  patientId?: string;
  patient?: string;
  date?: string;
  q?: string;
  page?: number;
  pageSize?: number;
}

export type OperatorAppointmentActionStatus =
  | "confirmed"
  | "in-progress"
  | "completed"
  | "cancelled"
  | "no-show";
