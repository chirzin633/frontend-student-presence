import { useQuery } from "@tanstack/react-query";
import { getDashboardSummary } from "../lib/dashboard";

export function useDashboardSummary() {
  return useQuery({
    queryKey: ["dashboard", "summary"],
    queryFn: ({ signal }) => getDashboardSummary(signal),
    refetchInterval: 60_000,
  });
}
