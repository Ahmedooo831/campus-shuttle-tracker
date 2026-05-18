import { onAuthStateChanged, type User } from "firebase/auth";
import React, { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";

import { auth } from "../firebase/config";
import { ensureAdminRole, getAdminProfile, loginAdmin, logoutAdmin } from "../services/adminService";

interface AdminProfile {
  id: string;
  role: string;
  fullName: string;
  email: string;
}

interface AdminAuthContextValue {
  user: User | null;
  profile: AdminProfile | null;
  status: "loading" | "authenticated" | "unauthenticated";
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(undefined);

export const AdminAuthProvider = ({ children }: React.PropsWithChildren) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [status, setStatus] = useState<"loading" | "authenticated" | "unauthenticated">("loading");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setProfile(null);
        setStatus("unauthenticated");
        return;
      }

      const adminProfile = await ensureAdminRole(nextUser);
      if (!adminProfile) {
        toast.error("This account is not authorized for admin access.");
        await logoutAdmin();
        setProfile(null);
        setStatus("unauthenticated");
        return;
      }

      setProfile(adminProfile);
      setStatus("authenticated");
    });

    return unsubscribe;
  }, []);

  const login = async (email: string, password: string) => {
    await loginAdmin(email, password);
    if (auth.currentUser) {
      const adminProfile = await getAdminProfile(auth.currentUser.uid);
      setProfile(adminProfile);
      setStatus(adminProfile ? "authenticated" : "unauthenticated");
    }
  };

  const logout = async () => {
    await logoutAdmin();
    setProfile(null);
    setStatus("unauthenticated");
  };

  return <AdminAuthContext.Provider value={{ user, profile, status, login, logout }}>{children}</AdminAuthContext.Provider>;
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider");
  }
  return context;
};
