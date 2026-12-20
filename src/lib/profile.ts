import { apiFetch } from "@/lib/api"
import type { UserProfile } from "@/types/auth"

export interface OwnProfileUpdate {
  name?: string
  image?: string | null
  bio?: string | null
  phone?: string | null
}

export async function updateMyProfile(
  input: OwnProfileUpdate
): Promise<UserProfile> {
  const data = await apiFetch<{ user: UserProfile }>("/auth/me", {
    method: "PATCH",
    body: JSON.stringify(input),
  })
  return data.user
}

export async function fetchMyMedicalHistory(): Promise<string | null> {
  const data = await apiFetch<{ medicalHistory: string | null }>(
    "/patient/medical-history",
  )
  return data.medicalHistory
}

export async function updateMyMedicalHistory(
  medicalHistory: string | null,
): Promise<string | null> {
  const data = await apiFetch<{ medicalHistory: string | null }>(
    "/patient/medical-history",
    {
      method: "PUT",
      body: JSON.stringify({ medicalHistory }),
    },
  )
  return data.medicalHistory
}
