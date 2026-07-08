import { Outlet, useMatches, Navigate } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { useSession } from "@/store/session";

interface RouteHandle {
  title?: string;
  description?: string;
}

export function DashboardLayout() {
  const matches = useMatches();
  const current = matches[matches.length - 1];
  const handle = (current?.handle as RouteHandle) ?? {};
  const { facilityId, role } = useSession();

  if (!facilityId || !role) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex h-screen bg-canvas">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar title={handle.title ?? "Overview"} description={handle.description} />
        <main className="flex-1 overflow-y-auto px-8 py-6 scrollbar-thin">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
