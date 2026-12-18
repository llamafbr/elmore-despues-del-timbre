/* DESPUÉS DEL TIMBRE — Expedientes documentales 3.20
 * Fotografías originales de PERSONAS FICTICIAS, documentos HTML con texto
 * seleccionable y ficha de inspección accesible. No sustituye guardados ni claves.
 */
(()=>{
'use strict';
const base='evidencias/fotoreal/';
const F={
  julian:base+'julian.webp?v=hd-20261216',rosa:base+'rosa.webp?v=hd-20261216',
  class:base+'foto-1998.webp?v=hd-20261216',cctv:base+'pasillo-cctv.webp',
  locker:base+'credencial-llaves.webp?v=hd-20261216',room:base+'aula-vacia.webp?v=hd-20261216'
};
const catalog={
 '01-contrato.svg':'julian','02-fotografia.svg':'class','03-credencial.svg':'locker',
 '04-pasillo.svg':'cctv','05-informe.svg':'room','06-reloj.svg':'cctv',
 '07-cinta.svg':'rosa','08-camara-00.svg':'cctv','09-plano.svg':'room',
 '10-sobre-rosa.svg':'rosa','11-taquilla-116.svg':'locker',
 '12-turnos-larry.svg':'room','13-agenda-mara.svg':'class',
 '14-gumball-ruta.svg':'cctv','15-darwin-onda.svg':'cctv',
 '16-anais-pizarra.svg':'room','17-margen-etapas.svg':'room',
 '18-brown-orden.svg':'room','19-larry-factura.svg':'locker',
 '20-nicole-nota.svg':'class','21-richard-contador.svg':'cctv',
 '22-familia-pizarra.svg':'class','23-julian-ultima-nota.svg':'julian',
 '24-falso-timbre.svg':'cctv','25-camara00-trazado.svg':'cctv',
 '26-lista-restaurada.svg':'class','27-salida-verdadera.svg':'room'
};
const clues={
 offer:{number:'EV-07',date:'17 / 10 / 1998',office:'Administración',record:'CONTRATO DE SUSTITUCIÓN',
   note:'La cláusula séptima obliga a firmar un nuevo parte al cerrar el último turno.',photo:'julian'},
 welcome_audio:{number:'TEL-001',date:'17 / 10 / 1998',office:'Recepción',record:'REGISTRO DE LLAMADA',
   note:'Rosa no explica por qué quedaron las llaves del vigilante anterior.',photo:'rosa'},
 photo:{number:'NEG-28/25',date:'17 / 09 / 1998',office:'Secretaría',record:'NEGATIVO DE CLASE',
   note:'Hay veintiocho nombres y solo veinticinco rostros visibles.',photo:'class'},
 guard_badge:{number:'EL-0116',date:'16 / 10 / 1998',office:'Conserjería',record:'CREDENCIAL NO DEVUELTA',
   note:'La baja voluntaria carece de firma y de testigo.',photo:'locker'},
 guard_log:{number:'M-02 / 0047',date:'16 / 10 / 1998',office:'Seguridad',record:'TRANSCRIPCIÓN DE CINTA',
   note:'El sonido se adelanta 0,8 segundos respecto a la imagen.',photo:'cctv'},
 tape:{number:'M-02 / 0047',date:'16 / 10 / 1998',office:'Archivo audiovisual',record:'COPIA DE GRABACIÓN',
   note:'La dirección pidió cortar una transmisión antes de archivarla.',photo:'cctv'},
 project_void:{number:'MARGEN-01',date:'16 / 10 / 1998',office:'Dirección',record:'PROTOCOLO CENSURADO',
   note:'Las correcciones administrativas se hicieron antes de que terminara la jornada.',photo:'room'},
 signed:{number:'CIE-98/16',date:'16 / 10 / 1998 · 15:47',office:'Dirección',record:'ACTA DE CIERRE',
   note:'La fecha del sello no coincide con el momento del cierre del anexo.',photo:'room'},
 roll:{number:'SEC-28/25',date:'16 / 10 / 1998',office:'Secretaría',record:'ASISTENCIA ALTERADA',
   note:'Mara Vela, Teo Aranda y Alba Seguí estaban presentes en la copia original.',photo:'class'},
 clock:{number:'CLK-1547',date:'16 / 10 / 1998 · 15:47',office:'Conserjería',record:'REGISTRO DE RELOJ',
   note:'La grabación original no contiene campanadas a las 06:00.',photo:'cctv'},
 guard_last:{number:'CAM-00',date:'16 / 10 / 1998',office:'Seguridad',record:'ÚLTIMO FOTOGRAMA',
   note:'Julián aparece por última vez en un canal que no figura en el plano.',photo:'julian'},
 sobre_rosa:{number:'REC-R01',date:'17 / 10 / 1998',office:'Recepción',record:'CARTA SIN REMITENTE',
   note:'La advertencia contradice directamente la cláusula séptima del contrato.',photo:'rosa'},
 taquilla_116:{number:'TQ-116',date:'16 / 10 / 1998',office:'Conserjería',record:'INVENTARIO DE TAQUILLA',
   note:'Las llaves siguen allí después de la supuesta baja.',photo:'locker'},
 turnos_larry:{number:'RH-LAR',date:'16 / 10 / 1998',office:'Personal',record:'CUADRANTE DE TURNOS',
   note:'Un trabajador no puede fichar en dos departamentos a la misma hora.',photo:'room'},
 agenda_mara:{number:'2B-MV',date:'16 / 10 / 1998',office:'Aula 2B',record:'PÁGINA DE AGENDA',
   note:'Las contradicciones empezaron antes de la fecha de clausura.',photo:'class'},
 ruta_gumball:{number:'PAS-G01',date:'16 / 10 / 1998',office:'Pasillo',record:'TRAZADO DE RECORRIDOS',
   note:'La ruta parece responder a las llamadas de Darwin.',photo:'cctv'},
 onda_darwin:{number:'AUD-D02',date:'16 / 10 / 1998',office:'Cámara M-02',record:'COMPARATIVA DE AUDIO',
   note:'La voz precede al movimiento filmado.',photo:'cctv'},
 prueba_anais:{number:'A2B-03',date:'16 / 10 / 1998',office:'Aula 2B',record:'CÁLCULO MANUSCRITO',
   note:'Anais quiso conservar una misma prueba en tres soportes distintos.',photo:'room'},
 margen_etapas:{number:'MAR-04',date:'16 / 10 / 1998',office:'Dirección',record:'PROCEDIMIENTO MARGEN',
   note:'La alteración no comenzó por una desaparición física, sino por el registro.',photo:'room'},
 brown_orden:{number:'DIR-1547',date:'16 / 10 / 1998 · 15:47',office:'Dirección',record:'ORDEN DE CLAUSURA',
   note:'La orden se cursó antes de que la supuesta evacuación terminara.',photo:'room'},
 larry_recibo:{number:'LAR-C02',date:'16 / 10 / 1998 · 15:47',office:'Administración',record:'RECIBO POR DUPLICADO',
   note:'La copia de carbón conservó el horario que desapareció del sistema.',photo:'locker'},
 nicole_nota:{number:'ESC-N01',date:'16 / 10 / 1998',office:'Escalera',record:'ADVERTENCIA FAMILIAR',
   note:'La orden de proteger dejó de distinguir entre intrusos y vigilantes.',photo:'class'},
 richard_cuenta:{number:'ESC-R05',date:'16 / 10 / 1998',office:'Escalera',record:'SECUENCIA INTERRUMPIDA',
   note:'La quinta respuesta falta en el audio, no en la cuenta.',photo:'cctv'},
 familia_sombra:{number:'FAM-W05',date:'16 / 10 / 1998',office:'Pasillo',record:'TESTIMONIO FOTOGRÁFICO',
   note:'Las cinco conductas interrumpidas formaban una sola instrucción de protección.',photo:'class'},
 nota_julian:{number:'JS-016',date:'16 / 10 / 1998',office:'Conserjería',record:'ANOTACIÓN PERSONAL',
   note:'Julián anotó la cámara 00 antes de desaparecer.',photo:'julian'},
 seis_sin_sonar:{number:'AUD-0600',date:'16 / 10 / 1998',office:'Seguridad',record:'ANÁLISIS DE CAMPANADAS',
   note:'El sonido añadido demuestra una manipulación, no una evacuación.',photo:'cctv'},
 julian_camara00:{number:'CAM-00 / 0047',date:'16 / 10 / 1998',office:'Seguridad',record:'CINTA NO CATALOGADA',
   note:'La sombra sigue en el fotograma aunque la persona ya no está.',photo:'cctv'},
 nombres_restaurados:{number:'SEC-28',date:'16 / 10 / 1998',office:'Secretaría',record:'ASISTENCIA ORIGINAL',
   note:'La hoja recuperada contiene tres nombres ausentes de la copia moderna.',photo:'class'},
 salida_margen:{number:'CAM-00 / PL',date:'16 / 10 / 1998',office:'Anexo clausurado',record:'PLAN DE SALIDA',
   note:'La ruta sin relevo exige devolver los tres nombres al registro.',photo:'room'}
};
const casePhotos={contratacion:'julian',julian:'julian',ecos:'cctv',margen:'room',
  familia:'class',campanadas:'cctv',salida:'room'};
function photoFor(value){
  const key=String(value||'').split('/').pop();
  return F[catalog[key]||casePhotos[key]||key]||null;
}
function infer(item,key=''){
  const source=clues[key]||{};
  const file=String(item.media||'').split('/').pop();
  const id=file.match(/^(\d+)/)?.[1]||'00';
  const date=source.date||'1998 · COPIA RECUPERADA';
  return{
    title:item.title||source.record||'Prueba sin identificar',
    classification:source.record||(item.type==='Fotografía'?'REGISTRO FOTOGRÁFICO':item.type==='Grabación'?'TRANSCRIPCIÓN':'DOCUMENTO RECUPERADO'),
    number:source.number||('ELM-98/'+id),
    date,office:source.office||'Archivo Elmore',
    type:item.type||'Documento',
    body:item.body||item.note||item.question||'Registro incompleto.',
    observation:source.note||item.conclusion||item.question||'Se requiere cotejar esta copia con los demás registros.',
    photo:item.photoOverride||photoFor(item.media)||F[source.photo]||F.room,
    photoLabel:item.photoLabelOverride||(source.photo==='julian'?'Julián Salcedo · identificación de archivo':
      source.photo==='rosa'?'Rosa · recepción, fotografía recuperada':
      source.photo==='class'?'Fotografía de clase · septiembre de 1998':
      source.photo==='cctv'?'Captura CCTV · pasillo interior':
      source.photo==='locker'?'Taquilla 116 · prueba conservada':
      'Instituto de Elmore · imagen de archivo')
  };
}
function el(tag,cl,content){
  const n=document.createElement(tag);if(cl)n.className=cl;
  if(content!==undefined&&content!==null)n.textContent=String(content);
  return n;
}
function button(content,callback,className=''){
  const b=el('button',className,content);b.type='button';b.addEventListener('click',callback);return b;
}
function build(item,key='',options={}){
  const rec=infer(item,key);
  const wrap=el('section','ddt-documentary');
  wrap.dataset.record=rec.number;wrap.setAttribute('aria-label','Documento inspeccionable: '+rec.title);
  const tools=el('div','ddt-doc-tools');
  const status=el('output','ddt-doc-status','Vista: anverso · escala 100 %');
  status.setAttribute('aria-live','polite');
  const sheetHolder=el('div','ddt-doc-holder');
  const spread=el('div','ddt-doc-spread');
  const paper=el('article','ddt-doc-paper');
  const paperHead=el('header','ddt-doc-head');
  const crest=el('div','ddt-doc-seal','E');
  const agency=el('div','ddt-doc-agency');
  agency.append(el('strong',null,'INSTITUTO DE ELMORE'),
    el('small',null,'DEPARTAMENTO DE ADMINISTRACIÓN · ARCHIVO 1998'));
  const upper=el('span','ddt-doc-top-code','COPIA DE ARCHIVO / '+rec.number);
  paperHead.append(crest,agency,upper);
  const title=el('h3',null,rec.classification);
  const sep=el('div','ddt-doc-separator');
  const fields=el('dl','ddt-doc-fields');
  for(const [a,b] of [['N.º de registro',rec.number],['Fecha',rec.date],
    ['Dependencia',rec.office],['Estado','RECUPERADO / ORIGINAL POR COTEJAR']]){
    const cell=el('div','ddt-doc-field');
    cell.append(el('dt',null,a),el('dd',null,b));fields.append(cell);
  }
  const body=el('div','ddt-doc-body');
  body.append(el('strong',null,rec.title),el('p',null,rec.body));
  const signature=el('div','ddt-doc-signature');
  signature.append(el('span',null,'Responsable del archivo'),
    el('em',null,rec.office==='Dirección'?'Dirección de Elmore':'Sin firma verificable'));
  const stamp=el('div','ddt-doc-red-stamp','EVIDENCIA · '+rec.number);
  paper.append(paperHead,title,sep,fields,body,signature,stamp);
  const reverse=el('article','ddt-doc-paper ddt-doc-reverse');
  reverse.hidden=true;
  reverse.append(el('small','ddt-doc-side','REVERSO / NOTAS DEL EXPEDIENTE'),
    el('h3',null,'Observaciones del investigador'),
    el('p',null,rec.observation),
    el('p',null,'Contrasta el documento con la fotografía y con las grabaciones. Una copia corregida puede ocultar datos que permanecen en el negativo original.'),
    el('small','ddt-doc-side','EXPEDIENTE FICTICIO · ELMORE 1998'));
  const photo=el('figure','ddt-doc-photograph');
  const image=el('img');
  image.src=rec.photo;image.alt='Fotografía dramatizada del archivo: '+rec.photoLabel;
  image.loading=options.eager?'eager':'lazy';image.decoding='async';
  const fallback=el('span','ddt-doc-photo-fallback','FOTOGRAFÍA NO DISPONIBLE');
  fallback.hidden=true;
  image.addEventListener('error',()=>{image.hidden=true;fallback.hidden=false},{once:true});
  photo.append(image,fallback,el('figcaption',null,rec.photoLabel));
  const note=el('aside','ddt-doc-note');
  note.append(el('strong',null,'NOTA DE INSPECCIÓN'),
    el('p',null,rec.observation));
  spread.append(paper,reverse,photo,note);sheetHolder.append(spread);
  let zoom=1,back=false,contrast=false;
  const sync=()=>{
    spread.style.setProperty('--doc-scale',String(zoom));
    wrap.classList.toggle('ddt-doc-contrast',contrast);
    paper.hidden=back;reverse.hidden=!back;
    status.textContent='Vista: '+(back?'reverso':'anverso')+' · escala '+Math.round(zoom*100)+' %';
    reverseButton.textContent=back?'Ver anverso':'Ver reverso';
    contrastButton.setAttribute('aria-pressed',String(contrast));
  };
  const closer=button('−',()=>{zoom=Math.max(.85,Math.round((zoom-.2)*100)/100);sync()},'ddt-doc-control');
  closer.setAttribute('aria-label','Alejar documento');
  const farther=button('+',()=>{zoom=Math.min(1.8,Math.round((zoom+.2)*100)/100);sync()},'ddt-doc-control');
  farther.setAttribute('aria-label','Ampliar documento');
  const reverseButton=button('Ver reverso',()=>{back=!back;sync()},'ddt-doc-control');
  const contrastButton=button('Alto contraste',()=>{contrast=!contrast;sync()},'ddt-doc-control');
  const reset=button('Restablecer',()=>{zoom=1;back=false;contrast=false;sync()},'ddt-doc-control');
  tools.append(el('span','ddt-doc-control-label','EXAMINAR'),closer,farther,reverseButton,contrastButton,reset,status);
  wrap.append(tools,sheetHolder);
  wrap.addEventListener('keydown',event=>{
    if(event.key==='+'||event.key==='='){event.preventDefault();farther.click()}
    else if(event.key==='-'){event.preventDefault();closer.click()}
  });
  sync();
  return wrap;
}
window.DDTDocumentary=Object.freeze({
  build,photoFor,record:infer,
  summary:()=>({photos:Object.keys(F).length,evidence:Object.keys(catalog).length,records:Object.keys(clues).length})
});
})();