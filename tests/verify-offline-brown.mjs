import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
import path from 'node:path';

const archive=process.argv[2];
if(!archive) throw new Error('Usage: node tests/verify-offline-brown.mjs <offline-zip>');
const html=execFileSync('unzip',['-p',archive,'index.html'],{maxBuffer:140_000_000}).toString('utf8');
const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)]
  .filter(m=>!m[1].includes('src=')&&!m[1].includes('application/ld+json'));
console.log('Offline inline script blocks:',scripts.length);
assert.ok(scripts.length>=1,'No inline game scripts extracted');
for(const [i,s] of scripts.entries())new vm.Script(s[2],{filename:'offline:inline:'+i});
const source=html.indexOf('const artSources');
const v5=html.indexOf('Object.assign(artSources,{brownV5:');
const slots=html.indexOf('const slotsKey');
assert.ok(source>0 && v5>source && slots>v5,'Brown asset injection must be after the complete artSources object');
for(const key of [
  'underdesk-integration.js?v=5.1',
  'anuario-v321.js?v=322-imagefix',
  'night-finale-0600.js?v=7',
  'const sprite = tintSprite(character.id===2'
])assert.ok(html.includes(key),'Missing offline game mechanic: '+key);
const listing=execFileSync('unzip',['-Z1',archive],{encoding:'utf8'});
for(const f of [
  'underdesk/scene.html',
  'underdesk/brown-v5-rig.js',
  'underdesk/assets/brown_v5_frente.webp',
  'underdesk/assets/brown_v5_espalda.webp',
  'underdesk/assets/brown_v5_cabeza.webp',
])assert.ok(listing.includes(f),'Missing resource in offline archive: '+f);
console.log('PASS: offline JS parses, Brown assets are injected at a safe boundary, save and story scripts remain linked.');
