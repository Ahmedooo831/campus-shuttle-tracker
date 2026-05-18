import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";

import { useAuth } from "../context/AuthContext";
import { useAppTheme } from "../context/ThemeContext";
import { useTrip } from "../context/TripContext";
import { BootScreen } from "../screens/BootScreen";
import { EndRouteScreen } from "../screens/EndRouteScreen";
import { LiveSharingScreen } from "../screens/LiveSharingScreen";
import { LoginScreen } from "../screens/LoginScreen";
import { RouteStatusScreen } from "../screens/RouteStatusScreen";
import { StartRouteScreen } from "../screens/StartRouteScreen";
import type { DriverRootStackParamList } from "./types";

const Stack = createNativeStackNavigator<DriverRootStackParamList>();

const DriverWorkspaceNavigator = () => {
  const { theme } = useAppTheme();
  const { activeTrip, session } = useTrip();
  const hasActiveRoute = Boolean(session || activeTrip);

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.text,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      {hasActiveRoute ? (
        <>
          <Stack.Screen component={LiveSharingScreen} name="LiveSharing" options={{ title: "Live GPS Sharing" }} />
          <Stack.Screen component={RouteStatusScreen} name="RouteStatus" options={{ title: "Route Status" }} />
          <Stack.Screen component={EndRouteScreen} name="EndRoute" options={{ title: "End Route" }} />
        </>
      ) : (
        <Stack.Screen component={StartRouteScreen} name="StartRoute" options={{ title: "Start Route" }} />
      )}
    </Stack.Navigator>
  );
};

export const AppNavigator = () => {
  const { status } = useAuth();

  if (status === "loading") {
    return <BootScreen />;
  }

  if (status === "unauthenticated") {
    return <LoginScreen />;
  }

  return <DriverWorkspaceNavigator />;
};
