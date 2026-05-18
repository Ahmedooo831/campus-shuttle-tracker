import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Toast from "react-native-toast-message";

import { Card } from "../components/Card";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { TextField } from "../components/TextField";
import { useAuth } from "../context/AuthContext";
import { useStudentData } from "../context/DataContext";
import { useAppTheme } from "../context/ThemeContext";

export const ProfileScreen = () => {
  const { profile, saveProfile, signOut } = useAuth();
  const { routes, stations } = useStudentData();
  const { mode, setMode, theme } = useAppTheme();
  const [fullName, setFullName] = useState(profile?.fullName ?? "");
  const [selectedRouteId, setSelectedRouteId] = useState(profile?.preferredRouteId ?? routes[0]?.id);
  const [selectedStationId, setSelectedStationId] = useState(profile?.preferredStationId);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setFullName(profile?.fullName ?? "");
    setSelectedRouteId(profile?.preferredRouteId ?? routes[0]?.id);
    setSelectedStationId(profile?.preferredStationId);
  }, [profile?.fullName, profile?.preferredRouteId, profile?.preferredStationId, routes]);

  const visibleStations = stations.filter((station) => station.routeId === selectedRouteId);

  const saveChanges = async () => {
    try {
      setLoading(true);
      await saveProfile({
        fullName,
        preferredRouteId: selectedRouteId,
        preferredStationId: selectedStationId,
      });
      Toast.show({ type: "success", text1: "Profile updated" });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Unable to save profile",
        text2: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Profile & settings</Text>

        <Card>
          <TextField autoCapitalize="words" label="Full name" onChangeText={setFullName} value={fullName} />
          <Text style={[styles.label, { color: theme.colors.text }]}>Theme mode</Text>
          <View style={styles.chipRow}>
            {(["system", "light", "dark"] as const).map((item) => (
              <Pressable
                key={item}
                onPress={() => setMode(item)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: item === mode ? theme.colors.primary : theme.colors.surface,
                    borderColor: item === mode ? theme.colors.primary : theme.colors.border,
                  },
                ]}
              >
                <Text style={{ color: item === mode ? "#FFFFFF" : theme.colors.text, fontWeight: "700", textTransform: "capitalize" }}>{item}</Text>
              </Pressable>
            ))}
          </View>
        </Card>

        <Card>
          <Text style={[styles.label, { color: theme.colors.text }]}>Preferred route</Text>
          <View style={styles.stack}>
            {routes.map((route) => (
              <Pressable
                key={route.id}
                onPress={() => setSelectedRouteId(route.id)}
                style={[
                  styles.selection,
                  {
                    borderColor: selectedRouteId === route.id ? route.color : theme.colors.border,
                    backgroundColor: selectedRouteId === route.id ? `${route.color}12` : theme.colors.surface,
                  },
                ]}
              >
                <Text style={{ color: theme.colors.text, fontWeight: "700" }}>{route.name}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={[styles.label, { color: theme.colors.text }]}>Approach notification stop</Text>
          <View style={styles.stack}>
            {visibleStations.map((station) => (
              <Pressable
                key={station.id}
                onPress={() => setSelectedStationId(station.id)}
                style={[
                  styles.selection,
                  {
                    borderColor: selectedStationId === station.id ? theme.colors.primary : theme.colors.border,
                    backgroundColor: selectedStationId === station.id ? theme.colors.primarySoft : theme.colors.surface,
                  },
                ]}
              >
                <Text style={{ color: theme.colors.text, fontWeight: "700" }}>{station.name}</Text>
              </Pressable>
            ))}
          </View>
          <PrimaryButton label="Save preferences" loading={loading} onPress={saveChanges} />
        </Card>

        <Card>
          <Text style={[styles.label, { color: theme.colors.text }]}>Account</Text>
          <Text style={[styles.meta, { color: theme.colors.textMuted }]}>{profile?.email}</Text>
          <PrimaryButton label="Sign out" onPress={() => signOut()} variant="secondary" />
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
  label: {
    fontSize: 15,
    fontWeight: "700",
  },
  chipRow: {
    flexDirection: "row",
    gap: 10,
  },
  chip: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 12,
  },
  stack: {
    gap: 10,
  },
  selection: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  meta: {
    fontSize: 13,
  },
});
