/**
 * The Info preview's signature beat (DESIGN A18.17.9, queue items 51 and 52): no live card gets one (the release switch,
 * A18.17.13); on drop-1 content each family's beat emits the battle's signature events (a charge, glances, a stagger's
 * knockback, a raid, a War Cry with its boons, the testudo's phases, a formation), Reduce motion keeps only the pose and
 * the chip, the caption's parts match the UI's, and the stage plays the move on the fake art provider.
 */
import { Container } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { contentFor } from '@/content/drops';
import { FakeArtProvider } from '@/contracts/fakes/art';
import type { ShowcaseRequest, UnitDef } from '@/contracts';
import { signatureParts } from '@/ui/components/keyword';
import { ALLY, DUMMY, HELPER, HERO, moveScript, SHOOTER, showcasePlan, troopPlan, type Beat, type TroopPlan } from '../script';
import { BEAT_FAMILIES, PARTNER, SIG_ALLY, SIG_FOE } from '../signature';
import { ShowcaseStage, type StageApp } from '../stage';

/** The game before the signature drops (drop 0): the live game until drop 1 ships, then measurable by name. */
const content = contentFor({ signatures: 0 });

const sig1 = contentFor({ signatures: 1 });
const sig2 = contentFor({ signatures: 2 });

function plan(id: string, c = sig1): TroopPlan {
  const p = showcasePlan(c, id);
  if (p?.kind !== 'troop') throw new Error(`${id} is no troop`);
  return p;
}

/** The signature move's beats (Reduce motion with `reduce`). */
function beats(id: string, reduce = false, c = sig1): Beat[] {
  return moveScript(plan(id, c), 'signature', { reduce }).beats;
}

/** The drop-2 cards whose family has a beat of its own, one per family (and both line troops). */
const DROP2_BEATS: Record<string, string> = {
  lindworm: 'burn',
  steam_driller: 'focus',
  voltigeurs: 'backstep',
  sapper: 'tunnel',
  mammoth_matriarch: 'overrun',
  hydra: 'rampage',
  flare_spotter: 'spotting',
  fusilier: 'firingLine',
  carbineer: 'firingLine',
};

/**
 * How much a beat widens the stage, as the stage frames it (bounds(): the hero's back and the dummy's, with the
 * beat's span), with the sheet's measured reach taken as the body's.
 */
function widening(p: TroopPlan): number {
  const back = Math.min(0, ...p.layout.members.map((m) => m.dx));
  const base = { minX: p.layout.heroX + back - p.sizeLu * 0.7 - 4, maxX: p.layout.dummyX + 22 + 8 };
  const e = p.sig!.extent;
  const minX = Math.min(base.minX, e.minX);
  const maxX = Math.max(base.maxX, e.maxX + 22);
  return (maxX - minX) / (base.maxX - base.minX);
}

/** Every event body the beats emit, in order (the `events` beats and the glances of hits). */
function events(b: readonly Beat[]): { e: string; [k: string]: unknown }[] {
  const out: { e: string; [k: string]: unknown }[] = [];
  for (const x of b) {
    if (x.k === 'events') out.push(...x.evs);
    if (x.k === 'hit' && x.glance) out.push({ e: 'glanced', by: x.glance.by, kind: x.glance.kind, id: x.target });
    if (x.k === 'hit' && x.then) out.push(...x.then);
  }
  return out;
}

describe('the signature beat: data', () => {
  it('uses the stage actors of script.ts', () => {
    expect(PARTNER).toBe(HELPER);
    expect(SIG_ALLY).toBe(ALLY);
    expect(SIG_FOE).toBe(DUMMY + 1);
    expect([HERO, DUMMY, SHOOTER]).toEqual([1, 11, 15]);
  });

  it('never plays on live content', () => {
    for (const def of Object.values(content.units)) {
      if (def.fort) continue;
      const p = troopPlan(content, def as UnitDef);
      expect(p.sig, def.id).toBeNull();
      expect(p.moves.includes('signature'), def.id).toBe(false);
    }
  });

  it('gives every drop-1 troop with a beat family its beat, and names the same parts as the UI', () => {
    let n = 0;
    for (const def of Object.values(sig1.units)) {
      if (def.fort || def.hidden) continue;
      const p = troopPlan(sig1, def);
      const fam = def.signature?.family;
      if (fam && BEAT_FAMILIES.includes(fam) && !def.tags.includes('air')) {
        expect(p.sig?.beat?.k, def.id).toBe(fam);
        n += 1;
      }
      expect(p.sig?.parts ?? [], def.id).toEqual(signatureParts(sig1, def.id));
      if (p.sig) expect(p.moves.indexOf('signature'), def.id).toBe(p.moves.indexOf('idle') + 1);
    }
    expect(n).toBeGreaterThan(20);
  });
});

describe('the signature beat: each family', () => {
  it('Momentum: the charge, the charge swing, a knockback, and a Wedge with a second charger', () => {
    const b = beats('tuskback');
    const ev = events(b);
    expect(ev.find((e) => e.e === 'charged' && e['on'] === true)).toBeDefined();
    expect(b.find((x) => x.k === 'attack' && x.charge === true)).toBeDefined();
    expect(ev.find((e) => e.e === 'knockback' && e['id'] === DUMMY)).toBeDefined();
    expect(ev.find((e) => e.e === 'formed' && e['kind'] === 'wedge')).toBeDefined();
    expect(b.find((x) => x.k === 'part' && x.index === 2)).toBeDefined();
    expect(plan('tuskback').sig?.parts).toEqual([{ family: 'momentum' }, { formation: 'wedge' }]);
    // the running start is in the beat's framing (right of the card, F1): the charger and its Wedge mate step in there
    const p = plan('tuskback');
    for (const x of b.filter((y) => y.k === 'spawn' && y.side === 0)) if (x.k === 'spawn') expect(x.x, String(x.id)).toBeGreaterThanOrEqual(p.sig!.extent.minX);
  });

  it('Cover: shots glance off the shield, a dummy behind it, then the Shield Wall', () => {
    const b = beats('hide_shield');
    const glances = b.filter((x) => x.k === 'hit' && x.glance?.kind === 'cover');
    expect(glances.length).toBe(3);
    expect(glances.some((x) => x.k === 'hit' && x.glance?.covered === SIG_ALLY)).toBe(true);
    expect(b.find((x) => x.k === 'spawn' && x.id === SIG_ALLY && x.side === 0)).toBeDefined();
    expect(events(b).find((e) => e.e === 'formed' && e['kind'] === 'shieldWall')).toBeDefined();
  });

  it('Stagger: the last swing of its count staggers the dummy inside its windup, spoils its swing and pushes nobody', () => {
    for (const id of ['bonker', 'hoplite']) {
      expect(plan(id).sig?.beat, id).toMatchObject({ k: 'shove', every: 3, knockback: 0 });
      const b = beats(id);
      const swings = b.filter((x) => x.k === 'attack' && x.id === HERO);
      expect(swings.length, id).toBe(3);
      expect(swings.map((x) => x.k === 'attack' && x.shove === true), id).toEqual([false, false, true]);
      const blow = b.filter((x) => x.k === 'hit' && x.source === HERO && x.target === DUMMY).at(-1)!;
      // the dummy winds up after the second blow's flinch, and the stagger lands before its own blow would
      const wind = b.find((x) => x.k === 'attack' && x.id === DUMMY);
      expect(wind, id).toBeDefined();
      if (wind?.k !== 'attack') continue;
      expect(wind.at, id).toBeLessThan(blow.at);
      expect(wind.at + wind.windupMs, id).toBeGreaterThan(blow.at);
      expect(b.some((x) => x.k === 'hit' && x.source === DUMMY), id).toBe(false);
      // the battle's stagger: the blow's hit and a zero-length knockback that says it spoiled a swing, in one batch
      // (F1-VIEW's mapper reads the pair as one `unitStagger`)
      const kb = events(b).filter((e) => e.e === 'knockback');
      expect(kb.length, id).toBe(1);
      expect(blow.k === 'hit' && blow.then, id).toEqual(kb);
      expect(kb[0]!['id'], id).toBe(DUMMY);
      expect(kb[0]!['toX'], id).toBe(kb[0]!['fromX']);
      expect(kb[0]!['spoiled'], id).toBe(true);
      expect(b.some((x) => x.k === 'walk' && x.id === DUMMY), id).toBe(false);
      expect(plan(id).sig?.extent.maxX, id).toBe(plan(id).layout.dummyX);
    }
  });

  it('Raider: it runs past a shooter and the dummy stops it', () => {
    const b = beats('torch_runner');
    expect(events(b).find((e) => e.e === 'raidPast' && e['pastId'] === SIG_FOE)).toBeDefined();
    expect(b.find((x) => x.k === 'spawn' && x.id === SIG_FOE && x.side === 1)).toBeDefined();
    expect(b.find((x) => x.k === 'attack' && x.id === HERO && x.target === DUMMY)).toBeDefined();
  });

  it('War Cry: the cry with its boons on the crier and two allies', () => {
    const ev = events(beats('elk_chieftain'));
    expect(ev.find((e) => e.e === 'abilityUsed' && e['ability'] === 'periodicShieldAura')).toBeDefined();
    const boosted = new Set(ev.filter((e) => e.e === 'statusApplied').map((e) => e['id']));
    expect([...boosted].sort()).toEqual([HERO, SIG_ALLY, SIG_ALLY + 1].sort());
  });

  it('Hardened, Shatter and Aimed Shot: small hits, a shield troop to shatter, the aim', () => {
    expect(beats('woolly_rhino').filter((x) => x.k === 'hit' && x.target === HERO).length).toBe(3);
    const s = beats('boulder_hurler');
    expect(s.find((x) => x.k === 'spawn' && x.id === SIG_FOE && x.card === 'hide_shield')).toBeDefined();
    expect(s.find((x) => x.k === 'hit' && x.target === SIG_FOE && x.source === HERO)).toBeDefined();
    expect(beats('belly_bowman').find((x) => x.k === 'attack' && x.id === HERO)).toBeDefined();
  });

  it('the testudo: it closes under shots that glance off, and opens when the dummy comes close', () => {
    const b = beats('legion');
    const ev = events(b);
    const phases = ev.filter((e) => e.e === 'testudo').map((e) => e['phase']);
    expect(phases.slice(0, 4)).toEqual(['closing', 'closing', 'closing', 'closing']);
    expect(phases).toContain('closed');
    expect(phases).toContain('opening');
    expect(phases.at(-1)).toBe('open');
    expect(b.filter((x) => x.k === 'hit' && x.glance?.kind === 'testudo').length).toBe(4);
    // the shots land on the closed shell
    const closed = b.find((x) => x.k === 'events' && x.evs.some((e) => e.e === 'testudo' && e['phase'] === 'closed'))!.at;
    for (const x of b) if (x.k === 'hit' && x.glance?.kind === 'testudo') expect(x.at).toBeGreaterThan(closed);
  });

  it('a formation role alone: the Phalanx with a shield in front of the spear', () => {
    const p = plan('spear_hunter');
    expect(p.sig?.beat).toBeNull();
    expect(p.sig?.formation).toMatchObject({ kind: 'phalanx', place: 'front' });
    const f = events(beats('spear_hunter')).find((e) => e.e === 'formed');
    expect(f?.['ids']).toEqual([PARTNER, HERO]);
  });

  it('Reduce motion keeps the pose and the chip only: no runs, shots or knockbacks', () => {
    for (const id of ['tuskback', 'hide_shield', 'bonker', 'torch_runner', 'elk_chieftain', 'belly_bowman', 'legion', 'spear_hunter']) {
      const b = beats(id, true);
      expect(b.filter((x) => x.k === 'walk' || x.k === 'dash' || x.k === 'shot' || x.k === 'attack').length, id).toBe(0);
      expect(events(b).filter((e) => e.e === 'knockback' || e.e === 'raidPast').length, id).toBe(0);
      expect(b.filter((x) => x.k === 'spawn' && x.pop).length, id).toBe(0);
    }
  });
});

describe('the signature beat: drop 2 (PLAN-2 6.5)', () => {
  it('gives every drop-2 troop with a beat family its beat, and names the same parts as the UI', () => {
    let n = 0;
    for (const def of Object.values(sig2.units)) {
      if (def.fort || def.hidden) continue;
      const p = troopPlan(sig2, def);
      const fam = def.signature?.family;
      if (fam && BEAT_FAMILIES.includes(fam) && !def.tags.includes('air')) {
        expect(p.sig?.beat?.k, def.id).toBe(fam);
        n += 1;
      }
      expect(p.sig?.parts ?? [], def.id).toEqual(signatureParts(sig2, def.id));
    }
    expect(n).toBeGreaterThan(40);
    for (const [id, fam] of Object.entries(DROP2_BEATS)) expect(plan(id, sig2).sig?.beat?.k, id).toBe(fam);
    // drop 1 never sees a drop-2 beat (the showpieces are drop 2's)
    for (const def of Object.values(sig1.units)) {
      const k = def.fort || def.hidden ? undefined : troopPlan(sig1, def).sig?.beat?.k;
      expect(['burn', 'focus', 'backstep', 'tunnel', 'overrun', 'rampage', 'spotting', 'firingLine'].includes(k ?? ''), def.id).toBe(false);
    }
  });

  it('keeps each drop-2 beat in a stage at most a third wider than the card at rest, as drop 1 (F1)', () => {
    let worst1 = 0;
    for (const def of Object.values(sig1.units)) {
      if (def.fort || def.hidden || def.tags.includes('air')) continue;
      const p = troopPlan(sig1, def);
      if (p.sig && p.sig.beat?.k !== 'momentum') worst1 = Math.max(worst1, widening(p));
    }
    for (const def of Object.values(sig2.units)) {
      if (def.fort || def.hidden || def.tags.includes('air')) continue;
      const p = troopPlan(sig2, def);
      if (!p.sig || p.sig.beat?.k === 'momentum') continue;
      expect(widening(p), def.id).toBeLessThanOrEqual(worst1);
      // a beat that starts its hero further left (a tunnel, an overrun) or brings a gun on starts them in its framing
      // (a partner walking in from the left steps in past the card, the stage's rule)
      const starts = p.sig.beat?.k === 'tunnel' || p.sig.beat?.k === 'overrun' || p.sig.beat?.k === 'spotting';
      for (const x of moveScript(p, 'signature', {}).beats) if (starts && x.k === 'spawn' && x.side === 0 && (x.id === HERO || x.id === SIG_ALLY)) expect(x.x, `${def.id} ${x.id}`).toBeGreaterThanOrEqual(p.sig.extent.minX);
      // and every beat stays inside the stage's own test window (drop 1's longest is 7.2 s)
      expect(moveScript(p, 'signature', {}).ms, def.id).toBeLessThan(8500);
    }
  });

  it('Burn: the flames catch with the blow and flare on the half-second ticks of the sim', () => {
    const b = beats('lindworm', false, sig2);
    const blow = b.find((x) => x.k === 'hit' && x.source === HERO && x.target === DUMMY && !x.burn);
    expect(blow?.k === 'hit' && blow.then?.[0]).toMatchObject({ e: 'statusApplied', id: DUMMY, kind: 'burn', ms: 3000 });
    const ticks = b.filter((x) => x.k === 'hit' && x.burn === true);
    expect(ticks.length).toBe(6);
    expect(ticks.map((x) => x.at - blow!.at)).toEqual([500, 1000, 1500, 2000, 2500, 3000]);
  });

  it('Focus: hits in a row on the dummy, each with its step, the last one heavy', () => {
    const b = beats('steam_driller', false, sig2);
    const swings = b.filter((x) => x.k === 'attack' && x.id === HERO);
    expect(swings.map((x) => x.k === 'attack' && x.focus)).toEqual([1, 2, 3]);
    const hits = b.filter((x) => x.k === 'hit' && x.source === HERO);
    expect(hits.map((x) => x.k === 'hit' && x.heavy)).toEqual([false, false, true]);
    expect(plan('steam_driller', sig2).sig?.parts).toEqual([{ family: 'focus' }, { formation: 'phalanx' }]);
  });

  it('Backstep: the dummy steps in, each skirmisher hops back and shoots again', () => {
    const p = plan('voltigeurs', sig2);
    const b = beats('voltigeurs', false, sig2);
    const hops = events(b).filter((e) => e.e === 'backstep');
    expect(hops.map((e) => e['id'])).toEqual([HERO, HERO + 1, HERO + 2]);
    for (const h of hops) expect((h['fromX'] as number) - (h['toX'] as number)).toBe(42_000);
    const dashes = b.filter((x) => x.k === 'dash');
    expect(dashes.length).toBe(3);
    const landed = Math.max(...dashes.map((x) => x.at + (x.k === 'dash' ? x.ms : 0)));
    expect(b.filter((x) => x.k === 'attack' && x.at >= landed).length).toBe(3);
    // the dummy came within the trigger (30 lu, edge to edge) and goes back
    const walks = b.flatMap((x) => (x.k === 'walk' && x.id === DUMMY ? [x] : []));
    expect(walks[0]!.toX - p.layout.heroX).toBeLessThan(p.sizeLu / 2 + 30 + 24);
    expect(walks.at(-1)!.toX).toBe(p.layout.dummyX);
  });

  it('Tunnel: it digs in left of its spot, runs under the lane, warns for the whole telegraph and breaks out', () => {
    const p = plan('sapper', sig2);
    const b = beats('sapper', false, sig2);
    const phases = b.filter((x) => x.k === 'events' && x.evs.some((e) => e.e === 'tunnel'));
    expect(phases.map((x) => (x.k === 'events' ? x.evs[0]!['phase'] : ''))).toEqual(['digging', 'under', 'surfacing', 'up']);
    const at = Object.fromEntries(phases.map((x) => [x.k === 'events' ? (x.evs[0]!['phase'] as string) : '', x.at]));
    expect(at['up']! - at['surfacing']!).toBe(1500);
    const run = b.find((x) => x.k === 'walk' && x.id === HERO);
    expect(run?.at).toBeGreaterThan(at['under']!);
    expect(run?.k === 'walk' && run.toX).toBe(p.layout.heroX);
    expect(b.find((x) => x.k === 'attack' && x.id === HERO)?.at).toBeGreaterThan(at['up']!);
  });

  it('Overrun: the giant walks through two small foes, tramples each, and stomps the dummy', () => {
    const b = beats('mammoth_matriarch', false, sig2);
    expect(b.filter((x) => x.k === 'spawn' && x.side === 1).map((x) => x.k === 'spawn' && x.card)).toEqual(['bonker', 'bonker']);
    const tramples = events(b).filter((e) => e.e === 'trampled');
    expect(tramples.map((e) => e['id'])).toEqual([SIG_FOE, SIG_FOE + 1]);
    for (const id of [SIG_FOE, SIG_FOE + 1]) expect(b.find((x) => x.k === 'hit' && x.target === id && x.source === HERO)).toBeDefined();
    expect(b.find((x) => x.k === 'hit' && x.target === DUMMY && x.heavy)).toBeDefined();
    expect(plan('mammoth_matriarch', sig2).sig?.cards).toContain('bonker');
  });

  it('Rampage: two kills, a stack each, then the raging bite', () => {
    const b = beats('hydra', false, sig2);
    const deaths = b.filter((x) => x.k === 'die');
    expect(deaths.map((x) => x.k === 'die' && x.id)).toEqual([SIG_FOE, SIG_FOE + 1]);
    expect(events(b).filter((e) => e.e === 'rampage').map((e) => e['stacks'])).toEqual([1, 2]);
    const last = b.filter((x) => x.k === 'hit' && x.source === HERO).at(-1)!;
    expect(last.k === 'hit' && [last.target, last.heavy]).toEqual([DUMMY, true]);
  });

  it('Spotting: the flare marks the dummy and the long gun fires a spotted shell on the mark', () => {
    const p = plan('flare_spotter', sig2);
    expect(p.sig?.beat).toMatchObject({ k: 'spotting', gun: { card: 'trench_mortar' } });
    const b = beats('flare_spotter', false, sig2);
    const flare = b.find((x) => x.k === 'hit' && x.source === HERO);
    expect(flare?.k === 'hit' && flare.then?.[0]).toMatchObject({ e: 'statusApplied', id: DUMMY, kind: 'mark' });
    const shell = b.find((x) => x.k === 'shot' && x.from === SIG_ALLY);
    expect(shell?.k === 'shot' && [shell.spotted, shell.arc]).toEqual([true, true]);
    expect(shell!.at).toBeGreaterThan(flare!.at);
    expect(b.find((x) => x.k === 'spawn' && x.id === SIG_ALLY && x.card === 'trench_mortar')).toBeDefined();
  });

  it('the Firing Line turns into the Square when the charger of the age comes in: braced, no charge blow, no knockback', () => {
    for (const [id, charger] of [['fusilier', 'cuirassier'], ['carbineer', 'steam_golem']] as const) {
      const p = plan(id, sig2);
      expect(p.sig?.parts, id).toEqual([{ family: 'firingLine' }, { formation: 'square' }]);
      expect(p.sig?.formation?.charger?.card, id).toBe(charger);
      const b = beats(id, false, sig2);
      const ev = events(b);
      const line = ev.find((e) => e.e === 'formed' && e['kind'] === 'firingLine');
      expect(line?.['ids'], id).toEqual([HERO, PARTNER]);
      // the line becomes the Square in one batch, as the caption moves on to it
      const turn = b.find((x) => x.k === 'events' && x.evs.some((e) => e.e === 'formed' && e['kind'] === 'square'));
      expect(turn?.k === 'events' && turn.evs.map((e) => `${e.e}:${String(e['kind'])}`), id).toEqual(['unformed:firingLine', 'formed:square']);
      expect(b.find((x) => x.k === 'part' && x.index === 2)?.at, id).toBe(turn!.at);
      expect(b.filter((x) => x.k === 'spawn' && x.id === PARTNER).length, id).toBe(1);
      // the charge comes in and breaks: on, then off at the line, a plain blow and no knockback
      expect(ev.filter((e) => e.e === 'charged' && e['id'] === SIG_FOE).map((e) => e['on']), id).toEqual([true, false]);
      const blow = b.find((x) => x.k === 'attack' && x.id === SIG_FOE);
      expect(blow?.k === 'attack' && blow.charge, id).toBeUndefined();
      expect(ev.some((e) => e.e === 'knockback'), id).toBe(false);
      expect(b.filter((x) => x.k === 'hit' && x.target === SIG_FOE).length, id).toBe(2);
      expect(ev.at(-1), id).toMatchObject({ e: 'unformed', kind: 'square' });
    }
  });

  it('Reduce motion keeps the pose and the chip only for every drop-2 beat', () => {
    for (const id of Object.keys(DROP2_BEATS)) {
      const b = beats(id, true, sig2);
      expect(b.filter((x) => x.k === 'walk' || x.k === 'dash' || x.k === 'shot' || x.k === 'attack').length, id).toBe(0);
      expect(events(b).filter((e) => e.e === 'knockback' || e.e === 'raidPast' || e.e === 'trampled' || e.e === 'backstep').length, id).toBe(0);
      expect(b.filter((x) => x.k === 'spawn' && x.pop).length, id).toBe(0);
      expect(b.filter((x) => x.k === 'hit' && x.burn).length, id).toBe(0);
    }
    // the states that are the tell still show: the flames, the tunnel's phases, the stacks, the mark, the Square
    expect(events(beats('lindworm', true, sig2)).some((e) => e.e === 'statusApplied' && e['kind'] === 'burn')).toBe(true);
    expect(events(beats('sapper', true, sig2)).filter((e) => e.e === 'tunnel').length).toBe(4);
    expect(events(beats('hydra', true, sig2)).filter((e) => e.e === 'rampage').length).toBe(2);
    expect(events(beats('flare_spotter', true, sig2)).some((e) => e.e === 'statusApplied' && e['kind'] === 'mark')).toBe(true);
    expect(events(beats('fusilier', true, sig2)).some((e) => e.e === 'formed' && e['kind'] === 'square')).toBe(true);
  });
});

describe('the signature beat: the stage', () => {
  function fakeApp(): StageApp {
    return { stage: new Container(), render: () => {}, resize: () => {}, destroy: () => {} };
  }
  const host = { getBoundingClientRect: () => ({ width: 300, height: 264 }), clientWidth: 300, clientHeight: 264 } as unknown as HTMLElement;
  const req = (card: string, o: Partial<ShowcaseRequest> = {}): ShowcaseRequest => ({ card, skin: null, level: 5, silhouette: false, teamPreset: 'default', reduceMotion: false, lite: false, content: sig1, frame: { groundY: 0.72, coverRight: 0.35, coverTop: 0.4 }, ...o });

  async function live(card: string, o: Partial<ShowcaseRequest> = {}): Promise<ShowcaseStage> {
    const s = new ShowcaseStage(host, req(card, o), { art: new FakeArtProvider(), createApp: async () => fakeApp(), frames: { request: () => 1, cancel: () => {} }, loadTimeoutMs: 60 });
    expect(await s.ready).toBe(true);
    return s;
  }

  it('plays each family beat to its end, names its parts, and leaves nothing behind', async () => {
    for (const card of ['tuskback', 'hide_shield', 'woolly_rhino', 'boulder_hurler', 'bonker', 'belly_bowman', 'torch_runner', 'elk_chieftain', 'legion', 'spear_hunter']) {
      const s = await live(card);
      s.play('signature');
      expect(s.state().move, card).toBe('signature');
      expect(s.state().index, card).toBe(1);
      const parts = plan(card).sig!.parts.length;
      expect(s.state().of, card).toBe(parts);
      let maxIndex = 1;
      for (let t = 0; t < 9000 && s.state().move === 'signature'; t += 16) {
        s.step(16);
        maxIndex = Math.max(maxIndex, s.state().index);
      }
      expect(s.state().move, card).toBe('idle');
      expect(maxIndex, card).toBe(parts);
      // the next move clears the beat's extra actors and puts the dummy back
      s.play('attack');
      for (let t = 0; t < 600; t += 16) s.step(16);
      const actors = (s as unknown as { debug(): { actors: number[] } }).debug().actors;
      for (const id of [SIG_FOE, PARTNER, PARTNER + 1, SIG_ALLY, SIG_ALLY + 1]) expect(actors.includes(id), `${card} ${id}`).toBe(false);
      expect(actors.includes(DUMMY), card).toBe(true);
      s.destroy();
    }
  });

  it('the stagger cuts the swing of the dummy: its flinch replaces the attack clip at the blow', async () => {
    const s = await live('bonker');
    const blow = beats('bonker').filter((x) => x.k === 'hit' && x.source === HERO && x.target === DUMMY).at(-1)!.at;
    const dummy = () => (s as unknown as { actors: Map<number, { view: { clip: string } | null }> }).actors.get(DUMMY)?.view?.clip;
    s.play('signature');
    let swung = false;
    for (let t = 0; t < blow - 16; t += 16) {
      s.step(16);
      if (dummy() === 'attack') swung = true;
    }
    expect(swung).toBe(true);
    for (let t = 0; t < 48; t += 16) s.step(16);
    expect(dummy()).toBe('hit');
    s.destroy();
  });

  it('the stagger reels a view that has one once: from the F1-VIEW action in the batch, else from the stage', async () => {
    for (const mapperStaggers of [true, false]) {
      const s = await live('bonker');
      const st = s as unknown as { actors: Map<number, { view: Record<string, unknown> | null }>; mapper: { map(evs: unknown[], l: unknown): unknown[] } };
      if (!mapperStaggers) {
        // the mapper's path is the real mapper's (F1-VIEW's makes the `unitStagger` from the hit and its zero-length
        // knockback in one batch); the stage's own path runs with that action filtered out, as a mapper without it maps
        const m = st.mapper;
        const map = m.map.bind(m);
        m.map = (evs, l) => map(evs, l).filter((x) => (x as { a?: string }).a !== 'unitStagger');
      }
      s.play('signature');
      s.step(16);
      const calls: [number, boolean][] = [];
      st.actors.get(DUMMY)!.view!['stagger'] = (dir: number, spoiled: boolean) => calls.push([dir, spoiled]);
      for (let t = 0; t < 9000 && s.state().move === 'signature'; t += 16) s.step(16);
      expect(calls, String(mapperStaggers)).toEqual([[1, true]]);
      s.destroy();
    }
  });

  it('a view without a stagger of its own takes a knockback of no length (it ends the swing in the hit pose)', async () => {
    const s = await live('bonker');
    const st = s as unknown as { actors: Map<number, { view: Record<string, unknown> | null }> };
    s.play('signature');
    s.step(16);
    const arcs: { ms: number; liftLu: number; kind: string }[] = [];
    st.actors.get(DUMMY)!.view!['airborne'] = (o: { ms: number; liftLu: number; kind: string }) => arcs.push(o);
    for (let t = 0; t < 9000 && s.state().move === 'signature'; t += 16) s.step(16);
    expect(arcs).toHaveLength(1);
    expect(arcs[0]).toMatchObject({ liftLu: 0, kind: 'knockback' });
    s.destroy();
  });

  it('plays each drop-2 beat to its end, names its parts, and leaves nothing behind', async () => {
    for (const card of Object.keys(DROP2_BEATS)) {
      const s = await live(card, { content: sig2 });
      const st = s as unknown as { actors: Map<number, { view: { root: { visible: boolean; scale: { x: number; y: number } } } | null }>; mapper: { sig: { rampage: Map<number, unknown>; tunnels: Map<number, unknown>; burning: Map<number, unknown> } } };
      s.play('signature');
      const parts = plan(card, sig2).sig!.parts.length;
      expect(s.state().of, card).toBe(parts);
      let maxIndex = 1;
      let hidden = false;
      for (let t = 0; t < 9000 && s.state().move === 'signature'; t += 16) {
        s.step(16);
        maxIndex = Math.max(maxIndex, s.state().index);
        if (st.actors.get(HERO)?.view?.root.visible === false) hidden = true;
      }
      expect(s.state().move, card).toBe('idle');
      expect(maxIndex, card).toBe(parts);
      // the tunneler hid while under the lane and is back in view once up
      expect(hidden, card).toBe(card === 'sapper');
      expect(st.actors.get(HERO)?.view?.root.visible, card).toBe(true);
      s.play('attack');
      for (let t = 0; t < 600; t += 16) s.step(16);
      const actors = (s as unknown as { debug(): { actors: number[] } }).debug().actors;
      for (const id of [SIG_FOE, SIG_FOE + 1, PARTNER, PARTNER + 1, SIG_ALLY, SIG_ALLY + 1]) expect(actors.includes(id), `${card} ${id}`).toBe(false);
      expect(actors.includes(DUMMY), card).toBe(true);
      // the beat's state is gone with it: no rage (the body at its own size), no tunnel, no flames
      expect(st.mapper.sig.rampage.size + st.mapper.sig.tunnels.size + st.mapper.sig.burning.size, card).toBe(0);
      expect(st.actors.get(HERO)?.view?.root.scale.y, card).toBe(1);
      s.destroy();
    }
  });

  it('a raging beast grows with its stacks on the stage', async () => {
    const s = await live('hydra', { content: sig2 });
    const st = s as unknown as { actors: Map<number, { view: { root: { scale: { x: number; y: number } } } | null }> };
    s.play('signature');
    let biggest = 1;
    for (let t = 0; t < 9000 && s.state().move === 'signature'; t += 16) {
      s.step(16);
      biggest = Math.max(biggest, st.actors.get(HERO)?.view?.root.scale.x ?? 1);
    }
    expect(biggest).toBeGreaterThan(1.05);
    s.destroy();
  });

  it('plays the drop-2 Reduce motion beats in place', async () => {
    for (const card of Object.keys(DROP2_BEATS)) {
      const s = await live(card, { content: sig2, reduceMotion: true });
      s.play('signature');
      for (let t = 0; t < 9000 && s.state().move === 'signature'; t += 16) s.step(16);
      expect(s.state().move, card).toBe('idle');
      s.destroy();
    }
  });

  it('plays the Reduce motion beat in place', async () => {
    const s = await live('hide_shield', { reduceMotion: true });
    s.play('signature');
    for (let t = 0; t < 6000 && s.state().move === 'signature'; t += 16) s.step(16);
    expect(s.state().move).toBe('idle');
    s.destroy();
  });

  it('a live card has no signature move', async () => {
    const s = new ShowcaseStage(host, req('tuskback', { content }), { art: new FakeArtProvider(), createApp: async () => fakeApp(), frames: { request: () => 1, cancel: () => {} }, loadTimeoutMs: 60 });
    expect(await s.ready).toBe(true);
    expect(s.state().moves.includes('signature')).toBe(false);
    s.destroy();
  });
});
