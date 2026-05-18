import React from "react";
import { SafeAreaView, ScrollView, StyleSheet, View } from "react-native";

import { useAppTheme } from "../context/ThemeContext";

export const Screen = ({
  children,
  scroll = false,
}: React.PropsWithChildren<{ scroll?: boolean }>) => {
  const { theme } = useAppTheme();
  const content = scroll ? (
    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  ) : (
    <View style={styles.content}>{children}</View>
  );

  return <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>{content}</SafeAreaView>;
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    gap: 16,
  },
  content: {
    flex: 1,
    padding: 20,
  },
});
