/**
 * War Council helpers shared by the AI, the HUD, the tutorial and tools (DESIGN A18.5). Pure reads of
 * `content.research` and a `ResearchView`; the sim is the authority (`sim/research.ts` validates every
 * command), these only say what a side could start and what it costs before discounts.
 */
import type { Command, CompiledContent, ResearchPickDef, ResearchView, Side } from '@/contracts';

/** Each pick table's id index, built on first use (content tables are frozen, so the index never goes stale). */
const pickIndex = new WeakMap<readonly ResearchPickDef[], Map<string, ResearchPickDef>>();

/** The pick with this id, or undefined (the first pick with it, as `find` gave). */
export function researchPick(content: CompiledContent, id: string): ResearchPickDef | undefined {
  const picks = content.research.picks;
  let ix = pickIndex.get(picks);
  if (!ix) {
    ix = new Map();
    for (const p of picks) if (!ix.has(p.id)) ix.set(p.id, p);
    pickIndex.set(picks, ix);
  }
  return ix.get(id);
}

/** The window position (0-based) at which `rank` opens for a window of `length` ages, or null (A18.5.1). */
export function rankOpensAt(content: CompiledContent, rank: 1 | 2 | 3, length: number): number | null {
  let best: readonly number[] = [];
  let bestLen = 0;
  for (const k of Object.keys(content.research.unlockAt)) {
    const n = Number(k);
    const row = content.research.unlockAt[k];
    if (!row || !Number.isInteger(n) || n > length || n < bestLen) continue;
    best = row;
    bestLen = n;
  }
  return best[rank - 1] ?? null;
}

/** List price of a pick in whole gold (the underdog discount, −20%, is applied by the sim). */
export function researchCost(content: CompiledContent, p: ResearchPickDef): number {
  return content.research.cost[p.track][p.rank - 1] ?? 0;
}

/** The research command for a pick. */
export function researchCommand(side: Side, p: ResearchPickDef): Extract<Command, { t: 'research' }> {
  return p.group
    ? { t: 'research', side, track: p.track, group: p.group, rank: p.rank, pick: p.pick }
    : { t: 'research', side, track: p.track, rank: p.rank, pick: p.pick };
}

/**
 * Picks the side could start now if it had the gold: the slot is free, the pick and its pair partner
 * are not owned, its rank is open (`view.ranksOpen`, A18.5.1) and the rank below in its line is owned.
 */
export function startablePicks(content: CompiledContent, view: ResearchView): ResearchPickDef[] {
  if (view.current !== null) return [];
  const picks = content.research.picks;
  // The (line, rank) cells the side owns a pick in: one pass, instead of a scan of every pick per pick.
  const have = new Set<string>();
  const ownedIds = new Set(view.owned);
  for (const id of view.owned) {
    const q = researchPick(content, id);
    if (q) have.add(`${q.track}|${q.group ?? ''}|${q.rank}`);
  }
  return picks.filter((p) => {
    if (ownedIds.has(p.id) || p.rank > view.ranksOpen) return false;
    const k = `${p.track}|${p.group ?? ''}|`;
    if (have.has(k + p.rank)) return false;
    if (p.rank > 1 && !have.has(k + (p.rank - 1))) return false;
    return true;
  });
}

/**
 * The next Economy income pick (Granary, then Market) the side could start now, or null: the HUD's
 * gold-counter tap and simple scripts use it where the Treasury used to be (A18.5.4).
 */
export function nextIncomePick(content: CompiledContent, view: ResearchView): ResearchPickDef | null {
  const income = startablePicks(content, view).filter((p) => p.track === 'economy' && p.effects.some((e) => e.kind === 'income'));
  income.sort((a, b) => a.rank - b.rank);
  return income[0] ?? null;
}

/** Income of a pick, milli-gold per second (0 for picks without income). */
export function pickIncomeMilliPerSec(p: ResearchPickDef): number {
  let sum = 0;
  for (const e of p.effects) if (e.kind === 'income') sum += e.milliGoldPerSec;
  return sum;
}

/**
 * Summed Economy income of the owned picks, milli-gold per second (for gold-per-second displays), net of an upkeep
 * (Levy, War Council III, queue item 12 prototype).
 */
export function incomeMilliPerSec(content: CompiledContent, owned: readonly string[]): number {
  let sum = 0;
  for (const id of owned) {
    const p = researchPick(content, id);
    if (!p) continue;
    for (const e of p.effects) if (e.kind === 'income' || e.kind === 'upkeep') sum += e.milliGoldPerSec;
  }
  return sum;
}

// War Council III (queue item 12 prototype, behind `upgradePaths`): what the HUD and the bots show and plan with.

/** Levy: the bp a side's owned picks take off a card's train price (0 on live content and for non-Commons). */
export function unitCostCutBp(content: CompiledContent, owned: readonly string[], card: string): number {
  const rarity = content.units[card]?.rarity;
  if (!rarity || owned.length === 0) return 0;
  let bp = 0;
  for (const id of owned) {
    const p = researchPick(content, id);
    if (!p) continue;
    for (const e of p.effects) if (e.kind === 'unitCost' && e.rarity === rarity) bp += e.bp;
  }
  return bp;
}

/** Guildhall: the training queue's length for a side owning `owned` (`base` on live content), never below 1. */
export function queueMaxOwned(content: CompiledContent, base: number, owned: readonly string[]): number {
  let n = base;
  for (const id of owned) {
    const p = researchPick(content, id);
    if (!p) continue;
    for (const e of p.effects) if (e.kind === 'queue') n += e.delta;
  }
  return n < 1 ? 1 : n;
}

