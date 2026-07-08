import { LogOut } from "lucide-react";
import { PulseStatus } from "@/components/shared/PulseStatus";
import { Button } from "@/components/ui/button";
import { useSession } from "@/store/session";
import { useFacilityLiveEvents } from "@/lib/socket";

interface TopbarProps {
  title: string;
  description?: string;
}

export function Topbar({ title, description }: TopbarProps) {
  const { facilityId, clearSession } = useSession();
  const { connected } = useFacilityLiveEvents(facilityId);

  return (
    <header className="flex items-center justify-between border-b border-border bg-surface px-8 py-5">
      <div>
        <h1 className="font-display text-xl font-semibold text-ink">{title}</h1>
        {description && (
          <p className="mt-0.5 text-[13px] text-ink-muted">{description}</p>
        )}
      </div>

      <div className="flex items-center gap-5">
        <PulseStatus connected={connected} />
        <Button variant="ghost" size="sm" onClick={clearSession}>
          <LogOut className="h-3.5 w-3.5" />
          Switch role
        </Button>
      </div>
    </header>
  );
}
