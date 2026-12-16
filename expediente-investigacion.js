/* DESPUÉS DEL TIMBRE — Tablero de pruebas real, conservando el dossier aprobado. */
(()=>{
'use strict';
const bridge=window.DDTArchive;
if(!bridge?.shadow || !Array.isArray(investigationCases))return;
const shadow=bridge.shadow,overlay=shadow.getElementById('overlay');
const original=shadow.getElementById('archive-content'),right=shadow.querySelector('.archive-right');
const header=shadow.querySelector('.archive-heading');
if(!header || !original || !right)return;
const style=document.createElement('style');style.textContent="\n/* EXPEDIENTE ELMORE · TABLERO DE INVESTIGACIÓN */\n.caseboard-action{display:inline-flex;align-items:center;gap:8px;align-self:start;padding:9px 13px;border:1px solid #885e48;background:#2c1a14;color:#e8c9ae;font:700 12px/1.3 Georgia,serif;letter-spacing:.04em}\n.caseboard-action:hover,.caseboard-action:focus-visible{background:#713e31;color:#fff4e5;outline-offset:3px}\n.caseboard[hidden],.case-inspector[hidden]{display:none!important}\n.caseboard{display:flex;flex-direction:column;gap:18px;min-height:0;height:100%;overflow:auto;scrollbar-color:#956a4e #17110e;padding-right:4px}\n.caseboard-head{display:flex;align-items:flex-start;justify-content:space-between;gap:20px;padding:2px 0 15px;border-bottom:1px solid #855b46}\n.caseboard-head h2{color:#f2d5b9;font:700 clamp(24px,3vw,34px)/1.07 Georgia,serif;margin:8px 0}\n.caseboard-head p{max-width:57ch;margin:0;color:#b9a396;font-size:13px;line-height:1.55}\n.caseboard-micro{font:700 10px/1.4 monospace;color:#d4a080;letter-spacing:.18em}\n.caseboard-head button,.caseboard-summary button,.case-file button,.case-inspector button{min-height:36px;border:1px solid #98694d;background:#332019;color:#f1d0b4;padding:9px 13px;font:700 12px/1.35 Georgia,serif;cursor:pointer}\n.caseboard-head button:hover,.caseboard-summary button:hover,.case-file button:hover:enabled,.case-inspector button:hover{background:#713d2e}\n.caseboard-head button:focus-visible,.caseboard button:focus-visible{outline:2px solid #f3c39b;outline-offset:2px}\n.caseboard-summary{padding:11px 15px;border-left:3px solid #bc654a;background:#251710;display:flex;flex-wrap:wrap;justify-content:space-between;gap:13px}\n.caseboard-summary span{font-size:12px;line-height:1.5;color:#e9c2a6}\n.caseboard-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}\n.case-file{display:flex;flex-direction:column;gap:9px;min-width:0;padding:16px;background:linear-gradient(145deg,#2b1d17,#130f0d 80%);border:1px solid #77513f}\n.case-file--solved{border-color:#ad8058}\n.case-file--locked{opacity:.65}\n.case-file .case-tag{font:700 10px/1.4 monospace;letter-spacing:.13em;color:#d09a7d}\n.case-file h3{margin:0;color:#f1dec5;font:700 clamp(17px,2.1vw,21px)/1.15 Georgia,serif}\n.case-file p{margin:0;color:#c4aa99;font-size:12px;line-height:1.54}\n.case-file .case-state{color:#e0a88c;font-size:11px;font-weight:700;letter-spacing:.09em}\n.case-file img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border:1px solid #79513b;background:#130b08}\n.case-file .case-conclusion{padding-top:10px;border-top:1px solid #754d35;color:#e8c9b0}\n.case-file .case-file-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:6px}\n.case-file button:disabled{opacity:.5;cursor:not-allowed}\n.case-gallery{padding:17px 0 9px;border-top:1px solid #885945}\n.case-gallery h3{color:#eed0b5;font:700 23px/1.25 Georgia,serif;margin:0 0 8px}\n.case-gallery p{font-size:12px;color:#bea494;margin:0 0 14px}\n.case-gallery-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}\n.case-photo{display:block;position:relative;text-align:left;background:#1f1510;border:1px solid #70503c;padding:7px;min-width:0;color:#edd6bb;cursor:pointer}\n.case-photo:hover{background:#3a261c;border-color:#c0835e}\n.case-photo img{width:100%;display:block;aspect-ratio:4/3;object-fit:cover;filter:saturate(.9) contrast(1.07)}\n.case-photo span{display:block;margin-top:8px;font:700 11px/1.36 Georgia,serif}\n.case-photo small{display:block;color:#b29682;font:10px/1.4 monospace;margin:3px 0}\n.case-inspector{position:absolute;inset:0;z-index:12;display:grid;place-items:center;overflow:auto;background:#070504f7;padding:15px}\n.case-inspector-view{width:min(720px,100%);display:flex;flex-direction:column;gap:10px}\n.case-inspector img{display:block;max-height:min(65vh,560px);width:100%;object-fit:contain;background:#1c120f;border:1px solid #9a6a4f}\n.case-inspector h3{color:#f1d6b7;font:700 clamp(20px,3vw,27px)/1.1 Georgia,serif;margin:3px 0}\n.case-inspector p{font-size:13px;color:#d5bba4;line-height:1.55;margin:0}\n.case-inspector button{align-self:flex-end}\n.investigation-evidence{display:block;margin:10px 0 16px;padding:8px;border:1px solid #72503b;background:#130e0b}\n.investigation-evidence img{display:block;width:100%;height:auto;max-height:300px;object-fit:contain;background:#190f09}\n.investigation-evidence figcaption{font-size:11px;letter-spacing:.04em;color:#c5a48b;margin-top:6px}\n@media(max-width:850px){.caseboard-grid{grid-template-columns:1fr}}\n@media(max-width:600px){.caseboard-head{flex-direction:column;gap:10px}.case-gallery-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.case-photo span{font-size:10px}.caseboard-summary{display:block}.caseboard-summary span{display:block}}\n@media(prefers-reduced-motion:reduce){.caseboard *{transition:none!important}}\n";
shadow.append(style);
const documentaryStyles=document.createElement('link');
documentaryStyles.rel='stylesheet';
documentaryStyles.href='expediente-realista.css?v=2';
shadow.append(documentaryStyles);
const start=document.createElement('button');
start.type='button';start.className='caseboard-action';start.textContent='TABLERO DE PRUEBAS';
start.setAttribute('aria-label','Abrir tablero de investigación y comparar pruebas');
shadow.getElementById('close-archive').before(start);
const board=document.createElement('section');board.className='caseboard';board.hidden=true;
board.id='caseboard';board.setAttribute('aria-label','Tablero de investigación');
right.append(board);
const inspect=document.createElement('section');inspect.className='case-inspector';
inspect.hidden=true;inspect.setAttribute('aria-label','Fotografía ampliada');
right.append(inspect);
const archiveKey='rubens-team-games.elmore.evidence.v1';
function data(){
 const x=getStored(slotKey(archiveKey),{});
 return x&&typeof x==='object'&&!Array.isArray(x)?x:{};
}
function pair(a,b){return [a,b].sort().join('::');}
function progressOf(item){
 const d=data();
 const available=!!(progress[item.night]||story.visits.includes(item.night)||
  (item.night===1&&story.contract?.signed));
 const sources=item.requires.filter(key=>story.found.includes(key));
 const linked=Array.isArray(d.links)&&d.links.includes(pair(...item.link));
 const solved=(Array.isArray(d.deductions)&&d.deductions.includes(item.id))||
  story.found.includes(item.dossier);
 return {available,sources,linked,solved,
  ready:available&&sources.length===item.requires.length&&linked};
}
function clearBoard(){
 board.hidden=true;inspect.hidden=true;original.style.display='';
 right.classList.remove('caseboard-visible');
}
const oldOpen=bridge.open.bind(bridge);
bridge.open=(...args)=>{clearBoard();return oldOpen(...args);};
const nav=shadow.getElementById('archive-nav');
nav.addEventListener('click',clearBoard,true);
function ui(tag,text,className){
 const el=document.createElement(tag);if(typeof text==='string')el.textContent=text;
 if(className)el.className=className;return el;
}
function action(text,fn){
 const b=ui('button',text);b.type='button';b.addEventListener('click',fn);return b;
}
const gallery=[
{night:1,title:'Contrato EV-07',image:'01-contrato.svg',note:'Turno de sustitución. Hay una cláusula de firma inusual.'},
{night:1,title:'Negativo escolar',image:'02-fotografia.svg',note:'Tres siluetas faltan donde deberían existir estudiantes.'},
{night:2,title:'Placa de Julián',image:'03-credencial.svg',note:'La credencial de quien supuestamente renunció sigue en el instituto.'},
{night:3,title:'CCTV · Fotograma 0047',image:'04-pasillo.svg',note:'La imagen y el sonido no regresan exactamente al mismo tiempo.'},
{night:4,title:'Proyecto MARGEN',image:'05-informe.svg',note:'Una copia con párrafos tachados y una fecha adelantada.'},
{night:6,title:'Reloj de las 15:47',image:'06-reloj.svg',note:'La hora detenida contradice el registro de las 06:00.'},
{night:1,title:'Cinta de bienvenida',image:'07-cinta.svg',note:'Rosa deja una grabación con instrucciones de vigilancia.'},
{night:6,title:'Cámara 00',image:'08-camara-00.svg',note:'La última imagen del vigilante anterior.'},
{night:7,title:'Plano de la sala inexistente',image:'09-plano.svg',note:'Un pasillo termina en una habitación que nunca figuró en el plano.'}
];
/* Los nuevos anexos se muestran solo si la persona los ha recuperado en partida;
   evita revelar futuros giros por entrar antes al tablero. */
gallery.push(...(window.DDTExtraStoryClues||[]).map(item=>({
 night:item.night,key:item.key,title:item.title,
 image:item.media.split('/').pop(),note:item.body
})));
function see(image,title,desc,backTo){
 inspect.replaceChildren();
 const view=ui('div',null,'case-inspector-view');
 view.style.width='min(980px,100%)';
 const close=action('Volver a las pruebas',()=>{
  inspect.hidden=true;board.hidden=false;
  backTo?.focus({preventScroll:true});
 });
 const heading=ui('h3',title);
 const detail={
   title,body:desc,type:'Documento',media:'evidencias/'+image
 };
 const clue=(window.DDTExtraStoryClues||[]).find(x=>x.media.endsWith('/'+image));
 const document=window.DDTDocumentary?.build(detail,clue?.key||'',{eager:true});
 if(document){
   view.append(close,heading,document);
 }else{
   const img=document.createElement('img');
   img.src='evidencias/'+image;img.alt=title;img.loading='eager';
   view.append(close,heading,img,ui('p',desc));
 }
 inspect.append(view);
 inspect.hidden=false;board.hidden=true;close.focus({preventScroll:true});
}
function solve(item){
 const status=progressOf(item);
 if(!status.ready||status.solved)return false;
 const key=slotKey(archiveKey),state=data();
 const next=[...new Set([...(Array.isArray(state.deductions)?state.deductions:[]),item.id])];
 if(!setStored(key,{...state,deductions:next}))return false;
 found(item.dossier);
 render();
 return true;
}
function exportReport(){
 const state=data(),slot=slotState.items.find(x=>x.id===slotState.active);
 const names={lamp:'Lámpara',phone:'Teléfono',folder:'Carpeta',photo:'Fotografía',
  watch:'Reloj',keys:'Llaves',mug:'Taza'};
 const rows=[
  'ELMORE SCHOOL · EXPEDIENTE DEL VIGILANTE',
  'Ranura: '+(slot?.name||'Principal'),
  'Firma del contrato: '+(story.contract?.name||'No consta'),
  '',
  'PRUEBAS EXAMINADAS',
  ...(Array.isArray(state.seen)?state.seen.map(id=>' - '+(names[id]||id)):[]),
  '',
  'RELACIONES ENTRE OBJETOS',
  ...(Array.isArray(state.links)?state.links.map(id=>' - '+id.split('::').map(key=>names[key]||key).join(' / ')):[]),
  '',
  'CASOS CONFIRMADOS',
  ...investigationCases.filter(x=>progressOf(x).solved).flatMap(x=>[x.title,x.conclusion,'']),
  'NOTAS DEL VIGILANTE',
  ...Object.entries(state.notes||{}).filter(([,v])=>typeof v==='string'&&v.trim())
   .flatMap(([k,v])=>[(names[k]||k)+':',String(v).slice(0,2000),''])
 ];
 const blob=new Blob([rows.join('\n')],{type:'text/plain;charset=utf-8'});
 const uri=URL.createObjectURL(blob);
 const a=document.createElement('a');a.href=uri;a.download='Expediente-Elmore-'+slotState.active+'.txt';
 shadow.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(uri),1500);
}
function render(){
 board.replaceChildren();
 const top=ui('div',null,'caseboard-head');
 const lead=document.createElement('div');
 lead.append(ui('small','ARCHIVO ELMORE / INVESTIGACIÓN ACTIVA','caseboard-micro'),
 ui('h2','Tablero de pruebas'),
 ui('p','No basta con recoger objetos: revisa las cámaras, conecta las piezas del escritorio y utiliza las pruebas para formular conclusiones.'));
 const back=action('Volver al expediente',()=>{clearBoard();start.focus({preventScroll:true});});
 top.append(lead,back);
 const complete=investigationCases.filter(item=>progressOf(item).solved).length;
 const stats=ui('div',null,'caseboard-summary');
 stats.append(ui('span',complete+' de '+investigationCases.length+' casos resueltos · '+
  (Array.isArray(data().links)?data().links.length:0)+' relaciones registradas'));
 stats.append(action('Guardar copia del expediente',exportReport));
 const cards=ui('div',null,'caseboard-grid');
 for(const [index,item] of investigationCases.entries()){
  const info=progressOf(item);
  const card=ui('article',null,'case-file'+(info.solved?' case-file--solved':'')+
    (!info.available?' case-file--locked':''));
  card.append(ui('small','CASO '+String(index+1).padStart(2,'0')+
    ' · '+(info.available?'NOCHE '+String(item.night).padStart(2,'0'):'CLASIFICADO'),'case-tag'),
    ui('h3',info.available?item.title:'Registro sellado'),
    ui('p',info.available?item.question:'Este expediente se podrá investigar después de la noche 0'+item.night+'.'));
  if(info.available){
   const image=document.createElement('img');
   image.src=window.DDTDocumentary?.photoFor(item.media)||item.media;image.alt='Fotografía dramatizada del caso '+item.title;image.loading='lazy';
   card.append(image);
   card.append(ui('p',(info.solved?'CONCLUSIÓN CONFIRMADA':info.ready?'LISTO PARA CONTRASTAR':
    'EVIDENCIAS '+info.sources.length+'/'+item.requires.length+
    ' · OBJETOS '+(info.linked?'CONECTADOS':'SIN CONECTAR')),'case-state'));
   const sideClues=(window.DDTExtraStoryClues||[]).filter(clue=>clue.night===item.night);
   const uncovered=sideClues.filter(clue=>story.found.includes(clue.key));
   if(sideClues.length) {
     card.append(ui('p','ANEXOS INVESTIGADOS · '+uncovered.length+' / '+sideClues.length,'case-state'));
     if(uncovered.length)card.append(ui('p',uncovered.map(clue=>clue.title).join(' · ')));
   }
   if(info.solved)card.append(ui('p',item.conclusion,'case-conclusion'));
   else{
     const missing=item.requires.filter(key=>!story.found.includes(key));
     if(missing.length)card.append(ui('p','Faltan pruebas: '+missing.map(key=>dossiers[key]?.title||key).join(' · ')));
     const names={lamp:'Lámpara',phone:'Teléfono',folder:'Carpeta',photo:'Fotografía',
        watch:'Reloj',keys:'Llaves',mug:'Taza'};
     if(!info.linked)card.append(ui('p','Une en el expediente: '+
       item.link.map(key=>names[key]||key).join(' + ')+'.'));
   }
   const actions=ui('div',null,'case-file-actions');
   const view=action('Examinar imagen',()=>see(item.media.split('/').pop(),item.title,item.question,view));
   actions.append(view);
   if(!info.solved){
    const confirm=action('Confirmar deducción',()=>{if(!solve(item))render();});
    confirm.disabled=!info.ready;
    actions.append(confirm);
   }
   card.append(actions);
  }
  cards.append(card);
 }
 const galleryWrap=ui('section',null,'case-gallery');
 galleryWrap.append(ui('h3','Pruebas visuales recuperadas'),
   ui('p','Inspecciona fotografías, cintas y planos de noches que ya has alcanzado. Las conclusiones están en el tablero.'));
 const imageGrid=ui('div',null,'case-gallery-grid');
 for(const item of gallery){
  if(item.key && !story.found.includes(item.key))continue;
  if(!(progress[item.night]||story.visits.includes(item.night)||
      (item.night===1&&story.contract?.signed)))continue;
  const btn=action('',()=>see(item.image,item.title,item.note,btn));btn.className='case-photo';
  const picture=document.createElement('img');
  picture.src=window.DDTDocumentary?.photoFor('evidencias/'+item.image)||('evidencias/'+item.image);picture.loading='lazy';picture.alt='';
  btn.append(picture,ui('span',item.title),ui('small','VER / AMPLIAR'));
  imageGrid.append(btn);
 }
 if(!imageGrid.childElementCount)galleryWrap.append(ui('p','Las primeras pruebas aparecerán al firmar el contrato.'));
 galleryWrap.append(imageGrid);
 const tail=ui('div',null,'caseboard-summary');
 tail.append(ui('span','Los objetos y las notas se guardan por ranura. No alteramos las siete noches ni tus partidas existentes.'));
 board.append(top,stats,cards,galleryWrap,tail);
}
start.addEventListener('click',()=>{
 if(overlay.hidden)return;
 render();original.style.display='none';board.hidden=false;inspect.hidden=true;
 const heading=board.querySelector('h2');
 heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});
});
shadow.addEventListener('click',event=>{
 if(event.target.id==='close-archive' || event.target.id==='btn-return') clearBoard();
},true);
shadow.addEventListener('keydown',event=>{
 if(!inspect.hidden&&event.key==='Escape'){
  event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();
  inspect.hidden=true;board.hidden=false;
  board.querySelector('button')?.focus({preventScroll:true});
 }
},true);
window.DDTInvestigation={
 open:()=>{if(overlay.hidden)return false;start.click();return true;},
 inspect:()=>({cases:investigationCases.map(item=>({id:item.id,...progressOf(item)}))}),
 active:()=>!board.hidden,
 close:clearBoard
};
})();
