/**
 * Shapes returned by REST/GraphQL endpoints — mirrors controllers exactly
 * (src/controllers/*.ts, src/graphql/schema.ts). Kept separate from
 * models.ts because controllers reshape/aggregate raw model data rather
 * than returning raw rows.
 *
 * IMPORTANT — verified directly against the backend, two things do NOT
 * exist server-side and are therefore NOT modeled here as if they did:
 *   1. No auth/JWT/user-role system. Role + facility scoping is a
 *      frontend-only convention (see api/httpClient.ts) until the
 *      backend adds real auth — do not present this as backend auth.
 *   2. No "list all beds" or "list all staff" endpoint. Bed/staff detail
 *      only exists as aggregate counts (via GraphQL facilityDashboard) or
 *      single-record lookups (assign/release bed, staff login/logout).
 *      There is no per-bed grid or named staff roster achievable from
 *      this backend as-is.
 */
import type { Visit, Patient, ExpiryBatch } from "./models";

/** Frontend-only convention — not enforced by the backend. */
export type UserRole = "NURSE" | "DOCTOR" | "PHARMACY" | "ADMIN" | "DISTRICT_ADMIN";

/* ----------------------------- GraphQL ---------------------------------- */
/** query facilityDashboard(facilityId) — src/graphql/schema.ts */
export interface GraphQLInventoryItem {
  drugId: string;
  drugName: string;
  currentStock: number;
  minBuffer: number;
  isLowStock: boolean;
  daysToExpiry: number | null;
  expiryAlert: boolean;
}

export interface FacilityDashboard {
  facilityId: string;
  facilityName: string;
  inventory: GraphQLInventoryItem[];
  queues: {
    doctorQueueLength: number;
    pharmacyQueueLength: number;
  };
  beds: {
    totalBeds: number;
    occupiedBeds: number;
    availableBeds: number;
  };
  doctorsPresent: number;
  doctorsTotal: number;
}

/* ------------------------------- REST ------------------------------------ */

/** GET /api/summary/:facilityId — nurse-level snapshot (counts only) */
export interface FacilitySummary {
  facilityId: string;
  patientsInProcess: number;
  bedsAvailable: number;
  bedsTotal: number;
  doctorsPresent: number;
  doctorsTotal: number;
  doctorQueueLength: number;
  pharmacyQueueLength: number;
  lowStockAlertCount: number;
}

/** One entry in GET /api/district/overview's `facilities` array */
export interface DistrictFacilitySummary extends FacilitySummary {
  facilityName: string;
  facilityType: "PHC" | "CHC";
  location: string;
  population: number;
}

/** GET /api/district/overview — every facility's summary + district totals */
export interface DistrictOverview {
  districtName: string;
  totals: {
    facilityCount: number;
    phcCount: number;
    chcCount: number;
    patientsInProcess: number;
    bedsAvailable: number;
    bedsTotal: number;
    doctorsPresent: number;
    doctorsTotal: number;
    doctorQueueLength: number;
    pharmacyQueueLength: number;
    lowStockAlertCount: number;
  };
  facilities: DistrictFacilitySummary[];
}

/** GET /api/district/facilities — lightweight list */
export interface FacilityListEntry {
  id: string;
  name: string;
  type: "PHC" | "CHC";
  location: string;
}

/** GET /api/forecast/:facilityId/:drugId — Gemini-backed (falls back to moving average) */
export interface DrugForecast {
  drugId: string;
  drugName: string;
  currentStock: number;
  avgDailyUsage: number;
  daysOfDataUsed: number;
  aiInsight: string;
}

/** POST /api/visits/register */
export interface RegisterVisitResponse {
  message: string;
  patient: Patient;
  visit: Visit;
}

/** GET /api/visits/status/:aadhaar_number */
export interface PatientStatusResponse {
  known: boolean;
  inProcess: boolean;
  patient?: Patient;
  visit?: Visit;
  message: string;
}

/** GET /api/visits/active/:facilityId — nurse/admin "who's in the building" view */
export interface ActiveVisitRow {
  visitId: string;
  status: Visit["currentStatus"];
  patientName: string;
  createdAt: string;
}
export interface ActiveVisitsResponse {
  facilityId: string;
  count: number;
  patients: ActiveVisitRow[];
}

/** GET /api/queue/doctor|pharmacy/:facilityId/next — pull-based, one at a time */
export interface QueuePullResponse {
  visit: Visit | null;
  patient: Patient | null;
}

/** POST /api/queue/doctor|pharmacy/:facilityId/skip */
export interface QueueSkipResponse {
  discarded: boolean;
  skipCount?: number;
  message: string;
}

/** PUT /api/visits/:id/diagnose or /by-aadhaar/:aadhaar_number/diagnose */
export interface DiagnoseRequestBody {
  doctor_id: string;
  symptoms_vector?: string[];
  prescription_array?: Array<{
    drugId: string;
    drugName: string;
    quantity: number;
    dosageInstructions?: string;
  }>;
  refer_to_facility_id?: string;
  rapid_test_drug_id?: string;
}
export interface DiagnoseResponse {
  message: string;
  visit: Visit;
}

/** POST /api/visits/:id/dispense or /by-aadhaar/:aadhaar_number/dispense */
export interface DispenseResponse {
  message: string;
  visit: Visit;
  updatedDrugs: Array<{ drugId: string; currentStock: number }>;
}

/** GET /api/inventory/:facilityId */
export interface InventoryDrugRow {
  drugId: string;
  drugName: string;
  currentStock: number;
  minBuffer: number;
  unit: string;
  isLowStock: boolean;
  nearestExpiry: string | null;
  daysToExpiry: number | null;
  expiryAlert: boolean;
  batches: ExpiryBatch[];
}
export interface InventoryListResponse {
  facilityId: string;
  drugs: InventoryDrugRow[];
}

/** GET /api/inventory/drug/:drugId */
export interface DrugStockResponse {
  drugId: string;
  drugName: string;
  currentStock: number;
  unit: string;
  isLowStock: boolean;
}

/** GET /api/inventory/drug/:drugId/batches */
export interface BatchListResponse {
  drugId: string;
  batches: ExpiryBatch[];
}

/** POST /api/inventory/drug/:drugId/batches */
export interface AddBatchResponse {
  message: string;
  batch: ExpiryBatch;
}

/** GET /api/inventory/history/:aadhaar_number */
export interface DispenseHistoryRow {
  drugId: string;
  drugName: string;
  quantity: number;
  dispensedAt: string;
}
export interface DispenseHistoryResponse {
  count: number;
  history: DispenseHistoryRow[];
}

/** POST /api/beds/:qrCodeHash/assign | /release, GET /api/beds/by-aadhaar/:aadhaar_number */
export interface BedActionResponse {
  message: string;
  bed: {
    bedId: string;
    facilityId: string;
    isOccupied: boolean;
    qrCodeHash: string;
    occupantAadhaarHash: string | null;
    updatedAt: string;
  };
}

/** POST /api/staff/:id/login | /logout */
export interface StaffActionResponse {
  message: string;
  staff: {
    doctorId: string;
    facilityId: string;
    name: string;
    isPresent: boolean;
    lastGeofencePing: string | null;
    updatedAt: string;
  };
}

/** POST /api/staff/:id/geofence-ping */
export interface GeofencePingResponse {
  status: "inside_geofence" | "outside_geofence" | "marked_absent";
  distance?: number;
  elapsedMs?: number;
  staff?: StaffActionResponse["staff"];
}

/* --------------------------- Socket.io events ---------------------------- */
/** Room: facility:{facilityId}. src/lib/websocket.ts */
export interface QueueUpdateEvent {
  queue: "DOCTOR_QUEUE" | "PHARMACY_QUEUE";
  facilityId: string;
  length: number;
}

export interface InventoryUpdateEvent {
  facilityId: string;
  updatedDrugs: Array<{ drugId: string; currentStock: number }>;
}

export interface BedUpdateEvent {
  bedId: string;
  facilityId: string;
  isOccupied: boolean;
  qrCodeHash: string;
  occupantAadhaarHash: string | null;
}

export interface StaffUpdateEvent {
  doctorId: string;
  facilityId: string;
  isPresent: boolean;
}

export interface StaffAbsentAlertEvent {
  doctorId: string;
  facilityId: string;
  message: string;
}