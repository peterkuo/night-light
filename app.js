'use strict';

const el = id => document.getElementById(id);
const storageKey = 'webNightLight.language';
const lampKey = 'webNightLight.lamp';
const STORAGE_SCHEMA_VERSION = 1;
const language = el('language');
const dimmer = el('brightness');
const blackBackground = el('blackBackground');
const themeColor = document.querySelector('meta[name="theme-color"]');
const roomColor = '#191411';
const lamp = el('lamp');
const timer = el('timer');
const sleep = el('sleep');
const canvas = el('glass');
const panel = el('panel');
const models = el('models');
canvas.width = Math.min(1120, Math.max(840, Math.round(canvas.clientWidth * devicePixelRatio)));
canvas.height = Math.round(canvas.width * .92);
drawTable(el('grain'));
let painted;
let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
let saved;
try {
  choice ||= matchLanguage(localStorage.getItem(storageKey));
} catch {}
try {
  const raw = localStorage.getItem(lampKey);
  if (raw) {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) saved = parsed;
    else localStorage.removeItem(lampKey);
  }
} catch {
  try { localStorage.removeItem(lampKey); } catch {}
}

const state = restore(saved, Date.now());
let t, interval, sentinel, pending = false, unavailable = false;

// Reuse one overlay for moving flames and reflected light.
const flame = el('flame');
const fire = flame.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const motion = el('motion');
const motionKey = 'webNightLight.motion.';
const overrides = new Map();
for (const model of Object.keys(flames)) {
  try {
    const value = localStorage.getItem(motionKey + model);
    if (value === 'play' || value === 'pause') overrides.set(model, value === 'play');
  } catch {}
}
let frame = 0, lastPaint = 0, fireTime = 0;

function playing() {
  return overrides.get(state.model) ?? !still.matches;
}

function updateMotionButton() {
  motion.hidden = !Object.hasOwn(flames, state.model);
  motion.classList.toggle('playing', playing());
  motion.title = playing() ? t.pauseFire : t.playFire;
  motion.setAttribute('aria-label', motion.title);
}

motion.onclick = () => {
  const model = state.model;
  const play = !playing();
  // Toggling back to the system default clears this lamp's override.
  if (play === !still.matches) overrides.delete(model);
  else overrides.set(model, play);
  try {
    if (overrides.has(model)) localStorage.setItem(motionKey + model, play ? 'play' : 'pause');
    else localStorage.removeItem(motionKey + model);
  } catch {}
  if (play && !state.on) setPower(true);
  else syncFire();
};

function renderFire(time) {
  fire.clearRect(0,0,flame.width,flame.height);
  fire.save();
  fire.scale(flame.width/1000,flame.height/1100);
  flames[state.model](fire,time,state.color,state.blackBackground);
  fire.restore();
}

function animateFire(now) {
  if (now-lastPaint >= 1000/25) {
    fireTime += (now-lastPaint)/1000;
    renderFire(fireTime);
    lastPaint = now;
  }
  frame = requestAnimationFrame(animateFire);
}

function syncFire() {
  const animated = Object.hasOwn(flames,state.model);
  const active = state.on && animated && el('art-'+state.model).naturalWidth && !document.hidden;
  flame.hidden = !active;
  updateMotionButton();
  if (!active || !playing()) {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (active) renderFire(fireTime);
  } else {
    renderFire(fireTime);
    if (!frame) {
      lastPaint = performance.now();
      frame = requestAnimationFrame(animateFire);
    }
  }
}
still.addEventListener('change',syncFire);

function showNotice() {
  const message = state.on && unavailable ? t.warning : '';
  for (const node of [el('notice'),el('wakeHelp')]) {
    if (node.textContent !== message) node.textContent = message;
  }
}

async function keepAwake() {
  const needed = () => state.on && !document.hidden;
  if (!needed()) {
    const old = sentinel;
    sentinel = null;
    if (old) await old.release().catch(() => {});
    return;
  }
  if (pending || sentinel) return;
  pending = true;
  try {
    const lock = await navigator.wakeLock.request('screen');
    if (!needed()) {
      await lock.release();
      return;
    }
    sentinel = lock;
    unavailable = lock.released;
    lock.addEventListener('release', () => {
      if (sentinel !== lock) return;
      sentinel = null;
      unavailable = true;
      showNotice();
    });
  } catch {
    unavailable = true;
  } finally {
    pending = false;
    showNotice();
  }
}

function tick() {
  const now = Date.now();
  if (state.end && state.end <= now) {
    setPower(false);
    return;
  }
  const text = state.end ? timeLeft(state.end, now) : t.timer;
  const label = timer.querySelector('span');
  if (label.textContent !== text) label.textContent = text;
  timer.setAttribute('aria-label', state.end ? t.sleep + ' ' + text : t.sleep);
  el('cancel').hidden = !state.end;
  timer.classList.toggle('active', !!state.end);
}

function paint() {
  const {on, brightness, color, model} = state;
  document.body.classList.toggle('off', !on);
  document.documentElement.classList.toggle('black', state.blackBackground);
  blackBackground.setAttribute('aria-checked', String(state.blackBackground));
  const theme = state.blackBackground ? '#000000' : roomColor;
  if (themeColor.content !== theme) themeColor.content = theme;
  lamp.setAttribute('aria-pressed', String(on));
  const key = color + model;
  if (painted !== key) {
    renderLamp(canvas,model,color,false);
    painted = key;
    lamp.dataset.model = model;
    lamp.style.setProperty('--base', bases[model] + '%');
    lamp.querySelector('.switch').hidden = model !== 'opal';
    el('modelName').textContent = t[model];
    for (const button of models.children) {
      button.setAttribute('aria-pressed', String(button.id === model));
    }
    for (const button of el('colors').children) {
      button.setAttribute('aria-pressed', String(button.id === color));
    }
    document.body.style.setProperty('--tint', finishes[color][0].join(' '));
  }
  syncFire();
  dimmer.value = brightness;
  dimmer.style.setProperty('--position', (brightness - 1) / 99 * 100 + '%');
  document.body.style.setProperty('--level', on ? brightness / 100 : 0);
  document.body.style.setProperty('--spread', 1 + Math.max(0, (brightness - 55) / 45) ** 2 * .65);
  document.body.style.setProperty('--intensity', on ? .14 + .86 * (1 - (1 - brightness / 100) ** 2.8) : .062);
  showNotice();
}

function commit() {
  try { localStorage.setItem(lampKey, JSON.stringify({ schemaVersion: STORAGE_SCHEMA_VERSION, ...state })); } catch {}
  paint();
  clearInterval(interval);
  if (state.end) interval = setInterval(tick, 500);
  tick();
  keepAwake();
}

function setPower(on) {
  state.on = on;
  if (!on) {
    state.end = 0;
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
  }
  commit();
}

for (const key of Object.keys(bases)) {
  const button = document.createElement('button');
  button.id = key;
  button.onclick = () => {
    state.model = key;
    setPower(true);
  };
  models.append(button);
}

// A saved style or a thumbnail can be painted before its image has loaded.
for (const image of document.querySelectorAll('img[id^="art-"]')) {
  const model = image.id.slice(4);
  const refresh = () => {
    if (state.model === model) renderLamp(canvas,model,state.color,false);
    const thumbnail = el(model).querySelector('canvas');
    if (thumbnail) renderLamp(thumbnail,model,'warm');
    if (state.model === model) syncFire();
  };
  image.addEventListener('load',refresh,{once:true});
  image.addEventListener('error',refresh,{once:true});
}

// Keep the gear's hit area and keyboard focus available when the light stands alone.
let hideControls;
function showControls() {
  clearTimeout(hideControls);
  document.body.classList.remove('controls-idle');
  if (!state.blackBackground || panel.open || document.hidden) return;
  hideControls = setTimeout(() => document.body.classList.add('controls-idle'), 3000);
}
for (const type of ['pointerdown', 'pointermove', 'keydown']) {
  document.addEventListener(type, showControls, {passive:true});
}
panel.addEventListener('close', showControls);

el('settings').onclick = () => {
  if (!models.querySelector('canvas')) {
    for (const button of models.children) {
      const miniature = document.createElement('canvas');
      miniature.width = 144;
      miniature.height = 132;
      miniature.setAttribute('aria-hidden','true');
      renderLamp(miniature,button.id,'warm');
      button.append(miniature);
    }
  }
  panel.showModal();
  showControls();
  panel.scrollTop = 0;
  const selected = el(state.model);
  models.scrollTop = selected.offsetTop - (models.clientHeight - selected.offsetHeight) / 2;
};
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function renderText(node, text) {
  if (!text || !text.includes('**')) {
    node.textContent = text;
    return;
  }
  node.replaceChildren();
  text.split(/\*\*([^*]+)\*\*/g).forEach((part, index) => {
    if (!part) return;
    if (index % 2 === 1) {
      const strong = document.createElement('strong');
      strong.textContent = part;
      node.append(strong);
    } else {
      node.append(part);
    }
  });
}

function translate() {
  const code = choice || detectLanguage(navigator.languages, navigator.language);
  t = messages[code];
  updateMotionButton();
  document.documentElement.lang = code;
  updateInstallName(code);
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['settings','language','help','lamp','brightness','colors', ...Object.keys(finishes), ...Object.keys(bases)]) {
    el(id).setAttribute('aria-label', t[id]);
  }
  el('modelName').textContent = t[state.model];
  for (const button of models.children) button.title = t[button.id];
  for (const button of document.querySelectorAll('.close')) button.setAttribute('aria-label', t.close);
  for (const node of document.querySelectorAll('[data-text]')) renderText(node, t[node.dataset.text]);
  el('moreApps').setAttribute('aria-label', t.moreAppsLabel);
  el('durations').replaceChildren();
  for (const minutes of [15, 30, 60, 120]) {
    const button = document.createElement('button');
    button.textContent = new Intl.NumberFormat(code, {style:'unit',unit:'minute'}).format(minutes);
    button.onclick = () => {
      state.end = Date.now() + minutes * 60000;
      sleep.close();
      setPower(true);
    };
    el('durations').append(button);
  }
  tick();
  showNotice();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null,'',url);
  }
  translate();
};
window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => el('info').showModal();
lamp.onclick = () => setPower(!state.on);
blackBackground.onclick = () => {
  state.blackBackground = !state.blackBackground;
  commit();
};
dimmer.oninput = () => {
  state.brightness = dimmer.valueAsNumber;
  if (state.on) paint();
  else setPower(true);
};
dimmer.onchange = commit;
for (const button of el('colors').children) {
  button.onclick = () => {
    state.color = button.id;
    setPower(true);
  };
}
timer.onclick = () => sleep.showModal();
el('cancel').onclick = () => {
  sleep.close();
  state.end = 0;
  commit();
};
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  };
}
function resume() {
  tick();
  showControls();
  syncFire();
  keepAwake();
}
document.addEventListener('visibilitychange', resume);
window.addEventListener('pageshow', resume);

// Global shortcut: '?' opens Help (Esc closes the topmost native dialog).
document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
  const tag = event.target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.target?.isContentEditable) return;
  if (event.key === '?' && !el('info').open) {
    event.preventDefault();
    el('info').showModal();
  }
});

// Defensive escape hatch: offer safe recovery on unexpected runtime errors without clear().
let errorShown = false;
function showErrorRecovery() {
  if (errorShown || !document.body) return;
  errorShown = true;
  const words = (typeof t === 'object' && t) || {};
  const bar = document.createElement('div');
  bar.id = 'errorBar';
  bar.className = 'error-bar';
  bar.setAttribute('role', 'alert');
  const msg = document.createElement('span');
  msg.textContent = words.errorMsg || 'Something went wrong. You can reset settings or reload.';
  const reset = document.createElement('button');
  reset.type = 'button';
  reset.textContent = words.errorReset || 'Reset settings';
  reset.onclick = () => {
    try { localStorage.removeItem(lampKey); } catch {}
    try { localStorage.removeItem(storageKey); } catch {}
    for (const model of Object.keys(flames || {})) {
      try { localStorage.removeItem(motionKey + model); } catch {}
    }
    overrides.clear();
    Object.assign(state, restore(null, Date.now()));
    choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
    try { translate(); commit(); showControls(); } catch {}
    bar.remove();
    errorShown = false;
  };
  const reload = document.createElement('button');
  reload.type = 'button';
  reload.className = 'primary';
  reload.textContent = words.errorReload || 'Reload';
  reload.onclick = () => location.replace(location.href);
  const dismiss = document.createElement('button');
  dismiss.type = 'button';
  dismiss.setAttribute('aria-label', words.close || 'Close');
  dismiss.textContent = '×';
  dismiss.onclick = () => bar.remove();
  bar.append(msg, reset, reload, dismiss);
  document.body.append(bar);
}
window.addEventListener('error', showErrorRecovery);
window.addEventListener('unhandledrejection', showErrorRecovery);

translate();
commit();
showControls();
