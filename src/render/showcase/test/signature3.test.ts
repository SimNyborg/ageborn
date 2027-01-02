/**
 * The Info preview's drop-3 beats (PLAN-3 6.8, A18.17.18), on the drop-3-shaped fixture until CONTENT-3's overlay
 * exists: Fuse, Dive (the bomb and the strafe), the hardlight wall and the EMP's switch, the Heal variants and the
 * primed glint. Each emits the battle's event shapes (`fuse`, `dive`, `hardlight`, `primed`), Reduce motion keeps the
 * pose, the caption's parts match the UI's, the stage plays each to its end, and no live, drop-1 or drop-2 card gets
 * any of it.
 */
import { Container } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { contentFor } from '@/content/drops';
import { FakeArtProvider } from '@/contracts/fakes/art';
import type { CompiledContent, ShowcaseRequest, UnitDef } from '@/contracts';
import { AIR_BEAT_FAMILIES as UI_AIR, BEAT_FAMILIES as UI_BEATS, PRIMED_ABILITIES as UI_PRIMED, signatureParts } from '@/ui/components/keyword';
import { DUMMY, HERO, moveScript, SHOOTER, showcasePlan, troopPlan, type Beat, type TroopPlan } from '../script';
import { AIR_BEAT_FAMILIES, BEAT_FAMILIES, PARTNER, PRIMED_ABILITIES, SIG_ALLY, SIG_FOE } from '../signature';
import { ShowcaseStage, type StageApp } from '../stage';
import { drop3ShowContent } from './drop3Show';

const D3 = drop3ShowContent();
const sig1 = contentFor({ signatures: 1 });
const sig2 = contentFor({ signatures: 2 });

function plan(id: string, c: CompiledContent = D3): TroopPlan {
  const p = showcasePlan(c, id);
  if (p?.kind !== 'troop') throw new Error(`${id} is no troop`);
  return p;
}

function beats(id: string, reduce = false, c: CompiledContent = D3): Beat[] {
  return moveScript(plan(id, c), 'signature', { reduce }).beats;
}

/** Every event body the beats emit with its beat's time, in order of the beats. */
function events(b: readonly Beat[]): ({ at: number; e: string } & Record<string, unknown>)[] {
  const out: ({ at: number; e: string } & Record<string, unknown>)[] = [];
  for (const x of b) {
    if (x.k === 'events') for (const e of x.evs) out.push({ ...e, at: x.at });
    if (x.k === 'hit' && x.then) for (const e of x.then) out.push({ ...e, at: x.at });
  }
  return out;
}

/** The drop-3 beat each fixture card gets (and the cards that get none). */
const DROP3_BEATS: Record<string, string | null> = {
  sticky_bomber: 'fuse',
  dive_bomber: 'dive',
  star_fighter: 'dive',
  barrier_trooper: 'cover',
  repair_drone: 'healVariant',
  bio_weaver: 'healVariant',
  emp_saboteur: 'primed',
  gravity_sage: 'primed',
  chrono_titan: 'primed',
  // no beat: Flying keeps none (the carpet is a count variant), a plain Heal and the Summon variants have none
  sky_fortress: null,
  gyrocopter: null,
  combat_medic: null,
  holo_projector: null,
  swarm_matron: null,
};

const DROP3_KINDS = ['fuse', 'dive', 'healVariant', 'primed'];
const DROP3_EVENTS = ['fuse', 'dive', 'hardlight', 'primed'];

describe('drop-3 beats: data', () => {
  it('name the same families, flyers and cycles as the UI', () => {
    expect([...UI_BEATS]).toEqual([...BEAT_FAMILIES]);
    expect([...UI_AIR]).toEqual([...AIR_BEAT_FAMILIES]);
    expect([...UI_PRIMED]).toEqual([...PRIMED_ABILITIES]);
  });

  it('give each drop-3 card its beat, and name the same parts as the UI on every card', () => {
    for (const [id, k] of Object.entries(DROP3_BEATS)) expect(plan(id).sig?.beat?.k ?? null, id).toBe(k);
    for (const def of Object.values(D3.units)) {
      if (def.fort || def.hidden) continue;
      const p = troopPlan(D3, def);
      expect(p.sig?.parts ?? [], def.id).toEqual(signatureParts(D3, def.id));
      expect(p.moves.includes('signature'), def.id).toBe(p.sig !== null);
    }
    // the variant's caption names the variant; the hardlight wall is still Cover's
    expect(plan('repair_drone').sig?.parts).toEqual([{ family: 'heal', variant: 'repair' }]);
    expect(plan('bio_weaver').sig?.parts).toEqual([{ family: 'heal', variant: 'mend' }]);
    // the real Barrier Trooper is also a Shield Wall (C3b), so its caption moves on to the formation
    expect(plan('barrier_trooper').sig?.parts).toEqual([{ family: 'cover' }, { formation: 'shieldWall' }]);
    expect(plan('dive_bomber').sig?.parts).toEqual([{ family: 'dive' }]);
  });

  it('give no live, drop-1 or drop-2 card a drop-3 beat or event', () => {
    for (const c of [content, sig1, sig2]) {
      for (const def of Object.values(c.units)) {
        if (def.fort || def.hidden) continue;
        const p = troopPlan(c, def as UnitDef);
        expect(DROP3_KINDS.includes(p.sig?.beat?.k ?? ''), def.id).toBe(false);
        if (p.sig?.beat?.k === 'cover') expect(p.sig.beat.hardlight, def.id).toBeNull();
        // flyers still get no beat before drop 3, and no part names a variant
        if (def.tags.includes('air')) expect(p.sig, def.id).toBeNull();
        for (const part of p.sig?.parts ?? []) expect('variant' in part, def.id).toBe(false);
        if (!p.sig) continue;
        for (const reduce of [false, true]) for (const e of events(moveScript(p, 'signature', { reduce }).beats)) expect(DROP3_EVENTS.includes(e.e), `${def.id} ${e.e}`).toBe(false);
      }
    }
  });

  it('draw the extra cards they need', () => {
    expect(plan('sticky_bomber').sig?.cards).toEqual(['tankette']);
    expect(plan('barrier_trooper').sig?.cards).toContain('emp_saboteur');
    expect(plan('repair_drone').sig?.cards.sort()).toEqual(['photon_knight', 'walker_mech']);
  });
});

describe('drop-3 beats: each kind', () => {
  it('Fuse: the charge sticks with the swing, blows after its delay; the stunned thrower\'s second charge fizzles', () => {
    const b = beats('sticky_bomber');
    const fuses = events(b).filter((e) => e.e === 'fuse');
    expect(fuses.map((e) => e['phase'])).toEqual(['stuck', 'blast', 'stuck', 'dud']);
    for (const e of fuses) expect([e['id'], e['by']]).toEqual([SIG_FOE, HERO]);
    const [s1, blast, s2, dud] = fuses;
    expect(s1!['blastTick']).toBe(2000);
    expect(blast!.at - s1!.at).toBe(2000);
    expect(dud!.at - s2!.at).toBe(2000);
    // the blast is a heavy hit on the tank; the dud is none, and the thrower is stunned between the stick and the dud
    expect(b.filter((x) => x.k === 'hit' && x.by === 'ability' && x.target === SIG_FOE).map((x) => x.at)).toEqual([blast!.at]);
    const stun = b.find((x) => x.k === 'status' && x.id === HERO && x.status === 'stun');
    expect(stun!.at).toBeGreaterThan(s2!.at);
    expect(stun!.at).toBeLessThan(dud!.at);
    expect(stun!.k === 'status' && stun!.at + stun!.ms).toBeGreaterThan(dud!.at);
    // the charge rides the tank: its x is where the tank stands
    const tank = b.find((x) => x.k === 'walk' && x.id === SIG_FOE);
    expect(s1!['x']).toBe((tank?.k === 'walk' ? tank.toX : NaN) * 1000);
  });

  it('Dive (bomb): the glint, the clump under the shadow, the plane over the point at the landing, the bomb on all three', () => {
    const p = plan('dive_bomber');
    const b = beats('dive_bomber');
    const evs = events(b);
    expect(evs.filter((e) => e.e === 'primed').map((e) => e['on'])).toEqual([true, false]);
    const tel = evs.find((e) => e.e === 'dive' && e['phase'] === 'telegraph')!;
    const strike = evs.find((e) => e.e === 'dive' && e['phase'] === 'strike')!;
    // the real bomb is 50 lu either side; the stage draws at most 34 (its framing)
    expect([tel['shape'], tel['x'], tel['impactTick'], tel['halfLu']]).toEqual(['bomb', p.layout.dummyX * 1000, 2000, 34]);
    expect(strike.at - tel.at).toBe(2000);
    // the glint goes dark as it locks on
    expect(evs.find((e) => e.e === 'primed' && e['on'] === false)!.at).toBe(tel.at);
    const dive = b.find((x) => x.k === 'walk' && x.id === HERO)!;
    expect(dive.k === 'walk' && dive.toX).toBe(p.layout.dummyX);
    expect(dive.at + Math.round((Math.abs((dive.k === 'walk' ? dive.toX : 0) - p.layout.heroX) / (dive.k === 'walk' ? dive.speed : 1)) * 1000)).toBeLessThanOrEqual(strike.at + 50);
    const hits = b.filter((x) => x.k === 'hit' && x.source === HERO && x.by === 'ability');
    expect(hits.map((x) => x.k === 'hit' && x.target).sort()).toEqual([DUMMY, SIG_FOE, SIG_FOE + 1].sort());
    for (const h of hits) expect(h.at).toBe(strike.at);
    // the clump stands inside the bomb's splash
    for (const x of b) if (x.k === 'walk' && (x.id === SIG_FOE || x.id === SIG_FOE + 1)) expect(Math.abs(x.toX - p.layout.dummyX)).toBeLessThanOrEqual(30);
    // and the plane goes home
    expect(b.filter((x) => x.k === 'walk' && x.id === HERO).at(-1)).toMatchObject({ toX: p.layout.heroX });
  });

  it('Dive (strafe): the dotted strip, and the strafe hits each in its path left to right', () => {
    const p = plan('star_fighter');
    const b = beats('star_fighter');
    const tel = events(b).find((e) => e.e === 'dive' && e['phase'] === 'telegraph')!;
    expect(tel['shape']).toBe('strafe');
    const half = tel['halfLu'] as number;
    const hits = b.filter((x): x is Extract<Beat, { k: 'hit' }> => x.k === 'hit' && x.source === HERO && x.by === 'ability');
    expect(hits.length).toBe(3);
    const xOf = (id: number): number => {
      const w = b.filter((x) => x.k === 'walk' && x.id === id).at(0);
      return id === DUMMY ? p.layout.dummyX : w?.k === 'walk' ? w.toX : NaN;
    };
    const xs = hits.map((h) => xOf(h.target));
    expect(xs).toEqual([...xs].sort((a, c) => a - c));
    for (const x of xs) expect(Math.abs(x - p.layout.dummyX)).toBeLessThanOrEqual(half);
    expect(hits[0]!.at).toBeLessThan(hits[2]!.at);
  });

  it('the hardlight wall: glances, the EMP ring switches it off, shots pass to the dummy behind, it comes back on', () => {
    const p = plan('barrier_trooper');
    expect(p.sig?.beat).toMatchObject({ k: 'cover', hardlight: { emp: 'emp_saboteur' } });
    const b = beats('barrier_trooper');
    const evs = events(b);
    const off = evs.find((e) => e.e === 'hardlight' && e['on'] === false)!;
    const on = evs.find((e) => e.e === 'hardlight' && e['on'] === true)!;
    expect(off['by']).toBe(SIG_FOE);
    expect(evs.find((e) => e.e === 'abilityUsed' && e['ability'] === 'emp')?.at).toBe(off.at);
    expect(on.at - off.at).toBe(off['untilTick']);
    const shots = b.filter((x): x is Extract<Beat, { k: 'hit' }> => x.k === 'hit' && x.source === SHOOTER);
    const before = shots.filter((x) => x.at < off.at);
    const between = shots.filter((x) => x.at > off.at && x.at < on.at);
    const after = shots.filter((x) => x.at > on.at);
    // a tight beat (its Shield Wall follows): one glance, with the arc, then the EMP scene, then the partner pops in
    expect(before.map((x) => [x.glance?.by, x.glance?.covered])).toEqual([[HERO, SIG_ALLY]]);
    const formed = evs.find((e) => e.e === 'formed')!;
    expect(formed.at).toBeGreaterThan(on.at);
    expect(b.filter((x) => x.k === 'walk' && x.id === PARTNER)).toEqual([]);
    expect(between.length).toBeGreaterThanOrEqual(1);
    for (const x of between) expect([x.target, x.glance]).toEqual([SIG_ALLY, undefined]);
    expect(after.map((x) => x.glance?.covered)).toEqual([SIG_ALLY]);
    // without the formation the wall keeps its three glances before the EMP
    const alone = { ...D3, units: { ...D3.units, barrier_trooper: { ...D3.units['barrier_trooper']!, formation: undefined } } } as CompiledContent;
    const lone = beats('barrier_trooper', false, alone);
    const loneOff = events(lone).find((e) => e.e === 'hardlight' && e['on'] === false)!;
    expect(lone.filter((x) => x.k === 'hit' && x.source === SHOOTER && x.at < loneOff.at)).toHaveLength(3);
    expect(events(lone).some((e) => e.e === 'formed')).toBe(false);
    // a Cover troop without the switch keeps drop 1's beat (no EMP scene)
    const plain = { ...D3, units: { ...D3.units, barrier_trooper: { ...D3.units['barrier_trooper']!, abilities: D3.units['barrier_trooper']!.abilities.map((a) => (a.kind === 'cover' ? { ...a, hardlight: undefined } : a)) } } } as CompiledContent;
    expect(plan('barrier_trooper', plain).sig?.beat).toMatchObject({ k: 'cover', hardlight: null });
    expect(events(beats('barrier_trooper', false, plain)).some((e) => e.e === 'hardlight')).toBe(false);
  });

  it('the Heal variants: the healer passes the ally its tags skip and mends the one they fit', () => {
    for (const [id, tag] of [
      ['repair_drone', 'mech'],
      ['bio_weaver', 'bio'],
    ] as const) {
      const p = plan(id);
      const beat = p.sig?.beat;
      if (beat?.k !== 'healVariant') throw new Error(id);
      expect(D3.units[beat.fits!]!.tags.includes(tag), id).toBe(true);
      expect(D3.units[beat.other!]!.tags.includes(tag), id).toBe(false);
      const b = beats(id);
      const spawn = (card: string) => b.find((x) => x.k === 'spawn' && x.card === card)!;
      const fitsId = spawn(beat.fits!).k === 'spawn' ? (spawn(beat.fits!) as Extract<Beat, { k: 'spawn' }>).id : -1;
      const otherId = (spawn(beat.other!) as Extract<Beat, { k: 'spawn' }>).id;
      const heals = b.filter((x) => x.k === 'heal');
      expect(heals.length, id).toBe(3);
      for (const h of heals) expect(h.k === 'heal' && h.id, id).toBe(fitsId);
      expect(heals.some((h) => h.k === 'heal' && h.id === otherId), id).toBe(false);
      // it moves past the skipped one to the one it mends
      const otherX = b.find((x) => x.k === 'walk' && x.id === otherId);
      const go = b.find((x) => x.k === 'walk' && x.id === HERO)!;
      expect(go.k === 'walk' && otherX?.k === 'walk' && go.toX > otherX.toX, id).toBe(true);
      expect(go.at, id).toBeLessThan(heals[0]!.at);
    }
  });

  it('primed: the glint, the bait walks in, the cycle is spent on it, the wave walks in safe', () => {
    for (const [id, ability] of [
      ['emp_saboteur', 'emp'],
      ['gravity_sage', 'timeStop'],
      ['chrono_titan', 'timeStop'],
    ] as const) {
      const b = beats(id);
      const glints = events(b).filter((e) => e.e === 'primed');
      expect(glints.map((e) => e['on']), id).toEqual([true, false]);
      const cast = b.find((x) => x.k === 'ability' && x.id === HERO)!;
      expect(cast.k === 'ability' && cast.ability, id).toBe(ability);
      expect(glints[1]!.at, id).toBe(cast.at);
      // the bait arrived before the cycle, the wave after it
      const bait = b.find((x) => x.k === 'walk' && x.id === SIG_FOE)!;
      expect(bait.at, id).toBeLessThan(cast.at);
      const wave = b.filter((x) => (x.k === 'spawn' || x.k === 'walk') && (x.id === DUMMY || x.id === SIG_FOE + 1));
      for (const w of wave) expect(w.at, id).toBeGreaterThan(cast.at);
      expect(b.find((x) => x.k === 'die' && x.id === SIG_FOE), id).toBeDefined();
    }
    // the Sky Hermit's pulse marks the bait (the window it opens)
    const mark = events(beats('gravity_sage')).find((e) => e.e === 'statusApplied');
    expect(mark).toMatchObject({ id: SIG_FOE, kind: 'mark', ms: 2400 });
  });

  it('Reduce motion: the pose and the chip only (no runs, shots, swings or hits from the hero)', () => {
    for (const id of Object.keys(DROP3_BEATS)) {
      const p = plan(id);
      if (!p.sig) continue;
      const b = beats(id, true);
      for (const x of b) {
        expect(x.k === 'walk' || x.k === 'dash' || x.k === 'shot' || x.k === 'attack', `${id} ${x.k}`).toBe(false);
        if (x.k === 'spawn') expect(x.pop, id).toBe(false);
      }
      const evs = events(b).map((e) => e.e);
      if (id === 'sticky_bomber') {
        expect(evs).toEqual(['fuse', 'fuse']);
        // the still keeps the tank (REVIEW-D3V N1): it stands where it would roll to, the charges are on it, and the
        // dud stays on screen a while before anything moves on
        const tank = b.find((x) => x.k === 'spawn' && x.id === SIG_FOE);
        expect(tank, id).toBeDefined();
        const fz = events(b) as unknown as { e: string; id: number; phase: string }[];
        expect(fz.map((e) => e.id)).toEqual([SIG_FOE, SIG_FOE]);
        const dudAt = b.find((x) => x.k === 'events' && x.evs.some((e) => (e as { phase?: string }).phase === 'dud'))!.at;
        const gone = b.find((x) => x.k === 'vanish' && x.id === SIG_FOE)!.at;
        expect(gone - dudAt, id).toBeGreaterThanOrEqual(1000);
      }
      if (id === 'dive_bomber') expect(evs).toEqual(['primed', 'dive', 'primed', 'dive']);
      if (id === 'barrier_trooper') expect(evs).toEqual(['hardlight', 'hardlight', 'formed', 'unformed']);
      if (id === 'emp_saboteur') expect(evs).toEqual(['primed', 'primed']);
    }
  });

  it('keep each drop-3 beat in a short stage window, its actors in its framing', () => {
    for (const id of Object.keys(DROP3_BEATS)) {
      const p = plan(id);
      if (!p.sig) continue;
      const m = moveScript(p, 'signature', {});
      expect(m.ms, id).toBeLessThan(8500);
      expect(m.ms, id).toBeGreaterThan(2500);
      for (const x of m.beats) {
        if (x.k !== 'walk' && x.k !== 'spawn') continue;
        const to = x.k === 'walk' ? x.toX : x.x;
        // nothing walks past the beat's span (spawns from beyond the right edge walk in)
        if (x.k === 'walk') expect(to, `${id} ${x.id}`).toBeLessThanOrEqual(p.sig.extent.maxX + 1);
        if (x.k === 'walk') expect(to, `${id} ${x.id}`).toBeGreaterThanOrEqual(Math.min(p.sig.extent.minX, p.layout.heroX) - 1);
      }
    }
  });
});

describe('drop-3 beats: the stage', () => {
  function fakeApp(): StageApp {
    return { stage: new Container(), render: () => {}, resize: () => {}, destroy: () => {} };
  }
  const host = { getBoundingClientRect: () => ({ width: 300, height: 264 }), clientWidth: 300, clientHeight: 264 } as unknown as HTMLElement;
  const req = (card: string, o: Partial<ShowcaseRequest> = {}): ShowcaseRequest => ({ card, skin: null, level: 5, silhouette: false, teamPreset: 'default', reduceMotion: false, lite: false, content: D3, frame: { groundY: 0.72, coverRight: 0.35, coverTop: 0.4 }, ...o });

  async function live(card: string, o: Partial<ShowcaseRequest> = {}): Promise<ShowcaseStage> {
    const s = new ShowcaseStage(host, req(card, o), { art: new FakeArtProvider(), createApp: async () => fakeApp(), frames: { request: () => 1, cancel: () => {} }, loadTimeoutMs: 60 });
    expect(await s.ready).toBe(true);
    return s;
  }

  it('plays each drop-3 beat to its end (and in Reduce motion), and leaves nothing behind', async () => {
    for (const reduceMotion of [false, true]) {
      for (const card of Object.keys(DROP3_BEATS)) {
        if (!plan(card).sig) continue;
        const s = await live(card, { reduceMotion });
        s.play('signature');
        expect(s.state().move, card).toBe('signature');
        for (let t = 0; t < 9000 && s.state().move === 'signature'; t += 16) s.step(16);
        expect(s.state().move, `${card} ${reduceMotion}`).toBe('idle');
        s.play(s.state().moves.find((m) => m.startsWith('attack')) ?? 'hit');
        for (let t = 0; t < 600; t += 16) s.step(16);
        const actors = (s as unknown as { debug(): { actors: number[] } }).debug().actors;
        for (const id of [SIG_FOE, SIG_FOE + 1, PARTNER, SIG_ALLY, SIG_ALLY + 1]) expect(actors.includes(id), `${card} ${id} ${reduceMotion}`).toBe(false);
        expect(actors.includes(DUMMY), `${card} ${reduceMotion}`).toBe(true);
        s.destroy();
      }
    }
  });

  it('turns a scripted event\'s due ms into the stage\'s ticks', async () => {
    const s = await live('sticky_bomber');
    const st = s as unknown as { mapper: { map(evs: unknown[], l: unknown): unknown[] } };
    const seen: { e: string; tick: number; blastTick?: number }[] = [];
    const map = st.mapper.map.bind(st.mapper);
    st.mapper.map = (evs, l) => {
      for (const e of evs as { e: string; tick: number; blastTick?: number }[]) if (e.e === 'fuse') seen.push(e);
      return map(evs, l);
    };
    s.play('signature');
    for (let t = 0; t < 9000 && s.state().move === 'signature'; t += 16) s.step(16);
    expect(seen.map((e) => e.e)).toEqual(['fuse', 'fuse', 'fuse', 'fuse']);
    // the charge's blast tick is 2 s (40 ticks) after it stuck, and the blast comes on that tick
    expect(seen[0]!.blastTick! - seen[0]!.tick).toBe(40);
    expect(Math.abs(seen[1]!.tick - seen[0]!.blastTick!)).toBeLessThanOrEqual(1);
    s.destroy();
  });
});
