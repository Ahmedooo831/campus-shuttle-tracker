import { defaultSettings, type AppSettings, type BusRealtimeState, type BusRecord, type DriverProfile, type RouteModel, type StationModel, type TripRecord } from "@campus-shuttle/domain";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

import {
  listenBuses,
  listenDrivers,
  listenRealtimeBuses,
  listenRoutes,
  listenSettings,
  listenStations,
  listenTrips,
} from "../services/adminService";

export interface LiveBusView extends BusRealtimeState {
  id: string;
  label: string;
  driverName: string;
  routeName: string;
  routeColor: string;
}

interface DashboardDataContextValue {
  loading: boolean;
  routes: RouteModel[];
  stations: StationModel[];
  drivers: DriverProfile[];
  buses: BusRecord[];
  trips: TripRecord[];
  activeBuses: LiveBusView[];
  settings: AppSettings;
}

const DashboardDataContext = createContext<DashboardDataContextValue | undefined>(undefined);

export const DashboardDataProvider = ({ children }: React.PropsWithChildren) => {
  const [loading, setLoading] = useState(true);
  const [routes, setRoutes] = useState<RouteModel[]>([]);
  const [stations, setStations] = useState<StationModel[]>([]);
  const [drivers, setDrivers] = useState<DriverProfile[]>([]);
  const [buses, setBuses] = useState<BusRecord[]>([]);
  const [trips, setTrips] = useState<TripRecord[]>([]);
  const [realtimeBuses, setRealtimeBuses] = useState<BusRealtimeState[]>([]);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);

  useEffect(() => {
    const unsubscribes = [
      listenRoutes((items) => {
        setRoutes(items);
        setLoading(false);
      }),
      listenStations(setStations),
      listenDrivers(setDrivers),
      listenBuses(setBuses),
      listenTrips(setTrips),
      listenRealtimeBuses(setRealtimeBuses),
      listenSettings(setSettings),
    ];

    return () => {
      unsubscribes.forEach((unsubscribe) => unsubscribe());
    };
  }, []);

  const activeBuses = useMemo(() => {
    return realtimeBuses.map((bus) => {
      const catalog = buses.find((item) => item.id === bus.busId || item.busId === bus.busId);
      const driver = drivers.find((item) => item.id === bus.driverId);
      const route = routes.find((item) => item.id === bus.routeId);
      return {
        ...bus,
        id: bus.busId,
        label: catalog?.label ?? bus.busId,
        driverName: driver?.fullName ?? "Driver pending",
        routeName: route?.name ?? "Unassigned route",
        routeColor: route?.color ?? "#2667FF",
      } satisfies LiveBusView;
    });
  }, [buses, drivers, realtimeBuses, routes]);

  return (
    <DashboardDataContext.Provider value={{ loading, routes, stations, drivers, buses, trips, activeBuses, settings }}>
      {children}
    </DashboardDataContext.Provider>
  );
};

export const useDashboardData = () => {
  const context = useContext(DashboardDataContext);
  if (!context) {
    throw new Error("useDashboardData must be used within DashboardDataProvider");
  }
  return context;
};
