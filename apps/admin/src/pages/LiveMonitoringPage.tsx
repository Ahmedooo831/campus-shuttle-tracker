import React from "react";
import { GoogleMap, MarkerF, PolylineF, useJsApiLoader } from "@react-google-maps/api";

import { Panel } from "../components/Panel";
import { useDashboardData } from "../context/DashboardDataContext";

const mapContainerStyle = {
  width: "100%",
  height: "460px",
  borderRadius: "24px",
};

export const LiveMonitoringPage = () => {
  const { activeBuses, routes } = useDashboardData();
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
  });

  return (
    <div className="page-shell">
      <header className="page-header">
        <div>
          <h1>Live bus monitoring</h1>
          <p>Realtime vehicle visibility from Firebase Realtime Database.</p>
        </div>
      </header>

      <Panel description="Live bus positions layered over route polylines." title="Campus map">
        {isLoaded ? (
          <GoogleMap center={{ lat: 3.0742, lng: 101.4993 }} mapContainerStyle={mapContainerStyle} zoom={15}>
            {routes.map((route) => (
              <PolylineF
                key={route.id}
                options={{ strokeColor: route.color, strokeOpacity: 0.9, strokeWeight: 4 }}
                path={route.polyline.map((point) => ({ lat: point.latitude, lng: point.longitude }))}
              />
            ))}
            {activeBuses.map((bus) => (
              <MarkerF
                key={bus.busId}
                label={bus.label}
                position={{ lat: bus.coordinates.latitude, lng: bus.coordinates.longitude }}
                title={`${bus.routeName} • ${bus.driverName}`}
              />
            ))}
          </GoogleMap>
        ) : (
          <div className="map-placeholder">Loading Google Maps...</div>
        )}
      </Panel>

      <Panel description="Active buses enriched with driver and route metadata." title="Live fleet">
        <div className="list-grid">
          {activeBuses.map((bus) => (
            <article className="list-card" key={bus.busId}>
              <div className="list-card-head">
                <strong>{bus.label}</strong>
                <span className={bus.online ? "status-dot online" : "status-dot offline"}>{bus.online ? "online" : "offline"}</span>
              </div>
              <p>{bus.routeName}</p>
              <p>{bus.driverName}</p>
              <p>Speed {bus.speedKph} km/h</p>
              <p>Updated {new Date(bus.lastUpdated).toLocaleTimeString()}</p>
            </article>
          ))}
        </div>
      </Panel>
    </div>
  );
};
