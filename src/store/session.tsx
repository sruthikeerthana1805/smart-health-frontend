import * as React from "react";
import type { UserRole } from "@/types";

/**
 * The backend has no authentication layer (no login/JWT/password, no user
 * table). "Roles" here are a frontend-only convention mapped to the API
 * surface each persona actually needs:
 *   NURSE    -> registration, patient status, active visits, bed assign/release
 *   DOCTOR   -> doctor queue pull/skip, diagnosis
 *   PHARMACY -> pharmacy queue pull/skip, dispense, drug stock lookups
 *   ADMIN    -> GraphQL facility dashboard, forecast, inventory batches, summary
 * This selector is intentionally lightweight (no passwords) since the
 * backend cannot verify credentials — swap for real auth if the backend
 * ever adds one.
 */
export interface FacilityOption {
  id: string;
  name: string;
}

interface SessionState {
  facilityId: string | null;
  facilityName: string | null;
  role: UserRole | null;
  setFacility: (facility: FacilityOption) => void;
  setRole: (role: UserRole) => void;
  clearSession: () => void;
}

const SessionContext = React.createContext<SessionState | null>(null);

const FACILITY_ID_KEY = "shc.facilityId";
const FACILITY_NAME_KEY = "shc.facilityName";
const ROLE_KEY = "shc.role";

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [facilityId, setFacilityId] = React.useState<string | null>(() =>
    localStorage.getItem(FACILITY_ID_KEY)
  );
  const [facilityName, setFacilityName] = React.useState<string | null>(() =>
    localStorage.getItem(FACILITY_NAME_KEY)
  );
  const [role, setRoleState] = React.useState<UserRole | null>(
    () => localStorage.getItem(ROLE_KEY) as UserRole | null
  );

  const setFacility = React.useCallback((facility: FacilityOption) => {
    localStorage.setItem(FACILITY_ID_KEY, facility.id);
    localStorage.setItem(FACILITY_NAME_KEY, facility.name);
    setFacilityId(facility.id);
    setFacilityName(facility.name);
  }, []);

  const setRole = React.useCallback((next: UserRole) => {
    localStorage.setItem(ROLE_KEY, next);
    setRoleState(next);
  }, []);

  const clearSession = React.useCallback(() => {
    localStorage.removeItem(FACILITY_ID_KEY);
    localStorage.removeItem(FACILITY_NAME_KEY);
    localStorage.removeItem(ROLE_KEY);
    setFacilityId(null);
    setFacilityName(null);
    setRoleState(null);
  }, []);

  const value = React.useMemo(
    () => ({ facilityId, facilityName, role, setFacility, setRole, clearSession }),
    [facilityId, facilityName, role, setFacility, setRole, clearSession]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionState {
  const ctx = React.useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within a SessionProvider");
  return ctx;
}
