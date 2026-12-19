import type { PublicProvider } from "./catalog";

export type AiChatRole = "user" | "assistant";

export interface AiChatHistoryMessage {
  role: AiChatRole;
  content: string;
}

export interface AiHealthAssistantRequest {
  message: string;
  history?: AiChatHistoryMessage[];
}

export interface AiDepartmentRecommendation {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  doctorCount: number;
  clinicCount: number;
}

export interface AiHealthAssistantResponse {
  reply: string;
  isEmergency: boolean;
  recommendations: {
    departments: AiDepartmentRecommendation[];
    doctors: PublicProvider[];
  };
  disclaimer: string;
}
