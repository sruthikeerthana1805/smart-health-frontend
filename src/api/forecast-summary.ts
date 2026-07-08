import { httpClient } from "./httpClient";
import type { DrugForecast, FacilitySummary } from "@/types";

export const forecastApi = {
  /** GET /api/forecast/:facilityId/:drugId */
  getForecast: (facilityId: string, drugId: string) =>
    httpClient
      .get<DrugForecast>(`/forecast/${facilityId}/${drugId}`)
      .then((r) => r.data),
};

export const summaryApi = {
  /** GET /api/summary/:facilityId — nurse-level snapshot (counts only) */
  getFacilitySummary: (facilityId: string) =>
    httpClient
      .get<FacilitySummary>(`/summary/${facilityId}`)
      .then((r) => r.data),
};
