export type Priority = "low" | "medium" | "high";

export type Status = "open" | "closed" | "resolved" | "in_progress";

export interface Ticket {
  id: string;
  name: string;
  email: string;
  subject: string;
  description: string;
  priority: Priority;
  status: Status;
  createdAt: string;
}

export type TicketCreate = Omit<Ticket, "id" | "createdAt" | "status">;

export type TicketEditableFields = Pick<Ticket, "status">;

export type TicketUpdate = Partial<TicketEditableFields> & { id: string };

export interface TicketFetchProps {
  page?: number;
  page_size?: number;
  search?: string;
}

export interface Pagination {
  pageIndex: number;
  pageSize: number;
}
