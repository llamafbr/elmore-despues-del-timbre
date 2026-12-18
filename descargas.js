const downloadButton = document.getElementById('download-offline');
const downloadStatus = document.getElementById('download-status');

const fileTypes = {
  png:'image/png', jpg:'image/jpeg', webp:'image/webp', ico:'image/x-icon', wav:'audio/wav'
};
const sharedAssets = [
  'rubens-team-games.png', 'elmore-game-logo.webp', 'elmore-yearbook.jpg',
  'elmore-sprites.png', 'elmore-rooms.png', 'elmore-office.png', 'elmore-radio.wav', 'ddt-icono-oficial.webp', 'elmore-icon.png', 'favicon.ico', 'apple-touch-icon.png'
];
const narrationFiles = ['locucion/rosa-00-bienvenida.ogg','locucion/rosa-01-primera-noche.ogg','locucion/rosa-02-lista.ogg',
  'locucion/vidal-03-eco.mp3','locucion/brown-04-orden.mp3','locucion/nicole-05-llamada.mp3',
  'locucion/rosa-06-verdad.mp3','locucion/darwin-07-retorno.mp3','locucion/vidal-m02-fragmento-01.mp3'];
const offlineFiles = ['Actualizar-y-jugar-Windows.cmd', 'Jugar-Linux.sh', 'LEEME.txt'];
const evidenceFiles = [
  "evidencias/01-contrato.svg",
  "evidencias/02-fotografia.svg",
  "evidencias/03-credencial.svg",
  "evidencias/04-pasillo.svg",
  "evidencias/05-informe.svg",
  "evidencias/06-reloj.svg",
  "evidencias/07-cinta.svg",
  "evidencias/08-camara-00.svg",
  "evidencias/09-plano.svg",
  "evidencias/10-sobre-rosa.svg",
  "evidencias/11-taquilla-116.svg",
  "evidencias/12-turnos-larry.svg",
  "evidencias/13-agenda-mara.svg",
  "evidencias/14-gumball-ruta.svg",
  "evidencias/15-darwin-onda.svg",
  "evidencias/16-anais-pizarra.svg",
  "evidencias/17-margen-etapas.svg",
  "evidencias/18-brown-orden.svg",
  "evidencias/19-larry-factura.svg",
  "evidencias/20-nicole-nota.svg",
  "evidencias/21-richard-contador.svg",
  "evidencias/22-familia-pizarra.svg",
  "evidencias/23-julian-ultima-nota.svg",
  "evidencias/24-falso-timbre.svg",
  "evidencias/25-camara00-trazado.svg",
  "evidencias/26-lista-restaurada.svg",
  "evidencias/27-salida-verdadera.svg",
  "evidencias/fotoreal/julian.webp",
  "evidencias/fotoreal/rosa.webp",
  "evidencias/fotoreal/foto-1998.webp",
  "evidencias/fotoreal/pasillo-cctv.webp",
  "evidencias/fotoreal/credencial-llaves.webp",
  "evidencias/fotoreal/aula-vacia.webp",
  "evidencias/fotoreal/relevo-final-normal.webp"
];
const deskFiles = [
  'underdesk/scene.html','underdesk/core-v4.js','underdesk/brown-v5-rig.js',
  'underdesk/assets/brown_v5_frente.webp','underdesk/assets/brown_v5_espalda.webp','underdesk/assets/brown_v5_cabeza.webp',
  'underdesk/assets/conserjeria_original.webp','underdesk/assets/bajo_mesa_fondo.webp',
  'underdesk/assets/mesa_primer_plano.webp','underdesk/assets/brown_animatronico.png',
  'underdesk/assets/brown_espalda_photoreal_v4.png','underdesk/assets/brown_cabeza.png',
  'underdesk/assets/llaves.png','underdesk/assets/silla_original.png'
];

async function responseFor(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('No se pudo cargar '+url);
  return response;
}

function dataURL(bytes, mime) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(reader.result));
    reader.addEventListener('error', () => reject(reader.error));
    reader.readAsDataURL(new Blob([bytes], {type:mime}));
  });
}

const crcTable = Uint32Array.from({length:256}, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit++) value = (value >>> 1) ^ ((value & 1) ? 0xedb88320 : 0);
  return value;
});
function crc32(bytes) {
  let value = 0xffffffff;
  for (const byte of bytes) value = (value >>> 8) ^ crcTable[(value ^ byte) & 255];
  return (value ^ 0xffffffff) >>> 0;
}

function binaryRecord(length, fields) {
  const view = new DataView(new ArrayBuffer(length));
  for (const [offset, size, value] of fields) {
    if (size === 2) view.setUint16(offset,value,true);
    else view.setUint32(offset,value,true);
  }
  return view.buffer;
}

async function makeOfflineZip(files) {
  const text = new TextEncoder();
  const local = [];
  const directory = [];
  let offset = 0;
  let directorySize = 0;
  for (const [name, bytes] of files) {
    const filename = text.encode(name);
    const crc = crc32(bytes);
    let data = bytes;
    let method = 0;
    if (typeof CompressionStream === 'function') {
      let compressor;
      try { compressor = new CompressionStream('deflate-raw'); } catch {}
      if (compressor) {
        const stream = new Blob([bytes]).stream().pipeThrough(compressor);
        data = new Uint8Array(await new Response(stream).arrayBuffer());
        method = 8;
      }
    }
    const localHeader = binaryRecord(30, [
      [0,4,0x04034b50], [4,2,20], [6,2,0x800], [8,2,method], [12,2,0x5d8d],
      [14,4,crc], [18,4,data.length], [22,4,bytes.length], [26,2,filename.length]
    ]);
    const entry = binaryRecord(46, [
      [0,4,0x02014b50], [4,2,0x314], [6,2,20], [8,2,0x800], [10,2,method],
      [14,2,0x5d8d], [16,4,crc], [20,4,data.length], [24,4,bytes.length], [28,2,filename.length],
      [38,4,(name.endsWith('.sh') ? 0o100755 : 0o100644) << 16], [42,4,offset]
    ]);
    local.push(localHeader,filename,data);
    directory.push(entry,filename);
    offset += 30+filename.length+data.length;
    directorySize += 46+filename.length;
  }
  const end = binaryRecord(22, [
    [0,4,0x06054b50], [8,2,files.length], [10,2,files.length], [12,4,directorySize], [16,4,offset]
  ]);
  return new Blob([...local,...directory,end], {type:'application/zip'});
}

const versionQuery = '?v=cinematicas-3.23.1';
const archivePrefix = 'Elmore-Early-Access-3.23.1';

async function loadGameFiles() {
  const [html, manifestText, doorScript, deskBridge, finaleScript, minigamesHtml, originalFinaleHtml, sevenMemoriesHtml, bellsScript] = await Promise.all([
    responseFor('jugar.html'+versionQuery).then(response => response.text()),
    responseFor('visual-renewal/assets.json'+versionQuery).then(response => response.text()),
    responseFor('door-cinematics.js'+versionQuery).then(response => response.text()),
    responseFor('underdesk-integration.js'+versionQuery).then(response => response.text()),
    responseFor('night-finale-0600.js'+versionQuery).then(response => response.text()),
    responseFor('night-minigames.html'+versionQuery).then(response => response.text()),
    responseFor('finales-0600.html'+versionQuery).then(response => response.text()),
    responseFor('recuerdos-7.html'+versionQuery).then(response => response.text()),
    responseFor('campanada-original.js'+versionQuery).then(response => response.text())
  ]);
  if (!html.includes('Early Access 3.23.1') || !html.includes('id="richard-phone"')) throw new Error('El juego descargable aún no se ha actualizado.');
  if (!html.includes('id="desk-crt-live"')) throw new Error('La versión descargable todavía no contiene el monitor CRT.');
  if (!html.includes('underdesk-integration.js?v=5.1')) throw new Error('La escena V5.1 de Brown no está enlazada.');
  if (!html.includes('night-finale-0600.js?v=7') || !sevenMemoriesHtml.includes('tv-theatre-integration') || !sevenMemoriesHtml.includes('DDT_NIGHT_MEMORY_COMPLETE') || !sevenMemoriesHtml.includes('DDTClockOriginalRecording') || !sevenMemoriesHtml.includes('terror-psicologico-0600.js?v=1') || !bellsScript.includes('data:audio/mp4;base64,')) throw new Error('Faltan la televisión vintage y los siete recuerdos obligatorios de la Beta 3.20.0.');
  const [contractCss,investigationScript,evidenceAssets,filmCss,voiceStudio,rosaTrace,scoreScript,documentaryCss,documentaryScript] = await Promise.all([
    responseFor('contrato-historia.css'+versionQuery).then(response=>response.text()),
    responseFor('expediente-investigacion.js'+versionQuery).then(response=>response.text()),
    Promise.all(evidenceFiles.map(async name=>[name,
      new Uint8Array(await responseFor(name+versionQuery).then(response=>response.arrayBuffer()))])),
    responseFor('historia-cinematica-3-18.css'+versionQuery).then(response=>response.text()),
    responseFor('voz-cinematografica.js'+versionQuery).then(response=>response.text()),
    responseFor('rosa-rastreo.js'+versionQuery).then(response=>response.text()),
    responseFor('terror-psicologico-0600.js'+versionQuery).then(response=>response.text()),
    responseFor('expediente-realista.css'+versionQuery).then(response=>response.text()),
    responseFor('expediente-realista.js'+versionQuery).then(response=>response.text())
  ]);
  if(!html.includes('rosa-rastreo.js?v=2')) throw new Error('Falta el seguimiento narrativo de Rosa.');
  if(!html.includes('contrato-historia.css?v=1') || !html.includes('expediente-investigacion.js?v=1') ||
    !html.includes('historia-cinematica-3-18.css?v=1') || !html.includes('voz-cinematografica.js?v=4') ||
    !html.includes('expediente-realista.css?v=2') || !html.includes('expediente-realista.js?v=3231'))
    throw new Error('El nuevo modo historia no enlaza los archivos de contrato y expediente.');
  const [yearbookScript,yearbookCss] = await Promise.all([
    responseFor('anuario-v321.js'+versionQuery).then(response=>response.text()),
    responseFor('anuario-v321.css'+versionQuery).then(response=>response.text())
  ]);
  if(!html.includes('anuario-v321.js?v=early-access-3.22.9')||!html.includes('anuario-v321.css?v=early-access-3.22.4')||
    !yearbookScript.includes('installElmoreYearbook321')||!yearbookCss.includes('.book-actor-facts-321'))
    throw new Error('El nuevo Anuario de vigilancia no está completo.');
  const visualAssets = [...new Set([...Object.values(JSON.parse(manifestText)), 'cinematic-hall.webp','cast-early-access/brown-early-access.webp','cast-early-access/brown-espalda-early-access.webp', 'cinematics-3231/bueno-nombres-restaurados.webp', 'cinematics-3231/malo-vigilante-relevo.webp', 'cinematics-3231/noche-01-rosa-recepcion.webp', 'cinematics-3231/noche-03-archivo-m02.webp', 'cinematics-3231/noche-04-archivo-margen.webp', 'cinematics-3231/noche-05-pasillo-conducto.webp', 'cinematics-3231/normal-parte-archivado.webp', 'cinematics-3231/secreto-julian-cristal.webp', 'cinematics-3231/vacio-intercambio.webp', 'cinematics-3231/verdadero-rosa-julian.webp'])];
  if (!visualAssets.includes('camera-hd-0.webp')) throw new Error('Falta el recurso de cámara del CRT.');
  const paths = [...sharedAssets, ...narrationFiles, ...visualAssets.map(name => 'visual-renewal/'+name)];
  const assets = await Promise.all(paths.map(async name => [
    name, new Uint8Array(await responseFor(name+versionQuery).then(response => response.arrayBuffer()))
  ]));
  const deskAssets = await Promise.all(deskFiles.map(async name => [
    name,new Uint8Array(await responseFor(name+versionQuery).then(response => response.arrayBuffer()))
  ]));
  return {html, manifestText, assets, doorScript, deskBridge, finaleScript, minigamesHtml, originalFinaleHtml, sevenMemoriesHtml, bellsScript, deskAssets, contractCss, investigationScript, evidenceAssets, filmCss, voiceStudio, rosaTrace, scoreScript, documentaryCss, documentaryScript, yearbookScript, yearbookCss};
}

async function assembleOffline() {
  const {html, assets, doorScript, deskBridge, finaleScript, minigamesHtml, originalFinaleHtml, sevenMemoriesHtml, bellsScript, deskAssets, contractCss, investigationScript, evidenceAssets, filmCss, voiceStudio, rosaTrace, scoreScript, documentaryCss, documentaryScript,yearbookScript,yearbookCss} = await loadGameFiles();
  const iconFiles = new Set(['ddt-icono-oficial.webp','elmore-icon.png','favicon.ico','apple-touch-icon.png']);
  // Keep the correct icon files as relative URLs, not data URIs with ?v cache parameters.
  const replacements = await Promise.all(assets.filter(([name])=>!iconFiles.has(name)).map(async ([name, bytes]) => [
    name, await dataURL(bytes,fileTypes[name.split('.').at(-1)])
  ]));
  // Replace longest URLs first so CSS url('visual-renewal/camera-hd-0.webp')
  // becomes url('data:image/webp;base64,...'), never url('visual-renewal/data:...').
  const portable = replacements.sort((a,b) => b[0].length-a[0].length)
    .reduce((page,[resource,embedded]) => page.replaceAll(resource,embedded),
      html.replace('<script src="door-cinematics.js?v=3"></script>', '<script>'+doorScript+'</script>'));
  const helpers = await Promise.all(offlineFiles.map(async name => [
    name, new Uint8Array(await responseFor('descargas/'+name+versionQuery).then(response => response.arrayBuffer()))
  ]));
  return makeOfflineZip([['index.html', new TextEncoder().encode(portable)],
    ['anuario-v321.js',new TextEncoder().encode(yearbookScript)],
    ['anuario-v321.css',new TextEncoder().encode(yearbookCss)],
    ['underdesk-integration.js',new TextEncoder().encode(deskBridge)],
    ['night-finale-0600.js',new TextEncoder().encode(finaleScript)],
    ['night-minigames.html',new TextEncoder().encode(minigamesHtml)],
    ['finales-0600.html',new TextEncoder().encode(originalFinaleHtml)],
    ['recuerdos-7.html',new TextEncoder().encode(sevenMemoriesHtml)],
    ['campanada-original.js',new TextEncoder().encode(bellsScript)],
    ['contrato-historia.css',new TextEncoder().encode(contractCss)],
    ['expediente-investigacion.js',new TextEncoder().encode(investigationScript)],
    ['historia-cinematica-3-18.css',new TextEncoder().encode(filmCss)],
    ['voz-cinematografica.js',new TextEncoder().encode(voiceStudio)],
    ['rosa-rastreo.js',new TextEncoder().encode(rosaTrace)],
    ['terror-psicologico-0600.js',new TextEncoder().encode(scoreScript)],
    ['expediente-realista.css',new TextEncoder().encode(documentaryCss)],
    ['expediente-realista.js',new TextEncoder().encode(documentaryScript)],
    // Los binarios de voz y el icono deben existir como archivos reales para Electron y offline.
    ...assets.filter(([name])=>iconFiles.has(name)||name.startsWith('locucion/')),
    ...evidenceAssets, ...deskAssets, ...helpers]);
}

async function assembleWeb() {
  const {html, manifestText, assets, doorScript, deskBridge, finaleScript, minigamesHtml, originalFinaleHtml, sevenMemoriesHtml, bellsScript, deskAssets, contractCss, investigationScript, evidenceAssets, filmCss, voiceStudio, rosaTrace, scoreScript, documentaryCss, documentaryScript,yearbookScript,yearbookCss} = await loadGameFiles();
  const encoder = new TextEncoder();
  const gamePage = encoder.encode(html);
  return makeOfflineZip([
    ['index.html', gamePage],
    ['jugar.html', gamePage],
    ['anuario-v321.js',encoder.encode(yearbookScript)],
    ['anuario-v321.css',encoder.encode(yearbookCss)],
    ['door-cinematics.js', encoder.encode(doorScript)],
    ['underdesk-integration.js', encoder.encode(deskBridge)],
    ['night-finale-0600.js', encoder.encode(finaleScript)],
    ['night-minigames.html', encoder.encode(minigamesHtml)],
    ['finales-0600.html', encoder.encode(originalFinaleHtml)],
    ['recuerdos-7.html', encoder.encode(sevenMemoriesHtml)],
    ['campanada-original.js', encoder.encode(bellsScript)],
    ['contrato-historia.css', encoder.encode(contractCss)],
    ['expediente-investigacion.js', encoder.encode(investigationScript)],
    ['historia-cinematica-3-18.css', encoder.encode(filmCss)],
    ['voz-cinematografica.js', encoder.encode(voiceStudio)],
    ['rosa-rastreo.js', encoder.encode(rosaTrace)],
    ['terror-psicologico-0600.js', encoder.encode(scoreScript)],
    ['expediente-realista.css', encoder.encode(documentaryCss)],
    ['expediente-realista.js', encoder.encode(documentaryScript)],
    ...evidenceAssets, ...deskAssets,
    ['visual-renewal/assets.json', encoder.encode(manifestText)],
    ...assets
  ]);
}

function bindVerifiedZip(button, status, link) {
  if (!button || !status || !link) return;
  button.hidden = false;
  button.addEventListener('click', () => {
    status.textContent = 'Descargando el ZIP oficial de Early Access 3.23.1.';
    window.location.assign(link.href);
  });
}

bindVerifiedZip(downloadButton, downloadStatus, document.getElementById('download-offline-file'));
bindVerifiedZip(
  document.getElementById('download-web'),
  document.getElementById('download-web-status'),
  document.getElementById('download-web-file'),
);
