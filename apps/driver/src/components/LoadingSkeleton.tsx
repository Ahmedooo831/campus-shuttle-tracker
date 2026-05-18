import React from "react";
import { StyleSheet, View } from "react-native";

import { useAppTheme } from "../context/ThemeContext";

export const LoadingSkeleton = ({ height = 90 }: { height?: number }) => {
  const { theme } = useAppTheme();
  return <View style={[styles.skeleton, { height, backgroundColor: theme.colors.primarySoft }]} />;
};

const styles = StyleSheet.create({
  skeleton: {
    borderRadius: 24,
  },
});
