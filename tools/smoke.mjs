import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const types = {
  '.json': 'application/json; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.webp': 'image/webp'
};

const allowed = /^(index\.html|versions\.js|history\/(?:index\.json|v\d{3,}\.html)|offline\.html|LICENSE|download\.js|style\.css|app\.js|lamp\.js|shades\.js|version\.js|locales\.js|site\.js|sitemap\.xml|sw\.js|home-names\.js|manifest(?:-[a-z]{2}(?:-[A-Z]{2})?)?\.webmanifest|lamps\/[a-z]+\.webp|icons\/app-\d+\.png)$/;

async function checkRemoteUrl(target) {
  const base = target.endsWith('/') ? target : target + '/';
  const expected = (await readFile(new URL('../version.js', import.meta.url), 'utf8')).trim();
  const issues = [];
  for (const name of ['', 'version.js', 'offline.html']) {
    const res = await fetch(base + name, { cache: 'no-store' });
    if (!res.ok) {
      issues.push(`${name || 'index.html'} HTTP ${res.status}`);
      await res.body?.cancel();
      continue;
    }
    if (name === 'version.js') {
      const remote = (await res.text()).trim();
      if (remote !== expected) issues.push(`version mismatch: expected ${expected}, got ${remote}`);
    } else {
      await res.body?.cancel();
    }
  }
  if (issues.length) {
    console.error('FAIL pages-smoke:', issues.join('; '));
    process.exit(1);
  }
  console.log(`PASS pages-smoke: ${base} (${expected}, index/version/offline 200)`);
}

async function runBrowserSmoke() {
  let playwright;
  try {
    playwright = await import('playwright');
  } catch {
    console.error('FAIL smoke: playwright not installed. Run inside GitHub Actions or install playwright.');
    process.exit(1);
  }

  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    const file = path === '/' ? 'index.html' : path.slice(1);
    if (allowed.test(file)) {
      try {
        const data = await readFile(new URL('../' + file, import.meta.url));
        res.writeHead(200, { 'Content-Type': types[extname(file)] || 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache' });
        res.end(data);
        return;
      } catch { /* fallthrough 404 */ }
    }
    res.writeHead(404).end();
  });

  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const url = `http://127.0.0.1:${port}/`;
  const browser = await playwright.chromium.launch();
  const failures = [];
  const viewports = [
    { name: 'desktop', width: 1280, height: 800 },
    { name: 'mobile', width: 390, height: 844 }
  ];

  try {
    for (const vp of viewports) {
      const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
      page.on('console', msg => { if (msg.type() === 'error') failures.push(`[${vp.name}] console.error: ${msg.text()}`); });
      page.on('pageerror', err => failures.push(`[${vp.name}] pageerror: ${err.message}`));
      page.on('response', res => { if (res.status() >= 400) failures.push(`[${vp.name}] HTTP ${res.status()}: ${res.url()}`); });
      await page.goto(url, { waitUntil: 'networkidle' });
      const check = await page.evaluate(() => {
        const lamp = document.getElementById('lamp');
        const rect = lamp?.getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          lampOk: !!rect && rect.width >= 44 && rect.height >= 44
        };
      });
      if (check.overflow) failures.push(`[${vp.name}] horizontal overflow detected`);
      if (!check.lampOk) failures.push(`[${vp.name}] #lamp not visible or < 44px`);
      await page.keyboard.press('?');
      const shareOk = await page.evaluate(() => {
        const info = document.getElementById('info');
        const share = document.getElementById('share');
        const rect = share?.getBoundingClientRect();
        return info?.open && !!rect && rect.height >= 44;
      });
      if (!shareOk) failures.push(`[${vp.name}] ? shortcut or #share target failed`);
      await page.keyboard.press('Escape');
      const closed = await page.evaluate(() => !document.getElementById('info')?.open);
      if (!closed) failures.push(`[${vp.name}] Escape did not close #info`);
      await page.close();
    }
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.click('#settings');
    await page.click('#moon');
    await page.click('#amber');
    await page.reload({ waitUntil: 'networkidle' });
    const persisted = await page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem('webNightLight.lamp') || 'null');
      return saved?.schemaVersion === 1 && saved?.model === 'moon' && saved?.color === 'amber';
    });
    if (!persisted) failures.push('[state] localStorage schemaVersion/model/color did not persist across reload');
    await page.close();
  } finally {
    await browser.close();
    server.close();
  }

  if (failures.length) {
    console.error(`FAIL smoke (${failures.length} issues):\n` + failures.join('\n'));
    process.exit(1);
  }
  console.log('PASS smoke: desktop(1280x800) + mobile(390x844), 0 console/pageerror/HTTP>=400, 0 overflow, ?/Esc/#share/persistence ok');
}

const urlFlag = process.argv.indexOf('--url');
if (urlFlag !== -1 && process.argv[urlFlag + 1]) {
  await checkRemoteUrl(process.argv[urlFlag + 1]);
} else {
  await runBrowserSmoke();
}
