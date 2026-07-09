import { TicketUpdate } from "@/types";
import { $http } from "@/utils/http";
import { ticketKeys } from "@/utils/react-query/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useUpdateTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (ticket: TicketUpdate) => {
      const res = await $http.put(`tickets/${ticket.id}`, ticket);
      return res.data;
    },
    onSuccess: (_, updated) => {
      queryClient.invalidateQueries({ queryKey: ticketKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: ticketKeys.detail(updated.id.toString()),
      });
    },
  });
};
