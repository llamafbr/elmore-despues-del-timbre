/* DESPUÉS DEL TIMBRE — Director Brown V5, animación de recortes 2.5D.
   Mantiene las cuatro variantes de la escena, cámara agachada y la IA existente.
   Recursos de frente y espalda procedentes de los diseños oficiales aportados. */
(() => {
  'use strict';
  const W=416,H=700;
  // Las máscaras se miden sobre las dos vistas alineadas a 416x700.
  const MASKS={
    front:{
      head:[[201,5],[234,9],[264,28],[285,49],[307,77],[322,122],[320,182],[305,223],[285,252],[259,269],[226,282],[180,284],[146,272],[118,247],[103,211],[101,145],[111,89],[145,36]],
      chest:[[119,245],[152,239],[180,248],[211,256],[251,249],[293,239],[321,261],[325,327],[326,399],[318,470],[293,532],[257,551],[179,551],[135,534],[108,505],[96,455],[96,326]],
      armL:[[113,253],[142,260],[139,296],[122,327],[109,365],[105,398],[98,430],[103,462],[115,495],[108,520],[84,546],[53,531],[43,493],[47,441],[55,391],[62,334],[85,278]],
      armR:[[293,251],[322,259],[341,287],[355,331],[366,382],[375,431],[378,478],[367,513],[350,536],[323,537],[302,516],[299,482],[315,437],[311,387],[298,347]],
      legL:[[118,504],[183,501],[206,511],[206,571],[207,606],[212,643],[200,681],[170,690],[105,690],[84,678],[92,633],[108,602]],
      legR:[[210,506],[268,502],[300,511],[302,578],[310,627],[326,671],[315,690],[250,690],[214,680],[210,651],[212,612]]
    },
    back:{
      head:[[203,5],[243,9],[273,30],[302,68],[319,116],[316,181],[306,236],[274,270],[236,285],[170,286],[130,260],[106,220],[105,156],[107,94],[144,38]],
      chest:[[119,251],[146,245],[179,257],[242,255],[281,248],[310,260],[325,309],[324,383],[330,436],[314,500],[280,543],[230,557],[173,554],[135,530],[105,502],[96,431],[92,352]],
      armL:[[109,255],[143,265],[136,303],[119,344],[110,388],[106,431],[109,471],[120,508],[108,532],[85,550],[55,530],[46,495],[49,444],[59,394],[62,335],[82,285]],
      armR:[[295,253],[323,265],[344,298],[355,344],[364,398],[378,448],[382,497],[367,527],[349,544],[321,535],[299,503],[301,466],[310,414],[304,363],[287,312]],
      legL:[[117,503],[180,503],[207,516],[205,570],[208,611],[213,657],[198,684],[169,689],[103,689],[85,680],[96,633],[109,598]],
      legR:[[212,506],[271,501],[299,520],[304,576],[316,620],[330,666],[318,688],[253,689],[218,678],[208,640],[212,596]]
    }
  };
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const ease=(v)=>{v=clamp(v);return v*v*(3-2*v);};
  const blend=(a,b,t)=>a+(b-a)*t;
  const layerCanvas=(img,polygon,scale)=>{
    const c=document.createElement('canvas');c.width=Math.round(W*scale);c.height=Math.round(H*scale);
    const g=c.getContext('2d',{alpha:true});g.drawImage(img,0,0,c.width,c.height);
    g.globalCompositeOperation='destination-in';
    g.beginPath();polygon.forEach(([x,y],i)=>i?g.lineTo(x*scale,y*scale):g.moveTo(x*scale,y*scale));
    g.closePath();g.fillStyle='#fff';g.fill();g.globalCompositeOperation='source-over';
    return c;
  };
  function build(front,back,keys){
    const mobile=matchMedia('(max-width:760px)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scale=mobile?1:1.75;
    const rig={v5:true,scale,keys,parts:{},frames:{},contexts:{},frontSource:front,backSource:back};
    for(const view of ['front','back']){
      rig.parts[view]={};
      for(const [name,poly] of Object.entries(MASKS[view]))rig.parts[view][name]=layerCanvas(view==='front'?front:back,poly,scale);
      const c=document.createElement('canvas');c.width=Math.round(W*scale);c.height=Math.round(H*scale);
      rig.frames[view]=c;rig.contexts[view]=c.getContext('2d',{alpha:true});
    }
    return rig;
  }
  function render(rig,t,view,m,mode,reduced){
    const g=rig.contexts[view],sc=rig.scale,parts=rig.parts[view];
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W*sc,H*sc);g.setTransform(sc,0,0,sc,0,0);
    const walking=reduced?0:m.walking;
    const wave=Math.sin(m.phase),opposite=-wave;
    const stepLiftL=Math.max(0,wave)*9*walking,stepLiftR=Math.max(0,-wave)*9*walking;
    const hipDelay=Math.sin((m.hipYaw||0)-m.torsoYaw);
    const headAdvance=Math.sin((m.headYaw||0)-m.torsoYaw);
    const spread=wave*walking*10+hipDelay*3.1,bodyY=m.bob||0;
    const roll=wave*.023*walking;
    const lean = mode==='mirada' ? ease((t-7.5)/.83)*(1-ease((t-9.65)/.55)) : 0;
    const scan=reduced?0:Math.sin(t*.8)*.025;
    const nod=(reduced?0:Math.sin(t*1.35)*.016) + lean*.12;
    const idle=reduced?0:Math.sin(t*1.78)*.003;
    const keySway=reduced?0:Math.sin(t*8.6)*walking*.12+Math.sin(t*2.7)*.035+Math.sin(t*5.2)*.018*(1-walking);
    function part(id,pivot,ang,shift=[0,0],scaleX=1,scaleY=1){
      const pic=parts[id];if(!pic)return;
      g.save();g.translate(pivot[0]+shift[0],pivot[1]+shift[1]);g.rotate(ang);g.scale(scaleX,scaleY);
      g.drawImage(pic,-pivot[0],-pivot[1],W,H);g.restore();
    }
    // Articulación: cada pie planta y levanta por separado, sin una tarjeta flotante.
    part('legR',[257,531],-opposite*.17*walking,[-spread*.75,-stepLiftR+bodyY*.45]);
    part('legL',[157,531],-wave*.17*walking,[spread*.75,-stepLiftL+bodyY*.45]);
    // Los hombros no giran al mismo tiempo: un brazo llega primero y el otro queda atrás.
    part('armR',[303,286],-wave*.075*walking-idle,[-spread*.23,bodyY*.5]);
    part('chest',[208,452],roll+idle+hipDelay*.036,[(m.weight||0)*.35+hipDelay*5,bodyY],1+idle*.3,1-idle*.2);
    part('armL',[112,289],opposite*.09*walking+idle,[(m.weight||0)*.10,bodyY*.5]);
    // La cabeza inspecciona el suelo de manera independiente del torso.
    part('head',[207,248],-roll*.5+nod+scan+headAdvance*.023,[(m.weight||0)*.12+(m.scan||0)*18+headAdvance*13,bodyY*.4+lean*33+(m.inspect||0)*6]);
    if(view==='front' && !reduced){
      const strength=.14+.075*Math.sin(t*5.4);
      g.save();g.globalCompositeOperation='screen';
      for(const x of [180,238]){
        const gr=g.createRadialGradient(x,151,1,x,151,22);gr.addColorStop(0,`rgba(245,198,122,${strength})`);gr.addColorStop(1,'rgba(245,198,122,0)');
        g.fillStyle=gr;g.fillRect(x-25,126,50,50);
      }
      g.restore();
    }
    if(t>3.1 && rig.keys){
      g.save();g.translate(view==='front'?328:99,476+bodyY);g.rotate(keySway);
      g.globalAlpha=.74;g.filter='brightness(.6) saturate(.72)';
      g.drawImage(rig.keys,-8,0,44,57);g.restore();
    }
    g.setTransform(1,0,0,1,0,0);
    return rig.frames[view];
  }
  // En la variante NO MIRES ABAJO, la mano utiliza el mismo metal, paneles y
  // corrosión del modelo aprobado. Se evita dibujar dedos de otro personaje.
  function drawHand(ctx,rig,t,lookX,lookY){
    const inTime=ease((t-6.95)/1.20)*(1-ease((t-9.65)/.48));
    if(inTime<.001)return;
    const hand=rig.parts.front.armR;
    ctx.save();ctx.translate(1470-lookX*132,290+inTime*330+lookY*86);
    ctx.rotate(-.27+inTime*.26+(Math.sin(t*11)*.02*inTime));
    ctx.globalAlpha=inTime*.92;ctx.filter='brightness(.61) contrast(1.11) drop-shadow(0 11px 22px #000)';
    ctx.drawImage(hand,287*rig.scale,286*rig.scale,105*rig.scale,271*rig.scale,-89,-260,178,470);
    ctx.restore();
  }
  window.DDTBrownRigV5={build,render,drawHand};
  return window.DDTBrownRigV5;
})();
