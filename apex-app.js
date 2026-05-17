import { firebaseEnabled } from "./firebase-init.js";
import { watchAuth, register, login, currentUser } from "./auth-service.js";
import { createDiningReservation, listReviews, submitReview, toggleFavoriteDish } from "../data-service.js";
import { sendLuxuryEmail } from "../email-service.js";
import { initTiltCards } from "./luxury-3d.js";

const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];

function toast(msg, type = "info") {
  const t = $("#a-toast");
  t.textContent = msg;
  t.className = `toast show${type === "error" ? " error" : ""}`;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove("show"), 4000);
}

function openModal(b, m) {
  b.classList.add("show");
  m.classList.add("show");
  document.body.style.overflow = "hidden";
}
function closeModal(b, m) {
  b.classList.remove("show");
  m.classList.remove("show");
  document.body.style.overflow = "";
}

function requireAuth() {
  openModal($("#a-auth-back"), $("#a-auth-modal"));
  toast("Please sign in to continue.", "error");
}

function animateCounter(el, target, duration = 2000) {
  const start = performance.now();
  function frame(now) {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - (1 - p) ** 3;
    el.textContent = String(Math.round(target * eased));
    if (p < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function buildCarousel() {
  const track = $("#apex-carousel");
  if (!track) return;
  const items = [
    "“Food, plating, wine, service, and location were all absolutely wonderful.”",
    "“Classy place with great cocktails, friendly staff, quality quick bites.”",
    "“The Bar Room is a high-end restaurant that you can bring the whole family.”",
  ];
  const frag = document.createDocumentFragment();
  const make = (quote) => {
    const div = document.createElement("article");
    div.className = "glass review-card";
    div.style.minWidth = "min(340px, 88vw)";
    div.innerHTML = `<div class="stars-row">★★★★★</div><p>${quote}</p><span class="badge-verified">Verified Guest</span>`;
    return div;
  };
  items.forEach((q) => frag.appendChild(make(q)));
  track.appendChild(frag);
  track.appendChild(frag.cloneNode(true));
}

function setupMenuTabs() {
  const tabs = $$(".menu-tabs [data-cat]");
  const panels = $$(".menu-panel");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        t.classList.toggle("active", t === tab);
        t.setAttribute("aria-selected", String(t === tab));
      });
      const cat = tab.getAttribute("data-cat");
      panels.forEach((p) => {
        p.hidden = p.getAttribute("data-panel") !== cat;
      });
    });
  });
}

function setupAuth() {
  const bb = $("#a-auth-back");
  const bm = $("#a-auth-modal");
  $("#a-auth-close").addEventListener("click", () => closeModal(bb, bm));
  bb.addEventListener("click", () => closeModal(bb, bm));

  $("#apex-btn-auth").addEventListener("click", () => {
    if (currentUser()) window.location.href = "dashboard.html";
    else openModal(bb, bm);
  });
  $("#apex-btn-dash").addEventListener("click", () => {
    if (!currentUser()) {
      requireAuth();
      return;
    }
    window.location.href = "dashboard.html";
  });
  $$("[data-open-auth]").forEach((b) => b.addEventListener("click", () => openModal(bb, bm)));

  $$("[data-a-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.getAttribute("data-a-tab");
      $("#a-form-login").hidden = tab === "register";
      $("#a-form-register").hidden = tab !== "register";
      $("#a-auth-title").textContent = tab === "register" ? "Join Apex" : "Welcome back";
    });
  });

  $("#a-form-login").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!firebaseEnabled) return toast("Configure Firebase in js/firebase-config.js.", "error");
    try {
      await login({
        email: $("#a-lemail").value.trim(),
        password: $("#a-lpass").value,
        rememberMe: $("#a-lremember").checked,
      });
      closeModal(bb, bm);
      toast("Signed in. Your table awaits.");
      refreshAuthUi();
    } catch (err) {
      toast(err.message || "Sign in failed.", "error");
    }
  });

  $("#a-form-register").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!firebaseEnabled) return toast("Configure Firebase first.", "error");
    try {
      await register({
        email: $("#a-remail").value.trim(),
        password: $("#a-rpass").value,
        displayName: $("#a-rname").value.trim(),
      });
      closeModal(bb, bm);
      toast("Account created. Verify your email.");
      refreshAuthUi();
    } catch (err) {
      toast(err.message || "Registration failed.", "error");
    }
  });
}

function refreshAuthUi() {
  const u = currentUser();
  const wrap = $("#apex-review-form-wrap");
  if (wrap) wrap.hidden = !u;
  const hint = $("#apex-review-hint");
  if (hint) hint.style.display = u ? "none" : "";
  $("#apex-btn-auth").textContent = u ? "Lounge" : "Sign In";
}

function setupReservation() {
  const rb = $("#a-res-back");
  const rm = $("#a-res-modal");
  const openRes = () => {
    if (!currentUser()) {
      requireAuth();
      return;
    }
    openModal(rb, rm);
  };
  $("#btn-reserve-table").addEventListener("click", openRes);
  $("#fab-apex-reserve").addEventListener("click", openRes);
  $("#a-res-close").addEventListener("click", () => closeModal(rb, rm));
  rb.addEventListener("click", () => closeModal(rb, rm));

  $("#a-form-res").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!firebaseEnabled) return toast("Firebase required to save reservations.", "error");
    const u = currentUser();
    if (!u) return requireAuth();
    try {
      await createDiningReservation({
        userId: u.uid,
        guests: $("#a-guests").value,
        date: $("#a-date").value,
        time: $("#a-time").value,
        notes: $("#a-notes").value,
        venue: "apex",
        email: u.email,
      });
      await sendLuxuryEmail("templateReservation", {
        to_email: u.email,
        subject: "Apex Food — Reservation",
        message: `Table for ${$("#a-guests").value} on ${$("#a-date").value}`,
      });
      toast("Reservation requested. Confirmation by email.");
      closeModal(rb, rm);
      e.target.reset();
    } catch (err) {
      toast(err.message || "Could not save.", "error");
    }
  });
}

function setupFavorites() {
  $$("[data-fav-dish]").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      e.stopPropagation();
      const card = btn.closest("[data-dish]");
      if (!card) return;
      if (!currentUser()) {
        requireAuth();
        return;
      }
      if (!firebaseEnabled) return toast("Configure Firebase for favorites.", "error");
      const id = card.getAttribute("data-dish");
      const name = card.getAttribute("data-name");
      try {
        const on = await toggleFavoriteDish(currentUser().uid, id, name);
        toast(on ? "Saved to your lounge." : "Removed from favorites.");
      } catch (err) {
        toast(err.message || "Unable to save favorite.", "error");
      }
    });
  });
}

function setupOrderFood() {
  $("#btn-order-food").addEventListener("click", () => {
    if (!currentUser()) {
      requireAuth();
      return;
    }
    toast("Pickup order sent to concierge — you will receive an SMS confirmation.");
  });
}

function setupApexReviewForm() {
  $("#form-apex-review")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const u = currentUser();
    if (!u) return requireAuth();
    if (!firebaseEnabled) return toast("Firebase required.", "error");
    try {
      await submitReview({
        userId: u.uid,
        author: u.displayName || u.email,
        rating: Number($("#arating").value),
        text: $("#atext").value,
        venue: "apex",
      });
      e.target.reset();
      toast("Thank you — your Apex review is published.");
    } catch (err) {
      toast(err.message || "Submit failed.", "error");
    }
  });
}

function esc(s) {
  return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

async function hydrateApexReviews() {
  if (!firebaseEnabled) return;
  try {
    const rows = await listReviews("apex", 20);
    if (!rows.length) return;
    const host = $("#featured-reviews");
    if (!host) return;
    rows.slice(0, 6).forEach((r) => {
      const art = document.createElement("article");
      art.className = "glass review-card";
      const n = Math.min(5, Math.max(0, Math.round(Number(r.rating) || 0)));
      art.innerHTML = `<img src="https://ui-avatars.com/api/?name=${encodeURIComponent(
        r.author || "Guest"
      )}&background=1a1410&color=d4af37" alt="" width="48" height="48" style="border-radius:50%;margin-bottom:.5rem"/><div class="stars-row">${"★".repeat(
        n
      )}${"☆".repeat(5 - n)}</div><p><strong>${esc(r.author || "Guest")}</strong></p><p class="text-muted">${esc(r.text || "")}</p><span class="badge-verified">Verified Guest</span>`;
      host.prepend(art);
    });
  } catch {
    /* ignore */
  }
}

document.getElementById("ay").textContent = String(new Date().getFullYear());

watchAuth(() => refreshAuthUi());
setupMenuTabs();
setupAuth();
setupReservation();
setupFavorites();
setupOrderFood();
setupApexReviewForm();
buildCarousel();
hydrateApexReviews();
initTiltCards(document);

animateCounter($("#review-counter"), 2732);

$$(".reveal").forEach((el) => {
  new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("visible");
          obs.unobserve(en.target);
        }
      });
    },
    { threshold: 0.12 }
  ).observe(el);
});


