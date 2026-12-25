/**
 * "AI off" fully off for drop 3 (PLAN-3 6.10): G5's ablation and SIG-AI's A/B runs play a bot whose signature rules
 * sleep. Drops 1 and 2 do that in `tools/lib/jobs.ts` (`sigOffContent`, `stripSignatures`), which F2-GATES owns while
 * F2 runs; drop 3's part lives here and is called from there by the two lines `docs/requests/sig3-gates-hooks.md` asks
 * for:
 * - {@link stripDrop3}: the observation loses drop 3's public unit fields, `units[].fuse`, `diving`, `coverOff` and
 *   `primed` (DESIGN A18.17.18 "Contracts"). Bots read no event stream (`BotController.onTick` takes the observation
 *   only), so the `primed` event cannot reach a bot: the observation's flag is the bot's only view of it.
 * - {@link drop3OffBook}: the card book of the copy `sigOffContent` hands the bot loses drop 3's AI facts. AI-3 has not
 *   landed its book fields yet; the rule is by name, so it holds for the names AI-3 picks: every book field and every
 *   unit entry's field whose name starts with `sig3`, or is one of the facts A18.17.18 and PLAN-3 6.5 name
 *   ({@link DROP3_BOOK_FACTS}: `fuse`, `dive`, `hardlight`, `empSwitch`, `healTags`, `deathBlast`, `overrunSize`,
 *   `primed`), goes false (a flag) or null. A unit's `sig` is nulled by drops 1 and 2's off already. The names are to
 *   be agreed with AI-3 (their report lists the facts, 6.5). The test does not rest on the names: a bot on drop-3
 *   content with AI off must decide as a bot on the same content with every drop-3 kind switched off.
 */
import type { CompiledContent, Observation } from '../../src/contracts';
import { cardBook } from '../../src/ai/book';

/** Drop 3's public unit fields in the observation (A18.17.18). */
export const DROP3_OBS_FIELDS = ['fuse', 'diving', 'coverOff', 'primed'] as const;

/** An observation without drop 3's unit fields (the units without them are returned as they are). */
export function stripDrop3(o: Observation): Observation {
  if (!o.units.some((u) => DROP3_OBS_FIELDS.some((f) => f in u))) return o;
  return { ...o, units: o.units.map(({ fuse: _f, diving: _d, coverOff: _c, primed: _p, ...u }) => u) };
}

/** Drop 3's AI facts by the names A18.17.18 and PLAN-3 6.5 give them (cleared beside any `sig3*` field). */
export const DROP3_BOOK_FACTS = ['fuse', 'dive', 'hardlight', 'empSwitch', 'healTags', 'deathBlast', 'overrunSize', 'primed'] as const;
const FACTS = new Set<string>(DROP3_BOOK_FACTS);

/** Clears every `sig3*` field and drop-3 fact of `rec` in place: a flag goes false, anything else null. Returns the names cleared. */
export function clearSig3Fields(rec: Record<string, unknown>): string[] {
  const out: string[] = [];
  for (const k of Object.keys(rec).sort()) {
    if (!k.startsWith('sig3') && !FACTS.has(k)) continue;
    if (rec[k] === undefined || rec[k] === null || rec[k] === false) continue;
    rec[k] = typeof rec[k] === 'boolean' ? false : null;
    out.push(k);
  }
  return out;
}

/**
 * Clears drop 3's AI facts in the card book the AI builds for `content` (in place: the AI caches its book per content
 * object, so call it on the copy `sigOffContent` made, never on the content the sim or the other seat reads). Returns
 * the field names cleared (book fields, then `units.<field>` once per name), for the run's report.
 */
export function drop3OffBook(content: CompiledContent): string[] {
  const book = cardBook(content) as unknown as Record<string, unknown> & { units?: Record<string, Record<string, unknown> | null> };
  const cleared = clearSig3Fields(book);
  const unitFields = new Set<string>();
  for (const u of Object.values(book.units ?? {})) if (u) for (const f of clearSig3Fields(u)) unitFields.add(f);
  return [...cleared, ...[...unitFields].sort().map((f) => `units.${f}`)];
}
