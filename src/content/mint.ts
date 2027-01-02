/**
 * The Mint content (queue item 42, behind the `LIVE_MINT` switch): `import { mintContentFor } from '@/content/mint'`.
 *
 * A separate entry like `@/content/drops`: `src/content/index.ts` neither imports nor re-exports it, so the live
 * game's content holds no Mint. Tools (`--mint`), tests and dev pages (`?dev=1&mint=1`) play `mintContentFor()`.
 */
import { compileContent } from './compile';
import { buildTables, counterFileFor, isMerged } from './drops';
import { LIVE_SIGNATURE_DROP } from './index';
import { applyMint } from './raw/mint';
import { skinList } from './skins';
import type { Content } from './types';

export { LIVE_MINT, MINT_IDS, MINT_ROWS, applyMint } from './raw/mint';

const bySignatures = new Map<number, Content>();

/**
 * The content with the Mint: the signature drop `signatures` (default the live drop, the live game's tables) plus one Mint per
 * age. Compiled once per drop on first use, then frozen. Its hash differs from the live content's, so a report or a
 * replay of it never passes for the live game.
 */
export function mintContentFor(opts: { signatures?: number; unmerged?: boolean } = {}): Content {
  // the live drop by default: the Mint on top of the game players play (drop 0 until drop 1 ships); `unmerged` keeps the
  // eight ages, also once item 15's merge is live (MERGE15 push 57: the Cosmic Mint is mapped by the Mint's own package)
  const drop = opts.signatures ?? LIVE_SIGNATURE_DROP;
  const unmerged = opts.unmerged === true;
  const key = unmerged ? -1 - drop : drop;
  const hit = bySignatures.get(key);
  if (hit) return hit;
  const build = { signatures: drop, ...(unmerged ? { unmerged: true } : {}) };
  const tables = buildTables(build);
  const withMint = applyMint(tables.raw, tables.meta);
  const c = compileContent({ raw: withMint.raw, meta: withMint.meta, skins: skinList, counters: counterFileFor(drop, isMerged(build), false, unmerged) });
  bySignatures.set(key, c);
  return c;
}
