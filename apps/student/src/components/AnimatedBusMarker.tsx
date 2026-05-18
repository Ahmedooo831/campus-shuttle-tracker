import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useEffect, useMemo, useRef } from "react";
import { StyleSheet, Text, View } from "react-native";
import { AnimatedRegion, Callout, Marker } from "react-native-maps";

import { formatMinutes } from "@campus-shuttle/domain";
import { useAppTheme } from "../context/ThemeContext";
import type { ResolvedBusView } from "../types/app";

export const AnimatedBusMarker = ({ bus }: { bus: ResolvedBusView }) => {
  const { theme } = useAppTheme();
  const etaValues = useMemo(() => Object.values(bus.etaLookup), [bus.etaLookup]);
  const nextEta = etaValues.length ? Math.min(...etaValues) : 5;

  const coordinate = useRef(
    new AnimatedRegion({
      latitude: bus.coordinates.latitude,
      longitude: bus.coordinates.longitude,
      latitudeDelta: 0,
      longitudeDelta: 0,
    }),
  ).current;

  useEffect(() => {
    coordinate
      .timing({
        toValue: {
          latitude: bus.coordinates.latitude,
          longitude: bus.coordinates.longitude,
          latitudeDelta: 0,
          longitudeDelta: 0,
        },
        duration: 2400,
        useNativeDriver: false,
      } as never)
      .start();
  }, [bus.coordinates.latitude, bus.coordinates.longitude, coordinate]);

  return (
    <Marker.Animated coordinate={coordinate as never} anchor={{ x: 0.5, y: 0.5 }}>
      <View style={[styles.marker, { backgroundColor: bus.routeColor, opacity: bus.online ? 1 : 0.6 }]}>
        <MaterialCommunityIcons color="#FFFFFF" name="bus-side" size={18} />
      </View>
      <Callout tooltip>
        <View style={[styles.callout, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}> 
          <Text style={[styles.title, { color: theme.colors.text }]}>{bus.label}</Text>
          <Text style={[styles.row, { color: theme.colors.textMuted }]}>{bus.driverName}</Text>
          <Text style={[styles.row, { color: theme.colors.textMuted }]}>{bus.routeName}</Text>
          <Text style={[styles.row, { color: theme.colors.textMuted }]}>Current station: {bus.currentStationName ?? "En route"}</Text>
          <Text style={[styles.row, { color: theme.colors.textMuted }]}>Next ETA: {formatMinutes(nextEta)}</Text>
          <Text style={[styles.row, { color: theme.colors.textMuted }]}>Occupancy: {bus.occupancyLabel}</Text>
        </View>
      </Callout>
    </Marker.Animated>
  );
};

const styles = StyleSheet.create({
  marker: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  callout: {
    width: 240,
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    gap: 4,
  },
  title: {
    fontWeight: "800",
    fontSize: 16,
  },
  row: {
    fontSize: 13,
  },
});
