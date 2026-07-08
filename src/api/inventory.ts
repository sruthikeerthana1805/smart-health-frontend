import { httpClient } from "./httpClient";
import type {
  InventoryListResponse,
  DrugStockResponse,
  BatchListResponse,
  AddBatchResponse,
  DispenseHistoryResponse,
} from "@/types";

export interface AddBatchBody {
  batchNumber: string;
  quantity: number;
  expiryDate: string; // ISO date
}

export const inventoryApi = {
  /** GET /api/inventory/:facilityId */
  listForFacility: (facilityId: string) =>
    httpClient
      .get<InventoryListResponse>(`/inventory/${facilityId}`)
      .then((r) => r.data),

  /** GET /api/inventory/drug/:drugId */
  getDrugStock: (drugId: string) =>
    httpClient.get<DrugStockResponse>(`/inventory/drug/${drugId}`).then((r) => r.data),

  /** GET /api/inventory/drug/:drugId/batches */
  listBatches: (drugId: string) =>
    httpClient
      .get<BatchListResponse>(`/inventory/drug/${drugId}/batches`)
      .then((r) => r.data),

  /** POST /api/inventory/drug/:drugId/batches */
  addBatch: (drugId: string, body: AddBatchBody) =>
    httpClient
      .post<AddBatchResponse>(`/inventory/drug/${drugId}/batches`, body)
      .then((r) => r.data),

  /** GET /api/inventory/history/:aadhaar_number */
  getDispenseHistory: (aadhaarNumber: string) =>
    httpClient
      .get<DispenseHistoryResponse>(`/inventory/history/${aadhaarNumber}`)
      .then((r) => r.data),
};
