import type { AppUser, LatLng, RouteModel, StationModel } from "./types";

export const isEmail = (value: string) => /\S+@\S+\.\S+/.test(value.trim());

export const isStrongPassword = (value: string) =>
  /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(value);

export const isLatLng = (value: unknown): value is LatLng => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as LatLng;
  return (
    typeof candidate.latitude === "number" &&
    typeof candidate.longitude === "number"
  );
};

export const validateAuthForm = ({
  email,
  password,
  fullName,
  isRegistering,
}: {
  email: string;
  password: string;
  fullName?: string;
  isRegistering: boolean;
}) => {
  const errors: Partial<Record<"email" | "password" | "fullName", string>> = {};

  if (!isEmail(email)) {
    errors.email = "Enter a valid university email address.";
  }

  if (!isStrongPassword(password)) {
    errors.password = "Use at least 8 characters with letters and numbers.";
  }

  if (isRegistering && !fullName?.trim()) {
    errors.fullName = "Full name is required.";
  }

  return errors;
};

export const validateRoute = (route: Partial<RouteModel>) => {
  const errors: string[] = [];

  if (!route.name?.trim()) {
    errors.push("Route name is required.");
  }
  if (!route.code?.trim()) {
    errors.push("Route code is required.");
  }
  if (!route.color?.trim()) {
    errors.push("Route color is required.");
  }
  if (!route.polyline?.length) {
    errors.push("Route polyline must include at least one coordinate.");
  }

  return errors;
};

export const validateStation = (station: Partial<StationModel>) => {
  const errors: string[] = [];

  if (!station.name?.trim()) {
    errors.push("Station name is required.");
  }
  if (!station.routeId?.trim()) {
    errors.push("Route selection is required.");
  }
  if (typeof station.order !== "number") {
    errors.push("Station order is required.");
  }
  if (typeof station.latitude !== "number" || typeof station.longitude !== "number") {
    errors.push("Station coordinates are required.");
  }

  return errors;
};

export const parseLatLngArray = (value: string) => {
  try {
    const parsed = JSON.parse(value) as LatLng[];
    if (!Array.isArray(parsed) || !parsed.every(isLatLng)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
};

export const validateStudentProfile = (user: Partial<AppUser>) => {
  const errors: string[] = [];

  if (!user.fullName?.trim()) {
    errors.push("Full name is required.");
  }
  if (!user.email?.trim() || !isEmail(user.email)) {
    errors.push("Valid email is required.");
  }

  return errors;
};
