/**
 * Item 55 P5 (docs/design-history/item55-audit-2.md section 5.5): the found players of Ranked. A Ladder request
 * from Home's Battle (`online: true`) is shown as a player the simulated search found (owner decision
 * 2026-10-07), so it must not carry what only a labelled AI carries: The Warden's army, an AI disclosure.
 * The labelled-AI Ladder stays as it was.
 */
import { describe, expect, it } from 'vitest';
import { isReleased } from '@/content';
import { recruits } from '@/content/recruits';
import type { AgeId, CardId, OpponentSpec, SaveDoc } from '@/contracts';
import { formatAges } from '../formats';
import { allowedPlan, commanderInfo, generalDef, ladderGenerals } from '../matchmaking';
import { ageCards, inArenaPool, RARITY_INDEX } from '../tables';
import { C, M, TestClock, scripted } from './helpers';

function ladderSave(arenaIndex: number, o: Partial<SaveDoc> = {}): SaveDoc {
  const s = scripted(3, arenaIndex);
  return { ...s, flags: { ...s.flags, 'meta.ladderPlayed': true }, ...o };
}

function pick(s: SaveDoc, online: boolean, format = 'full'): OpponentSpec {
  return M.pickOpponent(s, 'ladder', C, new TestClock(), { format, ...(online ? { online: true } : {}) });
}

describe('design-2: The Warden never comes through the search', () => {
  it('no found player in Arena 8 is The Warden or carries a disclosure; the labelled Ladder keeps him', () => {
    let wardenLabelled = 0;
    const n = 600;
    for (let m = 0; m < n; m += 1) {
      const s = ladderSave(7, { matchesPlayed: m });
      const found = pick(s, true);
      expect(found.generalId).not.toBe('warden');
      expect(found.disclosures).toEqual([]);
      expect(found.isAI).toBe(true);
      if (pick(s, false).generalId === 'warden') wardenLabelled += 1;
    }
    // matchmaking.test.ts holds the 20% rate on the labelled Ladder; here it only has to stay alive.
    expect(wardenLabelled / n).toBeGreaterThan(0.16);
    expect(wardenLabelled / n).toBeLessThan(0.24);
  });

  it('no found player carries a disclosure in any arena, the first Ladder match included', () => {
    for (let arena = 0; arena < C.arenas.list.length; arena += 1) {
      for (let m = 0; m < 60; m += 1) {
        const first = m === 0;
        const base = ladderSave(arena, { matchesPlayed: m });
        const s = first ? { ...base, flags: { ...base.flags, 'meta.ladderPlayed': false } } : base;
        expect(pick(s, true, 'short').disclosures).toEqual([]);
      }
    }
  });
});

/** The troops of a plan, age by age, as one comparable key (slot order ignored). */
function troopKey(o: Pick<OpponentSpec['side'], 'loadouts'>, ages: readonly AgeId[]): string {
  return ages.map((a) => [...(o.loadouts[a]?.units ?? [])].filter((c): c is CardId => c !== null).sort().join(',')).join('|');
}

function planCards(o: OpponentSpec): CardId[] {
  return Object.values(o.side.loadouts).flatMap((l) => [...(l?.units ?? []), ...(l?.turrets ?? [])]).filter((c): c is CardId => c !== null);
}

describe('design-1: a found player is a recruit with a collection of its own', () => {
  it('no found player fields a General plan in Arenas 2 to 8, and the lists vary', () => {
    for (let arena = 1; arena < C.arenas.list.length; arena += 1) {
      const a = C.arenas.list[arena]!;
      const ages = formatAges(C, 'full');
      const s0 = ladderSave(arena);
      // Every General's plan as the labelled Ladder fields it here (a Commander borrows one of the same plans).
      const generals = new Set(
        C.generals.commanderPersonalities.map((g) => troopKey({ loadouts: allowedPlan(C, generalDef(C, g)!.warPlan, ages, a.botMaxRarity, {}, a.index - 1) }, ages)),
      );
      const lists = new Set<string>();
      const n = 200;
      for (let m = 0; m < n; m += 1) {
        const found = pick({ ...s0, matchesPlayed: m }, true);
        const key = troopKey(found.side, ages);
        expect(generals.has(key), `arena ${arena + 1} match ${m}`).toBe(false);
        lists.add(key);
      }
      // The audit measured 8 lists in 400 (one per brain); a recruit's draw gives nearly one per match.
      expect(lists.size, `arena ${arena + 1}`).toBeGreaterThan(n * 0.9);
    }
  });

  it('every plan is one a player of that arena could field', () => {
    for (let arena = 0; arena < C.arenas.list.length; arena += 1) {
      const a = C.arenas.list[arena]!;
      const cap = recruits.epicCap[arena]!;
      for (let m = 0; m < 60; m += 1) {
        const found = pick(ladderSave(arena, { matchesPlayed: m }), true, 'full');
        const info = commanderInfo(found.generalId);
        expect(info, found.generalId).not.toBeNull();
        expect(C.generals.commanderPersonalities).toContain(info!.personalityOf);
        for (const age of formatAges(C, 'full')) {
          const l = found.side.loadouts[age]!;
          expect(l.units).toHaveLength(7);
          expect(l.turrets).toHaveLength(2);
          const units = l.units.filter((c): c is CardId => c !== null);
          const towers = l.turrets.filter((c): c is CardId => c !== null);
          expect(new Set(units).size).toBe(units.length);
          expect(new Set(towers).size).toBe(towers.length);
          const { units: pool, turrets } = ageCards(C, age);
          for (const id of [...units, ...towers]) {
            expect([...pool, ...turrets]).toContain(id);
            const d = (C.units[id] ?? C.turrets[id])!;
            // No Legendary here: the scripted save brings none (A6.8 follows the player's).
            expect(d.rarity).not.toBe('legendary');
            expect(RARITY_INDEX[d.rarity]).toBeLessThanOrEqual(RARITY_INDEX[a.botMaxRarity]);
            expect(isReleased(C, id)).toBe(true);
            expect(inArenaPool(C, id, arena)).toBe(true);
          }
          expect(units.filter((id) => C.units[id]!.rarity === 'epic').length).toBeLessThanOrEqual(cap);
          // One of each core role group the age's pool has (a plan a player builds).
          for (const g of recruits.core) {
            if (recruits.lean[info!.personalityOf]?.troops[g] === 0) {
              expect(units.some((id) => C.units[id]!.group === g), `${age} ${g}`).toBe(false);
              continue;
            }
            if (pool.some((id) => C.units[id]!.group === g && RARITY_INDEX[C.units[id]!.rarity] <= RARITY_INDEX[a.botMaxRarity])) {
              expect(units.some((id) => C.units[id]!.group === g), `${age} ${g}`).toBe(true);
            }
          }
          expect(towers.length).toBeGreaterThan(0);
        }
        // The favourite card sits in the plan (A7.4's train bonus follows it).
        if (info!.favoriteCard) expect(planCards(found)).toContain(info!.favoriteCard);
      }
    }
  });

  it('its card levels spread around its level: −1 to +1 per card, the mean held, summons and the rest at its level', () => {
    let sum = 0;
    let cards = 0;
    let levels = 0;
    let fractional = 0;
    const n = 300;
    for (let m = 0; m < n; m += 1) {
      const found = pick(ladderSave(4, { matchesPlayed: m }), true);
      const own = new Set(planCards(found));
      for (const id of own) {
        const d = found.side.levels[id]!;
        expect(Math.abs(d - found.level)).toBeLessThanOrEqual(1);
        sum += d - found.level;
        cards += 1;
      }
      for (const [id, lv] of Object.entries(found.side.levels)) if (!own.has(id)) expect(lv, id).toBe(found.level);
      const mean = [...own].reduce((x, id) => x + found.side.levels[id]!, 0) / own.size;
      if (mean !== Math.trunc(mean)) fractional += 1;
      levels += found.level;
    }
    // The spread is symmetric: the mean offset per card stays near 0 (difficulty and the gates hold).
    expect(Math.abs(sum / cards)).toBeLessThan(0.05);
    // The average level is still the arena's (the Commander's −1 / 0 / +1 roll).
    expect(Math.abs(levels / n - C.arenas.list[4]!.botLevel)).toBeLessThan(0.15);
    // A whole-number level that always equals the arena was the tell: most means now have a fraction.
    expect(fractional / n).toBeGreaterThan(0.8);
  });

  it('at the floor level every card plays at its level', () => {
    for (let m = 0; m < 200; m += 1) {
      const found = pick(ladderSave(0, { matchesPlayed: m }), true, 'short');
      if (found.level !== 1) continue;
      for (const id of planCards(found)) expect(found.side.levels[id]).toBe(1);
    }
  });

  it('every length of the same match finds the same brain at the same level; the next match someone else', () => {
    const brains = new Set<string>();
    for (let m = 0; m < 40; m += 1) {
      const s = ladderSave(5, { matchesPlayed: m });
      const [a, b, c] = (['short', 'standard', 'full'] as const).map((f) => pick(s, true, f));
      expect(commanderInfo(b!.generalId)!.personalityOf).toBe(commanderInfo(a!.generalId)!.personalityOf);
      expect(c!.level).toBe(a!.level);
      expect(pick(s, true, 'full')).toEqual(c);
      brains.add(commanderInfo(a!.generalId)!.personalityOf);
    }
    expect(brains.size).toBeGreaterThanOrEqual(6);
  });

  it('the first Ranked match plays Kettle\'s brain as a recruit, not Captain Kettle\'s plan', () => {
    const s0 = ladderSave(1);
    const s = { ...s0, flags: { ...s0.flags, 'meta.ladderPlayed': false } };
    const found = pick(s, true, 'short');
    expect(commanderInfo(found.generalId)?.personalityOf).toBe('kettle');
    expect(pick(s, false, 'short').generalId).toBe('kettle');
  });

  it('Arena 8 fields Commons from Gunpowder on (the A6.8 check); Short and Arena 7 do not move', () => {
    const saved = recruits.byArena;
    const without = (f: () => OpponentSpec): OpponentSpec => {
      Object.assign(recruits, { byArena: {} });
      try {
        return f();
      } finally {
        Object.assign(recruits, { byArena: saved });
      }
    };
    const late = (o: OpponentSpec): CardId[] =>
      (['gunpowder', 'industrial'] as AgeId[]).flatMap((age) => (o.side.loadouts[age]?.units ?? []).filter((id): id is CardId => id !== null));
    const share = (os: OpponentSpec[], rarity: string): number => {
      const ids = os.flatMap(late).filter((id) => C.units[id]?.rarity !== 'legendary');
      return ids.filter((id) => C.units[id]?.rarity === rarity).length / ids.length;
    };
    const now: OpponentSpec[] = [];
    const before: OpponentSpec[] = [];
    for (let m = 0; m < 80; m += 1) {
      const s8 = ladderSave(7, { matchesPlayed: m });
      const s7 = ladderSave(6, { matchesPlayed: m });
      expect(pick(s8, true, 'short')).toEqual(without(() => pick(s8, true, 'short')));
      expect(pick(s7, true, 'standard')).toEqual(without(() => pick(s7, true, 'standard')));
      now.push(pick(s8, true, 'standard'));
      before.push(without(() => pick(s8, true, 'standard')));
    }
    expect(share(now, 'common')).toBeGreaterThan(share(before, 'common') + 0.15);
    expect(share(now, 'rare') + share(now, 'epic')).toBeLessThan(share(before, 'rare') + share(before, 'epic') - 0.15);
  });

  it('the labelled Ladder still fields the General and Commander plans', () => {
    let named = 0;
    for (let m = 0; m < 200; m += 1) {
      const o = pick(ladderSave(5, { matchesPlayed: m }), false, 'full');
      if (ladderGenerals(C, o.tier).some((g) => g.id === o.generalId)) named += 1;
      // A labelled pick's cards all play at its level (no spread).
      for (const id of planCards(o)) if (C.units[id]?.rarity !== 'legendary') expect(o.side.levels[id]).toBe(o.level);
    }
    expect(named).toBeGreaterThan(20);
  });
});
