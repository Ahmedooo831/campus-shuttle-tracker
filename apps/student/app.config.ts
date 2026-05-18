import type { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "Campus Shuttle Tracker",
  slug: "campus-shuttle-tracker-student",
  scheme: "campus-shuttle-student",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/icon.png",
  userInterfaceStyle: "automatic",
  splash: {
    image: "./assets/splash-icon.png",
    resizeMode: "contain",
    backgroundColor: "#0B1220",
  },
  assetBundlePatterns: ["**/*"],
  android: {
    package: "com.campusshuttle.student",
    adaptiveIcon: {
      foregroundImage: "./assets/adaptive-icon.png",
      backgroundColor: "#FFFFFF",
    },
    permissions: [
      "ACCESS_COARSE_LOCATION",
      "ACCESS_FINE_LOCATION",
      "POST_NOTIFICATIONS"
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
        locationWhenInUsePermission: "Allow Campus Shuttle Tracker to access your location while you use the map."
      }
    ],
    "expo-notifications"
  ],
  extra: {
    firebaseProjectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  },
};

export default config;
