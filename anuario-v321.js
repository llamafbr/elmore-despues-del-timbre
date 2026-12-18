/* DESPUÉS DEL TIMBRE · Anuario expandido 3.21.0
   Se instala antes del motor para que éste reconozca las páginas extra.
   No modifica IA, partidas ni las condiciones de desbloqueo. */
(function installElmoreYearbook321(){
  'use strict';
  const book=document.getElementById('yearbook');
  const pages=document.getElementById('book-pages');
  if(!book || !pages || book.dataset.edition321==='installed')return;
  book.dataset.edition321='installed';
  const cameraData=[
    {room:0,name:'Pasillo',first:1,clue:'Taquillas y entrada a la conserjería. Escucha los tres golpes y vigila el acceso.',lead:'El lugar donde se borraron los primeros pasos.'},
    {room:1,name:'Aula 2-B',first:1,clue:'Registro de asistencia, pizarra y fotografía escolar con tres huecos.',lead:'El número de pupitres no coincide con la lista.'},
    {room:2,name:'Gimnasio',first:1,clue:'Reflejos en el suelo y grabaciones con audio adelantado.',lead:'El sonido puede llegar antes que los movimientos.'},
    {room:3,name:'Escalera',first:1,clue:'Llaves y pasos en el descansillo. Un cruce crucial de patrullas.',lead:'No todos los que bajaron volvieron a subir.'},
    {room:6,name:'Biblioteca',first:2,clue:'Notas ocultas, devoluciones y rastros de Anais.',lead:'Alguien trató de preservar las hojas originales.'},
    {room:7,name:'Cafetería',first:3,clue:'Cuadrantes y recibos del personal; revisa los horarios repetidos.',lead:'Larry figura en dos lugares a la vez.'},
    {room:8,name:'Baños',first:3,clue:'Cristales empañados, ecos y puntos ciegos.',lead:'Algunas voces no proceden de donde parecen.'},
    {room:9,name:'Despacho',first:4,clue:'Dirección, actas corregidas y equipo de control de señales.',lead:'Las órdenes de cierre dejaron rastros.'},
    {room:10,name:'Almacén',first:4,clue:'Inventarios, material apartado y acceso a los planos antiguos.',lead:'Una sala puede desaparecer de un inventario sin dejar de existir.'},
    {room:11,name:'Patio',first:5,clue:'Entrada exterior que utiliza Nicole antes de dirigirse al puesto.',lead:'Una protección puede convertirse en una persecución.'},
    {room:12,name:'Sala de profesores',first:5,clue:'Copias de partes, anotaciones y testimonios incompletos.',lead:'La misma jornada consta en versiones incompatibles.'},
    {room:13,name:'Ventilación',first:5,clue:'Rejilla y conducto de acceso; Richard llega sin usar la puerta.',lead:'Cuatro notas no bastan para terminar una cuenta.'},
    {room:14,name:'Habitación secreta',first:7,clue:'Canal sin registro y reloj detenido. Acceso reservado a la última noche.',lead:'Un testigo puede existir incluso cuando el parte lo niega.'}
  ];
  const names={
    0:'Gumball',1:'Darwin',2:'Director Brown',3:'Larry',
    4:'El payaso',5:'Anais',6:'Nicole',7:'Richard'
  };
  const actors=[
    {id:0,first:1,room:0,signal:'Tres golpes metálicos desiguales; una taquilla vibra antes de verlo.',
      defense:'En una cámara activa, usa el TIMBRE. Alterna los canales: repetir la misma sala acorta el señuelo.',
      motion:'Sale del aula, cruza el pasillo y busca la puerta. Cuando oye un timbre cambia de destino y después vuelve a buscar.',
      origin:'Buscaba a Darwin. El altavoz le parece una llamada de su hermano.',loreAt:5},
    {id:1,first:1,room:2,signal:'Dos chirridos de goma; una barra marca la observación.',
      defense:'Mantén a Darwin en su cámara durante TRES segundos sin cambiar de canal.',
      motion:'Gimnasio y escalera, con retornos al gimnasio. Si se corta el canal puede desplazarse al vecino.',
      origin:'Intentaba que nadie más desapareciera. Una mirada fija lo mantiene anclado al presente.',loreAt:3},
    {id:2,first:1,room:3,signal:'Cuatro tintineos de llaves y sombras cerca del marco.',
      defense:'Baja el monitor y ESCÓNDETE BAJO LA MESA. En la escena V5.1 puedes mover la cabeza con el ratón, las flechas o el dedo. No salgas hasta que se alejen las llaves.',
      motion:'Escalera → aula → pasillo → inspección de la conserjería. Se agacha, gira la cabeza y registra la mesa; sus pasos de retirada son animados.',
      origin:'Su eco continúa inspeccionando y borrando testigos. Ocultarse evita entrar en su campo de registro.',loreAt:4},
    {id:3,first:2,room:9,signal:'Dos ráfagas de estática y una caída del zumbido del monitor.',
      defense:'Vuelve a CONSERJERÍA y reinicia el CIRCUITO. La reparación tarda unos segundos y el canal afectado no se ve mientras tanto.',
      motion:'Desde el gimnasio atraviesa el pasillo y, con el despacho habilitado, llega a Dirección. Sabotea cámaras y aprovecha las averías.',
      origin:'Trabajaba en distintos puestos. El eco intenta cortar el canal de una cinta que lo incrimina.',loreAt:4},
    {id:4,first:3,room:0,signal:'Fuelle, respiración grave y vaho en el cristal.',
      defense:'Espera a que se ASOME y utiliza la LINTERNA desde conserjería. Si la puerta aguanta, puede retirarse; si la rompe, ilumínalo.',
      motion:'Se detiene en la escalera, cruza el pasillo y aparece de forma gradual por el cristal. Puede ejecutar Falsa Calma y una Doble Pesadilla especial.',
      origin:'La fiesta escolar se deformó en una falsa indicación de salida: la luz descubre el engaño.',loreAt:5},
    {id:5,first:2,room:6,signal:'Dos raspados de papel, toque de lápiz y hojas junto a la lámpara.',
      defense:'APAGA LA LÁMPARA de la mesa durante DOS segundos. La linterna rompe la oscuridad y reinicia la defensa.',
      motion:'Biblioteca → aula → cafetería → aula → pasillo, según canales abiertos. Deja hojas incluso después de alejarse.',
      origin:'Anais ocultaba las pruebas para que nadie alterara el negativo, el acta y la cinta. La oscuridad le indica que siguen protegidas.',loreAt:5},
    {id:6,first:5,room:11,signal:'Golpe grave contra la persiana y roce de metal.',
      defense:'CIERRA LA PUERTA durante el empujón. Si la rompe, usa la linterna o espera el rearme y vuelve a cerrar.',
      motion:'Patio → gimnasio → pasillo → embestida del acceso. Puede acelerar al oír el timbre o detectar la puerta cerrada.',
      origin:'Nicole protegía a su familia y el anexo. Su eco interpreta a cualquiera que se acerque como intruso.',loreAt:5},
    {id:7,first:5,room:13,signal:'Cuatro notas descendentes, vibración de rejilla y luz del teléfono.',
      defense:'Puedes SELLAR EL CONDUCTO para retrasarlo. Cuando el teléfono se ilumine tras la cuenta, pulsa RESPONDER: CINCO.',
      motion:'Conducto → despacho → conducto. Se mueve por la rejilla, no por el acceso principal; repite su cuenta hasta obtener respuesta.',
      origin:'Richard contaba cinco pasos para reunir a su familia sin luz. La grabación cortó la última sílaba.',loreAt:5}
  ];
  const nights=[
    {n:1,title:'La sustitución',help:'Cuatro cámaras; aprende el timbre, la observación y el escondite. Primer sobre de Rosa.'},
    {n:2,title:'Los ausentes',help:'Se abre la biblioteca. Llegan Anais y Larry; vigila la lámpara y el circuito.'},
    {n:3,title:'La voz prestada',help:'Se abren cafetería y baños. El payaso se suma a la guardia; examina la cinta M-02.'},
    {n:4,title:'Proyecto MARGEN',help:'Se abren despacho y almacén. Las actas de Brown y los turnos de Larry contradicen la versión oficial.'},
    {n:5,title:'Los que buscaban',help:'Patio, profesores y ventilación. Entran Nicole y Richard: puerta, conducto, energía y teléfono.'},
    {n:6,title:'La hora imposible',help:'Las campanadas y la cinta original no coinciden. Busca la prueba antes de decidir sobre el parte.'},
    {n:7,title:'Cámara sin número',help:'Se abre el canal reservado. Los nombres, los documentos y las memorias determinan la salida.'}
  ];
  // Resolve assets against the script, not the current page or a <base> tag.
  // Some web deployments omit visual-renewal; keep a hosted fallback for those builds.
  const yearbookAssetBase=new URL('.',document.currentScript?.src||document.baseURI);
  // Los perfiles desbloqueados muestran sus diseños oficiales, no una cámara genérica.
  const officialActorPortraits=Object.freeze({
    2:'brown-early-access.webp',
    5:'anais-early-access.webp',
    6:'nicole-early-access.webp',
    7:'richard-early-access.webp'
  });
  const cameraImage=room=>new URL('visual-renewal/camera-hd-'+room+'.webp',yearbookAssetBase).href;
  const cameraBackup=room=>{
    const names={0:'01-pasillo',1:'02-aula',2:'03-gimnasio',3:'04-escalera',6:'05-biblioteca',7:'06-cafeteria',8:'07-banos',9:'08-despacho',10:'09-almacen',11:'10-patio',12:'11-profesores',13:'12-ventilacion',14:'13-habitacion-secreta'};
    return names[room]?new URL('capturas/'+names[room]+'.webp',yearbookAssetBase).href:null;
  };
  const setCameraImage=(img,room)=>{
    const filename='camera-hd-'+room+'.webp';
    const sources=[cameraImage(room),cameraBackup(room),
      'https://raw.githubusercontent.com/llamafbr/elmore-despues-del-timbre/main/visual-renewal/'+filename].filter(Boolean);
    let next=0;
    img.addEventListener('error',()=>{
      if(next<sources.length){img.src=sources[next++];return;}
      const note=document.createElement('span');
      note.className='book-photo-unavailable-321';
      note.textContent='FOTOGRAMA NO DISPONIBLE';
      note.setAttribute('role','status');
      img.replaceWith(note);
    });
    img.src=sources[next++];
  };
  // En instalaciones offline se intenta primero el archivo local; si falta,
  // hay respaldo publicado y finalmente el fotograma de vigilancia existente.
  const setOfficialActorImage=(img,actor)=>{
    const filename=officialActorPortraits[actor.id];
    if(!filename){setCameraImage(img,actor.room);return false;}
    const localPath='visual-renewal/cast-early-access/'+filename;
    const sources=[new URL(localPath,yearbookAssetBase).href,
      'https://raw.githubusercontent.com/llamafbr/elmore-despues-del-timbre/main/'+localPath,
      cameraImage(actor.room),cameraBackup(actor.room)].filter(Boolean);
    let next=0;
    img.addEventListener('error',()=>{
      if(next<sources.length){img.src=sources[next++];return;}
      const note=document.createElement('span');
      note.className='book-photo-unavailable-321';
      note.textContent='RETRATO NO DISPONIBLE';
      note.setAttribute('role','status');
      img.replaceWith(note);
    });
    img.src=sources[next++];
    return true;
  };
  const makeLeaf=(title,code,inner)=>{
    const a=document.createElement('article');a.className='book-page book-v321';
    a.innerHTML='<div class="book-stamp">'+code+'</div><h2>'+title+'</h2>'+inner;
    return a;
  };
  const addSpread=(left,right,section)=>{
    const spread=document.createElement('section');
    spread.className='book-spread book-321-spread';spread.hidden=true;
    spread.dataset.bookSection=section;
    spread.append(left,right);pages.append(spread);
    return spread;
  };
  addSpread(
    makeLeaf('El plano que sí existe','CROQUIS / SEGURIDAD · 1998',
      '<p>Plano esquemático de las conexiones entre salas, <strong>no dibujado a escala</strong>. Elige un punto para leer su registro.</p><div class="book-map-321" id="book-map-321" role="group" aria-label="Plano interactivo de las salas y los canales"></div><p class="book-redline">Las habitaciones tachadas aún no están disponibles en esta guardia. Ningún plano oficial nombra la cámara 00.</p>'),
    makeLeaf('Ficha del canal','OPERADOR / CONSULTA',
      '<div id="book-map-detail-321" class="book-map-detail-321" aria-live="polite"></div><p class="book-note">Las líneas representan pasos posibles, no la trayectoria exacta de una figura. Observa los sonidos y las cámaras antes de decidir qué acceso vigilar.</p><p><strong>Convención:</strong> las cámaras CAM 01–CAM 04 están disponibles de inicio. Los demás canales aparecen al progresar por las noches.</p>'),
    'map'
  );
  addSpread(
    makeLeaf('Cámaras del ala principal','NEGATIVOS / 01–07',
      '<p>Fotogramas auténticos del sistema de vigilancia. Selecciona una foto para localizarla en el plano.</p><div class="book-photo-grid-321" id="book-cameras-main-321"></div>'),
    makeLeaf('Canales en ampliación','NEGATIVOS / 08–13',
      '<p>Las zonas nuevas figuran conforme recuperas las llaves y los registros. Las salas clasificadas mantienen su contenido oculto.</p><div class="book-photo-grid-321" id="book-cameras-late-321"></div>'),
    'cameras'
  );
  for(let id=0;id<8;id+=2){
    addSpread(
      makeLeaf('Ficha de '+names[id],'PATRULLA / '+String(id+1).padStart(2,'0'),'<div data-book-actor-321="'+id+'"></div>'),
      makeLeaf('Ficha de '+names[id+1],'PATRULLA / '+String(id+2).padStart(2,'0'),'<div data-book-actor-321="'+(id+1)+'"></div>'),
      'actors'
    );
  }
  addSpread(
    makeLeaf('Tu equipo no es infinito','MANTENIMIENTO / SEGURIDAD',
      '<dl class="book-equipment-321"><div><dt>Monitor y cámaras</dt><dd><kbd>1</kbd>–<kbd>4</kbd> o selector. Los otros canales aparecen por progreso; no tienes que adivinar teclas para ellos.</dd></div><div><dt>Timbre</dt><dd><kbd>T</kbd> con una cámara abierta. Gumball sigue el sonido; repetir sala lo vuelve menos eficaz.</dd></div><div><dt>Linterna</dt><dd><kbd>L</kbd> en conserjería. Espera al asomo del payaso. También sirve cuando Nicole rompe la puerta.</dd></div><div><dt>Puerta / conducto</dt><dd><kbd>Q</kbd> cierra la persiana y <kbd>F</kbd> sella la rejilla desde la noche 05. Mantenerlas cerradas agota la batería.</dd></div><div><dt>Circuito</dt><dd><kbd>R</kbd> vuelve a conectar una cámara después de la avería. Larry no se retira hasta que recupere la señal.</dd></div><div><dt>Expediente y teléfono</dt><dd><kbd>E</kbd> archiva REC en el canal, <kbd>V</kbd> repite la llamada y «Responder: cinco» se activa cuando Richard escucha.</dd></div><div><dt>Pausa y regreso</dt><dd><kbd>Esc</kbd> detiene el turno; <kbd>Espacio</kbd> baja el monitor. Los atajos se pueden reasignar desde Ajustes.</dd></div></dl>'),
    makeLeaf('Turnos del instituto','REGISTRO / 01–07',
      '<p>La duración y la presión aumentan cada noche; nuevos canales y amenazas se incorporan sin borrar lo aprendido.</p><div id="book-timeline-321" class="book-timeline-321"></div><p class="book-redline">A las 06:00 termina la vigilancia, pero la cinta dañada todavía contiene una parte de la memoria. Recuperarla es necesario para avanzar.</p>'),
    'shifts'
  );
  addSpread(
    makeLeaf('La mesa también investiga','PRUEBAS / ANEXOS',
      '<p>Los <strong>siete objetos de la conserjería</strong> abren expedientes con fotografías, anverso, reverso, descripción y conexiones. Inspecciona la información cuando aparezca en la propia historia.</p><ul class="book-object-list-321"><li>Lámpara · documentos que deben permanecer ocultos.</li><li>Teléfono · llamadas que puedes volver a escuchar.</li><li>Carpeta · contrato y decisiones registradas.</li><li>Fotografía · rostros que el listado no reconoce.</li><li>Llaves · la última guardia de Julián.</li><li>Reloj · las horas que no coinciden.</li><li>Otros recuerdos · relaciónalos con el tablero.</li></ul><p><strong>REC · <kbd>E</kbd>:</strong> captura una pista temporal de la cámara antes de que desaparezca. El Archivo Elmore conserva lo que ya hayas encontrado.</p><div id="book-evidence-progress-321" class="book-evidence-progress-321" role="status"></div><button type="button" class="book-open-archive-321">Abrir Archivo Elmore</button>'),
    makeLeaf('Las seis campanadas','MEMORIAS / CINTA CRT',
      '<p>Tras cada noche, el reloj marca las <strong>06:00</strong>, suenan las seis campanadas y la televisión de la mesa reproduce uno de <strong>siete minijuegos CRT</strong>.</p><div class="book-crt-321"><div aria-hidden="true">REC · 06:00<br><strong>NO APAGAR</strong><br>▶ ░▒▓▒░</div><p>El laberinto, los pasos sigilosos, los espejos, los documentos, el ritmo, el CCTV y la habitación imposible reconstruyen fragmentos de una misma prueba.</p></div><p>Cada recuerdo tiene su música de terror psicológico. Algunas pruebas exigen atender al sonido: el juego ajusta la mezcla para no ocultar las señales.</p><p class="book-note">Si abandonas una cinta, puedes retomarla sin repetir toda la guardia. La última noche exige recordar algo más que el resultado de un turno.</p>'),
    'investigation'
  );
  addSpread(
    makeLeaf('Los márgenes del anuario','ANOTACIONES / PROGRESIVAS',
      '<p>Rosa y Julián utilizaron hojas sueltas para dejar pistas que no podían introducir en los registros oficiales. Sus anotaciones aparecen al alcanzar la noche correspondiente.</p><div id="book-lore-321" class="book-lore-321"></div>'),
    makeLeaf('Una cronología imperfecta','CASO MARGEN / REGISTROS',
      '<p>No todo lo escrito en el instituto es fiable. Compara los documentos originales con las copias alteradas.</p><div id="book-chronology-321" class="book-chronology-321"></div><p class="book-redline">El juego es una ficción de fans. El Proyecto MARGEN, los estudiantes desaparecidos, las fechas y Julián Salcedo son parte de la historia original de DESPUÉS DEL TIMBRE.</p><button type="button" class="book-open-archive-321">Comprobar pruebas del Archivo</button>'),
    'lore'
  );
  const bookmarks=document.createElement('div');bookmarks.className='book-bookmarks-321';
  bookmarks.setAttribute('role','group');bookmarks.setAttribute('aria-label','Índice de secciones del anuario');
  [['Inicio',0],['Plano',3],['Cámaras',4],['Animatrónicos',5],['Turnos',9],['Pistas',10],['Historia',11]].forEach(([label,index])=>{
    const button=document.createElement('button');button.type='button';
    button.textContent=label;button.dataset.bookJump321=String(index);
    button.addEventListener('click',()=>{turnPage(index);button.setAttribute('aria-current','page');});
    bookmarks.append(button);
  });
  const nav=document.getElementById('book-nav');
  nav.prepend(bookmarks);
  const cssClass='book-321-expanded';book.classList.add(cssClass);
  const reached=()=>{
    let n=1;
    for(let i=1;i<=7;i++){if(progress?.[i])n=Math.max(n,Math.min(7,i+1));}
    if(game && ['playing','paused','won'].includes(game.phase))n=Math.max(n,Number(game.night)||1);
    return n;
  };
  const visited=n=>Boolean(progress?.[n] || (n===1 && story?.contract?.signed && progress?.[1]));
  const mapPositions={
    0:[326,204],1:[184,170],2:[321,345],3:[171,324],4:[461,76],5:[444,167],
    6:[70,111],7:[177,437],8:[309,439],9:[470,274],10:[71,268],
    11:[462,432],12:[552,381],13:[564,197],14:[579,64]
  };
  let selectedRoom=0;
  const svgEl=(name,attrs={})=>{
    const x=document.createElementNS('http://www.w3.org/2000/svg',name);
    for(const [k,v] of Object.entries(attrs))x.setAttribute(k,String(v));return x;
  };
  const cameraByRoom=room=>cameraData.find(c=>c.room===room);
  const openRoom=room=>{
    const stage=reached(),entry=cameraByRoom(room),detail=document.getElementById('book-map-detail-321');
    if(!entry||entry.first>stage)return;
    selectedRoom=room;
    const channel=String(room>=6?room-1:room+1).padStart(2,'0');
    detail.replaceChildren();
    const img=document.createElement('img');setCameraImage(img,room);img.alt='Imagen de '+entry.name;img.loading='lazy';
    const name=document.createElement('strong');name.textContent='CAM '+channel+' · '+entry.name;
    const lead=document.createElement('p');lead.textContent=entry.clue;
    const lore=document.createElement('p');lore.className='book-note';lore.textContent=entry.lead;
    detail.append(name,img,lead,lore);
    book.querySelectorAll('[data-book-room]').forEach(x=>x.setAttribute('aria-current',String(Number(x.dataset.bookRoom)===room)));
  };
  const makeMap=()=>{
    const host=document.getElementById('book-map-321');host.replaceChildren();
    const svg=svgEl('svg',{viewBox:'0 0 660 486',role:'group','aria-label':'Conexiones entre salas del instituto de Elmore'});
    const stage=reached();const paths=new Set();
    entrances.forEach((targets,from)=>{
      targets.forEach(to=>{
        if(!mapPositions[from]||!mapPositions[to])return;
        const key=[from,to].sort((a,b)=>a-b).join('-');
        if(paths.has(key))return;paths.add(key);
        const first=cameraByRoom(from),second=cameraByRoom(to);
        const open=(first?first.first:1)<=stage&&(second?second.first:1)<=stage;
        svg.append(svgEl('line',{x1:mapPositions[from][0],y1:mapPositions[from][1],
          x2:mapPositions[to][0],y2:mapPositions[to][1],class:'book-route-line-321'+(open?'':' is-locked')}));
      });
    });
    for(const [id,p] of Object.entries(mapPositions)){
      const room=Number(id);const entry=cameraByRoom(room);const locked=entry&&entry.first>stage;
      const title=locked?'SIN REGISTRO':(room===4?'Conserjería':room===5?'Acceso':entry?.name||'Zona');
      const group=svgEl('g',{class:'book-map-node-321'+(locked?' is-locked':''),
        transform:'translate('+p[0]+' '+p[1]+')',role:entry&&!locked?'button':'img',
        tabindex:entry&&!locked?'0':'-1','aria-label':title+' · '+(entry?'CAM '+String(room>=6?room-1:room+1).padStart(2,'0'):'sin cámara')});
      if(entry&&!locked)group.dataset.bookRoom=String(room);
      group.append(svgEl('rect',{x:-42,y:-21,width:84,height:42,rx:4}));
      const label=svgEl('text',{x:0,y:-4,'text-anchor':'middle'});label.textContent=locked?'CLASIF.':title.substring(0,14);
      group.append(label);
      const tiny=svgEl('text',{x:0,y:12,'text-anchor':'middle',class:'book-map-code-321'});
      tiny.textContent=entry?'CAM '+String(room>=6?room-1:room+1).padStart(2,'0'):room===4?'BASE':'PUERTA';
      group.append(tiny);svg.append(group);
    }
    host.append(svg);
    svg.addEventListener('click',e=>{const node=e.target.closest('[data-book-room]');if(node)openRoom(Number(node.dataset.bookRoom));});
    svg.addEventListener('keydown',e=>{const node=e.target.closest('[data-book-room]');if(node&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openRoom(Number(node.dataset.bookRoom));}});
    openRoom(cameraByRoom(selectedRoom)?.first<=stage?selectedRoom:0);
  };
  const renderCameras=()=>{
    const stage=reached();for(const [id,entries] of [
      ['book-cameras-main-321',cameraData.slice(0,7)],
      ['book-cameras-late-321',cameraData.slice(7)]
    ]){
      const host=document.getElementById(id);host.replaceChildren();
      for(const entry of entries){
        const locked=entry.first>stage;const camera=String(entry.room>=6?entry.room-1:entry.room+1).padStart(2,'0');
        const b=document.createElement('button');b.type='button';b.className='book-cam-tile-321'+(locked?' is-locked':'');
        b.disabled=locked;b.dataset.bookRoom=String(entry.room);
        const title=document.createElement('strong');title.textContent='CAM '+camera+' · '+(locked?'Sin registrar':entry.name);
        if(locked){const msg=document.createElement('span');msg.textContent='NOCHE 0'+entry.first+' · PRECINTADA';b.append(msg);}
        else{
          const img=document.createElement('img');setCameraImage(img,entry.room);img.alt='Fotograma de '+entry.name;
          img.loading='lazy';img.decoding='async';b.append(img);
          const desc=document.createElement('small');desc.textContent=entry.clue;b.append(desc);
          b.addEventListener('click',()=>{openRoom(entry.room);turnPage(3);});
        }
        b.prepend(title);host.append(b);
      }
    }
  };
  const renderActors=()=>{
    const stage=reached();
    for(const actor of actors){
      const host=book.querySelector('[data-book-actor-321="'+actor.id+'"]');host.replaceChildren();
      if(stage<actor.first){
        const card=document.createElement('div');card.className='book-sealed-321';
        card.innerHTML='<span aria-hidden="true">✦</span><strong>FICHA PRECINTADA</strong><p>La recepción todavía no ha autorizado este perfil. Se abrirá en la noche 0'+actor.first+'.</p>';
        host.append(card);continue;
      }
      const pic=document.createElement('img');pic.className='book-actor-photo-321';
      const officialPortrait=Boolean(officialActorPortraits[actor.id]);
      if(officialPortrait){pic.classList.add('book-actor-photo-321--portrait');pic.dataset.officialPortrait=String(actor.id);}
      setOfficialActorImage(pic,actor);
      pic.alt=officialPortrait?'Retrato oficial renovado de '+names[actor.id]:'Cámara relacionada con '+names[actor.id];
      pic.loading='lazy';pic.decoding='async';
      const dl=document.createElement('dl');dl.className='book-actor-facts-321';
      const entries=[
        ['Señal que lo delata',actor.signal],
        ['Movimiento y entorno',actor.motion],
        ['Ruta de vigilancia',encounterProfiles[actor.id].route.map(n=>rooms[n]?.name||'Acceso').join(' → ')+' → conserjería'],
        ['Cómo alejarlo',actor.defense]
      ];
      for(const [label,value] of entries){
        const item=document.createElement('div');const dt=document.createElement('dt');dt.textContent=label;
        const dd=document.createElement('dd');dd.textContent=value;item.append(dt,dd);dl.append(item);
      }
      const why=document.createElement('p');why.className='book-why-321';
      why.textContent=visited(actor.loreAt)?
        'ANOTACIÓN RECUPERADA · '+actor.origin:
        'ANOTACIÓN TACHADA · Su comportamiento parece repetir una intención anterior. La explicación está clasificada hasta la noche 0'+actor.loreAt+'.';
      host.append(pic,dl,why);
    }
  };
  const renderShifts=()=>{
    const stage=reached(),host=document.getElementById('book-timeline-321');host.replaceChildren();
    for(const item of nights){
      const p=document.createElement('div');p.className='book-shift-321'+(item.n>stage?' is-locked':'');
      const badge=document.createElement('span');badge.textContent='0'+item.n;
      const body=document.createElement('div');
      const heading=document.createElement('strong');heading.textContent=item.n>stage?'TURNO CLASIFICADO':item.title;
      const desc=document.createElement('p');desc.textContent=item.n>stage?'Se abrirá cuando recuperes la cinta anterior.':item.help;
      body.append(heading,desc);p.append(badge,body);host.append(p);
    }
  };
  const renderEvidence=()=>{
    const node=document.getElementById('book-evidence-progress-321');
    node.textContent='Pruebas y recuerdos archivados: '+(story?.found?.length||0)+
      ' · Noches completadas: '+Object.keys(progress||{}).filter(n=>Number(n)>=1&&Number(n)<=7&&progress[n]).length+'/7.'+
      ' Las anotaciones se guardan en la ranura de tu partida.';
  };
  const renderLore=()=>{
    const stage=reached(),host=document.getElementById('book-lore-321');host.replaceChildren();
    for(const n of nights){
      const row=document.createElement('section');row.className='book-lore-note-321'+(visited(n.n)?'':' is-locked');
      const strong=document.createElement('strong');strong.textContent='NOCHE 0'+n.n+' · '+(visited(n.n)?bookLore[n.n-1][0]:'SOBRE SELLADO');
      const text=document.createElement('p');text.textContent=visited(n.n)?bookLore[n.n-1][2]:
        'Esta hoja se imprimirá cuando completes las escenas de ese capítulo.';
      row.append(strong,text);host.append(row);
    }
    const chronology=document.getElementById('book-chronology-321');chronology.replaceChildren();
    const details=[
      [1,'Contrato de guardia','Siete turnos, firma final y sustitución sin firma del anterior vigilante.'],
      [2,'Lista de asistencia','Los nombres y la fotografía de clase no coinciden.'],
      [3,'Prueba de audio M-02','Las voces regresan con un desfase de 0,8 segundos.'],
      [4,'17/09/1998 · ensayo','Primer desfase documentado. La prueba precede al cierre.'],
      [4,'16/10/1998 · 15:47','Una orden de cierre detuvo el registro original.'],
      [6,'06:00 · copia del timbre','Las campanadas son una señal reproducida, no la salida original.'],
      [7,'Cámara 00','El último testigo tiene un nombre y una prueba por recuperar.']
    ];
    for(const [min,label,detailsText] of details){
      const row=document.createElement('div');row.className='book-chrono-row-321'+(!visited(min)?' is-locked':'');
      const restored=visited(min);
      const strong=document.createElement('strong');strong.textContent=restored?label:'████ / SIN FECHA';
      const p=document.createElement('p');p.textContent=restored?detailsText:'Registro en custodia. Continúa la campaña.';
      row.append(strong,p);chronology.append(row);
    }
  };
  const renderAll=()=>{
    makeMap();renderCameras();renderActors();renderShifts();renderEvidence();renderLore();
    bookmarks.querySelectorAll('button').forEach(button=>button.removeAttribute('aria-current'));
  };
  document.getElementById('book-open').addEventListener('click',renderAll);
  book.querySelectorAll('.book-open-archive-321').forEach(button=>{
    button.addEventListener('click',()=>{
      book.close();
      document.getElementById('archive-button').click();
    });
  });
  book.addEventListener('close',()=>{bookmarks.querySelectorAll('button').forEach(button=>button.removeAttribute('aria-current'));});
  window.DDTYearbook321={refresh:renderAll,reached,book,cameras:cameraData.map(({room,name,first})=>({room,name,first})),actors:actors.map(({id,first})=>({id,first}))};
})();