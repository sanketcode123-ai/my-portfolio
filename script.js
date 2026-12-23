(() => {
  "use strict";

  const $ = (selector, root = document) =>
    root.querySelector(selector);

  const $$ = (selector, root = document) =>
    [...root.querySelectorAll(selector)];

  // Load icons
  const renderIcons = () => {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  };

  document.addEventListener("DOMContentLoaded", renderIcons);
  window.addEventListener("load", renderIcons);

  // Current year
  const year = $("#year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // Typing animation
  const typingText = $("#typingText");

  const roles = [
    "Python",
    "Machine Learning",
    "Data Analytics",
    "Artificial Intelligence"
  ];

  let roleIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function typeLoop() {
    if (
      !typingText ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      if (typingText) typingText.textContent = roles[0];
      return;
    }

    const current = roles[roleIndex];

    typingText.textContent = current.slice(0, charIndex);

    if (!deleting && charIndex < current.length) {
      charIndex++;
      setTimeout(typeLoop, 95);
    } else if (!deleting) {
      deleting = true;
      setTimeout(typeLoop, 1250);
    } else if (charIndex > 0) {
      charIndex--;
      setTimeout(typeLoop, 45);
    } else {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      setTimeout(typeLoop, 250);
    }
  }

  typeLoop();

  // Mobile navigation
  const menuToggle = $("#menuToggle");
  const navMenu = $("#navMenu");

  function closeMenu() {
    if (!menuToggle || !navMenu) return;

    navMenu.classList.remove("open");

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");

    menuToggle.innerHTML = '<i data-lucide="menu"></i>';

    renderIcons();
  }

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      const open = navMenu.classList.toggle("open");

      menuToggle.setAttribute("aria-expanded", String(open));

      menuToggle.setAttribute(
        "aria-label",
        open ? "Close navigation" : "Open navigation"
      );

      menuToggle.innerHTML = open
        ? '<i data-lucide="x"></i>'
        : '<i data-lucide="menu"></i>';

      renderIcons();
    });

    $$("a", navMenu).forEach(link => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        closeMenu();
      }
    });
  }

  // Dark and light theme
  const themeToggle = $("#themeToggle");

  try {
    if (localStorage.getItem("sanket-portfolio-theme") === "light") {
      document.body.classList.add("light-theme");
    }
  } catch (_) {}

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      document.body.classList.toggle("light-theme");

      const theme = document.body.classList.contains("light-theme")
        ? "light"
        : "dark";

      try {
        localStorage.setItem("sanket-portfolio-theme", theme);
      } catch (_) {}
    });
  }

  // Scroll reveal animation
  const revealItems = $$(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealItems.forEach(item => {
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(item => {
      item.classList.add("visible");
    });
  }

  // Scroll progress
  const progress = $("#scrollProgress");
  const backTop = $("#backToTop");

  const navLinks = $$(".nav-links a");
  const sections = $$("main section[id]");

  let scrollQueued = false;

  function updateScroll() {
    const max =
      document.documentElement.scrollHeight - window.innerHeight;

    if (progress) {
      progress.style.width =
        `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
    }

    if (backTop) {
      backTop.classList.toggle("show", window.scrollY > 500);
    }

    scrollQueued = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollQueued) {
        requestAnimationFrame(updateScroll);
        scrollQueued = true;
      }
    },
    { passive: true }
  );

  updateScroll();

  // Back to top button
  if (backTop) {
    backTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    });
  }

  // Active navigation section
  if ("IntersectionObserver" in window) {
    const activeObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            navLinks.forEach(link => {
              link.classList.toggle(
                "active",
                link.getAttribute("href") === `#${entry.target.id}`
              );
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sections.forEach(section => {
      activeObserver.observe(section);
    });
  }

  // 3D portrait tilt
  const portrait = $("#portraitCard");

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (
    portrait &&
    window.matchMedia("(hover:hover) and (pointer:fine)").matches &&
    !reduceMotion
  ) {
    portrait.addEventListener("pointermove", event => {
      const rect = portrait.getBoundingClientRect();

      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;

      portrait.style.transform =
        `rotateY(${-8 + x * 12}deg) rotateX(${3 - y * 10}deg)`;
    });

    portrait.addEventListener("pointerleave", () => {
      portrait.style.transform = "rotateY(-8deg) rotateX(3deg)";
    });
  }

  // Background particles
  const canvas = $("#particleCanvas");

  const ctx =
    canvas && canvas.getContext
      ? canvas.getContext("2d")
      : null;

  if (canvas && ctx && !reduceMotion) {
    let width = 0;
    let height = 0;
    let particles = [];

    const makeParticles = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(55, Math.floor(width / 24));

      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.5 + 0.4,
        speed: Math.random() * 0.22 + 0.06,
        alpha: Math.random() * 0.45 + 0.12
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach(p => {
        p.y -= p.speed;

        if (p.y < -5) {
          p.y = height + 5;
          p.x = Math.random() * width;
        }

        ctx.beginPath();

        ctx.arc(
          p.x,
          p.y,
          p.r,
          0,
          Math.PI * 2
        );

        ctx.fillStyle = `rgba(255,65,75,${p.alpha})`;

        ctx.fill();
      });

      requestAnimationFrame(draw);
    };

    makeParticles();

    window.addEventListener("resize", makeParticles, {
      passive: true
    });

    draw();
  }
})();

/* ================================
   CERTIFICATES SECTION ANIMATION
================================ */

document.addEventListener("DOMContentLoaded", function () {

    const certificateCards = document.querySelectorAll(".certificate-card");

    const observer = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("show");
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.2
        }
    );

    certificateCards.forEach(function (card) {
        observer.observe(card);
    });

});

/* ================================
   CERTIFICATE PDF OPEN
================================ */

function openCertificate(fileName) {
    window.open(fileName, "_blank");
}
