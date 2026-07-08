import { httpClient } from "./httpClient";
import type { DistrictOverview, FacilityListEntry } from "@/types";

export const districtApi = {
  /** GET /api/district/overview — every facility's summary + district totals */
  getOverview: () =>
    httpClient.get<DistrictOverview>("/district/overview").then((r) => r.data),

  /** GET /api/district/facilities — lightweight facility list */
  listFacilities: () =>
    httpClient.get<FacilityListEntry[]>("/district/facilities").then((r) => r.data),
};