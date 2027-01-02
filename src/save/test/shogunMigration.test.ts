/**
 * The planned save step of the Samurai Age (queue item 15 phase 3, `item15-samurai-age.md` 3.5 and B8). Not registered:
 * it comes after the merge's planned step. Tested on the merge's frozen v18 fixture brought through the live chain and
 * the merge's step, in the four cases B8 names: fresh, past 300 trophies, the Road claimed to 3,600 with the Fort slot
 * open, and the same with the slot closed. Each checks that no id is lost, nothing is granted twice, and a second run
 * changes nothing.
 */
import { describe, expect, it } from 'vitest';
import { contentFor } from '@/content/drops';
import { SHOGUN } from '@/content/raw/shogun';
import { starterLoadout } from '@/meta/warplan';
import { migrate, SAVE_VERSION } from '../migrations';
import { FORT_SLOT_FLAG } from '../migrations/v11';
import { chainBefore, nextStep } from '../migrations/planned';
import {
  SHOGUN_ROAD_CATCH_UP,
  SHOGUN_SAVE_AGE,
  SHOGUN_STARTER_CARDS,
  SHOGUN_STARTER_LOADOUT,
  SHOGUN_STARTER_POWERS,
  SHOGUN_STARTER_WALL,
} from '../shogun/step';
import pre from '../merge15/fixtures/pre-merge.v18.json';

/** The merge's step and the Samurai step after it, each at its place (MERGE15 push 57, ruling 1). */
const merge15Step = nextStep('merge15');
const MERGE15_SAVE_VERSION = merge15Step.v;
const shogunStep = nextStep('shogun', [...chainBefore('merge15'), merge15Step]);
const SHOGUN_SAVE_VERSION = shogunStep.v;

type Rec = Record<string, unknown>;
type Doc = Rec & {
  v: number;
  collection: Record<string, Rec>;
  powersOwned: string[];
  fortsOwned: string[];
  currencies: { amber: number; dust: number };
  trophies: { current: number; best: number; roadClaimed: number[] };
  flags: Record<string, boolean>;
  warPlans: { name: string; loadouts: Record<string, Rec> }[];
};

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const s2 = contentFor({ signatures: 2, shogun: true });

/** The frozen v18 save through the live chain and the merge's step: what the Samurai step meets. */
function merged(): Doc {
  const r = migrate(clone(pre), { versions: chainBefore('merge15') });
  if (!r.ok) throw new Error(`the frozen v18 fixture no longer migrates: ${r.reason}`);
  return merge15Step.up!(clone(r.doc)) as Doc;
}
const up = (d: Doc): Doc => shogunStep.up!(clone(d)) as Doc;

/** The four cases of B8. */
function fresh(): Doc {
  const d = merged();
  d.trophies = { current: 0, best: 0, roadClaimed: [] };
  d.flags = { ...d.flags, [FORT_SLOT_FLAG]: false };
  return d;
}
function past300(): Doc {
  const d = fresh();
  d.trophies = { current: 320, best: 340, roadClaimed: [50, 100, 150, 200, 250, 300] };
  return d;
}
function road3600(open: boolean): Doc {
  const d = merged();
  const nodes = s2.trophyRoad.nodes.map((n) => n.trophies).filter((t) => t <= 3600 && t !== 4350);
  d.trophies = { current: 3600, best: 3650, roadClaimed: nodes };
  d.flags = { ...d.flags, [FORT_SLOT_FLAG]: open };
  return d;
}

/** Every id the save owns. */
function owned(d: Doc): string[] {
  return [...Object.keys(d.collection), ...d.powersOwned, ...d.fortsOwned].sort();
}

describe('the planned save step: the Samurai Age', () => {
  it('comes after the merge\'s step, outside the live chain', () => {
    expect(SHOGUN_SAVE_VERSION).toBe(MERGE15_SAVE_VERSION + 1);
    expect(SHOGUN_SAVE_VERSION).toBeGreaterThan(SAVE_VERSION);
    expect(shogunStep.v).toBe(SHOGUN_SAVE_VERSION);
    expect(merged().v).toBe(MERGE15_SAVE_VERSION);
    expect(up(merged()).v).toBe(SHOGUN_SAVE_VERSION);
  });

  it('freezes the content\'s ids: the starter kit, its loadout and the Road items on the nodes 7.4 names', () => {
    expect(SHOGUN_SAVE_AGE).toBe(SHOGUN);
    const starters = [...Object.values(s2.units), ...Object.values(s2.turrets)].filter((x) => x.age === SHOGUN && x.starter && !('hidden' in x && x.hidden)).map((x) => x.id);
    expect([...SHOGUN_STARTER_CARDS].sort()).toEqual(starters.sort());
    expect([...SHOGUN_STARTER_POWERS].sort()).toEqual(Object.values(s2.powers).filter((p) => p.age === SHOGUN && p.source === 'starter').map((p) => p.id).sort());
    expect(s2.forts[SHOGUN_STARTER_WALL]?.source).toBe('starter');
    const meta = starterLoadout(s2, SHOGUN);
    expect({ units: [...SHOGUN_STARTER_LOADOUT.units], turrets: [...SHOGUN_STARTER_LOADOUT.turrets], powers: { ...SHOGUN_STARTER_LOADOUT.powers } }).toEqual({ units: meta.units, turrets: meta.turrets, powers: meta.powers });
    for (const [node, card] of SHOGUN_ROAD_CATCH_UP) {
      const rewards = s2.trophyRoad.nodes.find((n) => n.trophies === node)?.rewards ?? [];
      expect(rewards.some((r) => 'card' in r && r.card === card), `${card} at ${node}`).toBe(true);
    }
    // Every Samurai item on a node below 4,350 is in the catch-up: a claimed node could never offer one that is not
    const onOldNodes = s2.trophyRoad.nodes
      .filter((n) => n.trophies !== 4350)
      .flatMap((n) => n.rewards.flatMap((r) => ('card' in r && (s2.powers[r.card]?.age ?? s2.forts[r.card]?.age) === SHOGUN ? [r.card] : [])));
    expect(onOldNodes.sort()).toEqual(SHOGUN_ROAD_CATCH_UP.map(([, c]) => c).sort());
  });

  it('fresh: grants the starter kit and writes the starter loadout into every preset, the Fort slot empty', () => {
    const before = fresh();
    const after = up(before);
    for (const id of SHOGUN_STARTER_CARDS) expect(after.collection[id]).toEqual({ level: 1, copies: 0, isNew: false, foil: 'none' });
    for (const id of SHOGUN_STARTER_POWERS) expect(after.powersOwned).toContain(id);
    expect(after.fortsOwned).not.toContain(SHOGUN_STARTER_WALL);
    for (const p of after.warPlans) expect(p.loadouts[SHOGUN_SAVE_AGE]).toEqual({ ...clone(SHOGUN_STARTER_LOADOUT), fort: null });
    expect(after.currencies.amber).toBe(before.currencies.amber);
    for (const id of SHOGUN_ROAD_CATCH_UP.map(([, c]) => c)) expect(after.powersOwned.includes(id) || after.fortsOwned.includes(id), id).toBe(false);
  });

  it('past 300 trophies: also the War Fan, and Amber instead where the save owns it already', () => {
    const after = up(past300());
    expect(after.powersOwned).toContain('war_fan');
    expect(after.powersOwned).not.toContain('flooded_paddies');
    const had = past300();
    had.powersOwned = [...had.powersOwned, 'war_fan'];
    const paid = up(had);
    expect(paid.currencies.amber).toBe(had.currencies.amber + 60);
    expect(paid.powersOwned.filter((x) => x === 'war_fan')).toHaveLength(1);
  });

  it('the Road claimed to 3,600 with the Fort slot open: every catch-up item, the wall, and the wall in the loadouts', () => {
    const before = road3600(true);
    const after = up(before);
    for (const [, card, kind] of SHOGUN_ROAD_CATCH_UP) expect(kind === 'power' ? after.powersOwned : after.fortsOwned, card).toContain(card);
    expect(after.fortsOwned).toContain(SHOGUN_STARTER_WALL);
    for (const p of after.warPlans) expect(p.loadouts[SHOGUN_SAVE_AGE]?.['fort']).toBe(SHOGUN_STARTER_WALL);
    expect(after.currencies.amber).toBe(before.currencies.amber);
  });

  it('the same with the Fort slot closed: the powers, but no forts (the slot\'s unlock catches them up)', () => {
    const after = up(road3600(false));
    for (const [, card, kind] of SHOGUN_ROAD_CATCH_UP) {
      if (kind === 'power') expect(after.powersOwned, card).toContain(card);
      else expect(after.fortsOwned, card).not.toContain(card);
    }
    expect(after.fortsOwned).not.toContain(SHOGUN_STARTER_WALL);
  });

  it('loses no id, keeps a Samurai loadout a preset already has, grants nothing twice, and a second run changes nothing', () => {
    for (const before of [fresh(), past300(), road3600(true), road3600(false)]) {
      const after = up(before);
      for (const id of owned(before)) expect(owned(after), id).toContain(id);
      expect(new Set(after.powersOwned).size).toBe(after.powersOwned.length);
      expect(new Set(after.fortsOwned).size).toBe(after.fortsOwned.length);
      // Every other age's loadout untouched
      for (const [i, p] of after.warPlans.entries()) for (const age of Object.keys(before.warPlans[i]!.loadouts)) expect(p.loadouts[age]).toEqual(before.warPlans[i]!.loadouts[age]);
      expect(up(after)).toEqual(after);
    }
    const kept = fresh();
    const own = { units: ['teppo_gunner', null, null, null, null, null, null], turrets: [null, null], powers: { home: null, field: null }, fort: null };
    kept.warPlans[0]!.loadouts[SHOGUN_SAVE_AGE] = own;
    expect(up(kept).warPlans[0]!.loadouts[SHOGUN_SAVE_AGE]).toEqual(own);
  });

  it('keeps a starter card the save owns already, with its level and copies', () => {
    const d = fresh();
    d.collection['teppo_gunner'] = { level: 4, copies: 7, isNew: true, foil: 'none' };
    expect(up(d).collection['teppo_gunner']).toEqual({ level: 4, copies: 7, isNew: true, foil: 'none' });
  });
});
