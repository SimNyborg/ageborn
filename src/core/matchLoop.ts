/**
 * The per-tick match loop (DESIGN B6, B10; item 41 design 5.4): the one place that turns a tick's player commands and
 * the bots' decisions into a sim step. `app/session.ts` (`BattleSession`) runs it inside its frame clock, and the
 * leaderboard's server verifier (`server/shared/boardRun.ts`) runs it headless over a submitted command log, so the
 * browser and the server cannot drift apart.
 *
 * One tick (`step`):
 *
 * 1. The player's commands are stamped with the execution tick (`sim.tick + 1`) and the side's next sequence number.
 * 2. For each bot: `ring.push(sim.observe(side))`, then `controller.onTick(ring.at(snapshotDelayTicks))` (the delayed
 *    observation, A7.1 honesty); commands it returns for another side are dropped and counted; its own are stamped
 *    with the same tick and the side's next sequence numbers (a bot shares its side's counter with that side's player).
 * 3. The tick's commands are sorted by (side, seq), the order the sim applies them in (B3 step 1), and the sim steps.
 * 4. Every command is recorded in that order (the replay's command list equals the sim's own log), and the tick's
 *    emotes are relayed to the bots of the other side that answer emotes (A7.2).
 *
 * Pure: contracts types and core only; no clock, no DOM, no randomness of its own.
 */
import type { BotController, Command, EmoteId, Observation, Side, Sim, SimEvent, TimedCommand } from '@/contracts';
import { RingBuffer } from './ring';

/** A bot playing one side of a match loop. */
export interface MatchLoopBot {
  side: Side;
  controller: BotController;
}

/** A bot that answers emotes (WP3's `AiBotController.hearEmote`, A7.2 emote rule). */
interface EmoteListener {
  hearEmote(emote: EmoteId, tick: number): void;
}

function hearsEmotes(c: BotController): c is BotController & EmoteListener {
  return typeof (c as Partial<EmoteListener>).hearEmote === 'function';
}

interface Slot {
  side: Side;
  controller: BotController;
  ring: RingBuffer<Observation>;
}

/** What one tick did: its commands in the sim's order and the sim's events. */
export interface MatchLoopTick {
  readonly commands: readonly TimedCommand[];
  readonly events: readonly SimEvent[];
}

export class MatchLoop {
  readonly sim: Sim;
  private readonly slots: Slot[];
  private readonly seq: [number, number] = [0, 0];
  private readonly log: TimedCommand[] = [];
  /** Commands a bot returned for the other side; dropped (a bot may only command its own side). */
  droppedBotCommands = 0;

  constructor(sim: Sim, bots: readonly MatchLoopBot[] = []) {
    this.sim = sim;
    this.slots = bots.map((b) => ({
      side: b.side,
      controller: b.controller,
      ring: new RingBuffer<Observation>(Math.max(1, Math.trunc(b.controller.snapshotDelayTicks)) + 1),
    }));
  }

  /** The bots in their seats. */
  get bots(): readonly MatchLoopBot[] {
    return this.slots.map((b) => ({ side: b.side, controller: b.controller }));
  }

  /** Every command so far, in the order the sim applied them (the replay's command list). */
  get commands(): readonly TimedCommand[] {
    return this.log;
  }

  /** True once the sim has an outcome. */
  get ended(): boolean {
    return this.sim.state.outcome !== null;
  }

  /** Runs one 50 ms tick with the player's `human` commands (any side the caller allows). */
  step(human: readonly Command[]): MatchLoopTick {
    const tick = this.sim.state.tick + 1;
    const cmds: TimedCommand[] = this.stamp(human, tick);
    for (const b of this.slots) {
      b.ring.push(this.sim.observe(b.side));
      const obs = b.ring.at(b.controller.snapshotDelayTicks);
      if (!obs) continue;
      const own = b.controller.onTick(obs).filter((c) => {
        if (c.side === b.side) return true;
        this.droppedBotCommands += 1;
        return false;
      });
      cmds.push(...this.stamp(own, tick));
    }
    // The sim applies a tick's commands by (side, seq) (B3 step 1); record them in that order too,
    // so the replay equals the sim's own log.
    cmds.sort((a, b) => a.side - b.side || a.seq - b.seq);
    const events = this.sim.step(cmds);
    this.log.push(...cmds);
    this.relayEmotes(events);
    return { commands: cmds, events };
  }

  private stamp(cmds: readonly Command[], tick: number): TimedCommand[] {
    return cmds.map((c) => {
      this.seq[c.side] += 1;
      return { ...c, tick, seq: this.seq[c.side] };
    });
  }

  /**
   * A7.2 emotes: "If the player emotes first, the bot may reply". Emotes are on screen for both
   * sides, so every bot hears the other side's emotes as they happen (like WP3's `BotMatch`).
   */
  private relayEmotes(events: readonly SimEvent[]): void {
    for (const e of events) {
      if (e.e !== 'emote') continue;
      for (const b of this.slots) if (b.side !== e.side && hearsEmotes(b.controller)) b.controller.hearEmote(e.emote, e.tick);
    }
  }
}
