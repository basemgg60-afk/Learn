import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "./firebase";
import { PathId } from "@/types";

export interface CloudProgress {
  displayName?: string;
  email?: string;
  currentPath: PathId | null;
  xp: number;
  level: number;
  streak: number;
  completedLessons: string[];
  badges: string[];
  lastActive?: unknown;
  updatedAt?: unknown;
}

export async function loadUserProgress(uid: string): Promise<CloudProgress | null> {
  if (!isFirebaseConfigured || !db) return null;
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return snap.data() as CloudProgress;
}

export async function saveUserProgress(
  uid: string,
  data: Partial<CloudProgress> & { displayName?: string; email?: string }
) {
  if (!isFirebaseConfigured || !db) return;
  const ref = doc(db, "users", uid);
  await setDoc(
    ref,
    {
      ...data,
      lastActive: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
