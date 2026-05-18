/**
 * Wedding invitation — Sanjay & Sharalin
 * GSAP · Lenis · prefers-reduced-motion
 */
(function () {
  'use strict';

  const html = document.documentElement;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const weddingDate = html.dataset.weddingDate || '2026-05-28T10:30:00+05:30';

  let doorsOpened = false;
  let musicPlaying = false;
  let lenis = null;
  let scratchCtx = null;
  let isScratching = false;

  function initLenis() {
    if (prefersReducedMotion || typeof Lenis === 'undefined') return;
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2,
    });
    html.classList.add('lenis', 'lenis-smooth');
    lenis.on('scroll', () => {
      if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.update();
    });
    if (typeof gsap !== 'undefined' && gsap.ticker) {
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
      requestAnimationFrame(raf);
    }
  }

  // ── CURTAIN ──
  function openDoors() {
    if (doorsOpened) return;
    doorsOpened = true;

    const overlay = document.getElementById('door-overlay');
    const main = document.getElementById('main');
    const openBtn = document.getElementById('open-btn');
    const doorLeft = overlay && overlay.querySelector('.door-left');
    const doorRight = overlay && overlay.querySelector('.door-right');
    const curtainTie = overlay && overlay.querySelector('.door-divider');
    const curtainDur = prefersReducedMotion ? 0.01 : 1.65;

    toggleMusic();

    const revealContent = () => {
      if (main) {
        main.classList.add('visible');
        if (typeof gsap !== 'undefined') main.style.transition = 'none';
      }
      if (overlay) overlay.style.pointerEvents = 'none';
    };

    const hideOverlay = () => {
      if (overlay) {
        overlay.classList.add('door-open');
        overlay.style.display = 'none';
      }
      initAll();
      if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
    };

    if (prefersReducedMotion) {
      if (openBtn) openBtn.style.display = 'none';
      revealContent();
      hideOverlay();
      return;
    }

    if (typeof gsap !== 'undefined' && doorLeft && doorRight) {
      doorLeft.style.transition = 'none';
      doorRight.style.transition = 'none';

      const tl = gsap.timeline();

      if (openBtn) {
        tl.to(openBtn, { scale: 0, opacity: 0, duration: 0.3, ease: 'back.in(2)' }, 0);
      }
      if (curtainTie) {
        tl.to(curtainTie, { opacity: 0, duration: 0.2, ease: 'power2.out' }, 0);
      }

      tl.to(doorLeft, { xPercent: -100, duration: curtainDur, ease: 'power3.inOut' }, 0.05);
      tl.to(doorRight, { xPercent: 100, duration: curtainDur, ease: 'power3.inOut' }, 0.05);

      if (main) {
        gsap.set(main, { opacity: 0 });
        tl.to(main, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0.08);
      }

      tl.call(revealContent, null, 0.08);
      tl.call(hideOverlay, null, curtainDur + 0.12);
    } else {
      if (openBtn) openBtn.style.display = 'none';
      if (overlay) overlay.classList.add('door-open');
      revealContent();
      setTimeout(hideOverlay, 1750);
    }
  }
  function initAll() {
    initCountdown();
    if (!prefersReducedMotion) initPetals();
    initScrollReveal();
    initScratch();
  }

  // ── COUNTDOWN ──
  function initCountdown() {
    const target = new Date(weddingDate);
    function update() {
      const now = new Date();
      const diff = target - now;
      if (diff <= 0) {
        document.getElementById('days').textContent = '000';
        document.getElementById('hours').textContent = '00';
        document.getElementById('minutes').textContent = '00';
        document.getElementById('seconds').textContent = '00';
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      document.getElementById('days').textContent = String(d).padStart(3, '0');
      document.getElementById('hours').textContent = String(h).padStart(2, '0');
      document.getElementById('minutes').textContent = String(m).padStart(2, '0');
      document.getElementById('seconds').textContent = String(s).padStart(2, '0');
    }
    update();
    setInterval(update, 1000);
  }

  // ── PETALS ──
  function initPetals() {
    const container = document.getElementById('petals');
    for (let i = 0; i < 24; i++) {
      const p = document.createElement('div');
      p.className = 'petal';
      const size = 3 + Math.random() * 5;
      p.style.cssText = `left:${Math.random() * 100}%;bottom:${Math.random() * 20}%;width:${size}px;height:${size}px;animation-duration:${6 + Math.random() * 10}s;animation-delay:${Math.random() * 8}s;opacity:0`;
      container.appendChild(p);
    }
  }

  // ── SCROLL REVEAL ──
  function initScrollReveal() {
    const els = document.querySelectorAll('.fade-up, .zoom-in');
    if (!els.length) return;
    if (prefersReducedMotion) {
      els.forEach((el) => el.classList.add('in-view'));
      return;
    }
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      els.forEach((el) => {
        const isZoom = el.classList.contains('zoom-in');
        gsap.fromTo(el,
          { opacity: 0, y: isZoom ? 0 : 36, scale: isZoom ? 0.92 : 1 },
          { opacity: 1, y: 0, scale: 1, duration: 1.1, ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      });
      return;
    }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in-view'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    els.forEach((el) => obs.observe(el));
  }

  // ── SCRATCH CARD ──
  function initScratch() {
    const canvas = document.getElementById('scratch-canvas');
    scratchCtx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;

    // Draw overlay layer
    scratchCtx.fillStyle = '#fdf0e8';
    scratchCtx.fillRect(0, 0, w, h);

    // Rose gold border
    scratchCtx.strokeStyle = '#e8c4b0';
    scratchCtx.lineWidth = 2;
    scratchCtx.strokeRect(10, 10, w - 20, h - 20);

    // Hint text
    scratchCtx.fillStyle = '#c9857a';
    scratchCtx.font = '500 13px "Jost", sans-serif';
    scratchCtx.textAlign = 'center';
    scratchCtx.fillText('✦ SCRATCH TO REVEAL ✦', w / 2, h / 2 + 5);

    // Reveal layer below
    const wrapper = canvas.parentElement;
    const reveal = document.createElement('div');
    reveal.style.cssText = `position:absolute;top:0;left:0;width:${w}px;height:${h}px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#fff;border:1px solid rgba(201,169,110,.2);z-index:-1;border-radius:16px`;
    reveal.innerHTML = `<div style="font-family:'Great Vibes',cursive;font-size:1.4rem;color:#b58c2f;margin-bottom:6px">Save the Date</div><div style="font-family:'Jost',sans-serif;font-size:1.5rem;color:#2c251d;letter-spacing:.1em">28 · 05 · 2026</div><div style="font-family:'Cormorant Garamond',serif;font-style:italic;color:#6b5a41;margin-top:8px;font-size:1rem">Sanjay & Sharalin</div>`;
    wrapper.style.position = 'relative';
    wrapper.insertBefore(reveal, canvas);

    scratchCtx.globalCompositeOperation = 'destination-out';

    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      const src = e.touches ? e.touches[0] : e;
      return [src.clientX - rect.left, src.clientY - rect.top];
    };

    const scratch = (x, y) => {
      scratchCtx.beginPath();
      scratchCtx.arc(x, y, 22, 0, Math.PI * 2);
      scratchCtx.fill();
      checkCompletion();
    };

    canvas.addEventListener('mousedown', e => { isScratching = true; scratch(...getPos(e)); });
    canvas.addEventListener('mousemove', e => { if (isScratching) scratch(...getPos(e)); });
    canvas.addEventListener('mouseup', () => isScratching = false);
    canvas.addEventListener('touchstart', e => { e.preventDefault(); isScratching = true; scratch(...getPos(e)); }, { passive: false });
    canvas.addEventListener('touchmove', e => { e.preventDefault(); if (isScratching) scratch(...getPos(e)); }, { passive: false });
    canvas.addEventListener('touchend', () => isScratching = false);
  }

  function checkCompletion() {
    const d = scratchCtx.getImageData(0, 0, 320, 180).data;
    let transparent = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] < 128) transparent++;
    const pct = transparent / (320 * 180);
    if (pct > 0.45) {
      scratchCtx.clearRect(0, 0, 320, 180);
      document.getElementById('scratch-reset').style.display = 'inline-block';
    }
  }

  function resetScratch() {
    const canvas = document.getElementById('scratch-canvas');
    scratchCtx.globalCompositeOperation = 'source-over';
    scratchCtx.fillStyle = '#fdf0e8';
    scratchCtx.fillRect(0, 0, 320, 180);
    scratchCtx.strokeStyle = '#e8c4b0';
    scratchCtx.strokeRect(10, 10, 300, 160);
    scratchCtx.fillStyle = '#c9857a';
    scratchCtx.font = '500 13px Jost, sans-serif';
    scratchCtx.textAlign = 'center';
    scratchCtx.fillText('✦ SCRATCH TO REVEAL ✦', 160, 95);
    scratchCtx.globalCompositeOperation = 'destination-out';
    document.getElementById('scratch-reset').style.display = 'none';
  }

  // ── RSVP ──
  function submitRSVP(e) {
    e.preventDefault();
    e.target.style.display = 'none';
    document.getElementById('rsvp-success').style.display = 'block';
  }

  // ── MUSIC ──
  function toggleMusic() {
    const btn = document.getElementById('music-btn');
    const music = document.getElementById('bg-music');
    music.volume = 0.6; // Set volume to 60%
    if (musicPlaying) {
      music.pause();
      musicPlaying = false;
      btn.textContent = '♪';
      btn.classList.remove('playing');
    } else {
      const playPromise = music.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {});
      }
      musicPlaying = true;
      btn.textContent = '♫';
      btn.classList.add('playing');
    }
  }
  function bindEvents() {
    document.getElementById('open-btn')?.addEventListener('click', openDoors);
    document.getElementById('music-btn')?.addEventListener('click', toggleMusic);
    document.getElementById('scratch-reset')?.addEventListener('click', resetScratch);
    document.querySelector('.rsvp-form')?.addEventListener('submit', submitRSVP);
  }

  function init() {
    if (prefersReducedMotion) html.classList.add('reduce-motion');
    initLenis();
    bindEvents();
    if (!prefersReducedMotion) {
      setTimeout(() => { if (!doorsOpened) openDoors(); }, 4000);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
