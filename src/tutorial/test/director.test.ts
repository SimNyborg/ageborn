import { describe, expect, it } from 'vitest';
import { TutorialDirector, type DirectorLogEntry } from '../director';
import { KILLS_EARN_GOLD_TICKS, MATCH1, MATCH1_PEBBLER_TICK, MATCH1_STALL_TICKS, MATCH1_SPEAR_TICK, MATCH1_TURRET_GRANT_TICK, MATCH2, MATCH2_STANCE_TICK, match1Script, match2Script, sec, type MatchScript } from '../scripts';
import { Harness, config, type Ev } from './helpers';

/** Match 1's director, with the stance from match `stanceFrom` (the owner decision `STANCE_FROM_MATCH`; both values are tested). */
function match1(stanceFrom: 1 | 2 = 1): { h: Harness; d: TutorialDirector; log: DirectorLogEntry[]; script: MatchScript } {
  const h = new Harness(config({ format: 'tutorial' }));
  const log: DirectorLogEntry[] = [];
  const script = match1Script(stanceFrom);
  const d = new TutorialDirector(script, { adaptive: false, onLog: (e) => log.push(e) });
  return { h, d, log, script };
}

const kill = (): Ev => ({ e: 'died', id: 900, side: 1, card: 'training_dummy', killerId: 1, killerCard: 'bonker', killerKind: 'unit', killerSide: 0, bountyGold: 30000, bountyXp: 50000, x: 600_000 });

describe('TutorialDirector: the Spear Hunter beat waits for the Heavy', () => {
  it('does not show while the Tuskback is out of view (over 500 lu from the front) or dead', () => {
    const h = new Harness(config({ format: 'tutorial' }));
    const spear = MATCH1.beats.find((b) => b.id === 'm1.spearHunter')!;
    const d = new TutorialDirector({ id: 'match1', sequential: true, beats: [spear] }, { adaptive: false });
    h.state.tick = MATCH1_TURRET_GRANT_TICK + 20;
    h.addUnit(0, 'bonker', 300_000);
    const tusk = h.addUnit(1, 'tuskback', 1_980_000);
    d.update(h.input());
    expect(d.prompt).toBeNull();
    tusk.hp = 0;
    tusk.x = 600_000;
    d.update(h.input());
    expect(d.prompt).toBeNull();
    tusk.hp = 10000;
    h.advance();
    d.update(h.input());
    expect(d.prompt?.id).toBe('m1.spearHunter');
  });
});

describe('TutorialDirector: match 1 beats in A8 order', () => {
  it.each([1, 2] as const)('walks Bonker → kill → Pebbler → Rock Thrower → Spear Hunter → Evolve → Arrow Storm → stance → Future (stance from match %i)', (from) => {
    const { h, d, log, script } = match1(from);
    h.advance();
    d.update(h.input());
    expect(d.prompt).toMatchObject({ id: 'm1.sendBonker', textKey: 'tutorial.m1.sendBonker', target: 'card0' });

    h.advance();
    h.state.sides[0].queue.push({ card: 'bonker', group: 'infantry', progress: 0, total: 30, waiting: false });
    d.update(h.input());
    expect(d.prompt).toBeNull();

    h.advance(100);
    d.update(h.input([kill()]));
    expect(d.prompt?.id).toBe('m1.killsEarnGold');
    h.advance(KILLS_EARN_GOLD_TICKS);
    d.update(h.input());
    // "Kills earn gold" is over; the Pebbler waits for its tick.
    expect(d.prompt).toBeNull();

    h.state.tick = MATCH1_PEBBLER_TICK;
    d.update(h.input());
    expect(d.prompt).toMatchObject({ id: 'm1.pebbler', target: 'card1' });
    h.advance();
    d.update(h.input([{ e: 'unitSpawned', id: 5, side: 0, card: 'pebbler', x: 20_000, summoned: false, level: 1 }]));

    h.state.tick = MATCH1_TURRET_GRANT_TICK;
    d.update(h.input());
    expect(d.prompt).toMatchObject({ id: 'm1.buildTurret', target: 'mount0' });
    h.advance();
    d.update(h.input([{ e: 'turretBuildStart', side: 0, mount: 0, card: 'rock_tosser' }]));

    // ~0:39: the Spear Hunter (unlocked at 0:37 as the Tuskback walks on) shows only while Grogg's
    // Heavy is in view of the player's front, and ends when the Spear Hunter walks on (review 2026-09-30).
    expect(MATCH1_SPEAR_TICK).toBeLessThan(MATCH1_TURRET_GRANT_TICK);
    expect(d.prompt).toBeNull();
    h.addUnit(0, 'bonker', 1_500_000);
    const tusk = h.addUnit(1, 'tuskback', 1_980_000);
    h.advance();
    d.update(h.input());
    // 480 lu from the front: in view
    expect(d.prompt).toMatchObject({ id: 'm1.spearHunter', textKey: 'tutorial.m1.spearHunter', target: 'card3' });
    h.advance();
    h.state.sides[0].queue.push({ card: 'spear_hunter', group: 'antiArmor', progress: 0, total: 50, waiting: false });
    d.update(h.input());
    // queued is not enough
    expect(d.prompt?.id).toBe('m1.spearHunter');
    h.advance(50);
    h.state.sides[0].queue.length = 0;
    d.update(h.input([{ e: 'unitSpawned', id: 6, side: 0, card: 'spear_hunter', x: 20_000, summoned: false, level: 1 }]));
    expect(d.prompt).toBeNull();
    h.state.units.splice(h.state.units.indexOf(tusk), 1);

    h.advance();
    h.state.sides[0].xp = 1_000_000;
    d.update(h.input());
    expect(d.prompt).toMatchObject({ id: 'm1.evolve', target: 'evolve' });
    h.advance();
    d.update(h.input([{ e: 'ascendStart', side: 0, age: 'medieval' }]));
    h.advance(50);
    h.state.sides[0].ageIndex = 1;
    h.state.sides[0].xp = 0;
    d.update(h.input([{ e: 'ageUp', side: 0, age: 'medieval' }]));
    // The ascension beat is silent.
    expect(d.prompt).toBeNull();

    h.advance();
    h.state.sides[0].powerPpm = [1_000_000, 0];
    d.update(h.input());
    expect(d.prompt).toMatchObject({ id: 'm1.arrowStorm', target: 'power', hand: 'powerDrag' });
    h.advance();
    d.update(h.input([{ e: 'powerTelegraph', side: 0, slot: 'home', power: 'arrow_storm', castId: 1, x: 700_000, zone: 450, cost: 100, targetId: -1, telegraphMs: 1000 }]));
    expect(d.prompt).toBeNull();

    // Gunpowder brings the one stance hint (owner feedback 2026-09-28); it points at Charge for 6 s
    // (MVP fix 2026-10-01: never at Hold). With the stance from match 2, match 1 has no stance and no hint.
    h.advance(100);
    d.update(h.input([{ e: 'ageUp', side: 0, age: 'gunpowder' }]));
    h.advance();
    d.update(h.input());
    if (from === 1) {
      expect(d.prompt).toMatchObject({ id: 'm1.stance', textKey: 'tutorial.m1.stance', target: 'stanceCharge' });
      h.advance(sec(6));
      d.update(h.input());
    }
    expect(d.prompt).toBeNull();
    h.advance(100);
    d.update(h.input([{ e: 'ageUp', side: 0, age: 'modern' }]));
    h.advance();
    d.update(h.input());
    expect(d.prompt).toBeNull();
    h.advance(100);
    d.update(h.input([{ e: 'ageUp', side: 0, age: 'future' }]));
    h.advance();
    d.update(h.input());
    expect(d.prompt?.textKey).toBe('tutorial.m1.future');
    h.advance(sec(3));
    d.update(h.input());
    expect(d.prompt).toBeNull();
    expect(d.finished).toBe(true);

    const shown = log.filter((e) => e.kind === 'beatShown').map((e) => e.id);
    expect(shown).toEqual(script.beats.filter((b) => !b.rearm).map((b) => b.id));
    expect(shown.includes('m1.stance')).toBe(from === 1);
    // Each beat appears at most once (C5 #2).
    expect(new Set(shown).size).toBe(shown.length);
    expect(log.filter((e) => e.kind === 'beatTimeout' || e.kind === 'beatSkipped')).toEqual([]);
  });

  it('completes a beat silently when the player already did it (turret built early)', () => {
    const { h, d, log } = match1();
    h.advance();
    d.update(h.input());
    h.state.sides[0].queue.push({ card: 'bonker', group: 'infantry', progress: 0, total: 30, waiting: false });
    h.advance();
    d.update(h.input([kill()]));
    h.advance(KILLS_EARN_GOLD_TICKS);
    d.update(h.input());
    h.state.tick = MATCH1_PEBBLER_TICK;
    d.update(h.input());
    expect(d.prompt?.id).toBe('m1.pebbler');
    // The player builds the turret the moment the gold arrives, while the Pebbler prompt is still up.
    h.state.tick = MATCH1_TURRET_GRANT_TICK;
    d.update(h.input([{ e: 'turretBuildStart', side: 0, mount: 0, card: 'rock_tosser' }]));
    expect(d.prompt?.id).toBe('m1.pebbler');
    h.advance();
    d.update(h.input([{ e: 'unitSpawned', id: 5, side: 0, card: 'pebbler', x: 20_000, summoned: false, level: 1 }]));
    h.advance();
    d.update(h.input());
    expect(log.find((e) => e.id === 'm1.buildTurret')?.kind).toBe('beatDone');
    expect(log.some((e) => e.id === 'm1.buildTurret' && e.kind === 'beatShown')).toBe(false);
  });

  it('skips a beat whose age has passed and retires a shown beat after its timeout', () => {
    const { h, d, log } = match1();
    h.advance();
    d.update(h.input());
    h.advance(sec(30));
    d.update(h.input());
    expect(log.at(-1)).toMatchObject({ kind: 'beatTimeout', id: 'm1.sendBonker' });
    d.update(h.input([kill()]));
    h.advance(KILLS_EARN_GOLD_TICKS);
    d.update(h.input());
    // The player evolved before the Pebbler beat: it names a Stone card, so it is skipped.
    h.state.sides[0].ageIndex = 1;
    h.state.tick = MATCH1_PEBBLER_TICK;
    d.update(h.input([{ e: 'ageUp', side: 0, age: 'medieval' }]));
    expect(log.filter((e) => e.kind === 'beatSkipped').map((e) => e.id).sort()).toEqual(['m1.buildTurret', 'm1.evolve', 'm1.pebbler', 'm1.spearHunter']);
  });
});

describe('TutorialDirector: Evolve jumps the queue', () => {
  it('shows "Evolve!" while the turret step still waits, and the turret step retires with Stone', () => {
    const { h, d, log } = match1();
    h.advance();
    d.update(h.input());
    h.state.sides[0].queue.push({ card: 'bonker', group: 'infantry', progress: 0, total: 30, waiting: false });
    h.advance();
    d.update(h.input());
    h.advance(100);
    d.update(h.input([kill()]));
    h.advance(KILLS_EARN_GOLD_TICKS);
    d.update(h.input());
    h.state.tick = MATCH1_PEBBLER_TICK;
    d.update(h.input());
    h.advance();
    d.update(h.input([{ e: 'unitSpawned', id: 5, side: 0, card: 'pebbler', x: 20_000, summoned: false, level: 1 }]));
    h.state.tick = MATCH1_TURRET_GRANT_TICK;
    d.update(h.input());
    expect(d.prompt?.id).toBe('m1.buildTurret');
    // The player ignores the turret; XP fills.
    h.advance(sec(4));
    h.state.sides[0].xp = 1_000_000;
    d.update(h.input());
    expect(d.prompt).toMatchObject({ id: 'm1.evolve', target: 'evolve' });
    h.advance();
    d.update(h.input([{ e: 'ascendStart', side: 0, age: 'medieval' }]));
    h.advance(50);
    h.state.sides[0].ageIndex = 1;
    h.state.sides[0].xp = 0;
    d.update(h.input([{ e: 'ageUp', side: 0, age: 'medieval' }]));
    expect(d.prompt).toBeNull();
    expect(log.find((e) => e.id === 'm1.buildTurret' && e.kind !== 'beatShown')?.kind).toBe('beatSkipped');
    expect(log.find((e) => e.id === 'm1.evolve' && e.kind !== 'beatShown')?.kind).toBe('beatDone');
  });
});

// The stall guard rides in the stance's first match: match 1 (`m1.charge`, today) or match 2 (`m2.charge`), with the
// same line and target either way. Match 1 has no clock, so its guard never times out; match 2's lets go after 8 s.
describe('TutorialDirector: the stall guard (MVP fix 2026-10-01)', () => {
  const guards = [
    { id: 'm1.charge', scriptId: 'match1' as const, guard: match1Script(1).beats.find((b) => b.id === 'm1.charge')! },
    { id: 'm2.charge', scriptId: 'match2' as const, guard: match2Script(2).beats.find((b) => b.id === 'm2.charge')! },
  ];
  it.each(guards)('$id points at Charge after 10 s off Charge, ends on Charge, and re-arms in match 1', ({ id, scriptId, guard }) => {
    const h = new Harness(config({ format: 'tutorial' }));
    const log: DirectorLogEntry[] = [];
    const d = new TutorialDirector({ id: scriptId, sequential: true, beats: [guard] }, { adaptive: false, onLog: (e) => log.push(e) });
    d.update(h.input());
    expect(d.prompt).toBeNull();
    h.state.sides[0].stance = 'hold';
    h.advance();
    d.update(h.input());
    h.advance(MATCH1_STALL_TICKS - 1);
    d.update(h.input());
    expect(d.prompt).toBeNull();
    h.advance(1);
    d.update(h.input());
    expect(d.prompt).toMatchObject({ id, textKey: 'tutorial.m1.charge', target: 'stanceCharge' });
    // still there just before match 2's 8 s are over; in match 1, which has no clock, for as long as it takes
    h.advance(id === 'm1.charge' ? sec(120) : sec(8) - 1);
    d.update(h.input());
    expect(d.prompt?.id).toBe(id);
    h.state.sides[0].stance = 'charge';
    h.advance();
    d.update(h.input());
    expect(d.prompt).toBeNull();
    expect(d.finished).toBe(true);
    // Fall back for another 10 s: match 1's guard shows again; match 2's has said it once, and a player who gathers and
    // then charges is off Charge all match
    h.state.sides[0].stance = 'fallback';
    h.advance();
    d.update(h.input());
    h.advance(MATCH1_STALL_TICKS);
    d.update(h.input());
    expect(d.prompt?.id ?? null).toBe(id === 'm1.charge' ? id : null);
    expect(log.filter((e) => e.id === id && e.kind === 'beatShown')).toHaveLength(id === 'm1.charge' ? 2 : 1);
  });

  it('match 2 (stance from match 2) rings the whole stance control at 0:30 for 6 s, in match 1\'s voiced line', () => {
    const h = new Harness();
    const stance = match2Script(2).beats.find((b) => b.id === 'm2.stance')!;
    const d = new TutorialDirector({ id: 'match2', sequential: false, beats: [stance] }, { adaptive: false });
    h.state.tick = MATCH2_STANCE_TICK - 1;
    d.update(h.input());
    expect(d.prompt).toBeNull();
    h.state.tick = MATCH2_STANCE_TICK;
    d.update(h.input());
    expect(d.prompt).toMatchObject({ id: 'm2.stance', textKey: 'tutorial.m1.stance', target: 'stance' });
    h.advance(sec(6));
    d.update(h.input());
    expect(d.prompt).toBeNull();
  });
});

describe('match 2: the stall guard waits its turn and lets go (R11 delta review)', () => {
  const beats = (...ids: string[]) => match2Script(2).beats.filter((b) => ids.includes(b.id));
  const onHold = (h: Harness, d: TutorialDirector): void => {
    h.state.sides[0].stance = 'hold';
    h.advance();
    d.update(h.input());
  };

  it('never cuts the lesson on screen: a player who tried Hold early still gets the stance line for its 6 s', () => {
    const h = new Harness();
    const d = new TutorialDirector({ id: 'match2', sequential: false, beats: beats('m2.stance', 'm2.charge') }, { adaptive: false });
    h.state.tick = MATCH2_STANCE_TICK - sec(8);
    onHold(h, d);
    h.state.tick = MATCH2_STANCE_TICK;
    d.update(h.input());
    expect(d.prompt?.id).toBe('m2.stance');
    // the guard's 10 s are up now: it waits
    for (let k = 0; k < sec(6) - 1; k += 1) {
      h.advance();
      d.update(h.input());
      expect(d.prompt?.id).toBe('m2.stance');
    }
    h.advance(2);
    d.update(h.input());
    expect(d.prompt?.id).toBe('m2.charge');
  });

  it('is gone after 8 s on Hold, does not come back, and leaves the screen to Last Stand', () => {
    const h = new Harness();
    const log: DirectorLogEntry[] = [];
    const d = new TutorialDirector({ id: 'match2', sequential: false, beats: beats('m2.lastStand', 'm2.charge') }, { adaptive: false, onLog: (e) => log.push(e) });
    onHold(h, d);
    h.advance(MATCH1_STALL_TICKS);
    d.update(h.input());
    expect(d.prompt?.id).toBe('m2.charge');
    h.advance(sec(8));
    d.update(h.input());
    expect(d.prompt).toBeNull();
    h.advance(sec(60));
    d.update(h.input());
    expect(d.prompt).toBeNull();
    h.state.sides[0].lastStand = 'armed';
    h.advance();
    d.update(h.input());
    expect(d.prompt?.id).toBe('m2.lastStand');
    expect(log.filter((e) => e.id === 'm2.charge').map((e) => e.kind)).toEqual(['beatShown', 'beatTimeout']);
  });

  it('never says Charge at a low base or while Last Stand is armed, and gives way when that comes', () => {
    const play = (o: { bp: number; lastStand?: 'armed' }): { h: Harness; d: TutorialDirector } => {
      const h = new Harness();
      const d = new TutorialDirector({ id: 'match2', sequential: false, beats: beats('m2.lastStand', 'm2.charge') }, { adaptive: false });
      const me = h.state.sides[0];
      me.baseHp = Math.round((me.baseMaxHp * o.bp) / 10000);
      if (o.lastStand) me.lastStand = o.lastStand;
      onHold(h, d);
      h.advance(MATCH1_STALL_TICKS);
      d.update(h.input());
      return { h, d };
    };
    expect(play({ bp: 4900 }).d.prompt).toBeNull();
    // (Last Stand's own line had its 8 s while the army was on Hold)
    expect(play({ bp: 9000, lastStand: 'armed' }).d.prompt).toBeNull();
    // on screen at half health: gone the tick the base falls under it, and the Last Stand line follows when it arms
    const { h, d } = play({ bp: 5000 });
    expect(d.prompt?.id).toBe('m2.charge');
    h.state.sides[0].baseHp -= 1;
    h.advance();
    d.update(h.input());
    expect(d.prompt).toBeNull();
    h.state.sides[0].lastStand = 'armed';
    h.advance();
    d.update(h.input());
    expect(d.prompt?.id).toBe('m2.lastStand');
  });
});

describe('TutorialDirector: other scripts and hints', () => {
  it('match 2 teaches Treasury once gold allows it after 0:15', () => {
    const h = new Harness();
    const d = new TutorialDirector(MATCH2, { adaptive: false });
    h.gold(250);
    h.state.tick = sec(10);
    d.update(h.input());
    expect(d.prompt).toBeNull();
    h.state.tick = sec(15);
    d.update(h.input());
    expect(d.prompt).toMatchObject({ id: 'm2.treasury', target: 'council' });
    h.advance();
    // A18.5.4: the beat ends when the Economy research starts, not when it completes 10 s later.
    d.update(h.input([{ e: 'researchStarted', side: 0, pick: 'economy.granary', cost: 150, endTick: h.state.tick + 200 }]));
    expect(d.prompt).toBeNull();
  });

  it('match 2 shows one prompt at a time: the scroll hint waits for the Council beat (MVP fix 2026-10-01)', () => {
    const h = new Harness();
    const d = new TutorialDirector(MATCH2, { adaptive: false });
    h.gold(250);
    h.state.tick = sec(15);
    d.update(h.input());
    expect(d.prompt?.id).toBe('m2.treasury');
    h.state.tick = sec(21);
    d.update(h.input());
    expect(d.prompt?.id).toBe('m2.treasury');
    h.advance();
    d.update(h.input([{ e: 'researchStarted', side: 0, pick: 'economy.granary', cost: 150, endTick: h.state.tick + 200 }]));
    h.advance();
    d.update(h.input());
    expect(d.prompt?.id).toBe('m2.scroll');
  });

  it('match 2 points at Last Stand when it arms (owner feedback 2026-09-28: was match 5)', () => {
    const h = new Harness();
    const lastStandOnly = { ...MATCH2, beats: MATCH2.beats.filter((b) => b.id === 'm2.lastStand') };
    const d = new TutorialDirector(lastStandOnly, { adaptive: false });
    d.update(h.input());
    expect(d.prompt).toBeNull();
    h.state.sides[0].lastStand = 'armed';
    h.advance();
    d.update(h.input());
    expect(d.prompt).toMatchObject({ id: 'm2.lastStand', textKey: 'tutorial.m2.lastStand', target: 'lastStand' });
  });

  it('shows adaptive hints only when no beat is on screen, and they can be dismissed', () => {
    const h = new Harness();
    const d = new TutorialDirector(null, {});
    h.state.sides[0].xp = 700_000;
    h.state.tick = 100;
    d.update(h.input());
    h.state.tick = 100 + sec(10);
    d.update(h.input());
    expect(d.prompt).toMatchObject({ id: 'hint.evolveFirst', kind: 'hint', target: 'evolve' });
    expect(d.entries().at(-1)).toMatchObject({ kind: 'hintShown', id: 'evolveFirst' });
    d.dismissHint();
    expect(d.prompt).toBeNull();
    expect(d.hintsShown()).toEqual({ evolveFirst: 1 });
  });
});
