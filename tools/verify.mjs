import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { offlineHTML } from './offline.mjs';

const { messages, detectLanguage } = createRequire(import.meta.url)('../locales.js');
const read = file => readFileSync(file,'utf8').replaceAll('\r\n','\n');

test('18 languages, complete labels and primary language fallback', () => {
  assert.equal(Object.keys(messages).length,18);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]),lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(),lang+' '+field);
    for (const [,field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field],field);
  }
  assert.equal(detectLanguage(['pl-PL','pt-BR']),'en');
  assert.equal(detectLanguage(['zh-Hant-CN']),'zh-TW');
  assert.equal(detectLanguage(['zh-Hans-HK']),'zh-CN');
  assert.equal(detectLanguage([], 'fr-CA'),'fr');
});

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  assert.equal(html,offlineHTML(),'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.ok(html.includes(read('version.js').trim()));
  assert.doesNotMatch(html, /(?:href|src)\s*=(?!"data:image\/webp;base64,)|goatcounter|google-site-verification/i);
  assert.doesNotMatch(read('style.css'),/@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline.html" download=/);
});

test('globe and camp lamp are embedded in the standalone copy', () => {
  const html = read('offline.html');
  for (const model of ['crystal','camp']) {
    const encoded = readFileSync('lamps/'+model+'.webp').toString('base64');
    assert.ok(html.includes('id="art-'+model+'" src="data:image/webp;base64,'+encoded+'"'));
  }
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {document:{
    addEventListener(type,fn) { if (type==='keydown') keydown=fn; },
    getElementById(id) { assert.equal(id,'offline');return {click(){calls++;}}; }
  }});
  for (const [ctrlKey,metaKey] of [[false,true],[true,false],[false,false]]) {
    keydown({ctrlKey,metaKey,key:'s',cancelable:true,preventDefault(){}});
  }
  assert.equal(calls,2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = {registration:{scope:'https://example.org/project/'},addEventListener(){}};
  runInNewContext(read('sw.js')+'\nfor (const f of files) seen.add(f);',
    { self, seen:files, importScripts(){}, RELEASE:'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [,url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url),url);
  const manifest=JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope,'./');
  assert.equal(manifest.start_url,'./');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

const { restore, timeLeft, drawLamp, finishes } = createRequire(import.meta.url)('../lamp.js');

test('gentle first light and safe defaults for invalid settings', () => {
  const defaults = {on:true, model:'opal', color:'warm', brightness:55, end:0};
  assert.deepEqual(restore(null, 1000), defaults);
  assert.deepEqual(restore({color:'constructor',brightness:101,end:'bad'}, 1000), defaults);
  assert.deepEqual(restore({color:['cool'],brightness:0}, 1000), defaults);
});

test('a deadline survives reload and expires even while the page was asleep', () => {
  const running = {on:true, model:'moon', color:'amber', brightness:1, end:10000};
  assert.deepEqual(restore(running, 9999), running);
  const off = {...running, on:false, end:0};
  assert.deepEqual(restore(running, 10000), off);
  assert.deepEqual(restore(running, 30000), off);
  assert.deepEqual(restore({...running, on:false}, 5000), off);
  assert.deepEqual(restore(off, 5000), off);
});

test('remaining minutes and seconds use the deadline and round up', () => {
  assert.equal(timeLeft(7200000,0),'120:00');
  assert.equal(timeLeft(60000,1),'1:00');
  assert.equal(timeLeft(60000,1000),'0:59');
  assert.equal(timeLeft(60000,59999),'0:01');
  assert.equal(timeLeft(60000,65000),'0:00');
});

test('all four lamps have distinct light, a base and transparent corners', () => {
  const colors = new Set();
  for (const key of Object.keys(finishes)) {
    const data = new Uint8ClampedArray(100*92*4);
    drawLamp(data,100,92,key);
    assert.equal(data[3],0);
    assert.equal(data[4*8050+3],255);
    assert.equal(data[4*4050+3],255);
    colors.add(data.slice(4*4050,4*4050+3).join(','));
  }
  assert.equal(colors.size,4);
});

test('lamp styles are localized and older settings retain their light', () => {
  const {bases} = createRequire(import.meta.url)('../lamp.js');
  assert.equal(restore({color:'amber',brightness:18}, 0).model,'opal');
  assert.equal(restore({model:'toString'}, 0).model,'opal');
  assert.equal(Object.keys(bases).length,19);
  for (const key of Object.keys(bases)) {
    assert.equal(restore({model:key}, 0).model,key);
    for (const t of Object.values(messages)) assert.ok(t[key]?.trim());
  }
});

test('retired arch falls back to opal and keeps the saved settings', () => {
  const saved = {model:'arch',on:true,brightness:27,color:'amber',end:1234};
  assert.deepEqual(restore(saved,10),{...saved,model:'opal'});
  for (const t of Object.values(messages)) assert.ok(!Object.hasOwn(t,'arch'));
});

test('flame tip moves to both sides smoothly within the glass', () => {
  const {flamePose} = runInNewContext(read('shades.js') + '\n({flamePose})');
  let left = 0, right = 0;
  let prior = flamePose(0);
  for (let i=1; i<=1500; i++) {
    const p = flamePose(i/25);
    assert.ok(p.height >= 244 && p.height <= 282);
    assert.ok(Math.abs(p.lean) < 70 && Math.abs(p.bend) < 20);
    assert.ok(Math.abs(prior.lean-p.lean) < 20);
    left = Math.min(left,p.lean);
    right = Math.max(right,p.lean);
    prior=p;
  }
  assert.ok(left < -25 && right > 25);
});
