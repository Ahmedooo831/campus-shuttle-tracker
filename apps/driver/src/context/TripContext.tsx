import type { BusRecord, RouteModel, TripRecord } from "@campus-shuttle/domain";
import NetInfo from "@react-native-community/netinfo";
import * as Location from "expo-location";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import Toast from "react-native-toast-message";

import { useAuth } from "./AuthContext";
import { completeTrip, createTripSession, listenActiveTrip, listenAssignedBus, listenDriverProfile, listenRoutes, syncDriverPayload } from "../services/driverService";
import { flushBackgroundQueue, startBackgroundTracking, stopBackgroundTracking } from "../services/backgroundTracking";
import { clearStoredActiveSession, getQueueSize, getStoredActiveSession } from "../services/queueService";
import type { DriverSession } from "../types/app";

interface TripContextValue {
  loading: boolean;
  isOffline: boolean;
  queueSize: number;
  connectionState: string;
  assignedBus: BusRecord | null;
  assignedRoutes: RouteModel[];
  activeTrip: TripRecord | null;
  session: DriverSession | null;
  selectedRouteId?: string;
  setSelectedRouteId: (routeId: string) => void;
  startRoute: () => Promise<void>;
  endRoute: () => Promise<void>;
}

const TripContext = createContext<TripContextValue | undefined>(undefined);

export const TripProvider = ({ children }: React.PropsWithChildren) => {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);
  const [queueSize, setQueueSize] = useState(0);
  const [connectionState, setConnectionState] = useState("online");
  const [assignedBus, setAssignedBus] = useState<BusRecord | null>(null);
  const [availableRoutes, setAvailableRoutes] = useState<RouteModel[]>([]);
  const [activeTrip, setActiveTrip] = useState<TripRecord | null>(null);
  const [session, setSession] = useState<DriverSession | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<string | undefined>();

  const assignedRoutes = useMemo(
    () => availableRoutes.filter((route) => profile?.assignedRouteIds.includes(route.id)),
    [availableRoutes, profile?.assignedRouteIds],
  );

  useEffect(() => {
    return NetInfo.addEventListener(async (state) => {
      const offline = !(state.isConnected && state.isInternetReachable !== false);
      setIsOffline(offline);
      setConnectionState(offline ? "offline" : "online");
      if (!offline) {
        try {
          const flushed = await flushBackgroundQueue();
          if (flushed) {
            Toast.show({ type: "success", text1: "Queued locations synced", text2: `${flushed} pending updates uploaded.` });
          }
        } catch {
          setConnectionState("retrying");
        }
      }
      setQueueSize(await getQueueSize());
    });
  }, []);

  useEffect(() => {
    getStoredActiveSession().then((stored) => {
      if (stored) {
        setSession(stored);
      }
    });
    getQueueSize().then(setQueueSize);
  }, []);

  useEffect(() => {
    if (!profile) {
      setLoading(false);
      setAssignedBus(null);
      setAvailableRoutes([]);
      setActiveTrip(null);
      setSession(null);
      return;
    }

    setLoading(true);
    const unsubscribes = [listenRoutes(setAvailableRoutes), listenDriverProfile(profile.id, () => undefined), listenActiveTrip(profile.id, (trip) => {
      setActiveTrip(trip);
      if (trip) {
        setSession({
          tripId: trip.id,
          driverId: trip.driverId,
          busId: trip.busId,
          routeId: trip.routeId,
          startedAt: trip.startedAt,
        });
      }
      setLoading(false);
    })];

    if (profile.assignedBusId) {
      unsubscribes.push(listenAssignedBus(profile.assignedBusId, setAssignedBus));
    }

    if (!selectedRouteId && profile.assignedRouteIds[0]) {
      setSelectedRouteId(profile.assignedRouteIds[0]);
    }

    return () => {
      unsubscribes.forEach((unsubscribe) => unsubscribe());
    };
  }, [profile?.id, profile?.assignedBusId, profile?.assignedRouteIds, selectedRouteId]);

  const startRoute = async () => {
    if (!profile) {
      throw new Error("Driver profile is unavailable.");
    }
    if (!assignedBus) {
      throw new Error("No bus has been assigned to this driver.");
    }
    if (!selectedRouteId) {
      throw new Error("Select a route before starting the trip.");
    }

    const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    const nextSession = await createTripSession({
      driverId: profile.id,
      busId: assignedBus.id,
      routeId: selectedRouteId,
    });

    await syncDriverPayload({
      driverId: profile.id,
      busId: assignedBus.id,
      routeId: selectedRouteId,
      tripId: nextSession.tripId,
      coordinates: {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      },
      speedKph: Math.max(0, Math.round((location.coords.speed ?? 0) * 3.6)),
      heading: location.coords.heading ?? 0,
      recordedAt: new Date(location.timestamp).toISOString(),
    });

    await startBackgroundTracking(nextSession);
    setSession(nextSession);
    setQueueSize(await getQueueSize());
  };

  const endRoute = async () => {
    if (!session) {
      return;
    }

    await completeTrip(session);
    await stopBackgroundTracking();
    await clearStoredActiveSession();
    setSession(null);
    setActiveTrip(null);
    setQueueSize(await getQueueSize());
  };

  return (
    <TripContext.Provider
      value={{
        loading,
        isOffline,
        queueSize,
        connectionState,
        assignedBus,
        assignedRoutes,
        activeTrip,
        session,
        selectedRouteId,
        setSelectedRouteId,
        startRoute,
        endRoute,
      }}
    >
      {children}
    </TripContext.Provider>
  );
};

export const useTrip = () => {
  const context = useContext(TripContext);
  if (!context) {
    throw new Error("useTrip must be used within TripProvider");
  }
  return context;
};
