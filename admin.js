// ===============================
// HAVEN Luxury Real Estate Script
// ===============================

// NAVBAR SCROLL EFFECT
const navbar = document.querySelector("nav");

window.addEventListener("scroll", () => {
  if (window.scrollY > 80) {
    navbar.style.background = "rgba(0,0,0,0.85)";
    navbar.style.padding = "15px 8%";
    navbar.style.boxShadow = "0 5px 20px rgba(0,0,0,0.3)";
  } else {
    navbar.style.background = "rgba(0,0,0,0.4)";
    navbar.style.padding = "20px 8%";
    navbar.style.boxShadow = "none";
  }
});

// BUTTON ANIMATION
const buttons = document.querySelectorAll(".btn");

buttons.forEach((button) => {
  button.addEventListener("mouseenter", () => {
    button.style.transform = "scale(1.05)";
  });

  button.addEventListener("mouseleave", () => {
    button.style.transform = "scale(1)";
  });
});

// SMOOTH SCROLL
const navLinks = document.querySelectorAll(".nav-links a");

navLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();

    const targetId = link.getAttribute("href");

    if (targetId.startsWith("#")) {
      const targetSection = document.querySelector(targetId);

      window.scrollTo({
        top: targetSection.offsetTop - 80,
        behavior: "smooth",
      });
    }
  });
});

// PROPERTY CARD HOVER EFFECT
const propertyCards = document.querySelectorAll(".property-card");

propertyCards.forEach((card) => {
  card.addEventListener("mouseenter", () => {
    card.style.boxShadow = "0 20px 40px rgba(212,175,55,0.2)";
  });

  card.addEventListener("mouseleave", () => {
    card.style.boxShadow = "none";
  });
});

// CONTACT FORM
const form = document.querySelector("form");

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const inputs = form.querySelectorAll("input, textarea");

  let isEmpty = false;

  inputs.forEach((input) => {
    if (input.value.trim() === "") {
      isEmpty = true;
      input.style.border = "1px solid red";
    } else {
      input.style.border = "none";
    }
  });

  if (isEmpty) {
    alert("Please fill in all fields.");
  } else {
    alert("Inquiry sent successfully!");

    form.reset();
  }
});

// STATS COUNTER ANIMATION
const counters = document.querySelectorAll(".stat-box h3");

counters.forEach((counter) => {
  let start = 0;
  const target = parseInt(counter.innerText);

  const updateCounter = () => {
    start += target / 100;

    if (start < target) {
      counter.innerText = `${Math.floor(start)}+`;
      requestAnimationFrame(updateCounter);
    } else {
      counter.innerText = counter.dataset.original || counter.innerText;
    }
  };

  counter.dataset.original = counter.innerText;

  updateCounter();
});

// HERO TEXT ANIMATION
const heroTitle = document.querySelector(".hero h1");

heroTitle.style.opacity = "0";
heroTitle.style.transform = "translateY(40px)";

window.addEventListener("load", () => {
  setTimeout(() => {
    heroTitle.style.transition = "1s ease";
    heroTitle.style.opacity = "1";
    heroTitle.style.transform = "translateY(0)";
  }, 300);
});

// IMAGE ZOOM EFFECT
const propertyImages = document.querySelectorAll(".property-card img");

propertyImages.forEach((image) => {
  image.addEventListener("mouseenter", () => {
    image.style.transform = "scale(1.08)";
    image.style.transition = "0.5s";
  });

  image.addEventListener("mouseleave", () => {
    image.style.transform = "scale(1)";
  });
});

// CURRENT YEAR AUTO UPDATE
const footerText = document.querySelector("footer p");

const currentYear = new Date().getFullYear();

footerText.innerHTML = `© ${currentYear} HAVEN. All Rights Reserved.`;

// RANDOM PROPERTY PRICE COLOR
const prices = document.querySelectorAll(".price");

prices.forEach((price) => {
  price.addEventListener("click", () => {
    const colors = ["gold", "white", "#00ffcc", "#ff5e5e"];

    const randomColor =
      colors[Math.floor(Math.random() * colors.length)];

    price.style.color = randomColor;
  });
});

// BACK TO TOP BUTTON
const topButton = document.createElement("button");

topButton.innerHTML = "↑";

document.body.appendChild(topButton);

topButton.style.position = "fixed";
topButton.style.bottom = "30px";
topButton.style.right = "30px";
topButton.style.padding = "15px 18px";
topButton.style.border = "none";
topButton.style.borderRadius = "50%";
topButton.style.background = "#d4af37";
topButton.style.color = "black";
topButton.style.fontSize = "20px";
topButton.style.cursor = "pointer";
topButton.style.display = "none";
topButton.style.zIndex = "999";

// SHOW BUTTON ON SCROLL
window.addEventListener("scroll", () => {
  if (window.scrollY > 300) {
    topButton.style.display = "block";
  } else {
    topButton.style.display = "none";
  }
});

// SCROLL TO TOP
topButton.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
});
