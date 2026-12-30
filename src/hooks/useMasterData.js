import { keepPreviousData, useQuery } from "@tanstack/react-query";

export function useMasterList(resourceKey, apiResource, params) {
  return useQuery({
    queryKey: ["masters", resourceKey, params],
    queryFn: ({ signal }) => apiResource.list(params, signal),
    placeholderData: keepPreviousData,
  });
}
