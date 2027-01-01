/**
 * Content patches for data-only experiments (DESIGN B12 `--patch <file>`, A16.4 step 1).
 *
 * A patch is a JSON object deep-merged over the compiled content: plain objects merge key by key,
 * everything else (numbers, arrays, null) replaces. `sim-cli` resolves `--patch` into the
 * `AGEBORN_PATCH` environment variable, so worker threads (which inherit the environment) play the
 * same patched content as the main thread. The patched content gets its own hash (`<hash>+<patch>`),
 * so a report never passes for the unpatched game.
 *
 * The base is the signature drop the tools play (`--signatures <n>`, `AGEBORN_SIGNATURES`, `signatures.ts`):
 * drop n's content, or the live content when no drop is set (then everything here is as before the drops); with
 * `--mint` (`AGEBORN_MINT`, `mint.ts`) the Mint content on top of it.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { CompiledContent } from '../../src/contracts';
import { fnv1a32 } from '../../src/core';
import { mintContentFor } from '../../src/content/mint';
import { isMintRun } from './mint';
import { dropContent, merge15Run, signatureDrop } from './signatures';
import { upgradesBot, upgradesOn, upgradesPace, withUpgrades } from './upgrades';

export const PATCH_ENV = 'AGEBORN_PATCH';

type Json = null | boolean | number | string | Json[] | { [k: string]: Json };

const isPlain = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Deep merge: objects merge, anything else replaces. Returns fresh objects along the patched paths. */
export function mergePatch<T>(base: T, patch: unknown): T {
  if (!isPlain(patch) || !isPlain(base)) return patch as T;
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(patch)) out[k] = k in out ? mergePatch(out[k], v) : v;
  return out as T;
}

/** Applies a patch to compiled content; the hash records the patch. */
export function applyPatch(content: CompiledContent, patch: Json, label: string): CompiledContent {
  const merged = mergePatch(content, patch);
  const tag = fnv1a32(JSON.stringify(patch)).toString(16).padStart(8, '0');
  return Object.freeze({ ...merged, hash: `${content.hash}+${label || tag}` });
}

let cached: { key: string; content: CompiledContent } | null = null;

/**
 * The content the tools play: the signature drop's content (the live game content when no drop is set) with the
 * `AGEBORN_PATCH` file applied (none when unset).
 */
export function patchedGameContent(): CompiledContent {
  const drop = signatureDrop();
  const merged = merge15Run();
  // `--mint` (queue item 42): the Mint content on top of the drop (not with item 15's merge); then `--upgrades 1`
  // (queue item 12 prototype) plays War Council III and the turret paths on top of that (not with the merge either).
  const mint = isMintRun() && !merged;
  const paths = upgradesOn() && !merged;
  const bot = upgradesBot();
  const base = withUpgrades(mint ? mintContentFor({ signatures: drop }) : dropContent(drop, merged), paths, bot);
  const file = process.env[PATCH_ENV];
  if (!file) return base;
  // the key names everything the patched content depends on, the pace step included (econ-measure-patch-cache-pace)
  const key = `${drop}|${merged ? 'm15' : ''}|${mint ? 'mint' : ''}|${paths ? 1 : 0}|${bot ?? ''}|${upgradesPace() ?? ''}|${file}`;
  if (cached?.key === key) return cached.content;
  const patch = JSON.parse(readFileSync(file, 'utf8')) as Json;
  const content = applyPatch(base, patch, path.basename(file, path.extname(file)));
  cached = { key, content };
  return content;
}
