import React from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { useAppTheme } from "../context/ThemeContext";

export const Card = ({
  children,
  onPress,
}: React.PropsWithChildren<{ onPress?: () => void }>) => {
  const { theme } = useAppTheme();
  const Component = onPress ? Pressable : View;

  return (
    <Component
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          shadowColor: theme.isDark ? "#000000" : "#B7C7E5",
        },
      ]}
    >
      {children}
    </Component>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 18,
    gap: 10,
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 4,
  },
});
