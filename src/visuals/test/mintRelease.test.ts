/**
 * The Mint's release gate (queue item 42, CLAUDE.md "no AI tells": placeholders are tagged and blocked from a
 * release). While `LIVE_MINT` is false the Mint is a preview and its code art and borrowed sounds may stand; the
 * moment the switch turns on, this test fails until every Mint visual and sound has lost its placeholder tag.
 */
import { describe, expect, it } from 'vitest';
import { LIVE_MINT, mintContentFor } from '@/content/mint';
import { MINT_SOUNDS, MINT_VISUALS } from '../forts';

describe('the Mint release gate', () => {
  it('blocks LIVE_MINT while any Mint visual or sound is a placeholder', () => {
    const open = [...MINT_VISUALS.filter((m) => m.placeholder).map((m) => `visual ${m.id}`), ...MINT_SOUNDS.filter((m) => m.placeholder).map((m) => `sound ${m.id} (${m.use})`)];
    expect(LIVE_MINT ? open : [], 'Mint placeholders still stand while LIVE_MINT is on').toEqual([]);
  });

  it('lists every sound the Mint content names', () => {
    const listed = new Set(MINT_SOUNDS.map((m) => m.id));
    for (const f of Object.values(mintContentFor().forts)) {
      if (f.fortKind !== 'mint') continue;
      for (const id of Object.values(f.sfx)) if (id) expect(listed.has(id), `${f.id} ${id}`).toBe(true);
    }
  });

  it('lists each stand-in sound once', () => {
    expect(new Set(MINT_SOUNDS.map((m) => m.id)).size).toBe(MINT_SOUNDS.length);
  });
});
