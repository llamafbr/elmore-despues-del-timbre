import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const game=fs.readFileSync('jugar.html','utf8');
const manifest=JSON.parse(fs.readFileSync('visual-renewal/assets.json','utf8'));
const yearbook=fs.readFileSync('anuario-v321.js','utf8');
const site=fs.readFileSync('index.html','utf8');
for(const [id,name] of [[5,'anais'],[6,'nicole'],[7,'richard']]){
  const asset='cast-early-access/'+name+'-early-access.webp';
  assert.equal(manifest['actor'+id],asset);
  assert.ok(game.includes('"actor'+id+'":"visual-renewal/'+asset+'"'));
  assert.ok(!game.includes('"actor'+id+'":"visual-renewal/actor'+id+'.webp"'));
  const bytes=fs.readFileSync('visual-renewal/'+asset);
  assert.equal(bytes.subarray(0,4).toString(),'RIFF');
  assert.equal(bytes.subarray(8,12).toString(),'WEBP');
  assert.ok(site.includes('visual-renewal/'+asset));
  assert.ok(yearbook.includes(id+":'"+name+"-early-access.webp'"));
}
for(const match of game.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)){
  if(!match[1].includes('src=')&&!match[1].includes('application/ld+json'))new vm.Script(match[2]);
}
const marker='(function(root,factory){const api=factory();';
const start=game.indexOf(marker);
const finish=game.indexOf('/* Only presentation.',start);
assert.ok(start>=0&&finish>start);
const motion={};vm.runInNewContext(game.slice(start,finish),motion);
for(const room of [0,1,2,3,6,7,8,9,10,11,12,13,14]){
  const pose=(id,time,motionData)=>motion.DDTMotion.pose({actor:{id,room,motion:motionData},room,time});
  for(const time of [0,.5,1,2]){
    const move={from:0,to:room,start:0,duration:1.4,kind:'walk'};
    const a=pose(5,time,move),adult=pose(6,time,move);
    // Different profiles advance at different speeds; compare at each actor's own depth.
    const size=motion.DDTMotion.rooms[room].anchor[2];
    const expected=p=>size*(.49+.51*p.depth);
    assert.ok(Math.abs(a.height/expected(a)-.65)<1e-8,'Anais debe conservar su escala infantil a cualquier profundidad');
    assert.ok(Math.abs(adult.height/expected(adult)-1)<1e-8,'La escala adulta no debe cambiar');
  }
}
const office=id=>motion.DDTMotion.pose({actor:{id,room:5},room:4,time:1,office:true});
assert.ok(Math.abs(office(5).height/office(6).height-.65)<1e-8);
assert.equal(office(5).feet,office(6).feet);
console.log('PASS: modelos oficiales, sintaxis, anuario y escala infantil en CCTV y oficina.');
