import { formatRelativeTime } from "@campus-shuttle/domain";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { Card } from "../components/Card";
import { Screen } from "../components/Screen";
import { useStudentData } from "../context/DataContext";
import { useAppTheme } from "../context/ThemeContext";

export const NotificationsScreen = () => {
  const { theme } = useAppTheme();
  const { markAsRead, notifications } = useStudentData();

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Notifications</Text>
        {notifications.length === 0 ? (
          <Card>
            <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>No notifications available.</Text>
          </Card>
        ) : (
          notifications.map((notification) => (
            <Card key={notification.id} onPress={() => markAsRead(notification.id)}>
              <View style={styles.row}>
                <View style={[styles.dot, { backgroundColor: notification.read ? theme.colors.border : theme.colors.primary }]} />
                <View style={styles.meta}>
                  <Text style={[styles.itemTitle, { color: theme.colors.text }]}>{notification.title}</Text>
                  <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>{notification.body}</Text>
                  <Text style={[styles.timestamp, { color: theme.colors.textMuted }]}>{formatRelativeTime(notification.createdAt)}</Text>
                </View>
              </View>
            </Card>
          ))
        )}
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
  row: {
    flexDirection: "row",
    gap: 12,
  },
  meta: {
    flex: 1,
    gap: 6,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 20,
  },
  timestamp: {
    fontSize: 12,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 6,
  },
});
