/**
 * The scripted proxies' lead habits (queue item 28 prototype; `docs/design-history/item28-unit-control.md` 6.17).
 *
 * A habit plays "Lead a troop" on top of a scripted proxy's macro play, with the proxy's delayed observation and
 * the same commands a person sends. It looks every `everyTicks` (300 ms by default, the reaction floor of A7.3) and
 * sends at most one lead command per look; after a command it waits until the command can show in the observation.
 * It never sends what the sim would reject on the observation it has. Inert when the match does not allow leading.
 *
 * - `balanced`: the sensible player. Saves a troop worth 150+ at 30% HP or less that is in contact (walks it back
 *   until no enemy is within 120 lu, stands, rejoins); else, with Strike ready, leads a troop in contact with an
 *   enemy worth 100+, strikes and rejoins after the swing.
 * - `spam`: leads whenever the ring allows, its strongest troop, always forward, Strike on every reload; rides the
 *   ring to the end.
 * - `kite`: leads its best shooter (range 100 lu or more): backs while an enemy melee troop is within 60 lu of it,
 *   stands (and shoots) otherwise, Strike on reload.
 * - `charger`: leads a Momentum troop (drop content) or one with a first-hit bonus: backs 140 lu, walks forward into
 *   the fight, and once the hit lands backs off again, so the bonus re-arms.
 * - `saver`: saves every troop at 30% HP or less, in contact or not, whatever it is worth; never strikes. The design's
 *   row names troops worth 150+, but the Balanced script's army is almost all cheaper (its Heavy is rare), so a 150
 *   bar left the habit idle; saving every troop is the stronger form of the exploit, so a pass covers the design's.
 */
import type { CompiledContent, Command, LeadDir, Observation, Side } from '../src/contracts';
import { cardBook, type CardBook, type UnitCard } from '../src/ai/book';
import { MILLI } from '../src/core';

export type LeadHabitKind = 'balanced' | 'spam' | 'kite' | 'charger' | 'saver';

type ObsUnit = Observation['units'][number];

interface Run {
  play: 'save' | 'strike' | 'spam' | 'kite' | 'charge';
  id: number;
  since: number;
  /** `charge`: the phase, where the back-off started (mlu) and when contact began (0 = not in contact). */
  phase: 'back' | 'in';
  from: number;
  contactAt: number;
  /** Tick the armed strike was seen used (0 = not yet). */
  usedAt: number;
}

const VALUE_SAVE = 150;
const VALUE_STRIKE = 100;
const LU = MILLI;

export class LeadHabit {
  private readonly book: CardBook;
  private run: Run | null = null;
  private quietUntil = 0;
  private lastLook = -1_000;
  private wasArmed = false;

  constructor(
    readonly kind: LeadHabitKind,
    private readonly content: CompiledContent,
    private readonly side: Side,
    /** Ticks between looks. */
    private readonly everyTicks: number,
    /** The controller's snapshot delay: a command shows in the observation this much after it runs. */
    private readonly delayTicks: number,
  ) {
    this.book = cardBook(content);
  }

  /** One tick. Returns at most one lead command. */
  step(obs: Observation): Command[] {
    const lead = obs.me.lead;
    if (!lead) return [];
    const now = obs.tick;
    if (now < this.quietUntil || now - this.lastLook < this.everyTicks) return [];
    this.lastLook = now;
    // Our lead ended without us (the ring ran out, the troop died).
    if (this.run && (!lead.led || lead.led.id !== this.run.id)) this.run = null;
    if (lead.led?.armed) this.wasArmed = true;
    if (this.run && this.wasArmed && lead.led && !lead.led.armed && this.run.usedAt === 0) this.run.usedAt = now;
    const cmd = this.run ? this.continueRun(obs, now) : lead.led === null ? this.start(obs, now) : null;
    if (!cmd) return [];
    this.quietUntil = now + this.delayTicks + 2;
    if (cmd.t === 'lead') this.wasArmed = false;
    if (cmd.t === 'leadEnd') this.run = null;
    return [cmd];
  }

  private card(u: ObsUnit): UnitCard | undefined {
    return this.book.units[u.card];
  }

  private value(u: ObsUnit): number {
    return this.card(u)?.memberValue ?? 0;
  }

  private leadable(u: ObsUnit): boolean {
    const c = this.card(u);
    return !u.air && !u.summoned && u.fort === undefined && !u.burrowed && c !== undefined && !c.levy && u.hp > 0;
  }

  private nearestFoe(obs: Observation, u: ObsUnit, melee = false): [ObsUnit, number] | null {
    let best: ObsUnit | null = null;
    let bd = 0;
    for (const e of obs.units) {
      if (e.side === this.side || e.fort !== undefined || e.air) continue;
      if (melee && (this.card(e)?.range ?? 0) >= 100 * LU) continue;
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
    return f && f[1] <= (this.card(u)?.range ?? 0) + 40 * LU ? f[0] : null;
  }

  private canStart(obs: Observation): boolean {
    const l = obs.me.lead;
    return !!l && l.led === null && l.ringMs >= l.startMinMs;
  }

  private begin(play: Run['play'], u: ObsUnit, now: number): Command {
    this.run = { play, id: u.id, since: now, phase: 'back', from: u.p, contactAt: 0, usedAt: 0 };
    return { t: 'lead', side: this.side, id: u.id };
  }

  private hurt(u: ObsUnit, bar = VALUE_SAVE): boolean {
    return u.maxHp > 0 && u.hp * 10 <= u.maxHp * 3 && this.value(u) >= bar;
  }

  private charger(u: ObsUnit): boolean {
    const c = this.card(u);
    if (c?.sig?.momentum) return true;
    return (this.content.units[u.card]?.abilities ?? []).some((a) => a.kind === 'firstHitBonus');
  }

  private start(obs: Observation, now: number): Command | null {
    if (!this.canStart(obs)) return null;
    const mine = obs.units.filter((u) => u.side === this.side && this.leadable(u));
    if (mine.length === 0) return null;
    const best = (xs: ObsUnit[]): ObsUnit | null => xs.reduce<ObsUnit | null>((a, b) => (!a || this.value(b) > this.value(a) ? b : a), null);
    const strikeReady = (obs.me.lead?.strikeInMs ?? 1) === 0;
    switch (this.kind) {
      case 'balanced': {
        const save = best(mine.filter((u) => this.hurt(u) && this.inContact(obs, u)));
        if (save) return this.begin('save', save, now);
        if (!strikeReady) return null;
        const hit = best(mine.filter((u) => {
          const f = this.inContact(obs, u);
          return f !== null && this.value(f) >= VALUE_STRIKE;
        }));
        return hit ? this.begin('strike', hit, now) : null;
      }
      case 'saver': {
        const save = best(mine.filter((u) => this.hurt(u, 0) && this.nearestFoe(obs, u) !== null));
        return save ? this.begin('save', save, now) : null;
      }
      case 'spam': {
        const u = best(mine);
        return u ? this.begin('spam', u, now) : null;
      }
      case 'kite': {
        const u = best(mine.filter((x) => (this.card(x)?.range ?? 0) >= 100 * LU));
        return u ? this.begin('kite', u, now) : null;
      }
      case 'charger': {
        const u = best(mine.filter((x) => this.charger(x)));
        return u ? this.begin('charge', u, now) : null;
      }
    }
  }

  private move(obs: Observation, dir: LeadDir): Command | null {
    const led = obs.me.lead?.led;
    return led && led.dir !== dir ? { t: 'leadMove', side: this.side, dir } : null;
  }

  private strike(obs: Observation): Command | null {
    const l = obs.me.lead;
    return l?.led && !l.led.armed && l.strikeInMs === 0 ? { t: 'leadStrike', side: this.side } : null;
  }

  private continueRun(obs: Observation, now: number): Command | null {
    const run = this.run as Run;
    const l = obs.me.lead;
    const u = obs.units.find((x) => x.id === run.id);
    if (!l || !l.led || !u) return null;
    const ringLow = l.ringMs < 1500;
    const age = now - run.since;
    const rejoin: Command = { t: 'leadEnd', side: this.side };
    switch (run.play) {
      case 'save': {
        if (ringLow || age > 200) return rejoin;
        const f = this.nearestFoe(obs, u);
        if (f && f[1] <= 120 * LU) return this.move(obs, -1);
        return this.move(obs, 0) ?? (age > 100 ? rejoin : null);
      }
      case 'strike': {
        if ((run.usedAt > 0 && now - run.usedAt >= 12) || age > 100 || ringLow) return rejoin;
        if (!this.inContact(obs, u)) return age > 30 ? rejoin : null;
        return this.move(obs, 0) ?? this.strike(obs);
      }
      case 'spam':
        return this.move(obs, 1) ?? this.strike(obs);
      case 'kite': {
        const f = this.nearestFoe(obs, u, true);
        if (f && f[1] <= 60 * LU) return this.move(obs, -1);
        return this.move(obs, 0) ?? (this.inContact(obs, u) ? this.strike(obs) : null);
      }
      case 'charge': {
        if (run.phase === 'back') {
          if (run.from - u.p >= 140 * LU || u.p <= 60 * LU) {
            run.phase = 'in';
            return this.move(obs, 1);
          }
          return this.move(obs, -1);
        }
        // In: walk into the fight; 600 ms after contact (the hit has landed) back off again, so the bonus re-arms.
        if (this.inContact(obs, u)) {
          if (run.contactAt === 0) run.contactAt = now;
          if (now - run.contactAt >= 12) {
            run.phase = 'back';
            run.from = u.p;
            run.contactAt = 0;
            return this.move(obs, -1);
          }
          return null;
        }
        run.contactAt = 0;
        return this.move(obs, 1);
      }
    }
  }
}
