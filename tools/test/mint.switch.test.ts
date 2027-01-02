/**
 * The Mint switch in the tools (queue item 42, `docs/design-history/item42-gold-building.md` addendum A2 and A8):
 * `--mint` plays the Mint content in the main thread and every worker, the forts gates gain the mint rows, the
 * fort matches count the Mint's payouts, and without it every tool plays exactly what it played before.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { content } from '../../src/content';
import { DROPS_BEFORE_MERGE15 } from '../../src/content/drops';
import { mintContentFor } from '../../src/content/mint';
import { FORT_KINDS, fortKindsFor, fortRows, fortsDefaults, fortsSections } from '../forts';
import { fortCardOf, playFortJob } from '../lib/fortMatch';
import { MINT_ENV, isMintRun, mintReportDir, mintTitle, setMint } from '../lib/mint';
import { PATCH_ENV, patchedGameContent } from '../lib/patch';
import { SIGNATURES_ENV } from '../lib/signatures';
import { COMMAND_FLAGS, HELP } from '../sim-cli';
import { LIVE_SIGNATURE_DROP } from '../../src/content';

/** The drop above the live one: drop 1 while the live game plays drop 0, drop 2 once drop 1 is live (R4-PREP). */
const ABOVE = LIVE_SIGNATURE_DROP + 1;
// The Mint plays on top of a drop that is not merged (tools/lib/patch.ts: `--mint` is off with item 15's merge, and
// drop 3 and later are always merged): the drop above the live one while that is drop 1 or 2, else drop 0.
const MINT_DROP = ABOVE <= DROPS_BEFORE_MERGE15 ? ABOVE : 0;


const saved = { mint: process.env[MINT_ENV], sig: process.env[SIGNATURES_ENV], patch: process.env[PATCH_ENV] };

afterEach(() => {
  for (const [k, v] of [
    [MINT_ENV, saved.mint],
    [SIGNATURES_ENV, saved.sig],
    [PATCH_ENV, saved.patch],
  ] as const) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
});

describe('the Mint setting', () => {
  it('is off by default, and the tools then play the live content itself', () => {
    delete process.env[MINT_ENV];
    delete process.env[SIGNATURES_ENV];
    delete process.env[PATCH_ENV];
    expect(isMintRun()).toBe(false);
    expect(patchedGameContent()).toBe(content);
    expect(mintReportDir('reports')).toBe('reports');
    expect(mintTitle('Fort gates')).toBe('Fort gates');
    expect(fortKindsFor(false)).toEqual(FORT_KINDS);
    expect(fortsDefaults('smoke').kinds).toEqual(['wall', 'tower', 'camp', 'trap']);
  });

  it('plays the Mint content with --mint (the same object mintContentFor gives), on top of a drop', () => {
    delete process.env[PATCH_ENV];
    delete process.env[SIGNATURES_ENV];
    setMint(true);
    expect(process.env[MINT_ENV]).toBe('1');
    expect(patchedGameContent()).toBe(mintContentFor());
    expect(patchedGameContent().hash).not.toBe(content.hash);
    expect(mintReportDir('reports')).toBe('reports/mint');
    expect(mintTitle('Fort gates')).toBe('Fort gates, with the Mint');
    process.env[SIGNATURES_ENV] = String(MINT_DROP);
    expect(patchedGameContent()).toBe(mintContentFor({ signatures: MINT_DROP }));
    setMint(false);
    expect(isMintRun()).toBe(false);
  });

  it('is accepted by the match-playing commands and documented in the help text', () => {
    for (const c of ['balance', 'exploits', 'strength', 'forts', 'lbs', 'match']) expect(COMMAND_FLAGS[c], c).toContain('mint');
    expect(HELP).toContain('--mint');
  });
});

describe('the mint rows of the fort gates', () => {
  it('pair every mint row with its base', () => {
    const rows = fortRows({ ...fortsDefaults('smoke'), kinds: fortKindsFor(true) });
    const tags = new Set(rows.map((r) => r.tag));
    for (const t of ['mirror.mint', 'forced.mint', 'value.mint', 'spam.mint', 'turtle.turret_turtle.mint', 'turtle.home_turtle.mint', 'card.mint']) expect(tags.has(t), t).toBe(true);
    for (const r of rows) if (r.base) expect(tags.has(r.base), r.tag).toBe(true);
  });

  it('a forced mint job places Mints, counts their payouts and prints the Mint table', () => {
    const c = mintContentFor();
    expect(fortCardOf(c, 'stone', 'mint')).toBe('gold_sluice');
    const r = playFortJob(
      { id: 0, tag: 'forced.mint@short', seed: 3, format: 'short', level: 7, seats: [{ kind: 'bot', tier: 7, generalId: 'echo', rules: ['rule:fortForce:safe'] }, { kind: 'bot', tier: 7, generalId: 'echo' }], forts: ['mint', 'none'], subject: 0 },
      c,
    );
    expect(r.error).toBeUndefined();
    const s = r.sides[0];
    expect(s.placed).toBeGreaterThan(0);
    expect(s.mintPayouts).toBeGreaterThan(0);
    expect(s.mintGold).toBe(s.mintPayouts * 25_000);
    expect(s.mintPaidBack).toBeLessThanOrEqual(s.placed);
    expect(s.mintEmptied).toBeLessThanOrEqual(s.mintPaidBack);
    expect(r.sides[1].mintPayouts).toBe(0);
    const row = { tag: 'forced.mint@short', n: 1, score: 50, win: 0, bell: 0, medianSec: 0, meanSec: 0, placed: s.placed, destroyed: 0, decayed: 0, levies: 0, bountyGiven: 0, fortKillShare: 0, mintGold: s.mintGold / 1000, mintEmptied: s.mintEmptied, mintPaidBack: s.mintPaidBack };
    const md = fortsSections({ data: { rows: [row], deltas: [] } } as never).join('\n');
    expect(md).toContain('## The Mint');
    // a live run prints no Mint table
    const live = fortsSections({ data: { rows: [{ ...row, tag: 'forced.wall@short', mintGold: 0 }], deltas: [] } } as never).join('\n');
    expect(live).not.toContain('## The Mint');
  });
});
