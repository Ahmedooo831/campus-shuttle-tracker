import type { BusRecord, DriverProfile, LatLng, RouteModel, TripRecord } from "@campus-shuttle/domain";

export interface DriverSession {
  tripId: string;
  driverId: string;
  busId: string;
  routeId: string;
  startedAt: string;
}

export interface SyncPayload {
  driverId: string;
  busId: string;
  routeId: string;
  tripId: string;
  coordinates: LatLng;
  speedKph: number;
  heading?: number;
  currentStationId?: string;
  recordedAt: string;
}

export interface DriverWorkspace {
  driverProfile: DriverProfile | null;
  assignedBus: BusRecord | null;
  assignedRoutes: RouteModel[];
  activeTrip: TripRecord | null;
  session: DriverSession | null;
}
