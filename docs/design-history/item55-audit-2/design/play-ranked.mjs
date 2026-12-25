/**
 * Item 55 audit 2 (design): play Ranked matches in the running dev game and log what the "found player" does.
 * Needs `npx vite --port 5173` running. Run: node docs/design-history/item55-audit-2/design/play-ranked.mjs <outDir> [arena=3] [matches=3]
 * The player's side is played by the dev autopilot; the battle is fast-forwarded in steps while every
 * emote, chat bubble and proposal card the opponent shows is recorded from the DOM. Screens at 844 x 390.
 */
import { chromium } from 'playwright';
const out = process.argv[2] ?? '.';
const arena = Number(process.argv[3] ?? 3) - 1;
const matches = Number(process.argv[4] ?? 3);
const TROPHIES = [0, 150, 400, 800, 1300, 1900, 2600, 3400];
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
const log = [];
page.on('pageerror', (e) => log.push(`pageerror ${e.message}`));
await page.goto(`http://localhost:5173/ageborn/?dev=1&game=1&autopilot=1`).catch(() => page.goto('http://localhost:5173/?dev=1&game=1&autopilot=1'));
await page.waitForFunction(() => !!window.__agebornDev, null, { timeout: 90_000 });
await page.evaluate(({ arena, tr }) => {
  const c = window.__agebornDev.controller; const s = c.save.value;
  c.setSave({ ...s, warPath: { ...s.warPath, legacy: true }, matchesPlayed: 30, arenaIndex: arena, tutorial: { ...s.tutorial, step: 4 },
    trophies: { ...s.trophies, current: tr + 40, best: tr + 40 }, mmr: 870 + 100 * (2 + arena),
    flags: { ...s.flags, 'tutorial.warPlanPrompt': true, 'tutorial.firstUpgrade': true, 'ui-seen.decks': true, 'meta.ladderPlayed': true } }, { immediate: true });
  c.showTitle();
}, { arena, tr: TROPHIES[arena] });
await page.getByTestId('play').waitFor({ timeout: 30_000 });
for (let m = 0; m < matches; m += 1) {
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/a${arena + 1}-m${m}-home.png` });
  await page.getByTestId('play').click();
  const t0 = Date.now();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${out}/a${arena + 1}-m${m}-search.png` });
  await page.getByTestId('vs-foe').waitFor({ timeout: 30_000 });
  log.push(`m${m}: search+found took ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${out}/a${arena + 1}-m${m}-vs.png` });
  log.push(`m${m} VS foe: ${(await page.getByTestId('vs-foe').innerText()).replace(/\s+/g, ' ')}`);
  const disc = await page.getByTestId('vs-disclosures').innerText().catch(() => '');
  if (disc) log.push(`m${m} VS disclosures: ${disc.replace(/\s+/g, ' ')}`);
  // battle: wait for the session, then step and watch the opponent's messages
  await page.waitForFunction(() => window.__agebornDev.controller.route.peek().id === 'battle', null, { timeout: 30_000 });
  const seen = new Set();
  await page.evaluate(() => {
    window.__said = [];
    new MutationObserver(() => {
      for (const el of document.querySelectorAll('[class*="bubble"], [class*="emote"], [class*="chat"], [class*="propos"], [data-testid*="tempo"], [data-testid*="bubble"]')) {
        const txt = (el.getAttribute('data-testid') ?? el.className) + ' :: ' + (el.textContent ?? '').trim().slice(0, 80);
        const r = el.getBoundingClientRect();
        if (r.width > 0 && !window.__said.includes(txt)) window.__said.push(txt);
      }
    }).observe(document.body, { subtree: true, childList: true, attributes: true });
  });
  for (let step = 0; step < 240; step += 1) {
    const st = await page.evaluate(() => { const r = window.__agebornDev.controller.route.peek(); return r.id === 'battle' ? r.battle?.session?.status?.peek?.() : r.id; });
    if (st !== 'running' && st !== 'countdown' && st !== 'starting' && st !== 'paused') { log.push(`m${m} ended at step ${step}: ${st}`); break; }
    await page.waitForTimeout(1000);
    if (step === 30) await page.screenshot({ path: `${out}/a${arena + 1}-m${m}-battle.png` });
  }
  const said = await page.evaluate(() => window.__said);
  log.push(`m${m} DOM messages (${said.length}): ${said.filter((x) => !seen.has(x)).slice(0, 40).join(' | ')}`);
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${out}/a${arena + 1}-m${m}-result.png` });
  const back = page.getByRole('button', { name: /next battle|continue|home/i }).first();
  await back.click({ timeout: 10_000 }).catch(() => log.push('no continue button'));
  await page.waitForTimeout(1500);
  if (!(await page.getByTestId('play').isVisible().catch(() => false))) { await page.evaluate(() => window.__agebornDev.controller.showTitle()); await page.getByTestId('play').waitFor({ timeout: 20_000 }).catch(() => {}); }
}
console.log(log.join('\n'));
await browser.close();
