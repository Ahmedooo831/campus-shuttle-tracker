import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";

import { useAppTheme } from "../context/ThemeContext";

export const PrimaryButton = ({
  label,
  onPress,
  disabled,
  loading,
  variant = "primary",
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: "primary" | "secondary";
}) => {
  const { theme } = useAppTheme();
  const isSecondary = variant === "secondary";

  return (
    <Pressable
      disabled={disabled || loading}
      onPress={onPress}
      style={[
        styles.button,
        {
          backgroundColor: isSecondary ? theme.colors.primarySoft : theme.colors.primary,
          opacity: disabled ? 0.5 : 1,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isSecondary ? theme.colors.primary : "#FFFFFF"} />
      ) : (
        <Text style={[styles.label, { color: isSecondary ? theme.colors.primary : "#FFFFFF" }]}>{label}</Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  label: {
    fontWeight: "700",
    fontSize: 16,
  },
});
