import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import Toast from "react-native-toast-message";

import { AppErrorBoundary } from "./src/components/AppErrorBoundary";
import { AuthProvider } from "./src/context/AuthContext";
import { ThemeProvider, useAppTheme } from "./src/context/ThemeContext";
import { TripProvider } from "./src/context/TripContext";
import { AppNavigator } from "./src/navigation/AppNavigator";
import "./src/services/backgroundTracking";

const Root = () => {
  const { theme } = useAppTheme();

  return (
    <NavigationContainer theme={theme.navigationTheme}>
      <StatusBar style={theme.isDark ? "light" : "dark"} />
      <AuthProvider>
        <TripProvider>
          <AppNavigator />
        </TripProvider>
      </AuthProvider>
      <Toast />
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AppErrorBoundary>
        <ThemeProvider>
          <Root />
        </ThemeProvider>
      </AppErrorBoundary>
    </SafeAreaProvider>
  );
}
