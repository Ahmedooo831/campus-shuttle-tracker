import { defaultSettings, type AppSettings, type BusRecord, type BusRealtimeState, type DriverProfile, type NotificationRecord, type RouteModel, type StationModel, type TripRecord } from "@campus-shuttle/domain";
import { ref as databaseRef, onValue } from "firebase/database";
import { collection, doc, limit, onSnapshot, orderBy, query, updateDoc, where } from "firebase/firestore";

import { db, rtdb } from "../firebase/config";

const mapDocs = <T>(snapshot: { docs: Array<{ id: string; data: () => unknown }> }) => {
  return snapshot.docs.map((document) => ({ id: document.id, ...(document.data() as object) })) as T[];
};

export const listenRoutes = (callback: (routes: RouteModel[]) => void) =>
  onSnapshot(query(collection(db, "routes"), orderBy("name")), (snapshot) => {
    callback(mapDocs<RouteModel>(snapshot));
  });

export const listenStations = (callback: (stations: StationModel[]) => void) =>
  onSnapshot(query(collection(db, "stations"), orderBy("routeId"), orderBy("order")), (snapshot) => {
    callback(mapDocs<StationModel>(snapshot));
  });

export const listenDrivers = (callback: (drivers: DriverProfile[]) => void) =>
  onSnapshot(query(collection(db, "drivers"), orderBy("fullName")), (snapshot) => {
    callback(mapDocs<DriverProfile>(snapshot));
  });

export const listenBusCatalog = (callback: (buses: BusRecord[]) => void) =>
  onSnapshot(query(collection(db, "buses"), orderBy("label")), (snapshot) => {
    callback(mapDocs<BusRecord>(snapshot));
  });

export const listenNotifications = (userId: string, callback: (notifications: NotificationRecord[]) => void) =>
  onSnapshot(
    query(
      collection(db, "notifications"),
      where("userId", "==", userId),
      orderBy("createdAt", "desc"),
      limit(50),
    ),
    (snapshot) => {
      callback(mapDocs<NotificationRecord>(snapshot));
    },
  );

export const listenActiveTrips = (callback: (trips: TripRecord[]) => void) =>
  onSnapshot(
    query(collection(db, "trips"), where("status", "==", "active"), orderBy("startedAt", "desc")),
    (snapshot) => {
      callback(mapDocs<TripRecord>(snapshot));
    },
  );

export const listenSettings = (callback: (settings: AppSettings) => void) =>
  onSnapshot(doc(db, "appConfig", "global"), (snapshot) => {
    callback(snapshot.exists() ? ({ ...defaultSettings, ...snapshot.data() } as AppSettings) : defaultSettings);
  });

export const listenRealtimeBuses = (callback: (buses: BusRealtimeState[]) => void) =>
  onValue(databaseRef(rtdb, "activeBuses"), (snapshot) => {
    const value = snapshot.val() as Record<string, BusRealtimeState> | null;
    callback(value ? Object.values(value) : []);
  });

export const markNotificationRead = (notificationId: string) =>
  updateDoc(doc(db, "notifications", notificationId), {
    read: true,
  });
