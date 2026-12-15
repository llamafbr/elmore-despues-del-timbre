/* DESPUÉS DEL TIMBRE — puente de integración del prototipo 06:00 aprobado.
   La cinta original finales-0600.html controla reloj, campanadas,
   mapa retro, pistas y desenlace. La campaña conserva sus guardados. */
(()=>{'use strict';
let active=null;
function start({night=1,onComplete}={}){
 if(active)return false;
 const n=Math.max(1,Math.min(7,Number(night)||1));
 const overlay=document.createElement('div');
 overlay.id='ddt-finale-0600';overlay.setAttribute('role','dialog');
 overlay.setAttribute('aria-modal','true');
 overlay.setAttribute('aria-label','Fin cinematográfico de la noche '+n);
 overlay.style.cssText='position:fixed;inset:0;z-index:2147483640;background:#030605;overflow:hidden';
 const frame=document.createElement('iframe');
 frame.title='Final de noche '+n+': reloj 06:00 y cinta del Archivo Elmore';
 frame.src='finales-0600.html?embed=1&autostart=1&night='+n+'&v=3.14.0';
 frame.allow='autoplay';frame.style.cssText='display:block;width:100%;height:100%;border:0;background:#030605';
 const skip=document.createElement('button');skip.type='button';
 skip.textContent='SALTAR FINAL · CONTINUAR HISTORIA';
 skip.setAttribute('aria-label','Saltar secuencia de fin de noche y continuar la historia');
 skip.style.cssText='position:absolute;bottom:10px;right:12px;z-index:2;min-height:36px;padding:8px 12px;color:#e8dfd3;background:#0a0c0bcf;border:1px solid #6f5c50;font:11px Consolas,monospace;letter-spacing:.07em;cursor:pointer;opacity:.82';
 skip.onfocus=()=>skip.style.opacity='1';
 skip.onblur=()=>skip.style.opacity='.82';
 const error=document.createElement('div');error.setAttribute('role','status');
 error.style.cssText='position:absolute;bottom:50px;left:12px;right:12px;pointer-events:none;color:#eedad0;font:12px Consolas,monospace;text-align:center';
 const prev=document.activeElement,oldOverflow=document.body.style.overflow;
 let disposed=false,recovered=false,stage='loading';
 const parent=()=>document.fullscreenElement||document.body;
 function fullscreen(){if(overlay.parentElement!==parent())parent().appendChild(overlay)}
 function finish(){
  if(disposed)return;disposed=true;
  window.removeEventListener('message',onMessage);
  document.removeEventListener('fullscreenchange',fullscreen);
  window.removeEventListener('keydown',onKey,true);
  frame.src='about:blank';overlay.remove();document.body.style.overflow=oldOverflow;
  active=null;
  try{if(prev?.isConnected)prev.focus({preventScroll:true})}catch(_){}
  if(typeof onComplete==='function')onComplete();
 }
 function onKey(e){if(e.key==='Escape'&&document.activeElement!==frame){e.preventDefault();e.stopImmediatePropagation();finish()}}
 function onMessage(event){
  if(disposed||event.source!==frame.contentWindow||!event.data||event.data.night!==n)return;
  if(location.protocol!=='file:'&&event.origin!==location.origin)return;
  if(event.data.type==='DDT_FINALE_0600_RESULT'){
   stage='result';recovered=event.data.success===true;
   if(recovered){try{let done=JSON.parse(localStorage.getItem('ddt.cintas.06.v1')||'[]');if(!Array.isArray(done))done=[];if(!done.includes(n)){done.push(n);localStorage.setItem('ddt.cintas.06.v1',JSON.stringify(done.sort((a,b)=>a-b)))}}catch(_){}}
  }
  if(event.data.type==='DDT_FINALE_0600_CONTINUE')finish();
 }
 skip.addEventListener('click',finish);
 frame.addEventListener('load',()=>{if(!disposed)stage='clock'});
 frame.addEventListener('error',()=>{if(!disposed)error.textContent='No se pudo abrir la cinta. Puedes continuar la historia.'});
 overlay.append(frame,skip,error);document.body.style.overflow='hidden';fullscreen();
 window.addEventListener('message',onMessage);window.addEventListener('keydown',onKey,true);
 document.addEventListener('fullscreenchange',fullscreen);
 active={night:n,finish,inspect:()=>({night:n,stage,recovered})};
 return true;
}
window.DDTNightFinale={start,isActive:()=>Boolean(active),close:()=>active?.finish(),inspect:()=>active?.inspect()||null};
})();