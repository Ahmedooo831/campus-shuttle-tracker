import type { AppSettings, BusRealtimeState, DriverProfile, NotificationRecord, RouteModel, StationModel } from "@campus-shuttle/domain";

export interface ResolvedBusView extends BusRealtimeState {
  id: string;
  label: string;
  routeName: string;
  routeColor: string;
  driverName: string;
  currentStationName?: string;
  occupancyLabel: string;
  etaLookup: Record<string, number>;
}

export interface StudentDataSnapshot {
  routes: RouteModel[];
  stations: StationModel[];
  drivers: DriverProfile[];
  notifications: NotificationRecord[];
  activeTrips: Array<{ id: string; routeId: string; delayMinutes: number }>;
  activeBuses: ResolvedBusView[];
  settings: AppSettings;
}
