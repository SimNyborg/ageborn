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
  ANGLER,
  ANGLER_PLANS,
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
import { counterInputHash, duelPair, duelUnitTable, matrixBpOf } from '../counters/matrix';
import { counterDuelFor } from '../../../tools/counterDuel';
import { SIM_VERSION } from '@/sim/replay';
import shogunSig2Json from '../generated/counters.shogun.sig2.json';
import { ladderGenerals } from '@/meta/matchmaking';
import warpathEn from '@/i18n/warpath.en.json';

const s2 = contentFor({ signatures: 2, shogun: true });
const s3 = contentFor({ signatures: 3, shogun: true });
const merged2 = contentFor({ signatures: 2, merge15: true });

function unit(id: string): UnitDef {
  const u = s2.units[id];
  if (!u) throw new Error(id);
  return u;
}

const TROOPS = SHOGUN_TABLES.units.filter((u) => !u.hidden);

/** The schema findings a build with the age has: none since the ruling on push 28's question 1 (a charge and a Suppress). */
function openFindings(c: typeof s2): string[] {
  return validateContent(c).map((x) => `${x.path} | ${x.message}`);
}

describe('the switch is off, and nothing outside a build with the age moves', () => {
  it('keeps the live game and every other build as they were', () => {
    expect(SHOGUN_LIVE).toBe(false);
    expect(content.order.ages).toEqual([...AGE_ORDER]);
    // re-pinned for the A2.7 reach retarget (SIM_VERSION 10.1.0: `battle.reachRetarget`; before: 7261ed9b, d20a3fe7,
    // 30643b66, 49d39cb0, e5483d3d)
    expect(content.hash).toBe('ae96420f');
    // DROP1-MODERN-LANE (2027-01-02: drop 1's Bazooka Trooper at damage 69, inherited by every later build; before:
    // d4973043, a6c6e5b2, 3a3149a0, 760f5fa6, 60691516, 7e2f5720)
    expect(contentFor({ signatures: 1 }).hash).toBe('b8bd265c');
    expect(contentFor({ signatures: 2 }).hash).toBe('effad0e1');
    expect(merged2.hash).toBe('430d838f');
    expect(contentFor({ signatures: 0, merge15: true }).hash).toBe('05fd3905');
    // the drop 3 and merged drop 3 builds, and the builds with the age (push 36's review, ruling 4), re-pinned at the
    // A2.7 merge for the same reason (before: 5cd5e2f4, 0157082c, 070ecbec, e0d234fc); the two builds with the age
    // moved again with merge15 push 39 part 2's Teppo Gunner and Banner Taker numbers (on its own branch, before
    // A2.7: e6f8a39a, e7b8abba; with both: 7c714c7a, dcb51c1a), and again with the Bamboo Bearer's 360 HP and 16
    // damage (ruling 2 on push 39 part 2, after A2.7: 7dd9021b, cf133821), and with Reed Beds' rally, the War Fan at 125
    // and First Arrows at 80 (the ruling on push 41's question 1: 76d09d63, 17cec779); push 40's Steward counters left them:
    // `signature` is presentation; the content hash
    // does not cover War Path meta, so Lady Angler's L10 level is pinned below, not here
    // drop 3 re-pinned with its Future half (C3b; before: b3a996a0 unmerged, 3801d534 merged, dcb51c1a with the age);
    // drop 3 implies the merge, so the two builds are one. All of them moved again with DROP2-NUMBERS (2027-01-01: drop
    // 2's Grenadier at HP 262 and its regenerated matrices; before: 95c1688e, 7c714c7a, 45432cb8), and the drop 2 and
    // merged drop 2 pins above with it (before: 401860da, 5bda8648)
    expect(contentFor({ signatures: 3 }).hash).toBe('5a3b559b');
    expect(contentFor({ signatures: 3, merge15: true })).toBe(contentFor({ signatures: 3 }));
    // with this branch's Samurai numbers (the rally, the Bearer, the Teppo, the Banner Taker) on top: merge15 push 46
    // (3ce5751f, d8fbb6ad); then the four Home powers (the Home starter ruling, push 47); then DROP1-MODERN-LANE's Bazooka
    // Trooper (before: 68ce873c, 389d370a)
    expect(s2.hash).toBe('e0829895');
    expect(s3.hash).toBe('4748ff15');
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
  it('validates at drops 2 and 3, A5.7\'s Field template included, with its own counter matrix', () => {
    expect(openFindings(s2)).toEqual([]);
    expect(openFindings(s3)).toEqual([]);
    expect(shogunCounterDrop(2)).toBe(2);
    expect(shogunCounterDrop(3)).toBe(2);
    for (const u of TROOPS) expect(s2.counters[u.id]?.['footman'], u.id).toBeTypeOf('number');
  });

  it('records the hash of the drop-2 duel inputs its matrix was made from (stale only by a later content change)', () => {
    // Informational, as the merged matrix's (merge15.test.ts): a mismatch means the age's rows changed since the last
    // run. `npx tsx tools/counters.ts --shogun --signatures 2 --check` reports it; rerun without --check to regenerate.
    const t = buildTables({ signatures: 2, shogun: true }).raw;
    const now = `shogun-sig2-${counterInputHash(t.ages.flatMap((x) => x.units), t.economy, t.battle, SIM_VERSION)}`;
    const file = shogunSig2Json as { inputHash: string };
    if (file.inputHash !== now) console.info(`counters.shogun.sig2.json is stale (${file.inputHash} vs ${now}): npx tsx tools/counters.ts --shogun --signatures 2`);
    expect(file.inputHash.startsWith('shogun-sig2-')).toBe(true);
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
    expect(Object.values(s2.powers).filter((p) => p.age === SHOGUN && p.source === 'starter').map((p) => p.id).sort()).toEqual(['powder_pots', 'reed_beds']);
    expect(s2.forts['earthen_wall']?.source).toBe('starter');
  });

  it('pins the tuned Teppo Gunner (above its template since phase 4e; 250 HP since its second pass), its pierce and the levy (1.2, 3.1)', () => {
    expect(unit('teppo_gunner').attacks[0]).toMatchObject({ damage: 55, intervalMs: 2000, range: 200, pierce: { count: 2, length: 60 }, hitsAir: true, priority: 'armored' });
    expect(unit('teppo_gunner').hp).toBe(250);
    expect(unit('rice_porter')).toMatchObject({ hidden: true, summon: true, cost: 0, hp: 120 });
    const levy = s2.units['ashigaru_levy'];
    expect(levy?.levy).toBe(true);
    expect(levy?.hp).toBe(84);
    expect(levy?.abilities).toEqual([]);
  });

  it('fills A5.7\'s Field with an assault and a precision tool: the War Fan charges, Morning Fog suppresses (ruling on push 28)', () => {
    expect(s2.powers['war_fan']).toMatchObject({ family: 'charge', reach: 'front', effect: { kind: 'stampede', runners: 3, damage: 100, maxHitsPerEnemy: 2 } });
    expect(s2.powers['morning_fog']).toMatchObject({ family: 'suppress', reach: 'front', effect: { kind: 'suppress', durationMs: 5000 } });
  });

  it('pins the Banner Taker of 4e\'s second pass: cleave 3, 72 per 1.9 s, 1,500 HP (G4 against the Stirrup Spear and the Lineage Reciter)', () => {
    expect(unit('banner_taker').attacks[0]).toMatchObject({ damage: 72, intervalMs: 1900, cleave: { count: 3, reach: 35 } });
    expect(unit('banner_taker').hp).toBe(1500);
  });

  it('names the counters the rulings on push 28 chose: what beats the Foot Samurai, and the Pike Pair\'s from afar', () => {
    expect(s2.units['foot_samurai']?.signature?.counters).toEqual(['pike_pair', 'stirrup_spear', 'gate_mallet', 'lineage_reciter']);
    expect(s2.units['pike_pair']?.signature?.counters).toEqual(['pot_lobber', 'far_shot', 'castle_lord']);
  });

  it('names the Rice Steward\'s counters as ruling 3 on push 39 part 2 chose: no Pot Lobber, the Banner Taker third', () => {
    expect(s2.units['rice_steward']?.signature?.counters).toEqual(['war_kite', 'far_shot', 'banner_taker']);
    // named counters are presentation: the content hash does not cover them (pinned once, in the block above)
  });

  it('the Bamboo Bearer has more HP and less damage than at push 39 part 2, cost and reach kept (G4 against the Foot Samurai)', () => {
    const b = s2.units['taketaba_bearer'];
    expect(b).toMatchObject({ cost: 50, hp: 360 });
    expect(b?.attacks[0]).toMatchObject({ damage: 16, intervalMs: 1000, range: 18 });
  });

  it('pins the four Home powers as the Home starter ruling on pushes 42-43 set them', () => {
    expect(s2.powers['powder_pots']).toMatchObject({ cost: 75, maxTargets: 4 });
    expect(s2.powers['powder_pots']?.effect).toMatchObject({ kind: 'barrage', durationMs: 1500, damage: 95 });
    expect(s2.powers['flooded_paddies']).toMatchObject({ cost: 75, reloadMs: 25000, maxTargets: 6, aiValueBp: 5500 });
    expect(s2.powers['flooded_paddies']?.effect).toMatchObject({ zone: 350, durationMs: 12000, damagePerPulse: 4, statuses: [{ kind: 'snare', magnitudeBp: 5000 }] });
    expect(s2.powers['pikes_down']).toMatchObject({ cost: 75, maxTargets: 3 });
    expect(s2.powers['big_drum']).toMatchObject({ cost: 75, reloadMs: 35000, maxTargets: 6 });
    expect(s2.powers['big_drum']?.effect).toMatchObject({ damagePerPulse: 108 });
  });

  it('Reed Beds is a rally, the War Fan costs 125 and First Arrows deal 80 (ruling on push 41\'s question 1)', () => {
    expect(s2.powers['reed_beds']).toMatchObject({ family: 'rally', reach: 'army', cost: 75, reloadMs: 30000, maxTargets: 8, source: 'starter' });
    expect(s2.powers['reed_beds']?.effect).toMatchObject({ kind: 'buffAll', maxTargets: 8 });
    expect(s2.powers['war_fan']?.cost).toBe(125);
    expect(s2.powers['first_arrows']?.effect).toMatchObject({ damagePerPulse: 80 });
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
    expect(t?.given.length).toBe(10);
    // the copy pass's two sourced names; never Gonbei (the Japanese "John Doe"), Kanbei, Hanbei or Tome (5.5)
    expect(t?.given).toEqual(expect.arrayContaining(['Zenbei', 'Masa']));
    for (const no of ['Gonbei', 'Kanbei', 'Hanbei', 'Tome']) expect(t?.given).not.toContain(no);
    for (const g of t?.given ?? []) for (const s of t?.surnames ?? []) expect(`${g} ${s}`.length).toBeLessThanOrEqual(21);
  });

  it('gives the age its roster shape of 3.4', () => {
    expect(s2.rosterShape[SHOGUN]?.forts).toEqual({ wall: 2, tower: 1, camp: 1, trap: 2 });
  });
});

describe('the War Path region (7.2)', () => {
  const w = s2.warPath;
  const level = (id: string) => {
    const l = w.levels[id];
    if (!l) throw new Error(id);
    return l;
  };

  it('puts the region between the Medieval and Gunpowder regions, with the Moon still the Future\'s second chapter', () => {
    expect(w.regions.map((r) => r.age)).toEqual(['stone', 'bronze', 'medieval', SHOGUN, 'gunpowder', 'industrial', 'modern', 'future']);
    const r = w.regions.find((x) => x.age === SHOGUN);
    expect(r?.baseTier).toBe(3);
    expect(r?.levels).toEqual(Array.from({ length: 10 }, (_, i) => `wp.shogun.l${String(i + 1).padStart(2, '0')}`));
    expect(r?.sides).toEqual(['wp.shogun.s1', 'wp.shogun.s2']);
    expect(w.regions.at(-1)?.chapters?.map((c) => c.id)).toEqual(['future', 'cosmic']);
    expect(w.order).toHaveLength(merged2.warPath.order.length + 10);
  });

  it('leaves every other region as the merged build has it, and every other level but the windows the age shifts (push 36\'s review, ruling 4)', () => {
    for (const [withAge, base] of [[s2, merged2], [s3, contentFor({ signatures: 3, merge15: true })]] as const) {
      const wa = withAge.warPath;
      const wb = base.warPath;
      for (const r of wb.regions) expect(wa.regions.find((x) => x.age === r.age), r.age).toEqual(r);
      // the regions after the age play windows one age later in the order with it (its neighbour's shift, 1.3)
      const order = wa.regions.map((x) => x.age);
      const shifted = (f: string): string => {
        const [kind, start] = f.split('.') as [string, string];
        return `${kind}.${order[order.indexOf(start as (typeof order)[number]) + 1]}`;
      };
      const after = new Set(order.slice(order.indexOf(SHOGUN) + 1));
      let moved = 0;
      for (const [id, l] of Object.entries(wb.levels)) {
        const m = wa.levels[id];
        expect(m, id).toBeDefined();
        if (!m) continue;
        expect({ ...m, format: l.format }, id).toEqual(l);
        if (m.format !== l.format) {
          moved += 1;
          expect(after.has(m.region), id).toBe(true);
          expect(m.format, id).toBe(shifted(l.format));
        }
      }
      expect(moved).toBe(13);
      expect(wa.levels['wp.shogun.l10']?.botLevel).toBe(4);
    }
  });

  it('plays 7.2\'s Generals, windows and rewards', () => {
    const r = w.regions.find((x) => x.age === SHOGUN);
    expect(r?.levels.map((id) => level(id).general)).toEqual(['moss', 'kettle', 'twins', 'boomsworth', 'ledger', 'pip', 'kettle', 'rook', 'tempest', ANGLER]);
    expect(r?.levels.map((id) => level(id).format)).toEqual([
      'w1.shogun', 'w2.medieval', 'w2.medieval', 'w2.medieval', 'short.bronze', 'w1.shogun', 'w2.medieval', 'w2.medieval', 'w2.medieval', 'w4.stone',
    ]);
    expect(level('wp.shogun.l01').teaches).toBe('firstCut');
    expect(level('wp.shogun.l03').reward.card).toBe('wound_doctor');
    expect(level('wp.shogun.l06').modifiers).toEqual(['power_hour']);
    expect(level('wp.shogun.l07').modifiers).toEqual(['sudden_siege']);
    const boss = level('wp.shogun.l10');
    // her level is an override (ruling 5 on push 35's review): the region rule gives a boss its region's level + 1 (5)
    expect(level('wp.shogun.l09').botLevel).toBe(4);
    expect(boss).toMatchObject({ role: 'boss', botLevel: 4, reward: { amber: 60, capsule: 'silver', card: 'war_kite' }, boss: { baseHpBp: 5000, extraTurret: 'arrow_slit' } });
    expect([level('wp.shogun.s1').general, level('wp.shogun.s2').general]).toEqual(['tempest', 'moss']);
    expect(level('wp.shogun.s1').format).toBe('w2.medieval');
    for (const id of [...(r?.levels ?? []), ...(r?.sides ?? [])]) expect(s2.formats[level(id).format], id).toBeDefined();
  });

  it('grants the age\'s War Path cards at the levels 7.2 names', () => {
    const at = (id: string) => [...Object.values(s2.powers), ...Object.values(s2.forts)].filter((x) => x.age === SHOGUN && x.source === 'warPath').find((x) => x.id === id);
    expect(at('first_arrows')?.warPathLevel).toBe(3);
    expect(at('barracks_row')?.warPathLevel).toBe(4);
    expect(at('flooded_paddies')?.warPathLevel).toBe(5);
    expect(at('water_chestnuts')?.warPathLevel).toBe(6);
    expect(at('morning_fog')?.warPathLevel).toBe(7);
    expect(at('corner_tower')?.warPathLevel).toBe(8);
    expect(at('pikes_down')?.warPathLevel).toBe(9);
    expect(at('big_drum')?.warPathSide).toBe(1);
    expect(at('horse_fence')?.warPathSide).toBe(2);
  });

  it('shifts the neighbour: the Gunpowder region plays windows that start one age later, and no level id moves', () => {
    expect(level('wp.gunpowder.l02').format).toBe('w2.shogun');
    expect(merged2.warPath.levels['wp.gunpowder.l02']?.format).toBe('w2.medieval');
    expect(level('wp.gunpowder.l10').format).toBe('w4.bronze');
    expect(merged2.warPath.levels['wp.gunpowder.l10']?.format).toBe('w4.stone');
    for (const id of merged2.warPath.order) expect(w.levels[id], id).toBeDefined();
    // Stone to Medieval play what they played
    for (const id of merged2.warPath.order.filter((x) => /^wp\.(stone|bronze|medieval)\./.test(x))) expect(level(id)).toEqual(merged2.warPath.levels[id]);
  });

  it('names every level, side node and the region', () => {
    const t = (warpathEn as { warPath: { level: Record<string, Record<string, string>>; region: Record<string, string>; regionShort: Record<string, string>; teach: Record<string, string> } }).warPath;
    for (const n of [...Array.from({ length: 10 }, (_, i) => `l${String(i + 1).padStart(2, '0')}`), 's1', 's2']) expect(t.level[SHOGUN]?.[n], n).toBeTruthy();
    expect(t.region[SHOGUN]).toBe('Samurai Age');
    expect(t.regionShort[SHOGUN]).toBe('Samurai');
    expect(t.teach['firstCut']).toBeTruthy();
  });
});

describe('Lady Angler (7.1)', () => {
  const g = s2.generals.list[ANGLER];

  it('comes with the age only, before Echo, and plays the ambush personality at tiers V-VIII with no hidden bonus', () => {
    expect(g).toBeDefined();
    expect(merged2.generals.list[ANGLER]).toBeUndefined();
    expect(content.generals.list[ANGLER]).toBeUndefined();
    expect(s2.generals.order.slice(-2)).toEqual([ANGLER, 'echo']);
    expect(g).toMatchObject({ personality: 'ambush', tiers: [5, 8], legendaryLevel: null, counterWeightBp: 10000, baseStartBp: 10000, scripted: false, mirror: false });
    expect(g?.weights).toEqual({ aggr: 40, turret: 60, economy: 50, greed: 50, patience: 90, legendary: 40, hold: 85 });
    expect(s2.generals.conquest.board.map((b) => b.general)).not.toContain(ANGLER);
    expect(s2.generals.commanderPersonalities).not.toContain(ANGLER);
  });

  it('stays off the Ladder pool at her tiers until she is tuned (9.4)', () => {
    for (const tier of [5, 6, 7, 8]) expect(ladderGenerals(s2, tier).map((x) => x.id)).not.toContain(ANGLER);
    expect(ladderGenerals(s2, 7).length).toBe(ladderGenerals(merged2, 7).length);
  });

  it('has a War Plan for all eight ages by one rule: both Anti-heavies, no Legendary, the starter in a free slot', () => {
    expect(Object.keys(g?.warPlan ?? {}).sort()).toEqual([...s2.order.ages].sort());
    for (const age of s2.order.ages) {
      const p = g?.warPlan?.[age];
      expect(p?.units, age).toEqual(ANGLER_PLANS[age]?.units);
      const units = (p?.units ?? []).filter((x): x is string => x !== null);
      expect(units.filter((x) => s2.units[x]?.rarity === 'legendary'), age).toEqual([]);
      expect(units.filter((x) => s2.units[x]?.group === 'antiArmor').length, age).toBeGreaterThanOrEqual(2);
      expect(p?.powers.home, age).not.toBeNull();
      expect(p?.powers.field, age).not.toBeNull();
    }
    expect(g?.warPlan?.[SHOGUN]?.powers).toEqual({ home: 'flooded_paddies', field: 'reed_beds' });
    expect(g?.warPlan?.['modern']?.powers).toEqual({ home: 'concussion_shells', field: 'paratroopers' });
    expect(g?.warPlan?.['future']?.powers).toEqual({ home: 'nano_mesh', field: 'warp_strike' });
  });
});

describe('the committed Samurai matrix is today\'s sim (push 30 item 6)', () => {
  it('matches a fresh duel for a sample of Foot Samurai pairs, both ways', () => {
    // The matrix is built as tools/counters.ts --shogun --signatures 2 builds it: drop 2's duel on the compiled build.
    // A sim-only change (the First Cut's rules) moves no input hash, so this sample is what catches a stale file.
    const t = buildTables({ signatures: 2, merge15: true, shogun: true }).raw;
    const c = { units: duelUnitTable(t.ages.flatMap((x) => x.units)), economy: t.economy, battle: t.battle };
    const duel = counterDuelFor(contentFor({ signatures: 2, merge15: true, shogun: true }), 2);
    const file = shogunSig2Json as { matrixBp: Record<string, Record<string, number>> };
    // the last three moved with push 32 (all 18 moved cells came from F3, the plain repick)
    for (const b of ['stirrup_spear', 'pike_pair', 'horo_rider', 'carbineer', 'voltigeurs', 'kennel_master']) {
      for (const [x, y] of [['foot_samurai', b], [b, 'foot_samurai']] as const) {
        expect(matrixBpOf(duelPair(c, x, y, duel)).ab, `${x} vs ${y}`).toBe(file.matrixBp[x]?.[y]);
      }
    }
  }, 120_000);
});
