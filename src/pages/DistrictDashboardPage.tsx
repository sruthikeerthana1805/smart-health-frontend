import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Building2,
  BedDouble,
  Stethoscope,
  Boxes,
  AlertTriangle,
  Users,
  ChevronRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { StatCard } from "@/components/shared/StatCard";
import { useSession } from "@/store/session";
import { districtApi } from "@/api";
import { queryKeys } from "@/lib/queryClient";

/**
 * District Admin landing page — every PHC/CHC in one view, no facility
 * login required. Backed by GET /api/district/overview, which aggregates
 * the same per-facility numbers /api/summary/:facilityId returns, just for
 * every facility in one round trip.
 */
export default function DistrictDashboardPage() {
  const navigate = useNavigate();
  const { setFacility, setRole } = useSession();

  const overviewQuery = useQuery({
    queryKey: queryKeys.districtOverview(),
    queryFn: () => districtApi.getOverview(),
    refetchInterval: 30_000,
  });

  function drillIntoFacility(facilityId: string, facilityName: string) {
    // Reuses the existing per-facility Admin dashboard — just swap the
    // session's facility context and land on /overview as ADMIN.
    setFacility({ id: facilityId, name: facilityName });
    setRole("ADMIN");
    navigate("/overview");
  }

  if (overviewQuery.isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="h-[92px] animate-pulse bg-surface-sunken" />
        ))}
      </div>
    );
  }

  if (overviewQuery.isError || !overviewQuery.data) {
    const message = (overviewQuery.error as { message?: string } | null)?.message;
    return (
      <Card className="border-amber-700/40 bg-amber-50">
        <CardContent className="flex items-center gap-3 py-6">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="text-sm font-medium text-amber-900">
              Couldn't reach the backend for the district overview
            </p>
            <p className="mt-0.5 text-[13px] text-amber-900/80">
              {message ?? "Check that the server is running and /api/district/overview is deployed."}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const { totals, facilities, districtName } = overviewQuery.data;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Facilities"
          value={`${totals.facilityCount}`}
          hint={`${totals.phcCount} PHC · ${totals.chcCount} CHC`}
          icon={Building2}
        />
        <StatCard
          label="Beds Available"
          value={`${totals.bedsAvailable} / ${totals.bedsTotal}`}
          icon={BedDouble}
          tone={totals.bedsAvailable === 0 ? "critical" : "default"}
        />
        <StatCard
          label="Doctors Present"
          value={`${totals.doctorsPresent} / ${totals.doctorsTotal}`}
          icon={Stethoscope}
          tone={totals.doctorsPresent < totals.doctorsTotal ? "warning" : "success"}
        />
        <StatCard
          label="Low Stock Alerts"
          value={totals.lowStockAlertCount}
          icon={Boxes}
          tone={totals.lowStockAlertCount > 0 ? "critical" : "success"}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{districtName} — Facilities</CardTitle>
          <CardDescription>
            Tap a row to drill into that facility's full Admin dashboard (inventory, forecast, staff).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Facility</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Queue</TableHead>
                <TableHead>Beds</TableHead>
                <TableHead>Doctors</TableHead>
                <TableHead>Low Stock</TableHead>
                <TableHead className="w-8" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {facilities.map((f) => (
                <TableRow
                  key={f.facilityId}
                  className="cursor-pointer"
                  onClick={() => drillIntoFacility(f.facilityId, f.facilityName)}
                >
                  <TableCell>
                    <div>
                      <p className="text-sm font-medium text-ink">{f.facilityName}</p>
                      <p className="text-[11px] text-ink-faint">{f.location}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={f.facilityType === "CHC" ? "primary" : "outline"}>
                      {f.facilityType}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono-data text-sm text-ink-muted">
                      {f.doctorQueueLength + f.pharmacyQueueLength}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono-data text-sm text-ink-muted">
                      {f.bedsAvailable} / {f.bedsTotal}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono-data text-sm text-ink-muted">
                      {f.doctorsPresent} / {f.doctorsTotal}
                    </span>
                  </TableCell>
                  <TableCell>
                    {f.lowStockAlertCount > 0 ? (
                      <Badge variant="critical">{f.lowStockAlertCount}</Badge>
                    ) : (
                      <span className="text-sm text-ink-faint">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <ChevronRight className="h-4 w-4 text-ink-faint" />
                  </TableCell>
                </TableRow>
              ))}
              {facilities.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="py-8 text-center text-sm text-ink-faint">
                    <div className="flex flex-col items-center gap-2">
                      <Users className="h-5 w-5 text-ink-faint" />
                      No facilities found yet.
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </motion.div>
  );
}