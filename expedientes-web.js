/* Experiencia ligera de expedientes de la web. No altera partidas ni guardados. */
(() => {
  'use strict';
  const section = document.getElementById('expedientes');
  if (!section) return;

  const records = [
    {id:'lamp',name:'Lámpara',code:'OBJ-01',symbol:'☼',image:'visual-renewal/reception-desk-v2.webp',description:'Una lámpara de metal gastado ilumina los papeles del turno.',clues:['Huellas de uso continuo en el brazo articulado.','Ilumina el registro del turno y los papeles del escritorio.'],related:'Carpeta',connection:'La luz permite leer el registro del turno.',note:'La lámpara siempre está encendida… ¿quién la deja así?'},
    {id:'phone',name:'Teléfono',code:'OBJ-02',symbol:'☎',image:'visual-renewal/propphone.webp',description:'La recepción ha dejado una grabación para este turno.',clues:['El teléfono conserva un mensaje de recepción.','Las llamadas forman parte del recorrido narrativo.'],related:'Reloj',connection:'La hora del mensaje podría coincidir con una anotación del turno.',note:'¿Por qué las grabaciones esperan a que empiece el turno?'},
    {id:'folder',name:'Carpeta',code:'OBJ-03',symbol:'▤',image:'visual-renewal/propfolder.webp',description:'Expediente Elmore · Hoja de mantenimiento.',clues:['Una hoja de mantenimiento pertenece al expediente Elmore.','Se conserva una copia del acta, cuyo contenido exige más investigación.'],related:'Fotografía',connection:'Los documentos pueden ayudar a fechar la fotografía.',note:'El expediente parece incompleto. ¿Qué páginas faltan?'},
    {id:'photo',name:'Fotografía',code:'OBJ-04',symbol:'▧',image:'visual-renewal/propphoto.webp',description:'La fotografía de la feria conserva marcas en el reverso.',clues:['Una foto antigua de la feria, archivada en conserjería.','En el reverso hay una frase escrita a mano.'],related:'Reloj',connection:'La anotación del reverso menciona explícitamente un reloj.',note:'«Cuando suene la campana, no mires el reloj de la escalera».'},
    {id:'watch',name:'Reloj',code:'OBJ-05',symbol:'◷',image:'visual-renewal/propwatch.webp',description:'Reloj de fichar · hora del turno.',clues:['La hora registrada no siempre cuenta toda la historia.','Puede compararse con las grabaciones de recepción.'],related:'Fotografía',connection:'El reloj y el reverso de la foto señalan una misma franja horaria.',note:'¿Y si alguien alteró la hora del fichaje?'},
    {id:'keys',name:'Llaves',code:'OBJ-06',symbol:'⚿',image:'visual-renewal/propkeys.webp',description:'Anillas de la conserjería. Las llaves de las aulas llevan una etiqueta amarilla.',clues:['Una etiqueta amarilla identifica algunas de las aulas.','Una llave parece corresponder a una sala distinta.'],related:'Carpeta',connection:'Las llaves podrían corresponder al anexo citado en los documentos.',note:'¿Qué abre la llave del Anexo?'},
    {id:'mug',name:'Taza',code:'OBJ-07',symbol:'◡',image:'visual-renewal/propmug.webp',description:'Una taza esmaltada. Queda una huella de café seca en su base.',clues:['En la base hay restos de una mancha de café.','Un nombre escrito podría identificar a alguien.'],related:'Teléfono',connection:'El nombre de la taza podría corresponder a alguien de recepción.',note:'«Rosa». ¿La dueña de la taza?'}
  ];

  const file=section.querySelector('#case-file');
  const spread=section.querySelector('#case-spread');
  const openButton=section.querySelector('#case-open');
  const closeButton=section.querySelector('#case-close');
  const choices=[...section.querySelectorAll('[data-case-object]')];
  const photo=section.querySelector('#case-photo');
  const record=section.querySelector('#case-record');
  const title=section.querySelector('#case-object-title');
  const code=section.querySelector('#case-code');
  const summary=section.querySelector('#case-description');
  const clues=section.querySelector('#case-clues');
  const other=section.querySelector('#case-related');
  const connection=section.querySelector('#case-connection');
  const note=section.querySelector('#case-note');
  const slip=section.querySelector('#case-photo-caption');
  const back=section.querySelector('#case-symbol');
  if (![file,spread,openButton,closeButton,photo,record,title,code,summary,clues,other,connection,note,slip,back].every(Boolean)) return;

  const pictureCache=new Map();
  function preload(src) {
    if(pictureCache.has(src))return;
    const image=new Image();
    image.src=src;
    pictureCache.set(src,image);
  }
  function selectRecord(id,animate=false) {
    const item=records.find(entry=>entry.id===id);
    if(!item)return;
    const replace=()=>{
      section.dataset.selectedObject=item.id;
      photo.classList.toggle('case-lamp-image',item.id==='lamp');
      photo.src=item.image;
      photo.alt='Objeto del expediente: '+item.name.toLowerCase();
      title.textContent=item.name;
      code.textContent=item.code+' / CONSERJERÍA';
      summary.textContent=item.description;
      note.textContent=item.note;
      other.textContent=item.related;
      connection.textContent=item.connection;
      slip.textContent='PRUEBA '+item.code+' / MESA';
      back.textContent=item.symbol;
      clues.replaceChildren(...item.clues.map(clue=>{
        const li=document.createElement('li');
        li.textContent=clue;
        return li;
      }));
      for(const choice of choices) choice.setAttribute('aria-pressed',String(choice.dataset.caseObject===id));
      record.classList.remove('case-reveal');
      void record.offsetWidth;
      if(animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)record.classList.add('case-reveal');
    };
    replace();
    preload(records[(records.indexOf(item)+1)%records.length].image);
  }
  function openCase(){
    if(file.classList.contains('is-open'))return;
    file.classList.add('is-open');
    spread.inert=false;
    openButton.setAttribute('aria-expanded','true');
    closeButton.focus({preventScroll:true});
  }
  function closeCase(){
    if(!file.classList.contains('is-open'))return;
    file.classList.remove('is-open');
    spread.inert=true;
    openButton.setAttribute('aria-expanded','false');
    openButton.focus({preventScroll:true});
  }

  section.dataset.caseEnhanced='true';
  selectRecord('lamp');
  spread.inert=true;
  file.classList.remove('is-open');
  openButton.setAttribute('aria-expanded','false');
  openButton.addEventListener('click',openCase);
  closeButton.addEventListener('click',closeCase);
  section.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&file.classList.contains('is-open')){
      event.preventDefault();
      closeCase();
    }
  });
  choices.forEach((choice,index)=>{
    const choose=()=>selectRecord(choice.dataset.caseObject,true);
    choice.addEventListener('click',choose);
    choice.addEventListener('mouseenter',()=>preload(records[index].image),{passive:true});
    choice.addEventListener('focus',()=>preload(records[index].image));
    choice.addEventListener('keydown',event=>{
      let target;
      if(event.key==='ArrowRight'||event.key==='ArrowDown')target=(index+1)%choices.length;
      else if(event.key==='ArrowLeft'||event.key==='ArrowUp')target=(index+choices.length-1)%choices.length;
      else if(event.key==='Home')target=0;
      else if(event.key==='End')target=choices.length-1;
      else return;
      event.preventDefault();
      choices[target].focus();
      selectRecord(choices[target].dataset.caseObject,true);
    });
  });
})();
