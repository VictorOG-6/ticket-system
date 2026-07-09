import { CreateTicketProvider } from "@/contexts/tickets/create-ticket-context";
import ReactQueryProvider from "@/utils/react-query/react-query-provider";
import React, { ReactNode } from "react";

const Providers = ({ children }: { children: ReactNode }) => {
  return (
    <ReactQueryProvider>
      <CreateTicketProvider>{children}</CreateTicketProvider>
    </ReactQueryProvider>
  );
};

export default Providers;
