import { type BusRecord, type DriverProfile, type RouteModel, type TripRecord } from "@campus-shuttle/domain";
import { ref as databaseRef, remove, set, update } from "firebase/database";
import { addDoc, collection, doc, getDoc, limit, onSnapshot, query, serverTimestamp, updateDoc, where } from "firebase/firestore";

import { db, rtdb } from "../firebase/config";
import type { DriverSession, SyncPayload } from "../types/app";

export const listenDriverProfile = (driverId: string, callback: (profile: DriverProfile | null) => void) =>
  onSnapshot(doc(db, "drivers", driverId), (snapshot) => {
    callback(snapshot.exists() ? ({ id: snapshot.id, ...snapshot.data() } as DriverProfile) : null);
  });

export const listenAssignedBus = (busId: string, callback: (bus: BusRecord | null) => void) =>
  onSnapshot(doc(db, "buses", busId), (snapshot) => {
    callback(snapshot.exists() ? ({ id: snapshot.id, ...snapshot.data() } as BusRecord) : null);
  });

export const listenRoutes = (callback: (routes: RouteModel[]) => void) =>
  onSnapshot(collection(db, "routes"), (snapshot) => {
    callback(snapshot.docs.map((document) => ({ id: document.id, ...(document.data() as object) })) as RouteModel[]);
  });

export const listenActiveTrip = (driverId: string, callback: (trip: TripRecord | null) => void) =>
  onSnapshot(
    query(collection(db, "trips"), where("driverId", "==", driverId), where("status", "==", "active"), limit(1)),
    (snapshot) => {
      const active = snapshot.docs[0];
      callback(active ? ({ id: active.id, ...(active.data() as object) } as TripRecord) : null);
    },
  );

export const createTripSession = async ({
  driverId,
  busId,
  routeId,
}: {
  driverId: string;
  busId: string;
  routeId: string;
}) => {
  const startedAt = new Date().toISOString();
  const tripReference = await addDoc(collection(db, "trips"), {
    driverId,
    busId,
    routeId,
    universityId: "uni-main",
    status: "active",
    delayMinutes: 0,
    startedAt,
    lastSyncedAt: startedAt,
    createdServerAt: serverTimestamp(),
  });

  await updateDoc(doc(db, "drivers", driverId), {
    online: true,
    updatedAt: startedAt,
  });

  return {
    tripId: tripReference.id,
    driverId,
    busId,
    routeId,
    startedAt,
  } satisfies DriverSession;
};

export const syncDriverPayload = async (payload: SyncPayload) => {
  await Promise.all([
    set(databaseRef(rtdb, `activeBuses/${payload.busId}`), {
      busId: payload.busId,
      driverId: payload.driverId,
      routeId: payload.routeId,
      coordinates: payload.coordinates,
      speedKph: payload.speedKph,
      heading: payload.heading ?? 0,
      online: true,
      tripId: payload.tripId,
      currentStationId: payload.currentStationId ?? null,
      occupancyLabel: "Moderate",
      lastUpdated: payload.recordedAt,
    }),
    update(databaseRef(rtdb, `dispatch/${payload.driverId}`), {
      connection: "online",
      queueSize: 0,
      lastHeartbeat: payload.recordedAt,
    }),
    updateDoc(doc(db, "buses", payload.busId), {
      currentCoordinates: payload.coordinates,
      currentSpeed: payload.speedKph,
      heading: payload.heading ?? 0,
      online: true,
      lastUpdated: payload.recordedAt,
      currentStationId: payload.currentStationId ?? null,
    }),
    updateDoc(doc(db, "trips", payload.tripId), {
      lastSyncedAt: payload.recordedAt,
      currentStationId: payload.currentStationId ?? null,
    }),
    updateDoc(doc(db, "drivers", payload.driverId), {
      online: true,
      updatedAt: payload.recordedAt,
    }),
  ]);
};

export const flushQueuedPayloads = async (payloads: SyncPayload[]) => {
  for (const payload of payloads) {
    await syncDriverPayload(payload);
  }
};

export const completeTrip = async (session: DriverSession) => {
  const endedAt = new Date().toISOString();
  await Promise.all([
    updateDoc(doc(db, "trips", session.tripId), {
      status: "completed",
      endedAt,
      lastSyncedAt: endedAt,
    }),
    updateDoc(doc(db, "drivers", session.driverId), {
      online: false,
      updatedAt: endedAt,
    }),
    updateDoc(doc(db, "buses", session.busId), {
      online: false,
      lastUpdated: endedAt,
    }),
    set(databaseRef(rtdb, `activeBuses/${session.busId}`), {
      busId: session.busId,
      driverId: session.driverId,
      routeId: session.routeId,
      coordinates: {
        latitude: 0,
        longitude: 0,
      },
      speedKph: 0,
      heading: 0,
      online: false,
      tripId: session.tripId,
      lastUpdated: endedAt,
    }),
    update(databaseRef(rtdb, `dispatch/${session.driverId}`), {
      connection: "offline",
      lastHeartbeat: endedAt,
    }),
  ]);
};

export const getBusRoute = async (busId: string) => {
  const snapshot = await getDoc(doc(db, "buses", busId));
  return snapshot.exists() ? ({ id: snapshot.id, ...snapshot.data() } as BusRecord) : null;
};
