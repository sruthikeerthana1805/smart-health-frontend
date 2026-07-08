import { NavLink } from "react-router-dom";
import { Activity } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "@/lib/navConfig";
import { useSession } from "@/store/session";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export function Sidebar() {
  const { role, facilityName } = useSession();
  const items = NAV_ITEMS.filter((item) => !role || item.roles.includes(role));

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-border bg-surface">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-900 text-white">
          <Activity className="h-4.5 w-4.5" strokeWidth={2.25} />
        </div>
        <div className="leading-tight">
          <p className="font-display text-[15px] font-semibold text-ink">Smart Health</p>
          <p className="text-[11px] text-ink-faint">Command Center</p>
        </div>
      </div>

      <Separator />

      {facilityName && (
        <div className="px-5 py-3">
          <p className="text-[10px] font-medium uppercase tracking-wider text-ink-faint">
            Facility
          </p>
          <p className="truncate text-sm font-medium text-ink">{facilityName}</p>
        </div>
      )}

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2 scrollbar-thin">
        {items.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-2.5 rounded-md px-3 py-2 text-[13.5px] font-medium transition-colors",
                isActive
                  ? "bg-primary-50 text-primary-900"
                  : "text-ink-muted hover:bg-surface-sunken hover:text-ink"
              )
            }
          >
            <Icon className="h-4 w-4" strokeWidth={2} />
            {label}
          </NavLink>
        ))}
      </nav>

      {role && (
        <div className="border-t border-border px-5 py-4">
          <Badge variant="primary">{role}</Badge>
        </div>
      )}
    </aside>
  );
}

