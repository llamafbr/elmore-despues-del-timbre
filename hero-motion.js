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
    hero.dataset.figureReady = 'false';
    hero.dataset.figureState = 'static';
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
    let backgroundImage = null;
    let figureRenderer = null;
    let figureAttempted = false;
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

    // Irregular cloud density is prepared once. Each bank has its own noise,
    // silhouette and depth; no blur filter or noise generation runs per frame.
    function mistTexture(variant) {
      const surface = document.createElement('canvas');
      surface.width = 512;
      surface.height = 192;
      const paint = surface.getContext('2d');
      if (!paint) throw new Error('Mist surface unavailable');
      const pixels = paint.createImageData(surface.width, surface.height);
      let noiseSeed = (variant + 1) * 15485863;
      function noiseRandom() {
        noiseSeed = (Math.imul(noiseSeed, 1664525) + 1013904223) >>> 0;
        return noiseSeed / 4294967296;
      }
      const grids = [[6, 4], [16, 9], [40, 22]].map(([columns, rows]) => ({
        columns, rows, values: Float32Array.from({ length: (columns + 1) * (rows + 1) }, noiseRandom)
      }));
      function sample(grid, u, v) {
        const x = u * grid.columns;
        const y = v * grid.rows;
        const column = Math.min(grid.columns - 1, Math.floor(x));
        const row = Math.min(grid.rows - 1, Math.floor(y));
        const fx = smooth(x - column);
        const fy = smooth(y - row);
        const index = row * (grid.columns + 1) + column;
        const a = grid.values[index] * (1 - fx) + grid.values[index + 1] * fx;
        const b = grid.values[index + grid.columns + 1] * (1 - fx) + grid.values[index + grid.columns + 2] * fx;
        return a * (1 - fy) + b * fy;
      }
      for (let y = 0; y < surface.height; y++) {
        const v = y / (surface.height - 1);
        for (let x = 0; x < surface.width; x++) {
          const u = x / (surface.width - 1);
          const noise = sample(grids[0], u, v) * 0.56 + sample(grids[1], u, v) * 0.30 + sample(grids[2], u, v) * 0.14;
          const spine = 0.5 + Math.sin(u * TAU * (1.15 + variant * 0.17) + variant) * 0.1;
          const distance = (v - spine) / 0.46;
          const envelope = Math.pow(Math.max(0, 1 - distance * distance), 1.25) * smooth(u / 0.12) * smooth((1 - u) / 0.12);
          const density = smooth((noise - 0.22) / 0.62) * envelope;
          const index = (y * surface.width + x) * 4;
          pixels.data[index] = 125 + noise * 30;
          pixels.data[index + 1] = 151 + noise * 25;
          pixels.data[index + 2] = 158 + noise * 22;
          pixels.data[index + 3] = Math.round(density * 244);
        }
      }
      paint.putImageData(pixels, 0, 0);
      return surface;
    }

    function updateSideMask() {
      if (!effects || !layout || !layout.width) return;
      const paint = effects.sideMask.getContext('2d');
      const end = Math.min(560, layout.width * 0.52);
      const start = Math.max(0, end - 140);
      const gradient = paint.createLinearGradient(start / layout.width * 256, 0, end / layout.width * 256, 0);
      gradient.addColorStop(0, 'rgba(255,255,255,0)');
      gradient.addColorStop(1, 'rgba(255,255,255,1)');
      paint.clearRect(0, 0, 256, 1);
      paint.fillStyle = gradient;
      paint.fillRect(0, 0, 256, 1);
    }

    function prepareEffects() {
      if (effects) return;
      const sideMask = document.createElement('canvas');
      sideMask.width = 256;
      sideMask.height = 1;
      effects = {
        light: softSprite(256, '122,151,164', 0.34),
        shade: softSprite(256, '0,0,0', 1),
        mist: Array.from({ length: 4 }, (_, index) => mistTexture(index)),
        fogBanks: [
          { x: 760, y: 568, width: 660, height: 155, speed: 10, alpha: 0.12 },
          { x: 560, y: 665, width: 790, height: 190, speed: 12, alpha: 0.17 },
          { x: 980, y: 705, width: 640, height: 215, speed: -11, alpha: 0.15 },
          { x: 650, y: 805, width: 920, height: 195, speed: 15, alpha: 0.20 }
        ],
        sideMask,
        mote: softSprite(24, '182,202,205', 0.9),
        dust: Array.from({ length: 76 }, () => ({
          x: 740 + random() * 690, y: 85 + random() * 720,
          diameter: 2 + random() * 2, speed: 10 + random() * 10,
          drift: 16 + random() * 22, phase: random() * TAU,
          alpha: 0.25 + random() * 0.25
        })),
        reflections: Array.from({ length: 10 }, () => ({
          x: 885 + random() * 180, y: 737 + random() * 162,
          width: 6 + random() * 20, phase: random() * TAU,
          speed: 0.7 + random() * 0.8, alpha: 0.08 + random() * 0.07
        }))
      };
      updateSideMask();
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
      // Reuse the exact CSS photograph for both native rendering layers.
      loadImage(backgroundURL).then(image => {
        loading = false;
        backgroundImage = image;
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
      disableFigure();
      reconcile();
    }

    function disableFigure() {
      if (figureRenderer) {
        try { figureRenderer.dispose(); } catch (_) {}
      }
      figureRenderer = null;
      hero.dataset.figureReady = 'false';
      hero.dataset.figureState = 'static';
    }

    function prepareFigure() {
      if (figureAttempted) return;
      figureAttempted = true;
      try {
        const factory = window.DDTHeroFigure;
        if (factory && typeof factory.create === 'function') {
          figureRenderer = factory.create(scene, backgroundImage);
          if (figureRenderer) figureRenderer.resize(layout);
        }
      } catch (_) { disableFigure(); }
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
          prepareFigure();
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
      updateSideMask();
      if (figureRenderer) {
        try { figureRenderer.resize(layout); } catch (_) { disableFigure(); }
      }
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
      const count = layout.mobile ? 28 : effects.dust.length;
      context.fillStyle = '#c2d0d0';
      for (let i = 0; i < count; i++) {
        if ((i % 3 === 0) !== front) continue;
        const mote = effects.dust[i];
        const x = mote.x + Math.sin(t * 0.45 + mote.phase) * mote.drift;
        const y = 85 + ((mote.y - 85 + t * mote.speed) % 720);
        const light = Math.max(0, 1 - Math.hypot((x - 930) / 590, (y - 230) / 680));
        const edge = Math.max(0, Math.min(1, (y - 85) / 40, (805 - y) / 40));
        const alpha = mote.alpha * (0.55 + light * 0.45) * edge * (0.86 + 0.14 * Math.sin(t * 0.7 + mote.phase));
        const diameter = Math.max(mote.diameter, (layout.mobile ? 1.2 : 1.75) / layout.scale);
        const halo = diameter * 3.4;
        context.globalAlpha = alpha * 0.4;
        context.drawImage(effects.mote, x - halo / 2, y - halo / 2, halo, halo);
        context.globalAlpha = alpha;
        context.beginPath();
        context.ellipse(x, y, diameter * 0.5, diameter * 0.34,
          Math.sin(t * 0.3 + mote.phase) * 0.7, 0, TAU);
        context.fill();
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
      if (figureRenderer) {
        try { figureRenderer.render(t); } catch (_) { disableFigure(); }
      }
      const { scale, x, y, pixelX, pixelY } = layout;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.globalAlpha = 1;
      context.globalCompositeOperation = 'source-over';
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.setTransform(pixelX * scale, 0, 0, pixelY * scale, pixelX * x, pixelY * y);

      const lightPhase = t % 14;
      const dip = lightPhase < 8 ? 0 : lightPhase < 10
        ? smooth((lightPhase - 8) / 2) : lightPhase < 11 ? 1 : 1 - smooth((lightPhase - 11) / 3);
      const lightLevel = 0.24 + 0.36 * (0.5 + 0.5 * Math.sin(t * TAU / 5.6));
      context.globalCompositeOperation = 'screen';
      context.globalAlpha = lightLevel * (1 - dip * 0.68);
      context.drawImage(effects.light, WINDOW_LIGHT.x - WINDOW_LIGHT.width / 2,
        WINDOW_LIGHT.y - WINDOW_LIGHT.height / 2, WINDOW_LIGHT.width, WINDOW_LIGHT.height);
      context.globalAlpha = lightLevel * 0.65 * (1 - dip * 0.6);
      context.drawImage(effects.light, 820, 555, 300, 450);
      drawDust(t, false);

      // A slow, local loss of window light; never a full-frame flash or blackout.
      context.globalCompositeOperation = 'source-over';
      context.globalAlpha = dip * 0.28;
      context.drawImage(effects.shade, WINDOW_LIGHT.x - 280, WINDOW_LIGHT.y - 285, 560, 570);
      context.globalCompositeOperation = 'screen';
      const mistCount = layout.mobile ? 3 : 4;
      for (let i = 0; i < mistCount; i++) {
        const bank = effects.fogBanks[i];
        const travel = WORLD.width + bank.width;
        const fogX = ((bank.x + t * bank.speed + bank.width) % travel + travel) % travel - bank.width;
        const fogY = bank.y + Math.sin(t * 0.23 + i * 1.7) * 9;
        context.globalAlpha = bank.alpha * (0.9 + 0.1 * Math.sin(t * 0.31 + i * 1.8));
        context.drawImage(effects.mist[i], fogX, fogY, bank.width, bank.height);
      }
      drawDust(t, true);
      context.fillStyle = '#8fa8ae';
      for (const reflection of effects.reflections) {
        const phase = (1 + Math.sin(t * reflection.speed + reflection.phase)) / 2;
        context.globalAlpha = reflection.alpha * phase * phase;
        context.fillRect(reflection.x + Math.sin(t * 0.75 + reflection.phase) * 4,
          reflection.y, reflection.width * (0.65 + phase * 0.35), 1 + phase * 0.65);
      }
      drawWater(t);
      context.globalAlpha = 1;
      if (!layout.mobile) {
        // Remove effects behind the copy; this mask never paints over the photo.
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.globalCompositeOperation = 'destination-in';
        context.drawImage(effects.sideMask, 0, 0, canvas.width, canvas.height);
      }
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
