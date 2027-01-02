/**
 * The Council pips on the battle tray's cards (queue item 12 prototype, addendum A.6; phase 3 FIX 1): a row of three
 * pips under the class icon must stay off every word of the card's name (two-line names included), off the cost pill
 * and the class icon, and inside the card, at every tray size from 667 x 375 up, in the four-troop tray and the
 * tightest one (seven troops, the Field power and the Fort button).
 *
 * The pips show only on the `upgradePaths` overlay, which a production build never bundles (`?dev=1&paths=1` is dev
 * only), so this check injects the pips' own markup (`CardPips` in `src/ui/hud/TurretPath.tsx`, pinned by
 * `src/ui/hud/test/paths.test.ts`) into each card of a live tray and measures the shipped CSS (`paths.css`). It uses
 * the name's words, as hud.spec does for the class icon: the name box's top 12 px is the scrim's fade, which the class
 * icon itself sits on in the tight trays.
 */
import { expect as baseExpect, test, type Page } from '@playwright/test';
import { fastForward, requireFlow, watchPage } from './helpers';

const expect = baseExpect.configure({ timeout: 20_000 });

interface Dev {
  controller: {
    save: { peek(): Record<string, unknown> & { tutorial: { step: number; hintsShown?: Record<string, number> }; matchesPlayed: number; flags: Record<string, boolean> } };
    setSave(s: unknown, o?: object): void;
  };
}

/** A Quick Battle for a returning player; `full`: the tightest tray (as hud.spec's `battle`). */
async function battle(page: Page, full: boolean, frame2 = false): Promise<void> {
  await page.goto('./?dev=1&game=1');
  await page.waitForFunction(() => (window as unknown as { __agebornDev?: unknown }).__agebornDev !== undefined, null, { timeout: 30_000 });
  await page.evaluate((full) => {
    type Lo = { units: (string | null)[]; fort?: string | null };
    type Save = { collection: Record<string, unknown>; warPlans: { loadouts: Record<string, Lo> }[]; activePlan: number };
    const c = (window as unknown as { __agebornDev: Dev }).__agebornDev.controller;
    const s = c.save.peek() as ReturnType<Dev['controller']['save']['peek']> & Save;
    let extra: Record<string, unknown> = {};
    let flags: Record<string, boolean> = {};
    if (full) {
      const seven = ['bonker', 'pebbler', 'tuskback', 'spear_hunter', 'drum_shaman', 'sabertooth', 'hunting_wolves'];
      const collection = { ...s.collection };
      for (const id of seven) collection[id] ??= { level: 3, copies: 0, isNew: false, foil: 'none' };
      const warPlans = s.warPlans.map((p, i) => (i === s.activePlan ? { ...p, loadouts: { ...p.loadouts, stone: { ...p.loadouts['stone']!, units: seven, fort: 'palisade' } } } : p));
      extra = { collection, warPlans, fortsOwned: ['palisade', 'cyclopean_wall', 'shield_barricade'] };
      flags = { 'power.field': true, 'fort.slot': true };
    }
    c.setSave(
      {
        ...s,
        ...extra,
        matchesPlayed: Math.max(30, s.matchesPlayed),
        tutorial: { ...s.tutorial, step: 4, hintsShown: { ...(s.tutorial.hintsShown ?? {}), powerReady: 3 } },
        flags: { ...s.flags, ...flags, 'tutorial.warPlanPrompt': true },
      },
      { immediate: true },
    );
    localStorage.setItem('ageborn.hud.powerDragHint', '1');
    localStorage.setItem('ageborn.hud.fortHint', '1');
  }, full);
  await page.goto(`./?dev=1&game=1&quick=short${frame2 ? '&frame=2' : ''}`);
  await expect(page.getByTestId('hud-tray')).toBeVisible({ timeout: 30_000 });
  expect(await fastForward(page, 1)).toBeGreaterThanOrEqual(0);
}

/** The new battle frame (`?dev=1&frame=2`, round 1 finding 4): the tray sizes where its cards change. */
const FRAME2_SIZES = [
  [568, 320],
  [667, 375],
  [844, 390],
] as const;

const SIZES = [
  [844, 390],
  [844, 340],
  [852, 393],
  [812, 375],
  [800, 360],
  [667, 375],
  [1280, 720],
] as const;

test.describe('Council pips on the tray cards (item 12 A.6)', () => {
  test.beforeEach(() => requireFlow('quickBattle'));

  const cases = [...SIZES.map(([w, h]) => [w, h, false] as const), ...FRAME2_SIZES.map(([w, h]) => [w, h, true] as const)];
  for (const [w, h, frame2] of cases) {
    for (const full of [false, true]) {
      test(`clear the name, the cost and the class icon at ${w} x ${h}${full ? ' (the tightest tray)' : ''}${frame2 ? ' with the new frame' : ''}`, async ({ page }) => {
        test.setTimeout(120_000);
        const problems = watchPage(page);
        await page.setViewportSize({ width: w, height: h });
        await battle(page, full, frame2);
        await page.waitForTimeout(600);
        const cards = await page.evaluate(() => {
          type Box = { left: number; top: number; right: number; bottom: number };
          const cut = (a: Box, b: Box): boolean => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;
          const compact = document.querySelector('.hud.is-compact') !== null;
          const els = [...document.querySelectorAll<HTMLElement>('.hud-cards .hud-card:not(.is-empty):not(.is-locked)')];
          // CardPips' markup at rank III (src/ui/hud/TurretPath.tsx)
          for (const el of els) {
            const wrap = document.createElement('span');
            wrap.className = 'hud-card-pips';
            wrap.dataset['probe'] = '1';
            const row = document.createElement('span');
            row.className = `council-pips is-${compact ? 'sm' : 'md'}`;
            for (let i = 0; i < 3; i++) {
              const pip = document.createElement('i');
              pip.className = 'council-pip is-on';
              row.appendChild(pip);
            }
            wrap.appendChild(row);
            el.appendChild(wrap);
          }
          const out = els.map((el) => {
            const card = el.getBoundingClientRect();
            const pips = el.querySelector<HTMLElement>('[data-probe]')!.getBoundingClientRect();
            const nameEl = el.querySelector<HTMLElement>('.hud-card-name')!;
            const named = !nameEl.classList.contains('is-hidden') && getComputedStyle(nameEl).visibility !== 'hidden';
            const words = [...nameEl.querySelectorAll(':scope > span')].map((s) => s.getBoundingClientRect());
            const icon = el.querySelector('.hud-card-class .ui-class-icon')!.getBoundingClientRect();
            const cost = el.querySelector('.hud-card-cost')!.getBoundingClientRect();
            return {
              name: nameEl.textContent,
              overName: named && words.some((b) => cut(pips, b)),
              overCost: cut(pips, cost),
              overIcon: cut(pips, icon),
              outside: pips.left < card.left - 0.5 || pips.right > card.right + 0.5 || pips.top < card.top - 0.5 || pips.bottom > card.bottom + 0.5,
              // a row on desktop and the smallest tray, a column on phone trays (N2): either way at least 16 x 7
              tiny: Math.max(pips.width, pips.height) < 16 || Math.min(pips.width, pips.height) < 7,
            };
          });
          for (const p of document.querySelectorAll('[data-probe]')) p.remove();
          return out;
        });
        // A card counting its gold wait keeps its pips, dimmed and under the wait pill (phase 3 round 2, N1).
        const waiting = await page.evaluate(async () => {
          const el = document.querySelector<HTMLElement>('.hud-cards .hud-card:not(.is-empty):not(.is-locked)')!;
          const wrap = document.createElement('span');
          wrap.className = 'hud-card-pips';
          wrap.dataset['probe'] = '1';
          wrap.innerHTML = '<span class="council-pips is-md"><i class="council-pip is-on"></i></span>';
          el.appendChild(wrap);
          const had = el.querySelector('.hud-card-wait');
          const wait = had ?? el.appendChild(Object.assign(document.createElement('span'), { className: 'hud-card-wait', textContent: '3' }));
          await new Promise((r) => setTimeout(r, 500));
          const cs = getComputedStyle(wrap);
          const out = { opacity: Number(cs.opacity), under: Number(cs.zIndex) < Number(getComputedStyle(wait).zIndex) };
          wrap.remove();
          if (!had) wait.remove();
          return out;
        });
        expect(waiting).toEqual({ opacity: 0.35, under: true });
        expect(cards.length).toBeGreaterThanOrEqual(4);
        for (const c of cards) expect(c).toEqual({ ...c, overName: false, overCost: false, overIcon: false, outside: false, tiny: false });
        expect(problems.errors).toEqual([]);
      });
    }
  }
});
