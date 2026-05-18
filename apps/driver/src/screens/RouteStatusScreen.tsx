import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { Card } from "../components/Card";
import { Screen } from "../components/Screen";
import { useAppTheme } from "../context/ThemeContext";
import { useTrip } from "../context/TripContext";

export const RouteStatusScreen = () => {
  const { theme } = useAppTheme();
  const { activeTrip, assignedBus, assignedRoutes, connectionState, queueSize, session } = useTrip();
  const route = assignedRoutes.find((item) => item.id === (session?.routeId ?? activeTrip?.routeId));

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Trip status</Text>

        <Card>
          <View style={styles.rowBetween}>
            <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>Connection</Text>
            <Text style={[styles.metricValue, { color: connectionState === "online" ? theme.colors.success : theme.colors.warning }]}>{connectionState}</Text>
          </View>
          <View style={styles.rowBetween}>
            <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>Queued payloads</Text>
            <Text style={[styles.metricValue, { color: theme.colors.text }]}>{queueSize}</Text>
          </View>
          <View style={styles.rowBetween}>
            <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>Bus</Text>
            <Text style={[styles.metricValue, { color: theme.colors.text }]}>{assignedBus?.label ?? "Unassigned"}</Text>
          </View>
        </Card>

        <Card>
          <Text style={[styles.metricTitle, { color: theme.colors.text }]}>Route progress</Text>
          {route?.stationIds.map((stationId, index) => (
            <View key={stationId} style={styles.stationRow}>
              <View style={styles.stationIndex}><Text style={styles.stationIndexText}>{index + 1}</Text></View>
              <Text style={[styles.metricLabel, { color: theme.colors.text }]}>{stationId}</Text>
            </View>
          ))}
        </Card>

        <Card>
          <Text style={[styles.metricTitle, { color: theme.colors.text }]}>Sync details</Text>
          <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>Trip id: {session?.tripId ?? activeTrip?.id ?? "n/a"}</Text>
          <Text style={[styles.metricLabel, { color: theme.colors.textMuted }]}>Delay tracking: {activeTrip?.delayMinutes ?? 0} minute(s)</Text>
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
  title: {
    fontSize: 28,
    fontWeight: "800",
  },
  metricTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  metricLabel: {
    fontSize: 14,
    lineHeight: 20,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: "800",
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  stationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stationIndex: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "#2667FF",
    alignItems: "center",
    justifyContent: "center",
  },
  stationIndexText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
});
