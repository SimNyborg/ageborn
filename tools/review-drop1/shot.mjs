// Quick screenshot of a URL at a viewport: node shot.mjs <url> <out.png> [w h dpr waitMs]
import { chromium } from 'playwright';
const [url, out, w = '844', h = '390', dpr = '1', wait = '4000'] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr });
const errs = [];
p.on('pageerror', (e) => errs.push(String(e)));
p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto(url);
await p.waitForTimeout(+wait);
await p.screenshot({ path: out });
console.log(JSON.stringify({ title: await p.title(), errs: errs.slice(0, 5) }));
await b.close();
