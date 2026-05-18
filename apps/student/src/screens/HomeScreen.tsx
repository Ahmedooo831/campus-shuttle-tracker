import { formatRelativeTime } from "@campus-shuttle/domain";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { Card } from "../components/Card";
import { LoadingSkeleton } from "../components/LoadingSkeleton";
import { OfflineBanner } from "../components/OfflineBanner";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { StatusPill } from "../components/StatusPill";
import { useAuth } from "../context/AuthContext";
import { useStudentData } from "../context/DataContext";
import { useAppTheme } from "../context/ThemeContext";
import type { StudentRootStackParamList } from "../navigation/types";

export const HomeScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<StudentRootStackParamList>>();
  const { profile } = useAuth();
  const { theme } = useAppTheme();
  const { activeBuses, isOffline, loading, notifications, routes, selectedRouteId, setSelectedRouteId } = useStudentData();

  const selectedRoute = routes.find((route) => route.id === selectedRouteId) ?? routes[0];
  const routeBuses = activeBuses.filter((bus) => bus.routeId === selectedRoute?.id);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.greeting, { color: theme.colors.text }]}>Hi, {profile?.fullName?.split(" ")[0] ?? "Student"}</Text>
          <Text style={[styles.caption, { color: theme.colors.textMuted }]}>Choose a route and watch live vehicles move across campus.</Text>
        </View>

        {isOffline ? <OfflineBanner /> : null}

        {loading ? (
          <LoadingSkeleton height={180} />
        ) : (
          <Card>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Active routes</Text>
            {routes.map((route) => {
              const busesOnRoute = activeBuses.filter((bus) => bus.routeId === route.id);
              return (
                <Card key={route.id} onPress={() => setSelectedRouteId(route.id)}>
                  <View style={styles.routeRow}>
                    <View style={[styles.routeColor, { backgroundColor: route.color }]} />
                    <View style={styles.routeMeta}>
                      <Text style={[styles.routeTitle, { color: theme.colors.text }]}>{route.name}</Text>
                      <Text style={[styles.caption, { color: theme.colors.textMuted }]}>{route.description}</Text>
                    </View>
                  </View>
                  <View style={styles.routeFooter}>
                    <StatusPill label={busesOnRoute.some((bus) => bus.online) ? "Live" : "Standby"} online={busesOnRoute.some((bus) => bus.online)} />
                    <PrimaryButton label={selectedRouteId === route.id ? "Selected" : "Track route"} onPress={() => setSelectedRouteId(route.id)} variant={selectedRouteId === route.id ? "secondary" : "primary"} />
                  </View>
                </Card>
              );
            })}
          </Card>
        )}

        {selectedRoute ? (
          <Card>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>{selectedRoute.name} live buses</Text>
            {routeBuses.length === 0 ? (
              <Text style={[styles.caption, { color: theme.colors.textMuted }]}>No active buses are currently online for this route.</Text>
            ) : (
              routeBuses.map((bus) => (
                <Card key={bus.busId}>
                  <View style={styles.rowBetween}>
                    <View>
                      <Text style={[styles.routeTitle, { color: theme.colors.text }]}>{bus.label}</Text>
                      <Text style={[styles.caption, { color: theme.colors.textMuted }]}>{bus.driverName}</Text>
                    </View>
                    <StatusPill label={bus.online ? "Online" : "Offline"} online={bus.online} />
                  </View>
                  <Text style={[styles.caption, { color: theme.colors.textMuted }]}>Current stop: {bus.currentStationName ?? "En route"}</Text>
                  <Text style={[styles.caption, { color: theme.colors.textMuted }]}>Last update: {formatRelativeTime(bus.lastUpdated)}</Text>
                </Card>
              ))
            )}
            <PrimaryButton label="View route details" onPress={() => navigation.navigate("RouteDetails", { routeId: selectedRoute.id })} />
          </Card>
        ) : null}

        <Card>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Recent alerts</Text>
          {notifications.length === 0 ? (
            <Text style={[styles.caption, { color: theme.colors.textMuted }]}>No new alerts yet.</Text>
          ) : (
            notifications.slice(0, 3).map((notification) => (
              <View key={notification.id} style={styles.notificationRow}>
                <View style={[styles.dot, { backgroundColor: notification.read ? theme.colors.border : theme.colors.primary }]} />
                <View style={styles.routeMeta}>
                  <Text style={[styles.routeTitle, { color: theme.colors.text }]}>{notification.title}</Text>
                  <Text style={[styles.caption, { color: theme.colors.textMuted }]}>{notification.body}</Text>
                </View>
              </View>
            ))
          )}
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
  header: {
    gap: 8,
  },
  greeting: {
    fontSize: 30,
    fontWeight: "800",
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
  },
  caption: {
    fontSize: 13,
    lineHeight: 20,
  },
  routeRow: {
    flexDirection: "row",
    gap: 14,
  },
  routeColor: {
    width: 12,
    borderRadius: 999,
  },
  routeMeta: {
    flex: 1,
    gap: 4,
  },
  routeTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  routeFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  notificationRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 6,
  },
});
