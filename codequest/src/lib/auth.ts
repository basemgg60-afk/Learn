import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  updateProfile,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import { auth, isFirebaseConfigured } from "./firebase";

const googleProvider = new GoogleAuthProvider();

export async function signUp(email: string, password: string, displayName: string) {
  if (!isFirebaseConfigured || !auth) {
    throw new Error("FIREBASE_NOT_CONFIGURED");
  }
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName) {
    await updateProfile(cred.user, { displayName });
  }
  return cred.user;
}

export async function signIn(email: string, password: string) {
  if (!isFirebaseConfigured || !auth) {
    throw new Error("FIREBASE_NOT_CONFIGURED");
  }
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function signInWithGoogle() {
  if (!isFirebaseConfigured || !auth) {
    throw new Error("FIREBASE_NOT_CONFIGURED");
  }
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signOut() {
  if (!auth) return;
  await firebaseSignOut(auth);
}

export function subscribeAuth(callback: (user: User | null) => void) {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export function getCurrentUser(): User | null {
  return auth?.currentUser ?? null;
}
