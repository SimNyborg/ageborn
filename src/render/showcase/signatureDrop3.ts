/**
 * The Info preview's drop-3 beats (A18.17.18): Fuse, Dive, the hardlight wall's EMP scene, the Heal variants and the
 * primed glint, split from `signature.ts` so they load with their drop (R4 follow-up D14). `signature.ts` loads this
 * module with `loadDrop3Beats` (a dynamic import) when the app's content carries a drop-3 card, and calls the
 * beats through {@link DROP3_BEATS}; a build whose drop is below 3 never downloads it. The beats are unchanged.
 *
 * Pure and deterministic over the compiled content (presentation only), like `signature.ts`.
 */
import type { CardId, CompiledContent, SignatureFamily, UnitDef } from '@/contracts';
import { attackBeats, ENTER_LU, flightMs, type Beat, type SigEvent, type TroopPlan } from './script';
import {
  abilityOf,
  ageTroops,
  COVER_BEHIND_LU,
  dist,
  dummyBack,
  DUMMY_CARD_ID,
  DUMMY_ID,
  ev,
  HERO_ID,
  HOLD_MS,
  PRIMED_ABILITIES,
  SHOOTER_ID,
  SIG_ALLY,
  SIG_FOE,
  sigTroop,
  VANISH_GAP_MS,
  type SigBeat,
  type SigHardlight,
  type SigShot,
  type SigTroop,
} from './signature';

/** Reduce motion: how long a fizzled charge stays on screen before the beat moves on (the dud's own fade is short). */
const REDUCE_DUD_HOLD_MS = 1100;

/** The family beat of a drop-3 family (`signature.ts`'s `familyBeat` hands these two over). */
function familyBeat(content: CompiledContent, def: UnitDef, family: 'fuse' | 'dive'): SigBeat | null {
  const a0 = def.attacks[0];
  switch (family) {
    case 'fuse': {
      const f = a0?.fuse;
      if (!a0 || !f) return null;
      // the charge sticks best to the age's tank (an armored or mech ground troop), else to the dummy
      const tank = ageTroops(content, def.age).find((u) => u.id !== def.id && !u.squad && !u.tags.includes('air') && u.tags.includes('armored') && u.tags.includes('mech') && u.size !== 'huge');
      return { k: 'fuse', delayMs: Math.min(2500, Math.max(1500, f.delayMs)), tank: tank ? sigTroop(content, tank, false) : null };
    }
    case 'dive': {
      const d = abilityOf(def, 'dive');
      if (!d) return null;
      return { k: 'dive', shape: d.shape, halfLu: Math.min(34, Math.max(22, d.halfLu)), telegraphMs: Math.min(2200, Math.max(1200, d.telegraphMs)), dmgType: d.dmgType, primed: def.signature?.primed === true };
    }
  }
}

/**
 * A drop-3 beat a card gets beside its family's (A18.17.18): a Heal variant's tag scene, or a primed card's bait,
 * when its family has no beat of its own. The UI's `signatureParts` applies the same two rules.
 */
function variantBeat(content: CompiledContent, def: UnitDef, family: SignatureFamily): SigBeat | null {
  const sig = def.signature;
  if (family === 'heal' && sig?.variant) {
    const h = abilityOf(def, 'heal');
    const tags = h?.tags ?? [];
    const allies = ageTroops(content, def.age).filter((u) => u.id !== def.id && !u.squad && !u.tags.includes('air') && u.attacks[0] !== undefined);
    const fits = tags.length > 0 ? allies.find((u) => u.tags.some((t) => tags.includes(t))) : allies[0];
    const other = tags.length > 0 ? allies.find((u) => !u.tags.some((t) => tags.includes(t))) : undefined;
    return { k: 'healVariant', variant: sig.variant, fits: fits?.id ?? null, other: other?.id ?? null, pulseMs: Math.min(900, Math.max(500, h?.pulseMs ?? 700)) };
  }
  if (sig?.primed) {
    const a = def.abilities.find((x) => PRIMED_ABILITIES.includes(x.kind));
    if (a?.kind === 'emp' || a?.kind === 'timeStop' || a?.kind === 'dive') {
      const status = a.kind === 'timeStop' ? (a.statuses?.[0] ?? null) : null;
      return { k: 'primed', ability: a.kind, status };
    }
  }
  return null;
}

/**
 * A hardlight wall's EMP scene: the age's EMP troop whose pulse switches hardlight off (drop 3), or null (the plain
 * Cover beat). The wall's time off is shown shorter than the sim's (3 s), like the stage's ranges.
 */
function hardlightShow(content: CompiledContent, def: UnitDef): SigHardlight | null {
  const emp = ageTroops(content, def.age).find((u) => u.id !== def.id && !u.squad && !u.tags.includes('air') && (abilityOf(u, 'emp')?.hardlightOffMs ?? 0) > 0);
  if (!emp) return null;
  const off = abilityOf(emp, 'emp')?.hardlightOffMs ?? 3000;
  return { emp: emp.id, offMs: Math.min(2000, Math.max(1500, Math.round(off * 0.6))) };
}

/** A dive's clump: two more dummies stand this far either side of the dummy's spot (lu), each readable on its own. */
const CLUMP_DX = 24;
/** A strafing plane flies on this far past the strip's end (lu). */
const STRAFE_PAST_LU = 16;
/** A strafe crosses its strip in this long, ms. */
const STRAFE_RUN_MS = 420;
/** A primed card's wave stands this far right of the bait (lu). */
const WAVE_DX = [20, 38] as const;
/** The hurt allies of a Heal variant stand this far right of the healer (lu): the passed one first. */
const HEAL_SPOTS: readonly { dx: number; y: number }[] = [
  { dx: 30, y: 10 },
  { dx: 60, y: -8 },
];

/**
 * A tank's drawn half length by its body (a hull reaches about 1.2 times its collision half past its centre), and
 * the dummy's own drawn front (lu).
 */
const TANK_DRAWN_K = 1.2;
const DUMMY_FRONT_LU = 14;
/** The tank's row: a step back in depth, so the bomber draws over its hull. */
const TANK_ROW = -8;

/** How far right of the dummy's spot a tank stands, so its drawn front is where the dummy's was (lu). */
function tankShift(t: SigTroop): number {
  return Math.max(0, Math.round(t.sizeLu * TANK_DRAWN_K) - DUMMY_FRONT_LU);
}

/** The span a tank needs right of the dummy's spot, less the stage's own margin for the dummy's back (lu). */
function tankSpan(t: SigTroop): number {
  return tankShift(t) + Math.round(t.sizeLu * TANK_DRAWN_K) - 14;
}

/** A `fuse` event (its `blastTick` an offset in ms from the beat, which the stage turns into its tick). */
function fuseEv(id: number, x: number, phase: 'stuck' | 'blast' | 'dud', inMs: number): SigEvent {
  return ev('fuse', { id, by: HERO_ID, phase, x: x * 1000, blastTick: inMs });
}

/**
 * Fuse: the age's tank rolls up where the dummy stood; the bomber's swing sticks a charge to it, the fuse burns for
 * its delay and the charge blows (a heavy blast). The second charge sticks too, but the thrower is stunned before it
 * blows, and it fizzles (a dud): the answer the caption teaches. Reduce motion: the tank stands in place (no roll), the
 * stuck charge, held, then the dud, held.
 */
function fuse(p: TroopPlan, b: Extract<SigBeat, { k: 'fuse' }>, beats: Beat[], t0: number, reduce: boolean): number {
  const L = p.layout;
  const a = p.attack;
  if (reduce || !a) {
    // a still needs no motion, so the tank stands where it would roll to: the beat still says "on hulls" (REVIEW-D3V
    // N1). The charge sticks, is held for the fuse, fizzles, and the dud is held long enough to be seen.
    const still = b.tank;
    const vid = still ? SIG_FOE : DUMMY_ID;
    const vx = still ? L.dummyX + tankShift(still) : L.dummyX;
    if (still) {
      beats.push({ at: t0, k: 'vanish', id: DUMMY_ID });
      beats.push({ at: t0, k: 'spawn', id: SIG_FOE, card: still.card, side: 1, x: vx, y: TANK_ROW, pop: false });
    }
    const stick = t0 + (still ? VANISH_GAP_MS : 0);
    beats.push({ at: stick, k: 'events', evs: [fuseEv(vid, vx, 'stuck', HOLD_MS)] });
    beats.push({ at: stick + HOLD_MS, k: 'events', evs: [fuseEv(vid, vx, 'dud', 0)] });
    const end = stick + HOLD_MS + REDUCE_DUD_HOLD_MS;
    if (!still) return end;
    beats.push({ at: end, k: 'vanish', id: SIG_FOE });
    beats.push({ at: end + VANISH_GAP_MS, k: 'spawn', id: DUMMY_ID, card: DUMMY_CARD_ID, side: 1, x: L.dummyX, pop: false });
    return end + VANISH_GAP_MS + 300;
  }
  let t = t0;
  let victim = DUMMY_ID;
  let vx = L.dummyX;
  const tank = b.tank;
  if (tank) {
    victim = SIG_FOE;
    vx = L.dummyX + tankShift(tank);
    const pace = Math.max(120, tank.pace);
    beats.push({ at: t, k: 'vanish', id: DUMMY_ID });
    beats.push({ at: t, k: 'spawn', id: SIG_FOE, card: tank.card, side: 1, x: vx + ENTER_LU, y: TANK_ROW, pop: false });
    beats.push({ at: t + 60, k: 'walk', id: SIG_FOE, toX: vx, speed: pace });
    t += 60 + flightMs(ENTER_LU, pace) + 250;
  }
  const reach = Math.abs(vx - L.heroX);
  // the throw that blows: the charge sticks with the swing's hit (its batch), and blows after the delay
  const r1 = attackBeats(a, HERO_ID, victim, p.card, reach, t);
  for (const x of r1.beats) if (x.k === 'hit') x.then = [fuseEv(victim, vx, 'stuck', b.delayMs)];
  beats.push(...r1.beats);
  const blast = r1.impact + b.delayMs;
  beats.push({ at: blast, k: 'events', evs: [fuseEv(victim, vx, 'blast', 0)] });
  beats.push({ at: blast, k: 'hit', target: victim, source: HERO_ID, card: p.card, dmgType: 'blast', heavy: true, by: 'ability' });
  // the second throw (wound up as the first blows) sticks too; the thrower is stunned before it blows, and it fizzles
  const r2 = attackBeats(a, HERO_ID, victim, p.card, reach, Math.max(r1.end, blast + 300 - a.windupMs));
  for (const x of r2.beats) if (x.k === 'hit') x.then = [fuseEv(victim, vx, 'stuck', b.delayMs)];
  beats.push(...r2.beats);
  const stun = r2.impact + Math.round(b.delayMs * 0.35);
  const dud = r2.impact + b.delayMs;
  beats.push({ at: stun, k: 'status', id: HERO_ID, status: 'stun', ms: dud - stun + 400, frozen: false });
  beats.push({ at: dud, k: 'events', evs: [fuseEv(victim, vx, 'dud', 0)] });
  const end = Math.max(r2.end, dud + 450);
  if (!tank) return end + 300;
  beats.push({ at: end, k: 'vanish', id: SIG_FOE });
  return dummyBack(p, beats, end, L.dummyX, 90) + 250;
}

/**
 * Dive: two more dummies join the dummy in a held clump; the shadow marks them (the strip for a strafe), the plane
 * dives to the point over its telegraph and the bomb lands on all three (the strafe runs through the strip, left to
 * right), then it climbs back to its place. A primed diver glints first and goes dark as it locks on (its cycle is
 * spent). Reduce motion: the clump under the shadow, held, and the strike, where it stands.
 */
function dive(p: TroopPlan, b: Extract<SigBeat, { k: 'dive' }>, beats: Beat[], t0: number, reduce: boolean): number {
  const L = p.layout;
  const px = L.dummyX;
  const spread = Math.min(b.halfLu - 6, CLUMP_DX);
  const extra = [
    { id: SIG_FOE, x: px - spread, y: 7 },
    { id: SIG_FOE + 1, x: px + spread, y: -7 },
  ];
  const glint = (on: boolean): SigEvent => ev('primed', { id: HERO_ID, on });
  const mark = (phase: 'telegraph' | 'strike', inMs: number): SigEvent => ev('dive', { id: HERO_ID, phase, shape: b.shape, x: px * 1000, halfLu: b.halfLu, impactTick: inMs });
  if (b.primed) beats.push({ at: t0, k: 'events', evs: [glint(true)] });
  let t = t0;
  if (reduce) {
    for (const d of extra) beats.push({ at: t, k: 'spawn', id: d.id, card: DUMMY_CARD_ID, side: 1, x: d.x, y: d.y, pop: false });
    t += 400;
    beats.push({ at: t, k: 'events', evs: [mark('telegraph', HOLD_MS), ...(b.primed ? [glint(false)] : [])] });
    t += HOLD_MS;
    beats.push({ at: t, k: 'events', evs: [mark('strike', 0)] });
    for (const d of extra) beats.push({ at: t + 500, k: 'vanish', id: d.id });
    return t + 800;
  }
  extra.forEach((d, i) => {
    beats.push({ at: t + i * 140, k: 'spawn', id: d.id, card: DUMMY_CARD_ID, side: 1, x: d.x + ENTER_LU, y: d.y, pop: false });
    beats.push({ at: t + i * 140 + 60, k: 'walk', id: d.id, toX: d.x, speed: 110 });
  });
  t += 140 + 60 + flightMs(ENTER_LU + spread, 110) + 250;
  if (b.primed) t += 250;
  // the lock: the shadow (or strip) on the clump, and the plane's dive to the point over the telegraph
  beats.push({ at: t, k: 'events', evs: [mark('telegraph', b.telegraphMs), ...(b.primed ? [glint(false)] : [])] });
  const ids = [{ id: DUMMY_ID, x: px }, ...extra];
  const impact = t + b.telegraphMs;
  const strafe = b.shape === 'strafe';
  const from = strafe ? px - b.halfLu : px;
  beats.push({ at: t + 200, k: 'walk', id: HERO_ID, toX: from, speed: Math.max(40, Math.round(((from - L.heroX) * 1000) / Math.max(1, b.telegraphMs - 200))) });
  beats.push({ at: impact, k: 'events', evs: [mark('strike', 0)] });
  let after = impact;
  if (strafe) {
    // the strafe runs left to right through the strip and hits each in its path as it passes
    const speed = Math.round((2 * b.halfLu * 1000) / STRAFE_RUN_MS);
    beats.push({ at: impact, k: 'walk', id: HERO_ID, toX: px + b.halfLu + STRAFE_PAST_LU, speed });
    for (const d of [...ids].sort((x, y) => x.x - y.x)) beats.push({ at: impact + flightMs(d.x - from, speed), k: 'hit', target: d.id, source: HERO_ID, card: p.card, dmgType: b.dmgType, heavy: false, by: 'ability' });
    after = impact + flightMs(2 * b.halfLu + STRAFE_PAST_LU, speed);
  } else {
    for (const d of ids) beats.push({ at: impact, k: 'hit', target: d.id, source: HERO_ID, card: p.card, dmgType: b.dmgType, heavy: true, by: 'ability' });
  }
  // the plane climbs back to its place, and the clump breaks up
  const back = after + 450;
  const home = Math.abs((strafe ? px + b.halfLu + STRAFE_PAST_LU : px) - L.heroX);
  const pace = Math.max(70, p.groundSpeed);
  beats.push({ at: back, k: 'walk', id: HERO_ID, toX: L.heroX, speed: pace });
  extra.forEach((d, i) => beats.push({ at: back + 150 + i * 90, k: 'vanish', id: d.id }));
  return Math.max(back + flightMs(home, pace), back + 150 + extra.length * 90 + VANISH_GAP_MS) + 250;
}

/**
 * The hardlight wall's EMP scene, after the Cover beat's glances: the age's EMP troop walks up and pulses (its ring);
 * the wall flickers off, two shots pass it and hit the dummy it covered, and when its time is up it comes back on and
 * the next shot glances again. Returns when the scene is over.
 */
function hardlightScene(p: TroopPlan, shot: SigShot, h: SigHardlight, beats: Beat[], t0: number): number {
  const L = p.layout;
  const ex = L.dummyX;
  let t = t0;
  beats.push({ at: t, k: 'spawn', id: SIG_FOE, card: h.emp, side: 1, x: ex + ENTER_LU, pop: false });
  beats.push({ at: t + 60, k: 'walk', id: SIG_FOE, toX: ex, speed: 120 });
  t += 60 + flightMs(ENTER_LU, 120) + 150;
  beats.push({ at: t, k: 'events', evs: [ev('abilityUsed', { id: SIG_FOE, ability: 'emp' }), ev('hardlight', { id: HERO_ID, on: false, by: SIG_FOE, untilTick: h.offMs })] });
  const travel = flightMs(ENTER_LU + Math.abs(L.heroX) + 40 + COVER_BEHIND_LU, shot.speed);
  // the shots pass the dark wall and hit the dummy behind it (as many as land before it is back on)
  const passes = [t + 120, t + 120 + 320].filter((at) => at + travel < t + h.offMs - 60);
  for (const at of passes) {
    beats.push({ at, k: 'shot', from: SHOOTER_ID, target: SIG_ALLY, index: 0, visualId: shot.visualId, travelMs: travel, arc: false });
    beats.push({ at: at + travel, k: 'hit', target: SIG_ALLY, source: SHOOTER_ID, card: shot.card, dmgType: shot.dmgType, heavy: false, by: 'unit' });
  }
  const on = t + h.offMs;
  beats.push({ at: on, k: 'events', evs: [ev('hardlight', { id: HERO_ID, on: true })] });
  beats.push({ at: on + 150, k: 'vanish', id: SIG_FOE });
  const fire = on + 120;
  beats.push({ at: fire, k: 'shot', from: SHOOTER_ID, target: HERO_ID, index: 0, visualId: shot.visualId, travelMs: travel, arc: false });
  beats.push({ at: fire + travel, k: 'hit', target: HERO_ID, source: SHOOTER_ID, card: shot.card, dmgType: shot.dmgType, heavy: false, by: 'unit', glance: { by: HERO_ID, kind: 'cover', covered: SIG_ALLY } });
  return fire + travel + 500;
}

/** The hardlight wall in Reduce motion: off (the EMP's switch), held, and on again. */
function hardlightHold(h: SigHardlight, beats: Beat[], t0: number): number {
  beats.push({ at: t0, k: 'events', evs: [ev('hardlight', { id: HERO_ID, on: false, untilTick: h.offMs + HOLD_MS })] });
  beats.push({ at: t0 + HOLD_MS, k: 'events', evs: [ev('hardlight', { id: HERO_ID, on: true })] });
  return t0 + HOLD_MS + 300;
}

/**
 * A Heal variant (the Repair Drone's `repair`, the Bio-Weaver's `mend`): the dummy steps off and two hurt allies
 * stand ahead of the healer, one its tags skip and one they fit; it moves past the first and mends the second, pulse
 * by pulse. Reduce motion: the allies in place and one pulse on the one it fits.
 */
function healVariant(p: TroopPlan, b: Extract<SigBeat, { k: 'healVariant' }>, beats: Beat[], t0: number, reduce: boolean): number {
  const L = p.layout;
  const cast = [b.other, b.fits].map((card, i) => (card ? { id: SIG_ALLY + i, card, x: L.heroX + HEAL_SPOTS[i]!.dx, y: HEAL_SPOTS[i]!.y } : null)).filter((x): x is { id: number; card: CardId; x: number; y: number } => x !== null);
  const fits = b.fits ? SIG_ALLY + 1 : null;
  beats.push({ at: t0, k: 'vanish', id: DUMMY_ID });
  let t = t0 + VANISH_GAP_MS;
  if (reduce) {
    for (const c of cast) beats.push({ at: t, k: 'spawn', id: c.id, card: c.card, side: 0, x: c.x, y: c.y, pop: false });
    if (fits !== null) beats.push({ at: t + 400, k: 'heal', id: fits });
    t += 400 + HOLD_MS;
    for (const c of cast) beats.push({ at: t, k: 'vanish', id: c.id });
    return t + 300;
  }
  cast.forEach((c, i) => {
    beats.push({ at: t + i * 120, k: 'spawn', id: c.id, card: c.card, side: 0, x: c.x + 50, y: c.y, pop: true });
    beats.push({ at: t + i * 120 + 160, k: 'walk', id: c.id, toX: c.x, speed: 90 });
  });
  t += 120 + 160 + flightMs(50, 90) + 150;
  // both are hurt: a shot of the unseen marksman each
  if (p.foe.by === 'shot') {
    for (const c of cast) {
      const r = attackBeats(p.foe.attack, SHOOTER_ID, c.id, p.foe.card, ENTER_LU + 40, t, { skipStart: true });
      beats.push(...r.beats);
      t = Math.max(t, r.impact);
    }
  }
  t += 300;
  if (fits === null) return t + HOLD_MS;
  // the healer moves past the one its tags skip and stops at the one they fit
  const stop = L.heroX + HEAL_SPOTS[1]!.dx - Math.round(p.sizeLu * 0.6) - 4;
  const pace = Math.max(60, p.groundSpeed);
  beats.push({ at: t, k: 'walk', id: HERO_ID, toX: stop, speed: pace });
  t += flightMs(stop - L.heroX, pace) + 150;
  for (let i = 0; i < 3; i++) beats.push({ at: t + i * b.pulseMs, k: 'heal', id: fits });
  t += 2 * b.pulseMs + 600;
  beats.push({ at: t, k: 'walk', id: HERO_ID, toX: L.heroX, speed: pace });
  cast.forEach((c, i) => beats.push({ at: t + 100 + i * 90, k: 'vanish', id: c.id }));
  const home = t + flightMs(stop - L.heroX, pace);
  return Math.max(dummyBack(p, beats, t + 100 + cast.length * 90 + VANISH_GAP_MS), home) + 250;
}

/**
 * Primed (A18.17.18): the glint says the cycle is ready; a lone bait walks in and the cycle (the EMP's ring, the
 * pulse) is spent on it, and the glint goes dark; the wave behind it walks in safe while the card is spent, and the
 * card's own blow takes the bait. Reduce motion: the glint, held, then dark.
 */
function primedBait(p: TroopPlan, b: Extract<SigBeat, { k: 'primed' }>, beats: Beat[], t0: number, reduce: boolean): number {
  const L = p.layout;
  const glint = (on: boolean): SigEvent => ev('primed', { id: HERO_ID, on });
  beats.push({ at: t0, k: 'events', evs: [glint(true)] });
  if (reduce) {
    beats.push({ at: t0 + HOLD_MS, k: 'events', evs: [glint(false)] });
    return t0 + HOLD_MS + 300;
  }
  const bait = SIG_FOE;
  beats.push({ at: t0, k: 'vanish', id: DUMMY_ID });
  const go = t0 + VANISH_GAP_MS;
  beats.push({ at: go, k: 'spawn', id: bait, card: DUMMY_CARD_ID, side: 1, x: L.dummyX + ENTER_LU, pop: false });
  beats.push({ at: go + 60, k: 'walk', id: bait, toX: L.dummyX, speed: 100 });
  const cycle = go + 60 + flightMs(ENTER_LU, 100) + 200;
  const hit: SigEvent[] = b.status ? [ev('statusApplied', { id: bait, kind: b.status.kind, ms: Math.min(2400, b.status.durationMs), frozen: false })] : [];
  beats.push({ at: cycle, k: 'ability', id: HERO_ID, ability: b.ability });
  beats.push({ at: cycle, k: 'events', evs: [glint(false), ...hit] });
  // the wave walks in behind the bait while the card is spent
  const wave = cycle + 300;
  const back = dummyBack(p, beats, wave, L.dummyX + WAVE_DX[0], 80);
  beats.push({ at: wave + 90, k: 'spawn', id: SIG_FOE + 1, card: DUMMY_CARD_ID, side: 1, x: L.dummyX + WAVE_DX[1] + ENTER_LU, y: -9, pop: false });
  beats.push({ at: wave + 150, k: 'walk', id: SIG_FOE + 1, toX: L.dummyX + WAVE_DX[1], speed: 80 });
  let end = Math.max(back, wave + 150 + flightMs(ENTER_LU, 80));
  const a = p.attack;
  if (a) {
    const r = attackBeats(a, HERO_ID, bait, p.card, dist(p), cycle + 450);
    beats.push(...r.beats);
    beats.push({ at: r.impact + 1, k: 'die', id: bait, killer: HERO_ID });
    // (its KO plays out before the scene clears)
    end = Math.max(end, r.end, r.impact + 1400);
  } else {
    beats.push({ at: end, k: 'vanish', id: bait });
  }
  // the scene clears: the wave's second leaves and the dummy steps up to its spot
  beats.push({ at: end + 250, k: 'vanish', id: SIG_FOE + 1 });
  if (a) beats.push({ at: end + 250, k: 'vanish', id: bait });
  beats.push({ at: end + 250, k: 'walk', id: DUMMY_ID, toX: L.dummyX, speed: 62 });
  return end + 250 + flightMs(WAVE_DX[0], 62) + 300;
}

/** The world span's right end a drop-3 beat needs (lu), or null for a beat that keeps the usual one. */
function maxX(L: TroopPlan['layout'], beat: SigBeat): number | null {
  if (beat.k === 'fuse' && beat.tank) return L.dummyX + tankSpan(beat.tank);
  if (beat.k === 'dive') return L.dummyX + (beat.shape === 'strafe' ? beat.halfLu + STRAFE_PAST_LU : CLUMP_DX);
  if (beat.k === 'primed') return L.dummyX + WAVE_DX[1];
  return null;
}

/** Drop 3's beats as `signature.ts` calls them. */
export const DROP3_BEATS = {
  familyBeat,
  variantBeat,
  hardlightShow,
  maxX,
  fuse,
  dive,
  hardlightScene,
  hardlightHold,
  healVariant,
  primedBait,
};

export type Drop3Beats = typeof DROP3_BEATS;
