/**
 * The drop-3 scripted streams of the signature dev page (`page.tsx`, track VIEW-3, docs/signatures/PLAN-3.md 6.6): one
 * scene per drop-3 tell (Fuse, Dive with its bomb and strafe, the hardlight Cover and the EMP switch, the Sandbag's
 * glance, the primed glint) and a G9 stress battle with every drop-3 tell running at once. They play on the drop-3
 * preview content (`withDrop3Preview`, until CONTENT's drop-3 overlay lands); the drop-3 events carry everything the
 * view needs, so the scenes read the same before and after it does. Dev only.
 */
import type { MatchConfig, Side, SimEvent, TimedCommand } from '@/contracts';
import type { RealScene } from './real';
import { ev, type Moves, type Scene } from './scenes';
import { ScriptSim2 } from './scenes2';

const spawn = (id: number, side: Side, card: string, x: number, t = 1): SimEvent => ev(t, { e: 'unitSpawned', id, side, card, x: x * 1000, summoned: false, level: 3 });

const hit = (t: number, to: number, from: number, card: string, dmg: number, x: number, type: string): SimEvent =>
  ev(t, { e: 'hit', targetId: to, sourceId: from, sourceCard: card, castId: null, sourceKind: 'unit', damage: dmg, shieldAbsorbed: 0, heavy: false, modBp: 10000, x: x * 1000, dmgType: type });

/** A shot: the wind-up, the projectile and its hit, with a glance off the cover in front when `glance` names it. */
function shoot(t: number, o: { from: number; card: string; to: number; toX: number; windup: number; travel: number; visual: string; dmg: number; type: string; glance?: number }): SimEvent[] {
  const hitT = t + o.windup + o.travel;
  const out = [
    ev(t, { e: 'attackStarted', id: o.from, targetId: o.to, windupTicks: o.windup, attackIndex: 0 }),
    ev(t + o.windup, { e: 'projectileFired', pid: 3000 + t * 10 + o.from, from: o.from, targetId: o.to, toX: o.toX * 1000, travelTicks: o.travel, visualId: o.visual }),
  ];
  if (o.glance !== undefined) out.push(ev(hitT, { e: 'glanced', id: o.to, by: o.glance, sourceId: o.from, kind: 'cover', x: o.toX * 1000 }));
  out.push(hit(hitT, o.to, o.from, o.card, o.dmg, o.toX, o.type));
  return out;
}

/** A Fuse: the planter's blow sticks the charge (the hit's now part), then it blows (its area) or fizzles. */
function fuse(t: number, o: { by: number; on: number; x: number; delay: number; dud?: boolean; splash?: [id: number, x: number][] }): SimEvent[] {
  const blastTick = t + 6 + o.delay;
  const out = [
    ev(t, { e: 'attackStarted', id: o.by, targetId: o.on, windupTicks: 6, attackIndex: 0 }),
    hit(t + 6, o.on, o.by, 'sticky_bomber', 3700, o.x, 'blast'),
    ev(t + 6, { e: 'fuse', id: o.on, by: o.by, phase: 'stuck', x: o.x * 1000, blastTick }),
  ];
  if (o.dud) {
    out.push(ev(blastTick, { e: 'fuse', id: o.on, by: o.by, phase: 'dud', x: o.x * 1000, blastTick }));
    return out;
  }
  out.push(ev(blastTick, { e: 'fuse', id: o.on, by: o.by, phase: 'blast', x: o.x * 1000, blastTick }));
  out.push(hit(blastTick, o.on, o.by, 'sticky_bomber', 8700, o.x, 'blast'));
  for (const [id, x] of o.splash ?? []) out.push(hit(blastTick, id, o.by, 'sticky_bomber', 4200, x, 'blast'));
  return out;
}

/** A Dive: the telegraph at the locked point, then the bomb or the strafe on the troops there, or the spoil. */
function dive(t: number, o: { id: number; card: string; shape: 'bomb' | 'strafe'; x: number; halfLu: number; ticks: number; spoiled?: boolean; on?: [id: number, x: number][] }): SimEvent[] {
  const impactTick = t + o.ticks;
  const base = { id: o.id, shape: o.shape, x: o.x * 1000, halfLu: o.halfLu, impactTick };
  const out = [ev(t, { e: 'dive', phase: 'telegraph', ...base })];
  if (o.spoiled) {
    out.push(ev(impactTick - 8, { e: 'statusApplied', id: o.id, kind: 'stun', ms: 800, frozen: false }));
    out.push(ev(impactTick, { e: 'dive', phase: 'spoiled', ...base }));
    return out;
  }
  out.push(ev(impactTick, { e: 'dive', phase: 'strike', ...base }));
  for (const [id, x] of o.on ?? []) out.push(hit(impactTick, id, o.id, o.card, o.shape === 'bomb' ? 5100 : 2100, x, o.shape === 'bomb' ? 'blast' : 'laser'));
  return out;
}

/** The Saboteur's pulse: its ring and stun, and each hardlight wall it switches off until `until`, then back on. */
function emp(t: number, o: { id: number; x: number; walls: number[]; until: number }): SimEvent[] {
  const out = [ev(t, { e: 'abilityUsed', id: o.id, ability: 'emp', x: o.x * 1000 })];
  for (const w of o.walls) {
    out.push(ev(t, { e: 'hardlight', id: w, on: false, by: o.id, untilTick: o.until }));
    out.push(ev(o.until, { e: 'hardlight', id: w, on: true }));
  }
  return out;
}

const primed = (t: number, id: number, on: boolean): SimEvent => ev(t, { e: 'primed', id, on });

export const SCENES_3: Record<string, Scene> = {
  fuse: {
    title: 'Fuse: the charge slaps on, its cord burns down, it blows with its radius; a stopped planter’s fizzles',
    // Modern on Modern: the charge on a grey Tankette, a second beside it, the dud on the dark Behemoth
    events: [
      spawn(1, 0, 'sticky_bomber', 610),
      spawn(2, 1, 'tankette', 650),
      spawn(3, 1, 'rifleman', 690),
      spawn(4, 0, 'sticky_bomber', 590),
      spawn(5, 1, 'behemoth_tank', 725),
      ...fuse(8, { by: 1, on: 2, x: 650, delay: 40, splash: [[3, 690]] }),
      // a second charge on the same hull rides beside the first
      ...fuse(20, { by: 4, on: 2, x: 650, delay: 40 }),
      // the planter is stunned before its charge blows: a fizzle
      ...fuse(70, { by: 1, on: 5, x: 725, delay: 40, dud: true }),
      ev(100, { e: 'statusApplied', id: 1, kind: 'stun', ms: 1500, frozen: false }),
    ],
    moves: { 1: [[60, 70, 1.5]] },
    beats: { stick: 16, cord: 34, blast: 55, second: 67, dudStick: 80, dud: 117 },
    age: 'modern',
  },
  dive: {
    title: 'Dive: the shadow at the locked point, the plane pitches over it, the bomb; the Strafer’s strip and stitch',
    events: [
      spawn(1, 0, 'dive_bomber', 470),
      spawn(2, 1, 'tankette', 690),
      spawn(3, 1, 'rifleman', 715),
      spawn(4, 1, 'smg_squad', 670),
      spawn(5, 1, 'star_fighter', 880),
      spawn(6, 0, 'rifleman', 540),
      spawn(7, 0, 'trench_raider', 565),
      spawn(8, 0, 'commando', 585),
      ...dive(8, { id: 1, card: 'dive_bomber', shape: 'bomb', x: 695, halfLu: 50, ticks: 40, on: [[2, 690], [3, 715], [4, 670]] }),
      ...dive(70, { id: 5, card: 'star_fighter', shape: 'strafe', x: 560, halfLu: 60, ticks: 40, on: [[6, 540], [7, 565], [8, 585]] }),
      // the bomber's next dive is spoiled: stunned on its approach
      ...dive(130, { id: 1, card: 'dive_bomber', shape: 'bomb', x: 690, halfLu: 50, ticks: 40, spoiled: true }),
    ],
    beats: { lock: 14, pitch: 40, bomb: 50, strip: 80, stitch: 112, spoil: 172 },
    age: 'modern',
  },
  hardlight: {
    title: 'Hardlight Cover: the wall glances lasers; the EMP switches it off with an arc, it sputters, falls back, boots back up',
    events: [
      spawn(1, 1, 'barrier_trooper', 700),
      spawn(2, 1, 'ion_ranger', 740),
      spawn(7, 1, 'barrier_trooper', 805),
      spawn(3, 0, 'pulse_trooper', 540),
      spawn(4, 0, 'emp_saboteur', 640),
      spawn(5, 0, 'pulse_trooper', 515),
      ...shoot(6, { from: 3, card: 'pulse_trooper', to: 2, toX: 740, windup: 6, travel: 6, visual: 'proj.plasma', dmg: 1200, type: 'laser', glance: 1 }),
      ...shoot(22, { from: 5, card: 'pulse_trooper', to: 2, toX: 740, windup: 6, travel: 7, visual: 'proj.plasma', dmg: 1200, type: 'laser', glance: 1 }),
      // the EMP switches off both walls for 3 s (A18.17.18; it stuns mechs only, and the troopers are light bio)
      ...emp(44, { id: 4, x: 640, walls: [1, 7], until: 104 }),
      // with the wall off the shot goes through, full
      ...shoot(56, { from: 3, card: 'pulse_trooper', to: 2, toX: 740, windup: 6, travel: 6, visual: 'proj.plasma', dmg: 4800, type: 'laser' }),
      // the near trooper fights on at its own cadence with its screen dead: a swing every 20 ticks, 8 of wind-up
      ev(54, { e: 'attackStarted', id: 1, targetId: 4, windupTicks: 8, attackIndex: 0 }),
      hit(62, 4, 1, 'barrier_trooper', 900, 640, 'slash'),
      ev(74, { e: 'attackStarted', id: 1, targetId: 4, windupTicks: 8, attackIndex: 0 }),
      hit(82, 4, 1, 'barrier_trooper', 900, 640, 'slash'),
      ev(94, { e: 'attackStarted', id: 1, targetId: 4, windupTicks: 8, attackIndex: 0 }),
      hit(102, 4, 1, 'barrier_trooper', 900, 640, 'slash'),
      ...shoot(112, { from: 5, card: 'pulse_trooper', to: 2, toX: 740, windup: 6, travel: 7, visual: 'proj.plasma', dmg: 1200, type: 'laser', glance: 1 }),
    ],
    // the far wall falls back out of the Saboteur's reach with its screen dead: after 0.7 s it turns for home (its dead
    // glass turns with it), walks home, stops and turns back to face the enemy before it boots up
    moves: { 7: [[52, 88, 2]] },
    beats: { up: 10, glance: 19, switch: 46, off: 54, back: 62, through: 68, turn: 70, home: 80, strike: 83, faces: 95, bash: 101, boot: 106, again: 125 },
    age: 'future',
  },
  sandbag: {
    title: 'The Sandbag: bullets thud into the bags in a puff of sand and grit',
    events: [
      spawn(1, 1, 'sandbag_carrier', 700),
      spawn(2, 1, 'mortar_team', 735),
      spawn(3, 0, 'rifleman', 560),
      spawn(4, 0, 'smg_squad', 590),
      ...shoot(6, { from: 3, card: 'rifleman', to: 2, toX: 735, windup: 6, travel: 5, visual: 'proj.bullet', dmg: 900, type: 'bullet', glance: 1 }),
      ...shoot(18, { from: 4, card: 'smg_squad', to: 2, toX: 735, windup: 4, travel: 5, visual: 'proj.bullet', dmg: 500, type: 'bullet', glance: 1 }),
      ...shoot(28, { from: 4, card: 'smg_squad', to: 2, toX: 735, windup: 4, travel: 5, visual: 'proj.bullet', dmg: 500, type: 'bullet', glance: 1 }),
      ...shoot(44, { from: 3, card: 'rifleman', to: 2, toX: 735, windup: 6, travel: 5, visual: 'proj.bullet', dmg: 900, type: 'bullet', glance: 1 }),
    ],
    beats: { thud: 17, burst: 28, again: 56 },
    age: 'modern',
  },
  primed: {
    title: 'Primed: the glint over each waiting signature; it goes when the cycle is spent and comes back when ready',
    events: [
      spawn(1, 0, 'dive_bomber', 470),
      spawn(2, 0, 'emp_saboteur', 560),
      spawn(3, 0, 'chrono_titan', 640),
      spawn(4, 1, 'star_fighter', 860),
      spawn(5, 1, 'gravity_sage', 760),
      ...[1, 2, 3, 4, 5].map((id) => primed(4, id, true)),
      primed(40, 2, false),
      primed(52, 4, false),
      primed(90, 2, true),
      primed(104, 4, true),
    ],
    beats: { all: 20, spent: 60, back: 120 },
    age: 'future',
  },
};

/**
 * The units of each drop-3 scene that hold their melee target between swings (attack 0's `targetId`, as the sim keeps
 * it), so the battle view stages them in contact and the atlas view stands them in their guard loop (`ready`) between
 * swings: the hardlight scene's near trooper on the Saboteur (REVIEW-D3V round 5 item 7). Every other scripted swing
 * stays a one-off, so the other scenes stage as before.
 */
export const MELEE_HOLDS: Readonly<Record<string, readonly number[]>> = { hardlight: [1] };

/** The scripted sim for the drop-3 scenes: drop 2's, and the swings of `holds` keep their target on attack 0. */
export class ScriptSim3 extends ScriptSim2 {
  constructor(
    o: { events: readonly SimEvent[]; config: MatchConfig },
    moves: Moves,
    private readonly holds: readonly number[],
  ) {
    super(o, moves);
  }
  override step(cmds: readonly TimedCommand[]): readonly SimEvent[] {
    const out = super.step(cmds);
    for (const e of out) {
      if (e.e !== 'attackStarted' || !this.holds.includes(e.id)) continue;
      const u = this.state.units.find((x) => x.id === e.id);
      if (u) u.attacks[0] = { targetId: e.targetId, impactTick: e.tick + e.windupTicks, nextAttackTick: 0, lastAttackTick: e.tick };
    }
    return out;
  }
}

/** G9: every drop-3 tell at once on a crowded lane (two waves of charges, dives both ways, three walls switched off). */
export function stressScene3(): Scene {
  const events: SimEvent[] = [];
  let id = 1;
  const ours: [number, number][] = [];
  const theirs: [number, number][] = [];
  const add = (side: Side, card: string, x: number): number => {
    events.push(spawn(id, side, card, x));
    (side === 0 ? ours : theirs).push([id, x]);
    return id++;
  };
  const front0 = ['rifleman', 'trench_raider', 'commando', 'pulse_trooper', 'photon_knight', 'rifleman', 'sandbag_carrier', 'smg_squad'];
  const front1 = ['walker_mech', 'pulse_trooper', 'barrier_trooper', 'ion_ranger', 'barrier_trooper', 'hover_tank', 'barrier_trooper', 'photon_knight'];
  for (let i = 0; i < front0.length; i++) add(0, front0[i] as string, 600 - i * 20);
  for (let i = 0; i < front1.length; i++) add(1, front1[i] as string, 660 + i * 20);
  const bombers = [add(0, 'sticky_bomber', 630), add(0, 'sticky_bomber', 615), add(0, 'sticky_bomber', 605)];
  const sab = add(0, 'emp_saboteur', 625);
  const divers0 = [add(0, 'dive_bomber', 450), add(0, 'dive_bomber', 420)];
  const divers1 = [add(1, 'star_fighter', 900), add(1, 'star_fighter', 930)];
  const walls = theirs.filter(([, x], i) => front1[i] === 'barrier_trooper' && x > 0).map(([w]) => w);
  for (const [k, by] of bombers.entries()) {
    const [on, x] = theirs[k === 1 ? 5 : 0] as [number, number];
    events.push(...fuse(6 + k * 14, { by, on, x, delay: 40, splash: [theirs[1] as [number, number]] }));
    events.push(...fuse(90 + k * 14, { by, on, x, delay: 40, dud: k === 2 }));
  }
  events.push(...emp(30, { id: sab, x: 625, walls, until: 90 }));
  events.push(...emp(150, { id: sab, x: 625, walls, until: 210 }));
  for (const [k, d] of divers0.entries()) events.push(...dive(10 + k * 50, { id: d, card: 'dive_bomber', shape: 'bomb', x: 700 + k * 20, halfLu: 50, ticks: 40, on: theirs.slice(1, 5) }));
  for (const [k, d] of divers1.entries()) events.push(...dive(20 + k * 50, { id: d, card: 'star_fighter', shape: 'strafe', x: 560 - k * 15, halfLu: 60, ticks: 40, on: ours.slice(0, 4) }));
  for (const [k, d] of divers0.entries()) events.push(...dive(130 + k * 50, { id: d, card: 'dive_bomber', shape: 'bomb', x: 690, halfLu: 50, ticks: 40, spoiled: k === 1, on: theirs.slice(0, 4) }));
  for (const [k, d] of divers1.entries()) events.push(...dive(140 + k * 50, { id: d, card: 'star_fighter', shape: 'strafe', x: 570, halfLu: 60, ticks: 40, on: ours.slice(1, 5) }));
  // a steady crossfire into the walls and the bags
  for (let t = 8; t < 260; t += 9) {
    const [from] = ours[(t / 9) % 5 | 0] as [number, number];
    const [to, toX] = theirs[3] as [number, number];
    const wallUp = (t < 30 || t >= 90) && (t < 150 || t >= 210);
    events.push(...shoot(t, { from, card: 'pulse_trooper', to, toX, windup: 5, travel: 6, visual: 'proj.plasma', dmg: 900, type: 'laser', ...(wallUp ? { glance: walls[0] as number } : {}) }));
    const [bf] = theirs[1] as [number, number];
    const [bt, btX] = ours[7] as [number, number];
    events.push(...shoot(t + 3, { from: bf, card: 'pulse_trooper', to: bt, toX: btX, windup: 5, travel: 6, visual: 'proj.bullet', dmg: 700, type: 'bullet', glance: ours[6]?.[0] as number }));
  }
  for (const d of [...divers0, ...divers1, sab]) events.push(primed(3, d, true));
  return { title: 'G9 stress: every drop-3 tell at once (charges, dives both ways, walls switched off, glints)', events, beats: { early: 40, mid: 140, late: 230 }, age: 'modern' };
}

/**
 * The drop-3 tells on the real sim: the real drop-3 content (`contentFor({ signatures: 3 })`, the merged Future
 * included), troops placed by the sim's debug spawn, so each tell is seen as the sim really plays it.
 */
export const REAL_SCENES_3: Record<string, RealScene> = {
  'r.fuse': {
    title: 'Real (drop 3): Sticky Bombers stick charges on a Tankette and a Behemoth; the blasts take the riflemen around',
    format: 'w1.modern',
    placements: [[0, 0, 'sticky_bomber', 860], [0, 0, 'sticky_bomber', 830], [0, 0, 'rifleman', 800], [0, 1, 'tankette', 900], [0, 1, 'rifleman', 860], [0, 1, 'behemoth_tank', 840]],
    ticks: 700,
  },
  'r.dive': {
    title: 'Real (drop 3): a Dive Bomber locks a held clump, its shadow darkens, it dives and bombs; primed while it waits',
    format: 'w1.modern',
    placements: [[0, 0, 'dive_bomber', 700], [0, 0, 'sandbag_carrier', 900], [0, 0, 'rifleman', 860], [0, 1, 'rifleman', 900], [0, 1, 'smg_squad', 880], [0, 1, 'mortar_team', 840], [0, 1, 'rifleman', 860]],
    ticks: 700,
  },
  'r.sandbag': {
    title: 'Real (drop 3): a Sandbag Carrier covers a Mortar Team; the rifle rounds thud into the bags',
    format: 'w1.modern',
    placements: [[0, 0, 'sandbag_carrier', 880], [0, 0, 'mortar_team', 820], [0, 1, 'rifleman', 820], [0, 1, 'smg_squad', 790]],
    ticks: 500,
  },
  'r.hardlight': {
    title: 'Real (drop 3): Barrier Troopers stop the lasers; the EMP Saboteur switches their screens off; they boot back up',
    format: 'w1.future',
    placements: [[0, 0, 'photon_knight', 900], [0, 0, 'pulse_trooper', 800], [0, 0, 'pulse_trooper', 770], [60, 0, 'emp_saboteur', 800], [0, 1, 'barrier_trooper', 900], [0, 1, 'barrier_trooper', 868], [0, 1, 'pulse_trooper', 830]],
    ticks: 500,
  },
  'r.strafe': {
    title: 'Real (drop 3): a Strafer waits primed, marks the strip under a held clump, strafes it, and waits again',
    format: 'w1.future',
    placements: [[0, 0, 'star_fighter', 760], [0, 0, 'photon_knight', 900], [0, 1, 'photon_knight', 900], [0, 1, 'barrier_trooper', 880], [0, 1, 'asteroid_golem', 850], [0, 1, 'crystal_guard', 830]],
    ticks: 700,
  },
  'r.titan': {
    title: 'Real (drop 3): a Clock Titan walks up primed, stops time at the first enemies near it, and is spent for 20 s',
    format: 'w1.future',
    placements: [[0, 0, 'chrono_titan', 760], [0, 1, 'photon_knight', 960], [0, 1, 'android_pair', 930], [0, 1, 'pulse_trooper', 880]],
    ticks: 600,
  },
  'r.repair': {
    title: 'Real (drop 3): a Repair Drone repairs the mechs and passes the Moon Rock by',
    format: 'w1.future',
    placements: [[0, 0, 'walker_mech', 900], [0, 0, 'asteroid_golem', 880], [0, 0, 'crab_mech', 850], [0, 0, 'repair_drone', 800], [0, 1, 'photon_knight', 900], [0, 1, 'pulse_trooper', 820], [0, 1, 'nova_thrower', 800]],
    ticks: 500,
  },
  'r.mend': {
    title: 'Real (drop 3): a Tendril Nurse mends the living and passes the Walker Mech by',
    format: 'w1.future',
    placements: [[0, 0, 'walker_mech', 900], [0, 0, 'asteroid_golem', 880], [0, 0, 'photon_knight', 860], [0, 0, 'bio_weaver', 800], [0, 1, 'photon_knight', 900], [0, 1, 'pulse_trooper', 820], [0, 1, 'nova_thrower', 800]],
    ticks: 500,
  },
  'r.board': {
    title: 'Real (drop 3): a Board Bandit rides over small troops and kicks each; the other side’s Board Bandit stops him',
    format: 'w1.future',
    placements: [[0, 0, 'void_skimmer', 820], [0, 1, 'pulse_trooper', 1000], [0, 1, 'photon_knight', 950], [0, 1, 'barrier_trooper', 900], [0, 1, 'void_skimmer', 560]],
    ticks: 500,
  },
  'r.dozer': {
    title: 'Real (drop 3): a Bulldozer drives over small and medium troops with its blade',
    format: 'w1.modern',
    placements: [[0, 0, 'bulldozer', 840], [0, 1, 'rifleman', 1000], [0, 1, 'mortar_team', 960], [0, 1, 'rifle_grenadier', 900]],
    ticks: 500,
  },
  'r.geode': {
    title: 'Real (drop 3): Crystal Guards crack as they are hit; each bursts on the enemies around it when it falls',
    format: 'w1.future',
    placements: [[0, 0, 'crystal_guard', 900], [0, 0, 'pulse_trooper', 800], [0, 1, 'photon_knight', 900], [0, 1, 'asteroid_golem', 870], [0, 1, 'android_pair', 880], [0, 1, 'pulse_trooper', 820]],
    ticks: 700,
  },
  'r.pulse': {
    title: 'Real (drop 3): a Sky Hermit sighs; the enemies around it take more damage for 4 s',
    format: 'w1.future',
    placements: [[0, 0, 'asteroid_golem', 930], [0, 0, 'gravity_sage', 890], [0, 0, 'pulse_trooper', 800], [0, 1, 'photon_knight', 960], [0, 1, 'barrier_trooper', 940], [0, 1, 'crystal_guard', 920], [0, 1, 'pulse_trooper', 820]],
    ticks: 600,
  },
  'r.ring': {
    title: 'Real (drop 3): a Can Opener pulls the first enemy of the fight in',
    format: 'w1.future',
    placements: [[0, 0, 'graviton_halberdier', 800], [0, 0, 'pulse_trooper', 760], [0, 1, 'photon_knight', 950], [0, 1, 'pulse_trooper', 850]],
    ticks: 400,
  },
  'r.shell': {
    title: 'Real (drop 3): an Assault Gun; every third shell is high explosive and staggers the troop it lands on',
    format: 'w1.modern',
    placements: [[0, 0, 'assault_gun', 860], [0, 0, 'rifleman', 800], [0, 1, 'sandbag_carrier', 900], [0, 1, 'bulldog_sergeant', 860], [0, 1, 'trench_raider', 820]],
    ticks: 600,
  },
  'r.deck': {
    title: 'Real (drop 3): a Drone Carrier\u2019s two deck drones shoot ground and air; when it falls they fly on',
    format: 'w1.future',
    placements: [[0, 0, 'drone_carrier', 860], [0, 1, 'photon_knight', 900], [0, 1, 'jetpack_trooper', 860], [0, 1, 'antimatter_rifler', 820], [40, 1, 'antimatter_rifler', 800], [60, 1, 'plasma_lancer', 820]],
    ticks: 900,
  },
  'r.stars': {
    title: 'Real (drop 3): a Star Mortar lobs three stars in a row, on the target and behind it',
    format: 'w1.future',
    placements: [[0, 0, 'star_mortar', 620], [0, 0, 'photon_knight', 900], [0, 0, 'barrier_trooper', 880], [0, 1, 'photon_knight', 900], [0, 1, 'asteroid_golem', 870], [0, 1, 'pulse_trooper', 830], [0, 1, 'pulse_trooper', 800]],
    ticks: 600,
  },
  'r.brawl3': {
    title: 'Real (drop 3): the second batch of tells in one big fight (geode, pulse, ring pull, deck drones, star row, sprouts)',
    format: 'w1.future',
    placements: [
      [0, 0, 'crystal_guard', 900], [0, 0, 'crystal_guard', 885], [0, 0, 'graviton_halberdier', 860], [0, 0, 'photon_knight', 890], [0, 0, 'android_pair', 870], [0, 0, 'gravity_sage', 850], [0, 0, 'drone_carrier', 790], [0, 0, 'star_mortar', 620], [0, 0, 'bio_weaver', 810],
      [0, 1, 'photon_knight', 880], [0, 1, 'asteroid_golem', 860], [0, 1, 'android_pair', 870], [0, 1, 'crystal_guard', 885], [0, 1, 'barrier_trooper', 850], [0, 1, 'pulse_trooper', 790], [0, 1, 'pulse_trooper', 775], [0, 1, 'star_fighter', 720], [0, 1, 'needle_gunner', 780],
    ],
    ticks: 700,
  },
};

/** The drop-3 events worth a look in a real scene's log (`window.__sigfx.log()`), to find its beats. */
export function sig3LogEntry(ev: SimEvent): Record<string, unknown> | null {
  return ev.e === 'fuse' || ev.e === 'dive' || ev.e === 'hardlight' || ev.e === 'primed' || ev.e === 'trampled' || ev.e === 'died' || ev.e === 'healed' ? { ...ev } : null;
}
