/**
 * The scripted streams of the signature dev page (`page.tsx`, track SIG-VIEW): the scenes of every tell and formation
 * on the drop-1 content, the G9 stress battle, and a fake sim that walks its units by script. The real battles are in
 * `real.ts`. Dev only.
 */
import type { AgeId, CompiledContent, MatchConfig, Side, SimEvent, TimedCommand } from '@/contracts';
import { content as liveContent } from '@/content';
import { contentFor, LATEST_SIGNATURE_DROP } from '@/content/drops';
import { FakeSim } from '@/contracts/fakes/sim';

/**
 * The newest drop's content (CONTENT's overlays, `contentFor({ signatures: LATEST_SIGNATURE_DROP })`: drop 1, and drop
 * 2 once CONTENT-2's overlay lands; each drop adds to the one before, so the drop-1 scenes play the same), on the dev
 * server and in the owner preview build (`src/app/devSwitches.ts`) only. The DevRouter ships
 * with the game (`?dev=1` on the live site); a production build never reaches `contentFor` here (the page shows a
 * notice there, `page.tsx`). `@/content/drops` is an entry of its own, so lifting this gate would load the drop-1
 * overlay and its counter matrix lazily with this page, never into the boot content chunk.
 */
export function sigContent(): CompiledContent {
  return import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__ ? contentFor({ signatures: LATEST_SIGNATURE_DROP }) : liveContent;
}

export type Moves = Record<number, [from: number, to: number, luPerTick: number][]>;

export interface Scene {
  title: string;
  events: SimEvent[];
  moves?: Moves;
  /** The ticks worth a still, by name. */
  beats: Record<string, number>;
  live?: boolean;
  /** The age whose backdrop and lane ground the scene plays on (both halves); Stone's when absent. */
  age?: AgeId;
}

export const ev = (tick: number, e: Record<string, unknown>): SimEvent => ({ tick, ...e }) as unknown as SimEvent;
const spawn = (id: number, side: Side, card: string, x: number): SimEvent => ev(1, { e: 'unitSpawned', id, side, card, x: x * 1000, summoned: false, level: 3 });

/** A shot: the wind-up, the projectile, and its hit (with a glance when a shield stops part of it). */
function shoot(t: number, o: { from: number; card: string; to: number; toX: number; windup: number; travel: number; visual: string; dmg: number; type: string; glance?: { by: number; kind: string } }): SimEvent[] {
  const hitT = t + o.windup + o.travel;
  const out = [
    ev(t, { e: 'attackStarted', id: o.from, targetId: o.to, windupTicks: o.windup, attackIndex: 0 }),
    ev(t + o.windup, { e: 'projectileFired', pid: 1000 + t * 10 + o.from, from: o.from, targetId: o.to, toX: o.toX * 1000, travelTicks: o.travel, visualId: o.visual }),
  ];
  if (o.glance) out.push(ev(hitT, { e: 'glanced', id: o.to, by: o.glance.by, sourceId: o.from, kind: o.glance.kind, x: o.toX * 1000 }));
  out.push(ev(hitT, { e: 'hit', targetId: o.to, sourceId: o.from, sourceCard: o.card, castId: null, sourceKind: 'unit', damage: o.dmg, shieldAbsorbed: 0, heavy: false, modBp: 10000, x: o.toX * 1000, dmgType: o.type }));
  return out;
}

/** A blow: the wind-up (a charge or a shove swing) and its hit, with a knockback. */
function blow(t: number, o: { from: number; card: string; to: number; toX: number; windup: number; dmg: number; type: string; charge?: boolean; shove?: boolean; knock?: number; heavy?: boolean }): SimEvent[] {
  const hitT = t + o.windup;
  const out = [
    ev(t, { e: 'attackStarted', id: o.from, targetId: o.to, windupTicks: o.windup, attackIndex: 0, ...(o.charge ? { charge: true } : {}), ...(o.shove ? { shove: true } : {}) }),
    ev(hitT, { e: 'hit', targetId: o.to, sourceId: o.from, sourceCard: o.card, castId: null, sourceKind: 'unit', damage: o.dmg, shieldAbsorbed: 0, heavy: o.heavy ?? false, modBp: 10000, x: o.toX * 1000, dmgType: o.type }),
  ];
  if (o.knock) out.push(ev(hitT, { e: 'knockback', id: o.to, fromX: o.toX * 1000, toX: (o.toX + o.knock) * 1000 }));
  return out;
}

export const SCENES: Record<string, Scene> = {
  wall: {
    title: 'Cover and the Shield Wall: glances, the arc over the covered',
    events: [
      spawn(1, 0, 'hide_shield', 560),
      spawn(2, 0, 'shield_bearer', 528),
      spawn(3, 0, 'pebbler', 470),
      spawn(4, 1, 'javelineer', 760),
      spawn(5, 1, 'pebbler', 800),
      ev(3, { e: 'formed', side: 0, kind: 'shieldWall', ids: [1, 2] }),
      ...shoot(6, { from: 4, card: 'javelineer', to: 3, toX: 470, windup: 8, travel: 6, visual: 'proj.javelin', dmg: 300, type: 'pierce', glance: { by: 1, kind: 'shieldWall' } }),
      ...shoot(12, { from: 5, card: 'pebbler', to: 1, toX: 560, windup: 8, travel: 5, visual: 'proj.rock', dmg: 250, type: 'blunt', glance: { by: 1, kind: 'shieldWall' } }),
      ...shoot(30, { from: 4, card: 'javelineer', to: 2, toX: 528, windup: 8, travel: 6, visual: 'proj.javelin', dmg: 300, type: 'pierce', glance: { by: 2, kind: 'shieldWall' } }),
    ],
    beats: { formed: 5, glance: 20, arc: 21, stone: 26, own: 44 },
  },
  phalanx: {
    title: 'The Phalanx: spears set behind the shield',
    events: [spawn(1, 0, 'hide_shield', 560), spawn(2, 0, 'spear_hunter', 530), spawn(3, 1, 'bonker', 640), ev(3, { e: 'formed', side: 0, kind: 'phalanx', ids: [1, 2] })],
    moves: { 3: [[1, 40, -1.5]] },
    beats: { formed: 6, held: 30 },
  },
  charge: {
    title: 'Momentum: the charge, its trail and its hit; the Wedge',
    events: [
      spawn(1, 0, 'tuskback', 260),
      spawn(2, 0, 'tuskback', 215),
      spawn(3, 1, 'bonker', 640),
      spawn(4, 1, 'bonker', 670),
      ev(3, { e: 'charged', id: 1, on: true }),
      ev(3, { e: 'charged', id: 2, on: true }),
      ev(4, { e: 'formed', side: 0, kind: 'wedge', ids: [1, 2] }),
      ...blow(26, { from: 1, card: 'tuskback', to: 3, toX: 640, windup: 6, dmg: 9000, type: 'blunt', charge: true, knock: 30, heavy: true }),
      ev(32, { e: 'charged', id: 1, on: false }),
      ev(33, { e: 'unformed', side: 0, kind: 'wedge', ids: [1, 2] }),
    ],
    moves: { 1: [[3, 30, 11]], 2: [[3, 36, 11]] },
    beats: { start: 6, run: 16, windup: 28, impact: 32, after: 38 },
  },
  aim: {
    title: 'Aimed Shot: the sight line and the reticle for the whole wind-up',
    events: [spawn(1, 0, 'belly_bowman', 420), spawn(2, 1, 'bonker', 700), spawn(3, 1, 'hide_shield', 740), ...shoot(4, { from: 1, card: 'belly_bowman', to: 2, toX: 690, windup: 30, travel: 6, visual: 'proj.bolt', dmg: 2400, type: 'pierce' })],
    moves: { 2: [[1, 60, -0.4]], 3: [[1, 60, -0.4]] },
    beats: { early: 8, mid: 20, late: 32, shot: 36 },
  },
  hard: {
    title: 'Hardened clinks and a Shatter',
    events: [
      spawn(1, 1, 'woolly_rhino', 600),
      spawn(2, 0, 'pebbler', 400),
      spawn(3, 0, 'boulder_hurler', 360),
      spawn(4, 1, 'hide_shield', 660),
      ...shoot(4, { from: 2, card: 'pebbler', to: 1, toX: 600, windup: 8, travel: 5, visual: 'proj.rock', dmg: 600, type: 'blunt' }),
      ...shoot(20, { from: 3, card: 'boulder_hurler', to: 1, toX: 600, windup: 10, travel: 8, visual: 'proj.boulder', dmg: 5200, type: 'blunt' }),
      ...shoot(44, { from: 3, card: 'boulder_hurler', to: 4, toX: 660, windup: 10, travel: 8, visual: 'proj.boulder', dmg: 2600, type: 'blunt' }),
    ],
    beats: { clink: 18, shatter: 39, shield: 63 },
  },
  shove: {
    title: 'The shove: dust along the push and the slide',
    events: [spawn(1, 0, 'bonker', 520), spawn(2, 1, 'bonker', 548), ...blow(6, { from: 1, card: 'bonker', to: 2, toX: 548, windup: 8, dmg: 1200, type: 'blunt', shove: true, knock: 20 })],
    beats: { windup: 12, impact: 15, slide: 18 },
  },
  warcry: {
    title: 'War Cry: the ring by its boons, the allies flash',
    events: [
      spawn(1, 0, 'elk_chieftain', 450),
      spawn(2, 0, 'bonker', 520),
      spawn(3, 0, 'tuskback', 400),
      spawn(4, 1, 'bonker', 640),
      ev(8, { e: 'abilityUsed', id: 1, ability: 'periodicShieldAura', x: 450_000 }),
      ev(8, { e: 'statusApplied', id: 2, kind: 'damageBuff', ms: 4000, frozen: false }),
      ev(8, { e: 'statusApplied', id: 3, kind: 'damageBuff', ms: 4000, frozen: false }),
      ev(8, { e: 'statusApplied', id: 1, kind: 'damageBuff', ms: 4000, frozen: false }),
    ],
    beats: { call: 9, ring: 11, after: 16 },
  },
  raid: {
    title: 'The raider runs past the shooters; Plunder at the base',
    events: [
      spawn(1, 0, 'torch_runner', 520),
      spawn(2, 1, 'pebbler', 700),
      spawn(3, 1, 'javelineer', 760),
      ev(26, { e: 'unitSpawned', id: 4, side: 0, card: 'brigand', x: 1930_000, summoned: false, level: 3 }),
      ev(14, { e: 'raidPast', id: 1, pastId: 2, x: 700_000 }),
      ev(19, { e: 'raidPast', id: 1, pastId: 3, x: 760_000 }),
      ev(30, { e: 'plundered', id: 4, from: 1, gold: 3 }),
    ],
    moves: { 1: [[2, 60, 13]] },
    beats: { glyph: 8, weave: 16, weave2: 21, plunder: 33 },
  },
  testudo: {
    title: 'The Legion\'s testudo: the lock, the shell, the glance, the break',
    events: [
      ...[11, 12, 13, 14].map((id, i) => spawn(id, 0, 'legion', 520 - i * 18)),
      spawn(5, 1, 'belly_bowman', 780),
      ev(3, { e: 'formed', side: 0, kind: 'testudo', ids: [11, 12, 13, 14] }),
      ...[11, 12, 13, 14].map((id) => ev(6, { e: 'testudo', id, phase: 'closing' })),
      ...[11, 12, 13, 14].map((id) => ev(14, { e: 'testudo', id, phase: 'closed' })),
      ...shoot(14, { from: 5, card: 'belly_bowman', to: 11, toX: 520, windup: 8, travel: 6, visual: 'proj.bolt', dmg: 400, type: 'pierce', glance: { by: 11, kind: 'testudo' } }),
      ...shoot(30, { from: 5, card: 'belly_bowman', to: 12, toX: 502, windup: 8, travel: 6, visual: 'proj.bolt', dmg: 400, type: 'pierce', glance: { by: 12, kind: 'testudo' } }),
      ...[11, 12, 13, 14].map((id) => ev(52, { e: 'testudo', id, phase: 'opening' })),
      ...[11, 12, 13, 14].map((id) => ev(58, { e: 'testudo', id, phase: 'open' })),
    ],
    beats: { open: 4, lock: 8, closed: 18, glance: 28, stuck: 46, break: 54 },
  },
  live: {
    title: 'Live content: the same wall stream plays nothing new',
    live: true,
    events: [spawn(1, 0, 'hide_shield', 560), spawn(2, 0, 'shield_bearer', 528), spawn(4, 1, 'javelineer', 760), ...shoot(6, { from: 4, card: 'javelineer', to: 1, toX: 560, windup: 8, travel: 6, visual: 'proj.javelin', dmg: 300, type: 'pierce' })],
    beats: { hit: 20 },
  },
  stress: { ...stressScene(true), title: 'G9 stress: 80 troops on drop-1 content, every tell running' },
  stressLive: { ...stressScene(false), title: 'G9 stress baseline: the same 80 troops on live content', live: true },
};

/**
 * The G9 stress battle (B16: 80 units): 40 troops a side at the contact line, every drop-1 tell running at once on
 * drop-1 content (Shield Walls with glances and arcs, Phalanxes, a charging Wedge, aimed shots, raiders weaving, a
 * shell closing and opening, shoves, Hardened clinks, Shatter, a War Cry), or the same troops and blows without the
 * drop-1 events and flags on live content (the baseline).
 */
export function stressScene(drop1: boolean): Scene {
  const events: SimEvent[] = [];
  const moves: Moves = {};
  const ids: Record<0 | 1, { id: number; card: string; x: number }[]> = { 0: [], 1: [] };
  let next = 1;
  // a side's file, front first: walls, spears behind, chargers, shell (the Legion; Hoplites in the live baseline, which
  // has no Legion), bowmen, raiders, slingers, a crier
  const shellCard = drop1 ? 'legion' : 'hoplite';
  const file = ['hide_shield', 'shield_bearer', 'spear_hunter', 'hide_shield', 'shield_bearer', 'spear_hunter', 'bonker', 'bonker', 'tuskback', 'tuskback', shellCard, shellCard, shellCard, shellCard, 'woolly_rhino', 'boulder_hurler', 'belly_bowman', 'belly_bowman', 'belly_bowman', 'belly_bowman', 'torch_runner', 'torch_runner', 'pebbler', 'pebbler', 'pebbler', 'pebbler', 'javelineer', 'javelineer', 'javelineer', 'javelineer', 'bonker', 'bonker', 'bonker', 'bonker', 'spear_hunter', 'spear_hunter', 'pebbler', 'pebbler', 'pebbler', 'elk_chieftain'];
  for (const side of [0, 1] as const) {
    file.forEach((card, k) => {
      const x = side === 0 ? 960 - k * 14 : 1040 + k * 14;
      const id = next++;
      ids[side].push({ id, card, x });
      events.push(spawn(id, side, card, x));
    });
  }
  const foeAt = (side: 0 | 1, k: number) => ids[side === 0 ? 1 : 0][k % 8] as { id: number; card: string; x: number };
  const of = (side: 0 | 1, card: string) => ids[side].filter((u) => u.card === card);
  const T = 600;
  for (const side of [0, 1] as const) {
    const mine = ids[side];
    const wall1 = [mine[0], mine[1]].map((u) => u!.id);
    const wall2 = [mine[3], mine[4]].map((u) => u!.id);
    const shell = of(side, shellCard).map((u) => u.id);
    const chargers = of(side, 'tuskback');
    if (drop1) {
      events.push(ev(4, { e: 'formed', side, kind: 'shieldWall', ids: wall1 }), ev(4, { e: 'formed', side, kind: 'shieldWall', ids: wall2 }));
      events.push(ev(5, { e: 'formed', side, kind: 'phalanx', ids: [mine[1]!.id, mine[2]!.id] }), ev(5, { e: 'formed', side, kind: 'phalanx', ids: [mine[4]!.id, mine[5]!.id] }));
      events.push(ev(6, { e: 'formed', side, kind: 'testudo', ids: shell }));
    }
    for (let t = 10; t < T; t += 40) {
      // the chargers charge in a wedge, strike and fall back
      if (drop1) {
        for (const c of chargers) events.push(ev(t, { e: 'charged', id: c.id, on: true }));
        events.push(ev(t + 1, { e: 'formed', side, kind: 'wedge', ids: chargers.map((c) => c.id) }));
      }
      chargers.forEach((c, i) => events.push(...blow(t + 14, { from: c.id, card: 'tuskback', to: foeAt(side, i).id, toX: foeAt(side, i).x, windup: 6, dmg: 900, type: 'blunt', ...(drop1 ? { charge: true } : {}), knock: 4 })));
      if (drop1) {
        for (const c of chargers) events.push(ev(t + 22, { e: 'charged', id: c.id, on: false }));
        events.push(ev(t + 22, { e: 'unformed', side, kind: 'wedge', ids: chargers.map((c) => c.id) }));
      }
      // the shell closes under the arrows and opens again
      if (drop1) {
        for (const id of shell) events.push(ev(t + 2, { e: 'testudo', id, phase: 'closing' }), ev(t + 10, { e: 'testudo', id, phase: 'closed' }), ev(t + 30, { e: 'testudo', id, phase: 'opening' }), ev(t + 36, { e: 'testudo', id, phase: 'open' }));
      }
      // the raiders weave past the shooters
      if (drop1) for (const r of of(side, 'torch_runner')) events.push(ev(t + 6, { e: 'raidPast', id: r.id, pastId: foeAt(side, 20).id, x: r.x * 1000 }));
    }
    // every troop strikes or shoots its foe about once a second, staggered
    mine.forEach((u, k) => {
      const ranged = ['pebbler', 'javelineer', 'belly_bowman', 'boulder_hurler'].includes(u.card);
      for (let t = 8 + (k % 20); t < T; t += 20) {
        const foe = foeAt(side, k);
        if (ranged) {
          const visual = u.card === 'pebbler' ? 'proj.rock' : u.card === 'javelineer' ? 'proj.javelin' : u.card === 'belly_bowman' ? 'proj.bolt' : 'proj.boulder';
          const windup = u.card === 'belly_bowman' ? 14 : 6;
          const covered = drop1 && (foe.card === 'hide_shield' || foe.card === 'shield_bearer' || foe.card === 'legion');
          events.push(...shoot(t, { from: u.id, card: u.card, to: foe.id, toX: foe.x, windup, travel: 5, visual, dmg: 300, type: u.card === 'pebbler' || u.card === 'boulder_hurler' ? 'blunt' : 'pierce', ...(covered ? { glance: { by: foe.id, kind: foe.card === 'legion' ? 'testudo' : 'shieldWall' } } : {}) }));
        } else if (k < 10 || u.card === 'bonker') {
          events.push(...blow(t, { from: u.id, card: u.card, to: foe.id, toX: foe.x, windup: 6, dmg: 400, type: 'blunt', ...(drop1 && u.card === 'bonker' && t % 60 < 20 ? { shove: true, knock: 6 } : {}) }));
        }
      }
    });
    // the crier's call every 12 s
    const crier = of(side, 'elk_chieftain')[0];
    if (crier) {
      for (let t = 30; t < T; t += 240) {
        events.push(ev(t, { e: 'abilityUsed', id: crier.id, ability: 'periodicShieldAura', x: crier.x * 1000 }));
        if (drop1) for (const a of mine.slice(0, 8)) events.push(ev(t, { e: 'statusApplied', id: a.id, kind: 'damageBuff', ms: 4000, frozen: false }));
      }
    }
    // a little sway in the lines so the staging and the gaits keep working
    for (const u of mine) moves[u.id] = [[20, 40, side === 0 ? 0.6 : -0.6], [300, 320, side === 0 ? -0.6 : 0.6]];
  }
  return { title: '', events, moves, beats: { early: 40, mid: 200, late: 420 } };
}

/** A fake sim that walks its units by script (`moves`, lu per tick), for the tells that need motion. */
export class ScriptSim extends FakeSim {
  constructor(
    o: { events: readonly SimEvent[]; config: MatchConfig },
    private readonly moves: Moves,
  ) {
    super(o);
  }
  override step(cmds: readonly TimedCommand[]): readonly SimEvent[] {
    const out = super.step(cmds);
    const t = this.state.tick;
    for (const u of this.state.units) {
      for (const [a, b, v] of this.moves[u.id] ?? []) {
        if (t < a || t >= b) continue;
        u.x += v * 1000;
        u.mode = 'walk';
      }
    }
    return out;
  }
}
