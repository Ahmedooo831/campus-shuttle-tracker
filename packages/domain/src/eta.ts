import type { BusRealtimeState, LatLng, RouteModel, StationModel } from "./types";

const EARTH_RADIUS_METERS = 6371000;
const FALLBACK_SPEED_KPH = 22;

export const degreesToRadians = (degrees: number) => (degrees * Math.PI) / 180;

export const getDistanceMeters = (start: LatLng, end: LatLng) => {
  const dLat = degreesToRadians(end.latitude - start.latitude);
  const dLng = degreesToRadians(end.longitude - start.longitude);
  const lat1 = degreesToRadians(start.latitude);
  const lat2 = degreesToRadians(end.latitude);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_METERS * c;
};

export const getPolylineDistanceMeters = (polyline: LatLng[]) => {
  if (polyline.length < 2) {
    return 0;
  }

  return polyline.slice(1).reduce((distance, point, index) => {
    return distance + getDistanceMeters(polyline[index]!, point);
  }, 0);
};

export const getNearestPolylineProgressMeters = (
  polyline: LatLng[],
  point: LatLng,
) => {
  if (polyline.length === 0) {
    return 0;
  }

  let progress = 0;
  let bestProgress = 0;
  let minDistance = Number.POSITIVE_INFINITY;

  polyline.forEach((node, index) => {
    const distanceToNode = getDistanceMeters(node, point);
    if (distanceToNode < minDistance) {
      minDistance = distanceToNode;
      bestProgress = progress;
    }

    const next = polyline[index + 1];
    if (next) {
      progress += getDistanceMeters(node, next);
    }
  });

  return bestProgress;
};

export const estimateEtaMinutes = ({
  bus,
  route,
  station,
}: {
  bus: BusRealtimeState;
  route: RouteModel;
  station: StationModel;
}) => {
  const speedMetersPerMinute =
    ((bus.speedKph || FALLBACK_SPEED_KPH) * 1000) / 60;

  if (!speedMetersPerMinute) {
    return station.etaOffsetMinutes;
  }

  const busProgress = getNearestPolylineProgressMeters(route.polyline, bus.coordinates);
  const stationProgress = getNearestPolylineProgressMeters(route.polyline, {
    latitude: station.latitude,
    longitude: station.longitude,
  });
  const routeLength = getPolylineDistanceMeters(route.polyline);

  let remainingDistance = stationProgress - busProgress;

  if (route.loop && remainingDistance < 0) {
    remainingDistance = routeLength + remainingDistance;
  }

  if (!route.loop && remainingDistance < 0) {
    remainingDistance = getDistanceMeters(bus.coordinates, {
      latitude: station.latitude,
      longitude: station.longitude,
    });
  }

  return Math.max(1, Math.round(remainingDistance / speedMetersPerMinute));
};

export const getNearestStation = (
  stations: StationModel[],
  point: LatLng,
  withinMeters = 120,
) => {
  const sorted = stations
    .map((station) => ({
      station,
      distance: getDistanceMeters(point, {
        latitude: station.latitude,
        longitude: station.longitude,
      }),
    }))
    .sort((left, right) => left.distance - right.distance);

  const nearest = sorted[0];
  if (!nearest) {
    return null;
  }

  return nearest.distance <= withinMeters ? nearest.station : nearest.station;
};

export const buildEtaLookup = (
  bus: BusRealtimeState,
  route: RouteModel,
  stations: StationModel[],
) => {
  return stations.reduce<Record<string, number>>((lookup, station) => {
    lookup[station.id] = estimateEtaMinutes({ bus, route, station });
    return lookup;
  }, {});
};
