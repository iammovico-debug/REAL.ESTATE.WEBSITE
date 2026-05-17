import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

export const firebaseEnabled =
  Boolean(firebaseConfig.apiKey) &&
  !String(firebaseConfig.apiKey).includes("REPLACE") &&
  Boolean(firebaseConfig.projectId) &&
  !String(firebaseConfig.projectId).includes("REPLACE");

let app;
let auth;
let db;

export function getFirebaseApp() {
  if (!firebaseEnabled) return null;
  if (!getApps().length) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApps()[0];
  }
  return app;
}

export function getFirebaseAuth() {
  if (!firebaseEnabled) return null;
  const a = getFirebaseApp();
  if (!a) return null;
  if (!auth) auth = getAuth(a);
  return auth;
}

export function getDb() {
  if (!firebaseEnabled) return null;
  const a = getFirebaseApp();
  if (!a) return null;
  if (!db) db = getFirestore(a);
  return db;
}
