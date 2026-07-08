import * as React from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Users, LogIn, LogOut, MapPin, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/shared/StatCard";
import { useSession } from "@/store/session";
import { staffApi } from "@/api/beds-staff";
import { graphqlApi } from "@/api/graphql";
import { queryKeys } from "@/lib/queryClient";

export default function StaffPage() {
  const { facilityId } = useSession();
  const [doctorId, setDoctorId] = React.useState("");
  const [lat, setLat] = React.useState("");
  const [lng, setLng] = React.useState("");

  const dashboardQuery = useQuery({
    queryKey: queryKeys.facilityDashboard(facilityId ?? ""),
    queryFn: () => graphqlApi.getFacilityDashboard(facilityId as string),
    enabled: !!facilityId,
  });

  const loginMutation = useMutation({
    mutationFn: () => staffApi.login(doctorId.trim()),
    onSuccess: () => dashboardQuery.refetch(),
  });
  const logoutMutation = useMutation({
    mutationFn: () => staffApi.logout(doctorId.trim()),
    onSuccess: () => dashboardQuery.refetch(),
  });
  const pingMutation = useMutation({
    mutationFn: () => staffApi.geofencePing(doctorId.trim(), Number(lat), Number(lng)),
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {dashboardQuery.data && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Doctors present"
            value={`${dashboardQuery.data.doctorsPresent} / ${dashboardQuery.data.doctorsTotal}`}
            icon={Users}
            tone={
              dashboardQuery.data.doctorsPresent < dashboardQuery.data.doctorsTotal
                ? "warning"
                : "success"
            }
          />
        </div>
      )}

      <Card className="mx-auto max-w-xl">
        <CardHeader>
          <CardTitle>Staff check-in</CardTitle>
          <CardDescription>
            POST /api/staff/:id/login · /logout · /geofence-ping — no roster listing endpoint
            exists on the backend, so this is ID-driven rather than a browsable directory.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label>Doctor ID</Label>
            <Input
              placeholder="e.g. DOC-001"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
            />
          </div>

          <div className="flex gap-2">
            <Button
              className="flex-1"
              disabled={!doctorId.trim() || loginMutation.isPending}
              onClick={() => loginMutation.mutate()}
            >
              {loginMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogIn className="h-4 w-4" />
              )}
              Log in
            </Button>
            <Button
              variant="secondary"
              className="flex-1"
              disabled={!doctorId.trim() || logoutMutation.isPending}
              onClick={() => logoutMutation.mutate()}
            >
              {logoutMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}
              Log out
            </Button>
          </div>

          {(loginMutation.data || logoutMutation.data) && (
            <div className="rounded-md border border-border bg-surface-sunken px-3 py-2 text-sm">
              <p className="text-ink">{(loginMutation.data ?? logoutMutation.data)!.message}</p>
              <Badge
                variant={(loginMutation.data ?? logoutMutation.data)!.staff.isPresent ? "success" : "neutral"}
                className="mt-1.5"
              >
                {(loginMutation.data ?? logoutMutation.data)!.staff.isPresent ? "Present" : "Absent"}
              </Badge>
            </div>
          )}

          <div className="border-t border-border pt-3">
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
              <MapPin className="h-3.5 w-3.5" /> Geofence ping
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Input placeholder="Latitude" value={lat} onChange={(e) => setLat(e.target.value)} />
              <Input placeholder="Longitude" value={lng} onChange={(e) => setLng(e.target.value)} />
            </div>
            <Button
              size="sm"
              className="mt-2"
              variant="secondary"
              disabled={!doctorId.trim() || !lat || !lng || pingMutation.isPending}
              onClick={() => pingMutation.mutate()}
            >
              {pingMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <MapPin className="h-3.5 w-3.5" />
              )}
              Send ping
            </Button>
            {pingMutation.data && (
              <p className="mt-2 text-[13px] text-ink-muted">
                Status: <span className="font-medium text-ink">{pingMutation.data.status}</span>
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
