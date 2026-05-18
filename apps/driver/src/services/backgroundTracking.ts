import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";

import { syncDriverPayload } from "./driverService";
import { clearQueue, clearStoredActiveSession, enqueuePayload, getStoredActiveSession, readQueue, storeActiveSession } from "./queueService";
import type { DriverSession, SyncPayload } from "../types/app";

export const LOCATION_TASK_NAME = "campus-shuttle-driver-location";

TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }) => {
  if (error) {
    console.error("Background location error", error.message);
    return;
  }

  const session = await getStoredActiveSession();
  if (!session) {
    return;
  }

  const locationData = data as { locations?: Location.LocationObject[] } | undefined;
  const latest = locationData?.locations?.at(-1);
  if (!latest) {
    return;
  }

  const payload: SyncPayload = {
    driverId: session.driverId,
    busId: session.busId,
    routeId: session.routeId,
    tripId: session.tripId,
    coordinates: {
      latitude: latest.coords.latitude,
      longitude: latest.coords.longitude,
    },
    speedKph: Math.max(0, Math.round((latest.coords.speed ?? 0) * 3.6)),
    heading: latest.coords.heading ?? 0,
    recordedAt: new Date(latest.timestamp).toISOString(),
  };

  try {
    await syncDriverPayload(payload);
  } catch {
    await enqueuePayload(payload);
  }
});

export const startBackgroundTracking = async (session: DriverSession) => {
  const foreground = await Location.requestForegroundPermissionsAsync();
  if (foreground.status !== "granted") {
    throw new Error("Foreground location permission is required.");
  }

  const background = await Location.requestBackgroundPermissionsAsync();
  if (background.status !== "granted") {
    throw new Error("Background location permission is required.");
  }

  await storeActiveSession(session);

  const started = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);
  if (!started) {
    await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
      accuracy: Location.Accuracy.Balanced,
      activityType: Location.ActivityType.AutomotiveNavigation,
      showsBackgroundLocationIndicator: false,
      pausesUpdatesAutomatically: false,
      distanceInterval: 8,
      timeInterval: 5000,
      foregroundService: {
        notificationTitle: "Campus Shuttle Driver",
        notificationBody: "Sharing your route location with students and dispatch.",
        notificationColor: "#2667FF",
      },
    });
  }
};

export const stopBackgroundTracking = async () => {
  const started = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);
  if (started) {
    await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
  }
  await clearStoredActiveSession();
};

export const flushBackgroundQueue = async () => {
  const queue = await readQueue();
  if (!queue.length) {
    return 0;
  }

  for (const payload of queue) {
    await syncDriverPayload(payload);
  }

  await clearQueue();
  return queue.length;
};
