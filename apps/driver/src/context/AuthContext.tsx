import type { DriverProfile } from "@campus-shuttle/domain";
import { onAuthStateChanged, type User } from "firebase/auth";
import React, { createContext, useContext, useEffect, useState } from "react";
import Toast from "react-native-toast-message";

import { auth } from "../firebase/config";
import { ensureDriverRole, getDriverProfile, loginDriver, logoutDriver } from "../services/authService";

interface AuthContextValue {
  authUser: User | null;
  profile: DriverProfile | null;
  status: "loading" | "authenticated" | "unauthenticated";
  login: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: React.PropsWithChildren) => {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<DriverProfile | null>(null);
  const [status, setStatus] = useState<"loading" | "authenticated" | "unauthenticated">("loading");

  const refreshProfile = async () => {
    if (!auth.currentUser) {
      setProfile(null);
      setStatus("unauthenticated");
      return;
    }

    const nextProfile = await getDriverProfile(auth.currentUser.uid);
    setProfile(nextProfile);
    setStatus(nextProfile ? "authenticated" : "unauthenticated");
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (!user) {
        setProfile(null);
        setStatus("unauthenticated");
        return;
      }

      const driverProfile = await ensureDriverRole(user);
      if (!driverProfile) {
        Toast.show({
          type: "error",
          text1: "Access denied",
          text2: "This account is not registered as a driver.",
        });
        await logoutDriver();
        setProfile(null);
        setStatus("unauthenticated");
        return;
      }

      setProfile(driverProfile);
      setStatus("authenticated");
    });

    return unsubscribe;
  }, []);

  const login = async (email: string, password: string) => {
    await loginDriver(email, password);
    await refreshProfile();
  };

  const signOut = async () => {
    await logoutDriver();
    setProfile(null);
    setStatus("unauthenticated");
  };

  return (
    <AuthContext.Provider
      value={{
        authUser,
        profile,
        status,
        login,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
