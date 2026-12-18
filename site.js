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

// Keep a lit lamp and any running timer uninterrupted. Apply on the next launch.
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

  button.hidden = false;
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
