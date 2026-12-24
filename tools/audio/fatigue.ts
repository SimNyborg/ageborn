/**
 * The battle sounds' fatigue check (AUDIO-2 and AUDIO-3: docs/signatures/reports/d2-audio.md, the AUDIO-3 section of
 * docs/art-round/reports/audio.md).
 *
 * It plays busy battles headless and feeds their events to the battle view's event mapper the way the view does. Then
 * it replays the sounds the mapper asks for through the director's gap gate (`render/feel/director.ts`) and the audio
 * service's voice policy (`audio/voices.ts`). So it counts what a player would hear of each sound:
 * - starts per minute;
 * - the most starts in any 5 s and in any 1 s;
 * - the shortest time between two starts;
 * - the share of the battle in which the sound plays (its duty).
 *
 * The sets of battles (`--set`), each on its own content:
 * - `live`, the live game: AI against AI in one-age windows from Medieval to Cosmic, plus siege crowds at a gate.
 * - `drop1`, signatures drop 1: Bronze and Medieval AI battles with the aimed shooters, plus an aim crowd.
 * - `drop2`, signatures drop 2: Gunpowder and Industrial AI battles with decks full of drop-2 cards, plus crowds for the
 *   showpieces, the Square, Spotting and the Tunnel.
 *
 * The AI battles:
 * - Both seats are the Balanced General at tier VII, cards at level 7.
 * - The decks are the A2.14 baseline filled to seven troops, unless the set names them.
 *
 * The crowds use the dev page's `RealRun`: troops placed by the sim's debug spawn, a minute each.
 *
 * Not counted:
 * - The view's own sounds outside the mapper: the damage layers (at most one per material per 200 ms), the line
 *   clash (one per 8 s), the ambience and the music.
 * - Fading off screen: every sound counts as heard, though the view fades a sound off screen. The numbers are an
 *   upper bound.
 *
 * Dev tool; it changes nothing.
 *
 *   npx tsx tools/audio/fatigue.ts [--set live|drop1|drop2] [--seeds 3] [--only <battle>] [--ids a,b] [--json <file>]
 */
import { writeFileSync } from 'node:fs';
import { SFX_FILES } from '../../src/audio/assets.gen';
import { RECORDED_SFX_FILES } from '../../src/audio/recorded.gen';
import { DEFAULT_GAP_MS, DEFAULT_MAX_VOICES, DEFAULT_PITCH_VAR_BP, signatureDropOf, SOUND_IDS, sounds, type SoundDef } from '../../src/audio/sounds';
import { DEFAULT_MAX_TOTAL_VOICES, STACK_MAX, UI_PRIORITY_BONUS, VoicePolicy } from '../../src/audio/voices';
import type { AgeId, CardId, CompiledContent, FormatId, MatchConfig, Side, Sim, SimEvent, SoundId, UnitState } from '../../src/contracts';
import { content as liveContent } from '../../src/content';
import { contentFor } from '../../src/content/drops';
import { mulberry32, ticksToMs } from '../../src/core';
import { RealRun, type Placement, type RealScene } from '../../src/dev/sigfx/real';
import { EventMapper, type UnitInfo } from '../../src/render/eventMapper';
import { defaultFeelConfig } from '../../src/render/feelConfig';
import type { Gap } from '../../src/render/types';
import { createSim } from '../../src/sim';
import { HeadlessMatch } from '../lib/driver';
import { loadBots, type BotFactory } from '../lib/modules';
import { baselineLoadout, sideConfig, TROOP_SLOTS, type Plan } from '../lib/plans';

/** A sound the view asks for: when (battle ms, its delay included), which, its gap and its priority. */
interface Ask {
  ms: number;
  id: SoundId;
  gap: Gap | undefined;
  priority: number;
}

/** One battle: the sounds asked for and how long it ran (ms). */
interface Battle {
  name: string;
  asks: Ask[];
  ms: number;
}

/** Feeds a sim's events to the event mapper as the battle view does (`battleView.ts` `lookup`, `liveUnitInfos`). */
class ViewFeed {
  readonly asks: Ask[] = [];
  private readonly known = new Map<number, UnitInfo>();
  private readonly mapper: EventMapper;

  constructor(
    private readonly sim: Sim,
    content: CompiledContent,
  ) {
    this.mapper = new EventMapper({ content, feel: defaultFeelConfig, mySide: 0, rng: mulberry32(1) });
  }

  /** Before a step: every unit as the view drew it last frame (its shields before this tick's events). */
  before(): void {
    for (const u of this.sim.state.units) this.known.set(u.id, info(u));
  }

  /** After a step: its events mapped, the sounds asked for kept. A fallen unit keeps its entry, as in the view. */
  after(evs: readonly SimEvent[]): void {
    for (const u of this.sim.state.units) if (!this.known.has(u.id)) this.known.set(u.id, info(u));
    if (evs.length === 0) return;
    const tick = this.sim.state.tick;
    this.mapper.tick = tick;
    const live = (): Iterable<readonly [number, UnitInfo]> => this.sim.state.units.map((u) => [u.id, this.known.get(u.id) ?? info(u)] as const);
    for (const a of this.mapper.map(evs, (id) => this.known.get(id), live)) {
      if (a.a === 'sound') this.asks.push({ ms: ticksToMs(tick) + (a.delayMs ?? 0), id: a.id, gap: a.gap, priority: a.priority ?? 0 });
    }
  }
}

function info(u: UnitState): UnitInfo {
  const shieldBp = u.maxHp > 0 ? Math.floor(((u.shield + u.innateShield) * 10000) / u.maxHp) : 0;
  return { side: u.side, card: u.card, x: u.x / 1000, maxHp: u.maxHp, ...(shieldBp > 0 ? { shieldBp } : {}) };
}

// ---------------------------------------------------------------------------------------------------------------
// The battles

const GENERAL = 'echo';
const TIER = 7;
const LEVEL = 7;

interface AiBattle {
  format: FormatId;
  age: AgeId;
  /** Yours (side 0) and theirs (side 1); absent: the baseline deck of seven for both. */
  decks?: readonly [readonly CardId[], readonly CardId[]];
  /** Cards put into the baseline decks, in place of their last troops. */
  with?: readonly CardId[];
}

interface BattleSet {
  /** The signature drop whose content the set plays (0: the live game). */
  drop: number;
  /** Sounds always listed, whatever their drop. */
  watch: readonly SoundId[];
  ai: Readonly<Record<string, AiBattle>>;
  crowds: Readonly<Record<string, RealScene>>;
}

/** Several of one card, `gap` lu apart, from `p` back toward its own base (as `real.ts`). */
function file(tick: number, side: Side, card: CardId, n: number, p: number, gap = 22): Placement[] {
  return Array.from({ length: n }, (_, i) => [tick, side, card, p - i * gap] as const);
}

/** A crowd of a minute. */
const crowd = (title: string, format: FormatId, placements: readonly Placement[]): RealScene => ({ title, format, ticks: 1200, placements });

const LIVE_AGES: readonly AgeId[] = ['medieval', 'gunpowder', 'industrial', 'modern', 'future', 'cosmic'];

const SETS: Readonly<Record<string, BattleSet>> = {
  live: {
    drop: 0,
    watch: ['base_hit', 'fuse_hiss'],
    ai: Object.fromEntries(LIVE_AGES.map((age) => [age, { format: `w1.${age}`, age }])),
    // the enemy gate (side 1's base) under a crowd with nothing to stop it: the base hit at its densest
    crowds: {
      siege_medieval: crowd('six Footmen, a Battering Ram and two Crossbowmen at their gate (Medieval)', 'w1.medieval', [
        ...file(0, 0, 'footman', 6, 1760),
        [0, 0, 'battering_ram', 1700],
        ...file(0, 0, 'crossbowman', 2, 1640, 30),
      ]),
      siege_industrial: crowd('four Sappers and three Riveters at their gate (Industrial)', 'w1.industrial', [...file(0, 0, 'sapper', 4, 1760, 26), ...file(0, 0, 'riveter', 3, 1700)]),
      siege_cosmic: crowd('six Star Legionnaires and two Ion Rangers at their gate (Cosmic)', 'w1.cosmic', [
        ...file(0, 0, 'star_legionnaire', 6, 1760),
        ...file(0, 0, 'ion_ranger', 2, 1640, 30),
      ]),
    },
  },
  drop1: {
    drop: 1,
    watch: ['aim_draw'],
    ai: {
      bronze: { format: 'w1.bronze', age: 'bronze', with: ['belly_bowman'] },
      medieval: { format: 'w1.medieval', age: 'medieval', with: ['crossbowman'] },
    },
    crowds: {
      aim: crowd('three Crossbowmen behind Footmen against waves of Footmen (Medieval)', 'w1.medieval', [
        ...file(0, 0, 'footman', 2, 880),
        ...file(0, 0, 'crossbowman', 3, 760, 30),
        ...file(0, 1, 'footman', 4, 880),
        ...file(300, 1, 'footman', 4, 900),
        ...file(600, 1, 'footman', 4, 900),
        ...file(900, 1, 'footman', 4, 900),
      ]),
    },
  },
  drop2: {
    drop: 2,
    watch: [],
    ai: {
      gunpowder: {
        format: 'w1.gunpowder',
        age: 'gunpowder',
        decks: [
          ['fusilier', 'cuirassier', 'voltigeurs', 'wall_gunner', 'dragoon', 'grand_marshal', 'grenadier'],
          ['fusilier', 'cuirassier', 'voltigeurs', 'highlander', 'powder_monkey', 'dragoon', 'grand_marshal'],
        ],
      },
      industrial: {
        format: 'w1.industrial',
        age: 'industrial',
        decks: [
          ['carbineer', 'steam_golem', 'steam_driller', 'iron_mantlet', 'sapper', 'flare_spotter', 'trench_mortar'],
          ['carbineer', 'steam_golem', 'riveter', 'armoured_car', 'sapper', 'dispatch_rider', 'iron_mantlet'],
        ],
      },
    },
    crowds: {
      burn: crowd('the Lindworm breathes on waves of Footmen, Crossbowmen and Pikemen (Medieval)', 'w1.medieval', [
        [0, 0, 'lindworm', 760],
        [0, 0, 'footman', 880],
        ...file(0, 1, 'footman', 4, 880),
        ...file(0, 1, 'crossbowman', 3, 760),
        ...file(300, 1, 'footman', 4, 900),
        ...file(600, 1, 'pikeman', 3, 900),
        ...file(900, 1, 'footman', 4, 900),
      ]),
      overrun: crowd('the Mammoth Matriarch tramples waves of small troops (Stone)', 'w1.stone', [
        [0, 0, 'mammoth_matriarch', 700],
        ...file(0, 1, 'bonker', 4, 900),
        ...file(0, 1, 'pebbler', 3, 800),
        ...file(300, 1, 'bonker', 4, 900),
        ...file(600, 1, 'hunting_wolves', 2, 900),
        ...file(900, 1, 'bonker', 4, 900),
      ]),
      rampage: crowd('the Hydra rampages through waves of Hoplites and Javelineers (Bronze)', 'w1.bronze', [
        [0, 0, 'hydra', 760],
        ...file(0, 1, 'hoplite', 3, 880),
        ...file(0, 1, 'javelineer', 3, 760),
        ...file(300, 1, 'hoplite', 3, 900),
        ...file(600, 1, 'hoplite', 3, 900),
        ...file(900, 1, 'hoplite', 3, 900),
      ]),
      square: crowd('Cuirassiers charge a Fusilier line in waves; it squares up, Wall Gunners aim from behind (Gunpowder)', 'w1.gunpowder', [
        ...file(0, 0, 'fusilier', 4, 860),
        ...file(0, 0, 'wall_gunner', 2, 760, 30),
        ...file(0, 1, 'fusilier', 3, 900),
        ...file(0, 1, 'cuirassier', 2, 420, 44),
        ...file(300, 1, 'cuirassier', 2, 420, 44),
        ...file(600, 1, 'cuirassier', 2, 420, 44),
        ...file(900, 1, 'cuirassier', 2, 420, 44),
      ]),
      spotting: crowd('a Flare Spotter marks for Trench Mortars behind Carbineers, against Carbineers, a Mantlet and a Driller (Industrial)', 'w1.industrial', [
        [0, 0, 'flare_spotter', 820],
        ...file(0, 0, 'trench_mortar', 2, 300, 30),
        ...file(0, 0, 'carbineer', 3, 880),
        ...file(0, 1, 'carbineer', 3, 880),
        [0, 1, 'iron_mantlet', 900],
        [0, 1, 'steam_driller', 870],
        ...file(400, 1, 'carbineer', 3, 900),
        ...file(800, 1, 'carbineer', 3, 900),
      ]),
      tunnel: crowd('Sappers tunnel both ways, one every 5 s, past Carbineers (Industrial)', 'w1.industrial', [
        ...file(0, 0, 'carbineer', 3, 640),
        ...file(0, 1, 'carbineer', 3, 640),
        [0, 0, 'sapper', 300],
        [100, 1, 'sapper', 300],
        [200, 0, 'sapper', 300],
        [300, 1, 'sapper', 300],
        [400, 0, 'sapper', 300],
        [500, 1, 'sapper', 300],
      ]),
    },
  },
};

/** A seat's War Plan for a one-age window: the set's deck, or the baseline of seven with the set's cards put in. */
function planFor(content: CompiledContent, spec: AiBattle, side: Side): Plan {
  const base = baselineLoadout(content, spec.age, TROOP_SLOTS);
  const units: (CardId | null)[] = spec.decks ? [...spec.decks[side]] : [...base.units];
  let slot = units.length - 1;
  for (const id of spec.with ?? []) {
    if (units.includes(id)) continue;
    units[slot] = id;
    slot--;
  }
  for (const id of units) if (id !== null && content.units[id]?.age !== spec.age) throw new Error(`${id} is no ${spec.age} card`);
  const p: Plan = {};
  p[spec.age] = { ...base, units };
  return p;
}

function aiBattle(content: CompiledContent, bots: BotFactory, key: string, spec: AiBattle, seed: number): Battle {
  const config: MatchConfig = {
    seed,
    format: spec.format,
    content,
    sides: [sideConfig(content, planFor(content, spec, 0), { level: LEVEL, label: 'You', isBot: true }), sideConfig(content, planFor(content, spec, 1), { level: LEVEL, label: 'Them', isBot: true })],
  };
  const sim = createSim(config);
  const seat = (side: Side) => ({ side, controller: bots.create(content, { generalId: GENERAL, tier: TIER, side, seed, format: spec.format }) });
  const match = new HeadlessMatch(sim, [seat(0), seat(1)]);
  // as the tools' match cap: the window's Final Bell and two minutes (`tools/lib/jobs.ts` `matchTickCap`)
  const endBy = content.formats[spec.format]?.endByMs;
  const cap = endBy !== undefined ? Math.trunc((endBy + 120_000) / 50) : 24_000;
  const feed = new ViewFeed(sim, content);
  while (!match.ended && sim.state.tick < cap) {
    feed.before();
    feed.after(match.step());
  }
  const won = sim.state.outcome ? `, ${sim.state.outcome.winner === 0 ? 'you' : sim.state.outcome.winner === 1 ? 'they' : 'nobody'} won` : '';
  return { name: `${key}, seed ${seed}${won}`, asks: feed.asks, ms: ticksToMs(sim.state.tick) };
}

function crowdBattle(content: CompiledContent, key: string, scene: RealScene): Battle {
  const run = new RealRun(scene, content);
  const feed = new ViewFeed(run.sim, content);
  while (!run.done) {
    feed.before();
    feed.after(run.step());
  }
  return { name: `${key}, scripted`, asks: feed.asks, ms: ticksToMs(run.sim.state.tick) };
}

// ---------------------------------------------------------------------------------------------------------------
// What a player hears

interface CueStat {
  asked: number;
  /** Held back by the director's gap gate (a rule's `soundGapMs`, `tuning.soundGapMs`, the War Cry's per-side gap). */
  gated: number;
  /** Refused by the voice policy (its retrigger gap, the per-sound and total caps, a burst). */
  dropped: number;
  /** Start times (ms). */
  starts: number[];
  /** How long (ms) at least one of its voices sounds. */
  soundingMs: number;
}

/** The audio service's stack rule (`service.ts` `stackLimit`). */
function stackLimit(def: SoundDef): number {
  if (def.bus !== 'sfx') return 1;
  if ((def.pitchVarBp ?? DEFAULT_PITCH_VAR_BP) === 0) return 1;
  return Math.min(STACK_MAX, def.maxVoices ?? DEFAULT_MAX_VOICES);
}

/** A sound's mean variant length (s): from its file, else a guess for a ZzFX design. */
function lengthOf(id: SoundId): number {
  const e = RECORDED_SFX_FILES[id] ?? SFX_FILES[id];
  if (!e || e.variants.length === 0) return 0.4;
  return e.variants.reduce((a, [, d]) => a + d, 0) / e.variants.length;
}

/** Replays a battle's sounds through the director's gap gate and the voice policy. */
function replay(b: Battle): Map<SoundId, CueStat> {
  const stats = new Map<SoundId, CueStat>();
  const stat = (id: SoundId): CueStat => {
    let s = stats.get(id);
    if (!s) stats.set(id, (s = { asked: 0, gated: 0, dropped: 0, starts: [], soundingMs: 0 }));
    return s;
  };
  const lastAt = new Map<string, number>();
  const ends = new Map<SoundId, number>();
  const voices = new VoicePolicy<number>(DEFAULT_MAX_TOTAL_VOICES);
  let handle = 0;
  // a delayed sound is gated when it plays (the director's queue)
  const asks = [...b.asks].sort((x, y) => x.ms - y.ms);
  for (const a of asks) {
    const s = stat(a.id);
    s.asked++;
    if (a.gap) {
      const last = lastAt.get(a.gap.key);
      if (last !== undefined && a.ms - last < a.gap.gapMs) {
        s.gated++;
        continue;
      }
      lastAt.set(a.gap.key, a.ms);
    }
    const def = Object.hasOwn(sounds, a.id) ? sounds[a.id] : undefined;
    if (!def) {
      s.dropped++;
      continue;
    }
    const now = a.ms / 1000;
    const priority = a.priority + (def.bus === 'ui' ? UI_PRIORITY_BONUS : 0);
    const burst = def.bus === 'sfx';
    const v = voices.admit(a.id, priority, now, { maxVoices: def.maxVoices ?? DEFAULT_MAX_VOICES, gapMs: def.gapMs ?? DEFAULT_GAP_MS, stack: stackLimit(def), burst });
    if (!v.ok) {
      s.dropped++;
      continue;
    }
    for (const x of v.steal) voices.ended(x.handle);
    const len = lengthOf(a.id);
    voices.started({ id: a.id, priority, start: now, end: now + len, handle: handle++ }, v.stack, burst, now);
    s.starts.push(a.ms);
    const end = a.ms + len * 1000;
    const prev = ends.get(a.id) ?? Number.NEGATIVE_INFINITY;
    s.soundingMs += Math.max(0, end - Math.max(a.ms, prev));
    ends.set(a.id, Math.max(prev, end));
  }
  return stats;
}

/** The most starts inside any window of `ms`. */
function busiest(starts: readonly number[], ms: number): number {
  let best = 0;
  let i = 0;
  for (let j = 0; j < starts.length; j++) {
    while ((starts[j] as number) - (starts[i] as number) >= ms) i++;
    best = Math.max(best, j - i + 1);
  }
  return best;
}

function shortestGap(starts: readonly number[]): number | null {
  let best: number | null = null;
  for (let i = 1; i < starts.length; i++) {
    const d = (starts[i] as number) - (starts[i - 1] as number);
    if (best === null || d < best) best = d;
  }
  return best;
}

interface Row {
  id: SoundId;
  /** The signature drop whose cue it is, 0 for the game's other sounds. */
  drop: number;
  starts: number;
  perMin: number;
  most5s: number;
  most1s: number;
  shortestMs: number | null;
  /** Share of the battles' time it sounds (%). */
  duty: number;
  asked: number;
  gated: number;
  dropped: number;
}

interface Group {
  name: string;
  battles: string[];
  minutes: number;
  /** All sounds the mapper asked for that started, per minute; the signature cues' share of them (%). */
  allPerMin: number;
  signatureShare: number;
  rows: Row[];
}

const dropOfSound = (id: SoundId): number => (Object.hasOwn(sounds, id) ? signatureDropOf(sounds[id]?.group ?? '') : 0);

function summarize(name: string, battles: readonly Battle[]): Group {
  const totalMs = battles.reduce((a, b) => a + b.ms, 0);
  const minutes = totalMs / 60_000;
  const acc = new Map<SoundId, { st: CueStat; most5s: number; most1s: number; shortest: number | null }>();
  for (const b of battles) {
    for (const [id, s] of replay(b)) {
      const a = acc.get(id) ?? { st: { asked: 0, gated: 0, dropped: 0, starts: [], soundingMs: 0 }, most5s: 0, most1s: 0, shortest: null };
      a.st.asked += s.asked;
      a.st.gated += s.gated;
      a.st.dropped += s.dropped;
      a.st.soundingMs += s.soundingMs;
      a.st.starts.push(...s.starts);
      a.most5s = Math.max(a.most5s, busiest(s.starts, 5000));
      a.most1s = Math.max(a.most1s, busiest(s.starts, 1000));
      const g = shortestGap(s.starts);
      if (g !== null && (a.shortest === null || g < a.shortest)) a.shortest = g;
      acc.set(id, a);
    }
  }
  const rows: Row[] = [...acc.entries()].map(([id, a]) => ({
    id,
    drop: dropOfSound(id),
    starts: a.st.starts.length,
    perMin: a.st.starts.length / minutes,
    most5s: a.most5s,
    most1s: a.most1s,
    shortestMs: a.shortest,
    duty: (100 * a.st.soundingMs) / totalMs,
    asked: a.st.asked,
    gated: a.st.gated,
    dropped: a.st.dropped,
  }));
  rows.sort((x, y) => y.starts - x.starts);
  const all = rows.reduce((a, r) => a + r.starts, 0);
  const sig = rows.filter((r) => r.drop > 0).reduce((a, r) => a + r.starts, 0);
  return { name, battles: battles.map((b) => `${b.name} (${Math.round(b.ms / 1000)} s)`), minutes, allPerMin: all / minutes, signatureShare: all > 0 ? (100 * sig) / all : 0, rows };
}

const pad = (s: string, n: number): string => (s.length >= n ? s : s + ' '.repeat(n - s.length));
const lpad = (s: string, n: number): string => (s.length >= n ? s : ' '.repeat(n - s.length) + s);

function print(g: Group, set: BattleSet, watch: readonly SoundId[]): void {
  console.log(`\n## ${g.name}`);
  console.log(`   ${g.battles.join('; ')}`);
  console.log(`   ${g.minutes.toFixed(1)} min; every mapped sound: ${g.allPerMin.toFixed(0)} starts/min, the signature cues ${g.signatureShare.toFixed(0)}% of them`);
  console.log(`   ${pad('sound', 24)}${pad('drop', 6)}${lpad('starts', 7)}${lpad('/min', 7)}${lpad('5 s', 5)}${lpad('1 s', 5)}${lpad('gap ms', 8)}${lpad('duty%', 7)}${lpad('asked', 7)}${lpad('gated', 7)}${lpad('drop', 6)}`);
  const listed = g.rows.filter((r) => r.drop > 0 || watch.includes(r.id));
  const others = g.rows.filter((r) => !listed.includes(r)).slice(0, 8);
  for (const r of [...listed, ...others]) {
    // a heads-up, not a verdict: sounding over a fifth of the battle, or more than 6 starts in some 5 s
    const flag = r.duty > 20 || r.most5s > 6 ? ' !' : '';
    const shortest = r.shortestMs === null ? '-' : String(Math.round(r.shortestMs));
    console.log(
      `   ${pad(r.id, 24)}${pad(r.drop > 0 ? String(r.drop) : '', 6)}${lpad(String(r.starts), 7)}${lpad(r.perMin.toFixed(1), 7)}${lpad(String(r.most5s), 5)}${lpad(String(r.most1s), 5)}${lpad(shortest, 8)}${lpad(r.duty.toFixed(1), 7)}${lpad(String(r.asked), 7)}${lpad(String(r.gated), 7)}${lpad(String(r.dropped), 6)}${flag}`,
    );
  }
  for (const id of watch) if (!g.rows.some((r) => r.id === id)) console.log(`   ${pad(id, 24)}(not asked for here)`);
  if (set.drop > 0) {
    const cues = SOUND_IDS.filter((id) => dropOfSound(id) === set.drop);
    const silent = cues.filter((id) => !g.rows.some((r) => r.id === id && r.starts > 0));
    console.log(cues.length === 0 ? `   no drop-${set.drop} cue is registered yet (its stand-ins play)` : `   drop-${set.drop} cues not heard here: ${silent.join(', ') || 'none'}`);
  }
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const opt = (name: string): string | undefined => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const setName = opt('--set') ?? 'live';
  const set = SETS[setName];
  if (!set) throw new Error(`no set ${setName} (${Object.keys(SETS).join(', ')})`);
  const seeds = Number(opt('--seeds') ?? '3');
  const only = opt('--only');
  const json = opt('--json');
  const watch = [...set.watch, ...(opt('--ids')?.split(',').filter((s) => s !== '') ?? [])];
  const content = set.drop === 0 ? liveContent : contentFor({ signatures: set.drop });
  const groups: Group[] = [];
  const aiKeys = Object.keys(set.ai).filter((k) => !only || only === k);
  if (aiKeys.length > 0) {
    const bots = await loadBots();
    console.log(`set ${setName} (drop ${set.drop}); bots: ${bots.source}${bots.reason ? ` (${bots.reason})` : ''}`);
    for (const key of aiKeys) {
      const spec = set.ai[key] as AiBattle;
      const battles: Battle[] = [];
      for (let seed = 1; seed <= seeds; seed++) {
        const t0 = performance.now();
        const b = aiBattle(content, bots, key, spec, seed);
        battles.push(b);
        console.log(`  ${b.name}: ${Math.round(b.ms / 1000)} s of battle in ${Math.round((performance.now() - t0) / 1000)} s`);
      }
      groups.push(summarize(`${key}: AI against AI (Balanced General, tier VII, level 7), ${seeds} seeds`, battles));
    }
  }
  for (const key of Object.keys(set.crowds).filter((k) => !only || only === k)) {
    const scene = set.crowds[key] as RealScene;
    groups.push(summarize(`${key}: ${scene.title}`, [crowdBattle(content, key, scene)]));
  }
  for (const g of groups) print(g, set, watch);
  if (json) writeFileSync(json, `${JSON.stringify({ set: setName, drop: set.drop, seeds, groups }, null, 1)}\n`);
}

void main();
