/**
 * Item 15's phase 3, the Samurai Age (`docs/design-history/item15-samurai-age.md`), behind its switch: the overlay
 * compiles on the merged tables, the age sits at index 3 with every later age one up, its windows and roster follow the
 * design, its meta rows land, and nothing outside a build that asks for it moves.
 */
import { describe, expect, it } from 'vitest';
import type { UnitDef } from '@/contracts/content';
import { buildTables, contentFor, hasShogun, isMerged, shogunCounterDrop } from '../drops';
import { baseMetaTables, content } from '../index';
import { AGE_ORDER, CONTENT_AGE_ORDER } from '../ages';
import { raw } from '../raw';
import { applyMerge15 } from '../raw/merge15';
import {
  FIRST_CUT,
  SHOGUN,
  SHOGUN_GENERAL_PLANS,
  SHOGUN_LIVE,
  SHOGUN_MIN_DROP,
  SHOGUN_ROAD_TILE,
  SHOGUN_TABLES,
  WINDOW_XP_8,
  applyShogun,
  shogunCards,
  shogunRaw,
} from '../raw/shogun';
import { WINDOW_XP } from '../raw/economy';
import { roadAmber } from '../trophyRoad';
import { validateContent } from '../schema';

const s2 = contentFor({ signatures: 2, shogun: true });
const s3 = contentFor({ signatures: 3, shogun: true });
const merged2 = contentFor({ signatures: 2, merge15: true });

function unit(id: string): UnitDef {
  const u = s2.units[id];
  if (!u) throw new Error(id);
  return u;
}

const TROOPS = SHOGUN_TABLES.units.filter((u) => !u.hidden);

/**
 * The schema findings a build with the age still has, waiting on a named answer (the report's question): 3.3's Field
 * powers break A5.7's template, a drop, a rally and a cloud (three supports) and no assault or precision tool (the
 * design's own text says it follows Medieval's template, whose Field holds a charge and a Suppress).
 */
function openFindings(c: typeof s2): string[] {
  return validateContent(c).map((x) => `${x.path} | ${x.message}`);
}
const A57 = [
  'ages.shogun | Field: one assault (charge or front barrage) per kit (A5.7)',
  'ages.shogun | Field: one precision or siege tool (strike or Suppress) per kit (A5.7)',
  'ages.shogun | Field: one support (buff, cloud or drop) per kit (A5.7)',
];

describe('the switch is off, and nothing outside a build with the age moves', () => {
  it('keeps the live game and every other build as they were', () => {
    expect(SHOGUN_LIVE).toBe(false);
    expect(content.order.ages).toEqual([...AGE_ORDER]);
    expect(content.hash).toBe('7261ed9b');
    expect(contentFor({ signatures: 1 }).hash).toBe('d20a3fe7');
    expect(contentFor({ signatures: 2 }).hash).toBe('8fd22de2');
    expect(merged2.hash).toBe('4119d438');
    expect(contentFor({ signatures: 0, merge15: true }).hash).toBe('e5483d3d');
    expect(Object.keys(content.ages)).not.toContain(SHOGUN);
  });

  it('caches builds with the age apart from the merged builds, and the age implies the merge', () => {
    expect(contentFor({ signatures: 2, shogun: true })).toBe(s2);
    expect(contentFor({ signatures: 2, merge15: true, shogun: true })).toBe(s2);
    expect(s2).not.toBe(merged2);
    expect(s2.hash).not.toBe(merged2.hash);
    expect(isMerged({ signatures: 2, shogun: true })).toBe(true);
    expect(hasShogun({ signatures: 2, merge15: true })).toBe(false);
  });

  it('needs drop 2 under it (the rows read its Spotting), and refuses unmerged tables or a second application', () => {
    expect(SHOGUN_MIN_DROP).toBe(2);
    expect(() => buildTables({ signatures: 1, shogun: true })).toThrow(/drop 2 or later/);
    expect(() => shogunRaw(raw)).toThrow(/merge first/);
    const m = applyMerge15(raw, baseMetaTables);
    expect(() => shogunRaw(shogunRaw(m.raw))).toThrow(/already/);
  });

  it('never mutates its inputs and shares the rows it does not touch', () => {
    const m = applyMerge15(raw, baseMetaTables);
    const before = JSON.stringify(m);
    const out = applyShogun(m.raw, m.meta);
    expect(JSON.stringify(m)).toBe(before);
    expect(out.raw.ages[0]).toBe(m.raw.ages[0]);
    expect(out.meta.quests).toBe(m.meta.quests);
  });
});

describe('the age in the content (1.1, 1.3)', () => {
  it('validates at drops 2 and 3 but for the open A5.7 question, with its own counter matrix', () => {
    expect(openFindings(s2)).toEqual(A57);
    expect(openFindings(s3)).toEqual(A57);
    expect(shogunCounterDrop(2)).toBe(2);
    expect(shogunCounterDrop(3)).toBe(2);
    for (const u of TROOPS) expect(s2.counters[u.id]?.['footman'], u.id).toBeTypeOf('number');
  });

  it('sits at index 3 between the Medieval and Gunpowder ages, P 1.57, and moves every later age one up', () => {
    expect(s2.order.ages).toEqual(['stone', 'bronze', 'medieval', SHOGUN, 'gunpowder', 'industrial', 'modern', 'future']);
    expect(CONTENT_AGE_ORDER.indexOf(SHOGUN)).toBe(3);
    expect(s2.ages[SHOGUN]).toMatchObject({ index: 3, pBp: 15700, baseHp: 12560, xpToNext: 800 });
    for (const id of ['gunpowder', 'industrial', 'modern', 'future'] as const) expect(s2.ages[id]?.index).toBe((merged2.ages[id]?.index ?? 0) + 1);
    for (const id of ['stone', 'bronze', 'medieval'] as const) expect(s2.ages[id]).toEqual(merged2.ages[id]);
  });

  it('keeps Short War, makes Medium War Stone to Gunpowder and the Long War and Last Base Standing all eight ages', () => {
    expect(s2.formats['short']?.ages).toEqual(['stone', 'bronze', 'medieval']);
    expect(s2.formats['standard']?.ages).toEqual(['stone', 'bronze', 'medieval', SHOGUN, 'gunpowder']);
    expect(s2.formats['standard']?.xpToNextOverride).toEqual(WINDOW_XP.slice(0, 4));
    for (const id of ['full', 'last']) {
      expect(s2.formats[id]?.ages).toEqual(s2.order.ages);
      expect(s2.formats[id]?.xpToNextOverride).toEqual([...WINDOW_XP_8]);
    }
    expect(s2.formats['full']?.finalBellMs).toBe(merged2.formats['full']?.finalBellMs);
    expect(s2.formats['tutorial']).toEqual(merged2.formats['tutorial']);
    // No seven-age window is left, and the War Path's windows exist (7.2)
    expect(Object.values(s2.formats).filter((f) => f.ages.length === 7)).toEqual([]);
    for (const id of ['w1.shogun', 'w2.medieval', 'w2.shogun', 'short.bronze', 'short.medieval', 'w4.stone', 'w4.bronze']) expect(s2.formats[id]).toBeDefined();
    expect(s2.formats['w2.medieval']?.ages).toEqual(['medieval', SHOGUN]);
    expect(s2.formats['last.bronze']).toBeUndefined();
  });

  it('sums the eight-age thresholds to 9,620 XP against the seven-age window\'s 9,150 (1.3)', () => {
    expect(WINDOW_XP_8.reduce((a, b) => a + b, 0)).toBe(9620);
    expect((merged2.formats['full']?.xpToNextOverride ?? []).reduce((a, b) => a + b, 0)).toBe(9150);
  });
});

describe('the roster (3.1-3.5)', () => {
  it('holds 20 troops (8 / 6 / 4 / 2), 6 turrets (3 / 2 / 1), 8 powers (4 / 4) and 6 forts', () => {
    const by = (r: string): number => TROOPS.filter((u) => u.rarity === r).length;
    expect([by('common'), by('rare'), by('epic'), by('legendary')]).toEqual([8, 6, 4, 2]);
    const turrets = Object.values(s2.turrets).filter((t) => t.age === SHOGUN);
    expect(['common', 'rare', 'epic'].map((r) => turrets.filter((t) => t.rarity === r).length)).toEqual([3, 2, 1]);
    const powers = Object.values(s2.powers).filter((p) => p.age === SHOGUN);
    expect([powers.filter((p) => p.slot === 'home').length, powers.filter((p) => p.slot === 'field').length]).toEqual([4, 4]);
    const forts = Object.values(s2.forts).filter((f) => f.age === SHOGUN);
    expect(forts.map((f) => f.fortKind).sort()).toEqual(['camp', 'tower', 'trap', 'trap', 'wall', 'wall']);
    expect(shogunCards()).toHaveLength(40);
  });

  it('every troop carries its signature, and the Foot Samurai the First Cut at 4.2\'s numbers', () => {
    for (const u of TROOPS) expect(unit(u.id).signature, u.id).toBeDefined();
    expect(unit('foot_samurai').signature?.family).toBe('draw');
    expect(unit('foot_samurai').abilities).toContainEqual({ kind: 'draw', readyMs: 6000, sheatheMs: 400, multBp: 20000, drawMs: 100, clearLu: 60 });
    expect(FIRST_CUT.kind).toBe('draw');
  });

  it('makes the Foot Samurai the Vanguard: the first Common Infantry by id (3)', () => {
    const infantry = TROOPS.filter((u) => u.rarity === 'common' && u.group === 'infantry').map((u) => u.id).sort();
    expect(infantry[0]).toBe('foot_samurai');
  });

  it('gives the starter kit of 3.5: four troops, two turrets, two powers and the Earthen Wall', () => {
    expect(TROOPS.filter((u) => u.starter).map((u) => u.id)).toEqual(['foot_samurai', 'whistle_archer', 'stirrup_spear', 'teppo_gunner']);
    expect(SHOGUN_TABLES.turrets.filter((t) => t.starter).map((t) => t.id)).toEqual(['arrow_slit', 'stone_drop']);
    expect(Object.values(s2.powers).filter((p) => p.age === SHOGUN && p.source === 'starter').map((p) => p.id).sort()).toEqual(['powder_pots', 'tall_grass']);
    expect(s2.forts['earthen_wall']?.source).toBe('starter');
  });

  it('scales a template card between its neighbours: base HP, the Teppo\'s pierce and the levy (1.2, 3.1)', () => {
    expect(unit('teppo_gunner').attacks[0]).toMatchObject({ damage: 40, intervalMs: 2600, pierce: { count: 2, length: 60 }, hitsAir: true, priority: 'armored' });
    expect(unit('rice_porter')).toMatchObject({ hidden: true, summon: true, cost: 0, hp: 120 });
    const levy = s2.units['ashigaru_levy'];
    expect(levy?.levy).toBe(true);
    expect(levy?.hp).toBe(84);
    expect(levy?.abilities).toEqual([]);
  });

  it('Tall Grass drops three Foot Samurai (3.3)', () => {
    expect(s2.powers['tall_grass']?.effect).toMatchObject({ kind: 'paradrop', card: 'foot_samurai', count: 3 });
  });
});

describe('the meta rows (5.5, 7.3, 7.4, item 15 5.6)', () => {
  it('gives every General a Samurai War Plan of seven troops: no Wall Miners, a Legendary only for The Warden', () => {
    for (const g of Object.values(s2.generals.list)) {
      // The mirror and the scripted Generals (Grogg's training match) bring no plan of any age next door
      if (g.mirror || g.warPlan?.['medieval'] === undefined) continue;
      const p = g.warPlan?.[SHOGUN];
      expect(p, g.id).toBeDefined();
      expect(p?.units).toHaveLength(7);
      expect(p?.units).not.toContain('wall_miners');
      const legend = (p?.units ?? []).filter((id): id is string => id !== null && s2.units[id]?.rarity === 'legendary');
      expect(legend.length > 0, g.id).toBe(g.id === 'warden');
    }
    expect(Object.keys(SHOGUN_GENERAL_PLANS)).toHaveLength(9);
    expect(s2.generals.list['warden']?.signatureCards).toContain('castle_lord');
    expect(s2.generals.list['boomsworth']?.signatureCards).toContain('province_breaker');
  });

  it('drops the age from Arena 1 on, moves Gunpowder out of Arena 1 and unlocks both ages at Arena 2\'s gate', () => {
    const [a1, a2] = s2.arenas.list;
    expect(a1?.dropAges).toEqual(['stone', 'bronze', 'medieval', SHOGUN]);
    for (const a of s2.arenas.list.slice(1)) expect(a.dropAges.slice(0, 5)).toEqual(['stone', 'bronze', 'medieval', SHOGUN, 'gunpowder']);
    const unlock = a2?.gateRewards.find((r) => r.kind === 'ageUnlock');
    expect(unlock?.kind === 'ageUnlock' ? unlock.ages : []).toEqual([SHOGUN, 'gunpowder', 'industrial', 'modern']);
  });

  it('puts the starters in every arena and the other cards at NEW_CARD_ARENA', () => {
    expect(s2.cardArena['foot_samurai']).toBeUndefined();
    expect(s2.cardArena['taketaba_bearer']).toBe(2);
    expect(s2.cardArena['wound_doctor']).toBe(3);
    expect(s2.cardArena['war_kite']).toBe(4);
    expect(s2.cardArena['castle_lord']).toBe(5);
    expect(s2.cardArena['gun_loophole']).toBe(2);
  });

  it('lays the Trophy Road items of 7.4 and the region set tile at 4,350 with the formula\'s Amber', () => {
    const at = (t: number) => s2.trophyRoad.nodes.find((n) => n.trophies === t)?.rewards ?? [];
    const cards = (t: number) => at(t).flatMap((r) => ('card' in r ? [r.card] : []));
    expect(cards(300)).toContain('war_fan');
    expect(cards(1100)).toContain('flooded_paddies');
    expect(cards(1150)).toContain('morning_fog');
    expect(cards(1200)).toContain('pikes_down');
    expect(cards(2400)).toEqual(expect.arrayContaining(['barracks_row', 'water_chestnuts', 'corner_tower']));
    expect(cards(3600)).toContain('first_arrows');
    expect(cards(4350)).toEqual(['big_drum', 'horse_fence', 'covered_pit']);
    expect(roadAmber(s2.trophyRoad, SHOGUN_ROAD_TILE.trophies)).toBe(970);
    expect(s2.trophyRoad.nodes).toHaveLength(merged2.trophyRoad.nodes.length + 1);
    // Saves store claimed nodes by their trophies, so no node already on the road moves
    for (const n of merged2.trophyRoad.nodes) expect(s2.trophyRoad.nodes.some((x) => x.trophies === n.trophies)).toBe(true);
  });

  it('names the age\'s AI Commanders within 21 letters with the space (5.5)', () => {
    const t = s2.names.commanders[SHOGUN];
    expect(t?.given.length).toBeGreaterThanOrEqual(8);
    for (const g of t?.given ?? []) for (const s of t?.surnames ?? []) expect(`${g} ${s}`.length).toBeLessThanOrEqual(21);
  });

  it('gives the age its roster shape of 3.4', () => {
    expect(s2.rosterShape[SHOGUN]?.forts).toEqual({ wall: 2, tower: 1, camp: 1, trap: 2 });
  });
});
