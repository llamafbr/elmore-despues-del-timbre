/* Bathroom atmosphere for the landing page. The game renderer is independent. */
(() => {
  'use strict';

  function mountHeroMotion() {
    const hero = document.getElementById('inicio');
    const scene = hero && hero.querySelector('.hero-scene');
    const canvas = scene && scene.querySelector('canvas.hero-atmosphere');
    const button = document.getElementById('hero-motion-toggle');
    if (!hero || !scene || !canvas || !button || hero.dataset.motionMounted) return;
    hero.dataset.motionMounted = 'true';
    hero.dataset.motionReady = 'false';
    hero.dataset.motionState = 'static';
    button.hidden = true;

    let context;
    try { context = canvas.getContext('2d', { alpha: true }); } catch (_) { return; }
    if (!context || !window.requestAnimationFrame || !window.matchMedia) return;

    const WORLD = { width: 1671, height: 941 };
    const WINDOW_LIGHT = { x: 900, y: 190, width: 470, height: 480 };
    const LEAK = { x: 1006, top: 64, floor: 827 };
    const STORAGE_KEY = 'ddt.heroMotionPaused.v1';
    const TAU = Math.PI * 2;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const forced = window.matchMedia('(forced-colors: active)');
    const label = button.querySelector('.motion-label');
    const icon = button.querySelector('.motion-icon');
    let manualPaused = false;
    try { manualPaused = localStorage.getItem(STORAGE_KEY) === '1'; } catch (_) {}

    let state = 'static';
    let ready = false;
    let failed = false;
    let loading = false;
    let backgroundReady = false;
    let backgroundURL = 'visual-renewal/hero-gumball-bathroom-v1.webp';
    let effects = null;
    let visible = true;
    let pageSuspended = false;
    let interacted = false;
    let frameId = 0;
    let resizeId = 0;
    let lastFrame = null;
    let time = 0;
    let layout = null;
    let seed = 261214;
    let nextDrop = 5.8;
    let drop = null;
    let ripple = null;
    let splashes = [];

    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    function smooth(value) {
      const t = Math.max(0, Math.min(1, value));
      return t * t * (3 - 2 * t);
    }

    function softSprite(size, color, strength) {
      const surface = document.createElement('canvas');
      surface.width = surface.height = size;
      const paint = surface.getContext('2d');
      if (!paint) throw new Error('Atmosphere surface unavailable');
      const gradient = paint.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      gradient.addColorStop(0, `rgba(${color},${strength})`);
      gradient.addColorStop(0.35, `rgba(${color},${strength * 0.4})`);
      gradient.addColorStop(1, `rgba(${color},0)`);
      paint.fillStyle = gradient;
      paint.fillRect(0, 0, size, size);
      return surface;
    }

    function prepareEffects() {
      if (effects) return;
      effects = {
        light: softSprite(256, '122,151,164', 0.13),
        shade: softSprite(256, '0,0,0', 1),
        mist: softSprite(128, '132,155,161', 0.9),
        mote: softSprite(24, '176,195,198', 0.7),
        dust: Array.from({ length: 30 }, () => ({
          x: 740 + random() * 690, y: 85 + random() * 720,
          radius: 0.5 + random() * 0.9, speed: 4 + random() * 4,
          drift: 4 + random() * 8, phase: random() * TAU,
          alpha: 0.09 + random() * 0.13
        })),
        reflections: Array.from({ length: 8 }, () => ({
          x: 885 + random() * 180, y: 737 + random() * 162,
          width: 5 + random() * 17, phase: random() * TAU,
          speed: 0.35 + random() * 0.7, alpha: 0.022 + random() * 0.035
        }))
      };
    }

    function loadImage(url) {
      return new Promise((resolve, reject) => {
        const image = new Image();
        image.decoding = 'async';
        image.onload = async () => {
          try {
            if (typeof image.decode === 'function') await image.decode();
            if (!image.naturalWidth || !image.naturalHeight) throw new Error('Empty image');
            resolve(image);
          } catch (error) { reject(error); }
        };
        image.onerror = () => reject(new Error('Hero artwork unavailable'));
        image.src = url;
      });
    }

    function verifyBackground() {
      if (loading || backgroundReady || failed) return;
      loading = true;
      // The exact CSS URL reuses the already-requested photograph. The photo
      // stays in CSS; the transparent canvas never copies or replaces it.
      loadImage(backgroundURL).then(() => {
        loading = false;
        backgroundReady = true;
        reconcile();
      }).catch(fallBack);
    }

    function stopFrames() {
      if (frameId) cancelAnimationFrame(frameId);
      frameId = 0;
      lastFrame = null;
    }

    function fallBack() {
      failed = true;
      loading = false;
      ready = false;
      hero.dataset.motionReady = 'false';
      reconcile();
    }

    function updateControl() {
      button.hidden = failed || forced.matches || reduced.matches || !(ready || manualPaused || interacted);
      button.setAttribute('aria-pressed', String(!manualPaused));
      button.setAttribute('aria-label', 'Movimiento ambiental');
      button.title = manualPaused ? 'Reanudar el movimiento del ambiente' : 'Pausar el movimiento del ambiente';
      if (label) label.textContent = 'Movimiento ambiental';
      if (icon) {
        icon.textContent = manualPaused ? '\u25b6' : '\u2161';
        icon.setAttribute('aria-hidden', 'true');
      }
    }

    function blockedState() {
      if (failed || forced.matches) return 'static';
      if (reduced.matches) return 'reduced';
      if (manualPaused) return 'paused';
      if (pageSuspended || document.hidden) return 'hidden';
      if (!visible || !layout || !layout.width || !layout.height) return 'offscreen';
      return null;
    }

    function setState(next) {
      state = next;
      if (hero.dataset.motionState !== next) hero.dataset.motionState = next;
    }

    function reconcile() {
      const blocked = blockedState();
      if (blocked) {
        stopFrames();
        setState(blocked);
        updateControl();
        return;
      }
      if (!backgroundReady) {
        stopFrames();
        setState('loading');
        updateControl();
        verifyBackground();
        return;
      }
      if (!ready) {
        try {
          prepareEffects();
          draw(time);
          ready = true;
          hero.dataset.motionReady = 'true';
        } catch (_) { fallBack(); return; }
      }
      setState('running');
      updateControl();
      if (!frameId) frameId = requestAnimationFrame(frame);
    }

    // Positions use the same percentage-of-free-space rule as CSS backgrounds.
    function positionOffset(value, freeSpace, axis) {
      const text = String(value || '50%').trim();
      if (text.endsWith('%')) return freeSpace * parseFloat(text) / 100;
      if (text.endsWith('px')) return parseFloat(text);
      if (text === 'left' || text === 'top') return 0;
      if (text === 'right' || text === 'bottom') return freeSpace;
      if (text === 'center') return freeSpace / 2;
      return axis === 'y' ? freeSpace : freeSpace / 2;
    }

    function imageScale(size, width, height) {
      if (size === 'contain') return Math.min(width / WORLD.width, height / WORLD.height);
      if (size === 'cover') return Math.max(width / WORLD.width, height / WORLD.height);
      const parts = size.trim().split(/\s+/);
      const dimension = (value, total) => value && value.endsWith('%')
        ? total * parseFloat(value) / 100
        : value && value.endsWith('px') ? parseFloat(value) : null;
      const requestedWidth = dimension(parts[0], width);
      const requestedHeight = dimension(parts[1], height);
      if (requestedWidth !== null) return requestedWidth / WORLD.width;
      if (requestedHeight !== null) return requestedHeight / WORLD.height;
      return Math.max(width / WORLD.width, height / WORLD.height);
    }

    // Geometry/style reads live here only; the animation loop has no layout reads.
    function measure() {
      const box = scene.getBoundingClientRect();
      const style = getComputedStyle(scene);
      const source = /^url\((["']?)(.*?)\1\)$/.exec(style.backgroundImage || '');
      if (source) backgroundURL = source[2];
      const width = Math.max(0, box.width);
      const height = Math.max(0, box.height);
      const size = (style.backgroundSize || 'cover').split(',')[0].trim();
      const position = (style.backgroundPosition || '50% 100%').split(/\s+/);
      const scale = width && height ? imageScale(size, width, height) : 1;
      const x = positionOffset(style.backgroundPositionX || position[0], width - WORLD.width * scale, 'x');
      const y = positionOffset(style.backgroundPositionY || position[1], height - WORLD.height * scale, 'y');
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(3000000 / Math.max(1, width * height)));
      const pixelWidth = width && height ? Math.max(1, Math.floor(width * ratio)) : 1;
      const pixelHeight = width && height ? Math.max(1, Math.floor(height * ratio)) : 1;
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      layout = {
        width, height, scale, x, y, mobile: width <= 760,
        pixelX: pixelWidth / (width || 1), pixelY: pixelHeight / (height || 1),
        pageTop: box.top + window.scrollY, pageLeft: box.left + window.scrollX,
        viewportWidth: window.innerWidth, viewportHeight: window.innerHeight
      };
      if (!('IntersectionObserver' in window)) {
        updateFallbackVisibility();
      }
      if (ready && width && height) {
        try { draw(time); } catch (_) { fallBack(); return; }
      }
      reconcile();
    }

    function scheduleMeasure() {
      if (resizeId) return;
      resizeId = requestAnimationFrame(() => { resizeId = 0; measure(); });
    }

    function updateFallbackVisibility() {
      if (!layout) return;
      const top = layout.pageTop - window.scrollY;
      const left = layout.pageLeft - window.scrollX;
      visible = top + layout.height > 0 && top < layout.viewportHeight &&
        left + layout.width > 0 && left < layout.viewportWidth;
    }

    function drawDust(t, front) {
      const count = layout.mobile ? 14 : effects.dust.length;
      for (let i = 0; i < count; i++) {
        if ((i % 3 === 0) !== front) continue;
        const mote = effects.dust[i];
        const x = mote.x + Math.sin(t * 0.25 + mote.phase) * mote.drift;
        const y = 85 + ((mote.y - 85 + t * mote.speed) % 720);
        const light = Math.max(0, 1 - Math.hypot((x - 930) / 590, (y - 230) / 680));
        const edge = Math.max(0, Math.min(1, (y - 85) / 60, (805 - y) / 60));
        context.globalAlpha = mote.alpha * light * edge * (0.8 + 0.2 * Math.sin(t * 0.7 + mote.phase));
        const size = mote.radius * 5;
        context.drawImage(effects.mote, x - size / 2, y - size / 2, size, size);
      }
    }

    function updateWater(t) {
      if (!drop && t >= nextDrop) {
        drop = { x: LEAK.x + (random() - 0.5) * 3, start: t, duration: 0.94 + random() * 0.12 };
        nextDrop = t + 5 + random() * 3;
      }
      if (drop && t - drop.start >= drop.duration) {
        ripple = { x: drop.x, y: LEAK.floor, start: t };
        splashes = Array.from({ length: 3 }, () => ({
          vx: (random() - 0.5) * 38, vy: 15 + random() * 19,
          duration: 0.24 + random() * 0.1, radius: 0.45 + random() * 0.35
        }));
        drop = null;
      }
      if (ripple && t - ripple.start > 1.97) { ripple = null; splashes = []; }
    }

    function drawWater(t) {
      context.strokeStyle = '#91b0ba';
      context.fillStyle = '#a8bdc2';
      if (drop) {
        const progress = Math.min(1, (t - drop.start) / drop.duration);
        const y = LEAK.top + (LEAK.floor - LEAK.top) * progress * progress;
        const length = 2 + progress * 10;
        context.globalAlpha = 0.14 + 0.12 * progress;
        context.lineWidth = 0.85;
        context.beginPath(); context.moveTo(drop.x, y - length); context.lineTo(drop.x, y); context.stroke();
      }
      if (!ripple) return;
      const age = t - ripple.start;
      for (let i = 0; i < 2; i++) {
        const localAge = age - i * 0.17;
        if (localAge < 0 || localAge > 1.8) continue;
        const radius = 2 + 23 * Math.pow(localAge, 0.72);
        context.globalAlpha = Math.pow(1 - localAge / 1.8, 1.6) * (i ? 0.11 : 0.18);
        context.lineWidth = 0.7;
        context.beginPath(); context.ellipse(ripple.x, ripple.y, radius, radius * 0.23, 0, 0, TAU); context.stroke();
      }
      for (const splash of splashes) {
        if (age >= splash.duration) continue;
        context.globalAlpha = 0.22 * (1 - age / splash.duration);
        context.beginPath();
        context.arc(ripple.x + splash.vx * age, ripple.y - splash.vy * age + 76 * age * age, splash.radius, 0, TAU);
        context.fill();
      }
    }

    function draw(t) {
      if (!backgroundReady || !layout) return;
      const { scale, x, y, pixelX, pixelY } = layout;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.globalAlpha = 1;
      context.globalCompositeOperation = 'source-over';
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.setTransform(pixelX * scale, 0, 0, pixelY * scale, pixelX * x, pixelY * y);

      const lightPhase = t % 22;
      const dip = lightPhase < 17 ? 0 : lightPhase < 19
        ? smooth((lightPhase - 17) / 2) : 1 - smooth((lightPhase - 19) / 3);
      context.globalCompositeOperation = 'screen';
      context.globalAlpha = (0.48 + 0.11 * Math.sin(t * TAU / 6.7)) * (1 - dip * 0.1);
      context.drawImage(effects.light, WINDOW_LIGHT.x - WINDOW_LIGHT.width / 2,
        WINDOW_LIGHT.y - WINDOW_LIGHT.height / 2, WINDOW_LIGHT.width, WINDOW_LIGHT.height);
      drawDust(t, false);

      // A slow, local loss of window light; never a full-frame flash or blackout.
      context.globalCompositeOperation = 'source-over';
      context.globalAlpha = dip * 0.1;
      context.drawImage(effects.shade, WINDOW_LIGHT.x - 280, WINDOW_LIGHT.y - 285, 560, 570);
      context.globalCompositeOperation = 'screen';
      drawDust(t, true);
      const mistCount = layout.mobile ? 2 : 3;
      for (let i = 0; i < mistCount; i++) {
        const fogX = 1050 + i * 115 + Math.sin(t * 0.115 + i * 2.1) * 54;
        const fogY = 815 + i * 31 + Math.sin(t * 0.18 + i) * 4;
        const width = 460 + i * 110;
        context.globalAlpha = 0.035 + 0.012 * Math.sin(t * 0.16 + i);
        context.drawImage(effects.mist, fogX - width / 2, fogY - 30, width, 54 + i * 12);
      }
      context.fillStyle = '#8fa8ae';
      for (const reflection of effects.reflections) {
        const phase = (1 + Math.sin(t * reflection.speed + reflection.phase)) / 2;
        context.globalAlpha = reflection.alpha * phase * phase;
        context.fillRect(reflection.x + Math.sin(t * 0.45 + reflection.phase) * 2,
          reflection.y, reflection.width * (0.75 + phase * 0.25), 0.7 + phase * 0.4);
      }
      drawWater(t);
      context.globalAlpha = 1;
      context.globalCompositeOperation = 'source-over';
    }

    function frame(now) {
      frameId = 0;
      if (state !== 'running' || blockedState()) { reconcile(); return; }
      const delta = lastFrame === null ? 0 : Math.max(0, Math.min(0.05, (now - lastFrame) / 1000));
      lastFrame = now;
      time += delta;
      updateWater(time);
      try { draw(time); } catch (_) { fallBack(); return; }
      frameId = requestAnimationFrame(frame);
    }

    button.addEventListener('click', () => {
      manualPaused = !manualPaused;
      interacted = true;
      try { localStorage.setItem(STORAGE_KEY, manualPaused ? '1' : '0'); } catch (_) {}
      reconcile();
    });
    document.addEventListener('visibilitychange', reconcile);
    canvas.addEventListener('contextlost', fallBack);
    const observePreference = query => {
      if (query.addEventListener) query.addEventListener('change', reconcile);
      else if (query.addListener) query.addListener(reconcile);
    };
    observePreference(reduced);
    observePreference(forced);
    window.addEventListener('resize', scheduleMeasure, { passive: true });
    window.addEventListener('pagehide', () => {
      pageSuspended = true;
      if (resizeId) cancelAnimationFrame(resizeId);
      resizeId = 0;
      reconcile();
    });
    window.addEventListener('pageshow', () => { pageSuspended = false; scheduleMeasure(); });
    if ('ResizeObserver' in window) new ResizeObserver(scheduleMeasure).observe(scene);
    if ('IntersectionObserver' in window) {
      // Observe the illustrated area, so the mobile copy below it does not keep drawing.
      visible = false;
      const observer = new IntersectionObserver(entries => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        visible = entry.isIntersecting;
        reconcile();
      }, { threshold: 0 });
      observer.observe(scene);
    } else {
      window.addEventListener('scroll', () => { updateFallbackVisibility(); reconcile(); }, { passive: true });
    }
    measure();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountHeroMotion, { once: true });
  else mountHeroMotion();
})();
