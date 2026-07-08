import * as React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Activity, Stethoscope, Pill, ClipboardList, ShieldCheck, Building2, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSession, type FacilityOption } from "@/store/session";
import type { UserRole } from "@/types";

/**
 * Fixed demo facilities from prisma/seed.ts (upserted with explicit string
 * IDs, not UUIDs). There is no GET /api/facilities endpoint on the backend,
 * so this list is a convenience shortcut, not a live lookup — the manual
 * field below covers any facility ID not seeded.
 */
const SEEDED_FACILITIES: FacilityOption[] = [
  { id: "PHC-GOVERNORPET", name: "PHC Governorpet" },
  { id: "CHC-VIJAYAWADA", name: "CHC Vijayawada Central" },
];

/**
 * District Admin isn't scoped to one facility — this is just a stand-in so
 * the shared DashboardLayout (which requires a facilityId in session) does
 * not redirect back to "/". It's never sent to the backend as a real
 * facilityId; /api/district/overview takes no facilityId param at all.
 */
const DISTRICT_CONTEXT: FacilityOption = { id: "DISTRICT-NTR", name: "NTR District" };

const ROLES: Array<{ role: UserRole; label: string; description: string; icon: typeof Stethoscope }> = [
  {
    role: "NURSE",
    label: "Nurse",
    description: "Registration, bed assignment, patient status",
    icon: ClipboardList,
  },
  {
    role: "DOCTOR",
    label: "Doctor",
    description: "Doctor queue, diagnosis, referrals",
    icon: Stethoscope,
  },
  {
    role: "PHARMACY",
    label: "Pharmacy",
    description: "Pharmacy queue, dispensing, stock lookup",
    icon: Pill,
  },
  {
    role: "ADMIN",
    label: "Admin",
    description: "Facility dashboard, forecast, inventory batches",
    icon: ShieldCheck,
  },
];

export default function RoleSelectPage() {
  const navigate = useNavigate();
  const { setFacility, setRole } = useSession();
  const [facilityId, setFacilityId] = React.useState<string>(SEEDED_FACILITIES[0].id);
  const [customFacilityId, setCustomFacilityId] = React.useState("");
  const [selectedRole, setSelectedRole] = React.useState<UserRole | null>(null);

  const resolvedFacilityId = customFacilityId.trim() || facilityId;

  function handleEnterDistrict() {
    setFacility(DISTRICT_CONTEXT);
    setRole("DISTRICT_ADMIN");
    navigate("/district");
  }

  function handleContinue() {
    if (!selectedRole || !resolvedFacilityId) return;
    const known = SEEDED_FACILITIES.find((f) => f.id === resolvedFacilityId);
    setFacility(known ?? { id: resolvedFacilityId, name: resolvedFacilityId });
    setRole(selectedRole);
    navigate("/overview");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-lg"
      >
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-primary-900 text-white">
            <Activity className="h-5 w-5" strokeWidth={2.25} />
          </div>
          <h1 className="font-display text-2xl font-semibold text-ink">
            Smart Health Command Center
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            NTR District &middot; Primary &amp; Community Health Centers
          </p>
        </div>

        <button
          onClick={handleEnterDistrict}
          className="mb-4 flex w-full items-center justify-between gap-3 rounded-md border border-primary-600 bg-primary-50 px-4 py-3.5 text-left transition-colors hover:bg-primary-100"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-900 text-white">
              <Building2 className="h-4 w-4" strokeWidth={2.25} />
            </div>
            <div>
              <p className="text-sm font-semibold text-primary-900">District Administration</p>
              <p className="text-[11.5px] text-primary-700/80">
                Monitor every PHC &amp; CHC across NTR district — no facility login needed
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-primary-700" />
        </button>

        <p className="mb-4 text-center text-[11px] uppercase tracking-wide text-ink-faint">
          or sign into a single facility
        </p>

        <Card className="shadow-[var(--shadow-panel)]">
          <CardHeader>
            <CardTitle>Facility</CardTitle>
            <CardDescription>Select a seeded facility, or enter one manually.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2">
              {SEEDED_FACILITIES.map((f) => (
                <button
                  key={f.id}
                  onClick={() => {
                    setFacilityId(f.id);
                    setCustomFacilityId("");
                  }}
                  className={`flex-1 rounded-md border px-3 py-2 text-left text-sm transition-colors ${
                    facilityId === f.id && !customFacilityId
                      ? "border-primary-600 bg-primary-50 text-primary-900"
                      : "border-border text-ink-muted hover:bg-surface-sunken"
                  }`}
                >
                  <p className="font-medium">{f.name}</p>
                  <p className="font-mono-data text-[11px] text-ink-faint">{f.id}</p>
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Or enter a facility ID manually…"
              value={customFacilityId}
              onChange={(e) => setCustomFacilityId(e.target.value)}
              className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
            />
          </CardContent>
        </Card>

        <Card className="mt-4 shadow-[var(--shadow-panel)]">
          <CardHeader>
            <CardTitle>Role</CardTitle>
            <CardDescription>
              The backend has no login system — this maps you to the right screens.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2">
            {ROLES.map(({ role, label, description, icon: Icon }) => (
              <button
                key={role}
                onClick={() => setSelectedRole(role)}
                className={`flex flex-col items-start gap-1.5 rounded-md border px-3 py-3 text-left transition-colors ${
                  selectedRole === role
                    ? "border-primary-600 bg-primary-50"
                    : "border-border hover:bg-surface-sunken"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    selectedRole === role ? "text-primary-700" : "text-ink-faint"
                  }`}
                />
                <span className="text-sm font-medium text-ink">{label}</span>
                <span className="text-[11px] leading-snug text-ink-faint">{description}</span>
              </button>
            ))}
          </CardContent>
        </Card>

        <Button
          className="mt-5 w-full"
          size="lg"
          disabled={!selectedRole || !resolvedFacilityId}
          onClick={handleContinue}
        >
          Enter dashboard
        </Button>

        <p className="mt-4 text-center text-[11px] text-ink-faint">
          <Badge variant="outline" className="mr-1.5">dev</Badge>
          Facility + role are stored locally, not authenticated by the backend.
        </p>
      </motion.div>
    </div>
  );
}