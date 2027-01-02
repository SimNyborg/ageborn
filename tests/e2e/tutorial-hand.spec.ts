/**
 * R7 flows review, finding 1 (docs/feedback/r6-leftovers.md, item 6): the tutorial hand never covers the bubble's
 * text. Every beat and hint with a target (both onboarding scripts and the adaptive hints) is shown with its real
 * line over a running Quick Battle at each of four screens, with the Council sheet closed and open, and the bubble's
 * box must stay clear of the hand's. Hints show no hand; they are shown here as beats, which is stricter.
 */
import { expect, test, type Page } from '@playwright/test';
import { ADAPTIVE_HINTS, MATCH1, MATCH2, match2Script } from '../../src/tutorial/scripts';
import { pastOnboarding, watchPage } from './helpers';

type Shown = { id: string; textKey: string; target: string; hand: string | null };
const PROMPTS: Shown[] = [];
for (const b of [...MATCH1.beats, ...MATCH2.beats, ...match2Script(2).beats]) {
  if (b.target && b.textKey && !PROMPTS.some((p) => p.id === b.id)) PROMPTS.push({ id: b.id, textKey: b.textKey, target: b.target, hand: b.hand ?? null });
}
for (const h of ADAPTIVE_HINTS) if (h.target) PROMPTS.push({ id: `hint.${h.id}`, textKey: h.textKey, target: h.target, hand: null });

const SCREENS = [
  { width: 844, height: 390 },
  { width: 844, height: 340 },
  { width: 667, height: 375 },
  { width: 1280, height: 720 },
];

/** Shows each prompt and returns the ones whose bubble and hand overlap (with their boxes). */
async function overlapsOf(page: Page, councilOpen = false): Promise<{ list: string[]; shown: number }> {
  return page.evaluate(async ({ prompts, councilOpen }) => {
    type Sig = { value: unknown };
    const c = (window as unknown as { __agebornDev: { controller: { route: { peek(): { id: string; battle?: { prompt: Sig } } } } } }).__agebornDev.controller;
    const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const list: string[] = [];
    let shown = 0;
    for (const p of prompts) {
      const b = c.route.peek().battle;
      if (!b) break;
      // The battle runs on under the scan, and the game's own hints come and go in it (an adaptive hint is kind 'hint',
      // drawn without a hand): a prompt the director replaced before it was measured is set again, so the check reads
      // the prompt it set (CI run 53248079891: "no hand" on whichever prompt a real hint had just replaced).
      const mine = { id: p.id, textKey: p.textKey, target: p.target, hand: p.hand, kind: 'beat', sinceTick: 0 };
      for (let tries = 0; tries < 5; tries += 1) {
        b.prompt.value = mine;
        await frame();
        await frame();
        if (b.prompt.value === mine) break;
      }
      if (b.prompt.value !== mine) continue;
      const bub = document.querySelector('[data-testid="tutorial-bubble"]')?.getBoundingClientRect();
      // the Council's sheet covers the tray: a card's prompt waits, never a ring on a research card (R6 leftovers r1, 1)
      if (councilOpen && p.target.startsWith('card')) {
        if (bub || document.querySelector('[data-testid="tutorial-ring"]')) list.push(`${p.id} (${p.target}): shown over the Council sheet`);
        continue;
      }
      const handEl = document.querySelector<HTMLElement>('[data-testid="tutorial-hand"]');
      // a target on screen keeps its hand: no bubble placement here needs the hand left out
      if (bub && !handEl && document.querySelector('[data-testid="tutorial-ring"]')) list.push(`${p.id} (${p.target}): no hand`);
      if (!bub || !handEl) continue;
      shown += 1;
      // the hand is on the screen, at most a quarter of it past an edge (R6 leftovers r1, finding 4: at the bottom edge
      // only its fingertip showed)
      const hb = handEl.getBoundingClientRect();
      const inside = Math.min(hb.bottom, innerHeight) - Math.max(hb.top, 0);
      if (inside < hb.height * 0.72) list.push(`${p.id} (${p.target}): hand off the screen (${Math.round(hb.top)}-${Math.round(hb.bottom)} of ${innerHeight})`);
      // measure the hand through its motion: the tap (1.2 s: rest, down-right at 0 %, pressed at 50 %, the rebound) and the
      // power drag (1.8 s: from the button at 0-12 % to the drop point at 70 %)
      const anims = handEl.getAnimations();
      for (const ms of [0, 300, 480, 600, 744, 900, 1100, 1260, 1500]) {
        for (const a of anims) {
          a.pause();
          a.currentTime = ms;
        }
        const hand = handEl.getBoundingClientRect();
        const hit = bub.left < hand.right && hand.left < bub.right && bub.top < hand.bottom && hand.top < bub.bottom;
        if (hit) {
          list.push(`${p.id} (${p.target}) at ${ms} ms: bubble ${Math.round(bub.left)},${Math.round(bub.top)} ${Math.round(bub.width)}x${Math.round(bub.height)} hand ${Math.round(hand.left)},${Math.round(hand.top)} ${Math.round(hand.width)}x${Math.round(hand.height)}`);
          break;
        }
      }
      for (const a of anims) a.play();
    }
    const b = c.route.peek().battle;
    if (b) b.prompt.value = null;
    return { list, shown };
  }, { prompts: PROMPTS, councilOpen });
}

for (const vp of SCREENS) {
  test(`the tutorial hand never covers the bubble's text at ${vp.width}x${vp.height}`, async ({ page }) => {
    test.setTimeout(120_000);
    const problems = watchPage(page);
    await page.setViewportSize(vp);
    await pastOnboarding(page);
    await page.goto('./?dev=1&game=1&quick=short');
    await expect(page.getByTestId('battle')).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId('hud-card-0')).toBeVisible({ timeout: 30_000 });
    const closed = await overlapsOf(page);
    expect(closed.list).toEqual([]);
    expect(closed.shown).toBeGreaterThan(8);
    // the Council beat follows the player into the sheet: the Economy track and its picks
    const council = page.getByTestId('hud-council');
    if (await council.isVisible()) {
      await council.click();
      await expect(page.getByTestId('hud-council-sheet')).toBeVisible();
      const open = await overlapsOf(page, true);
      expect(open.list).toEqual([]);
    }
    expect(problems.errors).toEqual([]);
  });
}
