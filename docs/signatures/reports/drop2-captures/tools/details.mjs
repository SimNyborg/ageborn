// Card detail of every drop-2 card (and the three showpieces) on ?dev=1&sig=2, through the Army screen's Info.
import { launch, openGame } from './lib.mjs';
import fs from 'node:fs';
const size = process.argv[2] ?? '844x390';
const [w, h] = size.split('x').map(Number);
const out = 'details';
fs.mkdirSync(out, { recursive: true });
const AGES = [
  ['stone', ['mammoth_matriarch']], ['bronze', ['hydra']], ['medieval', ['lindworm']],
  ['gunpowder', ['corsair','fusilier','cuirassier','grenadier','field_surgeon','bronze_cannon','balloon_admiral','highlander','powder_monkey','voltigeurs','blunderbuss','dragoon','coehorn_crew','wall_gunner','drummer_boy','bagpiper','rocket_cart','hussar','mesmerist','grand_marshal']],
  ['industrial', ['riveter','carbineer','steam_golem','harpoon_gunner','flare_spotter','sapper','land_dreadnought','coal_miners','iron_mantlet','dispatch_rider','bomb_bowler','steam_tractor','trench_mortar','steam_driller','bandmaster','clockwork_tinker','armoured_car','alpine_climber','spark_scientist','armoured_train']],
];
const only = process.argv[3] ? process.argv[3].split(',') : null;
const b = await launch();
const { page } = await openGame(b, { build: 'dev', w, h, dpr: 2 });
await page.evaluate((ids) => {
  const c = window.__agebornDev.controller;
  const s = c.save.peek();
  const coll = { ...s.collection };
  for (const id of ids) coll[id] = { level: 3, copies: 0, isNew: false, foil: 'none' };
  const wp = s.warPath;
  const warPath = { ...wp, legacy: true, stars: { ...wp.stars, 'wp.stone.l01': 1, 'wp.stone.l02': 1 } };
  const flags = { ...s.flags, 'tutorial.warPlanPrompt': true, 'tutorial.firstUpgrade': true };
  c.setSave({ ...s, collection: coll, warPath, tutorial: { ...s.tutorial, step: 4 }, matchesPlayed: Math.max(3, s.matchesPlayed), flags }, { immediate: true });
  c.showTitle();
}, AGES.flatMap((a) => a[1]));
await page.waitForTimeout(3000);
await page.getByTestId('tab-army').click();
await page.waitForTimeout(2000);
const report = [];
for (const [ai, [age, ids]] of AGES.entries()) {
  for (const id of ids) {
    if (only && !only.includes(id)) continue;
    // step to the age
    for (let k = 0; k < 6; k++) {
      const name = (await page.getByTestId('age-name').textContent()) ?? '';
      if (name.toLowerCase().startsWith(age)) break;
      await page.getByTestId('age-next').click();
      await page.waitForTimeout(600);
    }
    const cand = page.getByTestId(`cand-${id}`);
    if (await cand.count()) {
      await cand.click();
      await page.waitForTimeout(400);
      await page.getByTestId('card-info').click();
    } else {
      await page.locator(`[data-card-id="${id}"]`).first().click();
      await page.waitForTimeout(400);
      await page.getByTestId('slot-info').click();
    }
    await page.waitForTimeout(1800);
    await page.screenshot({ path: `${out}/${id}-${w}.png` });
    // clipped text inside the detail: any element whose text overflows its box
    const clipped = await page.evaluate(() => {
      const r = [];
      for (const el of document.querySelectorAll('[data-testid="ui-root"] *')) {
        if (!el.childElementCount && el.textContent.trim() && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 2)) {
          const cs = getComputedStyle(el);
          if (cs.overflow === 'visible' && cs.textOverflow !== 'ellipsis') continue;
          r.push(`${el.className}: ${el.textContent.trim().slice(0, 60)}`);
        }
      }
      return r;
    });
    // the scrolling column: scroll to the end and screenshot again
    const scrolled = await page.evaluate(() => {
      const cols = [...document.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 20 && ['auto', 'scroll'].includes(getComputedStyle(e).overflowY));
      for (const c of cols) c.scrollTop = c.scrollHeight;
      return cols.length;
    });
    if (scrolled) { await page.waitForTimeout(500); await page.screenshot({ path: `${out}/${id}-${w}-end.png` }); }
    const text = await page.evaluate(() => document.querySelector('[data-testid="ui-root"]').innerText.replace(/\n+/g, ' | ').slice(0, 1500));
    report.push({ id, size, clipped, text });
    console.log(id, size, 'clipped:', clipped.length, clipped.slice(0, 3).join(' ; '));
    await page.getByTestId('back').click();
    await page.waitForTimeout(900);
  }
}
fs.writeFileSync(`${out}/report-${w}.json`, JSON.stringify(report, null, 1));
await b.close();
