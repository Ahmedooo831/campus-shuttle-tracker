import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useAppTheme } from "../context/ThemeContext";

export const OfflineBanner = () => {
  const { theme } = useAppTheme();

  return (
    <View style={[styles.banner, { backgroundColor: `${theme.colors.warning}20`, borderColor: `${theme.colors.warning}55` }]}>
      <Text style={[styles.text, { color: theme.colors.warning }]}>Realtime data may be stale while the device is offline.</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  text: {
    fontSize: 13,
    fontWeight: "600",
  },
});
