import { TicketFetchProps } from "@/types";
import { $http } from "@/utils/http";
import { ticketKeys } from "@/utils/react-query/query-keys";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

const useFetchTickets = ({
  search,
  page = 1,
  page_size = 10,
}: TicketFetchProps) => {
  return useQuery({
    queryKey: ticketKeys.list({ page, page_size, search }),
    queryFn: async () => {
      const params: Record<string, string | number> = {
        page,
        page_size,
      };

      if (search) params.search = search;

      const response = await $http.get("tickets", { params });
      return response.data;
    },
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });
};

export default useFetchTickets;
