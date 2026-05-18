import { buildEtaLookup, defaultSettings, getNearestStation, type AppSettings, type BusRecord, type BusRealtimeState, type DriverProfile, type NotificationRecord, type RouteModel, type StationModel, type TripRecord } from "@campus-shuttle/domain";
import NetInfo from "@react-native-community/netinfo";
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import Toast from "react-native-toast-message";

import { useAuth } from "./AuthContext";
import { pushLocalNotification, prepareNotifications } from "../services/notificationService";
import {
  listenActiveTrips,
  listenBusCatalog,
  listenDrivers,
  listenNotifications,
  listenRealtimeBuses,
  listenRoutes,
  listenSettings,
  listenStations,
  markNotificationRead,
} from "../services/studentService";
import type { ResolvedBusView } from "../types/app";

interface DataContextValue {
  loading: boolean;
  isOffline: boolean;
  routes: RouteModel[];
  stations: StationModel[];
  notifications: NotificationRecord[];
  activeTrips: TripRecord[];
  activeBuses: ResolvedBusView[];
  settings: AppSettings;
  selectedRouteId?: string;
  setSelectedRouteId: (routeId: string) => void;
  markAsRead: (notificationId: string) => Promise<void>;
}

const DataContext = createContext<DataContextValue | undefined>(undefined);

export const DataProvider = ({ children }: React.PropsWithChildren) => {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);
  const [routes, setRoutes] = useState<RouteModel[]>([]);
  const [stations, setStations] = useState<StationModel[]>([]);
  const [drivers, setDrivers] = useState<DriverProfile[]>([]);
  const [busCatalog, setBusCatalog] = useState<BusRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [activeTrips, setActiveTrips] = useState<TripRecord[]>([]);
  const [realtimeBuses, setRealtimeBuses] = useState<BusRealtimeState[]>([]);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [selectedRouteId, setSelectedRouteId] = useState<string | undefined>();
  const notifiedBuses = useRef<Record<string, number>>({});
  const surfacedNotifications = useRef<Record<string, boolean>>({});

  useEffect(() => {
    return NetInfo.addEventListener((state) => {
      setIsOffline(!(state.isConnected && state.isInternetReachable !== false));
    });
  }, []);

  useEffect(() => {
    prepareNotifications().catch(() => undefined);
  }, []);

  useEffect(() => {
    if (profile?.preferredRouteId) {
      setSelectedRouteId(profile.preferredRouteId);
    }
  }, [profile?.preferredRouteId]);

  useEffect(() => {
    if (!profile) {
      setLoading(false);
      setRoutes([]);
      setStations([]);
      setDrivers([]);
      setBusCatalog([]);
      setNotifications([]);
      setActiveTrips([]);
      setRealtimeBuses([]);
      return;
    }

    setLoading(true);

    const unsubscribes = [
      listenRoutes((items) => {
        setRoutes(items);
        setLoading(false);
        setSelectedRouteId((current) => current ?? profile.preferredRouteId ?? items[0]?.id);
      }),
      listenStations(setStations),
      listenDrivers(setDrivers),
      listenBusCatalog(setBusCatalog),
      listenNotifications(profile.id, setNotifications),
      listenActiveTrips(setActiveTrips),
      listenRealtimeBuses(setRealtimeBuses),
      listenSettings(setSettings),
    ];

    return () => {
      unsubscribes.forEach((unsubscribe) => unsubscribe());
    };
  }, [profile?.id, profile?.preferredRouteId]);

  const activeBuses = useMemo<ResolvedBusView[]>(() => {
    const busViews: ResolvedBusView[] = [];

    realtimeBuses.forEach((bus) => {
      const route = routes.find((item) => item.id === bus.routeId);
      if (!route) {
        return;
      }

      const catalog = busCatalog.find((item) => item.id === bus.busId || item.busId === bus.busId);
      const routeStations = stations
        .filter((station) => station.routeId === route.id)
        .sort((left, right) => left.order - right.order);
      const nearestStation = getNearestStation(routeStations, bus.coordinates);
      const driver = drivers.find((item) => item.id === bus.driverId);

      busViews.push({
        ...bus,
        id: bus.busId,
        label: catalog?.label ?? bus.busId,
        routeName: route.name,
        routeColor: route.color,
        driverName: driver?.fullName ?? "Driver pending",
        currentStationName: routeStations.find((station) => station.id === bus.currentStationId)?.name ?? nearestStation?.name,
        occupancyLabel: bus.occupancyLabel ?? catalog?.occupancyLabel ?? "Available",
        etaLookup: buildEtaLookup(bus, route, routeStations),
      });
    });

    return busViews.sort((left, right) => Number(right.online) - Number(left.online));
  }, [busCatalog, drivers, realtimeBuses, routes, stations]);

  useEffect(() => {
    notifications.forEach((notification) => {
      if (notification.read || surfacedNotifications.current[notification.id]) {
        return;
      }

      surfacedNotifications.current[notification.id] = true;
      pushLocalNotification(notification.title, notification.body).catch(() => undefined);
    });
  }, [notifications]);

  useEffect(() => {
    if (!profile?.preferredStationId) {
      return;
    }

    const preferredStation = stations.find((station) => station.id === profile.preferredStationId);
    if (!preferredStation) {
      return;
    }

    activeBuses
      .filter((bus) => bus.routeId === preferredStation.routeId && bus.online)
      .forEach((bus) => {
        const etaMinutes = bus.etaLookup[preferredStation.id];
        if (etaMinutes === undefined || etaMinutes > 3) {
          return;
        }

        const key = `${bus.busId}:${preferredStation.id}`;
        const lastNotifiedAt = notifiedBuses.current[key] ?? 0;
        if (Date.now() - lastNotifiedAt < 10 * 60 * 1000) {
          return;
        }

        notifiedBuses.current[key] = Date.now();
        pushLocalNotification(
          `${bus.label} is approaching`,
          `${bus.routeName} reaches ${preferredStation.name} in about ${etaMinutes} minutes.`,
        ).catch(() => undefined);
      });
  }, [activeBuses, profile?.preferredStationId, stations]);

  const markAsRead = async (notificationId: string) => {
    try {
      await markNotificationRead(notificationId);
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Unable to update notification",
        text2: error instanceof Error ? error.message : "Please try again.",
      });
    }
  };

  return (
    <DataContext.Provider
      value={{
        loading,
        isOffline,
        routes,
        stations,
        notifications,
        activeTrips,
        activeBuses,
        settings,
        selectedRouteId,
        setSelectedRouteId,
        markAsRead,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useStudentData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useStudentData must be used within DataProvider");
  }
  return context;
};
