import { io, type Socket } from "socket.io-client";
import { useEffect, useRef, useState } from "react";
import type {
  QueueUpdateEvent,
  InventoryUpdateEvent,
  BedUpdateEvent,
  StaffUpdateEvent,
  StaffAbsentAlertEvent,
} from "@/types";

const WS_URL = import.meta.env.VITE_WS_URL ?? "http://localhost:4000";

let socketSingleton: Socket | null = null;

/** Lazily creates a single shared socket connection for the app's lifetime. */
export function getSocket(): Socket {
  if (!socketSingleton) {
    socketSingleton = io(WS_URL, {
      transports: ["websocket"],
      autoConnect: true,
    });
  }
  return socketSingleton;
}

interface FacilityLiveEvents {
  connected: boolean;
  lastQueueUpdate: QueueUpdateEvent | null;
  lastInventoryUpdate: InventoryUpdateEvent | null;
  lastBedUpdate: BedUpdateEvent | null;
  lastStaffUpdate: StaffUpdateEvent | null;
  lastStaffAlert: StaffAbsentAlertEvent | null;
}

/**
 * Joins the `facility:{facilityId}` room (src/lib/websocket.ts) and surfaces
 * the most recent event of each type. Pair with TanStack Query's
 * invalidateQueries in an effect to refetch REST data on change, rather than
 * trusting the socket payload as the sole source of truth.
 */
export function useFacilityLiveEvents(facilityId: string | null): FacilityLiveEvents {
  const [connected, setConnected] = useState(false);
  const [lastQueueUpdate, setLastQueueUpdate] = useState<QueueUpdateEvent | null>(null);
  const [lastInventoryUpdate, setLastInventoryUpdate] =
    useState<InventoryUpdateEvent | null>(null);
  const [lastBedUpdate, setLastBedUpdate] = useState<BedUpdateEvent | null>(null);
  const [lastStaffUpdate, setLastStaffUpdate] = useState<StaffUpdateEvent | null>(null);
  const [lastStaffAlert, setLastStaffAlert] = useState<StaffAbsentAlertEvent | null>(null);
  const joinedRoomRef = useRef<string | null>(null);

  useEffect(() => {
    if (!facilityId) return;
    const socket = getSocket();

    const onConnect = () => {
      setConnected(true);
      socket.emit("join_facility", facilityId);
      joinedRoomRef.current = facilityId;
    };
    const onDisconnect = () => setConnected(false);
    const onQueueUpdate = (payload: QueueUpdateEvent) => setLastQueueUpdate(payload);
    const onInventoryUpdate = (payload: InventoryUpdateEvent) =>
      setLastInventoryUpdate(payload);
    const onBedUpdate = (payload: BedUpdateEvent) => setLastBedUpdate(payload);
    const onStaffUpdate = (payload: StaffUpdateEvent) => setLastStaffUpdate(payload);
    const onStaffAlert = (payload: StaffAbsentAlertEvent) => setLastStaffAlert(payload);

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("queue_update", onQueueUpdate);
    socket.on("inventory_update", onInventoryUpdate);
    socket.on("bed_update", onBedUpdate);
    socket.on("staff_update", onStaffUpdate);
    socket.on("staff_absent_alert", onStaffAlert);

    if (socket.connected) onConnect();

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("queue_update", onQueueUpdate);
      socket.off("inventory_update", onInventoryUpdate);
      socket.off("bed_update", onBedUpdate);
      socket.off("staff_update", onStaffUpdate);
      socket.off("staff_absent_alert", onStaffAlert);
    };
  }, [facilityId]);

  return {
    connected,
    lastQueueUpdate,
    lastInventoryUpdate,
    lastBedUpdate,
    lastStaffUpdate,
    lastStaffAlert,
  };
}
