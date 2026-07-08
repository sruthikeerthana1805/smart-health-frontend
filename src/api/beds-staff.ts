import { httpClient } from "./httpClient";
import type { BedActionResponse, StaffActionResponse, GeofencePingResponse } from "@/types";

export const bedsApi = {
  /** POST /api/beds/:qrCodeHash/assign — body: { aadhaar_number? } */
  assign: (qrCodeHash: string, aadhaarNumber?: string) =>
    httpClient
      .post<BedActionResponse>(`/beds/${qrCodeHash}/assign`, {
        aadhaar_number: aadhaarNumber,
      })
      .then((r) => r.data),

  /** POST /api/beds/:qrCodeHash/release */
  release: (qrCodeHash: string) =>
    httpClient.post<BedActionResponse>(`/beds/${qrCodeHash}/release`).then((r) => r.data),

  /** GET /api/beds/by-aadhaar/:aadhaar_number */
  findByAadhaar: (aadhaarNumber: string) =>
    httpClient
      .get<{ bed: BedActionResponse["bed"] }>(`/beds/by-aadhaar/${aadhaarNumber}`)
      .then((r) => r.data),
};

export const staffApi = {
  /** POST /api/staff/:id/login */
  login: (doctorId: string) =>
    httpClient.post<StaffActionResponse>(`/staff/${doctorId}/login`).then((r) => r.data),

  /** POST /api/staff/:id/logout */
  logout: (doctorId: string) =>
    httpClient.post<StaffActionResponse>(`/staff/${doctorId}/logout`).then((r) => r.data),

  /** POST /api/staff/:id/geofence-ping — body: { lat, lng } */
  geofencePing: (doctorId: string, lat: number, lng: number) =>
    httpClient
      .post<GeofencePingResponse>(`/staff/${doctorId}/geofence-ping`, { lat, lng })
      .then((r) => r.data),
};
