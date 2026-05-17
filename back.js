// =======================================
// HAVEN ADMIN DASHBOARD INTERACTIONS
// Premium Luxury Dashboard JavaScript
// =======================================

// ================================
// HEADER SCROLL EFFECT
// ================================

const header = document.querySelector(".site-header");

window.addEventListener("scroll", () => {
  if (window.scrollY > 40) {
    header.classList.add("scrolled");
  } else {
    header.classList.remove("scrolled");
  }
});

// ================================
// TOAST NOTIFICATION SYSTEM
// ================================

const toast = document.getElementById("ad-toast");

function showToast(message) {
  toast.textContent = message;

  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// ================================
// LUXURY COUNTER ANIMATION
// ================================

const counters = document.querySelectorAll("[id='a-daily']");

counters.forEach((counter) => {
  const target = parseInt(counter.innerText);

  let count = 0;

  const updateCounter = () => {
    const increment = target / 40;

    if (count < target) {
      count += increment;

      counter.innerText = Math.ceil(count);

      requestAnimationFrame(updateCounter);
    } else {
      counter.innerText = target;
    }
  };

  updateCounter();
});

// ================================
// DASHBOARD REVEAL ANIMATION
// ================================

const glassCards = document.querySelectorAll(".glass");

glassCards.forEach((card, index) => {
  card.style.opacity = "0";
  card.style.transform = "translateY(50px)";

  setTimeout(() => {
    card.style.transition = "all 1s ease";

    card.style.opacity = "1";
    card.style.transform = "translateY(0px)";
  }, index * 120);
});

// ================================
// TABLE ROWS DEMO DATA
// ================================

const adminRows = document.getElementById("admin-rows");

const reservations = [
  {
    id: "#HV201",
    guest: "Alexander Reed",
    property: "Lakefront Villa",
    when: "May 18 • 7PM",
    status: "Pending",
  },

  {
    id: "#HV202",
    guest: "Sophia Laurent",
    property: "Skyline Penthouse",
    when: "May 20 • 5PM",
    status: "Approved",
  },

  {
    id: "#HV203",
    guest: "Daniel Morgan",
    property: "Private Estate",
    when: "May 22 • 8PM",
    status: "Pending",
  },
];

function renderReservations() {
  reservations.forEach((item) => {
    const row = document.createElement("tr");

    row.innerHTML = `

      <td>${item.id}</td>

      <td>${item.guest}</td>

      <td>${item.property}</td>

      <td>${item.when}</td>

      <td>
        <span class="status-tag">
          ${item.status}
        </span>
      </td>

      <td>

        <button class="btn btn-primary approve-btn">
          Approve
        </button>

      </td>

    `;

    adminRows.appendChild(row);
  });
}

renderReservations();

// ================================
// APPROVE BUTTONS
// ================================

document.addEventListener("click", (e) => {
  if (e.target.classList.contains("approve-btn")) {
    e.target.innerText = "Approved";

    e.target.style.background = "linear-gradient(135deg,#22c55e,#15803d)";

    showToast("Reservation approved successfully.");
  }
});

// ================================
// ANNOUNCEMENT BUTTON
// ================================

const announceBtn = document.getElementById("btn-announce");

announceBtn.addEventListener("click", () => {
  const message = document.getElementById("ann").value;

  if (message.trim() === "") {
    showToast("Please enter announcement.");

    return;
  }

  showToast("VIP announcement published.");

  document.getElementById("ann").value = "";
});

// ================================
// RECEIPT DEMO BUTTON
// ================================

const receiptBtn = document.getElementById("btn-receipt-demo");

receiptBtn.addEventListener("click", () => {
  showToast("Luxury receipt email sent.");
});

// ================================
// LOGOUT BUTTON
// ================================

const logoutBtn = document.getElementById("admin-logout");

logoutBtn.addEventListener("click", () => {
  showToast("Logging out...");

  setTimeout(() => {
    window.location.href = "index.html";
  }, 1500);
});

// ================================
// GLASS CARD 3D TILT EFFECT
// ================================

glassCards.forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();

    const x = e.clientX - rect.left;

    const y = e.clientY - rect.top;

    const rotateY = (x / rect.width - 0.5) * 12;

    const rotateX = (y / rect.height - 0.5) * -12;

    card.style.transform = `
      perspective(1000px)
      rotateX(${rotateX}deg)
      rotateY(${rotateY}deg)
      scale(1.02)
    `;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = `
      perspective(1000px)
      rotateX(0deg)
      rotateY(0deg)
      scale(1)
    `;
  });
});

// ================================
// FLOATING GOLD CURSOR GLOW
// ================================

const glow = document.createElement("div");

document.body.appendChild(glow);

Object.assign(glow.style, {
  width: "300px",
  height: "300px",
  position: "fixed",
  borderRadius: "50%",
  background: "radial-gradient(circle, rgba(244,201,107,0.12), transparent)",

  pointerEvents: "none",

  transform: "translate(-50%, -50%)",

  zIndex: "0",

  mixBlendMode: "screen",
});

// ======================================
// DESKTOP CURSOR GLOW ONLY
// ======================================

if (!isMobile) {
  const glow = document.createElement("div");

  document.body.appendChild(glow);

  Object.assign(glow.style, {
    width: "300px",
    height: "300px",
    position: "fixed",
    borderRadius: "50%",
    background: "radial-gradient(circle, rgba(244,201,107,0.12), transparent)",

    pointerEvents: "none",

    transform: "translate(-50%, -50%)",

    zIndex: "0",

    mixBlendMode: "screen",
  });

  window.addEventListener("mousemove", (e) => {
    glow.style.left = e.clientX + "px";

    glow.style.top = e.clientY + "px";
  });
}

// ================================
// AUTO-UPDATING ANALYTICS
// ================================

setInterval(() => {
  const analytics = document.getElementById("a-daily");

  let current = parseInt(analytics.innerText);

  analytics.innerText = current + 1;
}, 10000);

// ================================
// PREMIUM LOADING EFFECT
// ================================

window.addEventListener("load", () => {
  document.body.style.opacity = "0";

  setTimeout(() => {
    document.body.style.transition = "opacity 1.2s ease";

    document.body.style.opacity = "1";
  }, 100);
});
