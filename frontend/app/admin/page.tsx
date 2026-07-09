"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCreateTicketContext } from "@/contexts/tickets/create-ticket-context";
import useFetchTickets from "@/hooks/use-fetch-ticket";
import { useUpdateTicket } from "@/hooks/use-update-ticket";
import { Status, Ticket } from "@/types";
import { isAuthenticated } from "@/utils/auth";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useDebounce } from "use-debounce";

const Admin = () => {
  const router = useRouter();
  const { searchValue, setSearchValue } = useCreateTicketContext();
  const [debouncedSearch] = useDebounce(searchValue, 500);
  const { data: tickets = [] } = useFetchTickets({
    page: 1,
    page_size: 10,
    search: debouncedSearch,
  });
  const { mutate: updateTicket } = useUpdateTicket();
  const [authChecked, setAuthChecked] = useState(false);

  const STATUS_LABELS: Record<Status, string> = {
    open: "Open",
    closed: "Closed",
    resolved: "Resolved",
    in_progress: "In Progress",
  };

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/admin/login");
      return;
    }
    setAuthChecked(true);
  }, [router]);

  if (!authChecked) return null;
  return (
    <section>
      <h1>Admin Dashboard</h1>
      <p>Welcome to the admin dashboard</p>
      <div>
        <div>
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search tickets"
          />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created At</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tickets.map((ticket: Ticket) => (
              <TableRow key={ticket.id}>
                <TableCell>{ticket.name}</TableCell>
                <TableCell>{ticket.email}</TableCell>
                <TableCell>{ticket.subject}</TableCell>
                <TableCell>{ticket.description}</TableCell>
                <TableCell>{ticket.priority}</TableCell>
                <TableCell>
                  <select
                    value={ticket.status}
                    onChange={(e) =>
                      updateTicket({
                        id: ticket.id,
                        status: e.target.value as Status,
                      })
                    }
                  >
                    {Object.entries(STATUS_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </TableCell>
                <TableCell>{ticket.createdAt}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
};

export default Admin;
