import { createBrowserRouter } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import RoleSelectPage from "@/pages/RoleSelectPage";
import OverviewPage from "@/pages/OverviewPage";
import RegistrationPage from "@/pages/RegistrationPage";
import BedsPage from "@/pages/BedsPage";
import DoctorQueuePage from "@/pages/DoctorQueuePage";
import PharmacyQueuePage from "@/pages/PharmacyQueuePage";
import InventoryPage from "@/pages/InventoryPage";
import ForecastPage from "@/pages/ForecastPage";
import StaffPage from "@/pages/StaffPage";
import DistrictDashboardPage from "@/pages/DistrictDashboardPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <RoleSelectPage />,
  },
  {
    element: <DashboardLayout />,
    children: [
      {
        path: "/district",
        element: <DistrictDashboardPage />,
        handle: {
          title: "District Overview",
          description: "Every PHC and CHC in NTR district, at a glance.",
        },
      },
      {
        path: "/overview",
        element: <OverviewPage />,
        handle: { title: "Overview", description: "Facility snapshot across queues, beds, and stock." },
      },
      {
        path: "/registration",
        element: <RegistrationPage />,
        handle: { title: "Registration", description: "Register patients and check active visit status." },
      },
      {
        path: "/beds",
        element: <BedsPage />,
        handle: { title: "Bed Assignment", description: "Assign or release beds via QR scan." },
      },
      {
        path: "/doctor-queue",
        element: <DoctorQueuePage />,
        handle: { title: "Doctor Queue", description: "Pull the next patient and record diagnosis." },
      },
      {
        path: "/pharmacy-queue",
        element: <PharmacyQueuePage />,
        handle: { title: "Pharmacy Queue", description: "Pull the next patient and dispense prescriptions." },
      },
      {
        path: "/inventory",
        element: <InventoryPage />,
        handle: { title: "Inventory", description: "Stock levels, expiry batches, and dispense history." },
      },
      {
        path: "/forecast",
        element: <ForecastPage />,
        handle: { title: "Forecast", description: "AI-assisted demand forecasting per drug." },
      },
      {
        path: "/staff",
        element: <StaffPage />,
        handle: { title: "Staff & Facility", description: "Check-in status and geofence presence." },
      },
    ],
  },
]);