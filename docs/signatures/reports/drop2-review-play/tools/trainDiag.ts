/**
 * DROP2-NUMBERS step 4 (report only): why the Balanced bot seldom trains the Steam Driller, the Sapper and the Steam
 * Tractor. Prints, for each Industrial tray card of the bots scan (the baseline tray plus the added card), the terms of
 * the train score that differ between cards (`src/ai/brain.ts` `trainCandidates`): the counter value f_counter against
 * the Balanced bot's baseline Industrial army (each card at its threat value, as `sampleOfUnits` weighs it), the cost,
 * the group and the signature facts that switch a drop-2 bonus on or off. Reads `src/**`; writes nothing.
 *
 *   npx tsx docs/signatures/reports/drop2-review-play/tools/trainDiag.ts
 */
import type { CardId } from '../../../../../src/contracts';
import { cardBook } from '../../../../../src/ai/book';
import { counterScore } from '../../../../../src/ai/counters';
import { baselinePlan } from '../../../../../tools/lib/plans';
import { dropContent } from '../../../../../tools/lib/signatures';

const content = dropContent(2, false);
const book = cardBook(content);
const base = (baselinePlan(content).industrial?.units ?? []).filter((c): c is CardId => c !== null);
const added: CardId[] = ['steam_driller', 'sapper', 'steam_tractor', 'flare_spotter', 'trench_mortar', 'iron_mantlet'];
const foe = base.map((card) => ({ card, weight: Math.max(1, book.units[card]?.value ?? 1) }));
console.log('baseline Industrial tray:', base.join(', '));
console.log('card | cost | pop | group | value | f_counter vs baseline army (bp) | sig');
for (const card of [...base, ...added]) {
  const u = book.units[card] as unknown as { cost: number; pop: number; group: string; value: number; sig?: Record<string, unknown> | null } | undefined;
  if (!u) continue;
  const fc = counterScore(book, card, foe);
  const sig = u.sig ? Object.entries(u.sig).filter(([, v]) => v !== false && v !== null && v !== undefined).map(([k]) => k).join(' ') : '';
  console.log(`${card} | ${Math.trunc(u.cost / 1000)} | ${u.pop} | ${u.group} | ${u.value} | ${fc} | ${sig}`);
}
// each card's cell against each baseline foe
console.log('\ncells (bp, row card vs column foe):', base.join(' '));
for (const card of [...base, ...added]) console.log(card, base.map((f) => counterScore(book, card, [{ card: f, weight: 1 }])).join(' '));
