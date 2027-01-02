/**
 * Queue item 15, phase 1 (`docs/design-history/item15-merge-future-cosmic.md` 3, 5 and 6.3): the merged Future Age
 * behind its switch. The overlay compiles and validates, the age list stops at the Future, every Cosmic card joins the
 * Future on the Future's power scale with its id, the twins get their variants, the meta tables follow, and nothing
 * outside the merged build moves: not the live content, not drop 1's, not drop 2's.
 */
import { describe, expect, it } from 'vitest';
import type { UnitDef } from '@/contracts/content';
import { i18n } from '@/i18n';
import { ageFlavourKeyFor, ageMechanicKeyFor, buildTables, contentFor, merge15CounterDrop, unmergedContent } from '../drops';
import { LIVE_SIGNATURE_DROP, baseMetaTables, content, metaTables } from '../index';
import { raw } from '../raw';
import {
  applyMerge15,
  MERGE15_AGE_KEYS,
  MERGE15_AGES,
  MERGE15_CHAPTER_KEYS,
  MERGE15_CREW_KEYS,
  MERGE15_DESC_KEYS,
  MERGE15_DROP3_FIELDS,
  MERGE15_FREE_LOOKS,
  MERGE15_P_FROM,
  MERGE15_P_TO,
  MERGE15_CREWS,
  MERGE15_GENERAL_PLANS,
  MERGE15_LIVE,
  MERGE15_TUNING,
  mergedFutureRows,
  mergeRaw,
  rescale,
  touchesPath,
  unitPatchPaths,
} from '../raw/merge15';
import { applySignatures } from '../drops';
import { validateContent } from '../schema';
import { counterInputHash, parseCounterFile } from '../counters/matrix';
import { SIM_VERSION } from '@/sim/replay';
import m15Sig2Json from '../generated/counters.m15.sig2.json';
import { cloneData } from '../util';

const m = contentFor({ signatures: 0, merge15: true });
const m2 = contentFor({ signatures: 2, merge15: true });
/**
 * The unmerged content these tests compare the merged build against: the live content while the switch is off, and the
 * eight-age content by name once it is on (MERGE15 push 57), so the comparisons keep their meaning on the day.
 */
const live = unmergedContent();
const m15Sig2 = parseCounterFile(m15Sig2Json);

function unit(id: string): UnitDef {
  const u = m.units[id];
  if (!u) throw new Error(id);
  return u;
}
const liveUnit = (id: string): UnitDef => {
  const u = live.units[id];
  if (!u) throw new Error(id);
  return u;
};

const COSMIC_TROOPS = raw.ages.find((t) => t.age === 'cosmic')?.units.filter((u) => !u.hidden).map((u) => u.id) ?? [];
const FUTURE_TROOPS = raw.ages.find((t) => t.age === 'future')?.units.filter((u) => !u.hidden).map((u) => u.id) ?? [];

describe('the switch is off, and nothing outside the merged build moves', () => {
  it('keeps the live game on eight ages while the switch is off, and the eight ages readable by name after it', () => {
    const eight = ['stone', 'bronze', 'medieval', 'gunpowder', 'industrial', 'modern', 'future', 'cosmic'];
    expect(live.order.ages).toEqual(eight);
    expect(contentFor({ signatures: LIVE_SIGNATURE_DROP })).toBe(content);
    expect(contentFor({ signatures: LIVE_SIGNATURE_DROP, merge15: false })).toBe(content);
    // The live game: eight ages until the switch-on, the merged seven after it.
    expect(content.order.ages).toEqual(MERGE15_LIVE ? eight.slice(0, 7) : eight);
    if (!MERGE15_LIVE) expect(live).toBe(content);
  });

  it('leaves the live, drop 1 and drop 2 content hashes where they were (origin/main-ipy06f)', () => {
    // re-pinned for the A2.7 reach retarget (SIM_VERSION 10.1.0: `battle.reachRetarget`; 7261ed9b, d20a3fe7, 30643b66)
    expect(live.hash).toBe('ae96420f');
    // DROP1-MODERN-LANE (2027-01-02: drop 1's Bazooka Trooper at damage 69; before: d4973043, a6c6e5b2)
    expect(contentFor({ signatures: 1 }).hash).toBe('b8bd265c');
    expect(contentFor({ signatures: 2 }).hash).toBe('effad0e1');
  });

  it('compiles merged builds once and caches them by drop and merge', () => {
    expect(contentFor({ signatures: 0, merge15: true })).toBe(m);
    expect(m2).not.toBe(m);
    expect(m.hash).not.toBe(live.hash);
  });

  it('never mutates its inputs and shares the rows it does not touch', () => {
    const before = JSON.stringify({ raw, meta: baseMetaTables });
    const out = applyMerge15(raw, baseMetaTables);
    expect(JSON.stringify({ raw, meta: baseMetaTables })).toBe(before);
    const stone = raw.ages[0];
    expect(out.raw.ages[0]).toBe(stone);
    expect(out.raw.powers.find((p) => p.id === 'orbital_lance')).toBe(raw.powers.find((p) => p.id === 'orbital_lance'));
    expect(out.meta.quests).toBe(metaTables.quests);
  });

  it('refuses tables that are merged already', () => {
    expect(() => mergeRaw(mergeRaw(raw))).toThrow(/no Cosmic table/);
  });
});

describe('the merged content (5.2, 5.3)', () => {
  it('validates, with drops 0 and 2 under it', () => {
    expect(validateContent(m)).toEqual([]);
    expect(validateContent(m2)).toEqual([]);
  });

  it('the schema stays strict: an age goes missing only where another holds its kit; one default tower may chain', () => {
    const noKit = cloneData(m) as typeof m;
    delete noKit.rosterShape.future.kits;
    expect(validateContent(noKit).map((x) => x.path)).toContain('order.ages');
    const twoChains = cloneData(m) as typeof m;
    const pylon = twoChains.forts.sentry_pylon!;
    pylon.attack = { ...pylon.attack!, chain: { count: 2, hop: 80 } };
    expect(validateContent(twoChains).map((x) => x.path)).toContain('forts.future');
  });

  it('stops the age list at the Future, which keeps its index, P and base HP and has no threshold', () => {
    expect(m.order.ages).toEqual(MERGE15_AGES);
    expect(Object.keys(m.ages)).toEqual(MERGE15_AGES);
    expect(m.ages.future).toEqual({ ...live.ages.future, xpToNext: null });
    for (const a of MERGE15_AGES.slice(0, -1)) expect(m.ages[a], a).toEqual(live.ages[a]);
    expect(m.int.baseHp).toEqual(Object.fromEntries(MERGE15_AGES.map((a) => [a, live.int.baseHp[a]])));
  });

  it('names no Cosmic Age on any card', () => {
    const ages = [...Object.values(m.units), ...Object.values(m.turrets), ...Object.values(m.powers), ...Object.values(m.forts)].map((x) => x.age);
    expect(ages.filter((a) => a === 'cosmic')).toEqual([]);
  });

  it('drops exactly the windows that reached the Cosmic Age and keeps every other format as it is', () => {
    const gone = Object.keys(live.formats).filter((k) => !(k in m.formats));
    expect(gone.sort()).toEqual(['full.bronze', 'last.bronze', 'short.modern', 'standard.gunpowder', 'w1.cosmic', 'w2.future', 'w4.industrial']);
    for (const [k, f] of Object.entries(m.formats)) expect(f, k).toEqual(live.formats[k]);
    expect(m.formats.full?.ages).toEqual(MERGE15_AGES);
    expect(m.formats.last?.ages).toEqual(MERGE15_AGES);
    expect(m.formats.tutorial).toEqual(live.formats.tutorial);
  });

  it('keeps every card id, and the Future\'s own rows exactly as they are', () => {
    for (const id of [...live.order.units, ...live.order.hiddenUnits]) expect(m.units[id], id).toBeDefined();
    for (const id of live.order.turrets) expect(m.turrets[id], id).toBeDefined();
    for (const id of live.order.powers) expect(m.powers[id], id).toBeDefined();
    for (const id of live.order.forts) expect(m.forts[id], id).toBeDefined();
    for (const id of FUTURE_TROOPS) {
      const { strongVs: _a, weakVs: _b, ...mine } = unit(id);
      const { strongVs: _c, weakVs: _d, ...theirs } = liveUnit(id);
      expect(mine, id).toEqual(theirs);
    }
  });

  it('holds 40 troops (16 / 12 / 8 / 4), 12 turrets (6 / 4 / 2), 16 powers (8 / 8) and 12 forts (3 of each kind) (3.3)', () => {
    const troops = m.order.units.map((id) => unit(id)).filter((u) => u.age === 'future');
    const by = (r: string): number => troops.filter((u) => u.rarity === r).length;
    expect([troops.length, by('common'), by('rare'), by('epic'), by('legendary')]).toEqual([40, 16, 12, 8, 4]);
    const turrets = Object.values(m.turrets).filter((t) => t.age === 'future');
    expect(['common', 'rare', 'epic'].map((r) => turrets.filter((t) => t.rarity === r).length)).toEqual([6, 4, 2]);
    const powers = Object.values(m.powers).filter((p) => p.age === 'future');
    expect([powers.filter((p) => p.slot === 'home').length, powers.filter((p) => p.slot === 'field').length]).toEqual([8, 8]);
    const forts = Object.values(m.forts).filter((f) => f.age === 'future');
    expect(['wall', 'tower', 'camp', 'trap'].map((k) => forts.filter((f) => f.fortKind === k).length)).toEqual([3, 3, 3, 3]);
    expect(troops.filter((u) => u.tags.includes('air')).map((u) => u.id).sort()).toEqual(['jetpack_trooper', 'mothership', 'repair_drone', 'star_fighter']);
  });

  it('keeps the Future\'s rows first, so every "first card of the age" rule keeps today\'s answer (3.3)', () => {
    const order = m.order.units.filter((id) => unit(id).age === 'future');
    expect(order.slice(0, FUTURE_TROOPS.length)).toEqual(FUTURE_TROOPS);
    expect(order.slice(FUTURE_TROOPS.length)).toEqual(COSMIC_TROOPS);
  });
});

describe('one power scale (3.4)', () => {
  it('rounds old × 33,200 / 44,800 half up, and keeps a positive number at least 1', () => {
    expect([rescale(700), rescale(90), rescale(2509), rescale(179), rescale(0), rescale(1), rescale(-40)]).toEqual([519, 67, 1859, 133, 0, 1, -30]);
  });

  it('lands the design\'s examples', () => {
    expect([unit('star_legionnaire').hp, unit('star_legionnaire').attacks[0]?.damage]).toEqual([519, 67]);
    expect([unit('hover_tank').hp, unit('hover_tank').attacks[0]?.damage]).toEqual([1859, 133]);
    expect([unit('asteroid_golem').hp, unit('asteroid_golem').attacks[0]?.damage]).toEqual([2186, 108]);
    const ms = unit('mothership');
    expect(ms.hp).toBe(1556);
    expect(ms.abilities.find((a) => a.kind === 'callStrike')).toMatchObject({ damage: 111 });
    expect(ms.abilities.find((a) => a.kind === 'onDeathExplode')).toMatchObject({ damage: 259 });
    expect(unit('bio_weaver').abilities.find((a) => a.kind === 'heal')).toMatchObject({ hpPerSec: 100 });
    const glass = m.powers.starfall?.effect;
    expect(glass?.kind === 'barrage' ? glass.damage : null).toBe(282);
    expect(m.forts.void_mine?.trap?.damage).toBe(319);
  });

  it('scales only what P scales: costs, pop, speeds, ranges, intervals, radii and durations stay', () => {
    for (const id of COSMIC_TROOPS) {
      const a = unit(id);
      const b = liveUnit(id);
      expect([a.cost, a.pop, a.trainMs, a.speed, a.size, a.rarity, a.role, a.group], id).toEqual([b.cost, b.pop, b.trainMs, b.speed, b.size, b.rarity, b.role, b.group]);
      expect(a.hp, id).toBe(rescale(b.hp));
      a.attacks.forEach((x, i) => {
        const y = b.attacks[i];
        expect([x.intervalMs, x.range, x.minRange, x.splashRadius, x.hitsAir, x.projectile], `${id}.${i}`).toEqual([y?.intervalMs, y?.range, y?.minRange, y?.splashRadius, y?.hitsAir, y?.projectile]);
        expect(x.damage, `${id}.${i}`).toBe(rescale(y?.damage ?? 0));
      });
      expect(a.abilities.map((x) => x.kind), id).toEqual(b.abilities.map((x) => x.kind));
    }
    for (const p of Object.values(live.powers).filter((x) => x.age === 'cosmic')) {
      const q = m.powers[p.id];
      expect([q?.cost, q?.reloadMs, q?.telegraphMs, q?.maxTargets, q?.slot, q?.family], p.id).toEqual([p.cost, p.reloadMs, p.telegraphMs, p.maxTargets, p.slot, p.family]);
    }
  });

  it('has no merge tuning yet (it waits for drop 2\'s release run)', () => {
    expect(MERGE15_TUNING).toEqual({ units: {}, turrets: {}, forts: {}, powers: {} });
  });

  it('the rescale constants are the live Future and Cosmic scale rows', () => {
    expect(MERGE15_P_TO).toBe(raw.ageScale.future?.pBp);
    expect(MERGE15_P_FROM).toBe(raw.ageScale.cosmic?.pBp);
  });
});

describe('the fields drop 3 sets (interface answer 4)', () => {
  it('names only fields the merged rows hold (or a volley field drop 3 adds)', () => {
    for (const [id, paths] of Object.entries(MERGE15_DROP3_FIELDS)) {
      const u = m.units[id];
      expect(u, id).toBeDefined();
      for (const path of paths) {
        const ab = /^abilities\[(\w+)\](?:\.(\w+))?$/.exec(path);
        const at = /^attacks\.(\d+)\.(\w+)$/.exec(path);
        if (ab) {
          const a = u!.abilities.find((x) => x.kind === ab[1]) as Record<string, unknown> | undefined;
          expect(a, `${id} ${path}`).toBeDefined();
          if (ab[2]) expect(a?.[ab[2]], `${id} ${path}`).toBeDefined();
        } else if (at) {
          const a = u!.attacks[Number(at[1])] as Record<string, unknown> | undefined;
          expect(a, `${id} ${path}`).toBeDefined();
          if (!['volley', 'volleyStepLu'].includes(at[2]!)) expect(a?.[at[2]!], `${id} ${path}`).toBeDefined();
        } else expect((u as unknown as Record<string, unknown>)[path], `${id} ${path}`).toBeDefined();
      }
    }
  });

  it('the merge\'s tuning never writes one of them', () => {
    for (const [id, patch] of Object.entries(MERGE15_TUNING.units)) {
      const before = m.units[id]!;
      for (const w of unitPatchPaths(before, patch)) for (const owned of MERGE15_DROP3_FIELDS[id] ?? []) expect(touchesPath(w, owned), `${id} writes ${w}, drop 3's ${owned}`).toBe(false);
    }
  });

  it('the guard sees a write of a listed field', () => {
    const mortar = m.units.star_mortar!;
    const writes = (p: Parameters<typeof unitPatchPaths>[1]) => unitPatchPaths(mortar, p).some((w) => MERGE15_DROP3_FIELDS.star_mortar!.some((o) => touchesPath(w, o)));
    expect(writes({ attackPatches: { 0: { splashRadius: 30 } } })).toBe(true);
    expect(writes({ attackPatches: { 0: { damage: 50 } } })).toBe(false);
    expect(writes({ hp: 900 })).toBe(false);
    const sage = m.units.gravity_sage!;
    expect(unitPatchPaths(sage, { abilities: [] }).some((w) => touchesPath(w, 'abilities[timeStop].freezeMs'))).toBe(true);
    expect(touchesPath('abilities[resist]', 'abilities[resist]')).toBe(true);
    expect(touchesPath('speed', 'attacks.0.vsBaseDamage')).toBe(false);
  });
});

describe('twins become variants (3.5)', () => {
  it('each ex-Cosmic fort keeps the Fleet\'s look (3.7): the ion bolt and the Lens Ranger\'s gunner', () => {
    expect(m.forts.ion_spire?.attack?.projectile).toEqual(live.units.ion_ranger?.attacks[0]?.projectile);
    expect(m.forts.ion_spire?.attack?.sfx).toBe('shot_ion');
    expect(m.forts.sentry_pylon?.attack?.sfx).not.toBe('shot_ion');
    const gunner = m.units.ride_along!;
    const lens = m.units.ion_ranger!;
    expect([gunner.levy, gunner.hidden, gunner.group, gunner.attacks[0]?.range, gunner.attacks[0]?.projectile]).toEqual([true, true, 'infantry', lens.attacks[0]?.range, lens.attacks[0]?.projectile]);
    expect(gunner.hp).toBe(Math.trunc((lens.hp * 3500) / 10000));
    expect(m.forts.warp_barracks?.camp).toMatchObject({ spawn: 'ride_along', everyMs: 12000, maxAlive: 1 });
  });

  it('the Shard Launcher splits its damage in integer math', () => {
    const goo = m.turrets.plasma_mortar!.attack.damage;
    expect(m.turrets.starfall_battery?.attack.damage).toBe(Math.trunc((rescale(live.turrets.starfall_battery!.attack.damage) * 2 + 4) / 8));
    expect(goo).toBe(270);
  });

  it('the Ray Gun paints, the Laser Pointer sprays', () => {
    const ray = m.turrets.ion_turret?.attack;
    expect(ray?.damage).toBe(20);
    expect(ray?.onHit).toEqual([{ kind: 'mark', magnitudeBp: 1500, durationMs: 2000 }]);
    expect(m.turrets.pulse_laser?.attack.onHit).toBeUndefined();
  });

  it('the Shard Launcher fires a volley of four, the Goo Mortar one big blob', () => {
    const shard = m.turrets.starfall_battery?.attack;
    expect([shard?.volley, shard?.damage, shard?.splashRadius]).toEqual([4, 67, 40]);
    expect(m.turrets.plasma_mortar?.attack.volley).toBeUndefined();
  });

  it('the Bolt Buoy chains and the Sentry Pylon does not', () => {
    expect(m.forts.ion_spire?.attack?.chain).toEqual({ count: 2, hop: 80 });
    expect(m.forts.sentry_pylon?.attack?.chain).toBeUndefined();
    expect(m.forts.ion_spire?.hp).toBe(m.forts.sentry_pylon?.hp);
  });

  it('the Shuttle Pad sends a gunner, the Clone Bay a cadet', () => {
    const pad = m.forts.warp_barracks?.camp;
    const bay = m.forts.clone_bay?.camp;
    const gunner = pad ? m.units[pad.spawn] : undefined;
    const cadet = bay ? m.units[bay.spawn] : undefined;
    expect(gunner?.attacks[0]?.range ?? 0).toBeGreaterThanOrEqual(100);
    expect(cadet?.attacks[0]?.range ?? 0).toBeLessThan(100);
    expect(pad?.everyMs).toBe(12000);
  });
});

describe('the meta tables follow (5.1, 5.4, 5.6, 5.7)', () => {
  it('gives every General one Future War Plan of 7 troops from the 40 and no Cosmic plan', () => {
    for (const g of Object.values(m.generals.list)) {
      if (!g.warPlan) continue;
      expect(Object.keys(g.warPlan), g.id).not.toContain('cosmic');
      const p = MERGE15_GENERAL_PLANS[g.id];
      if (p) expect(g.warPlan.future, g.id).toEqual(p);
    }
    expect(Object.keys(MERGE15_GENERAL_PLANS).sort()).toEqual(['boomsworth', 'kettle', 'ledger', 'moss', 'pip', 'rook', 'tempest', 'twins', 'warden']);
    // the styles: Ledger the four Heavies, Rook the four Anti-heavies, the Warden the Clock Titan and the Mothership
    const heavies = (id: string): number => (MERGE15_GENERAL_PLANS[id as 'ledger']?.units ?? []).filter((u) => u && unit(u).group === 'heavy').length;
    const ah = (id: string): number => (MERGE15_GENERAL_PLANS[id as 'rook']?.units ?? []).filter((u) => u && unit(u).group === 'antiArmor').length;
    expect(heavies('ledger')).toBe(4);
    expect(ah('rook')).toBe(4);
    expect(ah('pip')).toBe(0);
    expect(MERGE15_GENERAL_PLANS.warden?.units).toEqual(expect.arrayContaining(['chrono_titan', 'mothership']));
  });

  it('drops Stone to Future in every arena and gives one Future Age Unlock at Arena 3', () => {
    for (const a of m.arenas.list) expect(a.dropAges, a.id).not.toContain('cosmic');
    const gate3 = m.arenas.list[2]?.gateRewards.find((g) => g.kind === 'ageUnlock');
    expect(gate3).toEqual({ kind: 'ageUnlock', ages: ['future'] });
  });

  it('keeps both crews\' Commander names under the Future', () => {
    expect(m.names.commanders.future?.given).toEqual([...(live.names.commanders.future?.given ?? []), ...(live.names.commanders.cosmic?.given ?? [])]);
    expect(Object.keys(m.names.commanders)).not.toContain('cosmic');
  });

  it('moves the Cosmic scenes and base skins to the Future', () => {
    const items = m.cosmetics.collections.items.filter((x) => 'age' in x && x.age !== undefined);
    expect(items.filter((x) => 'age' in x && x.age === 'cosmic')).toEqual([]);
    const ids = (age: string) => items.filter((x) => 'age' in x && x.age === age).map((x) => x.id).sort();
    const liveIds = (age: string) => live.cosmetics.collections.items.filter((x) => 'age' in x && x.age === age).map((x) => x.id);
    expect(ids('future')).toEqual([...liveIds('future'), ...liveIds('cosmic')].sort());
  });

  it('sorts every troop into exactly one crew (3.2)', () => {
    const all = [...MERGE15_CREWS.city, ...MERGE15_CREWS.fleet, ...MERGE15_CREWS.moon];
    expect(all.length).toBe(40);
    expect(new Set(all).size).toBe(40);
    expect([...all].sort()).toEqual([...FUTURE_TROOPS, ...COSMIC_TROOPS].sort());
    expect(MERGE15_CREWS.city.length).toBe(20);
  });
});

describe('one Future region of the War Path in two chapters (5.4)', () => {
  const wp = m.warPath;
  const region = wp.regions.find((r) => r.age === 'future');

  it('holds 20 levels and 4 side nodes, the City first, with every level id kept', () => {
    expect(wp.regions.map((r) => r.age)).toEqual(MERGE15_AGES);
    const city = Array.from({ length: 10 }, (_, i) => `wp.future.l${String(i + 1).padStart(2, '0')}`);
    const moon = Array.from({ length: 10 }, (_, i) => `wp.cosmic.l${String(i + 1).padStart(2, '0')}`);
    expect(region?.levels).toEqual([...city, ...moon]);
    expect(region?.sides).toEqual(['wp.future.s1', 'wp.future.s2', 'wp.cosmic.s1', 'wp.cosmic.s2']);
    expect(region?.chapters?.map((c) => c.id)).toEqual(['future', 'cosmic']);
    expect(Object.keys(wp.levels).sort()).toEqual(Object.keys(live.warPath.levels).sort());
    expect(wp.order).toEqual(live.warPath.order);
  });

  it('ties every level to an age of the content, numbers the Moon on from 11 and gives no index twice', () => {
    for (const l of Object.values(wp.levels)) expect(MERGE15_AGES, l.id).toContain(l.region);
    const idx = [...(region?.levels ?? []), ...(region?.sides ?? [])].map((id) => wp.levels[id]?.index);
    expect(idx).toEqual([...Array.from({ length: 20 }, (_, i) => i + 1), 21, 22, 23, 24]);
    expect(wp.levels['wp.cosmic.s1']?.side).toEqual({ n: 1, after: 15 });
    expect(wp.levels['wp.cosmic.s2']?.side).toEqual({ n: 2, after: 18 });
  });

  it('keeps each half\'s tier, bot level, rewards and boss; the Moon plays the City\'s windows', () => {
    for (let i = 1; i <= 10; i += 1) {
      const id = `wp.cosmic.l${String(i).padStart(2, '0')}`;
      const now = wp.levels[id];
      const was = live.warPath.levels[id];
      const city = wp.levels[`wp.future.l${String(i).padStart(2, '0')}`];
      expect(now?.region).toBe('future');
      // the region's base tier is the City's (VI), so the Moon's offsets carry the step to its own VII
      expect((region?.baseTier ?? 0) + (now?.tierOffset ?? 0), id).toBe(7 + (was?.tierOffset ?? 0));
      expect([now?.botLevel, now?.reward, now?.boss, now?.general, now?.role, now?.goal2.kind], id).toEqual([was?.botLevel, was?.reward, was?.boss, was?.general, was?.role, now?.goal2.kind]);
      expect(now?.format, id).toBe(city?.format);
      expect(m.formats[now?.format ?? ''], id).toBeDefined();
    }
    for (const l of Object.values(wp.levels)) expect(m.formats[l.format], l.id).toBeDefined();
    expect(wp.levels['wp.cosmic.l10']?.general).toBe('warden');
  });

  it('says which ex-Cosmic cards the Moon chapter grants', () => {
    expect(wp.cardChapter).toEqual({
      singularity: 'cosmic', solar_flare: 'cosmic', ion_cannon: 'cosmic', meteor_drizzle: 'cosmic', pulsar_pulse: 'cosmic',
      ion_spire: 'cosmic', warp_barracks: 'cosmic', void_mine: 'cosmic', star_bulwark: 'cosmic', stardust_snare: 'cosmic',
    });
    expect(live.warPath.cardChapter).toBeUndefined();
  });
});

describe('mergedFutureRows (the interface with drop 3)', () => {
  it('holds the 40 troops and the three hidden summons, no levy', () => {
    const ids = Object.keys(mergedFutureRows);
    expect(ids.length).toBe(43);
    expect(ids).toEqual(expect.arrayContaining([...FUTURE_TROOPS, ...COSMIC_TROOPS, 'holo_decoy', 'attack_drone', 'swarmling']));
    expect(Object.values(mergedFutureRows).some((u) => u.levy)).toBe(false);
  });

  it('is the rows a merged build with drops 1 and 2 under it compiles from', () => {
    const t = applySignatures(raw, baseMetaTables, 2);
    const fut = applyMerge15(t.raw, t.meta).raw.ages.find((a) => a.age === 'future')?.units ?? [];
    expect(Object.fromEntries(fut.map((u) => [u.id, cloneData(u)]))).toEqual(cloneData(mergedFutureRows));
    expect(Object.isFrozen(mergedFutureRows)).toBe(true);
  });
});

describe('merge15 strings (5.11)', () => {
  const merged = contentFor({ signatures: 0, merge15: true });
  const shown = (c: typeof content) => [...Object.values(c.units).filter((u) => !u.hidden), ...Object.values(c.turrets), ...Object.values(c.forts), ...Object.values(c.powers)];

  it('every string key of the merged build exists, the merge’s own keys included', () => {
    const keys = [
      ...[...Object.values(merged.units), ...Object.values(merged.turrets), ...Object.values(merged.forts), ...Object.values(merged.powers)].flatMap((d) => [d.nameKey, d.descKey]),
      ...Object.values(MERGE15_DESC_KEYS),
      ...Object.values(MERGE15_AGE_KEYS),
      ...Object.values(MERGE15_CHAPTER_KEYS),
      ...Object.values(MERGE15_CREW_KEYS),
      'ui.army.cosmicDeck.title', 'ui.army.cosmicDeck.body', 'ui.army.cosmicDeck.use', 'ui.army.cosmicDeck.keep',
    ];
    for (const k of keys) expect(i18n.has(k), k).toBe(true);
  });

  it('the variants point at their new text; the levy is renamed; live keeps every key', () => {
    expect(merged.turrets.ion_turret?.descKey).toBe('card.ion_turret.m15.desc');
    expect(merged.forts.warp_barracks?.descKey).toBe('card.warp_barracks.m15.desc');
    expect(merged.units.star_recruit).toBeUndefined();
    expect(merged.units.ride_along?.nameKey).toBe('card.ride_along.name');
    expect(merged.forts.warp_barracks?.camp?.spawn).toBe('ride_along');
    expect(i18n.t('card.ride_along.name')).toBe('Ride-Along');
    expect(live.units.star_recruit?.nameKey).toBe('card.star_recruit.name');
    expect(live.turrets.ion_turret?.descKey).toBe('card.ion_turret.desc');
    expect(ageFlavourKeyFor('future', 0, true)).toBe('age.future.m15.flavour');
    expect(ageFlavourKeyFor('future', 0)).toBe('age.future.flavour');
    expect(ageMechanicKeyFor('future', true)).toBe('age.future.m15.mechanic');
    expect(ageMechanicKeyFor('future')).toBe('age.future.mechanic');
  });

  it('no two shown cards of one age share a name or a description (live and merged)', () => {
    for (const c of [content, merged]) {
      const seen = new Map<string, string>();
      for (const d of shown(c)) {
        for (const text of [`name:${i18n.t(d.nameKey)}`, `desc:${i18n.t(d.descKey)}`]) {
          const k = `${d.age}|${text}`;
          expect(seen.get(k), `${d.id} and ${seen.get(k)} share ${text}`).toBeUndefined();
          seen.set(k, d.id);
        }
      }
    }
  });
});

describe('Cosmic\'s art as data (3.7)', () => {
  it('Basalt Moon and the Star Ark are the merged Future\'s second free scene and base, drawn from the cosmic family', () => {
    expect(m.cosmetics.freeLooks).toEqual(MERGE15_FREE_LOOKS);
    expect(m.cosmetics.freeLooks?.scenes.future?.map((x) => [x.id, x.artAge])).toEqual([['basalt_moon', 'cosmic']]);
    expect(m.cosmetics.freeLooks?.bases.future?.map((x) => [x.id, x.artAge])).toEqual([['star_ark', 'cosmic']]);
    expect(i18n.t('cosmetic.sceneFree.basalt_moon.name')).toBe('Basalt Moon');
    expect(i18n.t('cosmetic.baseFree.star_ark.name')).toBe('Star Ark');
    expect(live.cosmetics.freeLooks).toBeUndefined();
  });

  it('the Moon chapter\'s levels show Basalt Moon; the City keeps its classic scene', () => {
    const region = m.warPath.regions.find((r) => r.age === 'future')!;
    expect(region.chapters?.map((ch) => [ch.id, ch.scene])).toEqual([['future', undefined], ['cosmic', 'basalt_moon']]);
    const free = new Set(m.cosmetics.freeLooks?.scenes.future?.map((x) => x.id));
    for (const ch of region.chapters ?? []) if (ch.scene) expect(free.has(ch.scene), ch.id).toBe(true);
  });
});

describe('the merged counter matrix (generated/counters.m15.sig2.json)', () => {
  it('is registered for merged drop-2 builds; a merged drop-0 build says it has none', () => {
    expect(merge15CounterDrop(2)).toBe(2);
    expect(merge15CounterDrop(0)).toBeNull();
    expect(m15Sig2.inputHash.startsWith('m15-sig2-')).toBe(true);
    if (!MERGE15_LIVE) {
      expect(m2.counters.hover_tank?.walker_mech).toBe((m15Sig2.matrixBp.hover_tank?.walker_mech ?? NaN) / 10000);
      expect(m.counters.hover_tank?.walker_mech).toBe(live.counters.hover_tank?.walker_mech);
    } else {
      // Once the merge is live, every merged build reads its drop's own (merged) matrix; this file is no longer read.
      expect(m2.counters).toEqual(contentFor({ signatures: 2 }).counters);
    }
  });

  it('records the hash of the merged drop-2 duel inputs it was made from (stale only by a later content change)', () => {
    // Informational, as drop 1's matrix (signatures.counters.test.ts): a mismatch means the merge's rows or
    // MERGE15_TUNING changed since the last run. `npx tsx tools/counters.ts --merge15 --signatures 2 --check` reports it
    // (on the tuning checklist); rerun without --check to regenerate.
    const t = buildTables({ signatures: 2, merge15: true }).raw;
    const now = `m15-sig2-${counterInputHash(t.ages.flatMap((x) => x.units), t.economy, t.battle, SIM_VERSION)}`;
    if (m15Sig2.inputHash !== now) console.info(`counters.m15.sig2.json is stale (${m15Sig2.inputHash} vs ${now}): npx tsx tools/counters.ts --merge15 --signatures 2`);
    expect(m15Sig2.inputHash.startsWith('m15-sig2-')).toBe(true);
  });

  it('measures every collectable merged unit, the ex-Cosmic ones as Future cards', () => {
    const units = Object.values(m2.units).filter((u) => !u.hidden).map((u) => u.id).sort();
    expect([...m15Sig2.units].sort()).toEqual(units);
    // the Hover Tank against the Walker Mech is a Future pair now: both rows exist and sum to 100%
    const a = m15Sig2.matrixBp.hover_tank?.walker_mech;
    const b = m15Sig2.matrixBp.walker_mech?.hover_tank;
    expect(a !== undefined && b !== undefined && a + b).toBe(10000);
  });
});

describe('the Album\'s crew headings (3.2, 5.8)', () => {
  it('splits the merged Future\'s 80 cards into the City, the Fleet and the Moon, each card once', () => {
    const groups = m.rosterShape.future.albumGroups!;
    expect(groups.map((g) => g.key)).toEqual(['ui.dex.crew.city', 'ui.dex.crew.fleet', 'ui.dex.crew.moon']);
    expect(groups.map((g) => g.cards.length)).toEqual([20 + 6 + 8 + 6, 12 + 6 + 8 + 6, 8]);
    expect(groups.flatMap((g) => g.cards).length).toBe(80);
    for (const g of groups) expect(i18n.has(g.key), g.key).toBe(true);
    // the ex-Cosmic Ray Gun fields with the Fleet; the Future's Laser Pointer with the City
    expect(groups[1]!.cards).toContain('ion_turret');
    expect(Object.values(live.rosterShape).some((r) => r.albumGroups)).toBe(false);
  });

  it('the schema holds every card in exactly one group', () => {
    const bad = cloneData(m);
    bad.rosterShape.future.albumGroups![2]!.cards.push('photon_knight');
    expect(validateContent(bad).map((x) => x.path)).toContain('rosterShape.future.albumGroups');
    const missing = cloneData(m);
    missing.rosterShape.future.albumGroups![2]!.cards.pop();
    expect(validateContent(missing).map((x) => x.path)).toContain('rosterShape.future.albumGroups');
  });
});

describe('the merge keeps the signature drops\' teaching nodes (UI-3\'s finding, push 46)', () => {
  it('teaches on every War Path level what drop 2 teaches there, node by node (mutation: the keep rule in mergedWarPath dropped)', () => {
    for (const drop of [1, 2] as const) {
      const plain = contentFor({ signatures: drop }).warPath.levels;
      const merged = contentFor({ signatures: drop, merge15: true }).warPath.levels;
      for (const [id, l] of Object.entries(plain)) {
        if (merged[id]) expect(merged[id]?.teaches, `drop ${drop} ${id}`).toBe(l.teaches);
      }
    }
    const d2 = contentFor({ signatures: 2, merge15: true }).warPath.levels;
    expect([d2['wp.stone.l02']?.teaches, d2['wp.gunpowder.l02']?.teaches, d2['wp.gunpowder.l08']?.teaches]).toEqual(['runUp', 'firingLine', 'square']);
  });
});
