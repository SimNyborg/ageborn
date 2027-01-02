/**
 * Real battles for the signature dev page (`page.tsx`, track SIG-VIEW, view-1.md task 5): the real sim on the drop-1
 * content (`contentFor({ signatures: 1 })`), with troops placed by the sim's debug spawn, so every family's tell can be
 * watched and captured as the sim really plays it (its events, its timing). No commands: the bases train nothing, the
 * troops placed walk and fight. Dev only.
 */
import type { AgeId, CardId, CompiledContent, FormatId, Loadout, MatchConfig, Side, SideConfig, Sim, SimEvent } from '@/contracts';
import { createSim } from '@/sim';
import { devSpawn } from '@/sim/debug';

/** A troop placed at `tick`: its side, its card and how far it stands from its own base (lu). */
export type Placement = readonly [tick: number, side: Side, card: CardId, p: number];

export interface RealScene {
  title: string;
  /** A one-age window (`w1.<age>`): both sides in that age, no age-up. */
  format: FormatId;
  placements: readonly Placement[];
  /** How long the scene runs (ticks of 50 ms). */
  ticks: number;
}

/** Several of one card, `gap` lu apart, from `p` back toward its own base. */
function file(tick: number, side: Side, card: CardId, n: number, p: number, gap = 22): Placement[] {
  return Array.from({ length: n }, (_, i) => [tick, side, card, p - i * gap] as const);
}

/** Both sides near the middle of the lane (it is 2,000 lu long): ours from 880 back, theirs from 880 back on theirs. */
export const REAL_SCENES: Record<string, RealScene> = {
  'r.wall': {
    title: 'Real: a Shield Wall of Hide Shields over slingers, under fire (Cover, the arc, the own-shield glance)',
    format: 'w1.stone',
    placements: [...file(0, 0, 'hide_shield', 2, 880, 26), ...file(0, 0, 'pebbler', 3, 800), ...file(0, 1, 'pebbler', 3, 760), ...file(0, 1, 'atlatl_thrower', 2, 700), ...file(40, 1, 'bonker', 2, 840)],
    ticks: 600,
  },
  'r.phalanx': {
    title: 'Real: the Bronze Phalanx (Shield Bearer, Hoplite, Phalangites) against Hoplites and javelins',
    format: 'w1.bronze',
    placements: [
      [0, 0, 'shield_bearer', 880],
      [0, 0, 'phalangite', 856],
      [0, 0, 'hoplite', 830],
      [0, 0, 'phalangite', 806],
      ...file(0, 1, 'hoplite', 3, 840),
      ...file(0, 1, 'javelineer', 2, 740),
    ],
    ticks: 600,
  },
  'r.charge': {
    title: 'Real: two Tuskbacks run up and charge in a Wedge (Momentum, the charge hit)',
    format: 'w1.stone',
    placements: [...file(0, 0, 'tuskback', 2, 420, 40), ...file(0, 1, 'bonker', 2, 1120), [0, 1, 'spear_hunter', 1080]],
    ticks: 500,
  },
  'r.chariot': {
    title: 'Real: War Chariots charge a Hoplite line in a Wedge (Momentum, the charge clip)',
    format: 'w1.bronze',
    placements: [...file(0, 0, 'war_chariot', 2, 400, 44), ...file(0, 1, 'hoplite', 3, 1120)],
    ticks: 500,
  },
  'r.knight': {
    title: 'Real: Destrier Knights charge in a Wedge into Footmen and set pikes (Momentum, Cover, the Phalanx)',
    format: 'w1.medieval',
    placements: [...file(0, 0, 'destrier_knight', 2, 400, 44), [0, 1, 'footman', 1140], [0, 1, 'pikeman', 1116], [0, 1, 'footman', 1092]],
    ticks: 500,
  },
  'r.hard': {
    title: 'Real: a Woolly Rhino under slings (Hardened clinks) and boulders (Shatter)',
    format: 'w1.stone',
    placements: [[0, 1, 'woolly_rhino', 860], ...file(0, 0, 'pebbler', 3, 820), [0, 0, 'boulder_hurler', 740], [0, 0, 'bonker', 880]],
    ticks: 600,
  },
  'r.shatter': {
    title: 'Real: Flailmen break Footmen\'s shields (Shatter on Cover)',
    format: 'w1.medieval',
    placements: [...file(0, 0, 'flailman', 2, 880), ...file(0, 1, 'footman', 2, 880)],
    ticks: 500,
  },
  'r.shove': {
    title: 'Real: Bonkers shove (every third swing knocks back)',
    format: 'w1.stone',
    placements: [...file(0, 0, 'bonker', 3, 880), ...file(0, 1, 'bonker', 2, 880), [0, 1, 'pebbler', 800]],
    ticks: 500,
  },
  'r.stagger': {
    title: 'Real: a Bonker against a Bonker: every third bonk staggers (the reel, the daze; a spoiled swing breaks off)',
    format: 'w1.stone',
    placements: [[0, 0, 'bonker', 880], [0, 1, 'bonker', 880]],
    ticks: 400,
  },
  'r.pack': {
    title: 'Real: a Pack of beasts (Hunting Wolves, Sabertooth)',
    format: 'w1.stone',
    placements: [[0, 0, 'hunting_wolves', 860], [0, 0, 'sabertooth', 830], ...file(0, 1, 'bonker', 3, 880), [0, 1, 'pebbler', 780]],
    ticks: 500,
  },
  'r.aim': {
    title: 'Real: Belly Bowmen aim (the sight line and the reticle) at a charging line',
    format: 'w1.bronze',
    placements: [...file(0, 0, 'belly_bowman', 2, 700, 30), [0, 0, 'hoplite', 860], ...file(0, 1, 'hoplite', 2, 860)],
    ticks: 500,
  },
  'r.mantlet': {
    title: 'Real (drop 2): two Iron Mantlets lock a Shield Wall over Carbineers under fire, and break when Riveters close (the plate band)',
    format: 'w1.industrial',
    placements: [...file(0, 0, 'iron_mantlet', 2, 880, 26), ...file(0, 0, 'carbineer', 2, 800), ...file(0, 1, 'carbineer', 2, 780), ...file(140, 1, 'riveter', 3, 900)],
    ticks: 700,
  },
  'r.mantlet.foe': {
    title: 'Real (drop 2): the same Shield Wall on the enemy side, in the enemy colour (the second plate against the foe team)',
    format: 'w1.industrial',
    placements: [...file(0, 1, 'iron_mantlet', 2, 880, 26), ...file(0, 1, 'carbineer', 2, 800), ...file(0, 0, 'carbineer', 2, 780)],
    ticks: 400,
  },
  'r.driller': {
    title: 'Real (drop 2): a Steam Driller runs a Focus on a Riveter, then a Steam Tractor comes in (the bit on the drill, the reset at the pip)',
    format: 'w1.industrial',
    placements: [[0, 0, 'steam_driller', 880], [0, 1, 'riveter', 900], [120, 1, 'steam_tractor', 960]],
    ticks: 600,
  },
  'r.marshal': {
    title: 'Real (drop 2): the Grand Marshal\'s War Cry over Fusiliers (the ring and its team rim, also in Lite)',
    format: 'w1.gunpowder',
    placements: [[0, 0, 'grand_marshal', 820], ...file(0, 0, 'fusilier', 3, 880), ...file(0, 1, 'fusilier', 3, 880)],
    ticks: 500,
  },
  'r.warcry': {
    title: 'Real: the Elk Chieftain\'s War Cry over Bonkers',
    format: 'w1.stone',
    placements: [[0, 0, 'elk_chieftain', 820], ...file(0, 0, 'bonker', 3, 880), ...file(0, 1, 'bonker', 4, 880)],
    ticks: 500,
  },
  'r.raid': {
    title: 'Real: a Torch Runner runs past slingers and an atlatl to the base (Raider, Plunder; SIM M2)',
    format: 'w1.stone',
    // no melee foe on its way (a melee troop stops a raider): it passes the three shooters and plunders the base
    placements: [[0, 0, 'torch_runner', 700], ...file(0, 1, 'pebbler', 2, 900), [0, 1, 'atlatl_thrower', 860]],
    ticks: 600,
  },
  'r.brigand': {
    title: 'Real: a Brigand runs past Longbowmen to the base and plunders it (Raider, Plunder; SIM M2)',
    format: 'w1.medieval',
    placements: [[0, 0, 'brigand', 700], ...file(0, 1, 'longbowman', 2, 900)],
    ticks: 600,
  },
  'r.legion': {
    title: 'Real: a Legion advances under slings and javelins, closes its shell and opens at contact (SIM M3)',
    format: 'w1.bronze',
    placements: [[0, 0, 'legion', 560], ...file(0, 1, 'javelineer', 2, 820), [0, 1, 'rhodian_slingers', 780], ...file(120, 1, 'hoplite', 2, 900)],
    ticks: 700,
  },
  'r.stone': {
    title: 'Real: a crowded Stone lane with every drop-1 family at once',
    format: 'w1.stone',
    placements: [
      ...file(0, 0, 'hide_shield', 2, 900, 26),
      [0, 0, 'spear_hunter', 850],
      ...file(0, 0, 'bonker', 2, 830),
      ...file(0, 0, 'pebbler', 3, 770),
      [0, 0, 'boulder_hurler', 700],
      [0, 0, 'elk_chieftain', 790],
      ...file(30, 0, 'tuskback', 2, 450, 40),
      [0, 1, 'woolly_rhino', 900],
      ...file(0, 1, 'bonker', 3, 870),
      [0, 1, 'hide_shield', 880],
      ...file(0, 1, 'pebbler', 3, 780),
      [0, 1, 'atlatl_thrower', 720],
      [0, 1, 'hunting_wolves', 840],
    ],
    ticks: 700,
  },
  'r.bronze': {
    title: 'Real: a crowded Bronze lane (Phalanx, Shield Wall, chariots, aim, Hardened)',
    format: 'w1.bronze',
    placements: [
      [0, 0, 'shield_bearer', 900],
      [0, 0, 'phalangite', 876],
      [0, 0, 'hoplite', 852],
      [0, 0, 'phalangite', 828],
      ...file(0, 0, 'belly_bowman', 2, 740, 30),
      [0, 0, 'aulos_piper', 780],
      ...file(30, 0, 'war_chariot', 2, 420, 50),
      [0, 1, 'war_elephant', 900],
      ...file(0, 1, 'shield_bearer', 2, 880, 26),
      ...file(0, 1, 'hoplite', 2, 840),
      ...file(0, 1, 'javelineer', 2, 760),
    ],
    ticks: 700,
  },
};

/** A side that owns every card of the drop at level 3, with a plain one-age plan (no command uses it). */
function sideConfig(c: CompiledContent, label: string, isBot: boolean, age: AgeId): SideConfig {
  const levels: Record<CardId, number> = {};
  for (const id of [...Object.keys(c.units), ...Object.keys(c.turrets)]) levels[id] = 3;
  const units = Object.values(c.units).filter((u) => u.age === age && !u.hidden).slice(0, 7).map((u) => u.id);
  const loadout: Loadout = { units, turrets: [null, null], powers: { home: null, field: null }, fort: null };
  return { label, isBot, loadouts: { [age]: loadout }, levels, skins: {} };
}

/** The real sim of one scene: its placements spawn at their ticks (a squad card spawns all its members). */
export class RealRun {
  readonly sim: Sim;
  private readonly scene: RealScene;
  private readonly content: CompiledContent;
  private next = 0;
  private readonly placements: Placement[];

  constructor(scene: RealScene, content: CompiledContent, seed = 7) {
    this.scene = scene;
    this.content = content;
    const age = (content.formats[scene.format]?.ages?.[0] ?? 'stone') as AgeId;
    const config: MatchConfig = { seed, format: scene.format, content, sides: [sideConfig(content, 'Sandbox', false, age), sideConfig(content, 'AI', true, age)] };
    this.sim = createSim(config);
    this.placements = [...scene.placements].sort((a, b) => a[0] - b[0]);
    this.spawnDue();
  }

  get done(): boolean {
    return this.sim.state.tick >= this.scene.ticks || this.sim.state.outcome !== null;
  }

  /** One tick: the sim steps, then the troops due by the new tick are placed (the view finds them in the state). */
  step(): readonly SimEvent[] {
    if (this.sim.state.outcome) return [];
    const out = this.sim.step([]);
    this.spawnDue();
    return out;
  }

  private spawnDue(): void {
    const tick = this.sim.state.tick;
    while (this.next < this.placements.length && (this.placements[this.next] as Placement)[0] <= tick) {
      const [, side, card, p] = this.placements[this.next] as Placement;
      const n = this.content.units[card]?.squad?.count ?? 1;
      for (let i = 0; i < n; i++) devSpawn(this.sim, side, card, { p, level: 3 });
      this.next++;
    }
  }
}

/** The drop-1 events worth a look, compacted for the capture scripts (`window.__sigfx.log()`). */
export function sigLogEntry(ev: SimEvent, content: CompiledContent, cardOf: (id: number) => CardId | undefined): Record<string, unknown> | null {
  switch (ev.e) {
    case 'charged':
    case 'formed':
    case 'unformed':
    case 'glanced':
    case 'raidPast':
    case 'plundered':
    case 'testudo':
    case 'knockback':
    case 'abilityUsed':
      return { ...ev };
    case 'attackStarted': {
      const card = cardOf(ev.id);
      const aim = card ? content.units[card]?.attacks[ev.attackIndex]?.aim === true : false;
      return ev.charge || ev.shove || aim ? { e: ev.e, tick: ev.tick, id: ev.id, card, targetId: ev.targetId, windupTicks: ev.windupTicks, charge: ev.charge, shove: ev.shove, aim } : null;
    }
    case 'hit': {
      const target = cardOf(ev.targetId);
      const tDef = target ? content.units[target] : undefined;
      const hard = tDef?.abilities.some((a) => a.kind === 'hardened') ?? false;
      const shatter = ev.sourceCard ? content.units[ev.sourceCard]?.attacks.some((a) => a.shatter === true) === true : false;
      return hard || shatter ? { e: ev.e, tick: ev.tick, targetId: ev.targetId, target, sourceId: ev.sourceId, sourceCard: ev.sourceCard, damage: ev.damage, hard, shatter } : null;
    }
    default:
      return null;
  }
}
