import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide",
  {
    variants: {
      variant: {
        neutral: "border-border bg-surface-sunken text-ink-muted",
        primary: "border-primary-100 bg-primary-50 text-primary-800",
        success: "border-success-100 bg-success-100 text-success-700",
        warning: "border-amber-100 bg-amber-50 text-amber-900",
        critical: "border-amber-700 bg-amber-700 text-white",
        outline: "border-border-strong bg-transparent text-ink",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
