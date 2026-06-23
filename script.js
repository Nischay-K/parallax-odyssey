/* ================================================
   CELESTIAL DRIFT — Parallax Engine & Interactions
   v2.0 — Canvas starfield, tilt cards, reveal text
   ================================================ */

(function () {
  'use strict';

  // ---- DOM References ----
  const scrollProgress = document.getElementById('scrollProgress');
  const nav = document.getElementById('nav');
  const cursorGlow = document.getElementById('cursorGlow');
  const heroParticles = document.getElementById('heroParticles');
  const bubbleContainer = document.getElementById('bubbleContainer');
  const depthBar = document.getElementById('depthBar');
  const depthValue = document.getElementById('depthValue');
  const scrollHint = document.getElementById('scrollHint');
  const starCanvas = document.getElementById('starCanvas');
  const navHamburger = document.getElementById('navHamburger');
  const navLinks = document.querySelector('.nav-links');

  const parallaxLayers = document.querySelectorAll('.parallax-layer[data-speed]');
  const glassCards = document.querySelectorAll('.glass-card');
  const finaleContent = document.querySelector('.finale-content');
  const statNumbers = document.querySelectorAll('.stat-number[data-target]');
  const sections = document.querySelectorAll('.parallax-section');
  const navLinkEls = document.querySelectorAll('.nav-link');
  const revealTexts = document.querySelectorAll('.reveal-text');
  const tiltCards = document.querySelectorAll('.tilt-card');

  // ---- State ----
  let ticking = false;
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let scrollY = 0;
  let statsAnimated = false;

  // ===============================
  // CANVAS STARFIELD
  // ===============================
  const stars = [];
  let ctx;

  function initStarfield() {
    if (!starCanvas) return;
    ctx = starCanvas.getContext('2d');
    resizeCanvas();

    const count = Math.min(Math.floor(window.innerWidth * 0.15), 200);
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * starCanvas.width,
        y: Math.random() * starCanvas.height * 5, // Spread across total page height
        r: Math.random() * 1.5 + 0.3,
        baseAlpha: Math.random() * 0.6 + 0.2,
        twinkleSpeed: Math.random() * 0.02 + 0.005,
        twinkleOffset: Math.random() * Math.PI * 2,
        color: ['255,255,255', '139,92,246', '6,182,212', '244,114,182', '251,191,36'][Math.floor(Math.random() * 5)]
      });
    }

    renderStars();
  }

  function resizeCanvas() {
    if (!starCanvas) return;
    starCanvas.width = window.innerWidth;
    starCanvas.height = window.innerHeight;
  }

  function renderStars() {
    if (!ctx) return;
    ctx.clearRect(0, 0, starCanvas.width, starCanvas.height);

    const time = performance.now() * 0.001;
    const scrollOffset = scrollY * 0.05; // Slow parallax

    stars.forEach(star => {
      const y = ((star.y - scrollOffset) % (starCanvas.height * 5));
      const adjustedY = y < 0 ? y + starCanvas.height * 5 : y;

      if (adjustedY > starCanvas.height || adjustedY < 0) return;

      const twinkle = Math.sin(time * star.twinkleSpeed * 10 + star.twinkleOffset) * 0.3 + 0.7;
      const alpha = star.baseAlpha * twinkle;

      ctx.beginPath();
      ctx.arc(star.x, adjustedY, star.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${star.color}, ${alpha})`;
      ctx.fill();

      // Glow for larger stars
      if (star.r > 1) {
        ctx.beginPath();
        ctx.arc(star.x, adjustedY, star.r * 3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${star.color}, ${alpha * 0.15})`;
        ctx.fill();
      }
    });

    requestAnimationFrame(renderStars);
  }

  // ===============================
  // TILT EFFECT ON CARDS
  // ===============================
  function initTiltCards() {
    tiltCards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -4;
        const rotateY = ((x - centerX) / centerX) * 4;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.01)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
      });
    });
  }

  // ===============================
  // MOBILE NAV
  // ===============================
  function initMobileNav() {
    if (!navHamburger || !navLinks) return;

    navHamburger.addEventListener('click', () => {
      navHamburger.classList.toggle('active');
      navLinks.classList.toggle('open');
    });

    // Close on link click
    navLinkEls.forEach(link => {
      link.addEventListener('click', () => {
        navHamburger.classList.remove('active');
        navLinks.classList.remove('open');
      });
    });
  }

  // ===============================
  // PARALLAX
  // ===============================
  function updateParallax() {
    const viewportHeight = window.innerHeight;

    parallaxLayers.forEach(layer => {
      const speed = parseFloat(layer.dataset.speed);
      const section = layer.closest('.parallax-section');
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const sectionTop = rect.top;
      const sectionHeight = rect.height;

      if (sectionTop > viewportHeight * 1.5 || sectionTop + sectionHeight < -viewportHeight * 0.5) return;

      const progress = (viewportHeight - sectionTop) / (viewportHeight + sectionHeight);
      const offset = (progress - 0.5) * sectionHeight * (1 - speed) * 0.8;

      layer.style.transform = `translate3d(0, ${offset}px, 0)`;
    });
  }

  // ===============================
  // SCROLL UTILITIES
  // ===============================
  function updateScrollProgress() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = (scrollY / docHeight) * 100;
    scrollProgress.style.width = `${progress}%`;
  }

  function updateNav() {
    if (scrollY > 80) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }

    let currentSection = '';
    sections.forEach(section => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.4 && rect.bottom >= window.innerHeight * 0.4) {
        currentSection = section.id;
      }
    });

    navLinkEls.forEach(link => {
      if (link.dataset.section === currentSection) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  function updateScrollHint() {
    if (scrollHint) {
      const opacity = Math.max(0, 1 - scrollY / 300);
      scrollHint.style.opacity = opacity;
      scrollHint.style.transform = `translateY(${scrollY * 0.15}px)`;
    }
  }

  // ===============================
  // REVEAL ELEMENTS
  // ===============================
  function revealCards() {
    const viewportHeight = window.innerHeight;

    glassCards.forEach(card => {
      const rect = card.getBoundingClientRect();
      if (rect.top < viewportHeight * 0.82) {
        card.classList.add('visible');
      }
    });

    if (finaleContent) {
      const rect = finaleContent.getBoundingClientRect();
      if (rect.top < viewportHeight * 0.8) {
        finaleContent.classList.add('visible');
      }
    }

    // Reveal text elements
    revealTexts.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < viewportHeight * 0.85) {
        el.classList.add('visible');
      }
    });
  }

  // ===============================
  // STAT COUNTER
  // ===============================
  function animateStats() {
    if (statsAnimated) return;

    const cosmosSection = document.getElementById('cosmos');
    if (!cosmosSection) return;

    const rect = cosmosSection.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.6 && rect.bottom > 0) {
      statsAnimated = true;

      statNumbers.forEach(el => {
        const target = parseInt(el.dataset.target, 10);
        const duration = 2000;
        const startTime = performance.now();

        function tick(now) {
          const elapsed = now - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.round(target * eased);
          if (progress < 1) requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
      });
    }
  }

  // ===============================
  // DEPTH METER
  // ===============================
  function updateDepthMeter() {
    const oceanSection = document.getElementById('ocean');
    if (!oceanSection || !depthBar || !depthValue) return;

    const rect = oceanSection.getBoundingClientRect();
    const sectionHeight = rect.height;
    const progress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / sectionHeight));

    const maxDepth = 11034;
    const currentDepth = Math.round(progress * maxDepth);
    const barWidth = progress * 100;

    depthBar.style.width = `${barWidth}%`;
    depthValue.textContent = currentDepth.toLocaleString();
  }

  // ===============================
  // PARTICLES & BUBBLES
  // ===============================
  function createParticles() {
    if (!heroParticles) return;

    const count = 40;
    for (let i = 0; i < count; i++) {
      const particle = document.createElement('div');
      particle.classList.add('particle');

      const size = Math.random() * 3 + 1;
      const left = Math.random() * 100;
      const delay = Math.random() * 15;
      const duration = Math.random() * 10 + 10;
      const driftX = (Math.random() - 0.5) * 80;

      const colors = [
        'rgba(139, 92, 246, 0.6)',
        'rgba(6, 182, 212, 0.5)',
        'rgba(244, 114, 182, 0.4)',
        'rgba(251, 191, 36, 0.4)',
        'rgba(255, 255, 255, 0.5)',
      ];
      const color = colors[Math.floor(Math.random() * colors.length)];

      particle.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${left}%;
        bottom: -10px;
        background: ${color};
        box-shadow: 0 0 ${size * 3}px ${color};
        animation-delay: ${delay}s;
        animation-duration: ${duration}s;
        --drift-x: ${driftX}px;
      `;

      heroParticles.appendChild(particle);
    }
  }

  function createBubbles() {
    if (!bubbleContainer) return;

    const count = 25;
    for (let i = 0; i < count; i++) {
      const bubble = document.createElement('div');
      bubble.classList.add('bubble');

      const size = Math.random() * 12 + 4;
      const left = Math.random() * 100;
      const delay = Math.random() * 12;
      const duration = Math.random() * 8 + 8;
      const drift = (Math.random() - 0.5) * 60;

      bubble.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${left}%;
        bottom: -20px;
        animation-delay: ${delay}s;
        animation-duration: ${duration}s;
        --bubble-drift: ${drift}px;
      `;

      bubbleContainer.appendChild(bubble);
    }
  }

  // ===============================
  // CURSOR GLOW
  // ===============================
  function updateCursorGlow() {
    if (!cursorGlow) return;
    cursorGlow.style.left = `${mouseX}px`;
    cursorGlow.style.top = `${mouseY}px`;
  }

  // ===============================
  // SMOOTH SCROLL
  // ===============================
  const returnTop = document.getElementById('returnTop');
  if (returnTop) {
    returnTop.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ===============================
  // MASTER SCROLL HANDLER
  // ===============================
  function onScroll() {
    scrollY = window.pageYOffset || document.documentElement.scrollTop;

    if (!ticking) {
      requestAnimationFrame(() => {
        updateParallax();
        updateScrollProgress();
        updateNav();
        updateScrollHint();
        revealCards();
        animateStats();
        updateDepthMeter();
        ticking = false;
      });
      ticking = true;
    }
  }

  // ===============================
  // EVENT BINDINGS
  // ===============================
  function bindEvents() {
    window.addEventListener('scroll', onScroll, { passive: true });

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      requestAnimationFrame(updateCursorGlow);
    });

    navLinkEls.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href').slice(1);
        const target = document.getElementById(targetId);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    window.addEventListener('resize', () => {
      resizeCanvas();
      onScroll();
    }, { passive: true });
  }

  // ===============================
  // INIT
  // ===============================
  function init() {
    initStarfield();
    createParticles();
    createBubbles();
    initTiltCards();
    initMobileNav();
    bindEvents();
    onScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
