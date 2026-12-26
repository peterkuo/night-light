'use strict';

// An explicit language URL has its own canonical entry. A saved preference
// never changes the public address of the automatic language page.
const canonical = document.createElement('link');
canonical.rel = 'canonical';
function setCanonical() {
  const root = document.querySelector('link[hreflang="x-default"]').href;
  const locale = matchLanguage(new URLSearchParams(location.search).get('lang'));
  canonical.href = locale ? root + '?lang=' + locale : root;
}
setCanonical();
document.head.appendChild(canonical);
document.getElementById('language').addEventListener('change', setCanonical);

// R037: a launch from the public webApps directory always uses browser update mode.
const fromDirectory = window.__fromDirectory === true ||
  new URLSearchParams(location.search).get('from') === 'webApps';
if (location.protocol !== 'file:') {
  const cleanUrl = new URL(location.href);
  if (cleanUrl.searchParams.has('from') || cleanUrl.searchParams.has('__launch')) {
    cleanUrl.searchParams.delete('from');
    cleanUrl.searchParams.delete('__launch');
    history.replaceState(history.state, '', cleanUrl.href);
  }
}

// Keep a lit lamp and any running timer uninterrupted. Apply on the next launch.
const installedMode = !fromDirectory && (navigator.standalone === true ||
  (typeof matchMedia === 'function' && matchMedia('(display-mode: standalone), (display-mode: minimal-ui)').matches));
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const button = document.getElementById('update');
  const status = document.getElementById('updateStatus');
  const workers = navigator.serviceWorker;
  workers.register('./sw.js', {updateViaCache:'none'})
    .catch(error => console.warn('Offline cache unavailable', error));

  function report(key) {
    status.dataset.text = key;
    status.textContent = messages[document.documentElement.lang][key];
  }

  // On a first, uncontrolled visit the network has already supplied this page.
  if (!workers.controller) {
    workers.ready.then(reg => reg.active.postMessage(installedMode ? 'prime-installed' : 'prime-browser'))
      .catch(()=>{});
  }
  const hint = document.querySelector('[data-text="browserUpdates"]');
  if (installedMode && hint) {
    hint.dataset.text = 'updates';
    renderText(hint, messages[document.documentElement.lang].updates);
  }
  button.hidden = !installedMode;
  const offlineDetails = document.getElementById('offlineDetails');
  if (installedMode && offlineDetails) offlineDetails.open = true;
  button.onclick = async () => {
    if (button.disabled) return;
    button.disabled = true;
    report('checking');
    const channel = new MessageChannel();
    let timer;
    try {
      const version = await new Promise((resolve, reject) => {
        timer = setTimeout(reject, 30000);
        channel.port1.onmessage = event => resolve(event.data);
        workers.ready.then(reg => {
          reg.active.postMessage('check-and-update', [channel.port2]);
        }).catch(reject);
      });
      if (!Number.isInteger(version)) throw Error('Update unavailable');
      if (version <= Number(RELEASE.slice(1))) report('latest');
      else {
        report('updated');
      }
    } catch {
      report('updateFailed');
    } finally {
      clearTimeout(timer);
      channel.port1.close();
      button.disabled = false;
    }
  };
}

// R053: Share official app URL from the top of Help without private parameters.
(() => {
  const shareButton = document.getElementById('share');
  const shareStatus = document.getElementById('shareStatus');
  if (!shareButton || !shareStatus) return;
  let fadeTimer, clearTimer;
  function showShareStatus(text, isFallback = false) {
    clearTimeout(fadeTimer);
    clearTimeout(clearTimer);
    shareStatus.className = isFallback ? 'fallback' : 'toast';
    shareStatus.textContent = text;
    if (!text || isFallback) return;
    shareStatus.classList.add('show');
    fadeTimer = setTimeout(() => { shareStatus.classList.remove('show'); }, 1800);
    clearTimer = setTimeout(() => {
      shareStatus.textContent = '';
      shareStatus.className = '';
    }, 2050);
  }
  shareButton.onclick = async () => {
    const root = document.querySelector('link[hreflang="x-default"]')?.href;
    if (!root) return;
    const lang = document.documentElement.lang;
    const words = messages[lang] || messages.en;
    const url = lang && lang !== 'en' ? root + '?lang=' + encodeURIComponent(lang) : root;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: document.title, url });
        showShareStatus(words.shared);
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        showShareStatus(words.shareCopied);
        return;
      }
    } catch {}
    showShareStatus(url, true);
  };
})();

// Count public page visits only. Keep URL parameters and application data private.
(() => {
  const path = '/night-light/';
  if (typeof window === 'undefined' || location.origin !== 'https://peterkuo.github.io' ||
      (location.pathname !== path && location.pathname !== path + 'index.html') ||
      window.top !== window.self || !navigator.onLine) return;

  function countVisit() {
    if (document.visibilityState !== 'visible' || document.prerendering) return;
    document.removeEventListener('visibilitychange', countVisit);
    if (!navigator.onLine) return;
    const endpoint = 'https://taione.goatcounter.com/count?p=' + path +
      '&t=night-light&rnd=' + Math.random().toString(36).slice(2);
    fetch(endpoint, {
      mode: 'no-cors', credentials: 'omit', referrerPolicy: 'origin',
      cache: 'no-store'
    }).catch(() => {}); // A blocked counter must not affect the tool.
  }
  document.addEventListener('visibilitychange', countVisit);
  countVisit();
})();
// End page count.

(() => {
  if (typeof window === 'undefined' || location.origin !== 'https://peterkuo.github.io' ||
      !['/night-light/', '/night-light/index.html'].includes(location.pathname)) return;
  const labels = {
    en: 'Online page views only', 'zh-TW': '只統計線上頁面瀏覽', 'zh-CN': '仅统计在线页面浏览',
    ja: 'オンラインのページ閲覧のみ', ko: '온라인 페이지 조회만 집계',
    es: 'Solo visitas en línea', pt: 'Apenas visitas online', fr: 'Consultations en ligne uniquement',
    de: 'Nur Online-Seitenaufrufe', it: 'Solo visualizzazioni online', ru: 'Только просмотры онлайн',
    tr: 'Yalnızca çevrimiçi sayfa görüntülemeleri', ar: 'مشاهدات الصفحة عبر الإنترنت فقط',
    hi: 'केवल ऑनलाइन पेज व्यू', bn: 'শুধু অনলাইন পৃষ্ঠা দর্শন',
    id: 'Hanya kunjungan halaman daring', vi: 'Chỉ đếm lượt xem trực tuyến', th: 'นับเฉพาะการเข้าชมหน้าออนไลน์'
  };
  function notice() {
    const status = document.getElementById('updateStatus');
    if (!status) return;
    const note = document.createElement('small');
    note.dir = 'auto';
    note.style.display = 'block';
    note.style.overflowWrap = 'anywhere';
    function translate() {
      const lang = document.documentElement.lang.replace(/^zh-Hant.*$/, 'zh-TW').replace(/^zh-Hans.*$/, 'zh-CN');
      note.textContent = (labels[lang] || labels.en) + ' · GoatCounter';
    }
    translate();
    status.after(note);
    new MutationObserver(translate).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', notice, {once:true});
  else notice();
})();
