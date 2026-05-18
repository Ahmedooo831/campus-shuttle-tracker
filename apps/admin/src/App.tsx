import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { DashboardDataProvider } from "./context/DashboardDataContext";
import { AdminAuthProvider, useAdminAuth } from "./context/AdminAuthContext";
import { AdminLayout } from "./layout/AdminLayout";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { DriverManagementPage } from "./pages/DriverManagementPage";
import { LiveMonitoringPage } from "./pages/LiveMonitoringPage";
import { LoginPage } from "./pages/LoginPage";
import { OverviewPage } from "./pages/OverviewPage";
import { RouteManagementPage } from "./pages/RouteManagementPage";
import { SettingsPage } from "./pages/SettingsPage";
import { StationManagementPage } from "./pages/StationManagementPage";

const ProtectedApp = () => {
  const { status } = useAdminAuth();

  if (status === "loading") {
    return <div className="page-shell centered">Loading dashboard...</div>;
  }

  if (status === "unauthenticated") {
    return <Navigate replace to="/login" />;
  }

  return (
    <DashboardDataProvider>
      <Routes>
        <Route element={<AdminLayout />} path="/" >
          <Route element={<OverviewPage />} index />
          <Route element={<LiveMonitoringPage />} path="monitoring" />
          <Route element={<RouteManagementPage />} path="routes" />
          <Route element={<DriverManagementPage />} path="drivers" />
          <Route element={<StationManagementPage />} path="stations" />
          <Route element={<AnalyticsPage />} path="analytics" />
          <Route element={<SettingsPage />} path="settings" />
        </Route>
      </Routes>
    </DashboardDataProvider>
  );
};

export default function App() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route element={<LoginPage />} path="/login" />
        <Route element={<ProtectedApp />} path="/*" />
      </Routes>
    </AdminAuthProvider>
  );
}
