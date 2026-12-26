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
const sleepDrawer = el('sleepDrawer');
const dimReadout = el('dimReadout');
const undoToast = el('undoToast');
const undoTimer = el('undoTimer');
const canvas = el('glass');
const panel = el('panel');
const models = el('models');
const FADE_WINDOW = 45000;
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
let frame = 0, lastPaint = 0, fireTime = 0, hideFlameTimer = 0;

function clearHideFlame() {
  if (hideFlameTimer && typeof clearTimeout === 'function') clearTimeout(hideFlameTimer);
  hideFlameTimer = 0;
}

function scheduleHideFlame() {
  clearHideFlame();
  const finish = () => {
    clearHideFlame();
    if (!state.on) flame.hidden = true;
  };
  flame.addEventListener?.('transitionend', finish, {once: true});
  if (typeof setTimeout === 'function') hideFlameTimer = setTimeout(finish, 420);
  else finish();
}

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
  const hasArt = !!el('art-'+state.model).naturalWidth;
  const active = state.on && animated && hasArt && !document.hidden;
  updateMotionButton();
  if (active) {
    clearHideFlame();
    flame.hidden = false;
    if (!playing()) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      renderFire(fireTime);
    } else {
      renderFire(fireTime);
      if (!frame) {
        lastPaint = performance.now();
        frame = requestAnimationFrame(animateFire);
      }
    }
    return;
  }
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  if (animated && hasArt && !document.hidden && !state.on && !still.matches && !flame.hidden) {
    scheduleHideFlame();
  } else {
    clearHideFlame();
    flame.hidden = true;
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

function fadeFactor(now = Date.now()) {
  if (!state.on || !state.end) return 1;
  const remaining = state.end - now;
  if (remaining <= 0) return 0;
  if (remaining >= FADE_WINDOW) return 1;
  return remaining / FADE_WINDOW;
}

function applyLight(now = Date.now()) {
  const {on, brightness} = state;
  const factor = fadeFactor(now);
  const eff = on ? (brightness / 100) * factor : 0;
  document.body.style.setProperty('--level', eff);
  document.body.style.setProperty('--spread', 1 + Math.max(0, (brightness * factor - 55) / 45) ** 2 * .65);
  const baseIntensity = on ? .14 + .86 * (1 - (1 - brightness / 100) ** 2.8) : .062;
  document.body.style.setProperty('--intensity', on ? .062 + (baseIntensity - .062) * factor : .062);
}

let undoFadeTimer = 0, undoHideTimer = 0, lastClearedEnd = 0;
function hideUndoToast() {
  clearTimeout(undoFadeTimer);
  clearTimeout(undoHideTimer);
  undoFadeTimer = 0;
  undoHideTimer = 0;
  lastClearedEnd = 0;
  if (!undoToast) return;
  undoToast.classList.remove('show');
  undoToast.hidden = true;
}
function showUndoToast(endTime) {
  if (!undoToast || !undoTimer || !endTime || endTime <= Date.now()) return;
  clearTimeout(undoFadeTimer);
  clearTimeout(undoHideTimer);
  lastClearedEnd = endTime;
  const label = (t.timerClearedUndo || 'Timer cleared · Undo') + ' (' + timeLeft(endTime, Date.now()) + ')';
  undoTimer.textContent = label;
  undoToast.hidden = false;
  requestAnimationFrame(() => undoToast.classList.add('show'));
  undoFadeTimer = setTimeout(() => undoToast.classList.remove('show'), 4000);
  undoHideTimer = setTimeout(hideUndoToast, 4260);
}

let readoutTimer = 0;
function showReadout(text, duration = 700) {
  if (!dimReadout) return;
  clearTimeout(readoutTimer);
  dimReadout.textContent = text;
  dimReadout.classList.add('show');
  if (duration > 0) readoutTimer = setTimeout(() => dimReadout.classList.remove('show'), duration);
}

function setSleepDrawer(open) {
  if (!sleepDrawer) return;
  sleepDrawer.hidden = !open;
  timer.setAttribute('aria-expanded', String(open));
}

function tick() {
  const now = Date.now();
  if (state.end && state.end <= now) {
    setPower(false);
    return;
  }
  if (state.end && state.end - now <= FADE_WINDOW) applyLight(now);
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
  applyLight();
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

function setPower(on, offerUndo = false) {
  const prevEnd = state.on && state.end > Date.now() ? state.end : 0;
  state.on = on;
  if (!on) {
    state.end = 0;
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
  } else {
    hideUndoToast();
  }
  commit();
  if (!on && offerUndo && prevEnd) showUndoToast(prevEnd);
}

for (const key of Object.keys(bases)) {
  const button = document.createElement('button');
  button.id = key;
  if (Object.hasOwn(flames, key)) {
    const badge = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    badge.setAttribute('class', 'flame-badge');
    badge.setAttribute('viewBox', '0 0 16 16');
    badge.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M8.6 1.5c.4 2.4-1.6 3.7-1.6 5.6 0 1 .7 1.7 1.6 1.7.9 0 1.5-.7 1.6-1.9 1.6 1.3 2.5 3.1 2.5 4.8A4.7 4.7 0 0 1 8 16a4.7 4.7 0 0 1-4.7-4.7c0-2.6 1.8-4.7 3.7-6.6.7-.7 1.3-1.8 1.6-3.2Z');
    badge.append(path);
    button.append(badge);
  }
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
      button.prepend(miniature);
    }
  }
  hideUndoToast();
  setSleepDrawer(false);
  panel.showModal();
  showControls();
  panel.scrollTop = 0;
  const selected = el(state.model);
  models.scrollTop = selected.offsetTop - (models.clientHeight - selected.offsetHeight) / 2;
};
panel.addEventListener('close', () => setSleepDrawer(false));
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
    button.type = 'button';
    button.textContent = new Intl.NumberFormat(code, {style:'unit', unit:'minute', unitDisplay:'narrow'}).format(minutes);
    button.setAttribute('aria-label', new Intl.NumberFormat(code, {style:'unit', unit:'minute'}).format(minutes));
    button.onclick = () => {
      state.end = Date.now() + minutes * 60000;
      setSleepDrawer(false);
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
if (undoTimer) {
  undoTimer.onclick = () => {
    const restoreEnd = lastClearedEnd;
    hideUndoToast();
    if (restoreEnd > Date.now()) {
      state.end = restoreEnd;
      setPower(true);
    }
  };
}

// Vertical drag on the lamp dims continuously without opening Settings; tap still toggles power.
let dragPointer = null, dragStartY = 0, dragStartBrightness = 55, dragging = false, suppressClick = false;
lamp.addEventListener('pointerdown', event => {
  if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
  dragPointer = event.pointerId;
  dragStartY = event.clientY;
  dragStartBrightness = state.brightness;
  dragging = false;
});
lamp.addEventListener('pointermove', event => {
  if (event.pointerId !== dragPointer) return;
  const deltaY = dragStartY - event.clientY;
  if (!dragging) {
    if (Math.abs(deltaY) < 16) return;
    dragging = true;
    lamp.setPointerCapture?.(event.pointerId);
    document.body.classList.add('dimming');
  }
  const span = Math.max(200, Math.min(360, window.innerHeight * 0.45));
  const next = Math.max(1, Math.min(100, Math.round(dragStartBrightness + (deltaY / span) * 100)));
  if (!state.on) state.on = true;
  if (next !== state.brightness || !state.on) {
    state.brightness = next;
    paint();
  }
  showReadout(state.brightness + '%', 0);
});
function endDrag(event) {
  if (event.pointerId !== dragPointer) return;
  dragPointer = null;
  if (!dragging) return;
  dragging = false;
  suppressClick = true;
  setTimeout(() => { suppressClick = false; }, 0);
  document.body.classList.remove('dimming');
  showReadout(state.brightness + '%', 700);
  commit();
}
lamp.addEventListener('pointerup', endDrag);
lamp.addEventListener('pointercancel', endDrag);

lamp.onclick = () => {
  if (suppressClick) return;
  setPower(!state.on, state.on);
};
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
timer.onclick = () => setSleepDrawer(sleepDrawer.hidden);
el('cancel').onclick = () => {
  setSleepDrawer(false);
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

// Global shortcuts: '?' opens Help, ArrowUp/Down dim, ArrowLeft/Right switch lamps.
document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
  const tag = event.target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.target?.isContentEditable) return;
  if (event.key === '?' && !el('info').open) {
    event.preventDefault();
    el('info').showModal();
    return;
  }
  if (el('info').open) return;
  if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    event.preventDefault();
    const step = event.key === 'ArrowUp' ? 5 : -5;
    state.brightness = Math.max(1, Math.min(100, state.brightness + step));
    if (step > 0 && !state.on) state.on = true;
    showReadout(state.brightness + '%', 800);
    commit();
  } else if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && !panel.open) {
    event.preventDefault();
    const list = Object.keys(bases);
    const index = list.indexOf(state.model);
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    state.model = list[(index + delta + list.length) % list.length];
    showReadout(t[state.model], 900);
    setPower(true);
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
