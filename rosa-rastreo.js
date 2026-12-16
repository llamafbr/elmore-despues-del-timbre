/* DESPUÉS DEL TIMBRE — Rastro de Rosa / Interferencias de línea
   Complemento de la Beta 3.21. No altera partidas, controles, IA ni voces existentes. */
(function () {
  'use strict';
  const traces = [
    {
      n:1, key:'rosa_rastro_01', title:'Recepción · La llamada desviada',
      where:'Domicilio de Rosa; la llamada entra por la centralita de recepción',
      confidence:'Origen verificado en el registro de desvíos',
      room:'office', image:'evidencias/10-sobre-rosa.svg',
      story:'La ficha de personal confirma que Rosa trabaja en recepción y custodiaba copias del registro de asistencia. No pudo volver al edificio tras dejar el sobre. La primera llamada sale de su domicilio y entra por el desvío de recepción. Le preocupa lo ocurrido a Julián, aunque todavía intenta parecer tranquila.'
    },
    {
      n:2, key:'rosa_rastro_02', title:'Archivo municipal · Copia de la lista',
      where:'Archivo municipal de Elmore, fuera del recinto escolar',
      confidence:'Tarjeta de consulta firmada; señal telefónica parcialmente comprobada',
      room:'office', image:'evidencias/11-taquilla-116.svg',
      story:'Rosa no se ha marchado del pueblo. La hoja de consulta acredita que buscó una copia de la asistencia y la baja de Julián en el archivo municipal. Alguien tachó su nombre después. En su llamada advierte de las tres fichas sin archivar; la línea empieza a recibir una voz que no procede de recepción.'
    },
    {
      n:3, key:'rosa_rastro_03', title:'Secretaría · Entrada lateral',
      where:'Acceso de mantenimiento que comunica con secretaría',
      confidence:'La llave de recepción aparece en el registro de apertura; presencia no confirmada',
      room:'classroom', image:'evidencias/15-darwin-onda.svg',
      story:'El acceso lateral se abrió con la llave asignada a Rosa. El registro no demuestra que ella cruzara la puerta: una voz podría haber activado la apertura antes de que llegase la mano. Un papel doblado junto a la impresora dice: «Si oyes mi voz dos veces, espera a la segunda».'
    },
    {
      n:4, key:'rosa_rastro_04', title:'Administración · Bajo la orden de Brown',
      where:'Pasillo de administración, cerca del despacho de dirección',
      confidence:'Tarjeta de acceso registrada; el circuito de cámaras no confirma la imagen',
      room:'office', image:'evidencias/18-brown-orden.svg',
      story:'El registro coloca la tarjeta de Rosa cerca del despacho donde Brown ordenó reimprimir el acta. Hay una copia arrancada, con una nota dirigida a Julián: «Me llevo la hoja que falta». La cámara se queda sin señal justo antes de que alguien salga del encuadre.'
    },
    {
      n:5, key:'rosa_rastro_05', title:'Escalera de servicio · Luces de emergencia',
      where:'Descansillo junto a la escalera de servicio',
      confidence:'Indicio acústico y llave hallada; ubicación probable, no confirmada',
      room:'stairs', image:'evidencias/20-nicole-nota.svg',
      story:'Una llave de recepción está junto a la luz de emergencia. La cinta recoge pasos y una respiración contenida; después se oye una voz familiar que podría ser Nicole. Rosa dejó escrito: «No son monstruos por elección. Están buscando a alguien». Nadie puede asegurar si alcanzó la siguiente planta.'
    },
    {
      n:6, key:'rosa_rastro_06', title:'Interfono del anexo · Señal partida',
      where:'Cabina del interfono cercana al anexo y a la cámara 00',
      confidence:'Origen electrónico localizado; la presencia física de Rosa sigue sin confirmarse',
      room:'void', image:'evidencias/08-camara-00.svg',
      story:'La señal de Rosa sale del circuito del antiguo interfono. Al fondo se percibe algo que respira demasiado cerca del micrófono. Durante la llamada, la voz se corta y un grito mecánico invade la frecuencia. La señal vuelve, pero el registro no demuestra si Rosa sigue en esa cabina.'
    },
    {
      n:7, key:'rosa_rastro_07', title:'Último rastro · Una hoja con tres nombres',
      where:'Sin localización confirmada; último retorno asociado a la cámara 00',
      confidence:'Expediente abierto. No consta que Rosa esté muerta ni que haya salido',
      room:'void', image:'evidencias/26-lista-restaurada.svg',
      story:'Rosa intentó recuperar el nombre de Julián y las firmas de los tres alumnos. Su anotación final dice: «No cierres el expediente por mí. Que vuelvan a existir ellos». Tras la última interferencia no hay llamada verificable. Su destino queda ligado a las pruebas restauradas, no a una muerte confirmada.'
    }
  ];
  const byNight = new Map(traces.map(item => [item.n, item]));
  const glitchNights = new Set([2,6]);
  const glitched = new Set();
  const scheduled = new Set();

  function eligible(n) {
    return Boolean(
      (typeof story !== 'undefined' && story?.visits?.includes(n)) ||
      (typeof progress !== 'undefined' && progress?.[n])
    );
  }
  function syncDossiers() {
    if(typeof story === 'undefined' || typeof progress === 'undefined') return;
    let changed=false;
    for(const entry of traces) {
      if(eligible(entry.n) && !story.found.includes(entry.key)) {
        story.found.push(entry.key);
        changed=true;
      }
    }
    if(changed && typeof persistStory === 'function')persistStory();
  }
  function installStory() {
    if(typeof nightScripts === 'undefined' ||
       typeof dossiers === 'undefined' ||
       typeof filmCluePictures === 'undefined') return;
    for(const entry of traces) {
      dossiers[entry.key] = {
        type:'Documento',title:'Rosa · '+entry.title,room:entry.room,
        media:entry.image,
        body:'Último origen: '+entry.where+'. '+entry.confidence+'. '+entry.story
      };
      const chapter=nightScripts[entry.n];
      if(!chapter || !Array.isArray(chapter.scene)) continue;
      const label='RASTRO DE ROSA / '+entry.title;
      if(!chapter.scene.some(scene => scene[0]===label)) {
        chapter.scene.push([label,entry.story,entry.room]);
        if(Array.isArray(filmCluePictures[entry.n])) filmCluePictures[entry.n].push(entry.image);
      }
    }
    // El archivo siempre calcula qué rastros corresponden a esta ranura.
    if(typeof archivePage === 'function') {
      const originalArchive=archivePage;
      archivePage=function(...args) {
        syncDossiers();
        return originalArchive.apply(this,args);
      };
    }
    syncDossiers();
  }

  function installStyle() {
    const css=document.createElement('style');
    css.id='rosa-rastreo-style';
    css.textContent=[
      '.rosa-origin{display:block;color:#b9c9b0;font:600 10px/1.35 ui-monospace,monospace;',
      'letter-spacing:.04em;margin-top:5px;border-top:1px solid #87977a55;padding-top:5px}',
      '#lore-call.rosa-interference{border-color:#b74e4e!important;',
      'background:#1b0909f2!important;animation:rosa-static .11s steps(2) 8}',
      '#lore-call.rosa-interference strong{color:#ffb5a2!important}',
      '@keyframes rosa-static{0%{filter:contrast(1.05);transform:translateX(1px)}',
      '50%{filter:contrast(1.55);transform:translateX(-1px)}',
      '100%{filter:contrast(1);transform:translateX(0)}}',
      '@media(prefers-reduced-motion:reduce){#lore-call.rosa-interference{animation:none}}'
    ].join('');
    document.head.append(css);
  }

  function interfere(n,started) {
    if(typeof game==='undefined' || game?.phase!=='playing' ||
       game.night!==n || game.callStarted!==started || !document.hasFocus()) return;
    const panel=document.getElementById('lore-call');
    const line=document.getElementById('call-line');
    const speaker=document.getElementById('call-speaker');
    if(!panel || !line || !speaker) return;
    const spoken=line.textContent, name=speaker.textContent;
    if(!spoken) return;
    const key=(typeof slotState==='undefined'?'principal':slotState.active)+'/'+n;
    if(glitched.has(key)) return;
    glitched.add(key);
    panel.classList.add('rosa-interference');
    speaker.textContent='ROSA · CONEXIÓN INTERRUMPIDA';
    line.textContent='La voz de Rosa se corta. Una respiración áspera invade la línea. Un animatrónico grita al otro lado.';
    if(typeof alertPlayer==='function')alertPlayer('Interferencia: algo ha gritado junto al teléfono de Rosa.',true);
    if(typeof radioCrackle==='function')radioCrackle(7);
    window.DDTVoiceStudio?.interfere?.(950);
    // Mute the telephone bus during the intrusion; restore its prior mix value.
    // The effect bus remains audible, so the monster seems to break into the line.
    if(typeof soundGraph!=='undefined' && soundGraph?.voice?.gain && typeof audio!=='undefined' && audio) {
      const gain=soundGraph.voice.gain, previous=gain.value, moment=audio.currentTime;
      gain.cancelScheduledValues(moment);
      gain.setValueAtTime(previous,moment);
      gain.linearRampToValueAtTime(0,moment+.07);
      gain.setValueAtTime(0,moment+.84);
      gain.linearRampToValueAtTime(previous,moment+.98);
    }
    // El efecto usa el grito ya incluido en Blackout Edition. Respeta las preferencias de sustos.
    if(typeof audible!=='undefined' && audible &&
       (typeof mixPrefs==='undefined' || mixPrefs.scare!==false)) {
      let ok=false;
      try {
        if(typeof playRecordedEffect==='function') ok=playRecordedEffect('blackout',.37,-.18,.79,.78);
      } catch {}
      if(!ok && typeof grit==='function') {
        grit(.10,.68,530,-.22);
        if(typeof tone==='function')tone(95,.42,.045,'sawtooth');
      }
    }
    window.setTimeout(()=>{
      if(typeof game==='undefined'||game?.night!==n||game.callStarted!==started) return;
      panel.classList.remove('rosa-interference');
      speaker.textContent=name;
      line.textContent=spoken;
    },970);
  }

  function installCalls() {
    const line=document.getElementById('call-line');
    const panel=document.getElementById('lore-call');
    if(!line || !panel) return;
    const origin=document.createElement('small');
    origin.className='rosa-origin';
    origin.hidden=true;
    origin.setAttribute('aria-label','Último paradero conocido de Rosa');
    panel.append(origin);
    const observer=new MutationObserver(()=>{
      if(typeof game==='undefined' || game?.phase!=='playing' ||
         !Number.isInteger(game?.night) || typeof nightScripts==='undefined') return;
      const n=game.night, entry=byNight.get(n);
      const rosa=String(nightScripts[n]?.call?.[0]||'').includes('Rosa');
      if(!rosa) {origin.hidden=true;return;}
      origin.hidden=false;
      origin.textContent='ÚLTIMO RASTRO · '+(entry?.where||'Sin datos')+
        ' · '+(entry?.confidence||'Origen pendiente');
      if(!glitchNights.has(n))return;
      if(typeof mixPrefs!=='undefined' && mixPrefs.scare===false)return;
      if(typeof audible==='undefined' || !audible) return;
      const key=(typeof slotState==='undefined'?'principal':slotState.active)+'/'+n;
      if(glitched.has(key)||scheduled.has(key)||!(game.callUntil>game.elapsed))return;
      const started=game.callStarted;
      if(!Number.isFinite(started))return;
      scheduled.add(key);
      window.setTimeout(()=>{
        scheduled.delete(key);
        if(typeof game==='undefined' || game.callStarted!==started ||
           !(game.callUntil>game.elapsed) || game.phase!=='playing' ||
           (typeof audible!=='undefined' && !audible))return;
        interfere(n,started);
      },n===2?4800:6500);
    });
    observer.observe(line,{childList:true,characterData:true,subtree:true});
  }
  function ready() {
    if(window.DDTRosaTraceInstalled) return;
    window.DDTRosaTraceInstalled=true;
    installStory();
    installStyle();
    installCalls();
    window.DDTRosaTrace={
      entries:traces.map(({n,title,where,confidence})=>({n,title,where,confidence})),
      sync:syncDossiers
    };
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});
  else ready();
})();
