import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiClient } from "./client";
import type { StatsOverview } from "@/types/stats";

export async function fetchStats(month?: string): Promise<StatsOverview> {
  const { data } = await apiClient.get<StatsOverview>("/stats/overview", { params: month ? { month } : {} });
  return data;
}

/** Sales and spending for a month (yyyy-MM; omitted = this month) against the month before. */
export function useStats(month?: string) {
  return useQuery({
    queryKey: ["stats", month ?? "current"],
    queryFn: () => fetchStats(month),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}
