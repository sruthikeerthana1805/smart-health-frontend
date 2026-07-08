import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useFacilityLiveEvents } from "@/lib/socket";
import { queryKeys } from "@/lib/queryClient";

/**
 * Subscribes to the facility's socket room and refetches the REST/GraphQL
 * queries each event type could affect, rather than trusting the socket
 * payload as the source of truth (it's a signal to refetch, not a merge).
 */
export function useLiveFacilityRefresh(facilityId: string | null) {
  const queryClient = useQueryClient();
  const events = useFacilityLiveEvents(facilityId);
  const { lastQueueUpdate, lastInventoryUpdate, lastBedUpdate, lastStaffUpdate, lastStaffAlert } =
    events;

  useEffect(() => {
    if (!facilityId || !lastQueueUpdate) return;
    queryClient.invalidateQueries({ queryKey: queryKeys.facilitySummary(facilityId) });
    queryClient.invalidateQueries({ queryKey: queryKeys.facilityDashboard(facilityId) });
  }, [facilityId, lastQueueUpdate, queryClient]);

  useEffect(() => {
    if (!facilityId || !lastInventoryUpdate) return;
    queryClient.invalidateQueries({ queryKey: queryKeys.inventory(facilityId) });
    queryClient.invalidateQueries({ queryKey: queryKeys.facilityDashboard(facilityId) });
  }, [facilityId, lastInventoryUpdate, queryClient]);

  useEffect(() => {
    if (!facilityId || !lastBedUpdate) return;
    queryClient.invalidateQueries({ queryKey: queryKeys.facilitySummary(facilityId) });
    queryClient.invalidateQueries({ queryKey: queryKeys.facilityDashboard(facilityId) });
  }, [facilityId, lastBedUpdate, queryClient]);

  useEffect(() => {
    if (!facilityId || (!lastStaffUpdate && !lastStaffAlert)) return;
    queryClient.invalidateQueries({ queryKey: queryKeys.facilitySummary(facilityId) });
    queryClient.invalidateQueries({ queryKey: queryKeys.facilityDashboard(facilityId) });
  }, [facilityId, lastStaffUpdate, lastStaffAlert, queryClient]);

  return events;
}
