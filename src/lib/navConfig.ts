import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  ClipboardList,
  Stethoscope,
  Pill,
  BedDouble,
  Boxes,
  TrendingUp,
  Users,
  Building2,
} from "lucide-react";
import type { UserRole } from "@/types";

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  roles: UserRole[];
}

/**
 * Every entry maps to a real backend capability (see src/routes/*.ts on the
 * backend). Nothing here implies an endpoint that doesn't exist — e.g.
 * there's no "Beds" list page because the backend only supports
 * assign/release/find-by-aadhaar, not a full bed board.
 */
export const NAV_ITEMS: NavItem[] = [
  {
    label: "District Overview",
    path: "/district",
    icon: Building2,
    roles: ["DISTRICT_ADMIN"],
  },
  {
    label: "Overview",
    path: "/overview",
    icon: LayoutDashboard,
    roles: ["NURSE", "DOCTOR", "PHARMACY", "ADMIN"],
  },
  {
    label: "Registration",
    path: "/registration",
    icon: ClipboardList,
    roles: ["NURSE"],
  },
  {
    label: "Bed Assignment",
    path: "/beds",
    icon: BedDouble,
    roles: ["NURSE"],
  },
  {
    label: "Doctor Queue",
    path: "/doctor-queue",
    icon: Stethoscope,
    roles: ["DOCTOR"],
  },
  {
    label: "Pharmacy Queue",
    path: "/pharmacy-queue",
    icon: Pill,
    roles: ["PHARMACY"],
  },
  {
    label: "Inventory",
    path: "/inventory",
    icon: Boxes,
    roles: ["PHARMACY", "ADMIN"],
  },
  {
    label: "Forecast",
    path: "/forecast",
    icon: TrendingUp,
    roles: ["ADMIN"],
  },
  {
    label: "Staff & Facility",
    path: "/staff",
    icon: Users,
    roles: ["ADMIN"],
  },
];