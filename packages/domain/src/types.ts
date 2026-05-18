import { notificationTypes, roles, tripStatuses } from "./constants";

export type UserRole = (typeof roles)[number];
export type TripStatus = (typeof tripStatuses)[number];
export type NotificationType = (typeof notificationTypes)[number];

export interface LatLng {
  latitude: number;
  longitude: number;
}

export interface AppUser {
  id: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  role: UserRole;
  universityId: string;
  preferredRouteId?: string;
  preferredStationId?: string;
  notificationRadiusMeters?: number;
  createdAt: string;
  updatedAt: string;
}

export interface DriverProfile {
  id: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  licenseNumber: string;
  assignedBusId?: string;
  assignedRouteIds: string[];
  online: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RouteModel {
  id: string;
  universityId: string;
  name: string;
  code: string;
  description: string;
  color: string;
  stationIds: string[];
  polyline: LatLng[];
  estimatedTimes: Record<string, number>;
  loop: boolean;
  isActive: boolean;
}

export interface StationModel {
  id: string;
  routeId: string;
  name: string;
  latitude: number;
  longitude: number;
  order: number;
  etaOffsetMinutes: number;
  address?: string;
}

export interface BusRecord {
  id: string;
  busId: string;
  label: string;
  licensePlate: string;
  driverId: string;
  routeId: string;
  universityId: string;
  currentCoordinates: LatLng;
  currentSpeed: number;
  heading?: number;
  occupancyLabel?: string;
  online: boolean;
  lastUpdated: string;
  currentStationId?: string;
}

export interface BusRealtimeState {
  busId: string;
  driverId: string;
  routeId: string;
  coordinates: LatLng;
  speedKph: number;
  heading?: number;
  online: boolean;
  tripId?: string;
  occupancyLabel?: string;
  currentStationId?: string;
  lastUpdated: string;
}

export interface TripRecord {
  id: string;
  busId: string;
  routeId: string;
  driverId: string;
  universityId: string;
  status: TripStatus;
  currentStationId?: string;
  delayMinutes: number;
  startedAt: string;
  endedAt?: string;
  lastSyncedAt?: string;
}

export interface NotificationRecord {
  id: string;
  userId?: string | null;
  routeId?: string | null;
  busId?: string | null;
  stationId?: string | null;
  title: string;
  body: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
}

export interface AppSettings {
  brandName: string;
  supportEmail: string;
  nearStationRadiusMeters: number;
  routeStartWindowMinutes: number;
  enableDarkMode: boolean;
}

export interface AnalyticsSnapshot {
  activeBuses: number;
  activeTrips: number;
  averageDelayMinutes: number;
  averageEtaMinutes: number;
  dailyRidershipEstimate: number;
}
