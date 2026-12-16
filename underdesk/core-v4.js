(() => {
'use strict';
const MODES = {
  inspeccion:{number:'01',name:'LA INSPECCIÓN',tag:'LOS ZAPATOS EN EL UMBRAL',short:'Llaves, linterna y una búsqueda a centímetros.',intro:'Los zapatos se detienen frente a tu escondite. No sabes si está mirando debajo.',time:14.5,depth:'Brown registra lentamente la habitación. La tensión viene de los zapatos, la luz y las llaves, no de un susto repentino.',feature:'La cámara está a 42 cm del suelo: cuando Brown se acerca, sus botas y piernas ocupan tu campo de visión y la cabeza queda por encima del escritorio.',timeline:[['00:02','Los pasos se acercan'],['00:05','Se detiene bajo el escritorio'],['00:08','Su linterna barre el suelo'],['00:12','Las llaves se alejan']]},
  mirada:{number:'02',name:'NO MIRES ABAJO',tag:'ALGO TE HA ENCONTRADO',short:'Golpes en la madera, dedos y una mirada directa.',intro:'Algo recorre el borde de la mesa. Después, una cara se agacha hasta tu altura.',time:14.8,depth:'Brown golpea el escritorio, introduce una mano oxidada por el borde y se inclina bruscamente. Cuando Brown se agacha, su rostro desciende a la altura de tus ojos; puedes seguir moviendo la cabeza durante el susto.',feature:'La aparición utiliza la cabeza del modelo de Brown del juego; los golpes transmiten una vibración física.',timeline:[['00:03','Se oyen unas llaves'],['00:06','Un golpe sobre tu cabeza'],['00:07','Sus dedos buscan debajo'],['00:09','La cara cae frente a ti']]},
  silencio:{number:'03',name:'EL SILENCIO',tag:'ESCUCHAS MÁS DE LO QUE VES',short:'Una silla se arrastra y bloquea la salida.',intro:'Se arrastra una silla. Las llaves dejan de sonar. Él sigue aquí, quieto.',time:16.5,depth:'El sonido domina la escena. La silla tapa parte del hueco y el jugador solo puede intuir dónde está Brown por su respiración y el metal que cruje.',feature:'Casi nada se mueve durante el momento más peligroso. La segunda parada de los pasos es el verdadero susto.',timeline:[['00:03','Llaves junto a la puerta'],['00:06','Una silla cruza el hueco'],['00:09','Silencio absoluto'],['00:13','Los pasos vuelven a detenerse']]},
  secreto:{number:'04',name:'ALGO BAJO LA MESA',tag:'NO ESTABAS SOLO',short:'Brown está fuera… pero hay otros ojos cerca.',intro:'Mira hacia la izquierda cuando escuches el roce. Hay algo bajo el escritorio.',time:17.2,depth:'Brown busca fuera, pero aparece otra presencia debajo de la mesa. La mirada libre sirve para descubrirla. Es una idea para el lore, no un enemigo que mate al azar.',feature:'El secreto depende de dónde mires: si giras a la izquierda durante unos segundos, los ojos reaccionan y desaparecen.',timeline:[['00:03','Brown entra'],['00:06','Algo roza el metal detrás'],['00:08','¿Has mirado a la izquierda?'],['00:12','No queda nadie en ese rincón']]} 
};
const $=id=>document.getElementById(id);
const canvas=$('scene');const ctx=canvas.getContext('2d',{alpha:false});
const stage=$('stage'),modal=$('intro'),starter=$('start'),caption=$('caption'),hint=$('cinematic-hint'),ending=$('end-screen'),status=$('status-text');
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ASSET_PATHS={office:'conserjeria_original.webp',room:'bajo_mesa_fondo.webp',foreground:'mesa_primer_plano.webp',brown:'brown_v5_frente.webp',brownBack:'brown_v5_espalda.webp',face:'brown_v5_cabeza.webp',keys:'llaves.png',chair:'silla_original.png'};
const frames={};let assetReady=false,loaded=0;
const embedded=window.CONCEPT_ASSETS||{};
for(const [key,file] of Object.entries(ASSET_PATHS)){
 const img=new Image();frames[key]=img;
 img.onload=()=>{loaded++;if(loaded===Object.keys(ASSET_PATHS).length){buildBrownRig();assetReady=true;status.textContent='ESCENA LISTA · DIRECTOR BROWN V5.1';draw(0);window.parent.postMessage({ddtDesk:'ready',v:5.1},'*');}};
 img.onerror=()=>{loaded++;status.textContent='No se ha podido cargar el recurso '+file;window.parent.postMessage({ddtDesk:'error',file},'*');};
 img.src=embedded[key]||('assets/'+file);
}
const W=1920,H=1080;
// Cámara agachada a 0,42 m del suelo. Brown conserva 1,95 m de altura física.
const POV={eyeHeight:.42,actorHeight:1.95,focal:1380,lowHorizon:727,nearZ:3.33,farZ:12.4};
canvas.width=Math.min(1600,Math.max(900,Math.round(innerWidth*Math.min(devicePixelRatio||1,1.3))));canvas.height=Math.round(canvas.width*9/16);
let mode=window.START_MODE||'inspeccion';if(!MODES[mode])mode='inspeccion';
let playEpoch=0,playing=false,previewing=false,finished=false,startAt=0,lastAt=0,nowSec=0,pausedAt=null,targetX=0,targetY=0,lookX=0,lookY=0,handheld=false,lastTouchX=0,lastTouchY=0,volume=true,acu=null,master=null;
let viewedEyes=false,eyesAck=false,endedAt=0,brownLast=0,flashAt=0,keysAt=0,secretEyesTriggered=false;
const fired=new Set();let keyState=new Set();
// RIG V4 — Turnaround con dos vistas TEXTURIZADAS del mismo Director Brown.
// La espalda procede de una imagen renderizada con la misma corrosión,
// tejido, remaches y desgaste que el personaje frontal. Nada de relleno plano.
const BROWN_SIZE={w:416,h:700};
let brownRig=null;
const smooth5=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10);};
function polygonLayer(image,points){
 const surface=document.createElement('canvas');surface.width=416;surface.height=700;
 const g=surface.getContext('2d');
 g.drawImage(image,0,0,416,700);
 const mask=document.createElement('canvas');mask.width=416;mask.height=700;
 const pen=mask.getContext('2d');pen.fillStyle='#fff';pen.beginPath();
 points.forEach(([x,y],i)=>i?pen.lineTo(x,y):pen.moveTo(x,y));
 pen.closePath();pen.fill();
 g.globalCompositeOperation='destination-in';
 g.filter='blur(.8px)';g.drawImage(mask,0,0);g.filter='none';
 g.globalCompositeOperation='source-over';
 return surface;
}
function buildBrownRig(){
 if(!frames.brown?.naturalWidth||!frames.brownBack?.naturalWidth)return;
 if(window.DDTBrownRigV5){brownRig=window.DDTBrownRigV5.build(frames.brown,frames.brownBack,frames.keys);return;}
 const front=frames.brown, back=frames.brownBack;
 brownRig={
  front:{
   head:polygonLayer(front,[[103,82],[143,38],[212,23],[293,29],[363,58],[399,134],[403,224],[375,306],[331,324],[159,326],[91,291],[81,240],[91,146]]),
   chest:polygonLayer(front,[[95,280],[147,283],[180,301],[249,312],[332,298],[393,292],[409,383],[394,519],[363,556],[138,558],[97,533],[76,475],[88,380]]),
   armL:polygonLayer(front,[[110,313],[140,337],[128,364],[111,394],[159,379],[194,382],[228,427],[211,453],[175,468],[140,505],[108,541],[61,548],[33,511],[15,459],[19,421],[51,373],[82,340]]),
   armR:polygonLayer(front,[[374,295],[415,305],[416,525],[378,537],[364,480],[367,377]]),
   legL:polygonLayer(front,[[105,529],[186,526],[200,600],[201,659],[225,691],[221,699],[87,700],[89,678],[110,651]]),
   legR:polygonLayer(front,[[293,528],[369,528],[394,617],[418,680],[416,700],[271,700],[270,672],[285,648]])
  },
  back:{
   head:polygonLayer(back,[[77,109],[89,51],[117,25],[169,12],[233,11],[292,31],[327,78],[342,170],[323,250],[316,281],[98,286],[87,258],[74,201]]),
   chest:polygonLayer(back,[[102,258],[132,246],[286,245],[322,272],[349,346],[349,438],[336,489],[311,512],[103,514],[75,484],[73,390],[82,311]]),
   armL:polygonLayer(back,[[95,278],[117,294],[116,332],[105,350],[78,379],[74,445],[91,482],[92,515],[54,554],[12,553],[9,509],[16,476],[22,399],[39,333],[70,290]]),
   armR:polygonLayer(back,[[308,280],[345,293],[376,326],[398,403],[409,465],[415,523],[404,554],[366,554],[343,515],[347,476],[329,403],[309,351]]),
   legL:polygonLayer(back,[[102,490],[193,492],[206,537],[202,596],[195,642],[187,690],[166,700],[78,700],[75,656],[91,615]]),
   legR:polygonLayer(back,[[225,492],[317,486],[335,553],[338,619],[345,678],[339,700],[244,700],[230,660],[219,604],[222,542]])
  }
 };
 // Dos lienzos independientes para interpolar el giro sin cambiar de sprite
 // repentinamente al superar 90 grados.
 for(const name of ['front','back']){
  const canvas=document.createElement('canvas');canvas.width=416;canvas.height=700;
  brownRig[name+'Frame']=canvas;
  brownRig[name+'Ctx']=canvas.getContext('2d');
 }
}
function motionBrown(t){
 const depart=mode==='silencio'?13.2:mode==='secreto'?12:10.1;
 // Caminata de entrada / giro / salida coordinados por la MISMA fase.
 const arrival=smooth5((t-2.32)/4.2);
 const turn=smooth5((t-depart)/1.78);
 const hipTurn=smooth5((t-depart-.24)/1.79);
 const headTurn=smooth5((t-depart+.16)/1.53);
 const walkOutStart=depart+1.04;
 const retreat=smooth5((t-walkOutStart)/2.98);
 const forwardWalk=smooth5((t-2.44)/.46)*(1-smooth5((t-5.82)/.62));
 const backwardWalk=smooth5((t-walkOutStart)/.53)*(1-smooth5((t-depart-3.85)/.48));
 const walking=Math.max(forwardWalk,backwardWalk);
 // El ciclo de paso se detiene suavemente mientras Brown inspecciona.
 // La fase al salir continúa desde el punto de apoyo anterior: no hay salto.
 const cyclesPerSecond=1.32;
 const entryPhase=Math.max(0,Math.min(t,5.90)-2.44)*Math.PI*2*cyclesPerSecond;
 const exitPhase=Math.max(0,t-walkOutStart)*Math.PI*2*cyclesPerSecond;
 const phase=entryPhase+exitPhase;
 const stride=Math.sin(phase);
 const lookBack=smooth5((t-depart-1.78)/.38)*(1-smooth5((t-depart-2.38)/.43));
 const scan=reduced?0:Math.sin(t*1.17)*.027+Math.sin(t*.61)*.020;
 const breath=reduced?0:Math.sin(t*2.15)*.011;
 const inspect=smooth5((t-5.12)/.74)*(1-smooth5((t-depart-.3)/.65));
 // Balancín de la cadera, cambio de apoyo y arco de las botas.
 const bob=reduced?0:(Math.sin(phase)**2)*1.85*walking;
 const chestRock=reduced?0:Math.sin(phase)*walking*.024;
 const weight=reduced?0:Math.sin(phase)*walking*4.8;
 return {depart,arrival,near:1-retreat,retreat,turn,torsoYaw:turn*Math.PI,
   hipYaw:hipTurn*Math.PI,headYaw:headTurn*Math.PI,
   lookBack,walking,phase,stride,scan,breath,forwardWalk,backwardWalk,
   bob,chestRock,weight,inspect,walkOutStart,cyclesPerSecond};
}
// Permite pasos alternos, rotación del tórax, agitación del cuello y llaves
// mediante recortes físicos de ambas imágenes, sin cambiar el material.
function renderBrownRig(t,view){
 if(!brownRig)return null;
 if(brownRig.v5)return window.DDTBrownRigV5.render(brownRig,t,view,motionBrown(t),mode,reduced);
 const r=brownRig, parts=r[view],g=r[view+'Ctx'],m=motionBrown(t);
 const back=view==='back';
 g.clearRect(0,0,416,700);
 function layer(img,pivotX,pivotY,angle=0,dx=0,dy=0,sx=1,sy=1){
   g.save();g.translate(pivotX+dx,pivotY+dy);g.rotate(angle);g.scale(sx,sy);
   g.drawImage(img,-pivotX,-pivotY);g.restore();
 }
 const swing=m.stride,opposite=-swing;
 const gait=(reduced?0:1)*m.walking;
 const hipLag=Math.sin(m.hipYaw-m.torsoYaw)*7.5;
 const headLead=Math.sin(m.headYaw-m.torsoYaw)*9.4;
 // La cadera cambia de apoyo. Cada pie describe un arco al levantarse,
 // recupera posición para plantar y acompaña el peso sin deslizarse.
 const arcL=Math.max(0,Math.sin(m.phase))*11*gait;
 const arcR=Math.max(0,-Math.sin(m.phase))*11*gait;
 const slideL=(Math.sin(m.phase)*8-m.weight*.4+hipLag)*gait;
 const slideR=(-Math.sin(m.phase)*8+m.weight*.4-hipLag)*gait;
 const leftLegPivot=back?140:137,rightLegPivot=back?273:321;
 const leftHipY=back?520:540,rightHipY=back?520:540;
 layer(parts.legR,rightLegPivot,rightHipY,-opposite*.12*gait,slideR,-arcR+m.bob*.55);
 layer(parts.legL,leftLegPivot,leftHipY,-swing*.12*gait,slideL,-arcL+m.bob*.55);
 // Brazos, pecho, cervical y llaves con amortiguación independiente.
 const farArmPivot=back?326:386;
 const nearArmPivot=back?75:107;
 layer(parts.armR,farArmPivot,back?302:348,-swing*.082*gait+.014*Math.sin(t*1.1),
     -m.weight*.12,m.bob*.7);
 const torsoX=m.weight*.42+hipLag*.5,torsoY=m.bob;
 layer(parts.chest,208,back?439:475,m.chestRock+.013*Math.sin(t*1.13),
     torsoX,torsoY,1+m.breath,1-m.breath*.27);
 layer(parts.armL,nearArmPivot,back?300:339,-opposite*.1*gait+.013*Math.sin(t*1.9+.7),
     m.weight*.20,m.bob*.62);
 // Cabeza inspecciona y adelanta el giro, después espera a que el
 // pecho termine de rotar; el cuerpo no gira como una sola tarjeta.
 const observe=smooth5((t-5.12)/.64)*(1-smooth5((t-8.2)/1.03));
 const nod=reduced?0:Math.sin(t*1.35)*.019+Math.sin(t*.81)*.012;
 const headX=torsoX*.45+m.scan*31+headLead+(back?0:observe*4.5);
 const headY=m.bob*.52-1.7+Math.sin(t*2.15)*1.25;
 const headPivotX=back?208:249;
 const headPivotY=back?270:302;
 layer(parts.head,headPivotX,headPivotY,nod-m.chestRock*.65+observe*.03,
     headX,headY,1+m.breath*.15,1);
 // Reflejos que parpadean con la cabeza, sobre la textura frontal.
 if(!back){
  const blink=[5.15,7.23,9.12,12.41].some(v=>Math.abs(t-v)<.065);
  if(blink){g.save();g.fillStyle='rgba(12,21,19,.78)';g.beginPath();
    g.ellipse(250+headX,113+headY,13,5.8,0,0,Math.PI*2);
    g.ellipse(301+headX,117+headY,12,5.8,0,0,Math.PI*2);g.fill();g.restore();}
 }
 // Las llaves cuelgan de la correa y conservan el movimiento después de
 // parar: su balanceo combina impulso de marcha y amortiguación suave.
 if(t>3.1){
  const ringX=back?94+m.weight*.16:352+m.weight*.22;
  const ringY=back?469+m.bob:475+m.bob;
  const sway=(reduced?0:Math.sin(t*9.1-.38)*.15*m.walking+
    Math.sin(t*2.42)*.038+(1-m.walking)*.024*Math.sin(t*4.4));
  g.save();g.translate(ringX,ringY);g.rotate(sway);
  g.globalAlpha=back?.78:.97;g.filter='brightness(.71) saturate(.72)';
  g.drawImage(frames.keys,-8,0,back?43:68,back?44:58);
  g.restore();
 }
 if(back&&m.lookBack>.05){
   // Reflejo mínimo bajo el borde del casco, no un ojo flotante.
   g.save();g.globalAlpha=m.lookBack*.55;g.fillStyle='#a1c9b0';
   g.shadowColor='#9cc6a6';g.shadowBlur=6;
   g.beginPath();g.ellipse(105+headX,190+headY,2.0,2.8,0,0,Math.PI*2);g.fill();g.restore();
 }
 return r[view+'Frame'];
}
function drawAmbientLife(t){
 const flutter=reduced?0:Math.sin(t*1.71+2.7)*Math.sin(t*.59)*.045;
 const fluoresce=(t>7.72&&t<8.05 ? -.11:0)+(t>12.95&&t<13.11?-.08:0);
 const glow=ctx.createRadialGradient(1590,185,10,1590,185,1110);
 glow.addColorStop(0,'rgba(63,89,85,'+clamp(.035+flutter+fluoresce,0,.08)+')');
 glow.addColorStop(1,'rgba(0,0,0,0)');
 ctx.fillStyle=glow;ctx.fillRect(700,0,1220,930);
 const p=brownProjection(t);
 if(t>2.6 && p.z<10.5){
   const m=motionBrown(t),shadowScale=clamp(5.5/p.z,.7,2.8);
   ctx.save();ctx.translate(p.x+90,p.feet-18);ctx.rotate(-.07);
   ctx.scale(shadowScale*1.3,.22);ctx.globalAlpha=(.15+.09*m.near)*.75;
   const grad=ctx.createRadialGradient(0,0,3,0,0,130);
   grad.addColorStop(0,'rgba(0,0,0,.88)');grad.addColorStop(1,'rgba(0,0,0,0)');
   ctx.fillStyle=grad;ctx.beginPath();ctx.arc(0,0,130,0,Math.PI*2);ctx.fill();ctx.restore();
 }
}
function drawBreathingHaze(t){
 const m=motionBrown(t),power=.05+.035*m.walking;
 ctx.save();const shift=20*Math.sin(t*.30);
 const grad=ctx.createRadialGradient(1100+shift,980,110,1100+shift,980,780);
 grad.addColorStop(0,'rgba(86,109,102,'+power+')');
 grad.addColorStop(.66,'rgba(47,64,59,'+(power*.3)+')');
 grad.addColorStop(1,'rgba(0,0,0,0)');
 ctx.fillStyle=grad;ctx.fillRect(200,620,1700,460);
 ctx.restore();
}
function footSound(time){
 if(!acu||!volume)return;
 const p=brownProjection(time),attenuation=clamp(2.9/p.z,.20,1);
 const side=((Math.floor(time*2.86)%2)*2-1);
 const pan=clamp((p.x-W*.5)/(W*.55)+side*.08,-.85,.85);
 playNoise(.105,.18*attenuation,245,pan);
 playTone(47+(side>0?8:0),.15,.095*attenuation,pan,'triangle',.015);
 if(Math.sin(time*1.8)>.22)playTone(375,.11,.015*attenuation,pan,'sawtooth',.045);
}
const footfallMemo=new Set();
function footfallTick(now,previous){
 const m=motionBrown(now);
 const walkIn=now>=2.55&&now<5.96;
 const walkOut=now>=m.walkOutStart&&now<m.depart+4.0;
 if(!walkIn&&!walkOut)return;
 const anchor=walkIn?2.45:m.walkOutStart;
 const idx=Math.floor((now-anchor)*2.86);
 const key=(walkIn?'A':'R')+idx;
 if(idx>=0&&!footfallMemo.has(key)&&now-previous<.20){
   footfallMemo.add(key);footSound(now);
 }
}

function clamp(v,min=0,max=1){return Math.max(min,Math.min(max,v));}
function ease(v){v=clamp(v);return v*v*(3-2*v);}
function lerp(a,b,t){return a+(b-a)*t;}
function activateMode(id){
 if(!MODES[id])return;
 mode=id;
 document.querySelectorAll('[data-mode]').forEach(e=>{e.classList.toggle('active',e.dataset.mode===id);e.setAttribute('aria-pressed',String(e.dataset.mode===id));});
 $('intro-title').textContent=MODES[id].name;
 $('intro-description').textContent=MODES[id].intro;
 $('intro-number').textContent='CONCEPTO '+MODES[id].number+' / 04';
 $('mode-number').textContent=MODES[id].number+' / 04';
 $('current-title').textContent=MODES[id].name;
 $('story-title').textContent=MODES[id].tag;
 $('story-description').textContent=MODES[id].depth;
 $('story-feature').textContent=MODES[id].feature;
 $('timeline').innerHTML=MODES[id].timeline.map(([time,description])=>'<span><strong>'+time+'</strong>'+description+'</span>').join('');
 document.title='Debajo de la mesa — '+MODES[id].name+' | DESPUÉS DEL TIMBRE';
 playEpoch++;playing=false;previewing=false;finished=false;pausedAt=null;fired.clear();caption.textContent='';hint.classList.remove('visible');ending.classList.remove('visible');modal.classList.remove('hide');
 footfallMemo.clear();startAt=0;targetX=targetY=lookX=lookY=0;nowSec=0;$('seek').max=String(MODES[id].time);$('seek').value='0';$('seek-time').textContent='00:00';viewedEyes=false;secretEyesTriggered=false;keysAt=0;brownLast=0;
 if(acu&&acu.state==='running')acu.suspend();
 draw(0);
}
function start(){if(!assetReady){status.textContent='Cargando recursos de la conserjería…';return;}
 if(!acu)try{acu=new (window.AudioContext||window.webkitAudioContext)();master=acu.createGain();master.gain.value=.42;master.connect(acu.destination)}catch{}
 if(acu){acu.resume();master.gain.value=volume?.42:0;}
 playEpoch++;startAt=performance.now();lastAt=startAt;playing=true;previewing=false;finished=false;pausedAt=null;nowSec=0;fired.clear();footfallMemo.clear();viewedEyes=false;secretEyesTriggered=false;
 targetX=targetY=lookX=lookY=0;modal.classList.add('hide');ending.classList.remove('visible');status.textContent='MUEVE EL RATÓN PARA GIRAR LA CABEZA · A/D O ←/→';
 const epoch=playEpoch;requestAnimationFrame(t=>loop(t,epoch));
}
function reset(){activateMode(mode);}
function seek(seconds){
 playEpoch++;playing=false;previewing=true;finished=false;footfallMemo.clear();
 nowSec=clamp(Number(seconds)||0,0,MODES[mode].time);
 modal.classList.add('hide');ending.classList.remove('visible');
 $('seek').value=String(nowSec);$('seek-time').textContent='00:'+String(Math.floor(nowSec)).padStart(2,'0');
 updateSubtitle(nowSec);draw(nowSec);
 status.textContent='PREVISUALIZACIÓN PAUSADA · MUEVE LA CABEZA O PULSA REPETIR';
}

function toggleSound(){volume=!volume;if(master){master.gain.setTargetAtTime(volume?.42:0,acu.currentTime,.09);} $('audio-toggle').textContent=volume?'🔊 SONIDO: SÍ':'🔇 SONIDO: NO';}
function audioBufferNoise(seconds){if(!acu)return null;const len=Math.round(acu.sampleRate*seconds);const b=acu.createBuffer(1,len,acu.sampleRate);const data=b.getChannelData(0);for(let i=0;i<len;i++)data[i]=(Math.random()*2-1);return b;}
function playTone(hz,duration=.14,gain=.14,pan=0,type='sine',delay=0){if(!acu||!volume)return;const t=acu.currentTime+delay;const osc=acu.createOscillator(),amp=acu.createGain(),p=acu.createStereoPanner();osc.type=type;osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(Math.max(30,hz*.83),t+duration);amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(Math.max(.001,gain),t+.009);amp.gain.exponentialRampToValueAtTime(.0001,t+duration);p.pan.value=clamp(pan,-1,1);osc.connect(amp);amp.connect(p);p.connect(master);osc.start(t);osc.stop(t+duration+.01);}
function playNoise(seconds=.15,vol=.09,cut=900,pan=0,delay=0){if(!acu||!volume)return;const t=acu.currentTime+delay,source=acu.createBufferSource(),filter=acu.createBiquadFilter(),amp=acu.createGain(),p=acu.createStereoPanner();source.buffer=audioBufferNoise(seconds+.02);filter.type='lowpass';filter.frequency.value=cut;amp.gain.setValueAtTime(.0001,t);amp.gain.linearRampToValueAtTime(vol,t+.015);amp.gain.exponentialRampToValueAtTime(.0001,t+seconds);p.pan.value=clamp(pan,-1,1);source.connect(filter);filter.connect(amp);amp.connect(p);p.connect(master);source.start(t);source.stop(t+seconds+.02);}
function effect(name){
 if(name==='steps'){for(let i=0;i<3;i++){playNoise(.12,.20,300,(-.5+i*.15),i*.25);playTone(53+i*4,.14,.18,-.4+i*.13,'triangle',i*.25);}}
 else if(name==='keys'){for(let i=0;i<4;i++){playTone([1130,1540,1910,1330][i],.10,.046,(i%2?.28:-.24),'sine',i*.075);playTone(590+i*88,.19,.018,-.22,'triangle',i*.07);}}
 else if(name==='bang'){playNoise(.48,.43,275,.2);playTone(61,.5,.25,.13,'sawtooth');playNoise(.15,.16,1580,.1,.08);}
 else if(name==='drawer'){playNoise(.9,.19,900,.6);for(let i=0;i<5;i++)playTone(86+i*28,.17,.035,.5,'triangle',i*.14);}
 else if(name==='chair'){playNoise(1.13,.14,930,-.14);playTone(106,1.1,.12,-.15,'sawtooth');}
 else if(name==='scrape'){playNoise(.8,.19,2100,-.8);playTone(240,.46,.046,-.7,'triangle');}
 else if(name==='breath'){playNoise(.75,.11,350,-.25);playTone(82,.8,.034,-.25,'sine');}
 else if(name==='whisper'){playNoise(1.8,.18,690,.08);playTone(82,1.6,.064,.08,'sine');playTone(104,1.4,.026,.13,'triangle');}
 else if(name==='sting'){playNoise(.55,.35,3000,0);playTone(40,.78,.26,0,'sawtooth');playTone(196,.22,.07,-.2,'square',.18);}
 else if(name==='retreat'){for(let i=0;i<3;i++){playNoise(.10,.12-i*.02,290,.48,i*.31);playTone(62,.12,.08,.5,'triangle',i*.31);}}
 else if(name==='servo'){playNoise(.44,.07,370,.3);playTone(185,.33,.045,.36,'sawtooth');playTone(118,.28,.036,-.1,'triangle',.24);}
 else if(name==='heartbeat'){playTone(64,.13,.074,-.1,'sine');playTone(59,.17,.067,.1,'sine',.21);}
}
const events={
 inspeccion:[[2.7,'keys'],[6.1,'keys'],[8.0,'breath'],[9.5,'keys'],[10.5,'servo']],
 mirada:[[3.1,'keys'],[5.8,'bang'],[6.2,'drawer'],[7.7,'breath'],[8.7,'sting'],[10.7,'keys'],[10.4,'servo']],
 silencio:[[3.0,'keys'],[6.3,'chair'],[8.1,'breath'],[10.1,'whisper'],[13.5,'servo']],
 secreto:[[3.0,'keys'],[6.0,'scrape'],[7.6,'heartbeat'],[8.7,'breath'],[10.2,'keys'],[12.3,'servo']]
};
const captions={
 inspeccion:[[1.8,'La madera cruje sobre tu cabeza.'],[3,'Las llaves se acercan por el pasillo.'],[5.45,'Está al otro lado. No hagas ruido.'],[8.05,'Una luz busca algo en el suelo.'],[10.8,'Brown gira la cabeza… ¿te ha oído?'],[12,'Escuchas cada paso alejándose.'],[13.8,'Sus llaves se pierden por el pasillo.']],
 mirada:[[1.9,'No haces ruido al esconderte.'],[3.6,'Las llaves rozan el marco.'],[5.8,'¡GOLPE SOBRE LA MESA!'],[7,'Algo está recorriendo el borde…'],[8.7,'TE ESTÁ MIRANDO.'],[10.65,'Se aparta y hace girar los hombros…'],[12,'Lo oyes marcharse paso a paso.'],[13.4,'La habitación vuelve a quedar vacía.']],
 silencio:[[2.5,'Oyes las llaves en la puerta.'],[5.9,'El suelo cruje frente al escritorio.'],[6.8,'La silla se arrastra.'],[8.7,'…'],[10.6,'«Sé que estás aquí…»'],[13.2,'Sus hombros giran, pero tarda en irse.'],[15.2,'La silla ya no tiembla. El silencio regresa.']],
 secreto:[[2.2,'Brown busca la habitación.'],[5.9,'¿Qué acaba de rozar el suelo?'],[7.35,'Mira lentamente a tu izquierda.'],[9,'Hay algo detrás de esa pata…'],[11.8,'Los ojos han desaparecido.'],[13.4,'Brown gira y empieza a caminar hacia el pasillo.'],[15.6,'Se aleja sin saber qué había debajo de la mesa.']]
};
function updateSubtitle(t){const list=captions[mode]||[];let now='';for(const [time,msg] of list)if(t>=time)now=msg; if(mode==='secreto'&&viewedEyes&&t>9.6)now='ESO NO ERA EL DIRECTOR BROWN.';if(caption.textContent!==now)caption.textContent=now;}
function loop(stamp,epoch){if(!playing||epoch!==playEpoch)return;nowSec=(stamp-startAt)/1000;let dt=Math.min(.07,(stamp-lastAt)/1000);lastAt=stamp;
 if(keyState.has('ArrowLeft')||keyState.has('KeyA'))targetX=clamp(targetX-.86*dt,-1,1);
 if(keyState.has('ArrowRight')||keyState.has('KeyD'))targetX=clamp(targetX+.86*dt,-1,1);
 if(keyState.has('ArrowUp')||keyState.has('KeyW'))targetY=clamp(targetY-.7*dt,-1,1);
 if(keyState.has('ArrowDown')||keyState.has('KeyS'))targetY=clamp(targetY+.7*dt,-1,1);
 // Amortiguacion independiente de 30, 60 o 120 FPS para la vista bajo la mesa.
 const smoothing=reduced?1:1-Math.exp(-Math.max(0,dt)*11.5);
 lookX+= (targetX-lookX)*smoothing;lookY+=(targetY-lookY)*smoothing;
 $('yaw-value').textContent=(lookX*28).toFixed(0)+'°';$('pitch-value').textContent=(lookY*16).toFixed(0)+'°';
 updateSubtitle(nowSec);
 $('seek').value=String(Math.min(nowSec,MODES[mode].time));$('seek-time').textContent='00:'+String(Math.floor(nowSec)).padStart(2,'0');
 for(const [at,kind] of events[mode]){const k=kind+at;if(nowSec>=at&&!fired.has(k)){fired.add(k);effect(kind)}}
 footfallTick(nowSec,nowSec-dt);
 if(nowSec>1.8&&Math.floor(nowSec*1.14)!==Math.floor((nowSec-dt)*1.14)&&nowSec<12&&Math.random()<.30)effect('breath');
 if(mode==='secreto'&&nowSec>=7.0&&nowSec<11.4&&lookX<-.45){viewedEyes=true;secretEyesTriggered=true;}
 const complete=nowSec>=MODES[mode].time;
 draw(nowSec);
 if(complete){playing=false;finished=true;endedAt=performance.now();ending.classList.add('visible');$('end-title').textContent=mode==='secreto'&&viewedEyes?'NO ESTABAS SOLO':'HAS SOBREVIVIDO';$('end-sub').textContent=mode==='secreto'&&!viewedEyes?'Pista: repite la escena y mira a tu izquierda.':'El Director Brown se ha alejado. La escena termina.';status.textContent='SECUENCIA COMPLETA';window.parent.postMessage({ddtDesk:'complete',mode,eyes:viewedEyes},'*');return;}
 requestAnimationFrame(t=>loop(t,epoch));
}
function imageFit(img, x=0,y=0,w=W,h=H,alpha=1){if(!img?.complete||!img.naturalWidth)return;ctx.save();ctx.globalAlpha*=alpha;ctx.drawImage(img,x,y,w,h);ctx.restore();}
function parallax(img,k,alpha=1,zoom=1.052,vertical=130){
 if(!img?.complete||!img.naturalWidth)return;
 const bx=(W-W*zoom)/2-lookX*k;
 // Yaw: los elementos más próximos se desplazan más que el pasillo.
 // Pitch: mirando hacia arriba, el horizonte baja; mirando abajo, sube.
 const by=(H-H*zoom)/2-lookY*vertical+Math.sin(nowSec*1.45)*(!reduced?.5:0);
 imageFit(img,bx,by,W*zoom,H*zoom,alpha);
}
function vignette(strength=.65){const rad=ctx.createRadialGradient(W*.5,H*.58,170,W*.5,H*.56,1190);rad.addColorStop(0,'rgba(1,2,2,0)');rad.addColorStop(.58,'rgba(1,3,3,.14)');rad.addColorStop(1,'rgba(0,0,0,'+strength+')');ctx.fillStyle=rad;ctx.fillRect(0,0,W,H);}
function brownProjection(t){
 const m=motionBrown(t);
 // Pies y cabeza siguen su altura física vista desde 42 cm.
 // La retirada aleja el personaje por profundidad REAL, no por transparencia.
 const approach=smooth5((t-2.42)/3.9);
 const retreat=m.retreat;
 const z=lerp(lerp(POV.farZ,POV.nearZ,approach),POV.farZ,retreat);
 const xArrive=mode==='silencio'?.62:mode==='secreto'?.75:.35;
 const toward=lerp(-.24,xArrive,m.arrival);
 const xWorld=lerp(toward,-.14,retreat);
 const height=POV.focal*POV.actorHeight/z;
 const horizon=POV.lowHorizon-lookY*215;
 const floorY=horizon+(POV.focal*POV.eyeHeight)/z;
 const cx=W*.5+POV.focal*(xWorld-lookX*.54)/z;
 const sway=reduced?0:Math.sin(m.phase)*m.walking*(2.5+3*approach);
 const feet=floorY-m.bob*.58;
 return {proximity:approach*(1-retreat),z,x:cx+sway,feet,floor:floorY,height,
   top:feet-height,yaw:m.torsoYaw};
}
function drawBrown(t){
 const p=brownProjection(t),m=motionBrown(t);
 if(t<2.41||!brownRig)return;
 const {z,x,feet,floor,height,top}=p;
 const yaw=m.torsoYaw;
 // La silueta pasa gradualmente del frente al perfil y de perfil a espalda.
 // El cruce de texturas ocurre cerca de 90 grados, cuando el cuerpo es estrecho.
 const blend=smooth5((yaw-Math.PI*.385)/(Math.PI*.23));
 const thickness=.43+.57*Math.abs(Math.cos(yaw));
 const broad=height*(BROWN_SIZE.w/BROWN_SIZE.h)*.94*thickness;
 // Sin cortes ni desvanecimientos repentinos: Brown continúa alejándose
 // hasta alcanzar el fondo del pasillo al acabar la secuencia.
 const farFade=1-smooth5((z-10.0)/4.5)*.23;
 ctx.save();ctx.translate(x,top);
 ctx.globalAlpha=farFade;
 ctx.filter='brightness(.76) contrast(1.18) saturate(.76)';
 const oppositeDirection=(yaw>Math.PI*.50);
 function paint(view,opacity){
   if(opacity<.003)return;
   const sprite=renderBrownRig(t,view);
   if(!sprite)return;
   ctx.save();ctx.globalAlpha*=opacity;
   // Mirar la espalda invierte el eje horizontal del personaje; el giro
   // sigue siempre la misma dirección, no alterna sprites de golpe.
   if(view==='back'){ctx.scale(-1,1);}
   const shift=(view==='back'?-1:1)*Math.sin(yaw)*broad*.055;
   ctx.drawImage(sprite,-broad*.5+shift,0,broad,height);
   ctx.restore();
 }
 if(blend<1)paint('front',1-blend);
 if(blend>0)paint('back',blend);
 ctx.restore();
 // El pie que carga peso genera una sombra de contacto que se reduce
 // con la distancia, sin dibujar una elipse flotante en pantalla.
 if(z<10.4){
   ctx.save();ctx.globalAlpha=clamp(.11+(10.4-z)*.016,.09,.26);
   const radius=clamp(126/z+28,28,95);
   const shadow=ctx.createRadialGradient(x,floor-6,1,x,floor-6,radius);
   shadow.addColorStop(0,'rgba(0,0,0,.88)');shadow.addColorStop(1,'rgba(0,0,0,0)');
   ctx.fillStyle=shadow;ctx.beginPath();
   ctx.ellipse(x,floor-6,radius,Math.max(7,radius*.18),0,0,Math.PI*2);ctx.fill();
   ctx.restore();
 }
}
function drawTorch(t){if(mode!=='inspeccion'||t<6.2||t>10.9)return;
 const amount=ease((t-6.2)/.4)*(1-ease((t-10.2)/.7));
 const shift=Math.sin((t-6.1)*.86)*600;
 const center=1080+shift-lookX*74;
 ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=amount*.75;
 const g=ctx.createRadialGradient(center,860,12,center,860,480);
 g.addColorStop(0,'rgba(182,204,205,.36)');g.addColorStop(.30,'rgba(77,102,107,.14)');g.addColorStop(1,'rgba(0,0,0,0)');
 ctx.fillStyle=g;ctx.translate(center,875);ctx.scale(1,.41);ctx.translate(-center,-875);
 ctx.fillRect(center-520,380,1040,940);ctx.restore();
}
function drawImpact(t){if(mode!=='mirada')return;let quake=0;for(const tm of [5.82,8.74]){const d=Math.abs(t-tm);quake+= (tm<6?11:33)*Math.max(0,1-d/(tm<6?.37:.43));}if(reduced)quake=0;ctx.translate(Math.sin(t*76)*quake,Math.cos(t*83)*quake*.62);}
function drawGraspingHand(t){if(mode!=='mirada'||t<6.9||t>10)return;
 if(brownRig?.v5){window.DDTBrownRigV5.drawHand(ctx,brownRig,t,lookX,lookY);return;}
 const come=ease((t-6.95)/1.3)*(1-ease((t-9.62)/.42));if(come<=0)return;
 const x=1470-lookX*135,y=270+come*330+lookY*90;
 ctx.save();ctx.globalAlpha=come*.58;ctx.translate(x,y);ctx.rotate(-.27+come*.22);
 const metal=ctx.createLinearGradient(-140,-50,60,220);
 metal.addColorStop(0,'#0c1010');metal.addColorStop(.35,'#53574f');metal.addColorStop(.65,'#1a2222');metal.addColorStop(1,'#050909');
 ctx.strokeStyle=metal;ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=69;
 ctx.beginPath();ctx.moveTo(-2,-220);ctx.quadraticCurveTo(-55,-35,-16,75);ctx.stroke();
 for(let i=0;i<4;i++){
  const bx=-57+i*30;
  ctx.lineWidth=22-i*1.8;ctx.strokeStyle=i%2?'#43463e':'#636559';
  ctx.beginPath();ctx.moveTo(-15,68);ctx.quadraticCurveTo(bx-19,120,bx-16,210+i*14);ctx.stroke();
  ctx.lineWidth=5;ctx.strokeStyle='#111717';ctx.beginPath();ctx.moveTo(bx-19,168);ctx.lineTo(bx-9,173);ctx.stroke();
 }
 ctx.restore();
}
function drawScareFace(t){if(mode!=='mirada'||t<8.42||t>10.25)return;
 const peak=ease((t-8.42)/.24)*(1-ease((t-9.73)/.45));if(peak<=0)return;
 const px=1040-lookX*320,py=510+peak*175-lookY*145;
 const h=780*peak,w=h*(frames.face?.naturalWidth/frames.face?.naturalHeight||.9);
 ctx.save();ctx.globalAlpha=peak;ctx.translate(px,py);ctx.rotate(-.17*peak);
 ctx.filter='brightness(.65) contrast(1.3) drop-shadow(0 13px 22px #000)';
 imageFit(frames.face,-w/2,-h/2,w,h);ctx.restore();
}
function drawChair(t){if(mode!=='silencio'||t<6.15||t>14.7)return;
 const inPlace=ease((t-6.15)/1.15)*(1-ease((t-13.9)/.8));
 const x=lerp(1500,1000,inPlace)-lookX*108;
 const settle=!reduced?Math.sin((t-7.3)*11)*9*Math.exp(-Math.max(0,t-7.3)*2.5):0;
 const y=lerp(570,760,inPlace)+settle;
 const sc=lerp(.65,1.18,inPlace);
 ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);ctx.rotate(-.06*inPlace+settle*.0008);
 const ink=ctx.createLinearGradient(-205,-300,190,360);
 ink.addColorStop(0,'#2b2c26');ink.addColorStop(.24,'#0c1010');ink.addColorStop(.58,'#30332d');ink.addColorStop(1,'#080c0e');
 ctx.filter='brightness(1.58) contrast(1.10) saturate(.64) drop-shadow(0 11px 20px #000)';
 imageFit(frames.chair,-176,-326,352,346);
 ctx.filter='none';
 ctx.fillStyle='#111716';ctx.fillRect(-174,0,348,32);
 ctx.fillStyle='#32352c';ctx.fillRect(-170,0,340,7);
 for(const xx of [-110,114]){
  ctx.fillStyle='#111717';ctx.fillRect(xx-15,44,31,390);
  ctx.fillStyle='#5e5e50';ctx.fillRect(xx-14,44,4,386);
 }
 ctx.restore();
}
function drawSecretEyes(t){if(mode!=='secreto'||t<7.2||t>12.2)return;
 const visible=ease((t-7.2)/.8)*(1-ease((t-10.2)/1.7));
 let power=visible*(lookX<-.20?1:.27);
 if(viewedEyes){power*=1-ease((t-10.15)/.55)}
 if(power<=.015)return;
 const px=250-lookX*210,py=735-lookY*115;
 ctx.save();ctx.globalAlpha=power;
 const face=ctx.createRadialGradient(px,py,15,px,py,165);
 face.addColorStop(0,'#030807ed');face.addColorStop(.65,'#010304d0');face.addColorStop(1,'#0000');ctx.fillStyle=face;
 ctx.beginPath();ctx.ellipse(px,py,168,120,-.08,0,Math.PI*2);ctx.fill();
 for(let i=0;i<2;i++){
  const ex=px+(i===0?-38:41),ey=py+(i===0?-5:3);
  const glow=ctx.createRadialGradient(ex,ey,0,ex,ey,30);
  glow.addColorStop(0,'#e1efc9');glow.addColorStop(.13,'#a5e0bb');glow.addColorStop(.46,'#4ba58e78');glow.addColorStop(1,'#4ba58e00');ctx.fillStyle=glow;
  ctx.beginPath();ctx.ellipse(ex,ey,30,21,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#d9f6c3';ctx.beginPath();ctx.ellipse(ex,ey,6.6,9,0,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}
function drawDust(t){ctx.save();const n=23;for(let i=0;i<n;i++){
 const z=(Math.sin(i*53.7)*.5+.5);
 const xx=240+((i*149+Math.sin(t*.19+i*2.7)*28)%1480)-lookX*33;
 const yy=300+((i*77+Math.sin(t*.13+i*5.2)*45)%700)-lookY*18;
 ctx.fillStyle='rgba(155,146,121,'+(.008+.015*z)+')';ctx.fillRect(xx,yy,z>0.6?1.5:1,z>0.7?1.5:1);
}ctx.restore();}
function drawUnderDesk(t){
 ctx.save();drawImpact(t);
 const crouch=ease((t-.35)/1.3);
 ctx.globalAlpha=crouch;
 parallax(frames.room,94,1,1.084,205);
 drawAmbientLife(t);
 // The director, moving chair and secret all live BEHIND the physical foreground.
 drawBrown(t);
 drawBreathingHaze(t);
 drawTorch(t);
 drawChair(t);
 drawGraspingHand(t);
 drawScareFace(t);
 drawSecretEyes(t);
 drawDust(t);
 // The wooden underside and the photographed door frame always win z-order.
 parallax(frames.foreground,154,1,1.15,208);
 // A weak breathing-induced exposure change, not fake falling snow.
 if(!reduced){const b=(Math.sin(t*2.12)+1)*.5;ctx.fillStyle='rgba(0,0,0,'+(.045+b*.055)+')';ctx.fillRect(0,0,W,H);}
 vignette(.72);ctx.restore();
}
function draw(t){if(!assetReady){ctx.fillStyle='#061010';ctx.fillRect(0,0,canvas.width,canvas.height);return;}
 ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
 ctx.fillStyle='#05090a';ctx.fillRect(0,0,W,H);
 const enter=ease((t-.22)/1.35);
 ctx.save();ctx.globalAlpha=1-enter;
 const zoom=1+enter*.39;
 const dx=-lookX*16,dy=enter*-155;
 ctx.drawImage(frames.office,(W-W*zoom)/2+dx,(H-H*zoom)/2+dy,W*zoom,H*zoom);
 const shade=ctx.createLinearGradient(0,0,0,H);shade.addColorStop(0,'#0000');shade.addColorStop(.6,'#0002');shade.addColorStop(1,'#000e');ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
 ctx.restore();
 if(enter>0.001)drawUnderDesk(t);
 // blinking light from corridor, always physically behind the desk
 const blink=(mode==='secreto'&&t>8&&t<9.5)?0.14:0;
 if(blink>0){ctx.fillStyle='rgba(29,53,56,'+blink+')';ctx.fillRect(0,0,W,H);}
 if(mode==='mirada' && Math.abs(t-8.74)<.13){const alpha=1-Math.abs(t-8.74)/.13;ctx.fillStyle='rgba(211,216,197,'+(.10*alpha)+')';ctx.fillRect(0,0,W,H);}
 ctx.setTransform(1,0,0,1,0,0);
}
// MOUSE: moving across the frame changes yaw and pitch; keyboard and touch also work.
stage.addEventListener('pointermove',ev=>{
 if(!playing&&!previewing)return;
 const rect=stage.getBoundingClientRect();
 if(ev.pointerType==='touch'||ev.pointerType==='pen'){
  if(!handheld)return;
  targetX=clamp(targetX+(ev.clientX-lastTouchX)/rect.width*3,-1,1);
  targetY=clamp(targetY+(ev.clientY-lastTouchY)/rect.height*2,-1,1);
  lastTouchX=ev.clientX;lastTouchY=ev.clientY;
 }else{
  targetX=clamp(((ev.clientX-rect.left)/rect.width-.5)*2.1,-1,1);
  targetY=clamp(((ev.clientY-rect.top)/rect.height-.5)*1.9,-1,1);
 }
 if(previewing){lookX=targetX;lookY=targetY;draw(nowSec);$('yaw-value').textContent=(lookX*28).toFixed(0)+'°';$('pitch-value').textContent=(lookY*16).toFixed(0)+'°';}
});
stage.addEventListener('pointerdown',ev=>{if(!playing)return;if(ev.pointerType!=='mouse'){handheld=true;lastTouchX=ev.clientX;lastTouchY=ev.clientY;stage.setPointerCapture(ev.pointerId);}});
stage.addEventListener('pointerup',()=>handheld=false);stage.addEventListener('pointercancel',()=>handheld=false);
addEventListener('keydown',ev=>{if(ev.code==='Escape'){ev.preventDefault();window.parent.postMessage({ddtDesk:'togglePause'},'*');return;}if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS'].includes(ev.code)){ev.preventDefault();keyState.add(ev.code);}});
addEventListener('keyup',ev=>keyState.delete(ev.code));
$('seek').addEventListener('input',ev=>seek(ev.target.value));
window.DDTDeskPreview={seek,select:activateMode,mode:()=>mode,projection:()=>brownProjection(nowSec),motion:()=>motionBrown(nowSec),motionAt:motionBrown,camera:()=>({eyeHeight:POV.eyeHeight,actorHeight:POV.actorHeight}),rigReady:()=>!!brownRig,backTexture:()=>Boolean(frames.brownBack?.naturalWidth),renderFrame:t=>draw(t)};
$('start').addEventListener('click',start);
$('replay').addEventListener('click',start);
$('reset').addEventListener('click',reset);
$('audio-toggle').addEventListener('click',toggleSound);
$('center-view').addEventListener('click',()=>{targetX=targetY=0;});
document.querySelectorAll('[data-mode]').forEach(el=>el.addEventListener('click',()=>activateMode(el.dataset.mode)));
// Integración en el juego: los modelos y movimientos son los del prototipo V4 aprobado.
let remotePaused=false;
const originalStart=start;
function bridgeStart(request){
  if(!assetReady){window.parent.postMessage({ddtDesk:'error',reason:'assets-not-ready'},'*');return;}
  const variant=MODES[request.mode]?request.mode:'inspeccion';
  activateMode(variant);
  volume=request.sound!==false;
  reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||Boolean(request.lowEffects);
  remotePaused=false;
  originalStart();
  if(!volume&&master)master.gain.value=0;
  window.parent.postMessage({ddtDesk:'started',mode},'*');
}
function bridgePause(){
  if(remotePaused||!playing)return;
  remotePaused=true;pausedAt=performance.now();playing=false;playEpoch++;
  if(acu&&acu.state==='running')acu.suspend();
}
function bridgeResume(){
  if(!remotePaused)return;
  const stamp=performance.now();
  startAt+=stamp-pausedAt;lastAt=stamp;pausedAt=null;
  remotePaused=false;playing=true;playEpoch++;
  if(acu&&volume)acu.resume();
  const epoch=playEpoch;requestAnimationFrame(t=>loop(t,epoch));
}
function bridgeStop(){
  playEpoch++;playing=false;remotePaused=false;pausedAt=null;
  if(acu&&acu.state==='running')acu.suspend();
  caption.textContent='';modal.classList.add('hide');
}
addEventListener('message',ev=>{
  if(ev.source!==parent||!ev.data?.ddtDesk)return;
  const {ddtDesk}=ev.data;
  if(ddtDesk==='start')bridgeStart(ev.data);
  else if(ddtDesk==='pause')bridgePause();
  else if(ddtDesk==='resume')bridgeResume();
  else if(ddtDesk==='stop')bridgeStop();
});
window.DDTDeskEmbedded={
  start:bridgeStart,pause:bridgePause,resume:bridgeResume,stop:bridgeStop,
  state:()=>({ready:assetReady,playing,mode,seconds:nowSec,reduced,audio:acu?.state||'none'}),
  preview:at=>{seek(at);return mode;}
};
activateMode(mode);
})();
