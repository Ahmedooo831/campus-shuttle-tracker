import { defaultSettings, type AppSettings, type BusRecord, type BusRealtimeState, type DriverProfile, type RouteModel, type StationModel, type TripRecord } from "@campus-shuttle/domain";
import { signInWithEmailAndPassword, signOut, type User } from "firebase/auth";
import { ref as databaseRef, onValue } from "firebase/database";
import { collection, deleteDoc, doc, getDoc, limit, onSnapshot, orderBy, query, setDoc, updateDoc, where } from "firebase/firestore";

import { auth, db, rtdb } from "../firebase/config";

const mapDocs = <T,>(snapshot: { docs: Array<{ id: string; data: () => unknown }> }) =>
  snapshot.docs.map((item) => ({ id: item.id, ...(item.data() as object) })) as T[];

export const loginAdmin = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email.trim(), password);

export const logoutAdmin = () => signOut(auth);

export const getAdminProfile = async (userId: string) => {
  const snapshot = await getDoc(doc(db, "users", userId));
  return snapshot.exists() ? ({ id: snapshot.id, ...(snapshot.data() as object) } as { id: string; role: string; fullName: string; email: string }) : null;
};

export const ensureAdminRole = async (user: User) => {
  const profile = await getAdminProfile(user.uid);
  return profile?.role === "admin" ? profile : null;
};

export const listenRoutes = (callback: (routes: RouteModel[]) => void) =>
  onSnapshot(query(collection(db, "routes"), orderBy("name")), (snapshot) => callback(mapDocs<RouteModel>(snapshot)));

export const listenStations = (callback: (stations: StationModel[]) => void) =>
  onSnapshot(query(collection(db, "stations"), orderBy("routeId"), orderBy("order")), (snapshot) => callback(mapDocs<StationModel>(snapshot)));

export const listenDrivers = (callback: (drivers: DriverProfile[]) => void) =>
  onSnapshot(query(collection(db, "drivers"), orderBy("fullName")), (snapshot) => callback(mapDocs<DriverProfile>(snapshot)));

export const listenBuses = (callback: (buses: BusRecord[]) => void) =>
  onSnapshot(query(collection(db, "buses"), orderBy("label")), (snapshot) => callback(mapDocs<BusRecord>(snapshot)));

export const listenTrips = (callback: (trips: TripRecord[]) => void) =>
  onSnapshot(query(collection(db, "trips"), orderBy("startedAt", "desc"), limit(50)), (snapshot) => callback(mapDocs<TripRecord>(snapshot)));

export const listenSettings = (callback: (settings: AppSettings) => void) =>
  onSnapshot(doc(db, "appConfig", "global"), (snapshot) => callback(snapshot.exists() ? ({ ...defaultSettings, ...snapshot.data() } as AppSettings) : defaultSettings));

export const listenRealtimeBuses = (callback: (buses: BusRealtimeState[]) => void) =>
  onValue(databaseRef(rtdb, "activeBuses"), (snapshot) => {
    const value = snapshot.val() as Record<string, BusRealtimeState> | null;
    callback(value ? Object.values(value) : []);
  });

export const upsertRoute = async (route: RouteModel) => {
  await setDoc(doc(db, "routes", route.id), route, { merge: true });
};

export const deleteRoute = (routeId: string) => deleteDoc(doc(db, "routes", routeId));

export const upsertStation = async (station: StationModel) => {
  await setDoc(doc(db, "stations", station.id), station, { merge: true });
};

export const deleteStation = (stationId: string) => deleteDoc(doc(db, "stations", stationId));

export const upsertDriver = async (driver: DriverProfile) => {
  await setDoc(doc(db, "drivers", driver.id), driver, { merge: true });
};

export const deleteDriver = (driverId: string) => deleteDoc(doc(db, "drivers", driverId));

export const saveSettings = async (settings: AppSettings) => {
  await setDoc(doc(db, "appConfig", "global"), settings, { merge: true });
};

export const updateBusAssignment = async ({
  busId,
  driverId,
  routeId,
}: {
  busId: string;
  driverId: string;
  routeId: string;
}) => {
  await updateDoc(doc(db, "buses", busId), {
    driverId,
    routeId,
  });
};
