import { api } from "./api";

export async function getDashboardSummary(signal) {
  const { data } = await api.get("/dashboard/summary", { signal });
  return data.data;
}
