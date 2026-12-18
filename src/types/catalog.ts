export type ProviderType = "doctor" | "clinic";
export type VerificationStatus = "pending" | "approved" | "rejected" | "suspended";
export type ConsultationMode = "in-person" | "online";
export type ProviderSort =
  | "relevance"
  | "fee_asc"
  | "fee_desc"
  | "experience"
  | "newest";

export interface PaginationMeta {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface DepartmentSummary {
  id: string;
  name: string;
  slug: string;
  icon: string;
}

export interface Department extends DepartmentSummary {
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  doctorCount?: number;
  clinicCount?: number;
}

export interface ClinicSummary {
  id: string;
  name: string;
  slug: string;
  image: string | null;
}

export interface PublicProvider {
  id: string;
  providerType: ProviderType;
  name: string;
  slug: string;
  image: string | null;
  bio: string;
  departments: DepartmentSummary[];
  qualifications: string[];
  experienceYears: number;
  consultationFee: number;
  location: string;
  address: string | null;
  consultationModes: ConsultationMode[];
  clinic: ClinicSummary | null;
  doctorCount?: number;
  ratingAverage: number;
  ratingCount: number;
  verified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProviderStatusEvent {
  status: VerificationStatus;
  changedAt: string;
  note: string | null;
}

export interface ProviderProfile extends PublicProvider {
  licenseNumber: string;
  documentUrls: string[];
  verificationStatus: VerificationStatus;
  rejectionReason: string | null;
  isActive: boolean;
  verifiedAt: string | null;
  suspendedAt: string | null;
  statusHistory: ProviderStatusEvent[];
}

export interface ProviderOwner {
  id: string;
  name: string;
  email: string;
  image: string | null;
  approvalStatus: string;
}

export interface AdminProvider extends ProviderProfile {
  owner: ProviderOwner | null;
}

export interface ProviderPayload {
  providerType?: ProviderType;
  name: string;
  image?: string;
  bio: string;
  departmentIds: string[];
  qualifications: string[];
  licenseNumber: string;
  experienceYears: number;
  consultationFee: number;
  location: string;
  address?: string;
  consultationModes: ConsultationMode[];
  clinicId?: string;
  documentUrls?: string[];
}

export interface ProviderListQuery {
  q?: string;
  department?: string;
  location?: string;
  minFee?: string;
  maxFee?: string;
  sort?: ProviderSort;
  page?: number;
  pageSize?: number;
}

export interface ImgBBUploadResult {
  url: string;
  displayUrl: string;
  thumbUrl: string;
  deleteUrl: string | null;
}
