import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Users,
  BedDouble,
  Stethoscope,
  Boxes,
  AlertTriangle,
  Pill,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/shared/StatCard";
import { useSession } from "@/store/session";
import { useLiveFacilityRefresh } from "@/hooks/useLiveFacilityRefresh";
import { graphqlApi, summaryApi } from "@/api";
import { queryKeys } from "@/lib/queryClient";

export default function OverviewPage() {
  const { facilityId, facilityName, role } = useSession();
  useLiveFacilityRefresh(facilityId);

  const isAdmin = role === "ADMIN";

  const dashboardQuery = useQuery({
    queryKey: queryKeys.facilityDashboard(facilityId ?? ""),
    queryFn: () => graphqlApi.getFacilityDashboard(facilityId as string),
    enabled: isAdmin && !!facilityId,
  });

  const summaryQuery = useQuery({
    queryKey: queryKeys.facilitySummary(facilityId ?? ""),
    queryFn: () => summaryApi.getFacilitySummary(facilityId as string),
    enabled: !isAdmin && !!facilityId,
    refetchInterval: 20_000,
  });

  const isLoading = isAdmin ? dashboardQuery.isLoading : summaryQuery.isLoading;
  const isError = isAdmin ? dashboardQuery.isError : summaryQuery.isError;
  const errorMessage = isAdmin
    ? (dashboardQuery.error as { message?: string } | null)?.message
    : (summaryQuery.error as { message?: string } | null)?.message;

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="h-[92px] animate-pulse bg-surface-sunken" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <Card className="border-amber-700/40 bg-amber-50">
        <CardContent className="flex items-center gap-3 py-6">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="text-sm font-medium text-amber-900">
              Couldn't reach the backend for {facilityName ?? facilityId}
            </p>
            <p className="mt-0.5 text-[13px] text-amber-900/80">
              {errorMessage ?? "Check that the server is running on VITE_API_BASE_URL."}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {isAdmin && dashboardQuery.data && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Doctor Queue"
              value={dashboardQuery.data.queues.doctorQueueLength}
              icon={Stethoscope}
            />
            <StatCard
              label="Pharmacy Queue"
              value={dashboardQuery.data.queues.pharmacyQueueLength}
              icon={Pill}
            />
            <StatCard
              label="Beds Available"
              value={`${dashboardQuery.data.beds.availableBeds} / ${dashboardQuery.data.beds.totalBeds}`}
              icon={BedDouble}
              tone={dashboardQuery.data.beds.availableBeds === 0 ? "critical" : "default"}
            />
            <StatCard
              label="Doctors Present"
              value={`${dashboardQuery.data.doctorsPresent} / ${dashboardQuery.data.doctorsTotal}`}
              icon={Users}
              tone={
                dashboardQuery.data.doctorsPresent < dashboardQuery.data.doctorsTotal
                  ? "warning"
                  : "success"
              }
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Inventory — {dashboardQuery.data.facilityName}</CardTitle>
              <CardDescription>
                Live stock levels and expiry alerts from the facility dashboard query.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-border">
                {dashboardQuery.data.inventory.map((drug) => (
                  <div
                    key={drug.drugId}
                    className="flex items-center justify-between gap-4 py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <Boxes className="h-4 w-4 text-ink-faint" />
                      <div>
                        <p className="text-sm font-medium text-ink">{drug.drugName}</p>
                        <p className="font-mono-data text-[11px] text-ink-faint">
                          {drug.drugId}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-data text-sm text-ink-muted">
                        {drug.currentStock} in stock
                      </span>
                      {drug.isLowStock && <Badge variant="critical">Low stock</Badge>}
                      {drug.expiryAlert && (
                        <Badge variant="warning">
                          Expires in {drug.daysToExpiry}d
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
                {dashboardQuery.data.inventory.length === 0 && (
                  <p className="py-6 text-center text-sm text-ink-faint">
                    No inventory records for this facility yet.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {!isAdmin && summaryQuery.data && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Patients In Process"
            value={summaryQuery.data.patientsInProcess}
            icon={Users}
          />
          <StatCard
            label="Beds Available"
            value={`${summaryQuery.data.bedsAvailable} / ${summaryQuery.data.bedsTotal}`}
            icon={BedDouble}
            tone={summaryQuery.data.bedsAvailable === 0 ? "critical" : "default"}
          />
          <StatCard
            label="Doctors Present"
            value={`${summaryQuery.data.doctorsPresent} / ${summaryQuery.data.doctorsTotal}`}
            icon={Stethoscope}
            tone={
              summaryQuery.data.doctorsPresent < summaryQuery.data.doctorsTotal
                ? "warning"
                : "success"
            }
          />
          <StatCard
            label="Low Stock Alerts"
            value={summaryQuery.data.lowStockAlertCount}
            icon={Boxes}
            tone={summaryQuery.data.lowStockAlertCount > 0 ? "critical" : "success"}
          />
        </div>
      )}
    </motion.div>
  );
}
