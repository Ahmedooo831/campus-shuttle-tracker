import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import Toast from "react-native-toast-message";

import { AppErrorBoundary } from "./src/components/AppErrorBoundary";
import { AuthProvider } from "./src/context/AuthContext";
import { DataProvider } from "./src/context/DataContext";
import { ThemeProvider, useAppTheme } from "./src/context/ThemeContext";
import { AppNavigator } from "./src/navigation/AppNavigator";

const Root = () => {
  const { theme } = useAppTheme();

  return (
    <NavigationContainer theme={theme.navigationTheme}>
      <StatusBar style={theme.isDark ? "light" : "dark"} />
      <AuthProvider>
        <DataProvider>
          <AppNavigator />
        </DataProvider>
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
