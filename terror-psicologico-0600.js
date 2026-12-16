/* DESPUÉS DEL TIMBRE — SIETE CINTAS: PARTITURA DEL VACÍO
 * Banda sonora ambiental ORIGINAL para las siete memorias de las 06:00.
 * Síntesis WebAudio, sin muestras de terceros ni solicitudes de red.
 * Usa el contexto y mezclador de efectos del CRT: respeta pausa, sonido y cierres.
 */
(()=>{'use strict';
const scores=Object.freeze([
  {title:'Detrás del horario',root:46.25,bpm:51,notes:[0,null,1,null,6,null,1,null],timbre:'triangle',noise:.012,pulse:.082,heartbeat:1},
  {title:'Asistencia',root:43.65,bpm:58,notes:[0,null,0,1,null,6,null,1],timbre:'sine',noise:.021,pulse:.091,heartbeat:2},
  {title:'Papel cuadriculado',root:48.99,bpm:54,notes:[1,null,0,null,6,7,1,null],timbre:'triangle',noise:.013,pulse:.071,heartbeat:0},
  {title:'Sellado',root:41.20,bpm:63,notes:[0,null,6,null,1,null,0,6],timbre:'triangle',noise:.017,pulse:.091,heartbeat:2},
  {title:'Páginas arrancadas',root:51.91,bpm:45,notes:[0,null,null,null,1,null,null,null],timbre:'sine',noise:.008,pulse:.024,heartbeat:0},
  {title:'Hoja suelta',root:38.89,bpm:57,notes:[0,null,1,null,0,null,6,null],timbre:'sine',noise:.024,pulse:.057,heartbeat:1},
  {title:'Margen interior',root:36.71,bpm:66,notes:[0,1,null,6,null,0,1,6],timbre:'triangle',noise:.018,pulse:.106,heartbeat:2}
]);
let active=null,stepTimer=null,stepIndex=0,nextBeat=0;
let enabled=true,paused=false,tension=0,focus=false;
const minGain=.00001;
const semitone=step=>Math.pow(2,step/12);
function automate(param,target,seconds=.18){
  const c=active?.ctx;if(!c)return;
  const now=c.currentTime;
  try{param.cancelScheduledValues(now);
    param.setValueAtTime(Math.max(minGain,param.value),now);
    param.linearRampToValueAtTime(Math.max(minGain,target),now+seconds);
  }catch(_){}
}
function scoreLevel(){
  if(!active||!enabled||paused||focus)return focus&&active&&enabled&&!paused?.075:minGain;
  return active.night===5?.26:.35;
}
function applyLevel(seconds=.18){
  if(active)automate(active.master.gain,scoreLevel(),seconds);
}
function connectConstant(ctx,kind,freq,amount,target,filter){
  const osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.type=kind;osc.frequency.value=freq;gain.gain.value=amount;
  osc.connect(gain);gain.connect(filter);osc.start();
  return osc;
}
function makeNoise(ctx){
  const length=Math.max(1024,Math.floor(ctx.sampleRate*1.7));
  const buffer=ctx.createBuffer(1,length,ctx.sampleRate);
  const channel=buffer.getChannelData(0);
  // Ruido determinista de cinta, de baja energía; no muestras ni audio externo.
  let seed=119299;
  for(let i=0;i<length;i++){seed=(Math.imul(seed,1664525)+1013904223)|0;
    channel[i]=((seed>>>1)/1073741824-1)*.52;}
  const noise=ctx.createBufferSource();
  noise.buffer=buffer;noise.loop=true;return noise;
}
function stop(){
  if(stepTimer!==null){clearInterval(stepTimer);stepTimer=null;}
  const old=active;active=null;paused=false;focus=false;nextBeat=0;stepIndex=0;tension=0;
  if(!old)return;
  try{
    const now=old.ctx.currentTime;
    old.master.gain.cancelScheduledValues(now);
    old.master.gain.setValueAtTime(Math.max(minGain,old.master.gain.value),now);
    old.master.gain.exponentialRampToValueAtTime(minGain,now+.11);
    for(const node of old.running)try{node.stop(now+.13)}catch(_){}
    old.master.onended=null;
  }catch(_){}
}
function start(night,ctx,destination){
  if(!ctx||!destination||!ctx.createOscillator||!ctx.createGain)return false;
  const index=Math.max(1,Math.min(7,Number(night)||1));
  stop();
  try{
    const profile=scores[index-1],master=ctx.createGain();
    master.gain.value=minGain;master.connect(destination);
    const filter=ctx.createBiquadFilter();filter.type='lowpass';
    filter.frequency.value=index===5?230:390;filter.Q.value=.55;
    filter.connect(master);
    const d1=connectConstant(ctx,'sine',profile.root,.052,master,filter);
    const d2=connectConstant(ctx,'triangle',profile.root*semitone(1)*.998,.022,master,filter);
    const d3=connectConstant(ctx,'sine',profile.root*.5,.046,master,filter);
    const lfo=ctx.createOscillator(),lfoGain=ctx.createGain();
    lfo.type='sine';lfo.frequency.value=.07+index*.007;lfoGain.gain.value=profile.root*.004;
    lfo.connect(lfoGain);lfoGain.connect(d2.frequency);lfo.start();
    const noise=makeNoise(ctx);
    const noiseBand=ctx.createBiquadFilter();noiseBand.type='lowpass';
    noiseBand.frequency.value=index===6?520:260;noiseBand.Q.value=.75;
    const noiseGain=ctx.createGain();noiseGain.gain.value=profile.noise;
    noise.connect(noiseBand);noiseBand.connect(noiseGain);noiseGain.connect(master);noise.start();
    active={night:index,ctx,master,profile,running:[d1,d2,d3,lfo,noise],started:ctx.currentTime};
    paused=false;nextBeat=ctx.currentTime+.12;stepIndex=0;tension=0;focus=false;
    applyLevel(.65);
    stepTimer=setInterval(schedule,130);
    schedule();
    // Se reanuda con un gesto real; no intentamos saltarnos el bloqueo de autoplay.
    return true;
  }catch(e){stop();return false;}
}
function tone(ctx,time,freq,volume,duration=.72){
  const osc=ctx.createOscillator(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
  osc.type=active.profile.timbre;osc.frequency.setValueAtTime(freq,time);
  osc.frequency.exponentialRampToValueAtTime(freq*.996,time+duration);
  filter.type='lowpass';filter.frequency.value=360;filter.Q.value=.6;
  gain.gain.setValueAtTime(minGain,time);
  gain.gain.exponentialRampToValueAtTime(Math.max(minGain,volume),time+.06);
  gain.gain.exponentialRampToValueAtTime(minGain,time+duration);
  osc.connect(filter);filter.connect(gain);gain.connect(active.master);
  osc.onended=()=>{try{osc.disconnect();filter.disconnect();gain.disconnect();}catch(_){}};
  osc.start(time);osc.stop(time+duration+.03);
}
function beat(ctx,time,root,volume){
  for(const [offset,mul] of [[0,1],[.18,.66]]){
    const osc=ctx.createOscillator(),g=ctx.createGain();
    osc.type='sine';osc.frequency.setValueAtTime(root*1.7,time+offset);
    osc.frequency.exponentialRampToValueAtTime(root*.9,time+offset+.22);
    g.gain.setValueAtTime(minGain,time+offset);
    g.gain.exponentialRampToValueAtTime(volume*mul,time+offset+.015);
    g.gain.exponentialRampToValueAtTime(minGain,time+offset+.26);
    osc.connect(g);g.connect(active.master);
    osc.onended=()=>{try{osc.disconnect();g.disconnect()}catch(_){}};
    osc.start(time+offset);osc.stop(time+offset+.3);
  }
}
function schedule(){
  const s=active;if(!s||paused||focus||!enabled||s.ctx.state!=='running')return;
  const now=s.ctx.currentTime,profile=s.profile;
  const interval=60/profile.bpm/2;
  if(nextBeat<now-.2)nextBeat=now+.06;
  while(nextBeat<now+.35){
    const i=stepIndex++,note=profile.notes[i%profile.notes.length];
    if(note!==null){
      const frequency=profile.root*4*semitone(note+(Math.floor(i/profile.notes.length)%2?0:0));
      tone(s.ctx,nextBeat,frequency,profile.pulse*(1+tension*.28),indexDuration(s.night,interval));
    }
    if(profile.heartbeat && i%(profile.heartbeat===2?4:8)===0){
      beat(s.ctx,nextBeat,profile.root,.026+(.018*tension));
    }
    nextBeat+=interval;
  }
}
function indexDuration(night,interval){return night===5?Math.min(1.7,interval*1.1):Math.min(1.15,interval*1.4)}
function pause(){paused=true;applyLevel(.13)}
function resume(){if(!active)return;paused=false;nextBeat=active.ctx.currentTime+.05;applyLevel(.2);schedule()}
function setEnabled(value){enabled=Boolean(value);applyLevel(.12);
  if(enabled && !paused && active){nextBeat=Math.max(nextBeat,active.ctx.currentTime+.05);schedule();}}
function setTension(value){tension=Math.max(0,Math.min(1,Number(value)||0))}
function setFocus(value){focus=Boolean(value);applyLevel(.22);
  if(!focus&&active)nextBeat=active.ctx.currentTime+.09;}
function status(){return{night:active?.night??null,playing:Boolean(active&&!paused&&enabled&&!focus),
    enabled,paused,focus,tension,score:active?.profile.title||null};}
window.DDTPsychScore=Object.freeze({start,stop,pause,resume,setEnabled,setTension,setFocus,status,
  profiles:scores.map(x=>({title:x.title,bpm:x.bpm,root:x.root}))});
window.addEventListener('pagehide',stop);
})();