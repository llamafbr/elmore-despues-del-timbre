/* DESPUÉS DEL TIMBRE — Cinemáticas de puertas. Beta 3.11.3.
   Solo se activan al romperse una puerta según la tirada original del 30 %. */
(() => {
  'use strict';
  let scene=null, inFrame=false;
  const dualChance=.08,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
  const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
  const realImpact=resolveDoorImpact,realAdvance=advance,realFrame=frame,realDraw=draw;
  const realPause=pauseGame,realResume=resumeGame,realShow=showFront;
  const realRefreshHud=refreshImmersiveHud;
  const duration={clown:8100,dual:8300},rupture={clown:6250,dual:5750};
  const times={
    clown:[[1080,'impact'],[2300,'step'],[5350,'rush'],[6000,'impact'],[6250,'break']],
    dual:[[990,'impact'],[2700,'impact'],[4270,'scratch'],[5370,'scratch'],[5750,'break']]
  };
  function choose(actor){
    const partner=game.cast?.find(item=>item.id===(actor.id===4?6:4));
    const nearby=partner && game.elapsed>=partner.arrival &&
      (partner.room===DOOR || partner.room===0) &&
      partner.state!=='recover'&&partner.state!=='lure';
    if(nearby && Math.random()<dualChance)return 'dual';
    return actor.id===4?'clown':null;
  }
  function begin(actor,kind){
    scene={kind,start:performance.now(),pausedAt:null,next:0,
      debris:Array.from({length:47},(_,i)=>({
        x:364+(i*61)%226,y:82+(i*113)%320,
        dx:((i*37)%29-14)*2.1,dy:-19-(i*17)%47,
        w:3+(i*7)%13,h:4+(i*5)%18,
        a:((i*19)%23-11)*.065
      }))
    };
    game.room=OFFICE;game.switchAt=game.elapsed;
    byId('monitor-glass').removeAttribute('data-transition');
    alertPlayer(kind==='dual'
      ?'¡El payaso golpea! Nicole está manipulando las bisagras.'
      :'El payaso golpea. Parece que sus pasos se alejan.',true);
    refresh();
  }
  function effect(kind){
    if(kind==='impact'){
      grit(.16,.27,175,.22);tone(61,.35,.12,'triangle');
    }else if(kind==='step'){
      [0,.16,.3].forEach((delay,i)=>{
        grit(.045+i*.018,.14,300,.4,delay);tone(85+i*9,.11,.036,'triangle',delay);
      });
    }else if(kind==='rush'){
      [0,.11,.23,.34].forEach((delay,i)=>grit(.075+i*.01,.13,260,.4,delay));
    }else if(kind==='scratch'){
      grit(.16,.44,1680,.6);grit(.09,.24,820,.5,.13);
    }else{
      playRecordedEffect('door',.78,.30);
      grit(.28,.99,270,.2);grit(.19,.62,1200,.3,.04);
      grit(.12,.80,2400,.3,.12);tone(47,.84,.14,'sawtooth');
    }
  }
  function tick(now){
    if(!scene||game.phase!=='playing'||document.hidden||scene.pausedAt!==null)return;
    const t=now-scene.start,beats=times[scene.kind];
    while(scene.next<beats.length&&t>=beats[scene.next][0])
      effect(beats[scene.next++][1]);
    if(t>=duration[scene.kind]){
      const kind=scene.kind;scene=null;lastFrame=now;
      alertPlayer(kind==='dual'
        ?'¡Doble Pesadilla! Nicole y el payaso han destrozado la puerta. ¡Ilumina el acceso!'
        :'¡Falsa Calma! El payaso ha arrancado la puerta. ¡Usa la linterna!',true);
      refresh();
    }
  }
  function sprite(id,x,feet,height,tilt=0){
    const p=id===4?sprites[4]:restoredActors[6];
    if(!p?.width||!p?.height)return;
    const w=height*p.width/p.height;
    ctx.save();ctx.translate(x,feet-height*.52);ctx.rotate(tilt);
    ctx.filter=id===4?'brightness(.64) contrast(1.35) saturate(.72)'
      :'brightness(.59) contrast(1.40) saturate(.66)';
    ctx.shadowColor='#080a09';ctx.shadowBlur=15;
    ctx.drawImage(p,-w/2,-height*.48,w,height);ctx.restore();
  }
  function render(now){
    if(!scene||!artReady||game.room!==OFFICE||game.phase==='lost')return;
    const t=clamp((scene.pausedAt??now)-scene.start,0,duration[scene.kind]);
    const impact=rupture[scene.kind],broken=t>=impact;
    const [x,y,w,h]=receptionDoor,fall=ease((t-impact)/1250);
    const rush=ease((t-impact)/1750),texture=doorTexture(w,h,false);
    let quake=0;
    if(!reducedMotion&&!mixPrefs.lowEffects){
      const impacts=times[scene.kind].filter(x=>x[1]==='impact'||x[1]==='break');
      for(const [at,type] of impacts)quake+=
        (type==='break'?10:3)*Math.max(0,1-Math.abs(t-at)/(type==='break'?650:240));
    }
    ctx.save();ctx.setTransform(canvas.width/800,0,0,canvas.height/500,0,0);
    ctx.translate(Math.sin(t*.071)*quake,Math.cos(t*.092)*quake*.6);
    // El fondo, la iluminación, los objetos y el CRT siguen siendo los originales.
    ctx.fillStyle='#080b0acc';ctx.fillRect(x+6,y+5,w-12,h-10);
    if(broken){
      const light=ctx.createRadialGradient(x+w*.6,y+h*.45,4,x+w*.6,y+h*.45,w);
      light.addColorStop(0,'#a1282736');light.addColorStop(1,'#0000');
      ctx.fillStyle=light;ctx.fillRect(x-25,y-15,w+50,h+30);
      ctx.save();ctx.beginPath();ctx.rect(x+8,y+5,w-16,h-10);ctx.clip();
      if(scene.kind==='dual'){
        sprite(4,x+w*.31+17*rush,y+h+16,195+51*rush,-.12);
        sprite(6,x+w*.72-12*rush,y+h+19,210+58*rush,.08);
      }else sprite(4,x+w*.5,y+h+20,215+126*rush,-.07);
      ctx.restore();
    }else{
      if(texture)ctx.drawImage(texture,x,y,w,h);
      else{ctx.fillStyle='#515b53';ctx.fillRect(x,y,w,h);}
      if(t>960){
        ctx.beginPath();ctx.moveTo(x+w*.32,y+h*.19);
        ctx.lineTo(x+w*.45,y+h*.41);ctx.lineTo(x+w*.38,y+h*.61);
        ctx.lineTo(x+w*.53,y+h*.77);
        ctx.strokeStyle='#12191bdc';ctx.lineWidth=3.9;ctx.stroke();
        ctx.strokeStyle='#adb0a26e';ctx.lineWidth=1.2;ctx.stroke();
      }
      if(scene.kind==='dual'&&t>3850){
        const crack=ease((t-3850)/1750);
        ctx.strokeStyle='rgba(232,144,122,'+(.34+.4*crack)+')';
        ctx.lineWidth=2+crack*3;
        for(let i=0;i<4;i++){
          ctx.beginPath();ctx.moveTo(x+w-14,y+35+i*73);
          ctx.lineTo(x+w-36-crack*26,y+49+i*73);
          ctx.lineTo(x+w-21-crack*45,y+78+i*73);ctx.stroke();
        }
      }
      if(scene.kind==='clown'&&t>5150){
        ctx.fillStyle='rgba(142,23,22,'+(.11+.30*ease((t-5150)/1100))+')';
        ctx.fillRect(x+15,y+12,w-30,h-24);
      }
    }
    if(broken){
      for(let i=0;i<3;i++){
        const seg=w/3;
        ctx.save();
        ctx.translate(x+seg*(i+.5)+(i-1)*34*fall,
          y+h*.5+fall*(74+(i%2)*62));
        ctx.rotate((i-1)*.52*fall+(i===1?.21*fall:0));
        ctx.scale(1+fall*.35,1+fall*.10);
        if(texture)ctx.drawImage(texture,texture.width*i/3,0,
          texture.width/3,texture.height,-seg/2,-h/2,seg,h);
        else{ctx.fillStyle='#535b53';ctx.fillRect(-seg/2,-h/2,seg,h);}
        ctx.strokeStyle='#919e92';ctx.lineWidth=1.5;
        ctx.strokeRect(-seg/2,-h/2,seg,h);ctx.restore();
      }
      const age=(t-impact)/1000;
      for(const d of scene.debris){
        const f=clamp(age,0,1.65),fade=1-clamp((age-1.03)/.65);
        if(fade<=0)continue;
        ctx.save();ctx.globalAlpha=fade*.88;
        ctx.translate(d.x+d.dx*f*2.7,d.y+d.dy*f*2.5+155*f*f);
        ctx.rotate(d.a*f*7);ctx.fillStyle=d.w%2?'#8c9487':'#343c39';
        ctx.fillRect(-d.w/2,-d.h/2,d.w,d.h);ctx.restore();
      }
      const flash=1-clamp((t-impact)/180);
      if(flash>0){
        ctx.fillStyle='rgba(240,224,205,'+(flash*(mixPrefs.lowEffects?.13:.32))+')';
        ctx.fillRect(0,0,800,500);
      }
    }
    const label=scene.kind==='dual'?'DOBLE PESADILLA':'FALSA CALMA';
    const warning=broken?'LA PUERTA HA CEDIDO':
      scene.kind==='dual'?(t>3900?'NICOLE ATACA LAS BISAGRAS':'NO ES SOLO EL PAYASO'):
      t>5100?'CORRE HACIA TI':t>1600?'SUS PASOS SE ALEJAN':'ALGO GOLPEA LA HOJA';
    ctx.fillStyle='#090b0be6';ctx.fillRect(13,434,390,48);
    ctx.fillStyle='#e2d6c9';ctx.font='bold 14px Impact,Arial,sans-serif';
    ctx.fillText(label,25,453);
    ctx.fillStyle=broken?'#e77b70':'#b0a7a0';
    ctx.font='bold 11px monospace';ctx.fillText(warning,25,469);
    ctx.restore();
  }
  resolveDoorImpact=function(actor,dt){
    const already=Boolean(actor.doorBreached);
    const result=realImpact(actor,dt);
    if(!already&&actor.doorBreached&&(actor.id===4||actor.id===6)){
      const mode=choose(actor);
      if(mode)begin(actor,mode);
    }
    return result;
  };
  // Bloquear el reloj SOLO cuando el tiempo procede del render interactivo.
  // Los pasos de simulación acelerada y las pruebas automáticas siguen disponibles.
  advance=function(dt){if(inFrame&&scene)return;return realAdvance(dt);};
  draw=function(now){realDraw(now);render(now);};
  frame=function(now){
    tick(now);inFrame=true;
    try{realFrame(now);}finally{inFrame=false;}
  };
  pauseGame=function(...args){
    if(scene&&scene.pausedAt===null)scene.pausedAt=performance.now();
    return realPause(...args);
  };
  resumeGame=function(...args){
    if(scene&&scene.pausedAt!==null){
      scene.start+=performance.now()-scene.pausedAt;scene.pausedAt=null;
    }
    return realResume(...args);
  };
  showFront=function(mode){
    if(mode!=='turn')scene=null;
    return realShow(mode);
  };
  refreshImmersiveHud=function(...args){
    const result=realRefreshHud(...args);
    if(scene&&frontMode==='turn')byId('hud-interface').inert=true;
    return result;
  };
  document.addEventListener('keydown',event=>{
    if(!scene||frontMode!=='turn'||game.phase!=='playing')return;
    if(event.code==='Escape'||event.code==='KeyM')return;
    event.preventDefault();event.stopImmediatePropagation();
  },true);
  // Tras cambiar de turno o restaurar partida no quedan animaciones obsoletas.
  const realSetup=setupCompleteTurn,realRestore=restoreCompleteTurn;
  setupCompleteTurn=function(...args){scene=null;return realSetup(...args);};
  restoreCompleteTurn=function(...args){scene=null;return realRestore(...args);};
  window.DDTDoorCinematics={active:()=>scene?.kind||null,
    // Solo para las pruebas de integración.
    flush:()=>{if(scene){scene.start=performance.now()-duration[scene.kind]-20;tick(performance.now());}}
  };
})();