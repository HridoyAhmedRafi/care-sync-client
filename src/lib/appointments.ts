import { apiFetch } from "./api";
import { publicFetch } from "./public-api";
import type {
  AdminAppointmentQuery,
  Appointment,
  AppointmentListResponse,
  DoctorAvailabilityResponse,
  DoctorSlotsResponse,
  OperatorAppointmentActionStatus,
  OperatorAppointmentQuery,
  OperatorSlot,
  OperatorSlotQuery,
  AppointmentMedicalContext,
  PatientAppointmentQuery,
  SlotInput,
} from "@/types/appointments";
import type { PaginationMeta } from "@/types/catalog";

function buildQuery(
  params: Record<string, string | number | undefined | null>,
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    const text = String(value).trim();
    if (text.length === 0) continue;
    search.set(key, text);
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

// ---- Public doctor availability ----

export async function fetchDoctorAvailability(
  doctorId: string,
  from: string,
  to: string,
): Promise<DoctorAvailabilityResponse> {
  const qs = buildQuery({ from, to });
  return publicFetch<DoctorAvailabilityResponse>(
    `/doctors/${encodeURIComponent(doctorId)}/availability${qs}`,
  );
}

export async function fetchDoctorSlots(
  doctorId: string,
  date: string,
): Promise<DoctorSlotsResponse> {
  const qs = buildQuery({ date });
  return publicFetch<DoctorSlotsResponse>(
    `/doctors/${encodeURIComponent(doctorId)}/slots${qs}`,
  );
}

// ---- Patient appointments ----

export async function bookAppointment(
  slotId: string,
  symptoms?: string,
): Promise<Appointment> {
  const data = await apiFetch<{ appointment: Appointment }>("/appointments", {
    method: "POST",
    body: JSON.stringify({
      slotId,
      ...(symptoms?.trim() ? { symptoms: symptoms.trim() } : {}),
    }),
  });
  return data.appointment;
}

export async function fetchMyAppointments(
  query: PatientAppointmentQuery = {},
): Promise<AppointmentListResponse> {
  const qs = buildQuery({
    scope: query.scope,
    status: query.status,
    page: query.page,
    pageSize: query.pageSize,
  });
  return apiFetch<AppointmentListResponse>(`/appointments${qs}`);
}

export async function fetchMyAppointment(id: string): Promise<Appointment> {
  const data = await apiFetch<{ appointment: Appointment }>(
    `/appointments/${encodeURIComponent(id)}`,
  );
  return data.appointment;
}

export async function cancelMyAppointment(
  id: string,
  reason?: string,
): Promise<Appointment> {
  const payload = reason?.trim() ? { reason: reason.trim() } : {};
  const data = await apiFetch<{ appointment: Appointment }>(
    `/appointments/${encodeURIComponent(id)}/cancel`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
  return data.appointment;
}

// ---- Operator slots ----

export async function fetchOperatorSlots(
  query: OperatorSlotQuery = {},
): Promise<{ slots: OperatorSlot[]; pagination: PaginationMeta }> {
  const qs = buildQuery({
    scope: query.scope,
    status: query.status,
    date: query.date,
    page: query.page,
    pageSize: query.pageSize,
  });
  return apiFetch<{ slots: OperatorSlot[]; pagination: PaginationMeta }>(
    `/operator/slots${qs}`,
  );
}

export async function createOperatorSlot(
  input: SlotInput,
): Promise<OperatorSlot> {
  const data = await apiFetch<{ slot: OperatorSlot }>("/operator/slots", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.slot;
}

export async function createOperatorSlotsBulk(
  slots: SlotInput[],
): Promise<OperatorSlot[]> {
  const data = await apiFetch<{ slots: OperatorSlot[]; count: number }>(
    "/operator/slots/bulk",
    {
      method: "POST",
      body: JSON.stringify({ slots }),
    },
  );
  return data.slots;
}

export async function updateOperatorSlot(
  id: string,
  input: Partial<SlotInput>,
): Promise<OperatorSlot> {
  const data = await apiFetch<{ slot: OperatorSlot }>(
    `/operator/slots/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
  return data.slot;
}

export async function deleteOperatorSlot(id: string): Promise<void> {
  await apiFetch<{ id: string }>(`/operator/slots/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function setOperatorSlotBlocked(
  id: string,
  blocked: boolean,
): Promise<OperatorSlot> {
  const action = blocked ? "block" : "unblock";
  const data = await apiFetch<{ slot: OperatorSlot }>(
    `/operator/slots/${encodeURIComponent(id)}/${action}`,
    { method: "PATCH", body: JSON.stringify({}) },
  );
  return data.slot;
}

// ---- Operator appointment queue ----

export async function fetchOperatorAppointments(
  query: OperatorAppointmentQuery = {},
): Promise<AppointmentListResponse> {
  const qs = buildQuery({
    scope: query.scope,
    status: query.status,
    date: query.date,
    q: query.q,
    page: query.page,
    pageSize: query.pageSize,
  });
  return apiFetch<AppointmentListResponse>(`/operator/appointments${qs}`);
}

export async function fetchOperatorAppointment(id: string): Promise<Appointment> {
  const data = await apiFetch<{ appointment: Appointment }>(
    `/operator/appointments/${encodeURIComponent(id)}`,
  );
  return data.appointment;
}

export async function fetchOperatorAppointmentMedicalContext(
  id: string,
): Promise<AppointmentMedicalContext> {
  const data = await apiFetch<{ context: AppointmentMedicalContext }>(
    `/operator/appointments/${encodeURIComponent(id)}/medical-context`,
  );
  return data.context;
}

export async function updateOperatorAppointmentStatus(
  id: string,
  status: OperatorAppointmentActionStatus,
  note?: string,
): Promise<Appointment> {
  const payload: { status: OperatorAppointmentActionStatus; note?: string } = {
    status,
  };
  if (note?.trim()) payload.note = note.trim();
  const data = await apiFetch<{ appointment: Appointment }>(
    `/operator/appointments/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
  return data.appointment;
}

// ---- Admin appointment oversight ----

export async function fetchAdminAppointments(
  query: AdminAppointmentQuery = {},
): Promise<AppointmentListResponse> {
  const qs = buildQuery({
    status: query.status,
    providerId: query.providerId,
    provider: query.provider,
    patientId: query.patientId,
    patient: query.patient,
    date: query.date,
    q: query.q,
    page: query.page,
    pageSize: query.pageSize,
  });
  return apiFetch<AppointmentListResponse>(`/admin/appointments${qs}`);
}

export async function fetchAdminAppointment(id: string): Promise<Appointment> {
  const data = await apiFetch<{ appointment: Appointment }>(
    `/admin/appointments/${encodeURIComponent(id)}`,
  );
  return data.appointment;
}
