const cameras = {
  hall:['CAM 01 · Pasillo','Pasillo principal con taquillas y luces verdes'],
  classroom:['CAM 02 · Aula','Aula del instituto con luz naranja, pupitres y una pizarra'],
  gym:['CAM 03 · Gimnasio','Gimnasio a oscuras con una canasta y gradas azules'],
  stairs:['CAM 04 · Escalera','Escalera de hormigón iluminada por una luz violeta'],
  office:['Conserjería','Puesto de vigilancia con un televisor, un ventilador y una puerta oscura']
};
const monitor = document.getElementById('monitor-view');
const label = document.getElementById('monitor-label');
const buttons = [...document.querySelectorAll('[data-camera]')];
function selectCamera(button) {
  const camera = button.dataset.camera;
  const [name,description] = cameras[camera];
  monitor.className = 'monitor-image '+(camera === 'office' ? 'office' : 'camera camera-'+camera);
  monitor.setAttribute('aria-label',description);
  label.textContent = name;
  buttons.forEach(choice => choice.setAttribute('aria-pressed',String(choice === button)));
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches && monitor.animate) {
    monitor.animate([{opacity:.63,filter:'contrast(1.35)'},{opacity:1,filter:'contrast(1)'}],{duration:225,easing:'ease-out'});
  }
}
buttons.forEach((button,index) => {
  button.addEventListener('click',() => selectCamera(button));
  button.addEventListener('keydown',event => {
    if(event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const next = buttons[(index+(event.key === 'ArrowRight' ? 1 : -1)+buttons.length)%buttons.length];
    next.focus();
    selectCamera(next);
  });
});
