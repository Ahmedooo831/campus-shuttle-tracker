import { MaterialCommunityIcons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";

import { useAuth } from "../context/AuthContext";
import { useAppTheme } from "../context/ThemeContext";
import { AuthScreen } from "../screens/AuthScreen";
import { BootScreen } from "../screens/BootScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { LiveMapScreen } from "../screens/LiveMapScreen";
import { NotificationsScreen } from "../screens/NotificationsScreen";
import { ProfileScreen } from "../screens/ProfileScreen";
import { RouteDetailsScreen } from "../screens/RouteDetailsScreen";
import type { StudentRootStackParamList, StudentTabParamList } from "./types";

const Tab = createBottomTabNavigator<StudentTabParamList>();
const Stack = createNativeStackNavigator<StudentRootStackParamList>();

const Tabs = () => {
  const { theme } = useAppTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          height: 68,
          paddingBottom: 10,
          paddingTop: 10,
        },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<keyof StudentTabParamList, keyof typeof MaterialCommunityIcons.glyphMap> = {
            Home: "view-dashboard-outline",
            LiveMap: "map-marker-path",
            Notifications: "bell-ring-outline",
            Profile: "account-circle-outline",
          };
          return <MaterialCommunityIcons color={color} name={icons[route.name]} size={size} />;
        },
      })}
    >
      <Tab.Screen component={HomeScreen} name="Home" />
      <Tab.Screen component={LiveMapScreen} name="LiveMap" options={{ title: "Live Map" }} />
      <Tab.Screen component={NotificationsScreen} name="Notifications" />
      <Tab.Screen component={ProfileScreen} name="Profile" />
    </Tab.Navigator>
  );
};

export const AppNavigator = () => {
  const { status } = useAuth();
  const { theme } = useAppTheme();

  if (status === "loading") {
    return <BootScreen />;
  }

  if (status === "unauthenticated") {
    return <AuthScreen />;
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.text,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <Stack.Screen component={Tabs} name="Tabs" options={{ headerShown: false }} />
      <Stack.Screen component={RouteDetailsScreen} name="RouteDetails" options={{ title: "Route Details" }} />
    </Stack.Navigator>
  );
};
