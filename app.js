'use strict';

const el = id => document.getElementById(id);
const storageKey = 'webNightLight.language';
const lampKey = 'webNightLight.lamp';
const language = el('language');
const dimmer = el('brightness');
const lamp = el('lamp');
const timer = el('timer');
const sleep = el('sleep');
const canvas = el('glass');
const context = canvas.getContext('2d');
canvas.width = Math.min(960, Math.max(600, Math.round(lamp.clientWidth * devicePixelRatio)));
canvas.height = Math.round(canvas.width * .92);
const picture = context.createImageData(canvas.width, canvas.height);
let painted;
let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
let saved;
try {
  choice ||= matchLanguage(localStorage.getItem(storageKey));
  saved = JSON.parse(localStorage.getItem(lampKey));
} catch {}

const state = restore(saved, Date.now());
let t, interval, sentinel, pending = false, unavailable = false;

function showNotice() {
  el('notice').textContent = state.on && unavailable ? t.warning : '';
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
  const {on, brightness, color} = state;
  document.body.classList.toggle('off', !on);
  lamp.setAttribute('aria-pressed', String(on));
  if (painted !== color) {
    drawLamp(picture.data, canvas.width, canvas.height, color);
    context.putImageData(picture, 0, 0);
    painted = color;
    for (const button of el('colors').children) {
      button.setAttribute('aria-pressed', String(button.id === color));
    }
    document.body.style.setProperty('--tint', finishes[color][0].join(' '));
  }
  dimmer.value = brightness;
  dimmer.style.setProperty('--position', (brightness - 1) / 99 * 100 + '%');
  document.body.style.setProperty('--level', on ? brightness / 100 : 0);
  document.body.style.setProperty('--spread', 1 + Math.max(0, (brightness - 55) / 45) ** 2 * .65);
  document.body.style.setProperty('--intensity', on ? .14 + .86 * (1 - (1 - brightness / 100) ** 2.8) : .062);
  showNotice();
}

function commit() {
  try { localStorage.setItem(lampKey, JSON.stringify(state)); } catch {}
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

el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function translate() {
  const code = choice || detectLanguage(navigator.languages, navigator.language);
  t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language','help','lamp','brightness','colors', ...Object.keys(finishes)]) {
    el(id).setAttribute('aria-label', t[id]);
  }
  for (const button of document.querySelectorAll('.close')) button.setAttribute('aria-label', t.close);
  for (const node of document.querySelectorAll('[data-text]')) node.textContent = t[node.dataset.text];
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
  keepAwake();
}
document.addEventListener('visibilitychange', resume);
window.addEventListener('pageshow', resume);
translate();
commit();
