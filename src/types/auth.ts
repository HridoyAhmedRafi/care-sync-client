export type Role = "admin" | "operator" | "user";
export type AccountType = "patient" | "doctor";
export type ApprovalStatus = "pending" | "approved" | "rejected";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  image: string | null;
  bio: string | null;
  phone: string | null;
  role: Role;
  accountType: AccountType;
  approvalStatus: ApprovalStatus;
  emailVerified: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthProviders {
  emailPassword: boolean;
  google: boolean;
}
