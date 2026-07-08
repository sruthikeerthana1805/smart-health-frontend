import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

interface StatCardProps {
  label: string;
  value: React.ReactNode;
  icon: LucideIcon;
  tone?: "default" | "warning" | "critical" | "success";
  hint?: string;
}

const TONE_STYLES: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "bg-primary-50 text-primary-700",
  success: "bg-success-100 text-success-700",
  warning: "bg-amber-50 text-amber-900",
  critical: "bg-amber-700 text-white",
};

export function StatCard({ label, value, icon: Icon, tone = "default", hint }: StatCardProps) {
  return (
    <Card className="px-5 py-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-ink-faint">
            {label}
          </p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-ink">{value}</p>
          {hint && <p className="mt-1 text-[11.5px] text-ink-muted">{hint}</p>}
        </div>
        <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", TONE_STYLES[tone])}>
          <Icon className="h-4 w-4" strokeWidth={2} />
        </div>
      </div>
    </Card>
  );
}
