/* Integración oficial: Director Brown, escondite cinematográfico V4. */
(() => {
 'use strict';
 const screen=document.getElementById('monitor-glass'),button=document.getElementById('brown-cover');
 if(!screen||!button)return;
 const modes=[['inspeccion',.55],['silencio',.25],['mirada',.15],['secreto',.05]];
 let ready=false,session=null,limit=null,lastMode=null,hudBeforeDesk=null;
 const css=document.createElement('style');
 css.textContent='#ddt-desk{position:absolute;inset:0;z-index:90;background:#030606;overflow:hidden}#ddt-desk[hidden]{display:none!important}#ddt-desk iframe{position:absolute;inset:0;width:100%;height:100%;border:0}#ddt-desk button{position:absolute;top:12px;right:13px;z-index:2;color:#f2e3d2;background:#121916db;border:1px solid #9a6b55;min-height:36px;font:700 11px monospace}#ddt-desk .note{position:absolute;top:14px;left:15px;color:#e3baac;text-shadow:0 2px 6px #000;font:600 10px monospace;letter-spacing:.13em;pointer-events:none}#ddt-desk .help{position:absolute;right:12px;bottom:10px;color:#d4dad1a8;background:#0008;font:10px monospace;pointer-events:none}@media(max-width:600px){#ddt-desk .note{font-size:8px;top:8px;left:8px}#ddt-desk .help{font-size:8px}#ddt-desk button{right:7px;top:7px;font-size:9px}}';
 document.head.append(css);
 const overlay=document.createElement('div');overlay.id='ddt-desk';overlay.hidden=true;
 overlay.innerHTML='<iframe title="Escondite bajo la mesa en primera persona" src="underdesk/scene.html?v=5.1" allow="autoplay"></iframe><span class="note">BAJO LA MESA · DIRECTOR BROWN</span><button type="button" aria-label="Pausar o reanudar">PAUSA · ESC</button><span class="help">MIRAR: RATÓN / WASD / FLECHAS / DEDO</span>';
 screen.append(overlay);
 const iframe=overlay.querySelector('iframe'),pauseButton=overlay.querySelector('button');
 const send=(kind,data={})=>{try{iframe.contentWindow?.postMessage({ddtDesk:kind,...data},'*');}catch{}};
 const pick=()=>{let t=Math.random();for(const [id,p] of modes){if(t<p)return id;t-=p;}return 'inspeccion';};
 function lock(value){
   const hud=document.getElementById('hud-interface');
   if(!hud)return;
   if(value){
     if(!hudBeforeDesk)hudBeforeDesk={
       inert:hud.inert,visibility:hud.style.visibility,pointerEvents:hud.style.pointerEvents
     };
     hud.inert=true;hud.style.visibility='hidden';hud.style.pointerEvents='none';
   }else if(hudBeforeDesk){
     hud.inert=hudBeforeDesk.inert;
     hud.style.visibility=hudBeforeDesk.visibility;
     hud.style.pointerEvents=hudBeforeDesk.pointerEvents;
     hudBeforeDesk=null;
   }
 }
 function cancel(){
   if(!session)return;
   session=null;clearTimeout(limit);limit=null;send('stop');overlay.hidden=true;lock(false);
 }
 function beginIfReady(){
   if(!session||!ready||session.started||game.phase!=='playing')return;
   if(!session.actor.covered||session.actor.state!=='search'){cancel();return;}
   const settings={mode:session.mode,sound:typeof audible==='boolean'?audible:true,
     lowEffects:Boolean(document.documentElement.dataset.lowEffects==='true'||reducedMotion)};
   session.started=true;
   try{if(iframe.contentWindow.DDTDeskEmbedded?.start)iframe.contentWindow.DDTDeskEmbedded.start(settings);else send('start',settings);}
   catch{send('start',settings);}
   iframe.focus({preventScroll:true});clearTimeout(limit);limit=null;
 }
 function begin(actor){
   cancel();lastMode=pick();session={actor,mode:lastMode,started:false};
   overlay.hidden=false;lock(true);
   pauseButton.textContent='PAUSA · ESC';
   limit=setTimeout(()=>{if(session&&!session.started)cancel();},10500);
   beginIfReady();
 }
 function complete(eyes=false){
   if(!session)return;
   cancel();
   const actor=activeEncounter();
   if(game.phase==='playing'&&actor?.id===2&&actor.covered){
     retreatFromEncounter(actor,actor.origin,eyes?
       'Las llaves se alejan. Había algo más bajo el escritorio.':
       encounterProfiles[2].success);
     writeCheckpoint(true);refresh();
   }
 }
 function togglePause(){
   if(!session)return;
   if(game.phase==='playing')pauseGame();else if(game.phase==='paused')resumeGame();
 }
 pauseButton.addEventListener('click',togglePause);
 button.addEventListener('click',ev=>{
   const actor=activeEncounter();
   if(game.phase!=='playing'||frontMode!=='turn'||game.room!==OFFICE||
     actor?.id!==2||actor.covered||button.disabled)return;
   ev.stopImmediatePropagation();
   hideUnderDesk();
   if(actor.covered)begin(actor);
 },true);
 addEventListener('message',ev=>{
   if(ev.source!==iframe.contentWindow||!ev.data?.ddtDesk)return;
   if(ev.data.ddtDesk==='ready'){ready=true;beginIfReady();}
   if(ev.data.ddtDesk==='complete'&&session?.started)complete(Boolean(ev.data.eyes));
   if(ev.data.ddtDesk==='error')cancel();
   if(ev.data.ddtDesk==='togglePause')togglePause();
 });
 document.addEventListener('keydown',ev=>{
   if(session&&ev.code==='Escape'){
     ev.preventDefault();ev.stopImmediatePropagation();togglePause();
   }
 },true);
 const originalRetreat=retreatFromEncounter;
 retreatFromEncounter=function(actor,...args){if(actor?.id===2)cancel();return originalRetreat(actor,...args);};
 const originalPause=pauseGame;
 pauseGame=function(...args){
   const out=originalPause(...args);
   if(session&&game.phase==='paused'){send('pause');pauseButton.textContent='CONTINUAR · ESC';}
   return out;
 };
 const originalResume=resumeGame;
 resumeGame=function(...args){
   const out=originalResume(...args);
   if(session&&game.phase==='playing'){
     send('resume');pauseButton.textContent='PAUSA · ESC';iframe.focus({preventScroll:true});
   }
   return out;
 };
 const originalShow=showFront;
 showFront=function(mode){if(mode!=='turn')cancel();return originalShow(mode);};
 const originalSetup=setupCompleteTurn;
 setupCompleteTurn=function(...args){cancel();return originalSetup(...args);};
 const originalRestore=restoreCompleteTurn;
 restoreCompleteTurn=function(...args){
   cancel();const out=originalRestore(...args);
   queueMicrotask(()=>{
     const actor=frontMode==='turn'&&game.phase==='playing'?activeEncounter():null;
     if(!session&&actor?.id===2&&actor.covered&&game.room===OFFICE)begin(actor);
   });
   return out;
 };
 const originalHud=refreshImmersiveHud;
 refreshImmersiveHud=function(...args){const out=originalHud(...args);if(session)lock(true);return out;};
 window.DDTUnderDesk={
   active:()=>Boolean(session),ready:()=>ready,
   variant:()=>session?.mode||lastMode,
   finish:()=>complete(false),
   inspect:()=>({active:Boolean(session),started:session?.started,mode:session?.mode,
     covered:activeEncounter()?.covered,overlay:!overlay.hidden})
 };
})();