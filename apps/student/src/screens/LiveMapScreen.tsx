import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useEffect, useMemo, useRef } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from "react-native-maps";

import { Card } from "../components/Card";
import { AnimatedBusMarker } from "../components/AnimatedBusMarker";
import { Screen } from "../components/Screen";
import { useStudentData } from "../context/DataContext";
import { useAppTheme } from "../context/ThemeContext";
import { useCurrentLocation } from "../hooks/useCurrentLocation";

const DEFAULT_REGION = {
  latitude: 3.0742,
  longitude: 101.4993,
  latitudeDelta: 0.012,
  longitudeDelta: 0.012,
};

export const LiveMapScreen = () => {
  const { theme } = useAppTheme();
  const { activeBuses, routes, selectedRouteId, setSelectedRouteId, stations } = useStudentData();
  const { location, refresh } = useCurrentLocation();
  const mapReference = useRef<MapView | null>(null);

  const visibleRoute = routes.find((route) => route.id === selectedRouteId) ?? routes[0];
  const visibleBuses = activeBuses.filter((bus) => !selectedRouteId || bus.routeId === selectedRouteId);
  const visibleStations = stations.filter((station) => !selectedRouteId || station.routeId === selectedRouteId);

  const initialRegion = useMemo(() => {
    if (location) {
      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.012,
        longitudeDelta: 0.012,
      };
    }
    return DEFAULT_REGION;
  }, [location]);

  useEffect(() => {
    if (location && mapReference.current) {
      mapReference.current.animateToRegion(initialRegion, 600);
    }
  }, [initialRegion, location]);

  return (
    <Screen>
      <View style={styles.container}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.routeScroller} contentContainerStyle={styles.routeScrollerContent}>
          {routes.map((route) => {
            const active = route.id === selectedRouteId;
            return (
              <Pressable
                key={route.id}
                onPress={() => setSelectedRouteId(route.id)}
                style={[
                  styles.routeChip,
                  {
                    backgroundColor: active ? route.color : theme.colors.surface,
                    borderColor: active ? route.color : theme.colors.border,
                  },
                ]}
              >
                <Text style={{ color: active ? "#FFFFFF" : theme.colors.text, fontWeight: "700" }}>{route.name}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Card>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>{visibleRoute?.name ?? "Campus routes"}</Text>
          <Text style={[styles.headerCaption, { color: theme.colors.textMuted }]}>{visibleBuses.length} active buses, {visibleStations.length} stations</Text>
        </Card>

        <View style={[styles.mapFrame, { borderColor: theme.colors.border }]}>
          <MapView
            ref={mapReference}
            initialRegion={initialRegion}
            provider={PROVIDER_GOOGLE}
            showsCompass={false}
            showsMyLocationButton={false}
            showsUserLocation
            style={StyleSheet.absoluteFill}
          >
            {visibleRoute ? <Polyline coordinates={visibleRoute.polyline} strokeColor={visibleRoute.color} strokeWidth={5} /> : null}
            {visibleStations.map((station) => (
              <Marker
                key={station.id}
                coordinate={{ latitude: station.latitude, longitude: station.longitude }}
                title={station.name}
                description={station.address}
              />
            ))}
            {visibleBuses.map((bus) => (
              <AnimatedBusMarker bus={bus} key={bus.busId} />
            ))}
          </MapView>

          <Pressable
            onPress={() => {
              refresh().catch(() => undefined);
              if (location && mapReference.current) {
                mapReference.current.animateToRegion(initialRegion, 600);
              }
            }}
            style={[styles.fab, { backgroundColor: theme.colors.primary }]}
          >
            <MaterialCommunityIcons color="#FFFFFF" name="crosshairs-gps" size={22} />
          </Pressable>
        </View>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 14,
  },
  routeScroller: {
    flexGrow: 0,
  },
  routeScrollerContent: {
    gap: 10,
    paddingBottom: 4,
  },
  routeChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  headerCaption: {
    fontSize: 13,
  },
  mapFrame: {
    flex: 1,
    borderRadius: 28,
    borderWidth: 1,
    overflow: "hidden",
  },
  fab: {
    position: "absolute",
    right: 18,
    bottom: 18,
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
});
