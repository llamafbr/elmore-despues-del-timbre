/* Cierre de noche 06:00 — Rubén's Team Games */
(()=>{'use strict';
let running=false;
const tales=[['LA LISTA','Tres nombres han desaparecido.'],['EL PASILLO','Alguien sigue vigilando.'],['EL RELOJ','El tiempo se ha detenido.'],['EL INTERFONO','La voz nunca se cortó.'],['LA CINTA','Hay una grabación más.'],['EL PARTE','No todos pudieron salir.'],['EL MARGEN','Existe otra salida.']];
const map=['###################','#........#........#','#.###.##.#.##.###.#','#.#...#.....#...#.#','#.#.###.###.###.#.#','#...#...#.#...#...#','###.###.#.#.###.###','#.....#.....#.....#','#.###.#.###.#.###.#','#...#...#...#...#.#','#.#.#####.#####.#.#','#.................#','###################'];
function start({night=1,onComplete}={}){
if(running)return false;running=true;
let finished=false,stage=0,clockTimers=[],stepTimer=null,move=[0,0],player=[1,1],enemy=[17,11],steps=0,audio=null;
const title=tales[Math.max(0,Math.min(6,night-1))],dots=new Set();
for(let y=1;y<12;y++)for(let x=1;x<18;x++)if(map[y][x]==='.'&&(x!==1||y!==1))dots.add(x+','+y);
const root=document.createElement('div');root.id='ddt-finale-0600';
const style=document.createElement('style');style.textContent='#ddt-finale-0600{position:fixed;inset:0;z-index:2147483640;display:grid;place-items:center;overflow:auto;background:#050505;color:#e4dac3;font-family:Consolas,monospace;text-align:center}#ddt-finale-0600 *{box-sizing:border-box}#ddt-finale-0600 .wrapper{width:min(96vw,650px);padding:16px}#ddt-finale-0600 .time{font-size:clamp(72px,18vw,156px);font-weight:900;letter-spacing:-.08em;color:#e8d8ae;text-shadow:0 0 25px #b51a244f}#ddt-finale-0600 .overline{letter-spacing:.25em;font-size:12px;color:#aca28d}#ddt-finale-0600 .sub{font-size:14px;letter-spacing:.16em}#ddt-finale-0600 canvas{display:block;width:min(100%,570px);height:auto;margin:15px auto;image-rendering:pixelated;border:3px solid #6b2b29;background:#080e13}#ddt-finale-0600 button{min-height:44px;background:transparent;color:#eadac0;border:1px solid #946b57;padding:8px 13px;font:700 14px Consolas,monospace;cursor:pointer}#ddt-finale-0600 button:focus-visible{outline:2px solid #e6ba71}#ddt-finale-0600 .pad{display:grid;grid-template-columns:repeat(3,44px);gap:4px;justify-content:center;margin:14px 0}#ddt-finale-0600 .pad button{padding:0}#ddt-finale-0600 .up{grid-column:2}#ddt-finale-0600 .left{grid-column:1;grid-row:2}#ddt-finale-0600 .down{grid-column:2;grid-row:2}#ddt-finale-0600 .right{grid-column:3;grid-row:2}';
root.innerHTML='<div class="wrapper"><section class="intro"><p class="overline">FIN DE TURNO · NOCHE '+night+'</p><div class="time">6:00</div><p class="sub">SEIS CAMPANADAS. UNA NOCHE MÁS.</p><button class="skip">CONTINUAR</button></section><section class="game" hidden><p class="overline">CINTA DE EL MORE · '+night+'</p><h2>'+title[0]+'</h2><p>'+title[1]+' Recupera los fragmentos. Evita a la sombra.</p><canvas width="456" height="312" aria-label="Minijuego retro"></canvas><p class="status" aria-live="polite"></p><div class="pad"><button class="up" data-dir="up">↑</button><button class="left" data-dir="left">←</button><button class="down" data-dir="down">↓</button><button class="right" data-dir="right">→</button></div><button class="next">CONTINUAR HISTORIA</button></section></div>';
root.prepend(style);document.body.appendChild(root);
const intro=root.querySelector('.intro'),game=root.querySelector('.game'),canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d');
function bell(){try{audio ||= new (window.AudioContext||window.webkitAudioContext)();const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;osc.type='sine';osc.frequency.value=370;gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.14,now+.03);gain.gain.exponentialRampToValueAtTime(.0001,now+.65);osc.connect(gain);gain.connect(audio.destination);osc.start(now);osc.stop(now+.7)}catch(e){}}
function stop(){clockTimers.forEach(clearTimeout);clockTimers=[];clearInterval(stepTimer);stepTimer=null;}
function done(){if(finished)return;finished=true;stop();window.removeEventListener('keydown',keyDown,true);window.removeEventListener('message',onMiniMessage);root.remove();if(audio)audio.close().catch(()=>{});running=false;onComplete?.();}
function valid(x,y){return !!map[y]&&map[y][x]!==undefined&&map[y][x]!=='#';}
function draw(){
ctx.fillStyle='#080d11';ctx.fillRect(0,0,456,312);
for(let y=0;y<13;y++)for(let x=0;x<19;x++){if(map[y][x]==='#'){ctx.fillStyle='#263a56';ctx.fillRect(x*24+2,y*24+2,20,20);ctx.strokeStyle='#5e779c';ctx.strokeRect(x*24+4,y*24+4,16,16)}else if(dots.has(x+','+y)){ctx.fillStyle='#e2c482';ctx.fillRect(x*24+10,y*24+10,4,4)}}
ctx.fillStyle='#ffcb65';ctx.beginPath();ctx.arc(player[0]*24+12,player[1]*24+12,9,.35,Math.PI*1.65);ctx.lineTo(player[0]*24+12,player[1]*24+12);ctx.fill();
ctx.fillStyle='#a93644';ctx.fillRect(enemy[0]*24+5,enemy[1]*24+5,14,14);ctx.fillStyle='#fff';ctx.fillRect(enemy[0]*24+8,enemy[1]*24+9,3,4);ctx.fillRect(enemy[0]*24+14,enemy[1]*24+9,3,4);
root.querySelector('.status').textContent='FRAGMENTOS: '+dots.size+' · FLECHAS/WASD · ESC PARA SALTAR';
}
function tick(){if(stage!==1)return;steps++;
const nx=player[0]+move[0],ny=player[1]+move[1];if(valid(nx,ny)){player=[nx,ny];dots.delete(nx+','+ny);}
if(steps%3===0){const dirs=[[1,0],[-1,0],[0,1],[0,-1]].filter(([x,y])=>valid(enemy[0]+x,enemy[1]+y));dirs.sort((a,b)=>(Math.abs(enemy[0]+a[0]-player[0])+Math.abs(enemy[1]+a[1]-player[1]))-(Math.abs(enemy[0]+b[0]-player[0])+Math.abs(enemy[1]+b[1]-player[1])));let d=dirs[Math.random()<.25?Math.floor(Math.random()*dirs.length):0];if(d)enemy=[enemy[0]+d[0],enemy[1]+d[1]];}
if(player[0]===enemy[0]&&player[1]===enemy[1]){player=[1,1];enemy=[17,11];}
if(!dots.size){done();return;}draw();}
function onMiniMessage(event){if(event.origin!==location.origin||!event.data||event.data.night!==night)return;if(event.data.type==='DDT_NIGHT_MINIGAME_CONTINUE')done();}
function arcade(){if(stage!==0)return;stage=1;stop();intro.hidden=true;game.hidden=false;game.innerHTML='';const iframe=document.createElement('iframe');iframe.title='Cinta de la noche '+night+' — minijuego retro';iframe.src='night-minigames.html?embed=1&night='+encodeURIComponent(night);iframe.style.cssText='display:block;width:100%;height:min(78vh,730px);min-height:440px;background:#07080c;border:1px solid #6b2b29;';iframe.setAttribute('allow','autoplay');game.appendChild(iframe);const skip=document.createElement('button');skip.textContent='SALTAR MINIJUEGO · CONTINUAR HISTORIA';skip.style.margin='12px auto';skip.addEventListener('click',done);game.appendChild(skip);window.addEventListener('message',onMiniMessage);iframe.focus();}
function keyDown(e){if(finished)return;const dirs={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],a:[-1,0],s:[0,1],d:[1,0]};let k=e.key.toLowerCase();if(dirs[e.key]||dirs[k]||e.key==='Escape'||e.key==='Enter'||e.key===' '){e.preventDefault();e.stopImmediatePropagation();}if(e.key==='Escape')done();else if(stage===0&&(e.key==='Enter'||e.key===' '))arcade();else if(dirs[e.key]||dirs[k])move=dirs[e.key]||dirs[k];}
window.addEventListener('keydown',keyDown,true);
root.querySelector('.skip').addEventListener('click',arcade);
root.querySelector('.next').addEventListener('click',done);
root.querySelectorAll('[data-dir]').forEach(b=>b.addEventListener('click',()=>{move={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[b.dataset.dir]}));
for(let i=0;i<6;i++)clockTimers.push(setTimeout(bell,350+i*850));clockTimers.push(setTimeout(arcade,6000));
root.querySelector('.skip').focus();return true;
}
window.DDTNightFinale={start,isActive:()=>running};
})();