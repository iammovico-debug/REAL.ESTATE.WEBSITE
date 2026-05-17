import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getDb } from "./js/firebase-init.js";

function dbOrThrow() {
  const d = getDb();
  if (!d) throw new Error("Firebase is not configured. Update js/firebase-config.js.");
  return d;
}

const COL = {
  users: "users",
  propertyReservations: "propertyReservations",
  diningReservations: "diningReservations",
  reviews: "reviews",
  favoritesDishes: "favoriteDishes",
  favoritesProperties: "favoriteProperties",
  availability: "propertyAvailability",
  adminLogs: "adminLogs",
};

export async function ensureUserProfile(uid, email, displayName) {
  const ref = doc(dbOrThrow(), COL.users, uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      email,
      displayName: displayName || "",
      role: "client",
      loyaltyPoints: 0,
      vipTier: "Member",
      createdAt: serverTimestamp(),
    });
  }
  return ref;
}

export async function getUserProfile(uid) {
  const d = getDb();
  if (!d) return null;
  const snap = await getDoc(doc(d, COL.users, uid));
  return snap.exists() ? snap.data() : null;
}

export async function isAdmin(uid) {
  const p = await getUserProfile(uid);
  return p && p.role === "admin";
}

export function subscribeAvailability(propertyId, cb) {
  const d = getDb();
  if (!d) {
    cb({ slots: ["Morning", "Afternoon", "Evening"] });
    return () => {};
  }
  const ref = doc(d, COL.availability, propertyId);
  return onSnapshot(ref, (snap) => {
    cb(snap.exists() ? snap.data() : { slots: ["Morning", "Afternoon", "Evening"] });
  });
}

export async function createPropertyReservation(data) {
  return addDoc(collection(dbOrThrow(), COL.propertyReservations), {
    ...data,
    status: "pending",
    createdAt: serverTimestamp(),
  });
}

export async function listMyPropertyReservations(uid) {
  const qy = query(collection(dbOrThrow(), COL.propertyReservations), where("userId", "==", uid), limit(80));
  const snap = await getDocs(qy);
  const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  rows.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  return rows;
}

export async function cancelPropertyReservation(id) {
  await updateDoc(doc(dbOrThrow(), COL.propertyReservations, id), {
    status: "cancelled",
    updatedAt: serverTimestamp(),
  });
}

export async function cancelDiningReservation(id) {
  await updateDoc(doc(dbOrThrow(), COL.diningReservations, id), {
    status: "cancelled",
    updatedAt: serverTimestamp(),
  });
}

export async function createDiningReservation(data) {
  return addDoc(collection(dbOrThrow(), COL.diningReservations), {
    ...data,
    status: "requested",
    createdAt: serverTimestamp(),
  });
}

export async function listMyDiningReservations(uid) {
  const qy = query(collection(dbOrThrow(), COL.diningReservations), where("userId", "==", uid), limit(80));
  const snap = await getDocs(qy);
  const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  rows.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  return rows;
}

export async function submitReview({ userId, author, rating, text, venue }) {
  return addDoc(collection(dbOrThrow(), COL.reviews), {
    userId,
    author,
    rating,
    text,
    venue: venue || "haven",
    verified: !!userId,
    createdAt: serverTimestamp(),
  });
}

export async function listReviews(venue = "haven", max = 24) {
  try {
    const qy = query(collection(dbOrThrow(), COL.reviews), where("venue", "==", venue), limit(max));
    const snap = await getDocs(qy);
    const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    rows.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    return rows;
  } catch {
    return [];
  }
}

export async function toggleFavoriteDish(uid, dishId, dishName) {
  const ref = doc(dbOrThrow(), COL.favoritesDishes, `${uid}_${dishId}`);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    await deleteDoc(ref);
    return false;
  }
  await setDoc(ref, { uid, dishId, dishName, savedAt: serverTimestamp() });
  return true;
}

export async function listFavoriteDishes(uid) {
  const qy = query(collection(dbOrThrow(), COL.favoritesDishes), where("uid", "==", uid));
  const snap = await getDocs(qy);
  return snap.docs.map((d) => d.data());
}

export async function toggleFavoriteProperty(uid, propertyId, title) {
  const ref = doc(dbOrThrow(), COL.favoritesProperties, `${uid}_${propertyId}`);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    await deleteDoc(ref);
    return false;
  }
  await setDoc(ref, { uid, propertyId, title, savedAt: serverTimestamp() });
  return true;
}

export async function listFavoriteProperties(uid) {
  const qy = query(collection(dbOrThrow(), COL.favoritesProperties), where("uid", "==", uid));
  const snap = await getDocs(qy);
  return snap.docs.map((d) => d.data());
}

/** Admin: list pending property reservations */
export async function adminListPropertyReservations(status = "pending") {
  const qy = query(collection(dbOrThrow(), COL.propertyReservations), where("status", "==", status), limit(120));
  const snap = await getDocs(qy);
  const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  rows.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  return rows;
}

export async function adminUpdateReservationStatus(id, status) {
  await updateDoc(doc(dbOrThrow(), COL.propertyReservations, id), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function adminLog(action, meta) {
  await addDoc(collection(dbOrThrow(), COL.adminLogs), {
    action,
    meta,
    at: serverTimestamp(),
  });
}
