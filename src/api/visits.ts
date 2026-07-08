import { httpClient } from "./httpClient";
import type {
  RegisterVisitResponse,
  PatientStatusResponse,
  ActiveVisitsResponse,
  DiagnoseRequestBody,
  DiagnoseResponse,
  DispenseResponse,
} from "@/types";

export interface RegisterVisitBody {
  aadhaar_number: string;
  facility_id: string;
  name: string;
  age: number;
  gender: "M" | "F" | "OTHER";
  phone?: string;
  village?: string;
  mandal?: string;
}

export const visitsApi = {
  /** POST /api/visits/register */
  register: (body: RegisterVisitBody) =>
    httpClient
      .post<RegisterVisitResponse>("/visits/register", body)
      .then((r) => r.data),

  /** GET /api/visits/status/:aadhaar_number */
  getStatus: (aadhaarNumber: string) =>
    httpClient
      .get<PatientStatusResponse>(`/visits/status/${aadhaarNumber}`)
      .then((r) => r.data),

  /** GET /api/visits/active/:facilityId */
  listActive: (facilityId: string) =>
    httpClient
      .get<ActiveVisitsResponse>(`/visits/active/${facilityId}`)
      .then((r) => r.data),

  /** PUT /api/visits/by-aadhaar/:aadhaar_number/diagnose */
  diagnoseByAadhaar: (aadhaarNumber: string, body: DiagnoseRequestBody) =>
    httpClient
      .put<DiagnoseResponse>(`/visits/by-aadhaar/${aadhaarNumber}/diagnose`, body)
      .then((r) => r.data),

  /** PUT /api/visits/:id/diagnose */
  diagnoseById: (visitId: string, body: DiagnoseRequestBody) =>
    httpClient
      .put<DiagnoseResponse>(`/visits/${visitId}/diagnose`, body)
      .then((r) => r.data),

  /** POST /api/visits/by-aadhaar/:aadhaar_number/dispense */
  dispenseByAadhaar: (aadhaarNumber: string) =>
    httpClient
      .post<DispenseResponse>(`/visits/by-aadhaar/${aadhaarNumber}/dispense`)
      .then((r) => r.data),

  /** POST /api/visits/:id/dispense */
  dispenseById: (visitId: string) =>
    httpClient
      .post<DispenseResponse>(`/visits/${visitId}/dispense`)
      .then((r) => r.data),
};
