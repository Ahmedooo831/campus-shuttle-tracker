import React from "react";

import { StatCard } from "../components/StatCard";
import { Panel } from "../components/Panel";
import { SimpleTable } from "../components/SimpleTable";
import { useDashboardData } from "../context/DashboardDataContext";

export const OverviewPage = () => {
  const { activeBuses, drivers, routes, stations, trips } = useDashboardData();
  const activeTrips = trips.filter((trip) => trip.status === "active");
  const averageDelay = activeTrips.length
    ? Math.round(activeTrips.reduce((sum, trip) => sum + trip.delayMinutes, 0) / activeTrips.length)
    : 0;

  return (
    <div className="page-shell">
      <header className="page-header">
        <div>
          <h1>Overview dashboard</h1>
          <p>Realtime operations visibility across live buses, routes, and assignments.</p>
        </div>
      </header>

      <section className="stats-grid">
        <StatCard hint="Currently broadcasting via RTDB" label="Active buses" value={activeBuses.filter((bus) => bus.online).length} />
        <StatCard hint="Trips currently marked active" label="Active trips" value={activeTrips.length} />
        <StatCard hint="Configured route definitions" label="Routes" value={routes.length} />
        <StatCard hint="Route stop inventory" label="Stations" value={stations.length} />
        <StatCard hint="Driver profiles" label="Drivers" value={drivers.length} />
        <StatCard hint="Average current delay" label="Delay" value={`${averageDelay} min`} />
      </section>

      <Panel description="Recent trip activity from Firestore." title="Recent trips">
        <SimpleTable
          headers={["Trip ID", "Route", "Driver", "Status", "Started"]}
          rows={trips.slice(0, 8).map((trip) => [
            trip.id,
            routes.find((route) => route.id === trip.routeId)?.name ?? trip.routeId,
            drivers.find((driver) => driver.id === trip.driverId)?.fullName ?? trip.driverId,
            trip.status,
            new Date(trip.startedAt).toLocaleString(),
          ])}
        />
      </Panel>
    </div>
  );
};
