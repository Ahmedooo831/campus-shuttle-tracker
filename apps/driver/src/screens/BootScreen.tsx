import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

export const BootScreen = () => {
  return (
    <View style={styles.container}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>D</Text>
      </View>
      <Text style={styles.title}>Campus Shuttle Driver</Text>
      <Text style={styles.subtitle}>Securely sharing route telemetry with students and dispatch.</Text>
      <ActivityIndicator color="#8FB5FF" size="large" style={styles.loader} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#071124",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  badge: {
    width: 82,
    height: 82,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2667FF",
    marginBottom: 20,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "800",
  },
  title: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "800",
  },
  subtitle: {
    color: "#B7C7E5",
    marginTop: 12,
    textAlign: "center",
  },
  loader: {
    marginTop: 28,
  },
});
