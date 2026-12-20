export interface SupportTicketPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface SupportTicket {
  id: string;
  code: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "open" | "in-progress" | "resolved" | "closed";
  createdAt: string;
  updatedAt: string;
}

export interface SupportTicketResponse {
  ticket: SupportTicket;
}
