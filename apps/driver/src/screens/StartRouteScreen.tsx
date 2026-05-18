import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Toast from "react-native-toast-message";

import { Card } from "../components/Card";
import { LoadingSkeleton } from "../components/LoadingSkeleton";
import { OfflineBanner } from "../components/OfflineBanner";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { useAuth } from "../context/AuthContext";
import { useAppTheme } from "../context/ThemeContext";
import { useTrip } from "../context/TripContext";

export const StartRouteScreen = () => {
  const { profile, signOut } = useAuth();
  const { theme } = useAppTheme();
  const { assignedBus, assignedRoutes, isOffline, loading, selectedRouteId, setSelectedRouteId, startRoute } = useTrip();
  const [submitting, setSubmitting] = useState(false);

  const start = async () => {
    try {
      setSubmitting(true);
      await startRoute();
      Toast.show({ type: "success", text1: "Route started", text2: "Location sharing is now active." });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Unable to start route",
        text2: error instanceof Error ? error.message : "Please review permissions and connectivity.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Welcome, {profile?.fullName?.split(" ")[0]}</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>Choose your assigned route, then start live GPS sharing.</Text>
        </View>

        {isOffline ? <OfflineBanner /> : null}

        {loading ? (
          <LoadingSkeleton height={220} />
        ) : (
          <>
            <Card>
              <Text style={[styles.label, { color: theme.colors.text }]}>Assigned bus</Text>
              <Text style={[styles.busTitle, { color: theme.colors.text }]}>{assignedBus?.label ?? "No bus assigned"}</Text>
              <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>{assignedBus?.licensePlate ?? "Contact dispatch to link a bus."}</Text>
            </Card>

            <Card>
              <Text style={[styles.label, { color: theme.colors.text }]}>Select route</Text>
              <View style={styles.stack}>
                {assignedRoutes.map((route) => (
                  <Pressable
                    key={route.id}
                    onPress={() => setSelectedRouteId(route.id)}
                    style={[
                      styles.routeCard,
                      {
                        borderColor: selectedRouteId === route.id ? route.color : theme.colors.border,
                        backgroundColor: selectedRouteId === route.id ? `${route.color}12` : theme.colors.surface,
                      },
                    ]}
                  >
                    <Text style={[styles.routeTitle, { color: theme.colors.text }]}>{route.name}</Text>
                    <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>{route.description}</Text>
                  </Pressable>
                ))}
              </View>
              <PrimaryButton label="Start trip" loading={submitting} onPress={start} />
            </Card>
          </>
        )}

        <PrimaryButton label="Sign out" onPress={() => signOut()} variant="secondary" />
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
  title: {
    fontSize: 28,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: "700",
  },
  busTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  stack: {
    gap: 10,
  },
  routeCard: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 4,
  },
  routeTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
});
