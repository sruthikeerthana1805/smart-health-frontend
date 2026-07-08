import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Search, UserPlus, Loader2, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { useSession } from "@/store/session";
import { visitsApi, type RegisterVisitBody } from "@/api/visits";
import { queryKeys } from "@/lib/queryClient";

export default function RegistrationPage() {
  const { facilityId } = useSession();
  const queryClient = useQueryClient();

  const [statusAadhaar, setStatusAadhaar] = React.useState("");
  const [checkedAadhaar, setCheckedAadhaar] = React.useState<string | null>(null);

  const [form, setForm] = React.useState<Omit<RegisterVisitBody, "facility_id">>({
    aadhaar_number: "",
    name: "",
    age: 0,
    gender: "M",
    phone: "",
    village: "",
    mandal: "",
  });

  const statusQuery = useQuery({
    queryKey: queryKeys.patientStatus(checkedAadhaar ?? ""),
    queryFn: () => visitsApi.getStatus(checkedAadhaar as string),
    enabled: !!checkedAadhaar,
  });

  const activeVisitsQuery = useQuery({
    queryKey: queryKeys.activeVisits(facilityId ?? ""),
    queryFn: () => visitsApi.listActive(facilityId as string),
    enabled: !!facilityId,
    refetchInterval: 15_000,
  });

  const registerMutation = useMutation({
    mutationFn: (body: RegisterVisitBody) => visitsApi.register(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.activeVisits(facilityId ?? "") });
      setForm({ aadhaar_number: "", name: "", age: 0, gender: "M", phone: "", village: "", mandal: "" });
    },
  });

  function handleCheckStatus() {
    if (!statusAadhaar.trim()) return;
    setCheckedAadhaar(statusAadhaar.trim());
  }

  function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!facilityId) return;
    registerMutation.mutate({ ...form, facility_id: facilityId });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="grid grid-cols-1 gap-6 lg:grid-cols-2"
    >
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Check patient status</CardTitle>
            <CardDescription>GET /api/visits/status/:aadhaar_number</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2">
              <Input
                placeholder="Aadhaar number"
                value={statusAadhaar}
                onChange={(e) => setStatusAadhaar(e.target.value)}
              />
              <Button onClick={handleCheckStatus} variant="secondary">
                <Search className="h-3.5 w-3.5" />
                Check
              </Button>
            </div>
            {statusQuery.isFetching && (
              <p className="text-sm text-ink-faint">Checking…</p>
            )}
            {statusQuery.data && (
              <div className="rounded-md border border-border bg-surface-sunken p-3 text-sm">
                <p className="font-medium text-ink">{statusQuery.data.message}</p>
                {statusQuery.data.patient && (
                  <p className="mt-1 text-ink-muted">
                    {statusQuery.data.patient.name}, age {statusQuery.data.patient.age}
                  </p>
                )}
                {statusQuery.data.visit && (
                  <Badge variant="primary" className="mt-2">
                    {statusQuery.data.visit.currentStatus}
                  </Badge>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Register new visit</CardTitle>
            <CardDescription>POST /api/visits/register</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRegister} className="space-y-3">
              <div>
                <Label>Aadhaar number</Label>
                <Input
                  required
                  value={form.aadhaar_number}
                  onChange={(e) => setForm({ ...form, aadhaar_number: e.target.value })}
                />
              </div>
              <div>
                <Label>Full name</Label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Age</Label>
                  <Input
                    required
                    type="number"
                    min={0}
                    value={form.age || ""}
                    onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label>Gender</Label>
                  <Select
                    value={form.gender}
                    onChange={(e) =>
                      setForm({ ...form, gender: e.target.value as RegisterVisitBody["gender"] })
                    }
                  >
                    <option value="M">Male</option>
                    <option value="F">Female</option>
                    <option value="OTHER">Other</option>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Phone (optional)</Label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Village</Label>
                  <Input
                    value={form.village}
                    onChange={(e) => setForm({ ...form, village: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Mandal</Label>
                  <Input
                    value={form.mandal}
                    onChange={(e) => setForm({ ...form, mandal: e.target.value })}
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
                {registerMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <UserPlus className="h-4 w-4" />
                )}
                Register patient
              </Button>

              {registerMutation.isSuccess && (
                <p className="flex items-center gap-1.5 text-sm text-success-700">
                  <CheckCircle2 className="h-4 w-4" /> {registerMutation.data.message}
                </p>
              )}
              {registerMutation.isError && (
                <p className="text-sm text-amber-900">
                  {(registerMutation.error as { message?: string })?.message ?? "Registration failed"}
                </p>
              )}
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Active visits</CardTitle>
          <CardDescription>GET /api/visits/active/:facilityId — {activeVisitsQuery.data?.count ?? 0} in progress</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Since</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activeVisitsQuery.data?.patients.map((row) => (
                <TableRow key={row.visitId}>
                  <TableCell className="font-medium">{row.patientName}</TableCell>
                  <TableCell>
                    <Badge variant="primary">{row.status}</Badge>
                  </TableCell>
                  <TableCell className="text-ink-faint">
                    {new Date(row.createdAt).toLocaleTimeString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {activeVisitsQuery.data?.patients.length === 0 && (
            <p className="py-8 text-center text-sm text-ink-faint">No active visits right now.</p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
