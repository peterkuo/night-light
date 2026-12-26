import './history.test.mjs';
import { homeFiles } from './home.mjs';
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

test('Pages language links and sitemap cover every entry and stay out of the download', () => {
  const root = 'https://peterkuo.github.io/night-light/';
  const expected = [root,...Object.keys(messages).map(code=>root+'?lang='+code)];
  const links = [...read('index.html').matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)];
  assert.deepEqual(links.map(m=>m[2]),expected);
  assert.deepEqual(links.map(m=>m[1]),['x-default',...Object.keys(messages).map(code=>
    ({'zh-TW':'zh-Hant','zh-CN':'zh-Hans'})[code] || code)]);
  assert.deepEqual([...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]),expected);
  assert.ok(!read('offline.html').includes(root));
});

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  const moreAppsTag = '<a id="moreApps" href="https://peterkuo.github.io/webApps/" target="_blank" rel="noopener noreferrer" data-text="moreApps">View more apps by TaiOne ↗</a>';
  assert.equal(html,offlineHTML(),'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.ok(html.includes(read('version.js').trim()));
  assert.ok(read('index.html').includes(moreAppsTag), 'index.html missing R042 #moreApps link');
  assert.ok(html.includes(moreAppsTag), 'offline.html missing R042 #moreApps link');
  assert.doesNotMatch(html.replace(moreAppsTag, ''), /(?:href|src)\s*=(?!"data:image\/webp;base64,)|goatcounter|google-site-verification/i);
  assert.doesNotMatch(read('style.css'),/@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline.html" download=/);
  for (const [lang, t] of Object.entries(messages)) {
    assert.ok(t.moreApps?.includes('TaiOne'), lang + ' moreApps');
    assert.ok(t.moreAppsLabel?.includes('TaiOne'), lang + ' moreAppsLabel');
  }
});

test('R042 header displays pure-text version and by TaiOne on one line', () => {
  for (const file of ['index.html', 'offline.html']) {
    const html = read(file);
    assert.match(html, /<header\b[^>]*>[\s\S]*?<span class="build" dir="ltr"><small id="version"><\/small> <span class="byline">by TaiOne<\/span><\/span>/);
  }
});

test('R053 share button sits at the top of Help and is localized in all 18 languages', () => {
  const html = read('index.html');
  assert.match(html, /<dialog id="info"[\s\S]*?<\/form>[\s\S]*?id="share"[\s\S]*?data-text="usage"/);
  assert.doesNotMatch(read('offline.html'), /id="share"/);
  for (const [lang, t] of Object.entries(messages)) {
    for (const key of ['share', 'shared', 'shareCopied']) assert.ok(t[key]?.trim(), lang + ' ' + key);
  }
});

test('R034 Help paragraphs highlight key actions with balanced bold markers across 18 languages', () => {
  const fields = ['usage', 'controlsHelp', 'limit', 'updates', 'downloadHelp', 'fixedVersion', 'installApple', 'installAndroid'];
  for (const [lang, t] of Object.entries(messages)) {
    for (const field of fields) {
      const text = t[field];
      const marks = text.match(/\*\*/g) || [];
      assert.ok(marks.length >= 2 && marks.length % 2 === 0, `${lang}.${field} missing or unbalanced bold: ${text}`);
    }
  }
});

test('R037 from=webApps routes to browser cache without touching installed cache and cleans URL', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), { self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => version(online) });
  let result;
  events.fetch({
    request: { url: scope + '?from=webApps&lang=zh-TW', mode: 'navigate', method: 'GET' },
    respondWith(p) { result = p; }
  });
  const html = await (await result).text();
  assert.match(html, /__fromDirectory=true/);
  assert.match(html, /delete\("from"\)/);
  assert.match(html, /__assets=browser.*2$/);
  assert.deepEqual(state, { manual: 1, browser: 2 });
});

test('all selectable lights are embedded and manual updates stay web only', () => {
  const {bases} = createRequire(import.meta.url)('../lamp.js');
  const html = read('offline.html');
  assert.doesNotMatch(html,/id="update"|id="updateStatus"|check-and-update/);
  for (const model of Object.keys(bases)) {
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
  const defaults = {on:true, blackBackground:true, model:'opal', color:'warm', brightness:55, end:0};
  assert.deepEqual(restore(null, 1000), defaults);
  assert.deepEqual(restore({color:'constructor',brightness:101,end:'bad'}, 1000), defaults);
  assert.deepEqual(restore({color:['cool'],brightness:0}, 1000), defaults);
});

test('black background is the default before and after settings load', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.background_color,'#000000');
  assert.equal(manifest.theme_color,'#000000');
  const html = read('index.html');
  assert.match(html,/<html [^>]*class="black"/);
  assert.match(html,/name="theme-color" content="#000000"/);
  assert.match(html,/id="blackBackground" [^>]*aria-checked="true"/);
  for (const value of [undefined, null, 0, 1, 'false', 'true']) {
    assert.equal(restore({blackBackground:value}, 0).blackBackground,true);
  }
});

test('both background choices survive lamp changes and timer expiry', () => {
  for (const model of Object.keys(createRequire(import.meta.url)('../lamp.js').bases)) {
    for (const blackBackground of [true,false]) {
      const saved = {model,blackBackground,color:'cream',brightness:29,on:true,end:6000};
      assert.deepEqual(restore(saved,5000),saved);
      assert.deepEqual(restore(saved,6000),{...saved,on:false,end:0});
    }
  }
});

test('a deadline survives reload and expires even while the page was asleep', () => {
  const running = {on:true, blackBackground:true, model:'moon', color:'amber', brightness:1, end:10000};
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

test('the fallback lamp has four tints, a base and transparent corners', () => {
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
  assert.equal(Object.keys(bases).length,20);
  for (const key of Object.keys(bases)) {
    assert.equal(restore({model:key}, 0).model,key);
    for (const t of Object.values(messages)) assert.ok(t[key]?.trim());
  }
});

test('retired arch falls back to opal and keeps the saved settings', () => {
  const saved = {model:'arch',on:true,brightness:27,color:'amber',end:1234};
  assert.deepEqual(restore(saved,10),{...saved,blackBackground:true,model:'opal'});
  for (const t of Object.values(messages)) assert.ok(!Object.hasOwn(t,'arch'));
});

test('only black mode hides controls, with a fresh delay after input or closing settings', () => {
  const app = read('app.js');
  const code = app.slice(app.indexOf('let hideControls;'), app.indexOf("el('settings').onclick"));
  const events = {};
  const listen = (type,fn) => { events[type] = fn; };
  const panel = {open:false, addEventListener:listen};
  const classes = new Set();
  const document = {hidden:false, addEventListener:listen, body:{classList:{
    add:key=>classes.add(key), remove:key=>classes.delete(key)
  }}};
  const state = {blackBackground:true, on:true, end:123456};
  const timers = new Set();
  const show = runInNewContext(code+'\nshowControls', {
    document, panel, state,
    clearTimeout:id=>timers.delete(id),
    setTimeout(fn,ms) { assert.equal(ms,3000); timers.add(fn); return fn; }
  });
  show();
  for (const event of ['pointerdown','pointermove','keydown']) {
    assert.equal(timers.size,1);
    const [hide] = timers;
    hide();
    assert.ok(classes.has('controls-idle'));
    events[event]();
    assert.ok(!classes.has('controls-idle'));
    assert.ok(!timers.has(hide));
  }
  panel.open = true;
  show();
  assert.equal(timers.size,0);
  panel.open = false;
  events.close();
  assert.equal(timers.size,1);
  document.hidden = true;
  show();
  assert.equal(timers.size,0);
  document.hidden = false;
  state.blackBackground = false;
  events.close();
  assert.equal(timers.size,0);
  assert.deepEqual(state,{blackBackground:false,on:true,end:123456});
});

test('fireplace playback can override reduced motion without enabling other lamps', () => {
  const app = read('app.js');
  const controller = app.slice(app.indexOf("const flame = el("),app.indexOf("function showNotice()"));
  const state = {model:'fireplace', on:true};
  const storage = new Map();
  const media = {matches:true, addEventListener(type,fn){ this.change=fn; }};
  const document = {hidden:false};
  const button = {classList:{toggle(){}},setAttribute(){}};
  const canvas = {getContext:()=>({clearRect(){},save(){},scale(){},restore(){}})};
  let next, time;
  function load() {
    next = null;
    return runInNewContext(controller+'\nsyncFire(); syncFire', {
      state, document, t:messages.en, matchMedia:()=>media,
      el:id=>id==='motion' ? button : id==='flame' ? canvas : {naturalWidth:100},
      flames:{fireplace:(_,t)=>{time=t;}, candle(){}, votive(){}},
      localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
      performance:{now:()=>0},
      requestAnimationFrame(fn){ next=fn; return 1; },
      cancelAnimationFrame(){ next=null; }
    });
  }
  load();
  assert.equal(next,null);
  assert.equal(button.title,messages.en.playFire);
  button.onclick();
  next(200);
  assert.equal(time,.2);
  assert.equal(button.title,messages.en.pauseFire);
  const sync = load();
  next(400);
  assert.equal(time,.4);
  for (const model of ['candle','votive','moon','fireplace']) {
    state.model=model;
    sync();
    assert.equal(!!next,model==='fireplace');
    assert.equal(button.hidden,model==='moon');
  }
  document.hidden=true;
  sync();
  assert.equal(next,null);
  document.hidden=false;
  sync();
  next(700);
  button.onclick();
  assert.equal(next,null);
  assert.equal(time,1.1);
  assert.equal(storage.size,0);
  media.matches=false;
  media.change();
  assert.ok(next);
  state.on=false;
  sync();
  assert.equal(next,null);
});

test('flame tip moves to both sides smoothly within the glass', () => {
  const {flamePose} = runInNewContext(read('shades.js') + '\n({flamePose})');
  let left = 0, right = 0;
  let prior = flamePose(0);
  for (let i=1; i<=1500; i++) {
    const p = flamePose(i/25);
    assert.ok(p.height >= 244 && p.height <= 282);
    assert.ok(Math.abs(p.lean) < 70 && Math.abs(p.bend) < 20);
    assert.ok(Math.abs(prior.lean-p.lean) < 6);
    left = Math.min(left,p.lean);
    right = Math.max(right,p.lean);
    prior=p;
  }
  assert.ok(left < -25 && right > 25);
});

test('round votive sways around two thirds of the full glass height', () => {
  const {bowl,bowlTip,flamePose,silhouettes}=runInNewContext(
    read('shades.js') + '\n({bowl,bowlTip,flamePose,silhouettes})'
  );
  const [left,top,right,bottom]=silhouettes.votive;
  const height=(bottom-top)*980/(right-left);
  assert.ok(Math.abs(bowl.bottom-bowl.top-height)<1);
  let total=0;
  for(let i=0;i<1500;i++) {
    const ratio=(915-bowlTip(flamePose(i/25).height))/height;
    assert.ok(Math.abs(ratio-2/3)<.017);
    total+=ratio;
  }
  assert.ok(Math.abs(total/1500-2/3)<.001);
});

test('Help distinguishes installed and browser updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking','latest','updated','updateFailed','checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.match(messages['zh-TW'].fixedVersion, /即使連網也不會自動更新/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true,false]) {
    const link = {href:'./offline.html'};
    const urls = [];
    runInNewContext(read('version.js')+'\n'+read('download.js'), {
      document:{getElementById:()=>link,addEventListener(){}},
      installedMode:true, window:{caches:{}}, navigator:{serviceWorker:{ready:Promise.resolve({scope:'https://example.org/app/'})}},
      caches:{match:async (url, options) => {
        assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
        return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
      }},
      URL:{createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; }}
    });
    // Reading a multi-megabyte Blob can span several turns of the event loop.
    for (let i=0; i<100 && match && !urls.length; i++) {
      await new Promise(resolve => setTimeout(resolve,10));
    }
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match:async () => version(installed),
    addAll:async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {registration:{scope:'https://example.org/app/'},
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting(){}, clients:{claim(){}}};
  runInNewContext(read('sw.js'), {self, Request:class {},
    caches:{open:async () => cache, keys:async () => ['webapp:https://example.org/other/:manual']},
    fetch:async url => { calls.push(url); return version(online); }});
  let ready;
  const event = {waitUntil(p) { ready = p; }, ports:[{postMessage:n => replies.push(n)}]};
  for (const stage of ['install','activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2,3,4]) {
    events.message({...event, data:'check-and-update'});
    await ready;
  }
  assert.deepEqual(calls,['./version.js','./version.js','install','./version.js','install']);
  assert.deepEqual(replies,[2,3,null]);
  assert.equal(installed,3);
});

test('light groups stay adjacent and each image has measured bounds', () => {
  const {bases} = createRequire(import.meta.url)('../lamp.js');
  const bounds = runInNewContext(read('shades.js')+'\nsilhouettes');
  const ids = Object.keys(bases);
  assert.deepEqual(Object.keys(bounds),ids);
  assert.deepEqual(ids, [
    'opal', 'paper', 'linen', 'mushroom', 'stones',
    'edison', 'lantern', 'votive', 'candle', 'fireplace',
    'oldhouse', 'cabin', 'crystal', 'moon', 'crescent',
    'bunny', 'cat', 'bear', 'ghost', 'toast'
  ]);
  for (const lang of Object.values(messages)) assert.ok(!Object.hasOwn(lang,'camp'));
  const {restore} = createRequire(import.meta.url)('../lamp.js');
  const old = {model:'camp',on:true,brightness:23,color:'cream',end:500};
  assert.deepEqual(restore(old,10), {...old,blackBackground:true,model:'opal'});
  for(const [l,t,r,b] of Object.values(bounds)) assert.ok(l>=0 && t>=0 && r>l && b>t);
});

test('tall candle measures wax and flame from the inside floor to the rim', () => {
  const {candleGlass, candleTip, flamePose, drawCandleGlass} = runInNewContext(
    read('shades.js') + '\n({candleGlass, candleTip, flamePose, drawCandleGlass})'
  );
  const {floor, rim, pool, wick} = candleGlass;
  const level = y => (floor-y)/(floor-rim);
  assert.ok(0 < rim && rim < wick && wick < pool && pool < floor && floor < 915);
  // The photo's wax edge and wick base must land on the same levels at any size.
  for (const height of [92, 773, 1030]) {
    const rows = new Map();
    const ctx = {canvas:{height}, drawImage(image,x,sy,w,h,dx,dy) { rows.set(sy,dy); }};
    const scale = 900/(1235-17);
    drawCandleGlass(ctx,{naturalWidth:1254,naturalHeight:1254},0,915-1235*scale,scale);
    for (const [row,target] of [[72,1],[680,.4],[829,.3],[1076,0]]) {
      assert.ok(Math.abs(level(rows.get(row))-target)*(floor-rim)*height/920 <= .501);
    }
  }
  let sum = 0;
  for (let i=0; i<1500; i++) {
    const tip = level(candleTip(flamePose(i/25).height));
    assert.ok(tip > .78 && tip < .82);
    sum += tip;
  }
  assert.ok(Math.abs(sum/1500-.8) < .001);
});

test('hearth ash drifts above the arch, cools and fades between flights', () => {
  const {ashFlight, ashCount} = runInNewContext(
    read('shades.js') + '\n({ashFlight, ashCount})'
  );
  let overArch = 0, inFirebox = 0;
  for (let i=0; i<ashCount; i++) {
    let prior = ashFlight(i,0,0), highest = prior.y;
    for (let frame=1; frame<=150; frame++) {
      const t = frame/25;
      const p = ashFlight(i,t,Math.sin(t));
      assert.ok(p.x > 0 && p.x < 1000 && p.y > 0 && p.y < 680);
      assert.ok(p.alpha >= 0 && p.alpha <= 1 && p.hot >= 0 && p.hot <= 1);
      if (p.y > prior.y + 100) {
        assert.ok(prior.alpha < .08 && p.alpha < .08);
      } else {
        assert.ok(p.hot <= prior.hot && Math.abs(p.x-prior.x) < 25);
      }
      if (p.alpha > .25) highest = Math.min(highest,p.y);
      prior = p;
    }
    if (highest < 280) overArch++;
    if (highest > 300) inFirebox++;
  }
  assert.ok(overArch > 0 && inFirebox > 0);
});

test('small ash and occasional glowing cinders drift past the arch and fade', () => {
  const {ashCount, ashFlight, cinderFlight} = runInNewContext(
    read('shades.js') + '\n({ashCount, ashFlight, cinderFlight})'
  );
  for (let i=0;i<ashCount;i++) assert.ok(ashFlight(i,0,0).size < 3.3);
  const sizes = new Set();
  for (let cycle=0;cycle<10;cycle++) {
    let count=0;
    for (let i=0;i<3;i++) {
      let previous=0, cooling=false, overArch=false;
      for (let frame=0;frame<200;frame++) {
        const p=cinderFlight(i,cycle*8+frame/25);
        const glow=p?.glow ?? 0;
        assert.ok(glow >= 0 && glow <= 1);
        assert.ok(Math.abs(glow-previous) < .07);
        if (glow < previous) cooling=true;
        if (cooling) assert.ok(glow <= previous);
        if (glow > .2 && p.y < 280) overArch=true;
        previous=glow;
      }
      assert.equal(previous,0);
      if (cooling) {
        assert.ok(overArch);
        count++;
      }
    }
    sizes.add(count);
  }
  assert.deepEqual([...sizes].sort(),[2,3]);
});

test('pink salt replaces pebbles without resetting an existing lamp or timer', () => {
  const saved = {model:'stones', blackBackground:true, on:true, brightness:27, color:'amber', end:1234};
  assert.deepEqual(restore(saved,10),saved);
  assert.equal(messages.en.stones,'Pink salt lamp');
  assert.equal(messages['zh-TW'].stones,'玫瑰鹽燈');
});

test('all localized install files match the directory and are cached', () => {
  const worker = read('sw.js');
  for (const [file, contents] of Object.entries(homeFiles())) {
    assert.equal(read(file), contents, file);
    assert.ok(worker.includes("'./" + file + "'"), file);
  }
});

test('browser launches advance independently from installed windows, including offline retries',async()=>{
  const scope='https://example.org/app/';
  const events={}, state={manual:1,browser:1};
  let online=2, checks=0, broken=false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key=>({
      match:async()=>version(state[mode(key)]),
      addAll:async()=>{if(broken)throw Error('offline');state[mode(key)]=online;}
    }),
    match:async(file,{cacheName})=>new Response('<head></head><script src="./app.js"></script>'+state[mode(cacheName)])
  };
  const self={registration:{scope},addEventListener(k,fn){events[k]=fn;}};
  runInNewContext(read('sw.js'),{self,caches,Request:class {}, Response,URL,setTimeout,clearTimeout,
    fetch:async()=>{checks++;return version(online);}});
  async function open(search){
    let result;
    events.fetch({request:{url:scope+search,mode:'navigate',method:'GET'},respondWith(p){result=p;}});
    return (await result).text();
  }
  assert.match(await open('?lang=ja'),/navigator.standalone/);
  assert.match(await open('?__launch=installed'),/__assets=installed.*1$/);
  assert.equal(checks,0);
  assert.match(await open('?__launch=browser'),/__assets=browser.*2$/);
  assert.equal(checks,1);
  online=3;broken=true;
  assert.match(await open('?__launch=browser'),/__assets=browser.*2$/);
  assert.equal(checks,2);
  broken=false;
  assert.match(await open('?__launch=installed'),/__assets=installed.*1$/);
  assert.equal(checks,2);
  assert.match(await open('?__launch=browser'),/__assets=browser.*3$/);
  assert.deepEqual(state,{manual:1,browser:3});
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/night-light/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location:new URL(url), navigator:{onLine:online}, window:{self,top:frame ? {} : self},
      document, fetch:(u,options) => { hits.push([new URL(u),options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length,0);
    document.visibilityState = 'visible';
    for (let i=0; i<2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=ja&room=private#private','index.html']) {
    const hits = simulate(entry+suffix);
    assert.equal(hits.length,1);
    const [[u,options]] = hits;
    assert.equal(u.origin+u.pathname,'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()],['p','t','rnd']);
    assert.equal(u.searchParams.get('p'),'/night-light/');
    assert.equal(u.searchParams.get('t'),'night-light');
    assert.equal(options.credentials,'omit');
    assert.equal(options.referrerPolicy,'origin');
  }
  for (const addr of ['file:///night-light/index.html','http://localhost/night-light/',
    'https://example.org/night-light/',entry+'other.html',entry+'offline.html',entry+'nested/']) {
    assert.equal(simulate(addr).length,0);
  }
  assert.equal(simulate(entry,false).length,0);
  assert.equal(simulate(entry,true,true).length,0);
});

test('R2 spec: Open Graph tags, design tokens, reduced motion, 1.8s toast, schemaVersion & escape hatch', () => {
  const index = read('index.html');
  const offline = read('offline.html');
  const css = read('style.css');
  const app = read('app.js');
  const site = read('site.js');
  for (const prop of ['og:type', 'og:title', 'og:description']) {
    assert.match(index, new RegExp(`property="${prop}"`), prop);
  }
  assert.match(index, /property="og:url" content="https:\/\/peterkuo\.github\.io\/night-light\/"/);
  assert.match(index, /property="og:image" content="https:\/\/peterkuo\.github\.io\/night-light\/icons\/app-512\.png"/);
  assert.ok(!offline.includes('og:url') && !offline.includes('og:image'), 'offline.html must exclude hosted OG URLs');
  for (const token of ['--bg:', '--surface:', '--ink:', '--accent:', '--line:', '--radius:', '--tap-min: 44px']) {
    assert.ok(css.includes(token), 'missing CSS token ' + token);
  }
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?animation-duration:\s*0\.01ms !important/);
  assert.match(site, /fadeTimer = setTimeout\([\s\S]*?,\s*1800\)/, 'share toast should auto-fade around 1.8s');
  assert.match(css, /#shareStatus\.toast\s*\{[\s\S]*?position:\s*fixed/);
  assert.match(app, /schemaVersion:\s*STORAGE_SCHEMA_VERSION/);
  assert.match(app, /event\.key === '\?'/);
  assert.match(app, /addEventListener\('error',\s*showErrorRecovery\)/);
  assert.match(app, /addEventListener\('unhandledrejection',\s*showErrorRecovery\)/);
  assert.doesNotMatch(app, /localStorage\.clear\(/);
});

test('v016 REVIEW fixes: smooth flame fadeout, 45s sunset fade, undo cleared timer, inline sleep drawer, drag/keys & compact Help', () => {
  const index = read('index.html');
  const offline = read('offline.html');
  const css = read('style.css');
  const app = read('app.js');
  // 1. Flame fadeout keeps canvas visible during CSS fade instead of 0ms hidden flip.
  assert.match(css, /\.off #flame\s*\{\s*opacity:\s*0/);
  assert.match(app, /function scheduleHideFlame\(\)/);
  // 2. 45s sunset fade before timer expiry.
  assert.match(app, /const FADE_WINDOW = 45000;/);
  assert.match(app, /function fadeFactor\(now = Date\.now\(\)\)/);
  // 3. Undo toast when manually turning off a timed lamp.
  assert.match(index, /id="undoToast"[\s\S]*?id="undoTimer"/);
  assert.match(offline, /id="undoToast"[\s\S]*?id="undoTimer"/);
  assert.match(app, /function showUndoToast\(endTime\)/);
  // 4. Inline sleep drawer replaces nested #sleep dialog; vertical drag & arrow keys present.
  assert.doesNotMatch(index, /<dialog id="sleep"/);
  assert.match(index, /id="sleepDrawer"[\s\S]*?id="durations"[\s\S]*?id="cancel"/);
  assert.match(app, /event\.key === 'ArrowUp' \|\| event\.key === 'ArrowDown'/);
  assert.match(app, /event\.key === 'ArrowLeft' \|\| event\.key === 'ArrowRight'/);
  // 5. Animated flame badges on thumbnails, compact Help details, and 18-language keys.
  assert.match(app, /badge\.setAttribute\('class', 'flame-badge'\)/);
  assert.match(index, /<details id="offlineDetails">[\s\S]*?data-text="offlineAndVersions"[\s\S]*?id="versions"/);
  for (const [lang, t] of Object.entries(messages)) {
    assert.ok(t.timerClearedUndo?.trim(), lang + ' timerClearedUndo');
    assert.ok(t.offlineAndVersions?.trim(), lang + ' offlineAndVersions');
  }
});
