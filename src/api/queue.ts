import { httpClient } from "./httpClient";
import type { QueuePullResponse, QueueSkipResponse } from "@/types";

export const queueApi = {
  /** GET /api/queue/doctor/:facilityId/next */
  nextDoctorPatient: (facilityId: string) =>
    httpClient
      .get<QueuePullResponse>(`/queue/doctor/${facilityId}/next`)
      .then((r) => r.data),

  /** GET /api/queue/pharmacy/:facilityId/next */
  nextPharmacyPatient: (facilityId: string) =>
    httpClient
      .get<QueuePullResponse>(`/queue/pharmacy/${facilityId}/next`)
      .then((r) => r.data),

  /** POST /api/queue/doctor/:facilityId/skip — body: { visitId } */
  skipDoctorPatient: (facilityId: string, visitId: string) =>
    httpClient
      .post<QueueSkipResponse>(`/queue/doctor/${facilityId}/skip`, { visitId })
      .then((r) => r.data),

  /** POST /api/queue/pharmacy/:facilityId/skip — body: { visitId } */
  skipPharmacyPatient: (facilityId: string, visitId: string) =>
    httpClient
      .post<QueueSkipResponse>(`/queue/pharmacy/${facilityId}/skip`, { visitId })
      .then((r) => r.data),
};
