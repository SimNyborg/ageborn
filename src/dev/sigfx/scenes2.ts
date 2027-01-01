/**
 * The drop-2 scripted streams of the signature dev page (`page.tsx`, track VIEW-2, docs/signatures/PLAN-2.md 6.4):
 * one scene per drop-2 tell (Burn, Focus, Backstep, Tunnel, Overrun, Rampage, Spotting, the Firing Line and the
 * Square), and a G9 stress battle with every drop-2 tell running at once. They play on the newest drop's content
 * (`sigContent`); the drop-2 events carry everything the view needs, so the scenes read the same before and after
 * CONTENT-2's overlay lands. Dev only.
 */
import type { MatchConfig, Side, SimEvent, TimedCommand } from '@/contracts';
import { ev, ScriptSim, type Moves, type Scene } from './scenes';

const spawn = (id: number, side: Side, card: string, x: number): SimEvent => ev(1, { e: 'unitSpawned', id, side, card, x: x * 1000, summoned: false, level: 3 });

interface Strike {
  from: number;
  card: string;
  to: number;
  toX: number;
  windup: number;
  dmg: number;
  type: string;
  focus?: number;
  /** A shot's projectile (travel ticks and visual); a blow when absent. */
  shot?: { travel: number; visual: string; spotted?: boolean };
}

/** One attack: the wind-up (with its Focus step), a projectile for a shot (a Spotting one when `spotted`), the hit. */
function strike(t: number, o: Strike): SimEvent[] {
  const out = [ev(t, { e: 'attackStarted', id: o.from, targetId: o.to, windupTicks: o.windup, attackIndex: 0, ...(o.focus ? { focus: o.focus } : {}) })];
  let hitT = t + o.windup;
  if (o.shot) {
    out.push(ev(hitT, { e: 'projectileFired', pid: 2000 + t * 10 + o.from, from: o.from, targetId: o.to, toX: o.toX * 1000, travelTicks: o.shot.travel, visualId: o.shot.visual, ...(o.shot.spotted ? { spotted: true } : {}) }));
    hitT += o.shot.travel;
  }
  out.push(hitHp(hitT, o.to, o.from, o.card, o.dmg, o.toX, o.type));
  return out;
}

const hitHp = (t: number, to: number, from: number, card: string, dmg: number, x: number, type: string, burn = false): SimEvent =>
  ev(t, { e: 'hit', targetId: to, sourceId: from, sourceCard: card, castId: null, sourceKind: 'unit', damage: dmg, shieldAbsorbed: 0, heavy: false, modBp: 10000, x: x * 1000, dmgType: type, ...(burn ? { burn: true } : {}) });

/** A burn: the status (its catch), then a tick every half second while it lasts, credited to the source. */
function burn(t: number, o: { id: number; x: number; from: number; card: string; ms: number; dmg: number }): SimEvent[] {
  const out = [ev(t, { e: 'statusApplied', id: o.id, kind: 'burn', ms: o.ms, frozen: false })];
  for (let k = t + 10; k <= t + o.ms / 50; k += 10) out.push(hitHp(k, o.id, o.from, o.card, o.dmg, o.x, 'blast', true));
  return out;
}

function died(t: number, o: { id: number; side: Side; card: string; by: number; byCard: string; x: number }): SimEvent {
  return ev(t, { e: 'died', id: o.id, side: o.side, card: o.card, killerId: o.by, killerCard: o.byCard, killerKind: 'unit', killerSide: o.side === 0 ? 1 : 0, bountyGold: 0, bountyXp: 0, x: o.x * 1000 });
}

/** The tunneler's four phases at their ticks. */
function tunnel(id: number, at: { digging: number; under: number; surfacing: number; up: number }): SimEvent[] {
  return (['digging', 'under', 'surfacing', 'up'] as const).map((phase) => ev(at[phase], { e: 'tunnel', id, phase }));
}

export const SCENES_2: Record<string, Scene> = {
  burn: {
    title: 'Burn: the catch, the flames while it lasts, the ticks rolled into one number, a renewal',
    events: [
      spawn(1, 1, 'lindworm', 760),
      spawn(2, 0, 'spear_hunter', 560),
      spawn(3, 0, 'woolly_rhino', 600),
      spawn(4, 0, 'bonker', 520),
      ...strike(4, { from: 1, card: 'lindworm', to: 3, toX: 600, windup: 8, dmg: 900, type: 'blast' }),
      ...burn(12, { id: 3, x: 600, from: 1, card: 'lindworm', ms: 3000, dmg: 120 }),
      ...burn(12, { id: 2, x: 560, from: 1, card: 'lindworm', ms: 3000, dmg: 120 }),
      // a renewal on the rhino: the flames keep going without a second catch
      ...strike(40, { from: 1, card: 'lindworm', to: 3, toX: 600, windup: 8, dmg: 900, type: 'blast' }),
      ev(48, { e: 'statusApplied', id: 3, kind: 'burn', ms: 3000, frozen: false }),
      ...[58, 68, 78, 88, 98, 108].map((t) => hitHp(t, 3, 1, 'lindworm', 120, 600, 'blast', true)),
    ],
    beats: { catch: 14, burning: 24, renew: 50, late: 90, out: 118 },
  },
  focus: {
    title: 'Focus: the drill bites hotter with every hit on the same target, then cools on a new one',
    events: [
      spawn(1, 0, 'steam_driller', 600),
      spawn(2, 1, 'woolly_rhino', 630),
      spawn(3, 1, 'bonker', 700),
      ...[1, 2, 3, 4, 5, 6].map((step, k) => strike(4 + k * 14, { from: 1, card: 'steam_driller', to: 2, toX: 630, windup: 8, dmg: 400 + step * 150, type: 'pierce', focus: step })).flat(),
      died(4 + 5 * 14 + 8, { id: 2, side: 1, card: 'woolly_rhino', by: 1, byCard: 'steam_driller', x: 630 }),
      ...strike(100, { from: 1, card: 'steam_driller', to: 3, toX: 700, windup: 8, dmg: 400, type: 'pierce', focus: 1 }),
      // signature-polish review round 1, item 4: a run of three on the Bonker that a stun breaks while both live, so
      // the reset (the last pip greys and drops, then the ring) is judged on screen; the drill starts over after it
      ...[2, 3].map((step, k) => strike(114 + k * 14, { from: 1, card: 'steam_driller', to: 3, toX: 700, windup: 8, dmg: 400 + step * 150, type: 'pierce', focus: step })).flat(),
      ev(144, { e: 'statusApplied', id: 1, kind: 'stun', ms: 1200, frozen: false }),
      ...strike(170, { from: 1, card: 'steam_driller', to: 3, toX: 700, windup: 8, dmg: 400, type: 'pierce', focus: 1 }),
    ],
    moves: { 1: [[88, 100, 6]] },
    beats: { step1: 9, step2: 23, step3: 37, step4: 51, step5: 65, step6: 79, reset: 105, run3: 137, stunBreak: 145, after: 152 },
  },
  backstep: {
    title: 'Backstep: the skirmishers hop back from the melee foe and shoot again',
    events: [
      spawn(1, 0, 'voltigeurs', 620),
      spawn(2, 1, 'bonker', 760),
      ...strike(2, { from: 1, card: 'voltigeurs', to: 2, toX: 740, windup: 6, dmg: 300, type: 'bullet', shot: { travel: 3, visual: 'proj.musket' } }),
      ev(14, { e: 'backstep', id: 1, fromX: 620_000, toX: 560_000 }),
      ...strike(22, { from: 1, card: 'voltigeurs', to: 2, toX: 660, windup: 6, dmg: 300, type: 'bullet', shot: { travel: 3, visual: 'proj.musket' } }),
      ev(40, { e: 'backstep', id: 1, fromX: 560_000, toX: 500_000 }),
    ],
    moves: { 2: [[1, 60, -4]] },
    beats: { before: 12, hop: 16, land: 20, shot: 30, hop2: 42 },
  },
  tunnel: {
    title: 'Tunnel: the dig, the mound and trail along the lane, the cracks at your gate, the breakout',
    events: [spawn(1, 1, 'sapper', 760), spawn(2, 0, 'hide_shield', 220), spawn(3, 0, 'pebbler', 180), ...tunnel(1, { digging: 4, under: 24, surfacing: 134, up: 164 })],
    moves: { 1: [[24, 134, -4]] },
    beats: { dig: 12, under: 34, travel: 90, cracks: 140, late: 158, up: 166, after: 176 },
  },
  tunnelMine: {
    title: 'Tunnel, your own Sapper: the same tells, a calmer warning at their gate',
    events: [spawn(1, 0, 'sapper', 1240), spawn(2, 1, 'hide_shield', 1700), ...tunnel(1, { digging: 4, under: 24, surfacing: 134, up: 164 })],
    moves: { 1: [[24, 134, 4]] },
    beats: { under: 34, cracks: 140, up: 166 },
  },
  overrun: {
    title: 'Overrun: the matriarch runs the small troops aside in a puff of dust',
    events: [
      spawn(1, 0, 'mammoth_matriarch', 420),
      spawn(2, 1, 'pebbler', 560),
      spawn(3, 1, 'bonker', 600),
      spawn(4, 1, 'pebbler', 640),
      spawn(5, 1, 'hide_shield', 720),
      ...[
        [2, 18, 560],
        [3, 24, 600],
        [4, 30, 640],
      ].flatMap(([id, t, x]) => [ev(t!, { e: 'trampled', id, by: 1 }), hitHp(t!, id!, 1, 'mammoth_matriarch', 300, x!, 'blunt')]),
    ],
    moves: { 1: [[2, 40, 6.5]] },
    beats: { first: 20, second: 26, third: 32, after: 40 },
  },
  rampage: {
    title: 'Rampage: each kill a stack, a little growth and a pip',
    events: [
      spawn(1, 0, 'hydra', 560),
      ...[2, 3, 4, 5].map((id, k) => spawn(id, 1, 'bonker', 640 + k * 14)),
      ...[2, 3, 4].flatMap((id, k) => {
        const t = 6 + k * 22;
        return [...strike(t, { from: 1, card: 'hydra', to: id, toX: 640 + k * 14, windup: 6, dmg: 2400, type: 'slash' }), died(t + 6, { id, side: 1, card: 'bonker', by: 1, byCard: 'hydra', x: 640 + k * 14 }), ev(t + 6, { e: 'rampage', id: 1, stacks: k + 1 })];
      }),
    ],
    moves: { 1: [[14, 20, 2], [36, 42, 2], [58, 64, 2]] },
    beats: { stack1: 14, stack2: 36, stack3: 58, held: 80 },
  },
  spot: {
    title: 'Spotting: the flare marks the troop, the mortar lobs a dotted arc beyond its own range',
    events: [
      spawn(1, 0, 'trench_mortar', 300),
      spawn(2, 0, 'flare_spotter', 640),
      spawn(3, 1, 'woolly_rhino', 1040),
      ev(4, { e: 'statusApplied', id: 3, kind: 'mark', ms: 4000, frozen: false }),
      ...strike(8, { from: 1, card: 'trench_mortar', to: 3, toX: 1040, windup: 8, dmg: 1600, type: 'blast', shot: { travel: 24, visual: 'proj.mortar_shell', spotted: true } }),
      ...strike(56, { from: 1, card: 'trench_mortar', to: 3, toX: 1030, windup: 8, dmg: 1600, type: 'blast', shot: { travel: 24, visual: 'proj.mortar_shell', spotted: true } }),
    ],
    moves: { 3: [[1, 90, -0.4]] },
    beats: { mark: 6, fire: 17, arc: 26, land: 41, again: 72 },
  },
  firingLine: {
    title: 'The Firing Line: the front rank kneels, the ranks fire over it',
    events: [
      ...[1, 2, 3].map((id, k) => spawn(id, 0, k === 1 ? 'carbineer' : 'fusilier', 600 - k * 22)),
      spawn(4, 1, 'bonker', 820),
      spawn(5, 1, 'bonker', 850),
      ev(3, { e: 'formed', side: 0, kind: 'firingLine', ids: [1, 2, 3] }),
      ...[1, 2, 3].flatMap((id, k) => strike(8 + k * 3, { from: id, card: k === 1 ? 'carbineer' : 'fusilier', to: 4, toX: 820, windup: 6, dmg: 500, type: 'bullet', shot: { travel: 3, visual: k === 1 ? 'proj.bullet' : 'proj.musket' } })),
    ],
    beats: { formed: 6, volley: 16, held: 30 },
  },
  square: {
    title: 'The Square: bayonets levelled against the charging horse',
    events: [
      ...[1, 2, 3, 4].map((id, k) => spawn(id, 0, 'fusilier', 600 - k * 18)),
      spawn(5, 1, 'cuirassier', 900),
      ev(3, { e: 'formed', side: 0, kind: 'square', ids: [1, 2, 3, 4] }),
      ev(4, { e: 'charged', id: 5, on: true }),
    ],
    moves: { 5: [[4, 40, -6]] },
    beats: { formed: 6, charge: 24, held: 40 },
  },
  stress2: { ...stressScene2(), title: 'G9 stress: 80 troops with every drop-2 tell running' },
};

/**
 * The G9 stress battle for drop 2 (B16: 80 units): 40 troops a side at the contact line, every drop-2 tell running at
 * once (burns with their ticks, Focus drills, Backstep hops, a tunneler under the lane each way, Overrun trampling,
 * Rampage stacks, Spotting arcs, Firing Lines and Squares), over a base of blows and shots.
 */
export function stressScene2(): Scene {
  const events: SimEvent[] = [];
  const moves: Moves = {};
  const ids: Record<0 | 1, { id: number; card: string; x: number }[]> = { 0: [], 1: [] };
  let next = 1;
  const file = ['fusilier', 'fusilier', 'fusilier', 'carbineer', 'carbineer', 'fusilier', 'fusilier', 'fusilier', 'fusilier', 'mammoth_matriarch', 'hydra', 'steam_driller', 'steam_driller', 'voltigeurs', 'voltigeurs', 'voltigeurs', 'lindworm', 'flare_spotter', 'trench_mortar', 'trench_mortar', 'bonker', 'bonker', 'bonker', 'bonker', 'pebbler', 'pebbler', 'pebbler', 'pebbler', 'spear_hunter', 'spear_hunter', 'spear_hunter', 'spear_hunter', 'hide_shield', 'hide_shield', 'bonker', 'bonker', 'pebbler', 'pebbler', 'sapper', 'sapper'];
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
  const sgn = (side: 0 | 1) => (side === 0 ? 1 : -1);
  for (const side of [0, 1] as const) {
    const mine = ids[side];
    events.push(ev(4, { e: 'formed', side, kind: 'firingLine', ids: mine.slice(0, 5).map((u) => u.id) }));
    events.push(ev(5, { e: 'formed', side, kind: 'square', ids: mine.slice(5, 9).map((u) => u.id) }));
    // one Sapper each way: dig, under the lane, the cracks at the gate, the breakout; again every 10 s
    const [sap] = of(side, 'sapper');
    if (sap) {
      for (let t = 10; t + 90 < T; t += 200) {
        events.push(...tunnel(sap.id, { digging: t, under: t + 20, surfacing: t + 60, up: t + 90 }));
        moves[sap.id] = [...(moves[sap.id] ?? []), [t + 20, t + 60, sgn(side) * 9], [t + 90, t + 150, -sgn(side) * 6]];
      }
    }
    const marked = foeAt(side, 3);
    for (let t = 10; t < T; t += 60) {
      // a burn on two foes, its ticks; the lindworm's breath renews it
      const [worm] = of(side, 'lindworm');
      if (worm) for (const f of [foeAt(side, 1), foeAt(side, 2)]) events.push(...burn(t, { id: f.id, x: f.x, from: worm.id, card: 'lindworm', ms: 2500, dmg: 80 }));
      // the drills step up their focus on one target
      for (const d of of(side, 'steam_driller')) for (let s = 1; s <= 4; s++) events.push(...strike(t + (s - 1) * 12, { from: d.id, card: 'steam_driller', to: foeAt(side, 0).id, toX: foeAt(side, 0).x, windup: 6, dmg: 300, type: 'pierce', focus: s }));
      // the skirmishers hop back and forth
      for (const v of of(side, 'voltigeurs')) {
        events.push(ev(t + 20, { e: 'backstep', id: v.id, fromX: v.x * 1000, toX: (v.x - sgn(side) * 30) * 1000 }));
        events.push(ev(t + 50, { e: 'backstep', id: v.id, fromX: (v.x - sgn(side) * 30) * 1000, toX: v.x * 1000 }));
      }
      // the matriarch tramples three small foes
      const [mm] = of(side, 'mammoth_matriarch');
      if (mm) for (let k = 0; k < 3; k++) events.push(ev(t + 6 + k * 4, { e: 'trampled', id: foeAt(side, 4 + k).id, by: mm.id }));
      // the hydra's stacks climb and fall back with its kills
      const [hy] = of(side, 'hydra');
      if (hy) events.push(ev(t + 30, { e: 'rampage', id: hy.id, stacks: 1 + ((t / 60) % 3) }));
      // the flare marks, the mortars lob spotted shells
      events.push(ev(t, { e: 'statusApplied', id: marked.id, kind: 'mark', ms: 3000, frozen: false }));
      for (const m of of(side, 'trench_mortar')) events.push(...strike(t + 4, { from: m.id, card: 'trench_mortar', to: marked.id, toX: marked.x, windup: 8, dmg: 600, type: 'blast', shot: { travel: 20, visual: 'proj.mortar_shell', spotted: true } }));
    }
    // every other troop strikes or shoots its foe about once a second, staggered
    mine.forEach((u, k) => {
      const ranged = ['pebbler', 'fusilier', 'carbineer', 'voltigeurs'].includes(u.card);
      if (!ranged && !['bonker', 'spear_hunter', 'hide_shield'].includes(u.card)) return;
      for (let t = 8 + (k % 20); t < T; t += 20) {
        const foe = foeAt(side, k);
        events.push(...strike(t, { from: u.id, card: u.card, to: foe.id, toX: foe.x, windup: 6, dmg: 300, type: u.card === 'pebbler' || u.card === 'bonker' ? 'blunt' : ranged ? 'bullet' : 'pierce', ...(ranged ? { shot: { travel: 4, visual: u.card === 'pebbler' ? 'proj.rock' : u.card === 'carbineer' ? 'proj.bullet' : 'proj.musket' } } : {}) }));
      }
    });
    for (const u of mine) if (u.card !== 'sapper') moves[u.id] = [[20, 40, sgn(side) * 0.6], [300, 320, -sgn(side) * 0.6]];
  }
  return { title: '', events, moves, beats: { early: 40, mid: 200, late: 420 } };
}

/** The ticks of a scripted Backstep hop (the sim's `hopMs`, 300 ms). */
const HOP_TICKS = 6;

/** The scripted sim for the drop-2 scenes: it also carries a Backstep troop over its hop, as the sim does. */
export class ScriptSim2 extends ScriptSim {
  private readonly hops = new Map<number, { left: number; step: number }>();
  constructor(o: { events: readonly SimEvent[]; config: MatchConfig }, moves: Moves) {
    super(o, moves);
  }
  override step(cmds: readonly TimedCommand[]): readonly SimEvent[] {
    const out = super.step(cmds);
    for (const e of out) if (e.e === 'backstep') this.hops.set(e.id, { left: HOP_TICKS, step: (e.toX - e.fromX) / HOP_TICKS });
    for (const [id, h] of this.hops) {
      const u = this.state.units.find((x) => x.id === id);
      if (!u || h.left <= 0) {
        this.hops.delete(id);
        continue;
      }
      u.x += h.step;
      h.left--;
    }
    return out;
  }
}
