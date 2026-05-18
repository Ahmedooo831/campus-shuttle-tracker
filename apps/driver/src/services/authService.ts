import type { DriverProfile } from "@campus-shuttle/domain";
import { signInWithEmailAndPassword, signOut, type User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

import { auth, db } from "../firebase/config";

export const loginDriver = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email.trim(), password);

export const logoutDriver = () => signOut(auth);

export const getDriverProfile = async (userId: string) => {
  const snapshot = await getDoc(doc(db, "drivers", userId));
  return snapshot.exists() ? ({ id: snapshot.id, ...snapshot.data() } as DriverProfile) : null;
};

export const ensureDriverRole = async (user: User) => {
  const profile = await getDriverProfile(user.uid);
  return profile ? profile : null;
};
