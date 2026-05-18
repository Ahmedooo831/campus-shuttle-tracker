import type { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "Campus Shuttle Driver",
  slug: "campus-shuttle-driver",
  scheme: "campus-shuttle-driver",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/icon.png",
  userInterfaceStyle: "automatic",
  splash: {
    image: "./assets/splash-icon.png",
    resizeMode: "contain",
    backgroundColor: "#071124",
  },
  assetBundlePatterns: ["**/*"],
  android: {
    package: "com.campusshuttle.driver",
    adaptiveIcon: {
      foregroundImage: "./assets/adaptive-icon.png",
      backgroundColor: "#FFFFFF",
    },
    permissions: [
      "ACCESS_COARSE_LOCATION",
      "ACCESS_FINE_LOCATION",
      "ACCESS_BACKGROUND_LOCATION",
      "FOREGROUND_SERVICE",
      "FOREGROUND_SERVICE_LOCATION"
    ],
    config: {
      googleMaps: {
        apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? ""
      }
    }
  },
  plugins: [
    [
      "expo-location",
      {
        isAndroidBackgroundLocationEnabled: true,
        isAndroidForegroundServiceEnabled: true,
        locationAlwaysAndWhenInUsePermission: "Allow Campus Shuttle Driver to share location even when the app is minimized.",
        locationWhenInUsePermission: "Allow Campus Shuttle Driver to access your location while driving."
      }
    ]
  ],
};

export default config;
