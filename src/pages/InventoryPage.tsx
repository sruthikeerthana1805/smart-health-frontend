import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Boxes, Layers, PlusCircle, History, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useSession } from "@/store/session";
import { inventoryApi, type AddBatchBody } from "@/api/inventory";
import { queryKeys } from "@/lib/queryClient";

export default function InventoryPage() {
  const { facilityId } = useSession();
  const [expandedDrugId, setExpandedDrugId] = React.useState<string | null>(null);
  const [historyAadhaar, setHistoryAadhaar] = React.useState("");
  const [lookupAadhaar, setLookupAadhaar] = React.useState<string | null>(null);

  const inventoryQuery = useQuery({
    queryKey: queryKeys.inventory(facilityId ?? ""),
    queryFn: () => inventoryApi.listForFacility(facilityId as string),
    enabled: !!facilityId,
  });

  const historyQuery = useQuery({
    queryKey: queryKeys.dispenseHistory(lookupAadhaar ?? ""),
    queryFn: () => inventoryApi.getDispenseHistory(lookupAadhaar as string),
    enabled: !!lookupAadhaar,
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <Card>
        <CardHeader>
          <CardTitle>Facility inventory</CardTitle>
          <CardDescription>
            GET /api/inventory/:facilityId — {inventoryQuery.data?.drugs.length ?? 0} drugs tracked
          </CardDescription>
        </CardHeader>
        <CardContent>
          {inventoryQuery.isLoading && (
            <p className="py-6 text-center text-sm text-ink-faint">Loading inventory…</p>
          )}
          <div className="divide-y divide-border">
            {inventoryQuery.data?.drugs.map((drug) => (
              <div key={drug.drugId}>
                <button
                  onClick={() =>
                    setExpandedDrugId(expandedDrugId === drug.drugId ? null : drug.drugId)
                  }
                  className="flex w-full items-center justify-between gap-4 py-3 text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <Boxes className="h-4 w-4 text-ink-faint" />
                    <div>
                      <p className="text-sm font-medium text-ink">{drug.drugName}</p>
                      <p className="font-mono-data text-[11px] text-ink-faint">{drug.drugId}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-data text-sm text-ink-muted">
                      {drug.currentStock} {drug.unit}
                    </span>
                    {drug.isLowStock && <Badge variant="critical">Low stock</Badge>}
                    {drug.expiryAlert && (
                      <Badge variant="warning">Expires in {drug.daysToExpiry}d</Badge>
                    )}
                    {expandedDrugId === drug.drugId ? (
                      <ChevronUp className="h-4 w-4 text-ink-faint" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-ink-faint" />
                    )}
                  </div>
                </button>
                {expandedDrugId === drug.drugId && (
                  <BatchPanel drugId={drug.drugId} initialBatches={drug.batches} />
                )}
              </div>
            ))}
            {inventoryQuery.data?.drugs.length === 0 && (
              <p className="py-8 text-center text-sm text-ink-faint">
                No inventory records for this facility.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Dispense history lookup</CardTitle>
          <CardDescription>GET /api/inventory/history/:aadhaar_number</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <Input
              placeholder="Aadhaar number"
              value={historyAadhaar}
              onChange={(e) => setHistoryAadhaar(e.target.value)}
            />
            <Button
              variant="secondary"
              onClick={() => setLookupAadhaar(historyAadhaar.trim())}
              disabled={!historyAadhaar.trim()}
            >
              <History className="h-3.5 w-3.5" />
              Look up
            </Button>
          </div>
          {historyQuery.isFetching && <p className="text-sm text-ink-faint">Loading…</p>}
          {historyQuery.data && (
            <div className="space-y-1.5">
              {historyQuery.data.history.map((row, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-md border border-border bg-surface-sunken px-3 py-2 text-sm"
                >
                  <span className="text-ink">{row.drugName}</span>
                  <span className="font-mono-data text-ink-muted">
                    x{row.quantity} · {new Date(row.dispensedAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
              {historyQuery.data.count === 0 && (
                <p className="text-sm text-ink-faint">No dispense history found.</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

function BatchPanel({
  drugId,
  initialBatches,
}: {
  drugId: string;
  initialBatches: { id: string; batchNumber: string; quantity: number; expiryDate: string }[];
}) {
  const queryClient = useQueryClient();
  const [form, setForm] = React.useState<AddBatchBody>({
    batchNumber: "",
    quantity: 0,
    expiryDate: "",
  });

  const batchesQuery = useQuery({
    queryKey: queryKeys.drugBatches(drugId),
    queryFn: () => inventoryApi.listBatches(drugId),
    initialData: { drugId, batches: initialBatches },
  });

  const addBatchMutation = useMutation({
    mutationFn: () => inventoryApi.addBatch(drugId, form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.drugBatches(drugId) });
      setForm({ batchNumber: "", quantity: 0, expiryDate: "" });
    },
  });

  return (
    <div className="mb-3 rounded-md border border-border bg-surface-sunken p-3">
      <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
        <Layers className="h-3.5 w-3.5" /> Batches
      </p>
      <div className="mb-3 space-y-1.5">
        {batchesQuery.data?.batches.map((b) => (
          <div key={b.id} className="flex items-center justify-between text-[13px]">
            <span className="font-mono-data text-ink">{b.batchNumber}</span>
            <span className="text-ink-muted">
              {b.quantity} units · exp {new Date(b.expiryDate).toLocaleDateString()}
            </span>
          </div>
        ))}
        {batchesQuery.data?.batches.length === 0 && (
          <p className="text-[13px] text-ink-faint">No batches recorded.</p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div>
          <Label>Batch #</Label>
          <Input
            value={form.batchNumber}
            onChange={(e) => setForm({ ...form, batchNumber: e.target.value })}
          />
        </div>
        <div>
          <Label>Quantity</Label>
          <Input
            type="number"
            value={form.quantity || ""}
            onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
          />
        </div>
        <div>
          <Label>Expiry date</Label>
          <Input
            type="date"
            value={form.expiryDate}
            onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
          />
        </div>
      </div>
      <Button
        size="sm"
        className="mt-2"
        disabled={!form.batchNumber || !form.expiryDate || addBatchMutation.isPending}
        onClick={() => addBatchMutation.mutate()}
      >
        {addBatchMutation.isPending ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <PlusCircle className="h-3.5 w-3.5" />
        )}
        Add batch
      </Button>
    </div>
  );
}
