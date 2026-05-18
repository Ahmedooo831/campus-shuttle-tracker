import type { AppUser } from "@campus-shuttle/domain";
import { onAuthStateChanged, type User } from "firebase/auth";
import React, { createContext, useContext, useEffect, useState } from "react";
import Toast from "react-native-toast-message";

import { auth } from "../firebase/config";
import {
  ensureStudentRole,
  getUserProfile,
  loginStudent,
  logoutStudent,
  registerStudent,
  updateStudentProfile,
} from "../services/authService";

interface AuthContextValue {
  authUser: User | null;
  profile: AppUser | null;
  status: "loading" | "authenticated" | "unauthenticated";
  login: (email: string, password: string) => Promise<void>;
  register: (input: { email: string; password: string; fullName: string }) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  saveProfile: (updates: Partial<AppUser>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: React.PropsWithChildren) => {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AppUser | null>(null);
  const [status, setStatus] = useState<"loading" | "authenticated" | "unauthenticated">("loading");

  const refreshProfile = async () => {
    if (!auth.currentUser) {
      setProfile(null);
      setStatus("unauthenticated");
      return;
    }

    const userProfile = await getUserProfile(auth.currentUser.uid);
    setProfile(userProfile);
    setStatus(userProfile ? "authenticated" : "unauthenticated");
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (!user) {
        setProfile(null);
        setStatus("unauthenticated");
        return;
      }

      const studentProfile = await ensureStudentRole(user);
      if (!studentProfile) {
        Toast.show({
          type: "error",
          text1: "Access denied",
          text2: "This account is not registered as a student.",
        });
        await logoutStudent();
        setProfile(null);
        setStatus("unauthenticated");
        return;
      }

      setProfile(studentProfile);
      setStatus("authenticated");
    });

    return unsubscribe;
  }, []);

  const login = async (email: string, password: string) => {
    await loginStudent(email, password);
    await refreshProfile();
  };

  const register = async ({ email, password, fullName }: { email: string; password: string; fullName: string }) => {
    await registerStudent({ email, password, fullName });
    await refreshProfile();
  };

  const signOut = async () => {
    await logoutStudent();
    setProfile(null);
    setStatus("unauthenticated");
  };

  const saveProfile = async (updates: Partial<AppUser>) => {
    if (!auth.currentUser) {
      return;
    }

    await updateStudentProfile(auth.currentUser.uid, updates);
    await refreshProfile();
  };

  return (
    <AuthContext.Provider
      value={{
        authUser,
        profile,
        status,
        login,
        register,
        signOut,
        refreshProfile,
        saveProfile,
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
