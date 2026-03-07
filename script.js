document.addEventListener("DOMContentLoaded", () => {
  // Initialize Feather Icons
  if (typeof feather !== "undefined") {
    feather.replace();
  }

  // Theme Toggle Logic
  const themeToggleBtn = document.getElementById("theme-toggle");
  const iconSun = document.querySelector(".icon-sun");
  const iconMoon = document.querySelector(".icon-moon");
  const htmlEl = document.documentElement;

  // Check saved theme or default to dark
  const savedTheme = localStorage.getItem("theme") || "dark";

  function setTheme(theme) {
    if (theme === "light") {
      htmlEl.setAttribute("data-theme", "light");
      iconSun.style.display = "none";
      iconMoon.style.display = "block";
      localStorage.setItem("theme", "light");
    } else {
      htmlEl.removeAttribute("data-theme");
      iconSun.style.display = "block";
      iconMoon.style.display = "none";
      localStorage.setItem("theme", "dark");
    }
  }

  // Initialize theme
  setTheme(savedTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const currentTheme =
        htmlEl.getAttribute("data-theme") === "light" ? "light" : "dark";
      setTheme(currentTheme === "light" ? "dark" : "light");
    });
  }

  // 1. Navbar Scroll Effect
  const navbar = document.querySelector(".navbar");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  });

  // Mobile Menu Toggle
  const hamburger = document.querySelector(".hamburger");
  const navLinks = document.querySelector(".nav-links");

  if (hamburger) {
    hamburger.addEventListener("click", () => {
      navLinks.classList.toggle("active");

      // Animate hamburger lines
      const lines = hamburger.querySelectorAll(".line");
      if (navLinks.classList.contains("active")) {
        lines[0].style.transform = "translateY(8px) rotate(45deg)";
        lines[1].style.opacity = "0";
        lines[2].style.transform = "translateY(-8px) rotate(-45deg)";
      } else {
        lines[0].style.transform = "none";
        lines[1].style.opacity = "1";
        lines[2].style.transform = "none";
      }
    });
  }

  // 2. Intersection Observer for scroll animations
  const observerOptions = {
    root: null,
    rootMargin: "0px",
    threshold: 0.15,
  };

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const element = entry.target;
        const delay = element.getAttribute("data-delay") || 0;

        setTimeout(() => {
          element.classList.add("is-visible");

          // Trigger SVG animation when stats become visible
          if (element.querySelector(".circle")) {
            element.querySelector(".circle").style.animation =
              "progress 2s ease-out forwards";
          }
        }, delay);

        obs.unobserve(element);
      }
    });
  }, observerOptions);

  const animatedElements = document.querySelectorAll("[data-animate]");
  animatedElements.forEach((el) => observer.observe(el));

  // 3. Interactive Buttery Smooth 3D tilt effect on main card
  const mainCard = document.querySelector(".main-card");
  if (mainCard) {
    const tiltWrapper = mainCard.parentElement; // Stable hit-area wrapper
    tiltWrapper.style.perspective = "1000px";

    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;
    const easing = 0.08;

    // The continuous render loop: handles both moving to mouse and returning to flat
    const renderTilt = () => {
      currentX += (targetX - currentX) * easing;
      currentY += (targetY - currentY) * easing;

      // Only update transform if there is rotation, else set exact 0s to prevent blur
      if (Math.abs(currentX) > 0.01 || Math.abs(currentY) > 0.01) {
        mainCard.style.transform = `perspective(1000px) rotateX(${currentX}deg) rotateY(${currentY}deg) scale3d(1.02, 1.02, 1.02)`;
      } else if (targetX === 0 && targetY === 0) {
        mainCard.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
        currentX = 0;
        currentY = 0;
      }

      requestAnimationFrame(renderTilt);
    };

    renderTilt();

    tiltWrapper.addEventListener("mousemove", (e) => {
      if (window.innerWidth > 1024) {
        const rect = tiltWrapper.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        // Calculate target rotation (-15 to 15 degrees max)
        targetX = ((y - centerY) / centerY) * -15;
        targetY = ((x - centerX) / centerX) * 15;
      }
    });

    tiltWrapper.addEventListener("mouseleave", () => {
      if (window.innerWidth > 1024) {
        // Let the math handle the smooth return! No CSS transitions needed
        targetX = 0;
        targetY = 0;
      }
    });

    // Reset on window resize
    window.addEventListener("resize", () => {
      if (window.innerWidth <= 1024) {
        mainCard.style.transform = "none";
        targetX = 0;
        targetY = 0;
        currentX = 0;
        currentY = 0;
      }
    });
  }

  // 4. Dynamic blob cursor follower (subtle glowing effect)
  // Only add on non-touch devices
  if (window.matchMedia("(pointer: fine)").matches) {
    const cursorBlob = document.createElement("div");
    cursorBlob.classList.add("blob-bg");
    cursorBlob.style.animation = "none";
    cursorBlob.style.width = "200px";
    cursorBlob.style.height = "200px";
    cursorBlob.style.background =
      "radial-gradient(circle, rgba(7, 86, 177, 0.1) 0%, rgba(7, 86, 177, 0) 70%)";
    cursorBlob.style.filter = "blur(40px)";
    cursorBlob.style.pointerEvents = "none";
    cursorBlob.style.position = "fixed";
    cursorBlob.style.zIndex = "0";
    cursorBlob.style.top = "0";
    cursorBlob.style.left = "0";
    cursorBlob.style.transform = "translate(-50%, -50%)";
    cursorBlob.style.transition =
      "width 0.4s ease, height 0.4s ease, background 0.4s ease";
    document.body.appendChild(cursorBlob);

    let currentX = window.innerWidth / 2;
    let currentY = window.innerHeight / 2;
    let targetX = currentX;
    let targetY = currentY;

    document.addEventListener("mousemove", (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    });

    // Smooth follow animation loop
    function updateCursor() {
      // Ease towards target (slower easing for less glitchiness)
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      cursorBlob.style.left = `${currentX}px`;
      cursorBlob.style.top = `${currentY}px`;

      requestAnimationFrame(updateCursor);
    }
    updateCursor();

    // Enlarge on clickable elements
    const clickables = document.querySelectorAll(
      "a, button, .feature-card, .main-card",
    );
    clickables.forEach((el) => {
      el.addEventListener("mouseenter", () => {
        cursorBlob.style.width = "300px";
        cursorBlob.style.height = "300px";
        cursorBlob.style.background =
          "radial-gradient(circle, rgba(14, 165, 233, 0.15) 0%, rgba(14, 165, 233, 0) 70%)";
      });
      el.addEventListener("mouseleave", () => {
        cursorBlob.style.width = "200px";
        cursorBlob.style.height = "200px";
        cursorBlob.style.background =
          "radial-gradient(circle, rgba(7, 86, 177, 0.1) 0%, rgba(7, 86, 177, 0) 70%)";
      });
    });
  }
});

// ====== V2 Interactions ======

// Horizontal Timeline Scroll Logic
document.addEventListener("DOMContentLoaded", () => {
  const track = document.getElementById("htlTrack");
  const railFill = document.getElementById("htlRailFill");
  const progressFill = document.getElementById("htlProgressFill");
  const scrollLeft = document.getElementById("htlScrollLeft");
  const scrollRight = document.getElementById("htlScrollRight");

  if (track) {
    const rail = track.querySelector(".htl-rail");
    const nodesContainer = track.querySelector(".htl-nodes");

    // Size the rail to match the full content width
    const sizeRail = () => {
      if (rail && nodesContainer) {
        rail.style.width = nodesContainer.scrollWidth + "px";
      }
    };
    sizeRail();
    window.addEventListener("resize", sizeRail);

    // Update progress on scroll
    const updateScroll = () => {
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 0) return;
      const pct = (track.scrollLeft / maxScroll) * 100;
      if (progressFill) progressFill.style.width = Math.min(pct, 100) + "%";

      // Hide/show arrow hints
      if (scrollLeft)
        scrollLeft.style.opacity = track.scrollLeft > 20 ? "1" : "0.3";
      if (scrollRight)
        scrollRight.style.opacity =
          track.scrollLeft < maxScroll - 20 ? "1" : "0.3";
    };

    track.addEventListener("scroll", updateScroll);
    updateScroll();

    // Arrow button click
    const scrollAmt = 300;
    if (scrollLeft) {
      scrollLeft.addEventListener("click", () => {
        track.scrollBy({ left: -scrollAmt, behavior: "smooth" });
      });
    }
    if (scrollRight) {
      scrollRight.addEventListener("click", () => {
        track.scrollBy({ left: scrollAmt, behavior: "smooth" });
      });
    }

    // Drag to scroll
    let isDragging = false;
    let startX = 0;
    let scrollStart = 0;

    track.addEventListener("mousedown", (e) => {
      isDragging = true;
      startX = e.pageX - track.offsetLeft;
      scrollStart = track.scrollLeft;
      track.classList.add("is-dragging");
    });

    track.addEventListener("mousemove", (e) => {
      if (!isDragging) return;
      e.preventDefault();
      const x = e.pageX - track.offsetLeft;
      const walk = (x - startX) * 1.5;
      track.scrollLeft = scrollStart - walk;
    });

    const stopDrag = () => {
      isDragging = false;
      track.classList.remove("is-dragging");
    };

    track.addEventListener("mouseup", stopDrag);
    track.addEventListener("mouseleave", stopDrag);

    // Touch support
    track.addEventListener(
      "touchstart",
      (e) => {
        startX = e.touches[0].pageX - track.offsetLeft;
        scrollStart = track.scrollLeft;
      },
      { passive: true },
    );

    track.addEventListener(
      "touchmove",
      (e) => {
        const x = e.touches[0].pageX - track.offsetLeft;
        const walk = (x - startX) * 1.5;
        track.scrollLeft = scrollStart - walk;
      },
      { passive: true },
    );
  }
});

// FAQ Accordion Logic
document.addEventListener("DOMContentLoaded", () => {
  const accordionItems = document.querySelectorAll(".accordion-item");

  accordionItems.forEach((item) => {
    const header = item.querySelector(".accordion-header");

    header.addEventListener("click", () => {
      // Check if current is active
      const isActive = item.classList.contains("active");

      // Close all first
      accordionItems.forEach((acc) => acc.classList.remove("active"));

      // Toggle current
      if (!isActive) {
        item.classList.add("active");
      }
    });
  });

  // Make smooth scroll for local links slightly offset to account for navbar
  document
    .querySelectorAll(
      '.footer-links a[href^="#"], .nav-links a[href^="#"], .hero-cta a[href^="#"]',
    )
    .forEach((anchor) => {
      anchor.addEventListener("click", function (e) {
        e.preventDefault();
        const targetId = this.getAttribute("href");
        if (targetId === "#") return;

        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          const headerOffset = 80;
          const elementPosition = targetElement.getBoundingClientRect().top;
          const offsetPosition =
            elementPosition + window.pageYOffset - headerOffset;

          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth",
          });
          // close mobile menu if open
          navLinks.classList.remove("active");
          hamburger.classList.remove("active");
        }
      });
    });

  // Chatbot Toggle Logic
  const chatbotToggle = document.getElementById("chatbotToggle");
  const chatbotWidget = document.getElementById("chatbotWidget");
  const chatbotClose = document.getElementById("chatbotClose");
  const chatInput = document.getElementById("chatInput");
  const chatSend = document.getElementById("chatSend");
  const chatbotBody = document.getElementById("chatbotBody");

  if (chatbotToggle && chatbotWidget) {
    const toggleChatbot = () => {
      chatbotWidget.classList.toggle("active");
    };

    chatbotToggle.addEventListener("click", toggleChatbot);
    chatbotClose.addEventListener("click", toggleChatbot);

    // Simple chat interaction
    const sendMessage = () => {
      const text = chatInput.value.trim();
      if (!text) return;

      // Add user message
      const userMsg = document.createElement("div");
      userMsg.className = "chat-msg user";
      userMsg.textContent = text;
      chatbotBody.appendChild(userMsg);

      chatInput.value = "";
      chatbotBody.scrollTop = chatbotBody.scrollHeight;

      // Simulate bot reply
      setTimeout(() => {
        const botMsg = document.createElement("div");
        botMsg.className = "chat-msg bot";
        botMsg.textContent =
          "Thanks for asking! As a demo bot, I don't have real answers right now. Subscribe to our newsletter to stay tuned!";
        chatbotBody.appendChild(botMsg);
        chatbotBody.scrollTop = chatbotBody.scrollHeight;
      }, 800);
    };

    chatSend.addEventListener("click", sendMessage);
    chatInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        sendMessage();
      }
    });
  }
});
