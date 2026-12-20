import type {
  SupportTicket,
  SupportTicketPayload,
  SupportTicketResponse,
} from "@/types/support";
import { ApiClientError } from "./api";
import { publicFetch } from "./public-api";

export async function submitSupportTicket(
  payload: SupportTicketPayload,
  options: { signal?: AbortSignal } = {},
): Promise<SupportTicket> {
  try {
    const data = await publicFetch<SupportTicketResponse>("/support/tickets", {
      method: "POST",
      body: payload,
      signal: options.signal,
    });
    return data.ticket;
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
