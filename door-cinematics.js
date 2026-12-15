/* DESPUÉS DEL TIMBRE — Rotura cinematográfica física (revisión visual).
   Se reutiliza la fotografía real de la persiana y el render de la conserjería.
   No altera la tirada del 30 %, ni la reparación, ni las partidas guardadas. */
(() => {
  'use strict';
  let scene=null, inFrame=false;
  const dualChance=.08;
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
  const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
  const realImpact=resolveDoorImpact,realAdvance=advance,realFrame=frame;
  const realPause=pauseGame,realResume=resumeGame,realShow=showFront;
  const realHud=refreshImmersiveHud,realLeaf=paintReceptionLeaf;
  const duration={clown:8100,dual:8300},rupture={clown:6250,dual:5750};
  const cues={
    clown:[[1080,'impact'],[2300,'step'],[5350,'rush'],[6000,'impact'],[6250,'break']],
    dual:[[990,'impact'],[2700,'impact'],[4270,'scratch'],[5370,'scratch'],[5750,'break']]
  };
  const lowerSlats=10;

  function choose(actor){
    const partner=game.cast?.find(item=>item.id===(actor.id===4?6:4));
    const together=partner && game.elapsed>=partner.arrival &&
      (partner.room===DOOR || partner.room===0) &&
      partner.state!=='recover'&&partner.state!=='lure';
    if(together && Math.random()<dualChance)return 'dual';
    return actor.id===4?'clown':null;
  }
  function begin(actor,kind){
    const debris=Array.from({length:34},(_,i)=>{
      const s=(i*173+43)%97/97,angle=((i*43)%137)/137*Math.PI*1.25;
      const speed=22+((i*57)%89);
      return {
        x:kind==='dual'?.85:.50,
        y:kind==='dual'?.51:.43,
        vx:Math.cos(angle)*speed*(kind==='dual'?.68:1.04),
        vy:-Math.abs(Math.sin(angle)*speed)-15,
        size:.55+((i*37)%28)/24,
        delay:(i%4)*.027,
        spin:(i%2?1:-1)*(.2+(i%7)*.14),
        tint:i%5
      };
    });
    scene={kind,start:performance.now(),pausedAt:null,next:0,debris};
    game.room=OFFICE;game.switchAt=game.elapsed;
    byId('monitor-glass').removeAttribute('data-transition');
    alertPlayer(kind==='dual'
      ?'¡El payaso golpea! Nicole está manipulando las bisagras.'
      :'El payaso golpea. Parece que sus pasos se alejan.',true);
    refresh();
  }
  function sound(kind){
    if(kind==='impact'){
      grit(.13,.33,176,.25);tone(61,.34,.075,'triangle');
      grit(.062,.15,1130,.31,.05);
    }else if(kind==='step'){
      [0,.16,.3].forEach((delay,i)=>{
        grit(.041+i*.012,.16,280,.4,delay);
        tone(74+i*6,.15,.029,'triangle',delay);
      });
    }else if(kind==='rush'){
      [0,.10,.24,.36].forEach((delay,i)=>grit(.075+i*.01,.14,265,.40,delay));
    }else if(kind==='scratch'){
      grit(.13,.48,1690,.55);grit(.07,.38,650,.56,.14);
    }else{
      playRecordedEffect('door',.77,.27);
      grit(.27,1.10,270,.22);
      grit(.17,.61,1120,.35,.08);
      grit(.08,.84,2100,.37,.14);
      tone(49,.73,.11,'sawtooth');
    }
  }
  function tick(now){
    if(!scene||game.phase!=='playing'||document.hidden||scene.pausedAt!==null)return;
    const time=now-scene.start,beats=cues[scene.kind];
    while(scene.next<beats.length&&time>=beats[scene.next][0])
      sound(beats[scene.next++][1]);
    if(time>=duration[scene.kind]){
      const kind=scene.kind;
      scene=null;lastFrame=now;
      alertPlayer(kind==='dual'
        ?'¡Doble Pesadilla! Nicole y el payaso han destrozado la puerta. ¡Ilumina el acceso!'
        :'¡Falsa Calma! El payaso ha arrancado la puerta. ¡Usa la linterna!',true);
      refresh();
    }
  }

  // El sprite queda en la profundidad del pasillo: nunca por delante del
  // marco, del escritorio, de los objetos ni de la pantalla CRT.
  function drawFigure(id,x,feet,height,angle=0){
    const image=id===4?sprites[4]:restoredActors[6];
    if(!image?.width||!image?.height)return;
    const width=height*image.width/image.height;
    ctx.save();
    ctx.translate(x,feet-height*.51);
    ctx.rotate(angle);
    ctx.filter=id===4
      ?'brightness(.56) contrast(1.21) saturate(.72)'
      :'brightness(.60) contrast(1.19) saturate(.68)';
    ctx.shadowColor='#080a09';ctx.shadowBlur=10;
    ctx.drawImage(image,-width/2,-height*.49,width,height);
    ctx.restore();
  }

  function drawDent(cx,cy,rx,ry,power){
    if(power<=0)return;
    ctx.save();
    ctx.translate(cx,cy);ctx.scale(1,ry/rx);
    const dent=ctx.createRadialGradient(-rx*.12,-rx*.20,rx*.04,0,0,rx);
    dent.addColorStop(0,'rgba(9,12,11,'+(.34*power)+')');
    dent.addColorStop(.54,'rgba(26,25,19,'+(.20*power)+')');
    dent.addColorStop(.86,'rgba(203,171,111,'+(.11*power)+')');
    dent.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=dent;ctx.beginPath();ctx.arc(0,0,rx,0,Math.PI*2);ctx.fill();
    ctx.restore();
    // Dos aristas en el acabado de acero; no una grieta de cristal dibujada encima.
    ctx.save();ctx.globalAlpha=.31*power;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(cx-rx*.63,cy-ry*.16);
    ctx.quadraticCurveTo(cx-rx*.10,cy-ry*.74,cx+rx*.48,cy-ry*.34);
    ctx.strokeStyle='#8c826d';ctx.lineWidth=.58;ctx.stroke();
    ctx.beginPath();ctx.moveTo(cx-rx*.63,cy+ry*.02);
    ctx.quadraticCurveTo(cx-rx*.03,cy+ry*.39,cx+rx*.47,cy);
    ctx.strokeStyle='#09100e';ctx.lineWidth=1.35;ctx.stroke();
    ctx.restore();
  }

  function drawDamage(x,y,w,h,t){
    const dual=scene.kind==='dual';
    const first=ease((t-(dual?950:1040))/410);
    const second=ease((t-(dual?2640:5910))/470);
    drawDent(x+w*.48,y+h*.37,60,29,first*(dual?.74:.72));
    drawDent(x+w*.57,y+h*.60,72,37,second*(dual?.88:.93));
    if(dual){
      const pry=ease((t-3970)/1500);
      if(pry>0){
        ctx.save();ctx.lineJoin='round';
        // La guía derecha se desgarra: sombra, metal expuesto y remaches.
        ctx.beginPath();
        ctx.moveTo(x+w-18,y+96);
        ctx.lineTo(x+w-23-8*pry,y+153);
        ctx.lineTo(x+w-16-16*pry,y+209);
        ctx.lineTo(x+w-25-13*pry,y+263);
        ctx.strokeStyle='rgba(5,9,9,'+(.80*pry)+')';
        ctx.lineWidth=3.0;ctx.stroke();
        ctx.translate(-1.6,0);
        ctx.strokeStyle='rgba(208,177,124,'+(.70*pry)+')';
        ctx.lineWidth=1.15;ctx.stroke();
        for(let i=0;i<5;i++){
          const yy=y+92+i*47;
          ctx.beginPath();ctx.moveTo(x+w-19,yy);
          ctx.lineTo(x+w-27-4*(i%2),yy+9);
          ctx.strokeStyle='rgba(5,8,8,'+(.45*pry)+')';
          ctx.lineWidth=1.7;ctx.stroke();
        }
        ctx.restore();
      }
    }else{
      const strain=ease((t-5230)/1180);
      if(strain>0)drawDent(x+w*.46,y+h*.47,89,50,strain*.56);
    }
    // Rozaduras cortas de pintura al arañarse la persiana. Pasadas fijas,
    // sin partículas blancas ni bordes planos que parezcan pegatinas.
    if(first>0){
      ctx.save();ctx.globalAlpha=.13*first;
      for(let i=0;i<17;i++){
        const sx=x+47+(i*29)%139;
        const sy=y+78+(i*67)%172;
        ctx.beginPath();
        ctx.moveTo(sx,sy);ctx.lineTo(sx+7+(i%3)*3,sy-1+(i%5)*.8);
        ctx.strokeStyle=i%3?'#ac9b74':'#161d19';
        ctx.lineWidth=.6+(i%3)*.17;ctx.stroke();
      }
      ctx.restore();
    }
  }

  function metalSlat(tex,sourceY,sourceH,x,y,w,h,rotation,fold){
    const texWidth=tex.width,texHeight=tex.height;
    const ox=12,tw=w-2*ox;
    ctx.save();
    ctx.translate(x+w/2,y+h/2);ctx.rotate(rotation);
    // Bordes rotos irregulares en vez de placas rectangulares gigantes.
    ctx.beginPath();
    ctx.moveTo(-tw/2,-h/2+1.1);
    ctx.lineTo(-tw*.17,-h/2-1.6);
    ctx.lineTo(tw*.19,-h/2+.5);
    ctx.lineTo(tw/2,-h/2+2.1);
    ctx.lineTo(tw/2-2.7,h/2-2);
    ctx.lineTo(tw*.30,h/2+.7);
    ctx.lineTo(-tw*.20,h/2-1.2);
    ctx.lineTo(-tw/2+1,h/2-1);
    ctx.closePath();ctx.clip();
    ctx.drawImage(tex,
      texWidth*ox/w,texHeight*sourceY/330,
      texWidth*tw/w,Math.max(1,texHeight*sourceH/330),
      -tw/2,-h/2,tw,h);
    // Reforzar volumen en las curvas y reflejos de los cantos.
    const rib=ctx.createLinearGradient(0,-h/2,0,h/2);
    rib.addColorStop(0,'rgba(212,197,157,.20)');
    rib.addColorStop(.14,'rgba(22,28,26,.07)');
    rib.addColorStop(.53,'rgba(6,10,9,'+(.05+fold*.16)+')');
    rib.addColorStop(.86,'rgba(3,8,7,.42)');
    rib.addColorStop(1,'rgba(183,167,122,.24)');
    ctx.fillStyle=rib;ctx.fillRect(-tw/2,-h/2,tw,h);
    ctx.strokeStyle='rgba(12,16,15,.80)';
    ctx.lineWidth=1.9;ctx.beginPath();
    ctx.moveTo(-tw/2,h/2-.6);
    ctx.lineTo(tw/2,h/2-1.8);ctx.stroke();
    ctx.restore();
  }

  function drawFoldingSlats(tex,x,y,w,h,age,dual){
    const insideTop=22,insideEnd=315;
    const available=insideEnd-insideTop,part=available/lowerSlats;
    // Los perfiles inferiores se sueltan primero; los superiores caen con
    // un pequeño retraso. El peso los apila EN el umbral, no sobre la mesa.
    for(let i=lowerSlats-1;i>=0;i--){
      const delay=(lowerSlats-1-i)*.063+(dual?.035:0);
      const f=ease((age-delay)/1.14);
      const sy=insideTop+i*part;
      const targetY=h-77+(i%3)*5+(lowerSlats-1-i)*2.7;
      const yy=y+sy+(targetY-sy)*f;
      const dw=w-4-(i%3)*2.3*f;
      const dh=part*(1-.18*f);
      const shift=Math.sin(i*2.35)*f*(dual?17:11);
      const angle=Math.sin(i*1.76)*(dual?.18:.125)*f;
      ctx.save();
      const depth=Math.max(0,1-f);
      if(depth<.62)ctx.shadowColor='rgba(0,0,0,.55)';
      ctx.shadowBlur=depth<.62?4:1;
      metalSlat(tex,sy,part,x+2+shift,yy,dw,dh,angle,f);
      ctx.restore();
    }
  }

  function drawDamagedFrame(tex,x,y,w,h,age,dual){
    // Los carriles siguen fijos en la pared. El de Nicole cede hacia dentro.
    ctx.save();
    const rail=11;
    ctx.drawImage(tex,0,0,tex.width*rail/w,tex.height,
      x,y,rail,h);
    ctx.drawImage(tex,tex.width*(w-rail)/w,0,tex.width*rail/w,tex.height,
      x+w-rail,y,rail,h);
    ctx.drawImage(tex,0,0,tex.width,tex.height*19/h,x,y,w,19);
    const split=ease((age-.11)/1.07);
    if(dual){
      ctx.beginPath();ctx.moveTo(x+w-12,y+126);
      ctx.lineTo(x+w-17-7*split,y+180);
      ctx.lineTo(x+w-12-13*split,y+236);
      ctx.lineTo(x+w-24-9*split,y+309);
      ctx.strokeStyle='rgba(10,13,12,.87)';
      ctx.lineWidth=5;ctx.stroke();
      ctx.strokeStyle='rgba(191,161,111,.55)';
      ctx.lineWidth=1;ctx.stroke();
      for(const bolt of [142,219,292]){
        ctx.fillStyle='#0a0c0b';ctx.beginPath();ctx.arc(x+w-12, y+bolt,2.1,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#ad9c78';ctx.fillRect(x+w-12.5,y+bolt-1,.9,.9);
      }
    }
    ctx.restore();
  }

  function drawFragments(x,y,w,h,age,kind){
    if(age<=0)return;
    ctx.save();
    const dust=ease(age/.27)*(1-ease((age-.39)/1.45));
    if(dust>0){
      const plume=ctx.createRadialGradient(x+w*.5,y+h-24,2,
        x+w*.5,y+h-30,102);
      plume.addColorStop(0,'rgba(136,118,92,'+(.12*dust)+')');
      plume.addColorStop(.65,'rgba(72,73,60,'+(.075*dust)+')');
      plume.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=plume;ctx.fillRect(x,y+110,w,h-110);
    }
    for(const d of scene.debris){
      const t=age-d.delay;
      if(t<0)continue;
      const fraction=clamp(t/1.45),fade=1-ease((t-.58)/.93);
      if(fade<=0)continue;
      const px=x+w*d.x+d.vx*t*.46;
      const py=y+h*d.y+d.vy*t*.62+101*t*t;
      if(px<x+9||px>x+w-9||py<y+17||py>y+h-8)continue;
      ctx.save();ctx.globalAlpha=fade*(d.tint===0?.75:.54);
      ctx.translate(px,py);ctx.rotate(t*d.spin);
      ctx.fillStyle=['#a69773','#5c6257','#4b4d44','#ac8668','#272f2c'][d.tint];
      ctx.fillRect(-d.size/2,-d.size/3,d.size*2.0,d.size*.85);
      ctx.restore();
    }
    const sparks=1-ease(age/.24);
    if(sparks>0){
      ctx.save();ctx.globalAlpha=sparks*(kind==='dual'?.58:.34);
      for(let i=0;i<8;i++){
        const offset=(i*43)%76-38;
        const px=x+w*(kind==='dual'?.83:.51)+offset*age*2.2;
        const py=y+h*(kind==='dual'?.54:.49)+((i*37)%25-12)*age*2.6;
        ctx.beginPath();ctx.moveTo(px,py);
        ctx.lineTo(px+1.5+(i%2)*2.1,py-2.2-(i%3)*1.5);
        ctx.strokeStyle=i%3?'#bf9160':'#edc786';
        ctx.lineWidth=.75;ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function renderDoor(now){
    if(!scene||!artReady||game.room!==OFFICE||game.phase==='lost')return;
    const kind=scene.kind,dual=kind==='dual';
    const t=clamp((scene.pausedAt??now)-scene.start,0,duration[kind]);
    const impact=rupture[kind],age=(t-impact)/1000,broken=age>=0;
    const [x,y,w,h]=receptionDoor;
    const tex=doorTexture(w,h,false);
    if(!tex)return realLeaf(receptionDoor,leafVisual.door,false);
    ctx.save();
    // Contención física: ningún píxel de la rotura sale del vano.
    // El render ocurre en la misma capa que el portón, antes del escritorio.
    ctx.beginPath();ctx.rect(x+1,y+1,w-2,h-2);ctx.clip();

    if(!broken){
      const impactShake=!reducedMotion&&!mixPrefs.lowEffects?
        cues[kind].filter(item=>item[1]==='impact').reduce((n,item)=>{
          const d=Math.abs(t-item[0]);
          return n+Math.max(0,1-d/220)*2.2;
        },0):0;
      const jitter=Math.sin(t*.087)*impactShake;
      ctx.drawImage(tex,x+jitter,y,w,h);
      drawDamage(x+jitter,y,w,h,t);
    }else{
      // Reponer el fondo FOTOGRÁFICO sin el personaje de la capa previa:
      // luego aparecen los sprites reales, en la profundidad del pasillo.
      const photo=deskLight?art.reception:art.receptionLampOff;
      const iw=photo.naturalWidth||photo.width,ih=photo.naturalHeight||photo.height;
      ctx.drawImage(photo,x*iw/800,y*ih/500,w*iw/800,h*ih/500,x,y,w,h);
      const darkness=ctx.createLinearGradient(x,y,x,y+h);
      darkness.addColorStop(0,'rgba(3,7,6,.50)');
      darkness.addColorStop(.58,'rgba(2,7,6,.40)');
      darkness.addColorStop(1,'rgba(2,5,4,.57)');
      ctx.fillStyle=darkness;ctx.fillRect(x,y,w,h);
      const reveal=ease((age-.20)/1.06);
      if(reveal>0){
        ctx.save();
        ctx.globalAlpha=Math.max(.07,reveal);
        // Primero Nicole; después el payaso más cerca del punto de vista.
        if(dual)drawFigure(6,x+w*.67,y+h-10,250+12*reveal,.045);
        drawFigure(4,x+w*(dual?.36:.52),y+h-6,
          (dual?246:262)+12*reveal,dual?-.045:-.025);
        ctx.restore();
      }
      drawFoldingSlats(tex,x,y,w,h,age,dual);
      drawDamagedFrame(tex,x,y,w,h,age,dual);
      drawFragments(x,y,w,h,age,kind);
      // Sombra de contacto debajo de la chatarra en el umbral.
      const fold=ease(age/1.4);
      const floor=ctx.createLinearGradient(0,y+h-84,0,y+h);
      floor.addColorStop(0,'rgba(9,10,9,0)');
      floor.addColorStop(.88,'rgba(1,3,3,'+(.15+fold*.23)+')');
      floor.addColorStop(1,'rgba(1,3,3,.44)');
      ctx.fillStyle=floor;ctx.fillRect(x+6,y+h-84,w-12,84);
    }
    ctx.restore();
  }

  // CORRECCIÓN DE CAPAS: antes se pintaba tras el draw() completo.
  // Al sustituir solo la hoja, la mesa, los objetos y el CRT conservan z-order.
  paintReceptionLeaf=function(box,progress,vent=false){
    if(scene && !vent && box===receptionDoor && game.room===OFFICE &&
       (game.phase==='playing'||game.phase==='paused')){
      return renderDoor(performance.now());
    }
    return realLeaf(box,progress,vent);
  };
  resolveDoorImpact=function(actor,dt){
    const already=Boolean(actor.doorBreached);
    const result=realImpact(actor,dt);
    if(!already && actor.doorBreached && (actor.id===4||actor.id===6)){
      const mode=choose(actor);
      if(mode)begin(actor,mode);
    }
    return result;
  };
  advance=function(dt){if(inFrame&&scene)return;return realAdvance(dt);};
  frame=function(now){
    tick(now);inFrame=true;
    try{return realFrame(now);}finally{inFrame=false;}
  };
  pauseGame=function(...args){
    if(scene && scene.pausedAt===null)scene.pausedAt=performance.now();
    return realPause(...args);
  };
  resumeGame=function(...args){
    if(scene && scene.pausedAt!==null){
      scene.start+=performance.now()-scene.pausedAt;scene.pausedAt=null;
    }
    return realResume(...args);
  };
  showFront=function(mode){
    if(mode!=='turn')scene=null;
    return realShow(mode);
  };
  refreshImmersiveHud=function(...args){
    const result=realHud(...args);
    if(scene&&frontMode==='turn')byId('hud-interface').inert=true;
    return result;
  };
  document.addEventListener('keydown',event=>{
    if(!scene||frontMode!=='turn'||game.phase!=='playing')return;
    if(event.code==='Escape'||event.code==='KeyM')return;
    event.preventDefault();event.stopImmediatePropagation();
  },true);
  const realSetup=setupCompleteTurn,realRestore=restoreCompleteTurn;
  setupCompleteTurn=function(...args){scene=null;return realSetup(...args);};
  restoreCompleteTurn=function(...args){scene=null;return realRestore(...args);};
  window.DDTDoorCinematics={
    active:()=>scene?.kind||null,
    flush:()=>{if(scene){scene.start=performance.now()-duration[scene.kind]-20;tick(performance.now());}}
  };
})();
