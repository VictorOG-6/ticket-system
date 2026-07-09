import { $http } from "@/utils/http";
import { ticketKeys } from "@/utils/react-query/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useDeleteTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await $http.delete(`/tickets/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ticketKeys.lists() });
    },
  });
};
