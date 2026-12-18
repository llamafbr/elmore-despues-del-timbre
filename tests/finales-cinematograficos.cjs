/* Test de regresión de los seis finales en Chromium. Ejecutar desde la raíz con
   npm install --no-save playwright; npx playwright install chromium; node tests/finales-cinematograficos.cjs */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const server = spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{stdio:'ignore'});
const base='http://127.0.0.1:8765/jugar.html';
async function main(){
  let browser;
  try {
    for(let i=0;i<60;i++){
      try { if((await fetch(base)).ok)break; } catch {}
      await new Promise(r=>setTimeout(r,200));
    }
    browser=await chromium.launch({headless:true});
    const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    await page.goto(base,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>typeof artReady!=='undefined'&&artReady,{},{timeout:90000});
    const expected={normal:6,bad:9,good:6,secret:6,truth:9,void:6};
    const counts=await page.evaluate(()=>Object.fromEntries(Object.entries(endings).map(([id,e])=>[id,e.scenes.length])));
    assert.deepEqual(counts,expected);
    const before=await page.evaluate(()=>{
      story.contract={signed:true,name:'Vigilante de prueba',welcomed:true};
      persistStory();return JSON.stringify(story);
    });
    let interactionCount=0,sceneCount=0;
    for(const [id,count] of Object.entries(expected)){
      await page.evaluate(id=>playFilm(endings[id].title,endings[id].scenes,()=>{},{}),id);
      for(let index=0;index<count;index++){
        const section=page.locator('.ddt-ending-film');
        await section.waitFor({state:'visible'});
        assert.equal(await page.evaluate(()=>film.index),index);
        const next=section.getByRole('button',{name:index===count-1?'Cerrar expediente':'Siguiente escena',exact:true});
        const action=section.locator('.ddt-ending-action');
        if(await action.count()){
          interactionCount++;
          assert.equal(await next.isDisabled(),true);
          if(await action.locator('.ddt-ending-camera-controls').count()){
            for(const number of ['01','02']){
              await action.getByRole('button',{name:'CAM '+number,exact:true}).click();
              assert.equal(await next.isDisabled(),true);
              assert.match(await action.locator('.ddt-ending-camera-status').textContent(),/Sin rastro/);
            }
            await action.getByRole('button',{name:'CAM 00',exact:true}).click();
            assert.match(await action.locator('.ddt-ending-camera-status').textContent(),/identificado/);
          }else{
            await action.locator('.ddt-ending-button').click();
          }
          assert.equal(await next.isEnabled(),true);
          assert.equal(await action.getAttribute('data-revealed'),'true');
          assert.equal(await section.locator('.ddt-ending-stage').getAttribute('data-revealed'),'true');
        }
        if(id==='bad'&&index===5) assert.match(await section.textContent(),/Vigilante de prueba/);
        sceneCount++;
        await next.click();
      }
      await page.locator('#lore-dialog').waitFor({state:'hidden'});
      assert.equal(await page.evaluate(()=>JSON.stringify(story)),before,'La reproducción del final no debe alterar la historia');
    }
    assert.equal(sceneCount,42);assert.equal(interactionCount,21);
    await page.evaluate(()=>playFilm(endings.bad.title,endings.bad.scenes,()=>{},{scene:{kind:'ending',night:6,id:'bad'}}));
    await page.locator('.ddt-ending-button').click();
    await page.getByRole('button',{name:'Siguiente escena',exact:true}).click();
    await page.locator('.ddt-ending-button').click();
    const saved=await page.evaluate(()=>readScene());
    assert.equal(saved.index,1);assert.equal(saved.endingRevealed,true);assert.deepEqual(saved.endingSeen,[0,1]);
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>typeof artReady!=='undefined'&&artReady,{},{timeout:90000});
    await page.evaluate(()=>resumeScene(readScene()));
    assert.equal(await page.locator('.ddt-ending-action').getAttribute('data-revealed'),'true');
    await page.getByRole('button',{name:'Escena anterior',exact:true}).click();
    assert.equal(await page.locator('.ddt-ending-action').getAttribute('data-revealed'),'true');
    await page.getByRole('button',{name:'Siguiente escena',exact:true}).click();
    assert.equal(await page.locator('.ddt-ending-action').getAttribute('data-revealed'),'true');
    assert.equal(await page.evaluate(()=>story.contract.name),'Vigilante de prueba');
    await page.setViewportSize({width:390,height:844});
    const mobile=await page.locator('.ddt-ending-action').evaluate(e=>e.scrollWidth<=e.clientWidth+2);
    assert.equal(mobile,true,'Sin desbordamiento horizontal en móvil');
    assert.deepEqual(errors,[]);
    console.log('OK: 42 escenas, 21 interacciones, CAM 01/02/00, navegación, guardado y reanudación, móvil y sin errores JS.');
  }finally{if(browser)await browser.close();server.kill();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
