/**
 * UI-3's inertness proof (PLAN-3 section 4, "now, behind the switch"): a live match and a drop-2 match run to the
 * same final state hash as on `main-ipy06f` before UI-3's commits (the hashes below were recorded there, 2026-12-25).
 * UI-3 touches no simulation code; this pins that the drop-3 chips, captions and showcase beats ride outside it.
 */
import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { contentFor } from '@/content/drops';
import { simCtx } from '@/sim/debug';
import { hashState } from '@/sim/hashState';
import { matchConfig, runMatch, scriptedPlayer, sideConfig, STRATEGIES } from '@/sim/test/helpers';
import type { CompiledContent } from '@/contracts';

function finalHash(c: CompiledContent, seed: number): { hash: string; ticks: number } {
  const cfg = matchConfig({ content: c, seed, sides: [sideConfig(c), sideConfig(c, { label: 'AI Test', isBot: true })] });
  const r = runMatch(cfg, [scriptedPlayer(c, 0, seed, STRATEGIES.balanced!), scriptedPlayer(c, 1, seed + 1, STRATEGIES.rush!)], { maxTicks: 20000 });
  return { hash: String(hashState(simCtx(r.sim).s)), ticks: r.ticks };
}

describe('UI-3 changes no match', () => {
  it('a live match hashes as on main-ipy06f', () => {
    expect(finalHash(content, 7)).toEqual(LIVE);
  });
  it('a drop-1 match hashes as on main-ipy06f', () => {
    expect(finalHash(contentFor({ signatures: 1 }), 7)).toEqual(DROP1);
  });
  it('a drop-2 match hashes as on main-ipy06f', () => {
    expect(finalHash(contentFor({ signatures: 2 }), 7)).toEqual(DROP2);
  });
});

/** Recorded on main-ipy06f 9f9bc0c0 (seed 7, balanced against rush, each match played to its end in the last age). */
const LIVE = { hash: '681561403', ticks: 12391 };
const DROP1 = { hash: '3065213970', ticks: 8933 };
const DROP2 = { hash: '1780946746', ticks: 8876 };
