import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface PulseStatusProps {
  connected: boolean;
  className?: string;
}

/**
 * Signature element for this dashboard: a heartbeat waveform standing in
 * for the websocket connection status, instead of a generic colored dot.
 * Used only here — not scattered decoratively elsewhere.
 */
export function PulseStatus({ connected, className }: PulseStatusProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <svg
        width="46"
        height="18"
        viewBox="0 0 46 18"
        fill="none"
        className={connected ? "text-primary-600" : "text-ink-faint"}
      >
        <motion.path
          d="M0 9 H12 L15 3 L19 15 L23 6 L26 12 L29 9 H46"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          initial={{ pathLength: 0, opacity: 0.4 }}
          animate={
            connected
              ? { pathLength: 1, opacity: 1 }
              : { pathLength: 1, opacity: 0.35 }
          }
          transition={{ duration: 1.1, ease: "easeInOut" }}
        />
      </svg>
      <span
        className={cn(
          "text-[11px] font-medium tracking-wide",
          connected ? "text-primary-700" : "text-ink-faint"
        )}
      >
        {connected ? "Live" : "Offline"}
      </span>
    </div>
  );
}
