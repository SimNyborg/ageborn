/**
 * Drop 3's release switch, end to end (DESIGN A18.17.18; PLAN-3 6.6, track VIEW-3): VIEW-3's drop-3 tells must leave
 * live play and drop 2 exactly as they were. A live match and a drop-2 match run on the real sim through the battle
 * view (fake art and audio, fixed frames); the sim's state hashes and a digest of everything the view asked of the art
 * and the audio (each effect made with its options, each unit made, each sound, the drawn poses) are pinned to the
 * values recorded on a clean origin/main-ipy06f, without VIEW-3's changes. Any drift in what a player would see or
 * hear on live or drop-2 content fails this test.
 *
 * Re-record only for an intended change to live or drop-2 presentation (another track's), never for drop 3:
 *   npx vitest run src/render/test/signatures3.hash.test.ts (the failure shows the new values)
 * The pins are raw numbers, so a merge of main that moves how a live match looks breaks them too (REVIEW-D3V round 2
 * N1). The second block needs no pins: on the same matches no drop-3 effect is ever made and no drop-3 state ever
 * fills. If the pins fail while it passes, run the pinned case on a clean main: equal values there mean main moved
 * them, and they are re-recorded on the merged base (as on ab0539ad).
 */
import type { AgeId, CardId, Command, CompiledContent, Loadout, MatchConfig, SideConfig, TimedCommand } from '@/contracts';
import { content } from '@/content';
import { contentFor } from '@/content/drops';
import { FakeArtProvider } from '@/contracts/fakes/art';
import { FakeAudio } from '@/contracts/fakes/audio';
import { createSim } from '@/sim';
import { SIGNATURE_FX_IDS_3 } from '@/visuals/effects/signatureRecipes';
import { Container } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { BattleView } from '../battleView';
import type { LabelFactory } from '../feel/numbers';
import { ageOrder, canEvolve } from '../hudModel';
import { FixedStepClock } from '../loop';
import type { SignatureState } from '../signatureFeel';

const DROP3_FX = new Set<string>(SIGNATURE_FX_IDS_3);

/**
 * Recorded on a clean checkout of origin/main-ipy06f without VIEW-3's changes. First on 6159b8bb (the branch point);
 * re-recorded on ab0539ad, whose motion changes (item 57 step-and-stop, the closed testudo) moved the drawn poses
 * only: the sim and effects digests are unchanged. drop2's view digest re-recorded by ART-3 push 2 for an approved
 * drop-2 change (REV-MOTION d3-art nit 1, the orchestrator's answer 5): a formation's lock clack waits 80 ms for the
 * slam of its lock-in pose (`formedSlamMs`); with `formedSlamMs` 0 the old pin passes unchanged. live re-recorded by
 * the A2.7 reach retarget (SIM_VERSION 10.1.0, 2026-12-27), a sim change that moves the live match itself; with
 * `battle.reachRetarget` 0 the old live pin still passes (`liveReachOff`), so the view side is unchanged.
 * All three view digests re-recorded when the 1,200 lu desktop view went live (item 38, the owner's answer, 2027-01-02):
 * this runs at 1280 x 720. Sim and effects digests are unchanged, and with that switch off the old pins still pass.
 */
const RECORDED: Record<string, { ticks: number; sim: number; view: number; effects: number }> = {
  live: { ticks: 8020, sim: 2918203633, view: 47383704, effects: 475216908 },
  liveReachOff: { ticks: 6236, sim: 238959517, view: 1125409498, effects: 523907941 },
  drop2: { ticks: 5877, sim: 2044053330, view: 501677205, effects: 1684735177 },
};

/** The whole match (a Short War ends well inside this). */
const TICKS = 40_000;

function fnv(h: number, s: string): number {
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

function plan(c: CompiledContent, age: AgeId): Loadout {
  const units = Object.values(c.units).filter((u) => u.age === age && !u.hidden);
  const pick = (g: string): CardId | null => units.find((u) => u.group === g)?.id ?? null;
  const turrets = Object.values(c.turrets).filter((t) => t.age === age);
  const starter = (slot: 'home' | 'field'): CardId | null => Object.values(c.powers).find((p) => p.age === age && p.slot === slot && p.source === 'starter')?.id ?? null;
  return {
    units: [pick('infantry'), pick('ranged'), pick('heavy'), pick('epic'), pick('legendary')],
    turrets: [turrets[0]?.id ?? null, turrets[1]?.id ?? null],
    powers: { home: starter('home'), field: starter('field') },
  };
}

function side(c: CompiledContent, label: string, isBot: boolean): SideConfig {
  const levels: Record<CardId, number> = {};
  for (const id of [...Object.keys(c.units), ...Object.keys(c.turrets)]) levels[id] = 5;
  const loadouts: Partial<Record<AgeId, Loadout>> = {};
  for (const a of Object.values(c.ages)) loadouts[a.id] = plan(c, a.id);
  return { label, isBot, loadouts, levels, skins: {} };
}

function orders(sim: ReturnType<typeof createSim>, s: 0 | 1, turn: number): Command[] {
  const st = sim.state;
  const me = st.sides[s];
  const cfg = sim.config;
  const lo = cfg.sides[s].loadouts[ageOrder(cfg)[me.ageIndex] ?? 'stone'];
  if (canEvolve(st, cfg, s)) return [{ t: 'evolve', side: s }];
  const out: Command[] = [];
  if (me.powerPpm[0] >= 1_000_000 && me.gold >= 150_000) out.push({ t: 'power', side: s, slot: 'home' });
  if (me.powerPpm[1] >= 1_000_000 && me.gold >= 300_000) out.push({ t: 'power', side: s, slot: 'field' });
  const free = me.turrets.findIndex((t, i) => t === null && i < me.mountsOwned);
  const turret = lo?.turrets[0] ? cfg.content.turrets[lo.turrets[0]] : undefined;
  if (free >= 0 && turret && me.gold >= turret.cost * 1000 && turn % 3 === 0) return [...out, { t: 'buildTurret', side: s, mount: free as 0, slot: 0 }];
  if (me.queue.length < 3 && lo) {
    const slot = (turn + s) % 5;
    if (lo.units[slot]) out.push({ t: 'train', side: s, slot: slot as 0 | 1 | 2 | 3 | 4 });
  }
  return out;
}

const labels: LabelFactory = () => {
  const root = new Container();
  return { root, setText: (t) => (root.label = t), setStyle: () => {} };
};

type FakeUnit = ReturnType<FakeArtProvider['createUnit']>;

class SpyArt extends FakeArtProvider {
  readonly unitViews: FakeUnit[] = [];
  override createUnit(o: Parameters<FakeArtProvider['createUnit']>[0]): FakeUnit {
    const v = super.createUnit(o);
    this.unitViews.push(v);
    return v;
  }
}

/** What drop 3 left behind over a match: the drop-3 effects made and the most drop-3 state seen at once. */
interface Drop3Trace {
  effects: string[];
  state: number;
}

/** A Short War between two scripted players on this content for `TICKS` ticks: the sim hash and the view digests. */
function digest(c: CompiledContent, seed: number, trace?: Drop3Trace): { ticks: number; sim: number; view: number; effects: number } {
  const cfg: MatchConfig = { seed, format: 'short', content: c, sides: [side(c, 'Player', false), side(c, 'AI Test', true)] };
  const sim = createSim(cfg);
  const art = new SpyArt();
  const audio = new FakeAudio();
  const view = new BattleView({ sim, art, audio, labelFactory: labels, settings: { graphics: 'high' } });
  view.resize(1280, 720);
  const clock = new FixedStepClock();
  const seq: [number, number] = [0, 0];
  let turn = 0;
  let poses = 2166136261;
  for (let frame = 0; frame < 60_000 && !sim.state.outcome && sim.state.tick < TICKS; frame++) {
    clock.add(50, 1, view.simFrozen);
    while (!view.simFrozen && !sim.state.outcome && sim.state.tick < TICKS && clock.consume()) {
      const cmds: TimedCommand[] = [];
      if (sim.state.tick % 10 === 0) {
        turn++;
        for (const s of [0, 1] as const) for (const cmd of orders(sim, s, turn)) cmds.push({ ...cmd, tick: sim.state.tick + 1, seq: ++seq[s] });
      }
      view.onEvents(sim.step(cmds));
    }
    view.render(clock.alpha, 50);
    if (trace) {
      const sig = (view as unknown as { mapper: { sig: SignatureState } }).mapper.sig;
      trace.state = Math.max(trace.state, sig.fuses.size + sig.hands.size + sig.dives.size + sig.coverOff.size + sig.primed.size);
    }
    if (frame % 10 === 0) {
      for (const v of art.unitViews) {
        if (v.destroyed || !v.lastPose) continue;
        const p = v.lastPose;
        poses = fnv(poses, `${Math.round(p.x * 100)},${Math.round(p.y * 100)},${Math.round(v.root.rotation * 1000)},${v.root.visible ? 1 : 0};`);
      }
    }
  }
  let effects = 2166136261;
  let all = 2166136261;
  for (const call of art.calls) {
    if (trace && call.method === 'createEffect' && DROP3_FX.has(String(call.args[0]))) trace.effects.push(String(call.args[0]));
    const s = `${call.method}:${JSON.stringify(call.args)}|`;
    all = fnv(all, s);
    if (call.method === 'createEffect') effects = fnv(effects, s);
  }
  for (const a of audio.calls) all = fnv(all, `${JSON.stringify(a)}|`);
  view.destroy();
  return { ticks: sim.state.tick, sim: sim.hash(), view: fnv(all, String(poses)), effects };
}

describe('drop 3 behind the switch: live and drop-2 matches look and sound exactly as before VIEW-3', () => {
  const cases: [string, () => CompiledContent, number][] = [
    ['live', () => content, 11],
    ['liveReachOff', () => ({ ...content, battle: { ...content.battle, reachRetarget: 0 } }) as CompiledContent, 11],
    ['drop2', () => contentFor({ signatures: 2 }) as CompiledContent, 7],
  ];
  for (const [name, c, seed] of cases) {
    it(`${name}: the sim hash and the view digest match origin/main-ipy06f`, () => {
      const got = digest(c(), seed);
      expect(got).toEqual(RECORDED[name]);
    }, 120_000);
  }
});

describe('drop 3 behind the switch, without pins: live and drop-2 matches never reach a drop-3 tell', () => {
  const cases: [string, () => CompiledContent, number][] = [
    ['live', () => content, 11],
    ['drop2', () => contentFor({ signatures: 2 }) as CompiledContent, 7],
  ];
  for (const [name, c, seed] of cases) {
    it(`${name}: no drop-3 effect is made and no drop-3 state fills, over the whole match`, () => {
      const trace: Drop3Trace = { effects: [], state: 0 };
      digest(c(), seed, trace);
      expect(trace.effects).toEqual([]);
      expect(trace.state).toBe(0);
    }, 120_000);
  }
});
