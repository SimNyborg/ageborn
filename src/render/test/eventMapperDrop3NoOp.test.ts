/**
 * The event mapper's drop-3 and Samurai cases (DESIGN A18.17.18, B15.5; PLAN-3 6.1 item 3): until VIEW-3 and the
 * Samurai's view track give them tells, the seven new events are handled and map to nothing, alone or beside the
 * built events, so a drop-3 stream plays exactly what it played before the events existed. VIEW-3 replaced the drop-3
 * cases with its tells (their expectations are in `signatures3.test.ts`); here they only must leave the built events'
 * actions beside them unchanged. The Samurai's stay no-ops.
 */
import type { SimEvent } from '@/contracts';
import { content } from '@/content';
import { mulberry32 } from '@/core';
import { describe, expect, it } from 'vitest';
import { EventMapper, type UnitInfo } from '../eventMapper';
import { defaultFeelConfig } from '../feelConfig';
import type { ViewAction } from '../types';

const T = 100;
const UNITS: Record<number, UnitInfo> = {
  1: { side: 0, card: 'trench_raider', x: 600 },
  2: { side: 1, card: 'rifleman', x: 640 },
};

/** One of each new event (the fields as the sim will send them). */
const NEW: SimEvent[] = [
  { e: 'fuse', id: 2, by: 1, phase: 'stuck', x: 640_000, blastTick: T + 40, tick: T },
  { e: 'fuse', id: 2, by: 1, phase: 'blast', x: 640_000, blastTick: T, tick: T },
  { e: 'fuse', id: 2, by: 1, phase: 'dud', x: 640_000, blastTick: T, tick: T },
  { e: 'dive', id: 1, phase: 'telegraph', shape: 'bomb', x: 640_000, halfLu: 50, impactTick: T + 40, tick: T },
  { e: 'dive', id: 1, phase: 'strike', shape: 'strafe', x: 640_000, halfLu: 90, impactTick: T, tick: T },
  { e: 'dive', id: 1, phase: 'spoiled', shape: 'bomb', x: 640_000, halfLu: 50, impactTick: T, tick: T },
  { e: 'hardlight', id: 2, on: false, by: 1, untilTick: T + 60, tick: T },
  { e: 'hardlight', id: 2, on: true, tick: T },
  { e: 'primed', id: 1, on: true, tick: T },
  { e: 'primed', id: 1, on: false, tick: T },
  { e: 'drawCaught', id: 1, by: 2, tick: T },
  { e: 'drawSheathe', id: 1, tick: T },
  { e: 'drawReady', id: 1, tick: T },
];

function mapper(): EventMapper {
  return new EventMapper({ content, feel: defaultFeelConfig, mySide: 0, rng: mulberry32(1) });
}

function run(m: EventMapper, events: SimEvent[]): ViewAction[] {
  m.tick = T;
  return m.map(events, (id) => UNITS[id]);
}

const SAMURAI = new Set(['drawCaught', 'drawSheathe', 'drawReady']);

describe('event mapper: the Samurai events are no-ops until their view track lands; drop 3 leaves the built ones be', () => {
  it('covers every new event kind', () => {
    expect([...new Set(NEW.map((e) => e.e))].sort()).toEqual(['dive', 'drawCaught', 'drawReady', 'drawSheathe', 'fuse', 'hardlight', 'primed']);
  });

  for (const e of NEW.filter((x) => SAMURAI.has(x.e))) {
    it(`maps ${e.e}${'phase' in e ? ` (${e.phase})` : 'on' in e ? ` (on ${String(e.on)})` : ''} to nothing`, () => {
      expect(run(mapper(), [e])).toEqual([]);
    });
  }

  it('leaves the built events beside them unchanged', () => {
    const built: SimEvent[] = [{ e: 'attackStarted', id: 1, targetId: 2, windupTicks: 8, attackIndex: 0, tick: T }];
    const alone = run(mapper(), built);
    const mixed = run(mapper(), [...NEW.filter((x) => SAMURAI.has(x.e)), ...built]);
    expect(mixed).toEqual(alone);
    // the drop-3 events' own tells come first; the built event's actions after them are exactly its own
    const drop3 = run(mapper(), [...NEW.filter((x) => !SAMURAI.has(x.e)), ...built]);
    expect(drop3.slice(drop3.length - alone.length)).toEqual(alone);
  });
});
