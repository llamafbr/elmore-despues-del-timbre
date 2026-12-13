const monitorShot = document.getElementById('monitor-shot');
const monitorLabel = document.getElementById('monitor-label');
const monitorOriginal = document.getElementById('monitor-original');
const views = [...document.querySelectorAll('[data-shot]')];

function selectView(button) {
  monitorShot.src = button.dataset.shot;
  monitorShot.alt = button.dataset.label + ' de la Beta 3.6';
  monitorLabel.textContent = button.dataset.label;
  monitorOriginal.href = button.dataset.shot;
  views.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
}

views.forEach((button, index) => {
  button.addEventListener('click', () => selectView(button));
  button.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const next = views[(index + step + views.length) % views.length];
    next.focus();
    selectView(next);
  });
});
