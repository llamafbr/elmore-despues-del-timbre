import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {existsSync,createReadStream} from 'node:fs';
import {createServer} from 'node:http';
import {execFileSync} from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import {chromium} from 'playwright-core';
const root=process.cwd();
const game=await fs.readFile(path.join(root,'jugar.html'),'utf8');
const site=await fs.readFile(path.join(root,'index.html'),'utf8');
const manifest=JSON.parse(await fs.readFile(path.join(root,'visual-renewal/assets.json'),'utf8'));
// Nicole must use the official Early Access design in live CCTV and offline archives.
assert.equal(manifest.actor6,'cast-early-access/nicole-early-access.webp','Nicole sigue usando el modelo antiguo en el manifiesto');
assert.ok(game.includes('"actor6":"visual-renewal/'+manifest.actor6+'"'),'Las cámaras no cargan el modelo oficial de Nicole');
assert.ok(!game.includes('"actor6":"visual-renewal/actor6.webp"'),'Se ha restaurado la antigua Nicole');
assert.match(game,/restoredActors\[id\] = art\['actor'\+id\]/,'El motor no utiliza el arte familiar actualizado');
assert.match(game,/character\.id<5 \? sprites\[character\.id\] : restoredActors\[character\.id\]/,'El render CCTV no consume el modelo actualizado');
const getScript=(source)=>[...source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)].filter(m=>!m[1].includes('src=')&&!m[1].includes('application/ld+json')).map(m=>m[2]);
for(const [i,s] of getScript(game).entries())new vm.Script(s,{filename:'jugar:inline:'+i});
for(const [i,s] of getScript(site).entries())new vm.Script(s,{filename:'web:inline:'+i});
for(const name of ['descargas.js','anuario-v321.js','expediente-investigacion.js','expediente-realista.js','voz-cinematografica.js','terror-psicologico-0600.js','door-cinematics.js','underdesk-integration.js','night-finale-0600.js','campanada-original.js','underdesk/core-v4.js','galeria.js','expedientes-web.js','hero-figure-motion.js','hero-motion.js'])
 new vm.Script(await fs.readFile(path.join(root,name),'utf8'),{filename:name});
assert.match(game,/id="desk-crt-live"/,'Falta el CRT encendido en el juego');
assert.match(game,/door-cinematics\.js\?v=3/,'La puerta sin trazos debe cargar la revisión 3');
// Regresión visual: las líneas de la puerta y la cara no son parte del arte real.
assert.doesNotMatch(game,/moveTo\(571,94\)|moveTo\(444\+i\*13,191\)|strokeRect\(358,78,228,284\)/,
  'Se han reintroducido rayas artificiales en la escena de conserjería');
const deskIntegration=await fs.readFile(path.join(root,'underdesk-integration.js'),'utf8');
assert.match(deskIntegration,/hudBeforeDesk=\{/, 'El escondite debe guardar el estado del HUD');
assert.match(deskIntegration,/hud\.inert=hudBeforeDesk\.inert/, 'El HUD debe restaurar su interactividad anterior');
assert.match(deskIntegration,/hud\.style\.visibility=hudBeforeDesk\.visibility/, 'El HUD debe recuperar su visibilidad original');
assert.match(deskIntegration,/hud\.style\.pointerEvents=hudBeforeDesk\.pointerEvents/, 'El HUD debe recuperar sus eventos originales');
assert.match(deskIntegration,/pauseButton\.textContent='PAUSA · ESC'/, 'La pausa del escondite debe reiniciarse al comenzar');
const doorScript=await fs.readFile(path.join(root,'door-cinematics.js'),'utf8');
assert.doesNotMatch(doorScript,/const sparks=1-ease\(age\/\.24\)|ctx\.moveTo\(x\+w-18,y\+96\)|ctx\.moveTo\(x\+w-12,y\+126\)/,
  'Las roturas deben usar abolladuras y texturas, no líneas dibujadas a mano');
assert.match(site,/Early Access 3.22.9/,'La nueva version debe presentarse como Early Access');
assert.match(site,/EARLY ACCESS 3\.22\.8/,'Falta distintivo Early Access en la web');
assert.match(game,/<title>[^<]*Early Access 3\.22\.9<\/title>/,'La pestaña del juego mantiene marca Beta');
assert.match(site,/id="anuario-expandido"/,'Falta la seccion del nuevo Anuario en la web');
assert.match(game,/anuario-v321\.js\?v=early-access-3\.22\.9/,'Falta la revision del Anuario con imagenes reparadas');
assert.match(game,/anuario-v321\.css\?v=early-access-3\.22\.4/,'Falta el diseño nuevo del Anuario');
assert.match(site,/elmore-icon\.png\?v=321/,'La portada oficial no se utiliza como favicon en la web');
assert.match(game,/elmore-icon\.png\?v=321/,'La portada oficial no se utiliza como favicon en el juego');
const realIcon=await fs.readFile(path.join(root,'ddt-icono-oficial.webp'));
assert.ok(realIcon.length>40000,'Se ha restaurado el antiguo icono incorrecto de baja resolucion');
assert.equal(realIcon.subarray(0,4).toString('ascii'),'RIFF','El icono original debe ser WebP');
const iconPng=await fs.readFile(path.join(root,'elmore-icon.png'));
assert.ok(iconPng.length>100000,'El icono PNG no contiene la portada completa');
assert.equal(iconPng.subarray(1,4).toString('ascii'),'PNG','El icono no es un PNG valido');
const iconIco=await fs.readFile(path.join(root,'favicon.ico'));
assert.ok(iconIco.length>20000,'Falta el icono .ico real');
assert.equal(iconIco.readUInt16LE(2),1,'No es un ICO de Windows');

assert.match(site,/id="novedades-320"/,'No se ha publicado la galeria de fotos HD');
assert.match(site,/voces de Rosa/i,'La web debe conservar las voces de Rosa');
for(const name of ['anais-early-access.webp','nicole-early-access.webp','richard-early-access.webp','brown-early-access.webp','brown-espalda-early-access.webp']){
  const file=path.join(root,'visual-renewal','cast-early-access',name);
  const bytes=await fs.readFile(file);
  assert.ok(bytes.length>25000,'Falta imagen oficial: '+name);
  assert.equal(bytes.subarray(0,4).toString('ascii'),'RIFF','El retrato no es un WebP: '+name);
  assert.ok(site.includes('visual-renewal/cast-early-access/'+name),'La web no presenta el retrato renovado: '+name);
}
assert.match(site,/id="disenos-renovados"/,'Falta la nueva galería de personajes');
for (const name of [
  'Despues-del-Timbre-3.22.8-Linux-x86_64.AppImage',
  'Despues-del-Timbre-3.22.8-macOS-AppleSilicon.zip',
  'Despues-del-Timbre-3.22.8-macOS-Intel.zip',
  'Elmore-Early-Access-3.22.8-Juego-offline.zip',
  'Elmore-Early-Access-3.22.8-Web.zip'
]) assert.ok(site.includes('/releases/download/v3.22.8/'+name),'Enlace desactualizado o roto: '+name);
assert.equal((site.match(/class="dossier-portrait dossier-portrait--staged"/g)||[]).length,8,'Los ocho animatronicos deben compartir el fondo cinematografico');
const uniformPortraitCss=await fs.readFile(path.join(root,'cast-renewal.css'),'utf8');
assert.match(uniformPortraitCss,/#animatronicos \.dossier \.dossier-portrait--staged/,'Falta fondo uniforme para los ocho retratos');
assert.ok(site.includes('/releases/download/v3.22.8/Despues-del-Timbre-3.22.8-Windows-x64.exe'),'Falta el ejecutable actualizado de Windows');
assert.doesNotMatch(site,/\/releases\/download\/v(?!3\.22\.8\/)/,'La página debe enlazar a la última edición de cada plataforma');
const yearbookSource = await fs.readFile(path.join(root,'anuario-v321.js'),'utf8');
assert.match(yearbookSource,/setCameraImage\(img,entry.room\)/,'Falta correccion de imagenes del anuario');
for(const [id,portrait] of [[2,'brown-early-access.webp'],[5,'anais-early-access.webp'],[6,'nicole-early-access.webp'],[7,'richard-early-access.webp']]) {
  assert.ok(yearbookSource.includes(id+":'"+portrait+"'"),'Falta retrato oficial en anuario: '+portrait);
}
assert.match(yearbookSource,/setOfficialActorImage\(pic,actor\)/,'Falta integrar retratos renovados en las fichas desbloqueadas');
assert.match(yearbookSource,/book-actor-photo-321--portrait/,'Falta estilizar los retratos del nuevo elenco');
assert.match(await fs.readFile(path.join(root,'anuario-v321.css'),'utf8'),/\.book-actor-photo-321--portrait\{/,'Falta el estilo del retrato oficial');

for (const room of [0,1,2,3,6,7,8,9,10,11,12,13,14]) {
  const file=path.join(root,'visual-renewal','camera-hd-'+room+'.webp');
  const bytes=await fs.readFile(file);
  assert.ok(bytes.length>20000,'Fotograma HD incompleto: '+file);
}
assert.match(game,/underdesk-integration\.js\?v=5[.]1/,'No se carga el puente del escondite V5.1');
assert.match(game,/night-finale-0600\.js\?v=7/,'El reloj y los recuerdos de las 06:00 no están enlazados');
assert.match(game,/contrato-historia\.css\?v=1/,'Falta el contrato interactivo');
assert.match(game,/expediente-investigacion\.js\?v=1/,'No se carga el tablero de deducciones');
assert.match(game,/function showFirstWelcome\(/,'Falta la llamada inicial de Rosa');
assert.match(game,/const investigationCases = \[/,'No existen los siete casos del expediente');
assert.match(game,/const extraStoryClues = \[/,'No se han integrado las 18 pruebas adicionales');
assert.match(game,/voz-cinematografica\.js\?v=4/,'No se carga la compatibilidad con locuciones originales');
assert.ok(game.includes('rosa-rastreo.js?v=2'),'Falta el seguimiento de Rosa');
assert.match(game,/historia-cinematica-3-18\.css\?v=1/,'No se cargan las escenas ilustradas');
assert.match(game,/expediente-realista\.css\?v=2/,'Falta estilo de contrato y documentos realistas');
assert.match(game,/expediente-realista\.js\?v=2/,'Falta el motor interactivo de documentos');
for(const name of ["julian.webp","rosa.webp","foto-1998.webp","pasillo-cctv.webp","credencial-llaves.webp","aula-vacia.webp"]) {
  const file=await fs.readFile(path.join(root,'evidencias','fotoreal',name));
  assert.ok(file.byteLength>150,'Fotografia incompleta: '+name);
  assert.equal(file.subarray(0,4).toString('ascii'),'RIFF','Cabecera WEBP incorrecta: '+name);
  assert.equal(file.subarray(8,12).toString('ascii'),'WEBP','Formato WEBP incorrecto: '+name);
  if(name!=='pasillo-cctv.webp')assert.ok(file.byteLength>60000,'La fotografía HD sigue utilizando un recurso de baja calidad: '+name);
}

assert.match(game,/const filmCluePictures=/,'Falta la imagen de cada escena narrativa');
assert.match(game,/pendingFinalMemory\(\)!==night-1/,'La historia no exige restaurar el recuerdo');
const television=await fs.readFile(path.join(root,'recuerdos-7.html'),'utf8');
for(const script of getScript(television))new vm.Script(script,{filename:'recuerdos-7:inline'});
assert.match(television,/tv-theatre-integration/,'No aparece la TV antigua en la conserjería');
assert.match(television,/approved-photo-mode/,'Falta la imagen aprobada de la conserjería');
assert.match(television,/CRTApprovedPreview/,'Falta el HUD CRT aprobado y sus controles');
assert.match(television,/terror-psicologico-0600\.js\?v=1/,'No se carga la musica ambiental de los siete minijuegos');
assert.match(television,/id="tv-mode-toggle"/,'Falta el botón físico de ampliar del televisor');
assert.match(television,/id="crt-preview-controls"/,'Faltan los mandos del televisor');
assert.match(television,/if\(previewParams\.get\('embed'\)==='1'\)/,'El prototipo no respeta la selección de noche de la campaña');
assert.match(television,/<link rel="icon"[^>]+data:image\/png;base64,/,'Falta el icono oficial dentro del HTML autónomo');
assert.doesNotMatch(television,/iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAYAAABS3GwH/,'El viejo icono del CRT verde sigue incrustado');
assert.match(television,/DDT_NIGHT_MEMORY_COMPLETE/,'El recuerdo no comunica su restauración a la campaña');
assert.match(television,/function gong\(/,'Falta la campana sintetizada de respaldo');
assert.match(television,/2300\+i\*3000/,'Los seis golpes visuales no están sincronizados a 3 segundos');
const bellBase64=television.match(/DDTClockOriginalRecording='data:audio\/mp4;base64,([A-Za-z0-9+/=]+)'/)?.[1];
assert.ok(bellBase64,'Falta la grabación completa de seis campanadas');
const bellBytes=Buffer.from(bellBase64,'base64');
assert.ok(bellBytes.length>400000&&bellBytes.length<500000,'La grabación completa está incompleta o alterada');
assert.equal(bellBytes.toString('ascii',4,8),'ftyp','El archivo debe ser un audio M4A válido');
const original=await fs.readFile(path.join(root,'finales-0600.html'),'utf8');
for(const script of getScript(original))new vm.Script(script,{filename:'finales-0600:inline'});
assert.match(original,/DDT_FINALE_0600_CONTINUE/,'El prototipo aprobado no retorna a la campaña');
assert.match(original,/data:image\/webp;base64/,'Falta la imagen de fondo original del prototipo');
assert.match(original,/function gong\(/,'Faltan las seis campanadas sintetizadas del prototipo');
const mini=await fs.readFile(path.join(root,'night-minigames.html'),'utf8');
for(const script of getScript(mini))new vm.Script(script,{filename:'night-minigames:inline'});
for(const name of ['maze','stealth','clock','radio','memory','documentPuzzle','route']) assert.match(mini,new RegExp('function '+name+'\\('),'Falta minijuego '+name);
for(const name of [
  'underdesk/scene.html','underdesk/core-v4.js',
  'underdesk/assets/conserjeria_original.webp','underdesk/assets/bajo_mesa_fondo.webp',
  'underdesk/assets/mesa_primer_plano.webp','underdesk/assets/brown_animatronico.png',
  'underdesk/assets/brown_espalda_photoreal_v4.png','underdesk/assets/brown_cabeza.png',
  'underdesk/assets/llaves.png','underdesk/assets/silla_original.png'
]) assert.ok(existsSync(path.join(root,name)),name+' falta del escondite V4');
const underdeskHtml=await fs.readFile(path.join(root,'underdesk/scene.html'),'utf8');
for(const pathName of ['underdesk/brown-v5-rig.js','underdesk/assets/brown_v5_frente.webp','underdesk/assets/brown_v5_espalda.webp','underdesk/assets/brown_v5_cabeza.webp']){
  assert.ok(existsSync(path.join(root,pathName)),'Falta archivo Brown V5.1: '+pathName);
}
const underdeskCore=await fs.readFile(path.join(root,'underdesk/core-v4.js'),'utf8');
assert.match(underdeskCore,/DDTBrownRigV5/,'El motor no integra el nuevo rig articulado de Brown');

assert.match(underdeskHtml,/core-v4\.js\?v=5[.]1/,'El escondite V5.1 no carga su motor');
assert.match(underdeskHtml,/brown-v5-rig\.js\?v=5[.]1/,'La escena no incorpora el rig de Brown V5.1');
for(const [name,file] of Object.entries(manifest)){
 assert.ok(existsSync(path.join(root,'visual-renewal',file)),name+' falta del manifiesto');
}
const ids=new Set([...game.matchAll(/\bid=["']([^"']+)["']/g)].map(m=>m[1]));
const refs=[...new Set(getScript(game).flatMap(s=>[...s.matchAll(/\bbyId\(\s*['"]([^'"]+)['"]\s*\)/g)].map(m=>m[1])))];
const missing=refs.filter(id=>!ids.has(id)&&!['doorProp'].includes(id));
assert.deepEqual(missing,[],'IDs de interfaz inexistentes');
const mimetypes={'.html':'text/html;charset=utf-8','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.wav':'audio/wav','.ttf':'font/ttf','.txt':'text/plain'};
const absent=new Set();
const server=createServer(async (req,res)=>{
 let pathname;
 try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400).end();return;}
 const file=path.resolve(root,'.'+pathname);
 if(file!==root && !file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 try{
  const stat=await fs.stat(file);
  if(!stat.isFile()){res.writeHead(404).end();return;}
  res.setHeader('content-type',mimetypes[path.extname(file)]||'application/octet-stream');
  res.setHeader('cache-control','no-store');
  createReadStream(file).pipe(res);
 }catch{absent.add(pathname);res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
const chrome=[process.env.ELMORE_CHROME,'/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/opt/google/chrome/chrome'].find(candidate=>candidate && existsSync(candidate));
assert.ok(chrome,'Chromium/Chrome no esta instalado en el runner');
const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const errors=[];
const page=await browser.newPage({viewport:{width:1366,height:768},acceptDownloads:true});
page.on('pageerror',error=>errors.push(error.stack||error.message));
async function loaded(url) {
 await page.goto(base+url,{waitUntil:'domcontentloaded',timeout:45000});
 await page.waitForTimeout(850);
}
const tasks=[];
async function run(title,fn){
 try{await fn();tasks.push([title,'PASS']);console.log('PASS',title);}
 catch(err){tasks.push([title,'FAIL']);console.error('FAIL',title,err.stack||String(err));throw err;}
}
try{
 await run('Portada y scripts externos',async()=>{
  await loaded('/index.html');
  assert.equal(await page.locator('#download-offline').count(),1);
  assert.equal(await page.locator('#download-web').count(),1);
  const release='https://github.com/llamafbr/elmore-despues-del-timbre/releases/download/v3.22.8/';
  assert.equal(await page.locator('#download-offline-file').getAttribute('href'),release+'Elmore-Early-Access-3.22.8-Juego-offline.zip');
  assert.equal(await page.locator('#download-web-file').getAttribute('href'),release+'Elmore-Early-Access-3.22.8-Web.zip');
  const releaseDownloads = release+'*';
  await page.route(releaseDownloads, route => route.fulfill({
    status: 200,
    headers: {'Content-Disposition': 'attachment; filename="elmore-test.zip"'},
    body: 'test',
  }));
  try {
   for (const id of ['download-offline','download-web']) {
    const href=await page.locator('#'+id+'-file').getAttribute('href');
    const [download]=await Promise.all([
     page.waitForEvent('download'),
     page.locator('#'+id).click(),
    ]);
    assert.equal(download.url(),href,'El botón y el enlace directo deben descargar el mismo ZIP');
   }
  } finally {await page.unroute(releaseDownloads);}
  const noScript=await browser.newPage({javaScriptEnabled:false});
  try {
   await noScript.goto(base+'/index.html',{waitUntil:'domcontentloaded'});
   assert.ok(await noScript.locator('#download-offline-file').isVisible());
   assert.ok(await noScript.locator('#download-web-file').isVisible());
   assert.ok(await noScript.locator('#download-offline').isHidden());
  } finally {await noScript.close();}

 });
 await run('Diseño legible de novedades: escritorio y móvil',async()=>{
   for (const viewport of [{width:1366,height:768},{width:375,height:812}]) {
     await page.setViewportSize(viewport);
     await loaded('/index.html');
     const layouts=await page.locator('#version .update-list li').evaluateAll(items=>items.map(li=>{
       const marker=li.querySelector(':scope > span');
       const content=li.querySelector(':scope > div');
       const paragraph=content?.querySelector('p');
       const liBox=li.getBoundingClientRect();
       const textBox=paragraph?.getBoundingClientRect();
       const contentBox=content?.getBoundingClientRect();
       return {number:marker?.textContent?.trim(),tag:content?.tagName,
         textWidth:Math.round(textBox?.width??0),
         contentWidth:Math.round(contentBox?.width??0),
         liWidth:Math.round(liBox.width),
         contentLeft:Math.round(contentBox?.left??0),
         liLeft:Math.round(liBox.left)};
     }));
     assert.equal(layouts.length,8,'Deben mostrarse ocho novedades, incluida la correccion 3.22.4');
     const minWidth=viewport.width>700?300:155;
     for (const item of layouts) {
       assert.ok(/^(NEW|00|0[1-5])$/.test(item.number??''),'Falta numeración de novedades: '+JSON.stringify(item));
       assert.ok(item.textWidth>=minWidth,'Texto de novedades comprimido a una columna: '+JSON.stringify({viewport,item}));
       assert.ok(item.contentLeft>item.liLeft+30,'El texto ocupa la columna destinada al número: '+JSON.stringify({viewport,item}));
     }
   }
   await page.setViewportSize({width:1366,height:768});
 });
 await run('Anuario ampliado: 24 páginas, 13 cámaras, 8 rutas y secretos protegidos',async()=>{
   const scholar=await browser.newPage({viewport:{width:1280,height:850}});
   const yearbookErrors=[];scholar.on('pageerror',err=>yearbookErrors.push(err.message));
   try{
     await scholar.goto(base+'/jugar.html',{waitUntil:'domcontentloaded'});
     await scholar.waitForFunction(()=>window.DDTYearbook321 && typeof window.DDTYearbook321.refresh==='function');
     await scholar.evaluate(()=>document.getElementById('guide').click());
     await scholar.locator('#book-open').click();
     const found=await scholar.evaluate(()=>({
       spreads:document.querySelectorAll('#book-pages>.book-spread').length,
       cameras:document.querySelectorAll('.book-cam-tile-321').length,
       unlocked:[...document.querySelectorAll('.book-cam-tile-321')].filter(x=>!x.disabled).length,
       profiles:document.querySelectorAll('[data-book-actor-321]').length,
       sealed:document.querySelectorAll('.book-sealed-321').length,
       mapNodes:document.querySelectorAll('.book-map-node-321').length,
       timeline:document.querySelectorAll('.book-shift-321').length,
       confidential:document.querySelector('[data-book-actor-321="7"] .book-sealed-321')!==null,
       bookOpen:document.getElementById('yearbook').open
     }));
     assert.equal(found.spreads,12,'El libro debe sumar 24 páginas');
     assert.equal(found.cameras,13,'Falta algún canal');
     assert.equal(found.unlocked,4,'Las cámaras futuras aparecen antes de tiempo');
     assert.equal(found.profiles,8,'Falta una ficha de animatrónico');
     assert.ok(found.sealed>=3 && found.confidential,'La campaña revela enemigos futuros prematuramente');
     assert.equal(found.mapNodes,15,'Faltan zonas del plano de Elmore');
     assert.equal(found.timeline,7,'Falta una noche en la cronología');
     assert.equal(found.bookOpen,true);
     await scholar.locator('[data-book-jump321="3"]').click();
     assert.match(await scholar.locator('#book-pages-label').textContent(),/7.*8 de 24/);
     assert.equal(await scholar.locator('#book-map-321 svg').count(),1);
     await scholar.locator('[data-book-jump321="4"]').click();
     await scholar.locator('#book-cameras-main-321 img').first().waitFor({state:'visible'});
     await scholar.waitForFunction(() => {
       const photos=[...document.querySelectorAll('#book-cameras-main-321 img')];
       return photos.length===4 && photos.every(img=>img.complete && img.naturalWidth>0);
     },null,{timeout:15000});
     await scholar.locator('#book-close').click();
     assert.deepEqual(yearbookErrors,[],'Errores de JS en el nuevo anuario: '+yearbookErrors.join('; '));
   }finally{await scholar.close();}
 });
 await run('Novedades web y carpeta interactiva de siete objetos',async()=>{
   await loaded('/index.html');
   assert.equal(await page.locator('a[href="#expedientes"]').count()>=1,true,'Sin acceso al nuevo sector');
   assert.equal(await page.locator('section#expedientes').count(),1);
   assert.equal(await page.locator('[data-case-object]').count(),7);
   assert.equal(await page.locator('#case-file').evaluate(el=>el.classList.contains('is-open')),false);
   await page.locator('#case-open').click();
   assert.equal(await page.locator('#case-file').evaluate(el=>el.classList.contains('is-open')),true);
   assert.equal(await page.locator('#case-open').getAttribute('aria-expanded'),'true');
   await page.locator('[data-case-object="photo"]').click();
   assert.equal(await page.locator('#case-object-title').textContent(),'Fotografía');
   assert.match(await page.locator('#case-note').innerText(),/campana/);
   assert.equal(await page.locator('[data-case-object="photo"]').getAttribute('aria-pressed'),'true');
   await page.locator('[data-case-object="mug"]').click();
   assert.equal(await page.locator('#case-object-title').textContent(),'Taza');
   assert.match(await page.locator('#case-description').innerText(),/taza esmaltada/);
   await page.locator('#case-close').click();
   assert.equal(await page.locator('#case-file').evaluate(el=>el.classList.contains('is-open')),false);
   assert.equal(await page.locator('#case-open').getAttribute('aria-expanded'),'false');
   for(const selector of ['#download-offline','#download-web','a[href="jugar.html?v=anais-nicole-3.22.9"]'])
     assert.ok(await page.locator(selector).count()>0,selector+' ausente');
   const siteVersion=await page.locator('#version').innerText();
   assert.match(siteVersion,/Ocho formas de sobrevivir/i);
   const downloadText=await page.locator('#descargas').innerText();
   assert.match(downloadText,/3.22.8/);
   assert.match(downloadText,/expedientes/i);
  });
 await run('Expedientes de la web accesibles en movil',async()=>{
   const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
   mobile.on('pageerror',e=>errors.push('site-mobile: '+e.message));
   try{
     await mobile.goto(base+'/index.html',{waitUntil:'domcontentloaded'});
     await mobile.locator('#case-open').click();
     await mobile.locator('[data-case-object="keys"]').click();
     assert.equal(await mobile.locator('#case-object-title').textContent(),'Llaves');
     const dimensions=await mobile.evaluate(()=>{
       const root=document.querySelector('#expedientes').getBoundingClientRect();
       const file=document.querySelector('#case-file').getBoundingClientRect();
       return {viewport:innerWidth,sectionLeft:root.left,sectionRight:root.right,fileWidth:file.width};
     });
     assert.ok(dimensions.sectionLeft>=-1 && dimensions.sectionRight<=dimensions.viewport+1,'La seccion del dossier se sale del movil: '+JSON.stringify(dimensions));
     assert.ok(dimensions.fileWidth>240,'El expediente movil se ha encogido demasiado');
     await mobile.locator('#case-close').click();
   }finally{await mobile.close();}
  });
 await run('Vista previa: CRT y luces',async()=>{
  await loaded('/conserjeria.html');
  assert.equal(await page.locator('.desk-crt-live').count(),1);
  await page.waitForFunction(()=>{const i=new Image();i.src='visual-renewal/camera-hd-0.webp';return true;});
  let display=await page.locator('.desk-crt-live').evaluate(el=>getComputedStyle(el).display);
  assert.notEqual(display,'none');
  await page.locator('button[data-light="hall"]').click();
  assert.notEqual(await page.locator('.desk-crt-live').evaluate(el=>getComputedStyle(el).display),'none');
  await page.locator('button[data-light="dark"]').click();
  assert.equal(await page.locator('.desk-crt-live').evaluate(el=>getComputedStyle(el).display),'none');
  await page.locator('button[data-light="on"]').click();
  await page.locator('#door-toggle').click();
  await page.waitForTimeout(900);
  assert.match(await page.locator('#door-toggle').textContent(),/cerrada/);
 });
 await run('Intro, menu y ajustes mediante clicks reales',async()=>{
  await loaded('/jugar.html');
  await page.waitForFunction(()=>{try{return eval('artReady===true')}catch{return false}},{timeout:45000});
  await page.locator('#intro-skip').click({timeout:15000});
  const state=await page.evaluate(()=>({mode:frontMode,intro:premiumIntroActive}));
  assert.equal(state.mode,'menu');assert.equal(state.intro,false);
  await page.locator('#menu-settings').click();
  assert.equal(await page.locator('#lore-dialog').count()>0||await page.evaluate(()=>loreDialog.open),true);
  await page.evaluate(()=>loreDialog.close());
  await page.locator('#menu-credits').click();
  assert.equal(await page.evaluate(()=>loreDialog.open),true);
  await page.evaluate(()=>loreDialog.close());
  await page.locator('#menu-new').click();
  assert.equal(await page.evaluate(()=>loreDialog.open),true);
  await page.evaluate(()=>loreDialog.close());
 });

 await run('Nueva historia: firma de contrato, audio de Rosa y tablero de pruebas',async()=>{
   const context=await browser.newContext({viewport:{width:1280,height:800}});
   const novel=await context.newPage();
   const problems=[];
   novel.on('pageerror',err=>problems.push(err.stack||err.message));
   try{
     await novel.goto(base+'/jugar.html',{waitUntil:'domcontentloaded',timeout:45000});
     await novel.waitForFunction(()=>{try{return eval('artReady===true')}catch{return false}},{timeout:45000});
     await novel.evaluate(()=>{showFront('turn');selectedNight=1;beginChapter();});
     assert.equal(await novel.locator('#lore-dialog').getAttribute('data-screen'),'contract','No abre el contrato');
     await novel.locator('.contract-signature input').fill('Vigilante de pruebas');
     await novel.locator('.contract-accept input[type=checkbox]').check();
     await novel.getByRole('button',{name:'Firmar y comenzar'}).click();
     await novel.waitForFunction(()=>document.querySelector('#lore-dialog')?.dataset.screen==='welcome',null,{timeout:15000});
     const signed=await novel.evaluate(()=>({name:story.contract?.name,
       welcomeArchived:story.found.includes('welcome_audio')}));
     assert.deepEqual(signed,{name:'Vigilante de pruebas',welcomeArchived:true});
     assert.match(await novel.locator('.welcome-transcript').innerText(),/siete turnos/i);
     await novel.getByRole('button',{name:'Entrar en conserjería'}).click();
     assert.equal(await novel.locator('#lore-dialog').getAttribute('data-screen'),'film','Falta la introduccion cinematografica');
     await novel.getByRole('button',{name:'Saltar y empezar'}).click();
     const phase=await novel.evaluate(()=>({phase:game.phase,visited:story.visits.includes(1),
       signed:!!story.contract?.signed,welcomed:story.contract?.welcomed}));
     assert.deepEqual(phase,{phase:'playing',visited:true,signed:true,welcomed:true});
     assert.equal(await novel.evaluate(()=>window.DDTArchive.open('mug')),true);
     await novel.locator('#ddt-archive-root #connection-action').click();
     const ready=await novel.evaluate(()=>window.DDTInvestigation.inspect().cases[0]);
     assert.equal(ready.ready,true,'La primera deduccion no combina el contrato con la llamada');
     assert.equal(await novel.evaluate(()=>window.DDTInvestigation.open()),true);
     const confirm=novel.locator('#ddt-archive-root .case-file').first().getByRole('button',{name:'Confirmar deducción'});
     await confirm.click();
     assert.equal(await novel.evaluate(()=>story.found.includes('case_contratacion')),true,'No se registro la deduccion');
     const all=await novel.evaluate(()=>window.DDTInvestigation.inspect().cases);
     assert.equal(all.length,7);
     assert.equal(all[0].solved,true);
     assert.equal(all[6].available,false,'El expediente revela el desenlace antes de la noche 7');
     await novel.evaluate(()=>window.DDTArchive.close());
     await novel.reload({waitUntil:'domcontentloaded'});
     await novel.waitForFunction(()=>{try{return eval('artReady===true')}catch{return false}},{timeout:45000});
     const restored=await novel.evaluate(()=>({
       contract:story.contract?.signed,welcomed:story.contract?.welcomed,
       solved:story.found.includes('case_contratacion'),
       caseSaved:JSON.parse(localStorage.getItem(slotKey('rubens-team-games.elmore.evidence.v1'))||'{}').deductions?.includes('contratacion')
     }));
     assert.deepEqual(restored,{contract:true,welcomed:true,solved:true,caseSaved:true},'El contrato o el expediente no sobreviven a la recarga');
     assert.deepEqual(problems,[],'Errores de JS en la nueva historia');
   }finally{await context.close()}
 });


 await run('Archivo ilustrado: 18 anexos, 28 escenas y voces por personaje',async()=>{
   const scenePage=await browser.newPage({viewport:{width:1280,height:800}});
   const bugs=[];
   scenePage.on('pageerror',err=>bugs.push(err.message));
   try{
     await scenePage.goto(base+'/jugar.html',{waitUntil:'domcontentloaded',timeout:45000});
     await scenePage.waitForFunction(()=>{try{return eval('artReady===true')}catch{return false}},{timeout:45000});
     const state=await scenePage.evaluate(()=>({
       clues:extraStoryClues.length,
       uniqueKeys:new Set(extraStoryClues.map(x=>x.key)).size,
       nights:[...new Set(extraStoryClues.map(x=>x.night))].sort(),
       dossierLinks:extraStoryClues.every(x=>dossiers[x.key]?.media===x.media),
       cameraTraces:extraStoryClues.every(x=>eventsByNight[x.night].some(t=>t.key===x.key)),
       sceneImages:Object.values(filmCluePictures).reduce((sum,images)=>sum+images.length,0),
       voices:typeof window.DDTVoiceStudio?.play==='function' && typeof window.DDTVoiceStudio?.isPlaying==='function'
     }));
     assert.equal(state.clues,18);
     assert.equal(state.uniqueKeys,18);
     assert.deepEqual(state.nights,[1,2,3,4,5,6,7]);
     assert.equal(state.dossierLinks,true);
     assert.equal(state.cameraTraces,true);
     assert.equal(state.sceneImages,28);
     assert.equal(state.voices,true);
     await scenePage.evaluate(()=>playFilm('Noche 03 · No eran ellos',nights[3].scene,()=>{},{
       scene:{kind:'intro',night:3},skip:'Volver al menú'
     }));
     const photo=scenePage.locator('.lore-film-evidence img');
     assert.equal(await photo.count(),1,'Falta fotografía en la escena');
     await photo.evaluate(async img=>{await img.decode()});
     assert.match(await photo.getAttribute('src'),/evidencias\/fotoreal\/pasillo-cctv\.webp/);
     // No filtrar anexos futuros a una partida nueva.
     const leaks=await scenePage.evaluate(()=>story.found.some(k=>k==='julian_camara00'||k==='salida_margen'));
     assert.equal(leaks,false);
     assert.deepEqual(bugs,[]);
   }finally{await scenePage.close();}
 });


 await run('Expediente documental: fotografias ficticias, lupa, reverso y alto contraste',async()=>{
   const picturePage=await browser.newPage({viewport:{width:1366,height:840}});
   const problems=[];
   picturePage.on('pageerror',err=>problems.push(err.message));
   try{
     await picturePage.goto(base+'/jugar.html',{waitUntil:'domcontentloaded',timeout:45000});
     await picturePage.waitForFunction(()=>{try{return eval('artReady===true')}catch{return false}},{timeout:45000});
     const summary=await picturePage.evaluate(()=>window.DDTDocumentary?.summary());
     assert.deepEqual(summary,{photos:6,evidence:27,records:29});
     const preview=await picturePage.evaluate(()=>{
       const element=window.DDTDocumentary.build({
         title:'Credencial de Julián Salcedo',type:'Documento',
         media:'evidencias/03-credencial.svg',
         body:'Sin firma de salida. Última comunicación: 16/10/1998.'
       },'guard_badge',{eager:true});
       document.body.append(element);return{
         title:element.querySelector('.ddt-doc-body strong')?.textContent,
         paper:element.querySelector('.ddt-doc-paper')?.textContent.includes('16 / 10 / 1998'),
         photo:element.querySelector('.ddt-doc-photograph img')?.getAttribute('src'),
         buttons:[...element.querySelectorAll('button')].map(b=>b.textContent)
       };
     });
     assert.equal(preview.paper,true);
     assert.match(preview.photo,/evidencias\/fotoreal\/credencial-llaves\.webp/);
     assert.ok(preview.buttons.includes('Ver reverso'));
     await picturePage.locator('.ddt-documentary .ddt-doc-photograph img').evaluate(async img=>img.decode());
     await picturePage.getByRole('button',{name:'Ampliar documento'}).click();
     assert.match(await picturePage.locator('.ddt-doc-status').textContent(),/120 %/);
     await picturePage.getByRole('button',{name:'Ver reverso'}).click();
     assert.equal(await picturePage.locator('.ddt-doc-reverse').isVisible(),true);
     assert.match(await picturePage.locator('.ddt-doc-reverse').innerText(),/Observaciones del investigador/);
     await picturePage.getByRole('button',{name:'Alto contraste'}).click();
     assert.equal(await picturePage.locator('.ddt-documentary').evaluate(n=>n.classList.contains('ddt-doc-contrast')),true);
     await picturePage.getByRole('button',{name:'Restablecer'}).click();
     assert.equal(await picturePage.locator('.ddt-doc-reverse').isVisible(),false);
     assert.deepEqual(problems,[]);
   }finally{await picturePage.close();}
 });

 await run('Audio activable y desactivable con gesto',async()=>{
  const initiallyWanted=await page.evaluate(()=>soundWanted);
  for(const shouldEnable of [!initiallyWanted,initiallyWanted,true,false]){
    if(shouldEnable!==await page.evaluate(()=>soundWanted))await page.locator('#sonido').click();
    try{await page.waitForFunction(expected=>{
      try{return eval('audible')===expected && eval('soundWanted')===expected;}catch{return false;}
    },shouldEnable,{timeout:16000});}
    catch(error){
      const status=await page.evaluate(()=>({context:audio?.state||'absent',graph:!!soundGraph,pending:!!recordedEffectsLoading,enabled:mixPrefs.enabled,wanted:soundWanted,audible}));
      throw new Error('Audio no alcanzo '+shouldEnable+': '+JSON.stringify(status)+' / '+error.message);
    }
  }
 });
 await run('Inicio del turno y pantalla CCTV',async()=>{
  await loaded('/jugar.html');
  await page.waitForFunction(()=>{try{return eval('artReady === true')}catch{return false}},{timeout:45000});
  const result=await page.evaluate(()=>{
    showFront('turn');selectedNight=1;startShift();
    return {phase:game.phase,room:game.room,cast:game.cast.length,monitor:!!document.getElementById('desk-crt-live'),style:getComputedStyle(document.getElementById('desk-crt-live')).display};
  });
  assert.equal(result.phase,'playing');assert.equal(result.room,4);assert.equal(result.cast,5);assert.equal(result.monitor,true);assert.notEqual(result.style,'none');
 });

 await run('Brown V5.1: frente y espalda nuevos, animacion articulada, pausa y cuatro variantes',async()=>{
   await loaded('/jugar.html');
   await page.waitForFunction(()=>{try{return eval('artReady===true')}catch{return false;}},null,{timeout:45000});
   await page.waitForFunction(()=>window.DDTUnderDesk?.ready(),null,{timeout:45000});
   assert.equal(await page.evaluate(()=>eval('art.brownV5?.naturalWidth>0')),true,'Brown nuevo no se ha cargado en vigilancia');
   assert.equal(await page.locator('#ddt-desk iframe').count(),1,'Falta escena bajo la mesa');
   for(const [roll,expected] of [
     [.02,'inspeccion'],[.60,'silencio'],[.83,'mirada'],[.99,'secreto']
   ]){
     const initial=await page.evaluate(roll=>{
       showFront('turn');selectedNight=7;startShift();
       game.cast.forEach(actor=>{actor.arrival=0;actor.nextMove=game.duration+18;});
       const brown=game.cast[2];brown.room=0;
       beginEncounter(brown);refresh();
       const button=byId('brown-cover');
       const enabled=!button.disabled&&!button.hidden;
       const original=Math.random;
       try{Math.random=()=>roll;button.click();}finally{Math.random=original;}
       return {enabled,phase:game.phase,covered:brown.covered,room:game.room,
         mode:window.DDTUnderDesk.variant()};
     },roll);
     assert.equal(initial.enabled,true,'Brown no permite el escondite');
     assert.equal(initial.covered,true,'La defensa de Brown no ha empezado');
     assert.equal(initial.mode,expected,'Variante incorrecta '+JSON.stringify(initial));
     await page.waitForFunction(()=>window.DDTUnderDesk?.inspect()?.started,null,{timeout:15000});
     const before=await page.evaluate(()=>game.elapsed);
     await page.waitForTimeout(500);
     const state=await page.evaluate(()=>{
       const frame=byId('ddt-desk').querySelector('iframe');
       return {elapsed:game.elapsed,playing:frame.contentWindow.DDTDeskEmbedded?.state()?.playing,
         ready:frame.contentWindow.DDTDeskEmbedded?.state()?.ready,
         rigV51:typeof frame.contentWindow.DDTBrownRigV5?.render==='function',
         visible:!byId('ddt-desk').hidden,gamePhase:game.phase};
     });
     assert.equal(state.ready,true,'Faltan recursos para Brown V5.1');
     assert.equal(state.rigV51,true,'La animacion de Brown utiliza un rig anterior');
     assert.equal(state.visible,true,'El escondite no ocupa la escena');
     assert.equal(state.playing,true,'La animación de Brown no se reproduce');
     assert.ok(Math.abs(state.elapsed-before)<.01,'El reloj/IA avanza durante la cinemática');
     if(expected==='inspeccion'){
       await page.evaluate(()=>byId('ddt-desk').querySelector('button').click());
       const paused=await page.evaluate(()=>({
         phase:game.phase,playing:byId('ddt-desk').querySelector('iframe').contentWindow.DDTDeskEmbedded.state().playing
       }));
       assert.equal(paused.phase,'paused');
       assert.equal(paused.playing,false,'La escena sigue avanzando en pausa');
       await page.evaluate(()=>byId('ddt-desk').querySelector('button').click());
       assert.equal(await page.evaluate(()=>game.phase),'playing');
     }
     await page.evaluate(()=>window.DDTUnderDesk.finish());
     const done=await page.evaluate(()=>({
       state:game.cast[2].state,covered:game.cast[2].covered,visible:!byId('ddt-desk').hidden,
       gamePhase:game.phase,mode:window.DDTUnderDesk.variant()
     }));
     assert.equal(done.state,'recover','Brown no se ha retirado');
     assert.equal(done.covered,false,'El escondite ha dejado al jugador atrapado');
     assert.equal(done.visible,false,'La cinemática queda superpuesta tras terminar');
     assert.equal(done.gamePhase,'playing','No vuelve el control al jugador');
   }
 });
 await run('Expediente cinematografico integrado en una partida real',async()=>{
   const result=await page.evaluate(()=>{
     showFront('turn');selectedNight=3;startShift();
     const before=game.elapsed;
     const list=['lamp','phone','folder','photo','watch','keys','mug'];
     const api=window.DDTArchive;
     if(!api)throw new Error('No esta instalado el expediente');
     if(!api.open('lamp'))throw new Error('No se pudo abrir la lampara');
     const dom=api.shadow;
     const phaseDuring=game.phase;
     const cover=dom.querySelector('.archive-cover');
     const dialog=dom.querySelector('#overlay');
     const buttonNames=[...dom.querySelectorAll('.archive-nav button')].map(b=>b.textContent.trim());
     dom.querySelector('#connection-action').click();
     const linked=dom.querySelector('#connection-action').disabled;
     dom.querySelector('#personal-note').value='Mi hipótesis de prueba';
     dom.querySelector('#personal-note').dispatchEvent(new Event('input',{bubbles:true}));
     for(const id of list)api.open(id);
     const stored=JSON.parse(localStorage.getItem(slotKey('rubens-team-games.elmore.evidence.v1')));
     api.close();
     return {before,phaseDuring,phaseAfter:game.phase,visible:!dialog.hidden,cover:!!cover,navigation:buttonNames.length,allSeen:stored.seen.length,linked,note:stored.notes.lamp,storedLink:stored.links.length,apiOpen:api.isOpen()};
   });
   assert.equal(result.phaseDuring,'paused','El expediente debe pausar realmente a los animatronicos');
   assert.equal(result.phaseAfter,'playing','El turno debe reanudarse al cerrar');
   assert.equal(result.apiOpen,false);
   assert.equal(result.cover,true);
   assert.equal(result.navigation,7);
   assert.equal(result.allSeen,7);
   assert.equal(result.linked,true);
   assert.equal(result.note,'Mi hipótesis de prueba');
   assert.equal(result.storedLink,1);
 });
 await run('Cambios de camara y retorno a conserjeria',async()=>{
  const r=await page.evaluate(()=>{
   switchRoom(0);const a=game.room;
   switchRoom(4);return {a,b:game.room};
  });
  assert.deepEqual(r,{a:0,b:4});
 });
 await run('Barreras, consumo y reapertura',async()=>{
  const r=await page.evaluate(()=>{
   toggleBarrier(false);const closed=game.doorClosed;
   advanceSecurity(1);const power=game.power;
   game.power=.1;advanceSecurity(2);
   return {closed,power,after:game.power,opened:!game.doorClosed};
  });
  assert.equal(r.closed,true);assert.ok(r.power<100);assert.equal(r.after,0);assert.equal(r.opened,true);
 });
 await run('Checkpoint de partida y carga',async()=>{
  await page.evaluate(()=>{showFront('turn');selectedNight=1;startShift();advance(3);writeCheckpoint(true);});
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('rubens-team-games.elmore.turn.v1')));
  assert.equal(saved.version,1);assert.ok(saved.game.elapsed>0);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>{try{return eval('artReady===true')}catch{return false}},{timeout:45000});
  const r=await page.evaluate(()=>{
    showFront('menu');prepareTurn(1,true);
    return {phase:game.phase,elapsed:game.elapsed,room:game.room};
  });
  assert.equal(r.phase,'playing');assert.ok(r.elapsed>=saved.game.elapsed);
 });
 await run('Guardados corruptos se rechazan',async()=>{
  const r=await page.evaluate(()=>{
   const key='rubens-team-games.elmore.turn.v1';
   const old=localStorage.getItem(key);
   const payload=JSON.parse(old);payload.game.cast[0].pace=null;
   localStorage.setItem(key,JSON.stringify(payload));
   const rejected=readCheckpoint()===null;
   localStorage.setItem(key,old);
   return rejected;
  });
  assert.equal(r,true,'Guardado corrupto aceptado y capaz de alterar la IA');
 });
 await run('Animaciones guardadas con tiempos invalidos se rechazan',async()=>{
   const r=await page.evaluate(()=>{
    const key='rubens-team-games.elmore.turn.v1';
    const old=localStorage.getItem(key);
    if(!old)throw new Error('No existe checkpoint para ensayar corrupcion');
    const invalid=JSON.parse(old);
    invalid.game.cast[0].motion={from:1,to:0,start:3,duration:0,kind:'walk'};
    localStorage.setItem(key,JSON.stringify(invalid));
    const rejects=readCheckpoint()===null;
    localStorage.setItem(key,old);
    return rejects;
   });
   assert.equal(r,true,'Movimiento inconsistente recuperado con duracion 0');
 });
 await run('Estadisticas corruptas se recuperan',async()=>{
  const r=await page.evaluate(()=>{
   const key='rubens-team-games.elmore.stats.v1';
   const old=localStorage.getItem(key);
   localStorage.setItem(key,JSON.stringify({turns:2,runs:null,losses:42,seconds:"broken"}));
   const stats=readStats();
   if(old===null)localStorage.removeItem(key);else localStorage.setItem(key,old);
   return {runs:typeof stats.runs,losses:typeof stats.losses,seconds:Number.isFinite(stats.seconds)};
  });
  assert.deepEqual(r,{runs:'object',losses:'object',seconds:true});
 });
 await run('Simulacion de las siete noches',async()=>{
  const results=await page.evaluate(()=>{
    const reports=[];
    for(let night=1;night<=7;night++){
      showFront('turn');selectedNight=night;startShift();
      let steps=0;
      while(game.phase==='playing'&&steps++<1000)advance(.25);
      reports.push({night,phase:game.phase,steps,elapsed:game.elapsed,casts:game.cast.length});
    }
    return reports;
  });
  console.log('Night simulations:',JSON.stringify(results));
  assert.equal(results.length,7);
  for(const entry of results)assert.ok(['lost','won'].includes(entry.phase),'Noche '+entry.night+' sin terminar');
 });
 await run('Ocho señales, defensas exclusivas, costes y derrota por omisión',async()=>{
  const results=await page.evaluate(()=>{
   const results=[];
   const tick=(s)=>{for(let i=0;i<Math.round(s*20) && game.phase==='playing';i++)advance(.05);};
   const click=id=>{refresh();byId(id).click();};
   for(let id=0;id<8;id++){
    if(loreDialog.open)loreDialog.close();
    showFront('turn');selectedNight=7;startShift();
    const actor=game.cast[id];
    for(const other of game.cast){other.arrival=0;other.nextMove=game.duration+10;}
    beginEncounter(actor);
    actor.doorWillBreak=false;
    const warning=byId('encounter-status').textContent;
    const validRoom=actor.room;
    const started=actor.started;
    tick(1);
    // Closed barriers and an unrelated tool never displace a different actor.
    if(id!==6)click('security-door');
    if(id!==4)click('light');
    if(id!==7)click('security-vent');
    tick(.3);
    const resisted=activeEncounter()===actor;
    if(id!==6)click('security-door');
    if(id!==7)click('security-vent');
    let intermediate=true;
    switch(id){
     case 0:
      switchRoom(1);const bells=game.bells;click('bell');
      intermediate=game.bells===bells-1 && actor.target===1 && actor.holdUntil-started>=14;
      tick(4);
      intermediate&&=actor.room===1;
      break;
     case 1:
      switchRoom(validRoom);tick(2);switchRoom(OFFICE);switchRoom(validRoom);tick(2);
      intermediate=activeEncounter()===actor && actor.progress<3;
      tick(1.5);
      break;
     case 2:
      click('brown-cover');tick(1);switchRoom(0);switchRoom(OFFICE);tick(1.7);
      intermediate=activeEncounter()===actor && !actor.covered;
      click('brown-cover');tick(2.7);
      break;
     case 3:
      intermediate=game.fault===actor.fault && byId('desk-crt-live').dataset.jammed==='true';
      switchRoom(actor.fault);refresh();
      intermediate&&=byId('monitor-glass').dataset.signal==='lost';
      switchRoom(OFFICE);click('breaker');tick(3);
      intermediate&&=activeEncounter()===actor;
      tick(.3);
      intermediate&&=game.fault===null;
      break;
     case 4: {
      const charges=game.charges;click('light');
      intermediate=game.charges===charges-1 && game.flashUntil>game.elapsed;
      break;
     }
     case 5:
      tick(.4);click('anais-lamp');tick(1.8);
      intermediate=!deskLight && activeEncounter()===actor;
      tick(.3);
      break;
     case 6: {
      const power=game.power;click('security-door');tick(1.7);
      intermediate=activeEncounter()===actor && game.power<power;
      tick(.2);
      break;
     }
     case 7:
      intermediate=!byId('richard-phone').disabled;
      click('richard-phone');
      intermediate&&=game.phoneBusyUntil>game.elapsed;
      break;
    }
    const survived=activeEncounter()==null && game.phase==='playing';
    showFront('turn');selectedNight=7;startShift();
    for(const other of game.cast)other.nextMove=game.duration+10;
    beginEncounter(game.cast[id]);
    tick(game.cast[id].warning+5);
    results.push({id,warning,resisted,intermediate,survived,lostTo:game.attacker?.id});
   }
   return results;
  });
  assert.equal(new Set(results.map(r=>r.warning)).size,8);
  for(const entry of results){
   assert.ok(entry.warning&&entry.resisted&&entry.intermediate&&entry.survived,JSON.stringify(entry));
   assert.equal(entry.lostTo,entry.id,JSON.stringify(entry));
  }
 });
 await run('30 % de rotura por encuentro, rescate y reparación tras cargar',async()=>{
  const results=await page.evaluate(()=>{
   const results=[];
   const tick=s=>{for(let i=0;i<Math.round(s*20);i++)advance(.05);};
   const click=id=>{refresh();byId(id).click();};
   for(const id of [4,6]){
    for(const roll of [.299,.30]){
     if(loreDialog.open)loreDialog.close();
     showFront('turn');selectedNight=7;startShift();
     for(const actor of game.cast){actor.arrival=0;actor.nextMove=game.duration+10;}
     const random=Math.random;
     try {Math.random=()=>roll;beginEncounter(game.cast[id]);}
     finally {Math.random=random;}
     const before=readCheckpoint().cast[id].doorWillBreak;
     click('security-door');tick(1.05);
     const early=game.doorClosed && !game.cast[id].doorChecked;
     tick(.15);
     const broke=game.cast[id].doorBreached && !game.doorClosed && doorOutOfService();
     checkpoint=readCheckpoint();prepareTurn(7,true);
     const persisted=game.cast[id].doorChecked && game.cast[id].doorWillBreak===before && doorOutOfService()===broke;
     let response;
     if(broke){
      click('security-door');
      const locked=!game.doorClosed && activeEncounter()?.id===id;
      if(id===4){
       click('light');
       response=locked && !activeEncounter();
      }else{
       // The no-flashlight challenge can rearm the motor and try again.
       game.charges=0;
       tick(6.1);
       click('security-door');tick(1.9);
       response=locked && !activeEncounter() && !doorOutOfService() && game.doorClosed;
      }
     }else{
      tick(1.3);
      response=game.doorClosed && !activeEncounter() && !doorOutOfService();
     }
     results.push({id,roll,before,early,broke,persisted,response});
    }
   }
   showFront('turn');selectedNight=7;startShift();
   for(const actor of game.cast)actor.nextMove=game.duration+10;
   beginEncounter(game.cast[6]);game.cast[6].doorWillBreak=true;
   click('security-door');tick(1.2);click('light');
   return {results,nicoleFlash:!activeEncounter() && doorOutOfService()};
  });
  for(const entry of results.results){
   assert.equal(entry.before,entry.roll<.3,JSON.stringify(entry));
   assert.equal(entry.broke,entry.roll<.3,JSON.stringify(entry));
   assert.ok(entry.early && entry.persisted && entry.response,JSON.stringify(entry));
  }
  assert.ok(results.nicoleFlash);
 });
 await run('Ruptura cinematográfica: variantes, estabilidad y pausa',async()=>{
   const result=await page.evaluate(()=>{
     const seed=()=>{
       showFront('turn');selectedNight=7;startShift();
       game.cast.forEach(actor=>{actor.arrival=0;actor.nextMove=game.duration+10;});
     };
     seed();
     const clown=game.cast[4];
     game.cast[6].room=11;
     beginEncounter(clown);clown.doorWillBreak=true;
     toggleBarrier(false);advance(1.2);
     const solo=window.DDTDoorCinematics.active();
     const broken=clown.doorBreached&&!game.doorClosed&&doorOutOfService();
     pauseGame();resumeGame();
     window.DDTDoorCinematics.flush();
     const done=!window.DDTDoorCinematics.active();
     seed();game.cast[6].room=0;
     const leader=game.cast[4];beginEncounter(leader);leader.doorWillBreak=true;toggleBarrier(false);
     const original=Math.random;
     try {Math.random=()=>0;advance(1.2);}finally{Math.random=original;}
     const double=window.DDTDoorCinematics.active();
     const breached=leader.doorBreached&&!game.doorClosed&&doorOutOfService();
     window.DDTDoorCinematics.flush();
     return {solo,broken,done,double,breached,end:!window.DDTDoorCinematics.active()};
   });
   assert.deepEqual(result,{solo:'clown',broken:true,done:true,double:'dual',breached:true,end:true});
 });
 await run('Reacciones diferenciadas al timbre y a la linterna',async()=>{
  const results=await page.evaluate(()=>{
   const click=id=>{refresh();byId(id).click();};
   return encounterProfiles.map((profile,id)=>{
    showFront('turn');selectedNight=7;startShift();
    game.cast.forEach(actor=>{actor.arrival=0;actor.nextMove=game.duration+10;});
    const actor=game.cast[id];beginEncounter(actor);
    if(id===4)advance(1);
    if(id===5){click('anais-lamp');advance(1);}
    const initial=actor.nextMove;
    click('light');
    const light={advance:actor.nextMove-initial,retreat:!activeEncounter(),progress:actor.progress,cue:game.toolResponse?.text};
    if(id===4){showFront('turn');selectedNight=7;startShift();game.cast.forEach(actor=>{actor.arrival=0;actor.nextMove=game.duration+10;});beginEncounter(game.cast[4]);}
    const current=game.cast[id];
    switchRoom(id===1?current.room:1);
    if(id===1)advance(1.3);
    const before=current.nextMove;
    click('bell');
    return {id,light,bell:{advance:current.nextMove-before,cue:game.toolResponse?.text,progress:current.progress,lured:current.state==='lure'}};
   });
  });
  const result=id=>results[id];
  assert.ok(result(0).light.advance>0 && result(0).bell.lured);
  assert.equal(result(1).bell.progress,0);
  assert.ok(result(2).bell.advance>0);
  assert.match(result(3).light.cue,/estática/);
  assert.ok(result(4).light.retreat);
  assert.match(result(4).bell.cue,/ignora/);
  assert.equal(result(5).light.progress,0);
  assert.ok(result(6).light.advance>0 && result(6).bell.advance<0);
  assert.match(result(7).light.cue,/conducto/);
  assert.equal(results.filter(entry=>entry.light.retreat).length,1);
 });
 await run('Campaña completa con rutas reales y defensas ejecutadas desde los controles',async()=>{
  const results=await page.evaluate(()=>{
   const reports=[];
   for(let night=1;night<=7;night++){
    if(loreDialog.open)loreDialog.close();
    showFront('turn');selectedNight=night;startShift();
    const initialStock=game.bells;
    game.charges=game.bells=0;
    const met=new Set(),routes=game.cast.map(()=>new Set());
    let last=null;
    const starts=[];
    for(let i=0;i<game.duration*5+5 && game.phase==='playing';i++){
     advance(.2);
     if(game.phase!=='playing')break;
     game.cast.forEach(actor=>routes[actor.id].add(actor.room));
     const actor=activeEncounter();
     if(last && !actor && game.doorClosed)toggleBarrier(false);
     if(actor && actor!==last)starts.push([actor.id,actor.started,actor.nextMove-actor.started]);
     last=actor;
     if(!actor){
      if(game.fault!=null){
       switchRoom(OFFICE);refresh();byId('breaker').click();
      }
      continue;
     }
     met.add(actor.id);
     const age=game.elapsed-actor.started;
     if(age<1)continue;
     const lure=[1,2,3,0].find(room=>room!==game.lastTarget && room!==game.fault);
     switchRoom(actor.id===0?lure:actor.id===1?actor.room:OFFICE);
     refresh();
     const control=actor.id===6&&actor.doorBreached&&game.charges>0&&!game.doorClosed?'light':
       ['bell',null,'brown-cover','breaker','light','anais-lamp','security-door','richard-phone'][actor.id];
     if(!control || actor.id===5&&!deskLight || actor.id===6&&game.doorClosed)continue;
     byId(control).click();
    }
    reports.push({night,phase:game.phase,attacker:game.attacker?.name,met:[...met],routes:routes.map(r=>r.size),starts,initialStock,timedFaults:game.nextFault,duration:game.duration});
   }
   return reports;
  });
  for(const report of results)assert.equal(report.phase,'won',JSON.stringify(report));
  assert.deepEqual(results.map(r=>r.met.length),[3,5,6,6,8,8,8]);
  const first=results[0];
  assert.equal(first.duration,150);
  assert.deepEqual(first.met,[0,1,2]);
  assert.ok(first.starts.length>=4 && first.starts.length<=6,JSON.stringify(first.starts));
  assert.ok(first.starts[0][1]>=20,JSON.stringify(first.starts[0]));
  assert.equal(first.timedFaults,0);
  const beats=[0,...first.starts.map(([,at])=>at),first.duration];
  assert.ok(beats.slice(1).every((at,i)=>at-beats[i]<=40),JSON.stringify(beats));
  for(let i=1;i<results.length;i++){
   const prev=results[i-1],next=results[i];
   assert.ok(next.starts.length/next.duration>prev.starts.length/prev.duration,
     JSON.stringify(results.map(r=>[r.starts.length,r.duration])));
   assert.ok(next.timedFaults>=prev.timedFaults,JSON.stringify(results.map(r=>r.timedFaults)));
   assert.ok(next.initialStock<=prev.initialStock);
  }
  assert.ok(results.at(-1).routes.every(count=>count>1),JSON.stringify(results.at(-1)));
  console.log('Progresión:',JSON.stringify(results.map(r=>({noche:r.night,segundos:r.duration,encuentros:r.starts.length,fallos:r.timedFaults,reserva:r.initialStock}))));
 });
 await run('Migración del turno 3.10.3, lámpara y sabotaje de Larry guardados',async()=>{
  const result=await page.evaluate(()=>{
   showFront('turn');selectedNight=1;startShift();
   game.elapsed=24;game.shiftPacing=1;game.duration=240;delete game.encounterVersion;
   game.cast[4].room=DOOR;
   game.cast[4].nextMove=game.elapsed+.1;
   writeCheckpoint(true);
   checkpoint=readCheckpoint();
   prepareTurn(1,true);
   const migration=game.elapsed===24 && game.duration===240 && currentCampaignPacing()===null && game.cast[4].room===0 && game.cast[4].nextMove>game.elapsed && game.encounterVersion===2;
   toggleDeskLight();
   for(let i=0;i<20;i++)advance(.2);
   beginEncounter(game.cast[3]);
   refresh();
   byId('breaker').click();
   writeCheckpoint(true);
   checkpoint=readCheckpoint();
   prepareTurn(1,true);
   const restored=!deskLight && activeEncounter()?.id===3 && game.repairEnds>game.elapsed;
   for(let i=0;i<18;i++)advance(.2);
   return {migration,restored,repaired:game.fault===null && activeEncounter()==null};
  });
  assert.deepEqual(result,{migration:true,restored:true,repaired:true});
 });

 await run('Banda sonora de terror psicologico: siete temas, pausa y sonido',async()=>{
   const musicPage=await browser.newPage();
   const bugs=[];
   musicPage.on('pageerror',err=>bugs.push(err.message));
   try{
     await musicPage.goto(base+'/recuerdos-7.html?night=1',{waitUntil:'domcontentloaded',timeout:45000});
     const states=await musicPage.evaluate(()=>{
       const score=window.DDTPsychScore,preview=window.Finale0600Preview;
       if(!score||!preview)return null;
       const all=[];
       for(let n=1;n<=7;n++){
         preview.setNight(n);preview.arcade();
         const s=score.status();
         all.push({night:s.night,phase:preview.state().phase,score:s.score,enabled:s.enabled});
       }
       return {themes:score.profiles,all};
     });
     assert.ok(states,'No se inicializo el motor original de musica');
     assert.equal(states.themes.length,7);
     assert.equal(new Set(states.themes.map(t=>t.bpm+'|'+t.root)).size,7);
     assert.deepEqual(states.all.map(s=>s.night),[1,2,3,4,5,6,7]);
     assert.deepEqual(states.all.map(s=>s.phase),['arcade','special','special','special','special','special','special']);
     assert.ok(states.all.every(s=>s.enabled&&s.score));
     const pause=await musicPage.evaluate(()=>{
       document.getElementById('pause-btn').click();
       const paused=window.DDTPsychScore.status();
       document.getElementById('pause-btn').click();
       const resumed=window.DDTPsychScore.status();
       return {paused:paused.paused,resumed:resumed.paused};
     });
     assert.deepEqual(pause,{paused:true,resumed:false},'La musica no sigue la pausa del minijuego');
     const muted=await musicPage.evaluate(()=>{
       document.getElementById('sound-toggle').click();
       const off=window.DDTPsychScore.status();
       document.getElementById('sound-toggle').click();
       const on=window.DDTPsychScore.status();
       return {off:off.enabled,on:on.enabled,night:on.night};
     });
     assert.deepEqual(muted,{off:false,on:true,night:7},'El control de sonido no controla la banda sonora');
     const clock=await musicPage.evaluate(()=>{
       window.Finale0600Preview.clock();
       return {phase:window.Finale0600Preview.state().phase,
         sound:window.DDTPsychScore.status().night};
     });
     assert.deepEqual(clock,{phase:'clock',sound:null},'La musica debe detenerse antes de las seis campanadas');
     assert.deepEqual(bugs,[],'Errores JavaScript del motor de musica');
   }finally{await musicPage.close()}
 });

 await run('Recuerdos obligatorios: reloj, televisión vintage y siete mecánicas jugables',async()=>{
  await loaded('/jugar.html');
  await page.waitForTimeout(900); // Puede reabrirse una cinta pendiente creada por pruebas anteriores.
  await page.evaluate(()=>{window.DDTNightFinale?.close();try{localStorage.removeItem(slotKey('ddt-pending-memory-v315'));}catch(_){}});
  const check=await page.evaluate(()=>{
    const result=[];
    for(let n=1;n<=7;n++){
      const started=window.DDTNightFinale.start({night:n,onComplete:()=>{}});
      if(!started)throw new Error('No comienza el cierre de noche '+n);
      const iframe=document.querySelector('#ddt-finale-0600 iframe');
      result.push({night:n,src:iframe?.getAttribute('src'),active:window.DDTNightFinale.isActive(),hasSkip:!!document.querySelector('#ddt-finale-0600 button')});
      window.DDTNightFinale.close(); // cierre interno, sin registrar recuperación
    }
    return result;
  });
  assert.equal(check.length,7);
  for(const item of check){assert.equal(item.active,true);assert.equal(item.hasSkip,false);assert.match(item.src,new RegExp('recuerdos-7.html.*night='+item.night+'(?:&|$)'));}
  assert.equal(await page.locator('#ddt-finale-0600').count(),0);
  const review=await browser.newPage();
  try{for(let n=1;n<=7;n++){
    await review.goto(base+'/recuerdos-7.html?night='+n,{waitUntil:'domcontentloaded'});
    const result=await review.evaluate(()=>{
      const p=window.Finale0600Preview;p.arcade();
      return {night:p.state().night,phase:p.state().phase,tv:!!document.querySelector('.tv-cabinet'),
        canvas:!!document.querySelector('#maze'),title:document.querySelector('#arcade-title')?.textContent};
    });
    assert.equal(result.night,n);assert.equal(result.phase,n===1?'arcade':'special');
    assert.equal(await review.locator('#tv-mode-toggle').count(),1,'Falta el mando físico para ampliar');
    assert.equal(await review.locator('#crt-choose-night').isHidden(),false,'La selección de noche debe existir solo en la demo');

    if(n===1){const sound=await review.evaluate(async()=>{
      const src=window.DDTClockOriginalRecording;const raw=atob(src.split(',')[1]);const data=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)data[i]=raw.charCodeAt(i);
      const ac=new AudioContext();try{const decoded=await ac.decodeAudioData(data.buffer);return{duration:decoded.duration,channels:decoded.numberOfChannels}}finally{await ac.close()}
    });assert.ok(sound.duration>18&&sound.duration<19,'La grabación original de seis campanadas no se puede descodificar');}

    assert.equal(result.tv,true);assert.equal(result.canvas,true);assert.ok(result.title);
  }}finally{await review.close();}
  await page.evaluate(()=>{window.__memoryDone=0;
    window.DDTNightFinale.start({night:2,storageKey:'ddt-ci-memories',pendingKey:'ddt-ci-pending',onComplete:()=>window.__memoryDone++});
  });
  const inner=page.frameLocator('#ddt-finale-0600 iframe');
  await inner.locator('#clock-skip').waitFor({state:'visible'});
  await inner.locator('#clock-skip').click();
  assert.equal(await inner.locator('#skip-arcade').isHidden(),true,'No debe poder saltarse el recuerdo obligatorio');
  assert.equal(await inner.locator('#crt-choose-night').isHidden(),true,'La campaña no debe permitir elegir otra cinta');
  const before=await inner.locator('#arcade').evaluate(el=>el.classList.contains('preview-zoomed'));
  await inner.locator('#tv-mode-toggle').click();
  const after=await inner.locator('#arcade').evaluate(el=>el.classList.contains('preview-zoomed'));
  assert.notEqual(before,after,'El mando físico no cambia el modo ampliado');
  await inner.locator('body').evaluate(el=>el.ownerDocument.defaultView.Finale0600Preview.finish()); // simula victoria real
  await inner.locator('#result-next').click();
  await page.waitForFunction(()=>window.__memoryDone===1);
  assert.equal(await page.locator('#ddt-finale-0600').count(),0);
  assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('ddt-ci-memories')||'[]').includes(2)));
 });
 await run('Victorias de las siete noches y finales',async()=>{
  const results=await page.evaluate(()=>{
    const reports=[];
    for(let night=1;night<=7;night++){
      if(window.DDTNightFinale?.isActive())window.DDTNightFinale.close();
      if(typeof loreDialog!=='undefined' && loreDialog.open) loreDialog.close();
      showFront('turn');selectedNight=night;startShift();
      advance(game.duration);
      reports.push({night,phase:game.phase,record:!!progress[night],endingOptions:night>=6?possibleEndings(night).length:0});
      if(typeof loreDialog!=='undefined' && loreDialog.open) loreDialog.close();
    }
    if(window.DDTNightFinale?.isActive())window.DDTNightFinale.close();
    return reports;
  });
  console.log('Victory simulations:',JSON.stringify(results));
  assert.equal(results.length,7);
  for(const entry of results){assert.equal(entry.phase,'won');assert.equal(entry.record,true);}
  assert.equal(results[5].endingOptions,3);assert.equal(results[6].endingOptions,3);
 });
 await run('Pausa y reanudacion sin adelantar el reloj',async()=>{
  const result=await page.evaluate(()=>{
    if(typeof loreDialog!=='undefined' && loreDialog.open)loreDialog.close();
    showFront('turn');selectedNight=2;startShift();advance(3);
    const before=game.elapsed;
    pauseGame();const paused=game.phase;
    resumeGame();return {before,after:game.elapsed,paused,current:game.phase};
  });
  assert.equal(result.paused,'paused');assert.equal(result.current,'playing');
  assert.equal(result.after,result.before);
 });
 await run('Estres de 13 camaras y botones con noche 7',async()=>{
  const result=await page.evaluate(()=>{
    showFront('turn');selectedNight=7;startShift();const views=[];
    for(let i=0;i<75;i++){
      const target=[0,1,2,3,6,7,8,9,10,11,12,13,14,4][i%14];
      switchRoom(target);
      views.push(game.room);
      refresh();
    }
    return {views,room:game.room,phase:game.phase};
  });
  assert.equal(result.views.length,75);assert.equal(result.phase,'playing');
  assert.ok(result.views.includes(14));assert.ok(result.views.includes(4));
 });
 await run('Modos extra y ronda infinita',async()=>{
  const modes=await page.evaluate(()=>{
   const result=[];
   for(const config of [{mode:'custom',levels:Array(8).fill(1)},{mode:'challenge',challenge:2},{mode:'nightmare'},{mode:'infinite',wave:1}]){
    startExtra(config);
    result.push({mode:game.extra?.mode,phase:game.phase,wave:game.wave});
    if(config.mode==='infinite'){finish(true);result.push({mode:game.extra?.mode,phase:game.phase,wave:game.wave});}
   }
   return result;
  });
  console.log('Extra modes:',JSON.stringify(modes));
  assert.equal(modes.length,5);
  assert.equal(modes[4].wave,2);
  assert.ok(modes.every(m=>m.phase==='playing'));
 });
 await run('ZIP offline con el CRT incluido',async()=>{
  await loaded('/index.html');
  const target=path.join(process.cwd(),'qa-offline.zip');
  execFileSync('gh',['release','download','v3.22.8','--repo','llamafbr/elmore-despues-del-timbre',
    '--pattern','Elmore-Early-Access-3.22.8-Juego-offline.zip','--output',target],
    {stdio:'pipe',timeout:120000});
  const bytes=await fs.readFile(target);
  assert.ok(bytes.length>100000,'El ZIP offline esta vacio');
  assert.equal(bytes.readUInt32LE(0),0x04034b50);
  execFileSync('unzip',['-t',target],{stdio:'pipe',timeout:45000});
  const extracted=await fs.mkdtemp(path.join(os.tmpdir(),'elmore-offline-'));
  execFileSync('unzip',['-o',target,'-d',extracted],{stdio:'pipe',timeout:45000});
  const html=await fs.readFile(path.join(extracted,'index.html'),'utf8');
  assert.match(html,/id="desk-crt-live"/);
  assert.match(html,/installDeskArchive/,'El nuevo sistema de expedientes no esta incluido en el ZIP offline');
  assert.match(html,/underdesk-integration\.js\?v=5[.]1/,'El escondite Brown V5.1 no está enlazado desde el ZIP offline');
  assert.match(html,/night-finale-0600\.js\?v=7/,'No se carga el reloj 06:00 offline');
  assert.ok(existsSync(path.join(extracted,'campanada-original.js')),'No se incluye el audio grabado en el ZIP offline');
  assert.ok(existsSync(path.join(extracted,'recuerdos-7.html')),'Falta la TV jugable en el ZIP offline');
  assert.ok(existsSync(path.join(extracted,'terror-psicologico-0600.js')),'Falta la banda sonora original en el ZIP offline');
  for(const name of ['anuario-v321.js','anuario-v321.css']) assert.ok(existsSync(path.join(extracted,name)),'El ZIP offline no incluye el nuevo Anuario: '+name);
   for (const room of [0,1,2,3,6,7,8,9,10,11,12,13,14]) {
     const file=path.join(extracted,'visual-renewal','camera-hd-'+room+'.webp');
     const image=await fs.readFile(file);
     assert.equal(image.subarray(0,4).toString('ascii'),'RIFF','El fotograma HD no esta empaquetado: '+file);
     assert.equal(image.subarray(8,12).toString('ascii'),'WEBP','Formato de fotograma incorrecto: '+file);
   }
   assert.ok((await fs.readFile(path.join(extracted,'anuario-v321.js'),'utf8')).includes('setCameraImage(img,entry.room)'),
     'El ZIP usa miniaturas antiguas sin respaldo');
  assert.match(await fs.readFile(path.join(extracted,'recuerdos-7.html'),'utf8'),/tv-theatre-integration/,'La TV vintage no existe en el ZIP');
  assert.ok(existsSync(path.join(extracted,'finales-0600.html')),'Falta el prototipo original aprobado en el ZIP offline');
  assert.match(await fs.readFile(path.join(extracted,'finales-0600.html'),'utf8'),/window\.Finale0600Preview/,'El prototipo del ZIP está incompleto');
  assert.ok(existsSync(path.join(extracted,'night-minigames.html')),'Faltan los siete minijuegos en el ZIP offline');
  assert.ok(existsSync(path.join(extracted,'night-finale-0600.js')),'Falta el reloj 06:00 en el ZIP offline');
  for(const name of ['contrato-historia.css','expediente-investigacion.js','evidencias/01-contrato.svg','evidencias/02-fotografia.svg','evidencias/09-plano.svg','historia-cinematica-3-18.css','voz-cinematografica.js','rosa-rastreo.js','anuario-v321.js','anuario-v321.css','evidencias/10-sobre-rosa.svg','evidencias/14-gumball-ruta.svg','evidencias/16-anais-pizarra.svg','evidencias/20-nicole-nota.svg','evidencias/24-falso-timbre.svg','evidencias/27-salida-verdadera.svg'])
    assert.ok(existsSync(path.join(extracted,name)),'Falta prueba del nuevo modo historia: '+name);
  for(const name of ['ddt-icono-oficial.webp','elmore-icon.png','favicon.ico','apple-touch-icon.png','locucion/rosa-00-bienvenida.ogg','locucion/rosa-01-primera-noche.ogg','locucion/rosa-02-lista.ogg','locucion/vidal-03-eco.mp3','locucion/brown-04-orden.mp3','locucion/nicole-05-llamada.mp3'])
    assert.ok(existsSync(path.join(extracted,name)),'Falta archivo original de icono o doblaje: '+name);
  for(const name of ['expediente-realista.css','expediente-realista.js','evidencias/fotoreal/julian.webp','evidencias/fotoreal/rosa.webp','evidencias/fotoreal/foto-1998.webp','evidencias/fotoreal/pasillo-cctv.webp','evidencias/fotoreal/credencial-llaves.webp','evidencias/fotoreal/aula-vacia.webp'])
    assert.ok(existsSync(path.join(extracted,name)),'Falta recurso fotografico offline: '+name);
  assert.ok(existsSync(path.join(extracted,'underdesk','assets','brown_espalda_photoreal_v4.png')),
    'La textura trasera de Brown V4 falta en el ZIP offline');
  assert.match(html,/url\('data:image\/webp;base64,/,'El CRT no esta incrustado en el ZIP');
  assert.doesNotMatch(html,/url\('visual-renewal\/camera-hd-0.webp'/);
  const offlinePage=await browser.newPage({viewport:{width:1366,height:768}});
  const fileErrors=[];
  offlinePage.on('pageerror',err=>fileErrors.push(err.message));
  offlinePage.on('requestfailed',req=>fileErrors.push('Failed request '+req.url()+' : '+(req.failure()?.errorText||'?')));
  try{
   await offlinePage.goto('file://'+path.join(extracted,'index.html'),{waitUntil:'domcontentloaded',timeout:45000});
   try{
     await offlinePage.waitForFunction(()=>{try{return eval('artReady===true')}catch{return false}},null,{timeout:16000});
   }catch(error){
     const diagnostic=await offlinePage.evaluate(()=>{
       const evalSafely=(src)=>{try{return eval(src)}catch(e){return String(e)}};
       return {
         title:document.title,base:document.baseURI,state:document.readyState,
         start:document.getElementById('start')?.textContent,
         notice:document.getElementById('notice')?.textContent,
         artReady:evalSafely('artReady'),
         artKeys:evalSafely('Object.keys(art)'),
         missingImages:evalSafely('Object.entries(artSources).filter(([name])=>!art[name])'),
         imageSourceCount:evalSafely('Object.keys(artSources).length')
       };
     });
     throw new Error('Offline load diagnostics: '+JSON.stringify({diagnostic,fileErrors,cause:error.message}));
   }
   const ok=await offlinePage.evaluate(()=>{showFront('turn');selectedNight=1;startShift();return game.phase==='playing'&&!!document.getElementById('desk-crt-live');});
   assert.equal(ok,true);
   assert.deepEqual(fileErrors,[]);
  } finally {await offlinePage.close();}
  console.log('Offline zip size:',bytes.length);
 });
 await run('ZIP web contiene el motor y los fondos HD',async()=>{
  await loaded('/index.html');
  const target=path.join(process.cwd(),'qa-web.zip');
  execFileSync('gh',['release','download','v3.22.8','--repo','llamafbr/elmore-despues-del-timbre',
    '--pattern','Elmore-Early-Access-3.22.8-Web.zip','--output',target],
    {stdio:'pipe',timeout:120000});
  execFileSync('unzip',['-t',target],{stdio:'pipe',timeout:45000});
  const listing=execFileSync('unzip',['-Z1',target],{encoding:'utf8'});
  assert.ok(listing.includes('underdesk/assets/brown_v5_frente.webp'),'El paquete web no contiene Brown V5.1');
  assert.ok(listing.includes('underdesk/assets/brown_v5_espalda.webp'),'El paquete web no contiene la espalda de Brown V5.1');
  for(const file of ['index.html','jugar.html','visual-renewal/camera-hd-0.webp','visual-renewal/reception-desk-v2.webp','underdesk/scene.html','underdesk/core-v4.js','underdesk/assets/brown_espalda_photoreal_v4.png','underdesk-integration.js','night-minigames.html','night-finale-0600.js','finales-0600.html','recuerdos-7.html','campanada-original.js','terror-psicologico-0600.js','expediente-realista.css','expediente-realista.js','contrato-historia.css','expediente-investigacion.js','evidencias/01-contrato.svg','evidencias/08-camara-00.svg','historia-cinematica-3-18.css','voz-cinematografica.js','anuario-v321.js','anuario-v321.css','evidencias/10-sobre-rosa.svg','evidencias/14-gumball-ruta.svg','evidencias/16-anais-pizarra.svg','evidencias/20-nicole-nota.svg','evidencias/24-falso-timbre.svg','evidencias/27-salida-verdadera.svg'])assert.ok(listing.includes(file),file);
 });
 await run('Pantalla pequena y componentes principales',async()=>{
  const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  mobile.on('pageerror',e=>errors.push('mobile: '+e.message));
  try{
    await mobile.goto(base+'/jugar.html',{waitUntil:'domcontentloaded'});
    await mobile.waitForFunction(()=>{try{return eval('artReady===true')}catch{return false}},{timeout:45000});
    await mobile.locator('#intro-skip').tap();
    const result=await mobile.evaluate(()=>{
      showFront('turn');selectedNight=1;startShift();
      const stage=document.getElementById('hud-stage').getBoundingClientRect();
      const crt=document.getElementById('desk-crt-live').getBoundingClientRect();
      return {viewport:innerWidth,stage:stage.width,crt:crt.width,phase:game.phase,visible:crt.width>0&&crt.height>0};
    });
    console.log('Mobile:',JSON.stringify(result));
    assert.equal(result.phase,'playing');assert.equal(result.visible,true);
    assert.ok(result.stage<=result.viewport+1,'La escena invade el ancho movil');
    await mobile.evaluate(()=>{
      showFront('turn');selectedNight=7;startShift();
      for(const actor of game.cast)actor.nextMove=game.duration+10;
      beginEncounter(game.cast[2]);
    });
    const button=mobile.locator('#brown-cover');
    const status=mobile.locator('#encounter-status');
    assert.match(await status.innerText(),/llaves/);
    await button.tap();
    await mobile.waitForFunction(()=>window.DDTUnderDesk?.inspect()?.started,null,{timeout:15000});
    const below=await mobile.evaluate(()=>({
      active:window.DDTUnderDesk.active(),
      overlay:!document.getElementById('ddt-desk').hidden,
      covered:game.cast[2].covered,
      frameVisible:document.getElementById('ddt-desk').querySelector('iframe').getBoundingClientRect().width>0
    }));
    assert.deepEqual(below,{active:true,overlay:true,covered:true,frameVisible:true},
      'La vista del escondite no aparece en móvil');
    await mobile.evaluate(()=>window.DDTUnderDesk.finish());
    await mobile.waitForFunction(()=>eval('activeEncounter()==null'));

  }finally{await mobile.close();}
 });
 assert.deepEqual(absent.size===1&&absent.has('/favicon.ico')?[]:[...absent].filter(x=>x!=='/favicon.ico'),[], 'Recursos 404');
 assert.deepEqual(errors,[],'Errores de JavaScript en consola: '+errors.join('; '));
 console.log('QA SUCCESS',tasks.length,'test groups,',errors.length,'browser errors');
}finally{
 await browser.close();await new Promise(r=>server.close(r));
}
