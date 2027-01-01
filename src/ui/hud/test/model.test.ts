import type { Command, HudCard, HudModel } from '@/contracts';
import { fakeMatchConfig } from '@/contracts/fakes/sim';
import { describe, expect, it } from 'vitest';
import {
  LONG_PRESS_MS,
  buildIntent,
  buyMountIntent,
  cancelIntent,
  clockView,
  denyTargetFor,
  evolveIntent,
  flagIntent,
  formatClock,
  heldByEvents,
  hudTeamColors,
  keyIntent,
  lastStandIntent,
  lastStandVisible,
  lowHp,
  moderniseIntent,
  mountMenu,
  NEXT_PHASE_LEAD_MS,
  nextPhaseShown,
  nextMountCost,
  nextSpeed,
  powerFraction,
  powerIntent,
  powerSlotView,
  pulseSlot,
  queueLength,
  quickTurretIntent,
  hudPulse,
  simDenyReason,
  sellIntent,
  snapFlagP,
  stanceIntent,
  stanceSetIntent,
  trainIntent,
  type HudIntent,
} from '../model';
import { sampleHudModel } from '../samples';
import { i18n } from '@/i18n';

const config = fakeMatchConfig();

type Over = Parameters<typeof sampleHudModel>[2];
function model(over: Over = {}): HudModel {
  return sampleHudModel(config, 0, over);
}

function withCard(m: HudModel, slot: number, c: Partial<HudCard>): HudModel {
  return { ...m, me: { ...m.me, cards: m.me.cards.map((x) => (x.slot === slot ? { ...x, ...c } : x)) } };
}

/** The dock's slots at `home` / `field` ppm with `gold` (A2.9.10); a null ppm empties the slot. */
function withPowers(m: HudModel, home: number | null, field: number | null, gold = m.me.gold, lockoutUntilMs = 0): HudModel {
  const one = (slot: 'home' | 'field', ppm: number | null) => {
    const s = m.me.powers?.[slot];
    if (ppm === null || !s) return null;
    return { ...s, ppm, affordable: gold >= s.cost, secondsLeft: ppm >= 1_000_000 ? 0 : 12, lockoutUntilMs };
  };
  return { ...m, me: { ...m.me, gold, powerPpm: home ?? 0, powers: { home: one('home', home), field: one('field', field) } } };
}

function cmdOf(i: HudIntent): Command | null {
  return i.k === 'command' ? i.cmd : null;
}

const MOUNTS_ACTIVE_OLD: HudModel['mounts'] = [
  { index: 0, owned: true, card: 'rock_tosser', outdated: true, state: 'active' },
  { index: 1, owned: true, card: 'rock_tosser', outdated: false, state: 'building' },
  { index: 2, owned: true, card: null, outdated: false, state: 'empty' },
  { index: 3, owned: false, card: null, outdated: false, state: 'empty' },
];

describe('HUD presses (A2.12, A9.2)', () => {
  it('trains a ready card and denies unaffordable and Legendary-in-field cards; empty slots do nothing', () => {
    const m = model();
    expect(cmdOf(trainIntent(m, 0, 0))).toEqual({ t: 'train', side: 0, slot: 0 });
    for (const state of ['unaffordable', 'legendaryInField'] as const) {
      const i = trainIntent(withCard(m, 1, { state }), 1, 0);
      expect(i.k).toBe('deny');
      expect(i.k === 'deny' && i.target).toBe('card1');
    }
    expect(trainIntent(m, 4, 0)).toEqual({ k: 'none' });
    expect(cmdOf(trainIntent(m, 2, 1))).toEqual({ t: 'train', side: 1, slot: 2 });
  });

  it('says why a train is denied, in the sim order: queue, Legendary limit, gold (MR-67)', () => {
    const m = model({ me: { gold: 10 } });
    const poor = withCard(m, 1, { state: 'unaffordable', cost: 50 });
    expect(trainIntent(poor, 1, 0)).toEqual({ k: 'deny', target: 'card1', reason: { key: 'hud.deny.gold', params: { n: 40 } } });
    expect(trainIntent(withCard(m, 1, { state: 'legendaryInField' }), 1, 0)).toEqual({ k: 'deny', target: 'card1', reason: { key: 'hud.deny.legendary' } });
    const full = withCard(withCard(m, 0, { queued: 3 }), 1, { queued: 2 });
    expect(trainIntent(full, 1, 0, 5)).toEqual({ k: 'deny', target: 'card1', reason: { key: 'hud.deny.queueFull' } });
    expect(queueLength(full)).toBe(5);
    expect(i18n.t('hud.deny.gold', { n: 40 })).toBe('Need 40 gold');
  });

  it('maps the sim\'s rejection reasons to deny labels', () => {
    const m = withCard(model({ me: { gold: 20 } }), 2, { cost: 75 });
    expect(simDenyReason('queueFull', m)).toEqual({ key: 'hud.deny.queueFull' });
    expect(simDenyReason('legendaryLimit', m)).toEqual({ key: 'hud.deny.legendary' });
    expect(simDenyReason('noGold', m, 2)).toEqual({ key: 'hud.deny.gold', params: { n: 55 } });
    expect(simDenyReason('noGold', m)).toEqual({ key: 'hud.deny.noGold' });
    expect(simDenyReason('stanceCooldown', m)).toEqual({ key: 'hud.deny.wait' });
    expect(simDenyReason('badCommand', m)).toBeNull();
  });

  it('pulses one thing at a time: a tutorial target, then Evolve, then the power, then a mount (U11)', () => {
    expect(hudPulse({ tutorial: true, evolve: true, power: true, mount: true })).toBe('tutorial');
    expect(hudPulse({ tutorial: false, evolve: true, power: true, mount: true })).toBe('evolve');
    expect(hudPulse({ tutorial: false, evolve: false, power: true, mount: true })).toBe('power');
    expect(hudPulse({ tutorial: false, evolve: false, power: false, mount: true })).toBe('mount');
    expect(hudPulse({ tutorial: false, evolve: false, power: false, mount: false })).toBeNull();
  });

  it('an ARMY FULL card can still be queued: only the waiting instance lacks room (A2.7, C5 #10)', () => {
    const m = withCard(model(), 1, { state: 'armyFull', queued: 1 });
    expect(cmdOf(trainIntent(m, 1, 0))).toEqual({ t: 'train', side: 0, slot: 1 });
  });

  it('cancels the last queued instance of a card, or the last item (Backspace)', () => {
    const m = withCard(model(), 1, { queued: 2 });
    expect(cmdOf(cancelIntent(m, 0, 1))).toEqual({ t: 'cancelTrain', side: 0, slot: 1 });
    expect(cancelIntent(m, 0, 0)).toEqual({ k: 'deny', target: 'card0' });
    expect(cmdOf(cancelIntent(m, 0))).toEqual({ t: 'cancelTrain', side: 0 });
    expect(cancelIntent(model(), 0)).toEqual({ k: 'deny', target: 'army' });
    expect(cancelIntent(model(), 0, 4)).toEqual({ k: 'none' });
  });

  it('has no gold intent: the gold counter is a readout and the Council button the one way into research (item 61)', async () => {
    const mod = await import('../model');
    expect('goldIntent' in mod).toBe(false);
  });

  it('evolves only when ready, never in the 2 s after your evolve (UA-07), and says what is missing', () => {
    expect(cmdOf(evolveIntent(model({ me: { evolveReady: true } }), 0))).toEqual({ t: 'evolve', side: 0 });
    expect(evolveIntent(model(), 0)).toEqual({ k: 'deny', target: 'evolve' });
    expect(evolveIntent(model({ me: { evolveReady: true } }), 0, config, true)).toEqual({ k: 'deny', target: 'evolve', reason: { key: 'hud.deny.evolving' } });
    const i = evolveIntent(model({ me: { xpBp: 5000, ageIndex: 0 } }), 0, config);
    expect(i.k === 'deny' && i.reason?.key).toMatch(/^hud\.(deny\.xp|finalAge)$/);
  });

  it('casts a power slot: tap = auto-aim, drag = the placed p; says why it is denied (A2.9.10)', () => {
    const full = withPowers(model(), 1_000_000, 1_000_000, 900);
    expect(cmdOf(powerIntent(full, 0))).toEqual({ t: 'power', side: 0, slot: 'home' });
    expect(cmdOf(powerIntent(full, 0, 640))).toEqual({ t: 'power', side: 0, slot: 'home', p: 640 });
    expect(cmdOf(powerIntent(full, 0, 900, 'field'))).toEqual({ t: 'power', side: 0, slot: 'field', p: 900 });
    // Reloading: "Ready in 12 s" on the slot's own button.
    expect(powerIntent(withPowers(model(), 400_000, null), 0)).toEqual({ k: 'deny', target: 'power', reason: { key: 'hud.deny.powerReload', params: { s: 12 } } });
    // Reloaded but gold short: "Need 60 gold".
    const poor = withPowers(model(), 1_000_000, 1_000_000, 40);
    const cost = poor.me.powers!.field!.cost;
    expect(powerIntent(poor, 0, undefined, 'field')).toEqual({ k: 'deny', target: 'powerField', reason: { key: 'hud.deny.powerGold', params: { n: cost - 40 } } });
    // The lockout lever: "Wait 3 s".
    const locked = withPowers({ ...model(), clockMs: 10_000 }, 1_000_000, 1_000_000, 900, 12_500);
    expect(powerIntent(locked, 0, undefined, 'field')).toEqual({ k: 'deny', target: 'powerField', reason: { key: 'hud.deny.powerLockout', params: { s: 3 } } });
    // An empty (or locked) slot is not drawn: nothing happens.
    expect(powerIntent(withPowers(model(), 1_000_000, null, 900), 0, undefined, 'field')).toEqual({ k: 'none' });
    expect(powerIntent({ ...full, phase: 'ended' }, 0)).toEqual({ k: 'deny', target: 'power' });
    expect(powerFraction(500_000)).toBe(0.5);
    expect(powerFraction(2_000_000)).toBe(1);
  });

  it('reads each slot state and puts the one pulse on the first castable slot, Home before Field', () => {
    expect(powerSlotView(withPowers(model(), 400_000, 1_000_000, 900), 'home').state).toBe('reloading');
    expect(powerSlotView(withPowers(model(), 1_000_000, 1_000_000, 10), 'home').state).toBe('poor');
    expect(powerSlotView(withPowers(model(), 1_000_000, null, 900), 'field').state).toBe('empty');
    expect(pulseSlot(withPowers(model(), 1_000_000, 1_000_000, 900))).toBe('home');
    expect(pulseSlot(withPowers(model(), 300_000, 1_000_000, 900))).toBe('field');
    expect(pulseSlot(withPowers(model(), 300_000, 200_000, 900))).toBeNull();
  });

  it('maps the sim power rejections to their reasons', () => {
    const m = withPowers(model(), 400_000, 1_000_000, 900);
    expect(simDenyReason('powerReloading', m, undefined, 'home')).toEqual({ key: 'hud.deny.powerReload', params: { s: 12 } });
    expect(simDenyReason('powerNoTarget', m, undefined, 'field')).toEqual({ key: 'hud.deny.powerNoTarget' });
    expect(simDenyReason('powerOutOfReach', m, undefined, 'field')).toEqual({ key: 'hud.deny.powerOutOfReach' });
    const poor = withPowers(model(), 1_000_000, 1_000_000, 10);
    expect(simDenyReason('noGold', poor, undefined, 'home')).toEqual({ key: 'hud.deny.powerGold', params: { n: poor.me.powers!.home!.cost - 10 } });
  });

  it('S toggles Charge and Hold, Shift+S is Fall back; hidden stance does nothing (A18.4.2)', () => {
    expect(cmdOf(stanceIntent(model(), 0))).toEqual({ t: 'stance', side: 0, mode: 'hold' });
    expect(cmdOf(stanceIntent(model({ me: { stance: 'hold' } }), 0))).toEqual({ t: 'stance', side: 0, mode: 'charge' });
    expect(cmdOf(stanceIntent(model({ me: { stance: 'fallback' } }), 0))).toEqual({ t: 'stance', side: 0, mode: 'charge' });
    expect(cmdOf(stanceIntent(model(), 0, true))).toEqual({ t: 'stance', side: 0, mode: 'fallback' });
    expect(stanceIntent(model({ me: { stanceVisible: false } }), 0)).toEqual({ k: 'none' });
  });

  it('a stance segment sends its mode at once; the current one does nothing; no wait denies (A18.4.2, 2026-10-07)', () => {
    expect(cmdOf(stanceSetIntent(model(), 0, 'fallback'))).toEqual({ t: 'stance', side: 0, mode: 'fallback' });
    expect(stanceSetIntent(model(), 0, 'charge')).toEqual({ k: 'none' });
    // No stance cooldown: even a stale wait in the model never denies a switch.
    expect(cmdOf(stanceSetIntent(model({ me: { stanceWaitMs: 1200 } }), 0, 'hold'))).toEqual({ t: 'stance', side: 0, mode: 'hold' });
    expect(stanceSetIntent(model({ phase: 'ended' }), 0, 'hold')).toEqual({ k: 'none' });
  });

  it('drops the Hold flag clamped to [320, 800] in 20 lu steps, switching to Hold (A18.4.2)', () => {
    expect(snapFlagP(100)).toBe(320);
    expect(snapFlagP(911)).toBe(800);
    expect(snapFlagP(531)).toBe(540);
    const hold = model({ me: { stance: 'hold', holdP: 320 } });
    expect(cmdOf(flagIntent(hold, 0, 509))).toEqual({ t: 'stance', side: 0, mode: 'hold', holdP: 500 });
    expect(flagIntent(hold, 0, 325)).toEqual({ k: 'none' });
    // From Charge the drop also switches to Hold, at once (no stance cooldown since 2026-10-07).
    expect(cmdOf(flagIntent(model(), 0, 400))).toEqual({ t: 'stance', side: 0, mode: 'hold', holdP: 400 });
    expect(cmdOf(flagIntent(model({ me: { stanceWaitMs: 900 } }), 0, 400))).toEqual({ t: 'stance', side: 0, mode: 'hold', holdP: 400 });
  });

  it('shows the Last Stand button only while armed or charging and when manual (A2.11, A8)', () => {
    expect(lastStandVisible(model({ me: { lastStand: 'armed' } }))).toBe(true);
    expect(lastStandVisible(model({ me: { lastStand: 'charging' } }))).toBe(true);
    expect(lastStandVisible(model({ me: { lastStand: 'locked' } }))).toBe(false);
    expect(lastStandVisible(model({ me: { lastStand: 'used' } }))).toBe(false);
    expect(lastStandVisible(model({ me: { lastStand: 'armed', lastStandManual: false } }))).toBe(false);
    expect(cmdOf(lastStandIntent(model({ me: { lastStand: 'armed' } }), 0))).toEqual({ t: 'lastStand', side: 0 });
    expect(lastStandIntent(model({ me: { lastStand: 'charging' } }), 0)).toEqual({ k: 'deny', target: 'lastStand' });
    expect(lastStandIntent(model({ me: { lastStand: 'armed', lastStandManual: false } }), 0)).toEqual({ k: 'none' });
  });

  it('cycles speed 1x → 1.5x → 2x → 1x', () => {
    expect([nextSpeed(1), nextSpeed(1.5), nextSpeed(2)]).toEqual([1.5, 2, 1]);
  });
});

describe('turret mounts (A2.8, A2.12)', () => {
  it('offers the loadout turrets on an empty owned mount, priced and marked affordable', () => {
    const menu = mountMenu(model({ me: { gold: 100 } }), config, 0, 0);
    expect(menu.status).toBe('empty');
    expect(menu.build).toEqual([{ slot: 0, card: 'rock_tosser', cost: 150, affordable: false }]);
    const rich = mountMenu(model({ me: { gold: 150 } }), config, 0, 0);
    expect(rich.build[0]?.affordable).toBe(true);
    expect(cmdOf(buildIntent(model(), 0, 0, rich.build[0]!))).toEqual({ t: 'buildTurret', side: 0, mount: 0, slot: 0 });
    expect(buildIntent(model(), 0, 0, menu.build[0]!)).toEqual({ k: 'deny', target: 'mounts' });
  });

  it('modernises an outdated turret for the new price minus 50% of the old, and sells for 50%', () => {
    const m = model({ me: { ageIndex: 1, gold: 100 }, mounts: MOUNTS_ACTIVE_OLD });
    const menu = mountMenu(m, config, 0, 0);
    expect(menu.status).toBe('occupied');
    expect(menu.outdated).toBe(true);
    // Medieval Crossbow Nest 150 − 50% of Rock Thrower 150 = 75.
    expect(menu.modernise).toEqual([{ slot: 0, card: 'crossbow_nest', cost: 75, affordable: true }]);
    expect(menu.sellRefund).toBe(75);
    expect(cmdOf(moderniseIntent(m, 0, 0, menu.modernise[0]!))).toEqual({ t: 'replaceTurret', side: 0, mount: 0, slot: 0 });
    expect(cmdOf(sellIntent(m, 0, 0))).toEqual({ t: 'sellTurret', side: 0, mount: 0 });
  });

  it('shows busy mounts, locks unowned ones and never sells a turret that is not active', () => {
    const m = model({ me: { ageIndex: 1 }, mounts: MOUNTS_ACTIVE_OLD });
    expect(mountMenu(m, config, 0, 1).status).toBe('busy');
    expect(mountMenu(m, config, 0, 3).status).toBe('locked');
    expect(sellIntent(m, 0, 1)).toEqual({ k: 'deny', target: 'mounts' });
    expect(sellIntent(m, 0, 2)).toEqual({ k: 'deny', target: 'mounts' });
  });

  it('buys the next mount for 150 / 350 / 700', () => {
    const owned = (n: number): HudModel['mounts'] => [0, 1, 2, 3].map((i) => ({ index: i, owned: i < n, card: null, outdated: false, state: 'empty' as const }));
    expect(nextMountCost(model({ mounts: owned(1) }), config)).toBe(150);
    expect(nextMountCost(model({ mounts: owned(2) }), config)).toBe(350);
    expect(nextMountCost(model({ mounts: owned(3) }), config)).toBe(700);
    expect(nextMountCost(model({ mounts: owned(4) }), config)).toBeNull();
    expect(cmdOf(buyMountIntent(model({ me: { gold: 150 }, mounts: owned(1) }), config, 0))).toEqual({ t: 'buyMount', side: 0 });
    expect(buyMountIntent(model({ me: { gold: 149 }, mounts: owned(1) }), config, 0)).toEqual({ k: 'deny', target: 'mounts' });
  });

  it('Q / W build on the next free mount, else modernise the oldest outdated turret', () => {
    const free = model({ me: { gold: 500 } });
    expect(cmdOf(quickTurretIntent(free, config, 0, 0))).toEqual({ t: 'buildTurret', side: 0, mount: 0, slot: 0 });
    // The fake Stone plan has no second turret.
    expect(quickTurretIntent(free, config, 0, 1)).toEqual({ k: 'deny', target: 'mounts' });
    const full: HudModel['mounts'] = [
      { index: 0, owned: true, card: 'crossbow_nest', outdated: false, state: 'active' },
      { index: 1, owned: true, card: 'rock_tosser', outdated: true, state: 'active' },
      { index: 2, owned: false, card: null, outdated: false, state: 'empty' },
      { index: 3, owned: false, card: null, outdated: false, state: 'empty' },
    ];
    const m = model({ me: { ageIndex: 1, gold: 500 }, mounts: full });
    expect(cmdOf(quickTurretIntent(m, config, 0, 0))).toEqual({ t: 'replaceTurret', side: 0, mount: 1, slot: 0 });
  });
});

describe('keyboard (A2.12)', () => {
  const m = withPowers(model({ me: { gold: 900, evolveReady: true, lastStand: 'armed' } }), 1_000_000, 1_000_000, 900);
  const key = (k: string, mm: HudModel = m) => keyIntent(k, mm, config, 0);

  it('maps every key of the controls table', () => {
    expect(cmdOf(key('1'))).toEqual({ t: 'train', side: 0, slot: 0 });
    expect(cmdOf(key('3'))).toEqual({ t: 'train', side: 0, slot: 2 });
    expect(key('Backspace')).toEqual({ k: 'deny', target: 'army' });
    expect(cmdOf(key('q'))).toEqual({ t: 'buildTurret', side: 0, mount: 0, slot: 0 });
    expect(cmdOf(key('B'))).toEqual({ t: 'buyMount', side: 0 });
    expect(key('t')).toEqual({ k: 'none' });
    expect(key('g')).toEqual({ k: 'council' });
    // 6 trains the sixth slot (A18.9); the fake plan leaves it empty.
    expect(key('6')).toEqual({ k: 'none' });
    expect(cmdOf(key('6', withCard(m, 5, { card: 'bonker', state: 'ready' })))).toEqual({ t: 'train', side: 0, slot: 5 });
    // 7 trains the seventh slot (A18.9, owner request 2026-10-07); 8 is free.
    expect(key('7')).toEqual({ k: 'none' });
    expect(cmdOf(key('7', withCard(m, 6, { card: 'bonker', state: 'ready' })))).toEqual({ t: 'train', side: 0, slot: 6 });
    expect(key('8')).toEqual({ k: 'none' });
    expect(cmdOf(key('e'))).toEqual({ t: 'evolve', side: 0 });
    expect(cmdOf(key(' '))).toEqual({ t: 'power', side: 0, slot: 'home' });
    expect(cmdOf(key('x'))).toEqual({ t: 'power', side: 0, slot: 'field' });
    expect(cmdOf(key('s'))).toEqual({ t: 'stance', side: 0, mode: 'hold' });
    expect(cmdOf(key('l'))).toEqual({ t: 'lastStand', side: 0 });
    expect(key('p')).toEqual({ k: 'pause' });
    expect(key('f')).toEqual({ k: 'speed' });
  });

  it('never pauses on Escape (it only closes the Council), ignores unknown keys and every key after the end', () => {
    expect(key('Escape')).toEqual({ k: 'close' });
    expect(key('y')).toEqual({ k: 'none' });
    // X without a Field power (a Home-only match) does nothing.
    expect(key('x', withPowers(m, 1_000_000, null))).toEqual({ k: 'none' });
    expect(key('1', { ...m, phase: 'ended' })).toEqual({ k: 'none' });
  });
});

describe('clock and warnings', () => {
  it('counts down to the Final Bell with Overdrive and Siege marks (Full War 5:30 / 7:30 / 9:30)', () => {
    const full = { ...fakeMatchConfig(), format: 'full' as const };
    const v = clockView(sampleHudModel(full, 0, { clockMs: 60_000 }));
    expect(v.text).toBe('8:30');
    expect(v.countdown).toBe(true);
    expect(v.marks).toEqual([
      { at: 330 / 570, kind: 'overdrive' },
      { at: 450 / 570, kind: 'siege' },
    ]);
    expect(v.nextPhase).toEqual({ kind: 'overdrive', inMs: 270_000 });
    expect(clockView(sampleHudModel(full, 0, { clockMs: 500_000 })).nextPhase).toEqual({ kind: 'finalBell', inMs: 70_000 });
  });

  it('says the next phase only in its last 30 s, and not while the Siege call shows (item 61, both stakes switch states)', () => {
    expect(NEXT_PHASE_LEAD_MS).toBe(30_000);
    expect(nextPhaseShown({ kind: 'overdrive', inMs: 270_000 })).toBeNull();
    expect(nextPhaseShown({ kind: 'overdrive', inMs: 30_001 })).toBeNull();
    expect(nextPhaseShown({ kind: 'overdrive', inMs: 30_000 })).toEqual({ kind: 'overdrive', inMs: 30_000 });
    expect(nextPhaseShown({ kind: 'overdrive', inMs: 4_000 })).toEqual({ kind: 'overdrive', inMs: 4_000 });
    // stakes switch off (no call ever) and on (the Siege call owns the line while it shows)
    expect(nextPhaseShown({ kind: 'siege', inMs: 12_000 }, false)).toEqual({ kind: 'siege', inMs: 12_000 });
    expect(nextPhaseShown({ kind: 'siege', inMs: 12_000 }, true)).toBeNull();
    // the call is about the Siege only: an Overdrive line still shows
    expect(nextPhaseShown({ kind: 'overdrive', inMs: 12_000 }, true)).toEqual({ kind: 'overdrive', inMs: 12_000 });
    // the Final Bell never had the line
    expect(nextPhaseShown({ kind: 'finalBell', inMs: 10_000 })).toBeNull();
    expect(nextPhaseShown(null)).toBeNull();
  });

  it('counts up without a Final Bell (tutorial)', () => {
    const v = clockView(model({ clockMs: 61_000, phaseMarks: { overdriveMs: null, siegeMs: null, finalBellMs: null } }));
    expect(v).toEqual({ text: '1:01', countdown: false, progress: null, marks: [], nextPhase: null });
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(599_001)).toBe('10:00');
  });

  it('pulses the low-HP vignette below 25% base HP while the match runs', () => {
    expect(lowHp(model({ me: { baseHpBp: 2499 } }))).toBe(true);
    expect(lowHp(model({ me: { baseHpBp: 2500 } }))).toBe(false);
    expect(lowHp(model({ me: { baseHpBp: 100 }, phase: 'ended' }))).toBe(false);
  });

  it('points a rejected command at the element that sends it', () => {
    expect(denyTargetFor('train')).toBe('army');
    expect(denyTargetFor('research')).toBe('council');
    expect(denyTargetFor('buildTurret')).toBe('mounts');
    expect(denyTargetFor('power')).toBe('power');
    expect(denyTargetFor('emote')).toBe('emote');
    expect(denyTargetFor('retreat')).toBeNull();
  });

  it('uses the team colours of the preset from the HUD side (A11)', () => {
    expect(hudTeamColors('default', 0)).toEqual({ me: '#2F7DF6', foe: '#F28A1E' });
    expect(hudTeamColors('blueYellow', 0)).toEqual({ me: '#2F7DF6', foe: '#F2C21E' });
    expect(hudTeamColors('highContrast', 1)).toEqual({ me: '#FF6A00', foe: '#1F5FD6' });
  });
});

describe('tap or hold by the events (REVIEW job 10: a late frame never eats a tap)', () => {
  it('a release within the long press is a tap, even when the hold timer already ran in a late frame', () => {
    expect(heldByEvents(1000, 1000 + LONG_PRESS_MS - 1, true)).toBe(false);
    expect(heldByEvents(1000, 1120, false)).toBe(false);
  });

  it('a release at or after the long press is a hold, even when the timer has not run yet', () => {
    expect(heldByEvents(1000, 1000 + LONG_PRESS_MS, false)).toBe(true);
    expect(heldByEvents(1000, 1700, true)).toBe(true);
  });

  it('without usable timestamps the timer decides', () => {
    expect(heldByEvents(0, 0, true)).toBe(true);
    expect(heldByEvents(0, 0, false)).toBe(false);
    expect(heldByEvents(2000, 1500, true)).toBe(true);
    expect(heldByEvents(Number.NaN, 1500, false)).toBe(false);
  });
});
