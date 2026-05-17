import { firebaseEnabled } from "./firebase-init.js";
import { watchAuth, register, login, forgotPassword, currentUser } from "./auth-service.js";
import {
  createPropertyReservation,
  listReviews,
  submitReview,
  subscribeAvailability,
} from "../data-service.js";
import { sendLuxuryEmail } from "../email-service.js";
import { startDepositCheckout } from "./payments.js";
import { initHavenWebGL, initTiltCards } from "./luxury-3d.js";

const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

function toast(message, type = "info") {
  const t = $("#toast");
  t.textContent = message;
  t.className = `toast show${type === "error" ? " error" : ""}`;
  clearTimeout(toast._id);
  toast._id = setTimeout(() => t.classList.remove("show"), 4200);
}

window.addEventListener("haven:toast", (e) => {
  toast(e.detail.message, e.detail.type || "info");
});

function openModal(backdrop, modal) {
  backdrop.classList.add("show");
  modal.classList.add("show");
  document.body.style.overflow = "hidden";
}

function closeModal(backdrop, modal) {
  backdrop.classList.remove("show");
  modal.classList.remove("show");
  document.body.style.overflow = "";
}

function requireAuthModal() {
  openModal($("#auth-backdrop"), $("#auth-modal"));
  toast("Please sign in or create a HAVEN account to continue.", "error");
}

let availabilityUnsub = () => {};

function setupBookingModal() {
  const bd = $("#booking-backdrop");
  const bm = $("#booking-modal");
  $("#booking-close").addEventListener("click", () => {
    availabilityUnsub();
    closeModal(bd, bm);
  });
  bd.addEventListener("click", () => {
    availabilityUnsub();
    closeModal(bd, bm);
  });

  $$("[data-open-booking]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!currentUser()) {
        requireAuthModal();
        return;
      }
      $("#booking-property-label").textContent =
        "Select a residence from featured cards or proceed with general request.";
      $("#bproperty").value = "general";
      $("#booking-availability").textContent = "";
      availabilityUnsub();
      availabilityUnsub = subscribeAvailability("general", (data) => {
        const slots = data.slots?.length ? data.slots.join(" · ") : "Real-time slots appear when Firestore is configured.";
        $("#booking-availability").textContent = `Availability: ${slots}`;
      });
      openModal(bd, bm);
    });
  });

  $$(".property-card").forEach((card) => {
    card.addEventListener("click", () => {
      if (!currentUser()) {
        requireAuthModal();
        return;
      }
      const id = card.getAttribute("data-property");
      const title = card.getAttribute("data-title");
      $("#bproperty").value = id;
      $("#booking-property-label").textContent = title;
      availabilityUnsub();
      availabilityUnsub = subscribeAvailability(id, (data) => {
        const slots = data.slots?.length ? data.slots.join(" · ") : "Flexible concierge scheduling.";
        $("#booking-availability").textContent = `Live windows: ${slots}`;
      });
      openModal(bd, bm);
    });
  });

  $("#form-property-booking").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!firebaseEnabled) {
      toast("Configure Firebase in js/firebase-config.js to save reservations.", "error");
      return;
    }
    const u = currentUser();
    if (!u) {
      requireAuthModal();
      return;
    }
    try {
      await createPropertyReservation({
        userId: u.uid,
        propertyId: $("#bproperty").value,
        guests: $("#bguests").value,
        date: $("#bdate").value,
        time: $("#btime").value,
        notes: $("#bnotes").value,
        email: u.email,
      });
      await sendLuxuryEmail("templateReservation", {
        to_email: u.email,
        subject: "HAVEN — Reservation received",
        message: `Property ${$("#bproperty").value} on ${$("#bdate").value}`,
      });
      toast("Reservation requested. A concierge will confirm shortly.");
      closeModal($("#booking-backdrop"), $("#booking-modal"));
      $("#form-property-booking").reset();
    } catch (err) {
      toast(err.message || "Unable to save reservation.", "error");
    }
  });

  $("#btn-deposit").addEventListener("click", () => startDepositCheckout({}));
}

function setupAuthModal() {
  const bd = $("#auth-backdrop");
  const m = $("#auth-modal");
  const close = () => closeModal(bd, m);

  $("#auth-close").addEventListener("click", close);
  bd.addEventListener("click", close);

  $("#btn-header-auth").addEventListener("click", () => {
    if (currentUser()) {
      window.location.href = "dashboard.html";
    } else {
      openModal(bd, m);
    }
  });

  $$("[data-open-auth]").forEach((el) => {
    el.addEventListener("click", () => {
      const mode = el.getAttribute("data-mode") || "login";
      openModal(bd, m);
      setAuthTab(mode === "register" ? "register" : "login");
    });
  });

  function setAuthTab(tab) {
    const loginForm = $("#form-login");
    const regForm = $("#form-register");
    if (tab === "register") {
      loginForm.hidden = true;
      regForm.hidden = false;
      $("#auth-title").textContent = "Join HAVEN";
    } else {
      loginForm.hidden = false;
      regForm.hidden = true;
      $("#auth-title").textContent = "Welcome back";
    }
  }

  $$("#auth-modal [data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => setAuthTab(btn.getAttribute("data-tab")));
  });

  $("#form-login").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!firebaseEnabled) {
      toast("Add your Firebase keys in js/firebase-config.js to enable authentication.", "error");
      return;
    }
    try {
      await login({
        email: $("#lemail").value.trim(),
        password: $("#lpass").value,
        rememberMe: $("#lremember").checked,
      });
      close();
      toast("Signed in. Welcome to HAVEN.");
      refreshUserUi();
    } catch (err) {
      toast(err.message || "Unable to sign in.", "error");
    }
  });

  $("#form-register").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!firebaseEnabled) {
      toast("Configure Firebase to register.", "error");
      return;
    }
    try {
      await register({
        email: $("#remail").value.trim(),
        password: $("#rpass").value,
        displayName: $("#rname").value.trim(),
      });
      await sendLuxuryEmail("templateRegistration", {
        to_email: $("#remail").value.trim(),
        subject: "Welcome to HAVEN",
        message: "Your private lounge is ready.",
      });
      close();
      toast("Account created. Verify your email for full security.");
      refreshUserUi();
    } catch (err) {
      toast(err.message || "Registration failed.", "error");
    }
  });

  $("#btn-forgot").addEventListener("click", async () => {
    const email = $("#lemail").value.trim();
    if (!email) {
      toast("Enter your email above first.", "error");
      return;
    }
    if (!firebaseEnabled) {
      toast("Firebase not configured.", "error");
      return;
    }
    try {
      await forgotPassword(email);
      await sendLuxuryEmail("templatePasswordReset", {
        to_email: email,
        subject: "Password reset",
        message: "Reset link sent.",
      });
      toast("Password reset email sent.");
    } catch {
      toast("Unable to send reset email.", "error");
    }
  });
}

function refreshUserUi() {
  const u = currentUser();
  const btn = $("#btn-header-auth");
  if (u) {
    btn.textContent = "Lounge";
    $("#haven-review-form-wrap").hidden = false;
    $("#haven-review-login-hint").style.display = "none";
  } else {
    btn.textContent = "Sign In";
    $("#haven-review-form-wrap").hidden = true;
    $("#haven-review-login-hint").style.display = "";
  }
}

async function hydrateReviews() {
  const host = $("#haven-reviews-host");
  if (!host || !firebaseEnabled) return;
  try {
    const rows = await listReviews("haven", 12);
    if (!rows.length) return;
    host.innerHTML = "";
    rows.forEach((r) => {
      const art = document.createElement("article");
      art.className = "glass review-card reveal visible";
      const n = Math.min(5, Math.max(0, Math.round(Number(r.rating) || 0)));
      const stars = `${"★".repeat(n)}${"☆".repeat(5 - n)}`;
      art.innerHTML = `<div class="stars-row">${stars}</div><p>${escapeHtml(r.text || "")}</p><span class="badge-verified">✶ Verified Guest</span>`;
      host.appendChild(art);
    });
  } catch {
    /* keep static */
  }
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function setupReviewForm() {
  const form = $("#form-haven-review");
  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const u = currentUser();
    if (!u) {
      requireAuthModal();
      return;
    }
    if (!firebaseEnabled) {
      toast("Configure Firebase to submit reviews.", "error");
      return;
    }
    try {
      await submitReview({
        userId: u.uid,
        author: u.displayName || u.email,
        rating: Number($("#hrating").value),
        text: $("#htext").value,
        venue: "haven",
      });
      form.reset();
      toast("Thank you — your review is live.");
      hydrateReviews();
    } catch (err) {
      toast(err.message || "Could not submit review.", "error");
    }
  });
}

function setupContact() {
  $("#form-contact")?.addEventListener("submit", (e) => {
    e.preventDefault();
    toast("Thank you. A HAVEN advisor will respond within one business day.");
    e.target.reset();
  });
}

function setupNav() {
  const header = $("#site-header");
  window.addEventListener(
    "scroll",
    () => {
      header.classList.toggle("scrolled", window.scrollY > 24);
    },
    { passive: true }
  );

  const drawer = $("#mobile-drawer");
  const burger = $("#btn-burger");
  burger?.addEventListener("click", () => {
    const open = drawer.classList.toggle("open");
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    drawer.setAttribute("aria-hidden", String(!open));
  });
  drawer?.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      drawer.classList.remove("open");
      burger.classList.remove("open");
    });
  });

  $("#btn-dashboard")?.addEventListener("click", () => {
    if (!currentUser()) {
      requireAuthModal();
      return;
    }
    window.location.href = "dashboard.html";
  });

  $$("[data-require-auth]").forEach((el) => {
    el.addEventListener("click", (ev) => {
      if (!currentUser()) {
        ev.preventDefault();
        requireAuthModal();
      }
    });
  });

  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href").slice(1);
      const target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
}

function setupReveal() {
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) en.target.classList.add("visible");
      });
    },
    { threshold: 0.12 }
  );
  $$(".reveal").forEach((el) => obs.observe(el));
}

document.getElementById("y").textContent = String(new Date().getFullYear());

watchAuth((user) => {
  refreshUserUi();
  if (user && !user.emailVerified) {
    toast("Verify your email to unlock VIP confirmations.", "info");
  }
});

setupNav();
setupAuthModal();
setupBookingModal();
setupReviewForm();
setupContact();
setupReveal();
hydrateReviews();
initHavenWebGL();
initTiltCards(document);

if (!firebaseEnabled) {
  toast("Demo mode: add Firebase keys in js/firebase-config.js for live auth & data.");
}
