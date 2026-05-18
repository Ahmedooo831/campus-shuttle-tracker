import { useEffect, useState } from "react";
import type { LocationObject } from "expo-location";

import { requestCurrentLocation } from "../services/locationService";

export const useCurrentLocation = () => {
  const [location, setLocation] = useState<LocationObject | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    try {
      const nextLocation = await requestCurrentLocation();
      setLocation(nextLocation);
      setError(null);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Location is unavailable.");
    }
  };

  useEffect(() => {
    refresh().catch(() => undefined);
  }, []);

  return { location, error, refresh };
};
