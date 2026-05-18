export const roles = ["student", "driver", "admin"] as const;

export const tripStatuses = [
  "scheduled",
  "active",
  "paused",
  "completed",
] as const;

export const notificationTypes = [
  "approaching",
  "route_started",
  "delay",
  "system",
] as const;

export const defaultSettings = {
  brandName: "Campus Shuttle Tracker",
  supportEmail: "transport@campusshuttle.dev",
  nearStationRadiusMeters: 300,
  routeStartWindowMinutes: 15,
  enableDarkMode: true,
};

export const palette = {
  white: "#FFFFFF",
  black: "#0B1220",
  slate: "#334155",
  muted: "#64748B",
  border: "#D9E2F2",
  surface: "#F7F9FC",
  surfaceStrong: "#E8EEF9",
  blue: "#2667FF",
  blueDark: "#1846B7",
  success: "#16A34A",
  warning: "#F59E0B",
  danger: "#DC2626",
};
