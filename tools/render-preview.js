// Rendert die Vorschaubilder aus vorschau/<name>.json mit three.js im Headless-Chromium.
// Aufruf: node tools/render-preview.js [sockel] [mittelteil:innen] [turm:aussen]
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..');
// Ziele als name:ansicht, z. B. sockel:aussen mittelteil:innen. Nur ein Name = beide Ansichten.
const args = process.argv.slice(2);
const jobs = (args.length ? args : ['sockel']).flatMap((a) => (a.includes(':') ? [a.split(':')] : [[a, 'aussen'], [a, 'innen']]));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };

const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) {
    res.writeHead(404);
    return res.end();
  }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});

(async () => {
  await new Promise((r) => server.listen(0, r));
  const port = server.address().port;
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
  page.on('console', (m) => m.type() === 'error' && console.error('Browser:', m.text()));
  page.on('pageerror', (e) => console.error('Seitenfehler:', e.message));
  for (const [name, view] of jobs) {
    await page.goto(`http://localhost:${port}/vorschau/viewer.html?view=${view}&file=${name}.json`);
    await page.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
    await page.waitForTimeout(1500);
    const out = path.join(root, 'vorschau', `${name}_${view}.png`);
    await page.screenshot({ path: out });
    console.log('Bild:', out);
  }
  await browser.close();
  server.close();
})();
