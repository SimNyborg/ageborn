/** Shared by the level step's VS tests (branch level-step). Tests only. */
import type { Content } from '@/content';
import type { OpponentSpec, SaveDoc } from '@/contracts';
import { fixtureOpponent, fixtureRequest } from '../fixtures/matches';
import { fixtureSave } from '../fixtures/saves';
import { text } from '../test/dom';
import { mount, type Mounted } from '../test/harness';

/** A found player whose plan cards all play at `level`, on Ranked from an Arena 4 save (bot level 4). */
export function foundAt(content: Content, level: number): Mounted {
  const save: SaveDoc = { ...fixtureSave(content, 'mid'), arenaIndex: 3 };
  const base = fixtureOpponent(content, 'player');
  const levels = Object.fromEntries(Object.keys(base.side.levels).map((id) => [id, level]));
  const opponent: OpponentSpec = { ...base, level, side: { ...base.side, levels } };
  return mount({ save, routes: [{ id: 'home' }, { id: 'vs', request: fixtureRequest('player'), opponent }] });
}

/** The text of the element `testid` names, or a legible failure when it is missing. */
export function textOf(m: Mounted, testid: string): string {
  const e = m.q(`[data-testid="${testid}"]`);
  if (e === null) throw new Error(`${testid} is not rendered`);
  return text(e);
}
