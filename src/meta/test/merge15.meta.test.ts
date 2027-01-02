/**
 * Item 15 (the Future and Cosmic merge, design 5.6 and 3.6) in meta: War Path grants, side nodes and star milestones
 * count in the chapter a level id names, so the merged Future's Moon chapter (`wp.cosmic.*`, region `future`) grants
 * the ex-Cosmic cards and the City (`wp.future.*`) the Future's; the merged Age Unlock gives both Support Rares. Live
 * content reads exactly as before (the chapter is the region, the number the index).
 */
import { describe, expect, it } from 'vitest';
import type { SaveDoc } from '@/contracts';
import { cardChapter, cardWarPathPlace, chapterLevels, levelChapter, levelNumber, sideParentId, type Content, type GeneralId } from '@/content';
import { contentFor } from '@/content/drops';
import { sideMapNodes, sideRewardCard } from '@/ui/screens/model/warPath';
import { powerSourceText } from '@/ui/screens/model/powerText';
import { sourceText } from '@/ui/screens/model/cosmetics';
import { i18n } from '@/i18n';
import { applyWarPath, levelOpen, warPathSideNodes } from '../warPath';
import { botMayUsePower, warPathPowerOf } from '../powers';
import { grantStarForts, regionStars, warPathFortOf, warPathSideFortOf } from '../forts';
import { grantCapsuleAt } from '../capsules/grant';
import { starterLoadout } from '../warplan';
import { botLook, equipCosmetic, ownsCosmetic, sideLook } from '../cosmetics';
import { C8 as C, M, TestClock, fresh, ownsAll, stats } from './helpers';
import { MERGE15_GENERAL_PLANS, MERGE15_MOON_PLANS } from '@/content/raw/merge15';

const MC: Content = contentFor({ signatures: 0, merge15: true });

/** A save that has beaten every main level before `level` (in path order) once, with the Fort slot open. */
function upTo(t: Content, level: string, extra: string[] = []): SaveDoc {
  const s = fresh();
  const before = t.warPath.order.slice(0, t.warPath.order.indexOf(level));
  const stars = Object.fromEntries([...before, ...extra].map((id) => [id, 1]));
  return { ...s, flags: { ...s.flags, 'fort.slot': true, 'power.field': true }, warPath: { ...s.warPath, stars } };
}

const win = (t: Content, s: SaveDoc, level: string) => applyWarPath(s, t, { level, difficulty: 'normal' }, 'win', stats({ ownBaseHpBpAtEnd: 9000 }), 0);

describe('live content reads as before', () => {
  it('a level id names its region and index; a side hangs off wp.<region>.l<after>', () => {
    for (const [id, l] of Object.entries(C.warPath.levels)) {
      expect(levelChapter(id)).toBe(l.region);
      if (l.side) {
        expect(levelNumber(id)).toBe(l.side.n);
        expect(sideParentId(C, l)).toBe(`wp.${l.region}.l${String(l.side.after).padStart(2, '0')}`);
      } else expect(levelNumber(id)).toBe(l.index);
    }
  });

  it('every card is granted by its own age and a region is one chapter', () => {
    expect(C.warPath.cardChapter).toBeUndefined();
    for (const d of [...Object.values(C.units), ...Object.values(C.turrets), ...Object.values(C.powers), ...Object.values(C.forts)]) expect(cardChapter(C, d.id, d.age)).toBe(d.age);
    for (const r of C.warPath.regions) expect(chapterLevels(C, r.age)).toEqual({ levels: r.levels, sides: r.sides ?? [] });
  });

  it('the Future Age Unlock gives one Support Rare', () => {
    const g = grantCapsuleAt(fresh(), 'ageUnlock', C, 0, { age: 'future' });
    const rares = g.capsule.contents.stacks.filter((x) => x.rarity === 'rare').map((x) => x.card);
    expect(rares).toEqual(['repair_drone']);
  });
});

describe('the merged Future: two chapters in one region', () => {
  it('the Moon L4, L6 and L8 grant the ex-Cosmic camp, trap and tower; the City the Future set', () => {
    expect(warPathFortOf(MC, 'future', 4)).toBe('clone_bay');
    expect(warPathFortOf(MC, 'cosmic', 4)).toBe('warp_barracks');
    expect(warPathFortOf(MC, 'cosmic', 6)).toBe('void_mine');
    expect(warPathFortOf(MC, 'cosmic', 8)).toBe('ion_spire');
    expect(warPathSideFortOf(MC, 'future', 2)).toBe('skyguard_pylon');
    expect(warPathSideFortOf(MC, 'cosmic', 2)).toBe('star_bulwark');
    const moon = win(MC, upTo(MC, 'wp.cosmic.l04'), 'wp.cosmic.l04').save;
    expect(moon.fortsOwned).toContain('warp_barracks');
    expect(moon.fortsOwned).not.toContain('clone_bay');
    const city = win(MC, upTo(MC, 'wp.future.l04'), 'wp.future.l04').save;
    expect(city.fortsOwned).toContain('clone_bay');
    expect(city.fortsOwned).not.toContain('warp_barracks');
  });

  it('the Moon L3, L5, L7 and L9 grant the ex-Cosmic powers', () => {
    expect(warPathPowerOf(MC, 'future', 5)).toBe('point_defense');
    expect(warPathPowerOf(MC, 'cosmic', 5)).toBe('singularity');
    expect(warPathPowerOf(MC, 'cosmic', 3)).toBe('meteor_drizzle');
    expect(warPathPowerOf(MC, 'cosmic', 0, 1)).toBe('pulsar_pulse');
    expect(warPathPowerOf(MC, 'future', 0, 1)).toBe('nano_mesh');
    const s = win(MC, upTo(MC, 'wp.cosmic.l05'), 'wp.cosmic.l05').save;
    expect(s.powersOwned).toContain('singularity');
    expect(s.powersOwned).not.toContain('point_defense');
    expect(botMayUsePower(MC, s, 'singularity')).toBe(true);
    expect(botMayUsePower(MC, s, 'point_defense')).toBe(false);
  });

  it('a side node opens off its own chapter’s level and grants its own chapter’s card', () => {
    const moonSide = MC.warPath.levels['wp.cosmic.s1']!;
    expect(sideParentId(MC, moonSide)).toBe('wp.cosmic.l05');
    expect(sideParentId(MC, MC.warPath.levels['wp.cosmic.s2']!)).toBe('wp.cosmic.l08');
    expect(sideParentId(MC, MC.warPath.levels['wp.future.s1']!)).toBe('wp.future.l05');
    const cityOnly = upTo(MC, 'wp.future.l06');
    expect(levelOpen(cityOnly, MC, 'wp.future.s1')).toBe(true);
    expect(levelOpen(cityOnly, MC, 'wp.cosmic.s1')).toBe(false);
    const moon = upTo(MC, 'wp.cosmic.l06');
    expect(levelOpen(moon, MC, 'wp.cosmic.s1')).toBe(true);
    const got = win(MC, moon, 'wp.cosmic.s1').save;
    expect(got.powersOwned).toContain('pulsar_pulse');
    expect(got.powersOwned).not.toContain('nano_mesh');
    expect(sideRewardCard(MC, moonSide)).toBe('pulsar_pulse');
    expect(sideRewardCard(MC, MC.warPath.levels['wp.cosmic.s2']!)).toBe('star_bulwark');
    // The map: each side node hangs off its own parent's position, in meta and in the UI model alike.
    const pos = (id: string) => MC.warPath.order.indexOf(id);
    const meta = warPathSideNodes(moon, MC).find((n) => n.level.id === 'wp.cosmic.s1');
    expect(meta?.parent).toBe(pos('wp.cosmic.l05'));
    expect(meta?.state).toBe('open');
    expect(sideMapNodes(moon, MC).find((n) => n.level.id === 'wp.cosmic.s1')?.state).toBe('current');
  });

  it('star milestones count per chapter: City stars never pay the Moon’s fort', () => {
    const allCity = chapterLevels(MC, 'future');
    const moonIds = chapterLevels(MC, 'cosmic');
    expect(allCity.levels).toHaveLength(10);
    expect(moonIds.levels[0]).toBe('wp.cosmic.l01');
    const s0 = upTo(MC, 'wp.cosmic.l01');
    const threeStars = { ...s0, warPath: { ...s0.warPath, stars: Object.fromEntries(Object.keys(s0.warPath.stars).map((id) => [id, 3])) } };
    expect(regionStars(threeStars, MC, 'future')).toBe(30);
    expect(regionStars(threeStars, MC, 'cosmic')).toBe(0);
    expect(grantStarForts(threeStars, MC, 'future').save.fortsOwned).toEqual(['mech_bay']);
    expect(grantStarForts(threeStars, MC, 'cosmic').save.fortsOwned).toEqual([]);
    // A Moon win checks the Moon's milestone only.
    expect(win(MC, threeStars, 'wp.cosmic.l01').save.fortsOwned).not.toContain('stardust_snare');
  });

  it('the boss of each chapter is its own L10', () => {
    expect(chapterLevels(MC, 'future').levels.find((id) => MC.warPath.levels[id]?.role === 'boss')).toBe('wp.future.l10');
    expect(chapterLevels(MC, 'cosmic').levels.find((id) => MC.warPath.levels[id]?.role === 'boss')).toBe('wp.cosmic.l10');
  });

  it('the Future Age Unlock gives both Support Rares and the starter Commons', () => {
    const g = grantCapsuleAt(fresh(), 'ageUnlock', MC, 0, { age: 'future' });
    const stacks = g.capsule.contents.stacks;
    expect(stacks.filter((x) => x.rarity === 'rare').map((x) => x.card)).toEqual(['repair_drone', 'starwarden']);
    const commons = stacks.filter((x) => x.rarity === 'common').map((x) => x.card);
    for (const id of commons) expect(MC.units[id]?.starter).toBe(true);
    expect(commons).toEqual(Object.values(MC.units).filter((u) => u.age === 'future' && u.rarity === 'common' && u.starter === true).map((u) => u.id));
  });

  it('the starter loadout is the design’s (3.3): the Future’s first, then the Fleet’s starters', () => {
    const l = starterLoadout(MC, 'future');
    expect(l.units).toEqual(['photon_knight', 'pulse_trooper', 'walker_mech', 'star_legionnaire', 'ion_ranger', 'hover_tank', 'rail_gunner']);
    expect(l.turrets).toEqual(['pulse_laser', 'arc_coil']);
    expect(l.powers).toEqual({ home: 'orbital_lance', field: 'drone_swarm' });
    // Live is unchanged.
    expect(starterLoadout(C, 'future')).toEqual(starterLoadout(contentFor({ signatures: 0, unmerged: true }), 'future'));
  });
});

describe('the Moon levels field the Generals\' Fleet-and-Moon loadouts (5.1, 5.4)', () => {
  const opp = (t: Content, level: string) => M.pickOpponent(ownsAll(fresh(), 8), 'warPath', t, new TestClock(), { warPath: { level, difficulty: 'normal' } });

  it('every Moon level fields its General\'s Moon plan for the Future; every City level the Future plan', () => {
    for (const [id, l] of Object.entries(MC.warPath.levels)) {
      if (l.region !== 'future' || l.general === 'grogg') continue;
      const o = opp(MC, id);
      const want = (levelChapter(id) === 'cosmic' ? MERGE15_MOON_PLANS : MERGE15_GENERAL_PLANS)[l.general as keyof typeof MERGE15_MOON_PLANS];
      expect(want, `${id} ${l.general}`).toBeDefined();
      expect(o.side.loadouts.future?.units, id).toEqual(want!.units);
      expect(o.side.loadouts.future?.turrets, id).toEqual(want!.turrets);
      expect(o.side.loadouts.future?.powers, id).toEqual(want!.powers);
    }
    // the Moon levels' earlier ages keep the War Plan
    const moon = MC.warPath.order.find((id) => levelChapter(id) === 'cosmic')!;
    const g = MC.generals.list[MC.warPath.levels[moon]!.general]!;
    for (const [age, l] of Object.entries(opp(MC, moon).side.loadouts)) if (age !== 'future') expect(l?.units.filter((x) => x !== null), age).toEqual(g.warPlan?.[age as 'modern']?.units.filter((x) => x !== null));
  });

  it('the AI\'s half shows Basalt Moon on the Moon levels and its classic scene on the City\'s (3.7)', () => {
    for (const [id, l] of Object.entries(MC.warPath.levels)) {
      if (l.region !== 'future') continue;
      const look = opp(MC, id).side.look;
      if (levelChapter(id) === 'cosmic') {
        expect(look?.scenes?.future, id).toBe('scene.basalt_moon');
        // the rest is the General's usual bot look
        expect({ ...look, scenes: {} }, id).toEqual({ ...botLook(MC, l.general), scenes: {} });
      } else expect(look?.scenes?.future, id).toBeUndefined();
    }
    for (const id of C.warPath.order) expect(opp(C, id).side.look, id).toBeUndefined();
  });

  it('nine Moon plans, each the General\'s live Cosmic plan, all Fleet and Moon cards', () => {
    expect(Object.keys(MERGE15_MOON_PLANS).sort()).toEqual(Object.keys(MERGE15_GENERAL_PLANS).sort());
    expect(Object.keys(MERGE15_MOON_PLANS)).toHaveLength(9);
    for (const [g, l] of Object.entries(MERGE15_MOON_PLANS)) {
      expect(l, g).toEqual({ ...C.generals.list[g as GeneralId]!.warPlan!.cosmic, fort: l!.fort });
      for (const id of [...l!.units, ...l!.turrets, l!.powers.home, l!.powers.field]) if (id) expect([C.units[id]?.age ?? C.turrets[id]?.age ?? C.powers[id]?.age], `${g} ${id}`).toEqual(['cosmic']);
      expect(MC.generals.list[g as GeneralId]?.chapterPlans?.cosmic?.future, g).toEqual(l);
    }
  });

  it('live War Path opponents are unchanged: no General has chapter plans', () => {
    for (const g of Object.values(C.generals.list)) expect(g.chapterPlans, g.id).toBeUndefined();
  });
});

describe('the merged build names the Moon, never the Cosmic Age (5.11)', () => {
  const t = (key: string, p?: Record<string, string | number>) => i18n.t(key, p);

  it('an ex-Cosmic power\'s source line names the level as the map shows it (Future 13 for the Moon\'s L3)', () => {
    const moonPowers = Object.values(MC.powers).filter((p) => p.source === 'warPath' && p.warPathLevel !== undefined && cardChapter(MC, p.id, p.age) === 'cosmic');
    expect(moonPowers.length).toBeGreaterThan(0);
    for (const p of moonPowers) {
      expect(cardWarPathPlace(MC, p), p.id).toEqual({ region: 'future', index: 10 + p.warPathLevel! });
      const line = powerSourceText(p, t, cardWarPathPlace(MC, p));
      expect(line, p.id).toContain(`Future ${10 + p.warPathLevel!}`);
      expect(line, p.id).not.toContain('Cosmic');
    }
    // live: the same line as before
    for (const p of Object.values(C.powers).filter((x) => x.source === 'warPath')) expect(powerSourceText(p, t, cardWarPathPlace(C, p))).toBe(powerSourceText(p, t));
  });

  it('the Moon\'s boss and star wearables say so', () => {
    const lines = Object.fromEntries(MC.cosmetics.collections.items.filter((x) => x.source.kind === 'warPathBoss' || x.source.kind === 'warPathStars').map((x) => [x.id, sourceText(t, x)]));
    expect(Object.values(lines).some((l) => l === 'Beat the Moon boss on Normal')).toBe(true);
    expect(Object.values(lines).some((l) => l === 'All 3 stars in the Moon chapter')).toBe(true);
    for (const [id, l] of Object.entries(lines)) expect(l, id).not.toContain('Cosmic');
  });
});

describe('free looks: Basalt Moon and the Star Ark (3.7)', () => {
  it('everyone owns them in the merged build and equips them on the Future only', () => {
    const s = fresh();
    expect(ownsCosmetic(s, MC, 'scene.basalt_moon')).toBe(true);
    expect(ownsCosmetic(s, MC, 'baseSkin.star_ark')).toBe(true);
    const a = equipCosmetic(s, MC, { slot: 'scene', age: 'future', key: 'scene.basalt_moon' });
    expect(a.ok && a.value.cosmetics.equipped.scenes.future).toBe('scene.basalt_moon');
    const b = equipCosmetic(s, MC, { slot: 'baseSkin', age: 'future', key: 'baseSkin.star_ark' });
    expect(b.ok && b.value.cosmetics.equipped.baseSkins.future).toBe('baseSkin.star_ark');
    expect(equipCosmetic(s, MC, { slot: 'scene', age: 'modern', key: 'scene.basalt_moon' })).toEqual({ ok: false, reason: 'wrongAge' });
    expect(equipCosmetic(s, MC, { slot: 'baseSkin', age: 'future', key: 'scene.basalt_moon' }).ok).toBe(false);
    // the match look carries them like any scene or base skin of the age
    const look = a.ok && b.ok ? sideLook({ ...s, cosmetics: { ...s.cosmetics, equipped: { ...a.value.cosmetics.equipped, baseSkins: b.value.cosmetics.equipped.baseSkins } } }, MC) : null;
    expect(look?.scenes?.future).toBe('scene.basalt_moon');
    expect(look?.baseSkins?.future).toBe('baseSkin.star_ark');
  });

  it('live content has none of them', () => {
    const s = fresh();
    expect(ownsCosmetic(s, C, 'scene.basalt_moon')).toBe(false);
    expect(equipCosmetic(s, C, { slot: 'scene', age: 'future', key: 'scene.basalt_moon' }).ok).toBe(false);
  });
});
