import { TicketCreate } from "@/types";
import { $http } from "@/utils/http";
import { ticketKeys } from "@/utils/react-query/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useCreateTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (ticket: Partial<TicketCreate>) => {
      const res = await $http.post("/tickets", ticket);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ticketKeys.lists() });
    },
  });
};
