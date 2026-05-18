import { defaultSettings, type AppUser } from "@campus-shuttle/domain";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";

import { auth, db } from "../firebase/config";

const usersCollection = "users";

export const loginStudent = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email.trim(), password);

export const logoutStudent = () => signOut(auth);

export const getUserProfile = async (userId: string) => {
  const snapshot = await getDoc(doc(db, usersCollection, userId));
  return snapshot.exists() ? ({ id: snapshot.id, ...snapshot.data() } as AppUser) : null;
};

export const registerStudent = async ({
  email,
  password,
  fullName,
}: {
  email: string;
  password: string;
  fullName: string;
}) => {
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await setDoc(doc(db, usersCollection, credential.user.uid), {
    email: email.trim(),
    fullName: fullName.trim(),
    role: "student",
    universityId: "uni-main",
    notificationRadiusMeters: defaultSettings.nearStationRadiusMeters,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    createdServerAt: serverTimestamp(),
  });
  return credential;
};

export const updateStudentProfile = (userId: string, updates: Partial<AppUser>) =>
  updateDoc(doc(db, usersCollection, userId), {
    ...updates,
    updatedAt: new Date().toISOString(),
  });

export const ensureStudentRole = async (user: User) => {
  const profile = await getUserProfile(user.uid);
  return profile?.role === "student" ? profile : null;
};
