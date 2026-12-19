import { ApiClientError, apiFetch } from "./api";
import type {
  AiHealthAssistantRequest,
  AiHealthAssistantResponse,
} from "@/types/ai";

export async function sendHealthAssistantMessage(
  payload: AiHealthAssistantRequest,
  options: { signal?: AbortSignal } = {},
): Promise<AiHealthAssistantResponse> {
  try {
    return await apiFetch<AiHealthAssistantResponse>("/ai/health-assistant", {
      method: "POST",
      body: JSON.stringify(payload),
      signal: options.signal,
    });
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }
    throw new ApiClientError(
      0,
      "Unable to reach the CareSync server. Please try again.",
    );
  }
}
