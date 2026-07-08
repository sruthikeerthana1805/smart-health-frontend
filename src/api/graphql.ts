import axios from "axios";
import type { FacilityDashboard } from "@/types";

const GRAPHQL_URL =
  import.meta.env.VITE_GRAPHQL_URL ?? "http://localhost:4000/api/graphql";

const FACILITY_DASHBOARD_QUERY = /* GraphQL */ `
  query FacilityDashboard($facilityId: String!) {
    facilityDashboard(facilityId: $facilityId) {
      facilityId
      facilityName
      inventory {
        drugId
        drugName
        currentStock
        minBuffer
        isLowStock
        daysToExpiry
        expiryAlert
      }
      queues {
        doctorQueueLength
        pharmacyQueueLength
      }
      beds {
        totalBeds
        occupiedBeds
        availableBeds
      }
      doctorsPresent
      doctorsTotal
    }
  }
`;

interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

export const graphqlApi = {
  /** query facilityDashboard(facilityId) — admin/aggregate view (src/graphql/schema.ts) */
  getFacilityDashboard: async (facilityId: string): Promise<FacilityDashboard | null> => {
    const res = await axios.post<
      GraphQLResponse<{ facilityDashboard: FacilityDashboard | null }>
    >(GRAPHQL_URL, {
      query: FACILITY_DASHBOARD_QUERY,
      variables: { facilityId },
    });

    if (res.data.errors?.length) {
      throw new Error(res.data.errors.map((e) => e.message).join("; "));
    }
    return res.data.data?.facilityDashboard ?? null;
  },
};
