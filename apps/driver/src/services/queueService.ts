import AsyncStorage from "@react-native-async-storage/async-storage";

import type { DriverSession, SyncPayload } from "../types/app";

const LOCATION_QUEUE_KEY = "campus-driver-location-queue";
const ACTIVE_SESSION_KEY = "campus-driver-active-session";

export const readQueue = async () => {
  const raw = await AsyncStorage.getItem(LOCATION_QUEUE_KEY);
  return raw ? (JSON.parse(raw) as SyncPayload[]) : [];
};

export const enqueuePayload = async (payload: SyncPayload) => {
  const queue = await readQueue();
  const nextQueue = [...queue, payload].slice(-100);
  await AsyncStorage.setItem(LOCATION_QUEUE_KEY, JSON.stringify(nextQueue));
};

export const clearQueue = () => AsyncStorage.removeItem(LOCATION_QUEUE_KEY);

export const getQueueSize = async () => (await readQueue()).length;

export const storeActiveSession = (session: DriverSession) =>
  AsyncStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(session));

export const getStoredActiveSession = async () => {
  const raw = await AsyncStorage.getItem(ACTIVE_SESSION_KEY);
  return raw ? (JSON.parse(raw) as DriverSession) : null;
};

export const clearStoredActiveSession = () => AsyncStorage.removeItem(ACTIVE_SESSION_KEY);
