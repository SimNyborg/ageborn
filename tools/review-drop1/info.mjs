// REVIEW job 9: a card's Info screen on drop 1: frames of the preview, then the right column scrolled.
// node info.mjs OUT <card name> [vw vh sig frames everyMs]
import fs from 'node:fs';
import { launch } from './game.mjs';
const [out, name, vw = '844', vh = '390', sig = '1', frames = '24', every = '400', age = 'Stone'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const tag = name.replace(/\W+/g, '_') + (sig === '0' ? '_live' : '') + `_${vw}`;
const { b, p, errs } = await launch({ vw: +vw, vh: +vh, dpr: 1, sig: +sig });
await p.getByText('Army', { exact: true }).first().click(); await p.waitForTimeout(800);
if (age !== 'Stone') { await p.locator('button.ui-tab', { hasText: age }).first().click(); await p.waitForTimeout(700); }
// scroll the card into view by text, then tap it and Info
let card = p.getByText(name, { exact: true }).first();
if (!(await card.isVisible().catch(() => false))) card = p.locator(`[aria-label="Troop: ${name}"]`).first();
await card.scrollIntoViewIfNeeded(); await card.click(); await p.waitForTimeout(500);
await p.getByText('Info', { exact: true }).first().click();
const t0 = Date.now();
for (let i = 0; i < +frames; i++) { await p.screenshot({ path: `${out}/${tag}_f${String(i).padStart(2, '0')}.png` }); await p.waitForTimeout(+every); }
fs.writeFileSync(`${out}/${tag}_text.txt`, await p.evaluate(() => document.body.innerText));
// scroll every scrollable element down
await p.evaluate(() => { for (const el of document.querySelectorAll('*')) { const s = getComputedStyle(el); if ((s.overflowY === 'auto' || s.overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 4) el.scrollTop = el.scrollHeight; } });
await p.waitForTimeout(500);
await p.screenshot({ path: `${out}/${tag}_scrolled.png` });
const more = p.getByText('More stats', { exact: false }).first();
if (await more.count()) { await more.click(); await p.waitForTimeout(700); await p.screenshot({ path: `${out}/${tag}_more.png` }); }
console.log(JSON.stringify({ tag, ms: Date.now() - t0, errs: errs.slice(0, 5) }));
await b.close();
