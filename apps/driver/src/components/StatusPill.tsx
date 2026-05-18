import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useAppTheme } from "../context/ThemeContext";

export const StatusPill = ({ label, online }: { label: string; online: boolean }) => {
  const { theme } = useAppTheme();
  return (
    <View
      style={[
        styles.pill,
        {
          backgroundColor: online ? `${theme.colors.success}22` : `${theme.colors.warning}22`,
        },
      ]}
    >
      <Text style={{ color: online ? theme.colors.success : theme.colors.warning, fontWeight: "700", fontSize: 12 }}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  pill: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
});
