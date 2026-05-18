import React from "react";

import { Panel } from "../components/Panel";
import { StatCard } from "../components/StatCard";
import { useDashboardData } from "../context/DashboardDataContext";

export const AnalyticsPage = () => {
  const { activeBuses, routes, trips } = useDashboardData();
  const activeTrips = trips.filter((trip) => trip.status === "active");
  const averageDelay = activeTrips.length
    ? Math.round(activeTrips.reduce((sum, trip) => sum + trip.delayMinutes, 0) / activeTrips.length)
    : 0;
  const routeUsage = routes.map((route) => ({
    route,
    activeCount: activeBuses.filter((bus) => bus.routeId === route.id && bus.online).length,
  }));

  return (
    <div className="page-shell">
      <header className="page-header">
        <div>
          <h1>Analytics</h1>
          <p>Operational summaries based on recent trip and live bus data.</p>
        </div>
      </header>

      <section className="stats-grid">
        <StatCard hint="Active route sessions" label="Live trips" value={activeTrips.length} />
        <StatCard hint="Mean current delay across active trips" label="Average delay" value={`${averageDelay} min`} />
        <StatCard hint="Realtime online buses" label="Fleet online" value={activeBuses.filter((bus) => bus.online).length} />
      </section>

      <Panel description="Simple route saturation view based on active buses currently broadcasting." title="Route utilization">
        <div className="bar-list">
          {routeUsage.map(({ route, activeCount }) => (
            <div className="bar-item" key={route.id}>
              <div className="bar-item-meta">
                <strong>{route.name}</strong>
                <span>{activeCount} live buses</span>
              </div>
              <div className="bar-track">
                <div className="bar-fill" style={{ background: route.color, width: `${Math.max(12, activeCount * 35)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
};
