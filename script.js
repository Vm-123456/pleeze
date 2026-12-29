const menuButton = document.querySelector(".menu-btn");
const mobileMenu = document.querySelector(".mobile-menu");
const themeToggle = document.querySelector(".theme-toggle");
const themePreference = window.matchMedia("(prefers-color-scheme: dark)");

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const nextTheme = theme === "dark" ? "light" : "dark";
  themeToggle.setAttribute("aria-label", `Switch to ${nextTheme} mode`);
  themeToggle.setAttribute("title", `Switch to ${nextTheme} mode`);
}

applyTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");

themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("peelz-theme", nextTheme);
  applyTheme(nextTheme);
});

themePreference.addEventListener("change", (event) => {
  if (!localStorage.getItem("peelz-theme")) {
    applyTheme(event.matches ? "dark" : "light");
  }
});

menuButton.addEventListener("click", () => {
  const open = menuButton.classList.toggle("active");
  mobileMenu.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
});

document.querySelectorAll(".mobile-menu a").forEach((link) => {
  link.addEventListener("click", () => {
    menuButton.classList.remove("active");
    mobileMenu.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((element, index) => {
  element.style.transitionDelay = `${Math.min(index % 3, 2) * 80}ms`;
  revealObserver.observe(element);
});

if (window.matchMedia("(pointer: fine)").matches) {
  document.querySelectorAll("[data-tilt]").forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `rotateY(${x * 7}deg) rotateX(${y * -7}deg) translateZ(4px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "rotateY(0deg) rotateX(0deg) translateZ(0)";
    });
  });
}

const carousel = document.querySelector(".product-carousel");
const carouselGrid = carousel?.querySelector(".product-grid");
const carouselCards = carouselGrid ? [...carouselGrid.querySelectorAll(".product-card")] : [];
const dotsContainer = carousel?.querySelector(".carousel-dots");
let carouselIndex = 0;
let carouselTimer;

function visibleCardCount() {
  if (window.innerWidth <= 620) return 1;
  if (window.innerWidth <= 900) return 2;
  return 3;
}

function maxCarouselIndex() {
  return Math.max(0, carouselCards.length - visibleCardCount());
}

function updateCarousel() {
  if (!carouselGrid || !carouselCards.length) return;
  carouselIndex = Math.min(carouselIndex, maxCarouselIndex());
  const gap = 22;
  const cardWidth = carouselCards[0].getBoundingClientRect().width;
  carouselGrid.style.transform = `translateX(-${carouselIndex * (cardWidth + gap)}px)`;
  dotsContainer?.querySelectorAll(".carousel-dot").forEach((dot, index) => {
    dot.classList.toggle("active", index === carouselIndex);
  });
}

function moveCarousel(direction) {
  const nextIndex = carouselIndex + direction;
  carouselIndex = nextIndex > maxCarouselIndex() ? 0 : nextIndex < 0 ? maxCarouselIndex() : nextIndex;
  updateCarousel();
}

if (carousel && dotsContainer) {
  for (let index = 0; index <= maxCarouselIndex(); index += 1) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "carousel-dot";
    dot.setAttribute("aria-label", `Go to product slide ${index + 1}`);
    dot.addEventListener("click", () => {
      carouselIndex = index;
      updateCarousel();
      restartCarouselTimer();
    });
    dotsContainer.appendChild(dot);
  }

  carousel.querySelector(".carousel-prev").addEventListener("click", () => {
    moveCarousel(-1);
    restartCarouselTimer();
  });
  carousel.querySelector(".carousel-next").addEventListener("click", () => {
    moveCarousel(1);
    restartCarouselTimer();
  });

  function restartCarouselTimer() {
    clearInterval(carouselTimer);
    carouselTimer = setInterval(() => moveCarousel(1), 4200);
  }

  window.addEventListener("resize", updateCarousel);
  restartCarouselTimer();
  updateCarousel();
}

const valuesCarousel = document.querySelector(".values-carousel");
const valuesRail = valuesCarousel?.querySelector(".value-grid");
const valuesDots = valuesCarousel?.querySelector(".values-dots");
let valuesIndex = 0;
let valuesTimer;
let valuesAnimating = false;

if (valuesCarousel && valuesRail && valuesDots) {
  const originalCards = [...valuesRail.querySelectorAll(".value-card")];
  originalCards.forEach((card) => {
    const clone = card.cloneNode(true);
    clone.classList.remove("reveal", "visible");
    clone.setAttribute("aria-hidden", "true");
    valuesRail.appendChild(clone);
  });

  function valuesStepSize() {
    return valuesRail.querySelector(".value-card").getBoundingClientRect().width + 20;
  }

  function updateValuesDots() {
    valuesDots.querySelectorAll(".carousel-dot").forEach((dot, index) => {
      dot.classList.toggle("active", index === valuesIndex % originalCards.length);
    });
  }

  function animateValuesTo(targetIndex, resetAtEnd) {
    if (valuesAnimating) return;
    if (targetIndex === valuesIndex && !resetAtEnd) return;
    valuesAnimating = true;
    valuesIndex = targetIndex;
    updateValuesDots();
    valuesRail.style.transition = "transform .65s cubic-bezier(.22,.75,.22,1)";
    valuesRail.style.transform = `translateX(-${valuesIndex * valuesStepSize()}px)`;

    const finish = (event) => {
      if (event.target !== valuesRail || event.propertyName !== "transform") return;
      valuesRail.removeEventListener("transitionend", finish);
      if (resetAtEnd) {
        valuesRail.style.transition = "none";
        valuesRail.style.transform = "translateX(0)";
        valuesIndex = 0;
        updateValuesDots();
      }
      valuesAnimating = false;
    };
    valuesRail.addEventListener("transitionend", finish);
  }

  function moveValuesCarousel(direction) {
    if (valuesAnimating) return;
    if (direction > 0) {
      const nextIndex = valuesIndex + 1;
      animateValuesTo(nextIndex, nextIndex === originalCards.length);
    } else if (valuesIndex === 0) {
      valuesRail.style.transition = "none";
      valuesRail.style.transform = `translateX(-${originalCards.length * valuesStepSize()}px)`;
      valuesRail.getBoundingClientRect();
      valuesIndex = originalCards.length;
      updateValuesDots();
      animateValuesTo(originalCards.length - 1, false);
    } else {
      animateValuesTo(valuesIndex - 1, false);
    }
  }

  originalCards.forEach((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "carousel-dot";
    dot.setAttribute("aria-label", `Go to principle ${index + 1}`);
    dot.addEventListener("click", () => {
      if (valuesAnimating) return;
      animateValuesTo(index, false);
      restartValuesTimer();
    });
    valuesDots.appendChild(dot);
  });

  function restartValuesTimer() {
    clearInterval(valuesTimer);
    valuesTimer = setInterval(() => moveValuesCarousel(1), 4200);
  }

  valuesCarousel.querySelector(".values-prev").addEventListener("click", () => {
    moveValuesCarousel(-1);
    restartValuesTimer();
  });
  valuesCarousel.querySelector(".values-next").addEventListener("click", () => {
    moveValuesCarousel(1);
    restartValuesTimer();
  });
  window.addEventListener("resize", () => {
    valuesRail.style.transition = "none";
    valuesRail.style.transform = "translateX(0)";
    valuesIndex = 0;
    updateValuesDots();
  });
  updateValuesDots();
  restartValuesTimer();
}
