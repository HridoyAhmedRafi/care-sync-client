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
