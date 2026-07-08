import * as React from "react";
import { useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { BedDouble, DoorOpen, DoorClosed, Search, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { bedsApi } from "@/api/beds-staff";

export default function BedsPage() {
  const [qrCodeHash, setQrCodeHash] = React.useState("");
  const [aadhaarNumber, setAadhaarNumber] = React.useState("");
  const [lookupAadhaar, setLookupAadhaar] = React.useState("");

  const assignMutation = useMutation({
    mutationFn: () => bedsApi.assign(qrCodeHash.trim(), aadhaarNumber.trim() || undefined),
  });
  const releaseMutation = useMutation({
    mutationFn: () => bedsApi.release(qrCodeHash.trim()),
  });
  const lookupMutation = useMutation({
    mutationFn: () => bedsApi.findByAadhaar(lookupAadhaar.trim()),
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="grid grid-cols-1 gap-6 lg:grid-cols-2"
    >
      <Card>
        <CardHeader>
          <CardTitle>Assign / release a bed</CardTitle>
          <CardDescription>
            POST /api/beds/:qrCodeHash/assign · /release — scan the bed's QR code to get its hash.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label>Bed QR code hash</Label>
            <Input
              placeholder="e.g. bed-qr-hash-001"
              value={qrCodeHash}
              onChange={(e) => setQrCodeHash(e.target.value)}
            />
          </div>
          <div>
            <Label>Patient Aadhaar number (for assign)</Label>
            <Input
              placeholder="Optional for release"
              value={aadhaarNumber}
              onChange={(e) => setAadhaarNumber(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button
              className="flex-1"
              disabled={!qrCodeHash || assignMutation.isPending}
              onClick={() => assignMutation.mutate()}
            >
              {assignMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <DoorClosed className="h-4 w-4" />
              )}
              Assign
            </Button>
            <Button
              variant="secondary"
              className="flex-1"
              disabled={!qrCodeHash || releaseMutation.isPending}
              onClick={() => releaseMutation.mutate()}
            >
              {releaseMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <DoorOpen className="h-4 w-4" />
              )}
              Release
            </Button>
          </div>

          {(assignMutation.data || releaseMutation.data) && (
            <BedResult bed={(assignMutation.data ?? releaseMutation.data)!.bed} />
          )}
          {(assignMutation.isError || releaseMutation.isError) && (
            <p className="text-sm text-amber-900">
              {((assignMutation.error ?? releaseMutation.error) as { message?: string })
                ?.message ?? "Action failed"}
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Find a patient's bed</CardTitle>
          <CardDescription>GET /api/beds/by-aadhaar/:aadhaar_number</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <Input
              placeholder="Aadhaar number"
              value={lookupAadhaar}
              onChange={(e) => setLookupAadhaar(e.target.value)}
            />
            <Button
              variant="secondary"
              disabled={!lookupAadhaar || lookupMutation.isPending}
              onClick={() => lookupMutation.mutate()}
            >
              <Search className="h-3.5 w-3.5" />
              Find
            </Button>
          </div>
          {lookupMutation.data && <BedResult bed={lookupMutation.data.bed} />}
          {lookupMutation.isError && (
            <p className="text-sm text-amber-900">
              {(lookupMutation.error as { message?: string })?.message ?? "No bed found"}
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

function BedResult({ bed }: { bed: { bedId: string; isOccupied: boolean; occupantAadhaarHash: string | null } }) {
  return (
    <div className="flex items-center justify-between rounded-md border border-border bg-surface-sunken px-3 py-2.5">
      <div className="flex items-center gap-2.5">
        <BedDouble className="h-4 w-4 text-ink-faint" />
        <span className="font-mono-data text-sm text-ink">{bed.bedId}</span>
      </div>
      <Badge variant={bed.isOccupied ? "warning" : "success"}>
        {bed.isOccupied ? "Occupied" : "Available"}
      </Badge>
    </div>
  );
}
