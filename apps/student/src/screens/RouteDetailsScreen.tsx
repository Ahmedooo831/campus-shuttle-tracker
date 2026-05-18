import { formatMinutes } from "@campus-shuttle/domain";
import { useRoute } from "@react-navigation/native";
import type { RouteProp } from "@react-navigation/native";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { Card } from "../components/Card";
import { Screen } from "../components/Screen";
import { useStudentData } from "../context/DataContext";
import { useAppTheme } from "../context/ThemeContext";
import type { StudentRootStackParamList } from "../navigation/types";

export const RouteDetailsScreen = () => {
  const routeParams = useRoute<RouteProp<StudentRootStackParamList, "RouteDetails">>();
  const { theme } = useAppTheme();
  const { activeBuses, routes, stations } = useStudentData();

  const route = routes.find((item) => item.id === routeParams.params.routeId);
  const routeStations = stations
    .filter((station) => station.routeId === route?.id)
    .sort((left, right) => left.order - right.order);
  const liveBus = activeBuses.find((bus) => bus.routeId === route?.id && bus.online);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {route ? (
          <>
            <Card>
              <View style={styles.routeHeader}>
                <View style={[styles.swatch, { backgroundColor: route.color }]} />
                <View style={styles.routeMeta}>
                  <Text style={[styles.title, { color: theme.colors.text }]}>{route.name}</Text>
                  <Text style={[styles.caption, { color: theme.colors.textMuted }]}>{route.description}</Text>
                </View>
              </View>
              <Text style={[styles.caption, { color: theme.colors.textMuted }]}>Route code {route.code} • {routeStations.length} stops</Text>
            </Card>

            <Card>
              <Text style={[styles.title, { color: theme.colors.text }]}>Stations and ETAs</Text>
              {routeStations.map((station, index) => (
                <View key={station.id} style={styles.stationRow}>
                  <View style={styles.stationIndex}>
                    <Text style={styles.stationIndexText}>{index + 1}</Text>
                  </View>
                  <View style={styles.routeMeta}>
                    <Text style={[styles.stationTitle, { color: theme.colors.text }]}>{station.name}</Text>
                    <Text style={[styles.caption, { color: theme.colors.textMuted }]}>{station.address}</Text>
                  </View>
                  <Text style={[styles.stationEta, { color: theme.colors.primary }]}>{liveBus ? formatMinutes(liveBus.etaLookup[station.id] ?? station.etaOffsetMinutes) : `${station.etaOffsetMinutes} min`}</Text>
                </View>
              ))}
            </Card>
          </>
        ) : (
          <Card>
            <Text style={[styles.title, { color: theme.colors.text }]}>Route not found</Text>
            <Text style={[styles.caption, { color: theme.colors.textMuted }]}>The selected route is no longer available.</Text>
          </Card>
        )}
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: {
    gap: 16,
    paddingBottom: 24,
  },
  routeHeader: {
    flexDirection: "row",
    gap: 14,
    alignItems: "flex-start",
  },
  swatch: {
    width: 16,
    borderRadius: 999,
    alignSelf: "stretch",
  },
  routeMeta: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
  },
  stationTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  caption: {
    fontSize: 13,
    lineHeight: 19,
  },
  stationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stationIndex: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: "#2667FF",
    alignItems: "center",
    justifyContent: "center",
  },
  stationIndexText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  stationEta: {
    fontWeight: "800",
  },
});
