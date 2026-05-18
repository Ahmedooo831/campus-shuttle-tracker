import React from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

export const BootScreen = () => {
  return (
    <View style={styles.container}>
      <View style={styles.brandMark}>
        <Text style={styles.brandInitial}>C</Text>
      </View>
      <Text style={styles.title}>Campus Shuttle Tracker</Text>
      <Text style={styles.subtitle}>Realtime campus mobility for every route.</Text>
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
  brandMark: {
    width: 86,
    height: 86,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2667FF",
    marginBottom: 20,
  },
  brandInitial: {
    fontSize: 38,
    color: "#FFFFFF",
    fontWeight: "800",
  },
  title: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "800",
  },
  subtitle: {
    color: "#B7C7E5",
    textAlign: "center",
    marginTop: 10,
  },
  loader: {
    marginTop: 28,
  },
});
