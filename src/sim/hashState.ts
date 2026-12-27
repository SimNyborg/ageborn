/**
 * FNV-1a 32-bit state hash (DESIGN B3 step 17, Replays). Every 20 ticks the hash goes into
 * `state.hashes`; a replay stores them and its final hash so verification can find the first
 * divergent second. The hash covers every field that can influence a later tick.
 */
import { Fnv1a } from '@/core';
import { hashDelayed } from './sig3aRules';
import type { SimStateRt } from './state';

export function hashState(s: SimStateRt): number {
  const h = new Fnv1a();
  h.int(s.tick).str(s.phase).int(s.nextId);
  for (const v of s.rng) h.int(v);
  if (s.outcome) h.int(s.outcome.winner ?? -1).str(s.outcome.reason).int(s.outcome.tick);
  for (const side of s.sides) {
    h.int(side.gold).int(side.xp).int(side.ageIndex).int(side.ascendUntil).int(side.pop).int(side.treasury);
    h.int(side.mountsOwned).int(side.powerPpm[0]).int(side.powerPpm[1]).int(side.powerRem[0]).int(side.powerRem[1]);
    h.int(side.powerLockoutUntil).int(side.mountSilencedUntil.length);
    for (const t of side.mountSilencedUntil) h.int(t);
    h.str(side.stance).int(side.stanceReadyTick).int(side.holdP).int(side.flagReadyTick);
    // A18.5.1: the owned picks (as a bitmask per 30 picks), the item in progress and its end tick.
    const r = side.research;
    let mask = 0;
    let base = 0;
    for (const i of [...r.owned].sort((a, b) => a - b)) {
      while (i >= base + 30) {
        h.int(mask);
        mask = 0;
        base += 30;
      }
      mask |= 1 << (i - base);
    }
    h.int(mask).int(r.cur).int(r.endTick).int(r.paid).int(side.markHp);
    h.int(side.baseHp).int(side.baseMaxHp).str(side.lastStand).bool(side.retreated).int(side.callStrikeReadyTick);
    h.int(side.emoteReadyTick).int(side.lastStandFireTick).int(side.played.length).int(side.fortReadyTick);
    // Lead a troop (queue item 28 prototype): hashed only once the side has led, so older states hash as before.
    const ld = side.lead;
    if (ld !== undefined) h.int(-71).int(ld.id).int(ld.dir).int(ld.ring).int(ld.strikeReadyTick).bool(ld.armed);
    // Miracle (queue item 12 prototype): hashed once used.
    if (side.miracleAge !== undefined) h.int(-122).int(side.miracleAge);
    // Signatures drop 3 (A18.17.18): the side's dive lockout, only in content with a dive.
    if (side.diveLockTick !== undefined) h.int(-84).int(side.diveLockTick);
    h.int(side.queue.length);
    for (const q of side.queue) h.str(q.card).int(q.progress).int(q.total).bool(q.waiting).int(q.paid);
    for (const t of side.turrets) {
      if (!t) {
        h.int(-1);
        continue;
      }
      h.str(t.card).int(t.level).str(t.state).int(t.readyTick);
      h.int(t.attack.targetId).int(t.attack.nextAttackTick).int(t.attack.lastAttackTick);
      // Turret paths (queue item 12 prototype): hashed only on a ranked turret.
      if (t.path) h.int(-121).int(t.path.rank).int(t.path.branch).int(t.path.rankPaid).int(t.path.refitUntil);
    }
  }
  h.int(s.units.length);
  for (const u of s.units) {
    h.int(u.id).int(u.side).str(u.card).int(u.level).int(u.x).int(u.hp).int(u.maxHp);
    h.int(u.shield).int(u.innateShield).str(u.mode).bool(u.summoned).int(u.lastDamageTick).int(u.leapEnd);
    h.int(u.lastEngagedTick).int(u.picks.length);
    for (const i of u.picks) h.int(i);
    for (const a of u.attacks) {
      h.int(a.targetId).int(a.impactTick).int(a.nextAttackTick).int(a.lastAttackTick).int(a.retargetTick);
      h.bool(a.firstHit).bool(a.bite);
      // Signatures (A18.17.13): hashed only where used, so older states hash as before.
      if (a.chargeSwing !== undefined) h.int(-12).bool(a.chargeSwing);
      if (a.wedgeSwing !== undefined) h.int(-21).bool(a.wedgeSwing);
      if (a.swings !== undefined) h.int(-11).int(a.swings).bool(a.shoveSwing === true);
      // Drop 2 (A18.17.17): Focus, on focus attacks only.
      if (a.focusStep !== undefined) h.int(-31).int(a.focusId ?? 0).int(a.focusStep).int(a.focusTick ?? 0);
      if (a.strikeSwing !== undefined) h.int(-72).bool(a.strikeSwing);
      if (a.cutSwing !== undefined) h.int(-92).bool(a.cutSwing);
    }
    if (u.runUp !== undefined) h.int(-13).int(u.runUp).int(u.stall ?? 0);
    if (u.squareUntil !== undefined) h.int(-22).int(u.squareUntil);
    // Drop 2 (A18.17.17): Rampage's kill count; a Burn's credit while the troop burns.
    if (u.kills !== undefined) h.int(-32).int(u.kills);
    const by = u.burnBy;
    if (by !== undefined) h.int(-33).int(by.id).str(by.card).str(by.kind).int(by.side).str(by.dmgType);
    // The formation grace (F1): hashed only while one runs.
    if (u.graceUntil !== undefined) h.int(-23).int(u.graceForm ?? 0).int(u.graceUntil);
    for (const st of u.statuses) h.str(st.kind).int(st.magnitudeBp).int(st.untilTick).int(st.amount);
    for (const t of u.timers) h.int(t);
    // The Legion's testudo (A18.17.6): hashed on legionaries only.
    const sh = u.testudo;
    if (sh !== undefined) h.int(-45).str(sh.phase).int(sh.since).int(sh.aimedTick).int(sh.relockTick);
    // Signatures drop 2 (A18.17.17): Tunnel, Backstep (with its hop) and Overrun, hashed on their troops only.
    if (u.tunnel !== undefined) h.int(-62).str(u.tunnel.phase).int(u.tunnel.untilTick);
    if (u.backstepTick !== undefined) h.int(-61).int(u.backstepTick).int(u.leapFrom).int(u.leapTo).int(u.leapStart);
    if (u.trampled !== undefined) {
      h.int(-63).int(u.trampled.length);
      for (const v of u.trampled) h.int(v);
    }
    // Signatures drop 3 (A18.17.18): the EMP switch's end, a diver's cooldown and locked point, on their troops only.
    if (u.coverOffUntil !== undefined) h.int(-81).int(u.coverOffUntil);
    if (u.diveReadyTick !== undefined) h.int(-82).int(u.diveReadyTick);
    const da = u.diveAt;
    if (da !== undefined) h.int(-83).int(da.x).int(da.tick);
    // The Samurai's First Cut (item15-samurai-age.md 4.2): on Draw troops only.
    const dr = u.draw;
    if (dr !== undefined) h.int(-91).str(dr.phase).int(dr.tick);
    // X0 M3: a summoner's live summons (hashed only when it has sent any, so older states hash as before).
    if (u.summons.length > 0) {
      h.int(-7).int(u.summons.length);
      for (const id of u.summons) h.int(id);
    }
    const f = u.fort;
    if (f) {
      // A16.14: every fort field can change a later tick.
      h.int(f.pad).str(f.kind).int(f.doneTick).bool(f.done).int(f.decayFromTick).int(f.campNextTick).int(f.multBp);
      h.int(f.silencedUntilTick).int(f.lastEnemyHitTick).int(f.lastEnemyHitBy).bool(u.decayed).int(f.levyIds.length);
      for (const id of f.levyIds) h.int(id);
      // Queue item 42: a Mint's purse (hashed only on Mints, so states without one hash as before).
      if (f.mintLeft !== undefined) h.int(-42).int(f.mintLeft).int(f.mintNextTick ?? 0);
    }
  }
  h.int(s.traps.length);
  for (const t of s.traps) h.int(t.id).int(t.side).str(t.card).int(t.pad).int(t.p).int(t.armTick).int(t.untilTick).int(t.charges).int(t.nextTick).int(t.multBp);
  h.int(s.projectiles.length);
  for (const p of s.projectiles) {
    h.int(p.pid).int(p.x).int(p.toX).int(p.impactTick).int(p.targetId).bool(p.miss).bool(p.tower);
    if (p.shove) h.int(-14).int(p.shoveKb);
    // Drop 2 (A18.17.17): a focus shot's multiplier, a rampaging shot's extra targets.
    if (p.focusBp !== undefined) h.int(-34).int(p.focusBp);
    if (p.extraTargets !== undefined) h.int(-35).int(p.extraTargets);
    if (p.strikeBp !== undefined) h.int(-73).int(p.strikeBp);
    // Turret paths and War Council III (queue item 12 prototype): what the shot carries.
    const sp = p.path;
    if (sp !== undefined) h.int(-123).int(sp.typeTags).int(sp.typeBp).int(sp.snare ? sp.snare.ticks : 0).int(sp.burn ? sp.burn.magnitudeBp : 0).int(sp.pierceBp).int(sp.vs2Bp).int(sp.structBp);
  }
  h.int(s.casts.length);
  for (const c of s.casts) {
    h.int(c.castId).int(c.side).str(c.slot).str(c.power).int(c.startTick).int(c.x).int(c.zone).int(c.nextIndex).int(c.levelBp).int(c.targetId);
    h.int(c.telegraphEnd).int(c.endTick).int(c.cost).int(c.areaMin).int(c.areaMax).bool(c.applied);
    // Hits and, for a stampede, each id's hit count (`maxHits`) and every runner's hit list.
    h.int(c.hitIds.length);
    for (const id of c.hitIds) h.int(id);
    h.int(c.hitCounts.length);
    for (const n of c.hitCounts) h.int(n);
    h.int(c.runnerHits.length);
    for (const r of c.runnerHits) {
      h.int(r.length);
      for (const id of r) h.int(id);
    }
  }
  // Signatures drop 3 (A18.17.18): the pending delayed impacts, only while one is pending (tag −85).
  if (s.delayed !== undefined && s.delayed.length > 0) hashDelayed(h.int(-85), s.delayed);
  return h.value;
}
