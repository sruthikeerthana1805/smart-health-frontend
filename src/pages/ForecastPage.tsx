import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { TrendingUp, Sparkles, Search } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useSession } from "@/store/session";
import { forecastApi } from "@/api/forecast-summary";
import { queryKeys } from "@/lib/queryClient";

export default function ForecastPage() {
  const { facilityId } = useSession();
  const [drugIdInput, setDrugIdInput] = React.useState("");
  const [activeDrugId, setActiveDrugId] = React.useState<string | null>(null);

  const forecastQuery = useQuery({
    queryKey: queryKeys.drugForecast(facilityId ?? "", activeDrugId ?? ""),
    queryFn: () => forecastApi.getForecast(facilityId as string, activeDrugId as string),
    enabled: !!facilityId && !!activeDrugId,
  });

  const chartData = forecastQuery.data
    ? [
        { label: "Current stock", value: forecastQuery.data.currentStock },
        {
          label: "Projected 7-day use",
          value: Math.round(forecastQuery.data.avgDailyUsage * 7),
        },
        {
          label: "Projected 30-day use",
          value: Math.round(forecastQuery.data.avgDailyUsage * 30),
        },
      ]
    : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-3xl space-y-6"
    >
      <Card>
        <CardHeader>
          <CardTitle>Demand forecast</CardTitle>
          <CardDescription>
            GET /api/forecast/:facilityId/:drugId — Gemini-backed insight with a moving-average
            fallback.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <div className="flex-1">
              <Label>Drug ID</Label>
              <Input
                placeholder="e.g. DRUG-PARA-500"
                value={drugIdInput}
                onChange={(e) => setDrugIdInput(e.target.value)}
              />
            </div>
            <Button
              className="self-end"
              onClick={() => setActiveDrugId(drugIdInput.trim())}
              disabled={!drugIdInput.trim()}
            >
              <Search className="h-3.5 w-3.5" />
              Forecast
            </Button>
          </div>
        </CardContent>
      </Card>

      {forecastQuery.isFetching && (
        <Card className="h-48 animate-pulse bg-surface-sunken" />
      )}

      {forecastQuery.isError && (
        <Card className="border-amber-700/40 bg-amber-50">
          <CardContent className="py-5 text-sm text-amber-900">
            {(forecastQuery.error as { message?: string })?.message ?? "Couldn't load forecast."}
          </CardContent>
        </Card>
      )}

      {forecastQuery.data && (
        <>
          <div className="grid grid-cols-3 gap-4">
            <Card className="px-4 py-3">
              <p className="text-[11px] uppercase tracking-wide text-ink-faint">Current stock</p>
              <p className="font-display text-xl font-semibold text-ink">
                {forecastQuery.data.currentStock}
              </p>
            </Card>
            <Card className="px-4 py-3">
              <p className="text-[11px] uppercase tracking-wide text-ink-faint">Avg daily usage</p>
              <p className="font-display text-xl font-semibold text-ink">
                {forecastQuery.data.avgDailyUsage.toFixed(1)}
              </p>
            </Card>
            <Card className="px-4 py-3">
              <p className="text-[11px] uppercase tracking-wide text-ink-faint">Based on</p>
              <p className="font-display text-xl font-semibold text-ink">
                {forecastQuery.data.daysOfDataUsed}d
              </p>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{forecastQuery.data.drugName}</CardTitle>
              <CardDescription className="flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5" /> Stock vs. projected consumption
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: "var(--color-ink-faint)" }}
                    />
                    <YAxis tick={{ fontSize: 11, fill: "var(--color-ink-faint)" }} />
                    <RechartsTooltip
                      contentStyle={{
                        background: "var(--color-primary-950)",
                        border: "none",
                        borderRadius: 6,
                        color: "white",
                        fontSize: 12,
                      }}
                    />
                    <Bar dataKey="value" fill="var(--color-viz-teal)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary-100 bg-primary-50">
            <CardContent className="flex gap-3 py-4">
              <Sparkles className="h-4 w-4 shrink-0 text-primary-700" />
              <div>
                <div className="mb-1 flex items-center gap-2">
                  <Badge variant="primary">AI insight</Badge>
                </div>
                <p className="text-sm text-primary-900">{forecastQuery.data.aiInsight}</p>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </motion.div>
  );
}
