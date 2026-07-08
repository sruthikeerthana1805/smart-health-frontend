import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Stethoscope, SkipForward, Send, Loader2, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useSession } from "@/store/session";
import { queueApi } from "@/api/queue";
import { visitsApi } from "@/api/visits";
import type { DiagnoseRequestBody } from "@/types";
import { queryKeys } from "@/lib/queryClient";
import type { Visit, Patient } from "@/types";

export default function DoctorQueuePage() {
  const { facilityId } = useSession();
  const queryClient = useQueryClient();

  const [current, setCurrent] = React.useState<{ visit: Visit; patient: Patient } | null>(null);
  const [symptoms, setSymptoms] = React.useState("");
  const [prescriptionText, setPrescriptionText] = React.useState("");
  const [referTo, setReferTo] = React.useState("");
  const [doctorId, setDoctorId] = React.useState("");

  const pullMutation = useMutation({
    mutationFn: () => queueApi.nextDoctorPatient(facilityId as string),
    onSuccess: (data) => {
      if (data.visit && data.patient) {
        setCurrent({ visit: data.visit, patient: data.patient });
      } else {
        setCurrent(null);
      }
      setSymptoms("");
      setPrescriptionText("");
      setReferTo("");
    },
  });

  const skipMutation = useMutation({
    mutationFn: () => queueApi.skipDoctorPatient(facilityId as string, current!.visit.id),
    onSuccess: () => setCurrent(null),
  });

  const diagnoseMutation = useMutation({
    mutationFn: (body: DiagnoseRequestBody) => visitsApi.diagnoseById(current!.visit.id, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.activeVisits(facilityId ?? "") });
      setCurrent(null);
    },
  });

  function handleSubmitDiagnosis(e: React.FormEvent) {
    e.preventDefault();
    if (!current || !doctorId.trim()) return;

    const prescription_array = prescriptionText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [drugId, drugName, qty] = line.split(",").map((s) => s.trim());
        return { drugId, drugName: drugName ?? drugId, quantity: Number(qty) || 1 };
      });

    diagnoseMutation.mutate({
      doctor_id: doctorId.trim(),
      symptoms_vector: symptoms.split(",").map((s) => s.trim()).filter(Boolean),
      prescription_array,
      refer_to_facility_id: referTo.trim() || undefined,
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-2xl space-y-6"
    >
      <Card>
        <CardHeader>
          <CardTitle>Doctor queue</CardTitle>
          <CardDescription>
            GET /api/queue/doctor/:facilityId/next — pull-based, one patient at a time.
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
              <Stethoscope className="h-4 w-4" />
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
              Age {current.patient.age} · {current.patient.gender} ·{" "}
              <span className="font-mono-data">{current.visit.id}</span>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmitDiagnosis} className="space-y-3">
              <div>
                <Label>Doctor ID</Label>
                <Input required value={doctorId} onChange={(e) => setDoctorId(e.target.value)} />
              </div>
              <div>
                <Label>Symptoms (comma-separated)</Label>
                <Input
                  placeholder="fever, cough, fatigue"
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                />
              </div>
              <div>
                <Label>Prescription — one per line: drugId, drugName, quantity</Label>
                <Textarea
                  placeholder="DRUG-PARA-500, Paracetamol 500mg, 10"
                  value={prescriptionText}
                  onChange={(e) => setPrescriptionText(e.target.value)}
                />
              </div>
              <div>
                <Label>Refer to facility ID (optional)</Label>
                <Input value={referTo} onChange={(e) => setReferTo(e.target.value)} />
              </div>

              <div className="flex gap-2 pt-1">
                <Button type="submit" className="flex-1" disabled={diagnoseMutation.isPending}>
                  {diagnoseMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Submit diagnosis
                </Button>
                <Button
                  type="button"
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

              {diagnoseMutation.isError && (
                <p className="text-sm text-amber-900">
                  {(diagnoseMutation.error as { message?: string })?.message ?? "Failed to submit"}
                </p>
              )}
            </form>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}
