import React, { useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import Toast from "react-native-toast-message";

import { Card } from "../components/Card";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { useAppTheme } from "../context/ThemeContext";
import { useTrip } from "../context/TripContext";

export const EndRouteScreen = () => {
  const { theme } = useAppTheme();
  const { activeTrip, endRoute, queueSize } = useTrip();
  const [loading, setLoading] = useState(false);

  const finish = async () => {
    try {
      setLoading(true);
      await endRoute();
      Toast.show({ type: "success", text1: "Trip ended", text2: "Students will now see the bus as offline." });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Unable to end trip",
        text2: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: theme.colors.text }]}>End active route</Text>
        <Card>
          <Text style={[styles.body, { color: theme.colors.textMuted }]}>This stops foreground and background GPS sharing, marks the trip complete in Firebase, and updates bus status for students and dispatch.</Text>
          <Text style={[styles.body, { color: theme.colors.textMuted }]}>Trip id: {activeTrip?.id ?? "n/a"}</Text>
          <Text style={[styles.body, { color: theme.colors.textMuted }]}>Queued payloads pending: {queueSize}</Text>
          <PrimaryButton label="Stop trip" loading={loading} onPress={finish} />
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
  body: {
    fontSize: 14,
    lineHeight: 22,
  },
});
