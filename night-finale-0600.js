/* DESPUÉS DEL TIMBRE — Beta 3.15 · Recuperación obligatoria y TV de la conserjería.
 * Conserva el fin narrativo y los guardados originales. Nunca permite saltar una cinta.
 */
(()=>{'use strict';
let active=null;
function start({night=1,storageKey='ddt-recovered-memories-v315',pendingKey='ddt-pending-memory-v315',onComplete}={}){
 if(active)return false;
 const n=Math.max(1,Math.min(7,Number(night)||1));
 const prev=document.activeElement,wasOverflow=document.body.style.overflow;
 const root=document.createElement('div');root.id='ddt-finale-0600';
 root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Recuperación obligatoria del recuerdo de la noche '+n);
 root.style.cssText='position:fixed;inset:0;z-index:2147483640;background:#030605;overflow:hidden';
 const frame=document.createElement('iframe');frame.title='Reloj 06:00, televisión de la conserjería y recuerdo de la noche '+n;
 frame.src='recuerdos-7.html?embed=1&night='+n+'&v=3.15.1';frame.allow='autoplay';
 frame.style.cssText='display:block;width:100%;height:100%;border:0;background:#030605';
 const status=document.createElement('p');status.setAttribute('role','status');status.textContent='RESTAURACIÓN OBLIGATORIA · COMPLETA EL MINIJUEGO PARA CONTINUAR LA HISTORIA';
 status.style.cssText='position:absolute;left:8px;bottom:2px;right:8px;z-index:5;pointer-events:none;color:#b8a595;background:#0009;font:10px Consolas,monospace;text-align:center;letter-spacing:.12em;padding:3px 4px;margin:0';
 root.append(frame,status);
 let result=false,closed=false;
 const placement=()=>document.fullscreenElement||document.body;
 const syncFullscreen=()=>{if(root.parentElement!==placement())placement().append(root)};
 function saveMemory(){
  try{const a=JSON.parse(localStorage.getItem(storageKey)||'[]'),list=Array.isArray(a)?a:[];if(!list.includes(n)){list.push(n);localStorage.setItem(storageKey,JSON.stringify(list.sort((x,y)=>x-y)));}}catch(_){}
 }
 function unlock(){
  saveMemory();
  try{if(Number(localStorage.getItem(pendingKey))===n)localStorage.removeItem(pendingKey)}catch(_){}
 }
 function finish(force=false){
  if(closed||(!force&&!result))return false;
  if(result)unlock();closed=true;
  window.removeEventListener('message',onMessage);
  document.removeEventListener('fullscreenchange',syncFullscreen);
  frame.remove();root.remove();document.body.style.overflow=wasOverflow;
  active=null;
  try{if(prev?.isConnected)prev.focus({preventScroll:true})}catch(_){}
  if(result&&typeof onComplete==='function')onComplete({night:n,restored:true});
  return true;
 }
 function onMessage(event){
  if(closed||event.source!==frame.contentWindow||!event.data||event.data.night!==n)return;
  if(location.protocol!=='file:'&&event.origin!==location.origin)return;
  if(event.data.type==='DDT_NIGHT_MEMORY_RESULT'){
   if(event.data.success===true){result=true;saveMemory();status.textContent='ARCHIVO RESTAURADO · CONFIRMA PARA VOLVER A LA HISTORIA';}
   else status.textContent='ARCHIVO INCOMPLETO · REINTENTA LA CINTA';
  }
  if(event.data.type==='DDT_NIGHT_MEMORY_COMPLETE'&&event.data.success===true&&result)finish();
 }
 frame.addEventListener('error',()=>{status.textContent='LA CINTA NO SE HA PODIDO CARGAR. COMPRUEBA LA CONEXIÓN O REINICIA EL JUEGO.'});
 document.body.style.overflow='hidden';syncFullscreen();
 window.addEventListener('message',onMessage);document.addEventListener('fullscreenchange',syncFullscreen);
 active={night:n,inspect:()=>({night:n,restored:result,phase:result?'recovered':'required'}),finish};
 return true;
}
window.DDTNightFinale={start,isActive:()=>Boolean(active),inspect:()=>active?.inspect()||null,close:()=>active?.finish(true)||false};
})();