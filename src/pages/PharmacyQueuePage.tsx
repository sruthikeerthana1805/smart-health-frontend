import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Pill, SkipForward, PackageCheck, Loader2, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSession } from "@/store/session";
import { queueApi } from "@/api/queue";
import { visitsApi } from "@/api/visits";
import { queryKeys } from "@/lib/queryClient";
import type { Visit, Patient } from "@/types";

export default function PharmacyQueuePage() {
  const { facilityId } = useSession();
  const queryClient = useQueryClient();

  const [current, setCurrent] = React.useState<{ visit: Visit; patient: Patient } | null>(null);

  const pullMutation = useMutation({
    mutationFn: () => queueApi.nextPharmacyPatient(facilityId as string),
    onSuccess: (data) => {
      setCurrent(data.visit && data.patient ? { visit: data.visit, patient: data.patient } : null);
    },
  });

  const skipMutation = useMutation({
    mutationFn: () => queueApi.skipPharmacyPatient(facilityId as string, current!.visit.id),
    onSuccess: () => setCurrent(null),
  });

  const dispenseMutation = useMutation({
    mutationFn: () => visitsApi.dispenseById(current!.visit.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.inventory(facilityId ?? "") });
      setCurrent(null);
    },
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-2xl space-y-6"
    >
      <Card>
        <CardHeader>
          <CardTitle>Pharmacy queue</CardTitle>
          <CardDescription>
            GET /api/queue/pharmacy/:facilityId/next — pull-based, one patient at a time.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={() => pullMutation.mutate()}
            disabled={pullMutation.isPending || !!current}
            className="w-full"
          >
            {pullMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Pill className="h-4 w-4" />
            )}
            Pull next patient
          </Button>
          {pullMutation.isSuccess && !current && (
            <p className="mt-3 text-center text-sm text-ink-faint">Queue is empty right now.</p>
          )}
        </CardContent>
      </Card>

      {current && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <User className="h-4 w-4 text-primary-700" />
                <CardTitle>{current.patient.name}</CardTitle>
              </div>
              <Badge variant="primary">{current.visit.currentStatus}</Badge>
            </div>
            <CardDescription>
              <span className="font-mono-data">{current.visit.id}</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
                Prescription
              </p>
              <div className="space-y-1.5">
                {current.visit.prescriptionArray.length === 0 && (
                  <p className="text-sm text-ink-faint">No items prescribed.</p>
                )}
                {current.visit.prescriptionArray.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-md border border-border bg-surface-sunken px-3 py-2 text-sm"
                  >
                    <span className="text-ink">{item.drugName}</span>
                    <span className="font-mono-data text-ink-muted">x{item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                className="flex-1"
                disabled={dispenseMutation.isPending}
                onClick={() => dispenseMutation.mutate()}
              >
                {dispenseMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <PackageCheck className="h-4 w-4" />
                )}
                Dispense
              </Button>
              <Button
                variant="secondary"
                disabled={skipMutation.isPending}
                onClick={() => skipMutation.mutate()}
              >
                {skipMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <SkipForward className="h-4 w-4" />
                )}
                Skip
              </Button>
            </div>

            {dispenseMutation.isError && (
              <p className="text-sm text-amber-900">
                {(dispenseMutation.error as { message?: string })?.message ?? "Dispense failed"}
              </p>
            )}
            {dispenseMutation.isSuccess && (
              <div className="space-y-1">
                {dispenseMutation.data.updatedDrugs.map((d) => (
                  <p key={d.drugId} className="text-[12.5px] text-ink-muted">
                    <span className="font-mono-data">{d.drugId}</span> now at {d.currentStock}
                  </p>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}
