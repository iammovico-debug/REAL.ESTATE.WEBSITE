import { firebaseEnabled } from "./firebase-init.js";
import { watchAuth, logoutUser, currentUser } from "./auth-service.js";
import {
  cancelDiningReservation,
  cancelPropertyReservation,
  getUserProfile,
  isAdmin,
  listFavoriteDishes,
  listFavoriteProperties,
  listMyDiningReservations,
  listMyPropertyReservations,
} from "../data-service.js";

const $ = (s) => document.querySelector(s);

function toast(m, t = "info") {
  const el = $("#d-toast");
  el.textContent = m;
  el.className = `toast show${t === "error" ? " error" : ""}`;
  setTimeout(() => el.classList.remove("show"), 3800);
}

function esc(s) {
  return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

async function load() {
  if (!firebaseEnabled) {
    $("#list-stays").textContent = "Configure Firebase in js/firebase-config.js to load live data.";
    $("#list-dining").textContent = "";
    return;
  }
  const u = currentUser();
  if (!u) {
    window.location.href = "index.html";
    return;
  }
  $("#dash-email").textContent = u.email || "";
  $("#dash-name").textContent = u.displayName || "Distinguished guest";
  if (u.photoURL) {
    $("#dash-avatar").src = u.photoURL;
    $("#dash-avatar").style.display = "block";
  }
  const profile = await getUserProfile(u.uid);
  $("#stat-points").textContent = String(profile?.loyaltyPoints ?? 0);
  $("#dash-tier").textContent = profile?.vipTier || "Member";

  if (await isAdmin(u.uid)) {
    $("#dash-admin-link").hidden = false;
  }

  const stays = await listMyPropertyReservations(u.uid);
  const activeStays = stays.filter((s) => s.status !== "cancelled");
  $("#stat-stays").textContent = String(activeStays.length);
  const host = $("#list-stays");
  host.innerHTML = "";
  if (!stays.length) host.innerHTML = "<p>No stays yet. Explore properties on the HAVEN home page.</p>";
  stays.forEach((s) => {
    const div = document.createElement("div");
    div.className = "row-line";
    const left = document.createElement("span");
    left.textContent = `${s.propertyId} · ${s.date || ""} ${s.time || ""} · ${s.guests || ""} guests`;
    const right = document.createElement("span");
    right.style.display = "flex";
    right.style.alignItems = "center";
    right.style.gap = "0.5rem";
    const status = document.createElement("span");
    status.textContent = s.status || "";
    right.appendChild(status);
    if (s.status !== "cancelled") {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-ghost";
      btn.style.padding = "0.35rem 0.65rem";
      btn.style.fontSize = "0.65rem";
      btn.textContent = "Cancel";
      btn.addEventListener("click", async () => {
        try {
          await cancelPropertyReservation(s.id);
          toast("Stay cancelled.");
          load();
        } catch (e) {
          toast(e.message || "Unable to cancel.", "error");
        }
      });
      right.appendChild(btn);
    }
    div.appendChild(left);
    div.appendChild(right);
    host.appendChild(div);
  });

  const dining = await listMyDiningReservations(u.uid);
  $("#stat-dining").textContent = String(dining.filter((d) => d.status !== "cancelled").length);
  const dh = $("#list-dining");
  dh.innerHTML = "";
  if (!dining.length) dh.innerHTML = "<p>No Apex reservations yet.</p>";
  dining.forEach((d) => {
    const div = document.createElement("div");
    div.className = "row-line";
    const left = document.createElement("span");
    left.textContent = `Apex · ${d.date || ""} ${d.time || ""} · ${d.guests || ""} guests`;
    const right = document.createElement("span");
    right.style.display = "flex";
    right.style.alignItems = "center";
    right.style.gap = "0.5rem";
    const status = document.createElement("span");
    status.textContent = d.status || "";
    right.appendChild(status);
    if (d.status !== "cancelled") {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-ghost";
      btn.style.padding = "0.35rem 0.65rem";
      btn.style.fontSize = "0.65rem";
      btn.textContent = "Cancel";
      btn.addEventListener("click", async () => {
        try {
          await cancelDiningReservation(d.id);
          toast("Dining reservation cancelled.");
          load();
        } catch (e) {
          toast(e.message || "Unable to cancel.", "error");
        }
      });
      right.appendChild(btn);
    }
    div.appendChild(left);
    div.appendChild(right);
    dh.appendChild(div);
  });

  const fd = await listFavoriteDishes(u.uid);
  const fp = await listFavoriteProperties(u.uid);
  $("#list-fav-dishes").innerHTML = fd.length
    ? `<strong>Dishes</strong><br/>${fd.map((x) => esc(x.dishName)).join(" · ")}`
    : "<span class='text-muted'>No saved dishes.</span>";
  $("#list-fav-props").innerHTML = fp.length
    ? `<strong>Residences</strong><br/>${fp.map((x) => esc(x.title)).join(" · ")}`
    : "<span class='text-muted'>No saved properties.</span>";
}

$("#btn-logout").addEventListener("click", async () => {
  await logoutUser();
  window.location.href = "index.html";
});

watchAuth((u) => {
  if (!firebaseEnabled) return;
  if (!u) window.location.href = "index.html";
  else load();
});
