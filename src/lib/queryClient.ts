import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      refetchOnWindowFocus: true,
      retry: 1,
    },
    mutations: {
      retry: 0,
    },
  },
});

/** Central query key registry — keeps invalidation calls typo-proof. */
export const queryKeys = {
  facilitySummary: (facilityId: string) => ["summary", facilityId] as const,
  districtOverview: () => ["district", "overview"] as const,
  facilityDashboard: (facilityId: string) => ["dashboard", facilityId] as const,
  inventory: (facilityId: string) => ["inventory", facilityId] as const,
  drugForecast: (facilityId: string, drugId: string) =>
    ["forecast", facilityId, drugId] as const,
  activeVisits: (facilityId: string) => ["visits", "active", facilityId] as const,
  patientStatus: (aadhaarNumber: string) => ["visits", "status", aadhaarNumber] as const,
  dispenseHistory: (aadhaarNumber: string) =>
    ["inventory", "history", aadhaarNumber] as const,
  drugBatches: (drugId: string) => ["inventory", "batches", drugId] as const,
};