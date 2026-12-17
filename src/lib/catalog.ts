import { apiFetch } from "./api";
import { publicFetch } from "./public-api";
import type {
  Department,
  ImgBBUploadResult,
  PaginationMeta,
  ProviderListQuery,
  ProviderProfile,
  PublicProvider,
} from "@/types/catalog";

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

export async function fetchDepartments(): Promise<Department[]> {
  const data = await publicFetch<{ departments: Department[] }>("/departments");
  return data.departments;
}

export async function fetchLocations(): Promise<string[]> {
  const data = await publicFetch<{ locations: string[] }>("/providers/locations");
  return data.locations;
}

export async function fetchDoctors(query: ProviderListQuery = {}): Promise<{
  doctors: PublicProvider[];
  pagination: PaginationMeta;
}> {
  const qs = buildQuery({
    q: query.q,
    department: query.department,
    location: query.location,
    minFee: query.minFee,
    maxFee: query.maxFee,
    sort: query.sort,
    page: query.page,
    pageSize: query.pageSize,
  });
  return publicFetch<{ doctors: PublicProvider[]; pagination: PaginationMeta }>(
    `/doctors${qs}`,
  );
}

export async function fetchDoctor(id: string): Promise<PublicProvider> {
  const data = await publicFetch<{ doctor: PublicProvider }>(
    `/doctors/${encodeURIComponent(id)}`,
  );
  return data.doctor;
}

export async function fetchClinics(query: ProviderListQuery = {}): Promise<{
  clinics: PublicProvider[];
  pagination: PaginationMeta;
}> {
  const qs = buildQuery({
    q: query.q,
    department: query.department,
    location: query.location,
    minFee: query.minFee,
    maxFee: query.maxFee,
    sort: query.sort,
    page: query.page,
    pageSize: query.pageSize,
  });
  return publicFetch<{ clinics: PublicProvider[]; pagination: PaginationMeta }>(
    `/clinics${qs}`,
  );
}

export async function fetchClinic(id: string): Promise<{
  clinic: PublicProvider;
  doctors: PublicProvider[];
}> {
  return publicFetch<{ clinic: PublicProvider; doctors: PublicProvider[] }>(
    `/clinics/${encodeURIComponent(id)}`,
  );
}

export async function fetchFeaturedSpecialists(
  limit = 6,
): Promise<PublicProvider[]> {
  const data = await publicFetch<{ specialists: PublicProvider[] }>(
    `/featured/specialists?limit=${limit}`,
  );
  return data.specialists;
}

export async function fetchOwnProviderProfile(): Promise<ProviderProfile | null> {
  const data = await apiFetch<{ profile: ProviderProfile | null }>("/operator/profile");
  return data.profile;
}

export async function createProviderProfile(
  payload: Record<string, unknown>,
): Promise<ProviderProfile> {
  const data = await apiFetch<{ profile: ProviderProfile }>("/operator/profile", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.profile;
}

export async function updateProviderProfile(
  payload: Record<string, unknown>,
): Promise<ProviderProfile> {
  const data = await apiFetch<{ profile: ProviderProfile }>("/operator/profile", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return data.profile;
}

export async function submitProviderProfile(): Promise<ProviderProfile> {
  const data = await apiFetch<{ profile: ProviderProfile }>(
    "/operator/profile/submit",
    { method: "POST" },
  );
  return data.profile;
}

export async function fetchUploadStatus(): Promise<boolean> {
  const data = await apiFetch<{ configured: boolean }>("/uploads/status");
  return data.configured;
}

export async function uploadProfileImage(
  image: string,
  name?: string,
): Promise<ImgBBUploadResult> {
  return apiFetch<ImgBBUploadResult>("/uploads/image", {
    method: "POST",
    body: JSON.stringify({ image, ...(name ? { name } : {}) }),
  });
}
