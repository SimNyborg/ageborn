/**
 * The bots' lead driver (queue item 28 prototype; `docs/design-history/item28-unit-control.md` 6.8).
 *
 * Same commands as a person and the same delayed observation. A lead starts only at one of the brain's normal
 * decisions, when a play this tier knows applies; from then the driver re-reads the observation every `stepTicks`
 * and sends at most one lead command per step. Human limits: a command waits `reactTicks` plus a seeded 0 to half
 * of it after the (already delayed) observation that called for it; a direction is held at least 300 ms plus a
 * seeded 0-100 ms; lead commands draw on their own budget (`actionsPer10s`); the controller slows its macro
 * decisions ×1.25 while a lead runs. It is inert in a match that does not allow leading (`Observation.me.lead` is absent): no command, no RNG draw.
 *
 * Plays (public information only; the prototype's set, see the report for what is cut):
 * - First try (0-II): now and then a random troop forward, Strike on reload, rejoin after a few seconds.
 * - Strike (III+): a troop in contact with an enemy worth 150+ (or a Legendary, or a charging troop): stand, Strike,
 *   rejoin after the swing.
 * - Save (III+): a troop worth 150+ at 30% HP or less, in contact, with an own troop within 150 lu behind it: walk
 *   it back until no enemy is within 120 lu centre to centre (about 70 lu between bodies), stand, rejoin after 6 s
 *   or when the ring runs low. Cut from 6.8: "a healer within 200 lu or turret cover" (the report lists it).
 * - Lead the push (V+): while Charging, the side's best Heavy, Epic or Legendary behind the front walks through to the
 *   contact and strikes on reload; it rejoins at 40% HP or when the ring runs low.
 * - Dodge (V+): an enemy telegraph whose zone holds an own troop worth 150+ that can walk out before the impact.
 */
import type { Command, LeadDir, Observation, Side } from '@/contracts';
import { BP, MILLI, TICK_MS, randInt, type Sfc32State } from '@/core';
import type { CardBook, UnitCard } from './book';

type Play = 'try' | 'strike' | 'save' | 'push' | 'dodge';

/** One tier's lead column (6.8), in ticks. */
export interface LeadParams {
  plays: readonly Play[];
  reactTicks: number;
  stepTicks: number;
  actionsPer10s: number;
  /** ± ticks on a timed strike (0 = on reload). */
  strikeJitter: number;
  timed: boolean;
}

interface Row {
  tier: number;
  react: number;
  step: number;
  actions: number;
  jitter: number;
}

/** The 6.8 table (ms); in-between tiers interpolate. */
const ROWS: readonly Row[] = [
  { tier: 0, react: 400, step: 500, actions: 2, jitter: 0 },
  { tier: 3, react: 300, step: 400, actions: 4, jitter: 0 },
  { tier: 5, react: 220, step: 300, actions: 6, jitter: 150 },
  { tier: 7, react: 150, step: 300, actions: 8, jitter: 100 },
  { tier: 10, react: 100, step: 250, actions: 10, jitter: 60 },
];

const ms = (v: number): number => Math.max(1, Math.trunc((v + 25) / TICK_MS));
const TEN_S = 200;
/** The shortest hold of a direction, ticks (300 ms), plus a seeded 0-2 ticks. */
const HOLD_TICKS = 6;
const VALUE_BAR = 150;

/** The lead column for a tier (0-10, may be fractional). */
export function leadParams(tier: number): LeadParams {
  const t = Math.max(0, Math.min(1000, Math.round((Number.isFinite(tier) ? tier : 0) * 100)));
  let lo = ROWS[0] as Row;
  for (const r of ROWS) if (r.tier * 100 <= t) lo = r;
  const hi = ROWS.find((r) => r.tier * 100 >= t) ?? lo;
  const lerp = (a: number, b: number): number => (hi.tier === lo.tier ? a : a + Math.trunc(((b - a) * (t - lo.tier * 100)) / ((hi.tier - lo.tier) * 100)));
  const plays: Play[] = t < 300 ? ['try'] : t < 500 ? ['strike', 'save'] : ['dodge', 'save', 'push', 'strike'];
  return {
    plays,
    reactTicks: ms(lerp(lo.react, hi.react)),
    stepTicks: ms(lerp(lo.step, hi.step)),
    actionsPer10s: Math.max(1, lerp(lo.actions, hi.actions)),
    strikeJitter: Math.trunc(lerp(lo.jitter, hi.jitter) / TICK_MS),
    timed: t >= 500,
  };
}

type ObsUnit = Observation['units'][number];

interface Run {
  play: Play;
  id: number;
  /** The tick the play began (its lead command was issued). */
  since: number;
  /** For a dodge: the impact tick, and the direction out of the zone. */
  until: number;
  out: LeadDir;
  /** A strike was armed during this run (the play may rejoin after its swing). */
  struck: boolean;
  /** Tick the armed strike was seen used (0 = not yet). */
  usedAt: number;
}

interface Pending {
  at: number;
  cmd: Command;
}

export class LeadDriver {
  readonly params: LeadParams;
  private run: Run | null = null;
  private pending: Pending | null = null;
  private nextStep = 0;
  private dirSince = -1000;
  private holdFor = HOLD_TICKS;
  private dir: LeadDir = 0;
  private wasArmed = false;
  private readonly sent: number[] = [];
  private strikeAt = 0;
  /** No new command before this tick: the last one must show in the (delayed) observation first. */
  private quietUntil = 0;

  constructor(
    private readonly book: CardBook,
    private readonly side: Side,
    tier: number,
    private readonly rng: Sfc32State,
    /** The controller's snapshot delay: a command shows in the observation this much after it runs. */
    private readonly delayTicks: number,
  ) {
    this.params = leadParams(tier);
  }

  /** A lead runs (the controller slows its macro decisions by a quarter meanwhile). */
  get leading(): boolean {
    return this.run !== null;
  }

  /**
   * One tick of the driver. `decision`: the brain decides on this tick (a new lead may start only then). Returns
   * at most one lead command.
   */
  step(obs: Observation, now: number, decision: boolean): Command[] {
    const lead = obs.me.lead;
    if (!lead) return [];
    while (this.sent.length > 0 && (this.sent[0] as number) <= now - TEN_S) this.sent.shift();
    // A pending command waits out the reaction time, then goes if it still makes sense.
    if (this.pending && now >= this.pending.at) {
      const p = this.pending;
      this.pending = null;
      if (this.valid(p.cmd, obs)) return [this.send(p.cmd, now)];
    }
    if (this.pending || now < this.quietUntil) return [];
    // Our lead ended without us (the ring ran out, the troop died): forget the run.
    if (this.run && (!lead.led || lead.led.id !== this.run.id) && now > this.run.since + this.params.reactTicks + (this.params.reactTicks >> 1) + this.delayTicks + 4) this.endRun();
    if (lead.led && lead.led.armed) this.wasArmed = true;
    if (this.run && this.wasArmed && lead.led && !lead.led.armed && this.run.usedAt === 0) this.run.usedAt = now;
    if (now < this.nextStep && !decision) return [];
    this.nextStep = now + this.params.stepTicks;
    if (this.sent.length >= this.params.actionsPer10s) return [];
    const cmd = this.run ? this.continueRun(obs, now) : decision ? this.startRun(obs, now) : null;
    // The reaction: `reactTicks` plus a seeded 0 to half of it (never below `reactTicks`).
    if (cmd) this.pending = { at: now + this.params.reactTicks + randInt(this.rng, (this.params.reactTicks >> 1) + 1), cmd };
    return [];
  }

  private send(c: Command, now: number): Command {
    this.sent.push(now);
    this.quietUntil = now + this.delayTicks + 2;
    if (c.t === 'leadMove') {
      this.dir = c.dir;
      this.dirSince = now;
      this.holdFor = HOLD_TICKS + randInt(this.rng, 3);
    }
    if (c.t === 'lead') {
      this.dir = 0;
      this.dirSince = now;
      this.wasArmed = false;
    }
    if (c.t === 'leadEnd') this.endRun();
    return c;
  }

  private endRun(): void {
    this.run = null;
    this.dir = 0;
    this.wasArmed = false;
  }

  /** Is a command still legal on this (delayed) observation? Never sends what the sim would reject. */
  private valid(c: Command, obs: Observation): boolean {
    const lead = obs.me.lead;
    if (!lead) return false;
    switch (c.t) {
      case 'lead': {
        const u = obs.units.find((x) => x.id === c.id);
        if (!u || u.side !== this.side || !this.leadable(u)) {
          this.run = null;
          return false;
        }
        if (lead.led?.id === c.id) return false;
        return lead.led !== null || lead.ringMs >= lead.startMinMs;
      }
      case 'leadMove':
        return lead.led !== null && lead.led.dir !== c.dir;
      case 'leadStrike':
        return lead.led !== null && !lead.led.armed && lead.strikeInMs === 0;
      case 'leadEnd':
        return lead.led !== null;
      default:
        return false;
    }
  }

  private card(u: ObsUnit): UnitCard | undefined {
    return this.book.units[u.card];
  }

  private value(u: ObsUnit): number {
    return this.card(u)?.memberValue ?? 0;
  }

  private leadable(u: ObsUnit): boolean {
    const c = this.card(u);
    return !u.air && u.fort === undefined && !u.burrowed && c !== undefined && !c.levy && u.hp > 0;
  }

  /** The nearest enemy (non-fort) ahead or level, as [unit, centre distance mlu], or null. */
  private nearestFoe(obs: Observation, u: ObsUnit): [ObsUnit, number] | null {
    let best: ObsUnit | null = null;
    let bd = 0;
    for (const e of obs.units) {
      if (e.side === this.side || e.fort !== undefined || e.air) continue;
      const d = Math.abs(e.p - u.p);
      if (!best || d < bd) {
        best = e;
        bd = d;
      }
    }
    return best ? [best, bd] : null;
  }

  /** In contact: an enemy within the troop's reach plus 40 lu of bodies. */
  private inContact(obs: Observation, u: ObsUnit): ObsUnit | null {
    const f = this.nearestFoe(obs, u);
    const reach = (this.card(u)?.range ?? 0) + 40 * MILLI;
    return f && f[1] <= reach ? f[0] : null;
  }

  private canStart(obs: Observation): boolean {
    const l = obs.me.lead;
    return l !== null && l !== undefined && l.led === null && l.ringMs >= l.startMinMs;
  }

  private begin(play: Play, u: ObsUnit, now: number, extra: Partial<Run> = {}): Command {
    this.run = { play, id: u.id, since: now, until: 0, out: 0, struck: false, usedAt: 0, ...extra };
    this.strikeAt = 0;
    return { t: 'lead', side: this.side, id: u.id };
  }

  /** At a brain decision: does a play this tier knows apply? */
  private startRun(obs: Observation, now: number): Command | null {
    if (!this.canStart(obs)) return null;
    const mine = obs.units.filter((u) => u.side === this.side && this.leadable(u));
    if (mine.length === 0) return null;
    for (const play of this.params.plays) {
      switch (play) {
        case 'try': {
          // A person trying the new toy: about one full ring in three.
          const l = obs.me.lead;
          if (!l || l.ringMs < l.ringMaxMs || randInt(this.rng, 30) !== 0) break;
          const u = mine[randInt(this.rng, mine.length)] as ObsUnit;
          return this.begin('try', u, now);
        }
        case 'dodge': {
          for (const t of obs.telegraphs) {
            if (t.side === this.side || t.zone <= 0) continue;
            const half = t.zone >> 1;
            const left = t.impactTick - now - this.params.reactTicks;
            if (left <= 0) continue;
            let best: ObsUnit | null = null;
            for (const u of mine) {
              if (this.value(u) < VALUE_BAR || Math.abs(u.p - t.p) > half) continue;
              // Walking back at the lead's back pace (a share of its pace), out by the near (own) edge; mlu per tick.
              const backBp = obs.me.lead?.backBp ?? 0;
              const pace = Math.trunc(((this.card(u)?.speed ?? 0) * MILLI * backBp) / BP / (1000 / TICK_MS));
              const need = u.p - (t.p - half) + 30 * MILLI;
              if (pace <= 0 || need > pace * left) continue;
              if (!best || this.value(u) > this.value(best)) best = u;
            }
            if (best) return this.begin('dodge', best, now, { until: t.impactTick, out: -1 });
          }
          break;
        }
        case 'save': {
          for (const u of mine) {
            if (this.value(u) < VALUE_BAR || u.maxHp <= 0 || u.hp * 10 > u.maxHp * 3 || !this.inContact(obs, u)) continue;
            const cover = mine.some((o) => o.id !== u.id && o.p < u.p && o.p > u.p - 150 * MILLI);
            if (cover) return this.begin('save', u, now);
          }
          break;
        }
        case 'push': {
          if (obs.me.stance !== 'charge') break;
          const front = mine.reduce((a, b) => (b.p > a.p ? b : a));
          let best: ObsUnit | null = null;
          for (const u of mine) {
            const c = this.card(u);
            if (!c || u.id === front.id || !(c.group === 'heavy' || c.epic || c.legendary)) continue;
            if (u.hp * 10 < u.maxHp * 6 || front.p - u.p < 40 * MILLI) continue;
            if (!best || this.value(u) > this.value(best)) best = u;
          }
          const f = best ? this.nearestFoe(obs, front) : null;
          if (best && f && f[1] <= 250 * MILLI) return this.begin('push', best, now);
          break;
        }
        case 'strike': {
          const l = obs.me.lead;
          if (!l || l.strikeInMs > 0) break;
          for (const u of mine) {
            const foe = this.inContact(obs, u);
            if (!foe) continue;
            const fc = this.card(foe);
            if (this.value(foe) >= VALUE_BAR || fc?.legendary || foe.charging) return this.begin('strike', u, now);
          }
          break;
        }
      }
    }
    return null;
  }

  /** May the walk direction change now (the 300 ms hold)? */
  private canTurn(now: number): boolean {
    return now - this.dirSince >= this.holdFor;
  }

  private move(dir: LeadDir, now: number): Command | null {
    if (this.dir === dir || !this.canTurn(now)) return null;
    return { t: 'leadMove', side: this.side, dir };
  }

  private rejoin(): Command {
    return { t: 'leadEnd', side: this.side };
  }

  /** Strike when ready: on reload (III-IV), or timed with a seeded jitter while in contact (V+). */
  private strike(obs: Observation, u: ObsUnit, now: number): Command | null {
    const l = obs.me.lead;
    if (!l || !l.led || l.led.armed || l.strikeInMs > 0) return null;
    if (this.params.timed) {
      if (!this.inContact(obs, u)) return null;
      if (this.strikeAt === 0) this.strikeAt = now + randInt(this.rng, this.params.strikeJitter * 2 + 1);
      if (now < this.strikeAt) return null;
    }
    this.strikeAt = 0;
    if (this.run) this.run.struck = true;
    return { t: 'leadStrike', side: this.side };
  }

  private continueRun(obs: Observation, now: number): Command | null {
    const run = this.run as Run;
    const l = obs.me.lead;
    if (!l) return null;
    // The lead command is still in flight (the reaction time plus the snapshot delay).
    if (!l.led || l.led.id !== run.id) return null;
    const u = obs.units.find((x) => x.id === run.id);
    if (!u) return null;
    const ringLow = l.ringMs < 2000;
    const age = now - run.since;
    switch (run.play) {
      case 'try': {
        if (age > 120 || ringLow) return this.rejoin();
        return this.move(1, now) ?? this.strike(obs, u, now);
      }
      case 'strike': {
        if ((run.usedAt > 0 && now - run.usedAt >= 12) || age > 100 || ringLow) return this.rejoin();
        if (!this.inContact(obs, u) && age > 30) return this.rejoin();
        return this.strike(obs, u, now);
      }
      case 'save': {
        if (ringLow || age > 200) return this.rejoin();
        const f = this.nearestFoe(obs, u);
        const clear = !f || f[1] > 120 * MILLI;
        if (!clear) return this.move(-1, now);
        return this.move(0, now) ?? (age > 120 ? this.rejoin() : null);
      }
      case 'push': {
        if (ringLow || u.hp * 10 < u.maxHp * 4 || age > 240) return this.rejoin();
        if (this.inContact(obs, u)) return this.move(0, now) ?? this.strike(obs, u, now);
        return this.move(1, now);
      }
      case 'dodge': {
        if (now > run.until + 4 || ringLow) return this.rejoin();
        return this.move(run.out, now);
      }
    }
    return null;
  }
}
