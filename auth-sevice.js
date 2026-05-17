import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirebaseAuth } from "./firebase-init.js";
import { ensureUserProfile } from "./data-service.js";

function auth() {
  return getFirebaseAuth();
}

export function watchAuth(cb) {
  const a = auth();
  if (!a) {
    cb(null);
    return () => {};
  }
  return onAuthStateChanged(a, cb);
}

export async function register({ email, password, displayName }) {
  const a = auth();
  if (!a) throw new Error("Firebase is not configured. Update js/firebase-config.js.");
  const cred = await createUserWithEmailAndPassword(a, email, password);
  if (displayName) {
    await updateProfile(cred.user, { displayName });
  }
  await ensureUserProfile(cred.user.uid, email, displayName);
  await sendEmailVerification(cred.user);
  return cred.user;
}

export async function login({ email, password, rememberMe }) {
  const a = auth();
  if (!a) throw new Error("Firebase is not configured. Update js/firebase-config.js.");
  await setPersistence(a, rememberMe ? browserLocalPersistence : browserSessionPersistence);
  try {
    const cred = await signInWithEmailAndPassword(a, email, password);
    return cred.user;
  } catch (e) {
    if (e.code === "auth/user-not-found" || e.code === "auth/invalid-credential") {
      const err = new Error("No registered account matches these credentials. Please create an account first.");
      err.code = e.code;
      throw err;
    }
    throw e;
  }
}

export async function logoutUser() {
  const a = auth();
  if (!a) return;
  await signOut(a);
}

export async function forgotPassword(email) {
  const a = auth();
  if (!a) throw new Error("Firebase is not configured.");
  await sendPasswordResetEmail(a, email);
}

export function currentUser() {
  const a = auth();
  return a ? a.currentUser : null;
}
