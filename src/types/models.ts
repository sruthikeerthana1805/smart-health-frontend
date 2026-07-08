/**
 * Types mirroring the backend's Prisma schema (PostgreSQL — district &
 * inventory ledger) and Mongoose models (MongoDB — patients & visits).
 * Kept in lockstep with prisma/schema.prisma and src/models/*.ts.
 * This is a read-only mirror for the frontend — the backend is not modified.
 */

export type FacilityType = "PHC" | "CHC";

export interface Facility {
  id: string;
  name: string;
  type: FacilityType;
  location: string;
  population: number;
  latitude: number;
  longitude: number;
  geofenceRadiusMeters: number;
  createdAt: string;
  updatedAt: string;
}

export interface ExpiryBatch {
  id: string;
  drugId: string;
  batchNumber: string;
  quantity: number;
  expiryDate: string;
}

export interface InventoryDrug {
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

export interface Bed {
  bedId: string;
  facilityId: string;
  isOccupied: boolean;
  qrCodeHash: string;
  occupantAadhaarHash: string | null;
  updatedAt: string;
}

export interface Staff {
  doctorId: string;
  facilityId: string;
  name: string;
  isPresent: boolean;
  lastGeofencePing: string | null;
  lastLat: number | null;
  lastLng: number | null;
  updatedAt: string;
}

export interface DispenseLog {
  id: string;
  drugId: string;
  facilityId: string;
  quantity: number;
  aadhaarHash: string | null;
  visitId: string | null;
  dispensedAt: string;
}

/** Mongo — mirrors src/models/Visit.ts */
export type VisitStatus =
  | "REGISTRATION"
  | "DOCTOR_QUEUE"
  | "DIAGNOSTICS"
  | "PHARMACY_QUEUE"
  | "REFERRED"
  | "COMPLETED"
  | "DISCARDED";

export interface PrescriptionItem {
  drugId: string;
  drugName: string;
  quantity: number;
  dosageInstructions?: string;
}

export interface Visit {
  id: string;
  aadhaarHash: string;
  facilityId: string;
  currentStatus: VisitStatus;
  symptomsVector: string[];
  prescriptionArray: PrescriptionItem[];
  doctorId?: string;
  doctorSkipCount: number;
  pharmacySkipCount: number;
  referredToFacilityId?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

/** Mongo — mirrors src/models/Patient.ts */
export interface Patient {
  id: string;
  aadhaarHash: string;
  name: string;
  age: number;
  gender: "M" | "F" | "OTHER";
  phone?: string;
  demographics: {
    village?: string;
    mandal?: string;
    district: string;
    state: string;
  };
  historicalAllergies: string[];
  createdAt: string;
  updatedAt: string;
}
