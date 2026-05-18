import { formatRelativeTime } from "@campus-shuttle/domain";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import MapView, { Polyline, PROVIDER_GOOGLE } from "react-native-maps";

import { Card } from "../components/Card";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { StatusPill } from "../components/StatusPill";
import { useAppTheme } from "../context/ThemeContext";
import { useTrip } from "../context/TripContext";
import { useCurrentLocation } from "../hooks/useCurrentLocation";
import type { DriverRootStackParamList } from "../navigation/types";

export const LiveSharingScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<DriverRootStackParamList>>();
  const { theme } = useAppTheme();
  const { activeTrip, assignedRoutes, connectionState, queueSize, session } = useTrip();
  const { location } = useCurrentLocation();

  const route = assignedRoutes.find((item) => item.id === (session?.routeId ?? activeTrip?.routeId));
  const region = location
    ? {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }
    : {
        latitude: 3.0742,
        longitude: 101.4993,
        latitudeDelta: 0.012,
        longitudeDelta: 0.012,
      };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Card>
          <View style={styles.rowBetween}>
            <View>
              <Text style={[styles.title, { color: theme.colors.text }]}>{route?.name ?? "Active route"}</Text>
              <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>Started {activeTrip ? formatRelativeTime(activeTrip.startedAt) : "just now"}</Text>
            </View>
            <StatusPill label={connectionState === "online" ? "Sharing live" : connectionState} online={connectionState === "online"} />
          </View>
          <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>Queued updates: {queueSize}</Text>
        </Card>

        <View style={[styles.mapFrame, { borderColor: theme.colors.border }]}>
          <MapView initialRegion={region} provider={PROVIDER_GOOGLE} showsUserLocation style={StyleSheet.absoluteFill}>
            {route ? <Polyline coordinates={route.polyline} strokeColor={route.color} strokeWidth={5} /> : null}
          </MapView>
        </View>

        <Card>
          <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>Background tracking remains active while the app is minimized, using a 5-second update interval and queued retries during outages.</Text>
          <PrimaryButton label="Route status" onPress={() => navigation.navigate("RouteStatus")} />
          <PrimaryButton label="End trip" onPress={() => navigation.navigate("EndRoute")} variant="secondary" />
        </Card>
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: {
    gap: 16,
    paddingBottom: 24,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 20,
  },
  mapFrame: {
    height: 320,
    borderRadius: 28,
    borderWidth: 1,
    overflow: "hidden",
  },
});
