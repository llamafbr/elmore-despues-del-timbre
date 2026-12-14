/* Interacciones de la web. El juego y sus partidas funcionan de forma independiente. */
(() => {
  'use strict';

  const body = document.body;
  const shot = document.getElementById('monitor-shot');
  const label = document.getElementById('monitor-label');
  const original = document.getElementById('monitor-original');
  const description = document.getElementById('monitor-description');
  const kind = document.getElementById('monitor-kind');
  const frame = document.getElementById('monitor-view');
  const feedback = document.getElementById('monitor-feedback');
  const views = [...document.querySelectorAll('[data-shot]')];
  const imageCache = new Map();
  let latestRequest = 0;

  function prepareImage(source) {
    if (!imageCache.has(source)) {
      const task = new Promise((resolve, reject) => {
        const preview = new Image();
        preview.onload = async () => {
          if (typeof preview.decode === 'function') {
            try { await preview.decode(); } catch { /* Una imagen cargada sigue siendo utilizable. */ }
          }
          resolve(preview);
        };
        preview.onerror = () => reject(new Error('Imagen no disponible'));
        preview.src = source;
      }).catch(error => {
        imageCache.delete(source);
        throw error;
      });
      imageCache.set(source, task);
    }
    return imageCache.get(source);
  }

  async function selectView(button) {
    if (!shot || !label || !original || !frame) return;
    const request = ++latestRequest;
    frame.setAttribute('aria-busy', 'true');
    if (feedback) feedback.hidden = true;
    try {
      await prepareImage(button.dataset.shot);
      if (request !== latestRequest) return;
      shot.src = button.dataset.shot;
      shot.alt = button.dataset.label;
      label.textContent = button.dataset.label;
      original.href = button.dataset.shot;
      if (description) description.textContent = button.dataset.description || '';
      if (kind) kind.textContent = button.dataset.kind || '';
      views.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
    } catch {
      if (request !== latestRequest) return;
      if (feedback) {
        feedback.textContent = 'No se ha podido cargar esta vista. La imagen anterior sigue disponible. Vuelve a intentarlo.';
        feedback.hidden = false;
      }
    } finally {
      if (request === latestRequest) frame.removeAttribute('aria-busy');
    }
  }

  function connectArrowKeys(buttons, select) {
    buttons.forEach((button, index) => {
      button.addEventListener('keydown', event => {
        let next;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % buttons.length;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + buttons.length) % buttons.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = buttons.length - 1;
        else return;
        event.preventDefault();
        buttons[next].focus();
        select(buttons[next]);
      });
    });
  }

  views.forEach(button => {
    button.addEventListener('click', () => selectView(button));
    const prepare = () => prepareImage(button.dataset.shot).catch(() => {});
    button.addEventListener('pointerenter', prepare, {passive: true});
    button.addEventListener('focus', prepare);
  });
  connectArrowKeys(views, selectView);

  const filter = document.getElementById('filter-toggle');
  if (filter && frame) {
    filter.addEventListener('click', () => {
      const active = filter.getAttribute('aria-pressed') !== 'true';
      filter.setAttribute('aria-pressed', String(active));
      filter.textContent = 'Filtro CCTV: ' + (active ? 'activo' : 'desactivado');
      frame.classList.toggle('is-clean', !active);
    });
  }

  const actors = [...document.querySelectorAll('[data-actor]')];
  const dossiers = [...document.querySelectorAll('.dossier')];
  function selectActor(button) {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    if (!panel) return;
    actors.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
    dossiers.forEach(dossier => { dossier.hidden = dossier !== panel; });
  }
  actors.forEach(button => button.addEventListener('click', () => selectActor(button)));
  connectArrowKeys(actors, selectActor);
  if (actors.length) selectActor(actors[0]);

  const navToggle = document.querySelector('.nav-toggle');
  const navigation = document.getElementById('site-nav');
  if (navToggle && navigation) {
    const closeNavigation = () => {
      body.classList.remove('is-nav-open');
      navToggle.setAttribute('aria-expanded', 'false');
    };
    navToggle.addEventListener('click', () => {
      const open = navToggle.getAttribute('aria-expanded') !== 'true';
      body.classList.toggle('is-nav-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
    });
    navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeNavigation));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        closeNavigation();
        navToggle.focus();
      }
    });
    const desktop = window.matchMedia('(min-width: 1001px)');
    desktop.addEventListener('change', event => { if (event.matches) closeNavigation(); });
  }

  body.setAttribute('data-enhanced', 'true');
})();
