/**
 * The signature-drop switch of the tools (DESIGN A18.17.13-A18.17.14, docs/signatures/PLAN.md section 6).
 *
 * `sim-cli --signatures <n>` sets the env `AGEBORN_SIGNATURES` before any content loads, so the main thread and
 * every worker thread (they inherit the environment) play drop n's content, `contentFor({ signatures: n })`
 * (CONTENT C1). `tools/counters.ts` reads the same env. Unset, or set to the live drop, the tools play the live
 * `content` itself, exactly as before the drop existed.
 *
 * A drop run names its drop and content hash in every report (`params.signatures`, `params.contentHash` and the
 * title) and writes its reports to `reports/sig<n>/` unless `--out` says otherwise, so a drop report never
 * overwrites or passes for a live one.
 *
 * **The reference content** (drop 2, PLAN-2 section 6.7): what a drop is measured against is the content just below
 * it, drop n − 1 ({@link referenceContent}): G1's changed cards and "live rows", the `live` and `revert.<card>`
 * variants, G5's ablation and G9's bench. For drop 1 that is the live content, exactly as before; for drop 2 it is
 * drop 1's content, which becomes the live content at drop 1's switch-on (R4), so drop 2's gates read drop 2's own
 * changes both before and after that switch.
 */
import path from 'node:path';
import type { CompiledContent } from '../../src/contracts';
import { LIVE_SIGNATURE_DROP, content as liveContent } from '../../src/content';
import { SIGNATURE_DROP_IDS, contentFor, merge15CounterDrop } from '../../src/content/drops';
import { MERGE15_LIVE } from '../../src/content/raw/merge15';

/** The env the tools share for the signature drop (also read by `tools/counters.ts`). */
export const SIGNATURES_ENV = 'AGEBORN_SIGNATURES';

/**
 * The env the tools share for item 15's merge of the Future and Cosmic ages (`--merge15`, `contentFor({ merge15: true
 * })`): `1` plays the merged content on top of the drop. Unset, the tools play the drop as the live game has it.
 */
export const MERGE15_ENV = 'AGEBORN_MERGE15';

/** Whether the tools play item 15's merged content (the env's `--merge15`; nothing to add once the merge is live). */
export function merge15Run(env: NodeJS.ProcessEnv = process.env): boolean {
  return !MERGE15_LIVE && env[MERGE15_ENV] === '1';
}

/** Sets `--merge15` for this process and the worker threads it starts. */
export function setMerge15(on: boolean): void {
  if (on && !MERGE15_LIVE) process.env[MERGE15_ENV] = '1';
  else delete process.env[MERGE15_ENV];
}

/** A drop number from text: an integer `contentFor` accepts (0 to the latest defined drop). Throws otherwise. */
export function parseDrop(text: string): number {
  const n = Number(text);
  if (text.trim() === '' || !Number.isInteger(n) || !SIGNATURE_DROP_IDS.includes(n)) {
    throw new Error(`--signatures wants a defined signature drop (${SIGNATURE_DROP_IDS.join(', ')}), got "${text}"`);
  }
  return n;
}

/** The drop the tools play: the env's, else the live drop. */
export function signatureDrop(env: NodeJS.ProcessEnv = process.env): number {
  const text = env[SIGNATURES_ENV];
  return text === undefined || text === '' ? LIVE_SIGNATURE_DROP : parseDrop(text);
}

/** Whether the tools play a drop other than the live one, or the merged content (a drop run: reports name it). */
export function isDropRun(env: NodeJS.ProcessEnv = process.env): boolean {
  return signatureDrop(env) !== LIVE_SIGNATURE_DROP || merge15Run(env);
}

/** Sets the drop for this process and the worker threads it starts (the live drop clears the env). */
export function setSignatureDrop(drop: number): void {
  const n = parseDrop(String(drop));
  if (n === LIVE_SIGNATURE_DROP) delete process.env[SIGNATURES_ENV];
  else process.env[SIGNATURES_ENV] = String(n);
}

/**
 * The compiled content of a drop: the live `content` itself for the live drop. `merged` (default: the `--merge15` env)
 * adds item 15's merge on top.
 */
export function dropContent(drop: number, merged: boolean = merge15Run()): CompiledContent {
  if (merged) return contentFor({ signatures: drop, merge15: true });
  return drop === LIVE_SIGNATURE_DROP ? liveContent : contentFor({ signatures: drop });
}

/** The drop just below `drop` (its reference, see the module doc): never below 0. */
export function referenceDrop(drop: number): number {
  return Math.max(0, drop - 1);
}

/**
 * The content a drop is measured against: drop n − 1's (the live `content` itself for drop 1 while the live game
 * plays drop 0). The live drop and below have no reference but the live content.
 */
export function referenceContent(drop: number): CompiledContent {
  // A merged run is read against the same drop unmerged: what the merge itself changes (item 15 5.10).
  if (merge15Run()) return dropContent(drop, false);
  return drop <= LIVE_SIGNATURE_DROP ? liveContent : dropContent(referenceDrop(drop), false);
}

/**
 * The drop whose content `c` is (its hash, a variant's `~<variant>` suffix ignored), or null when it is none of the
 * defined drops (a `--patch` or a test content). Compiles each drop once on first use.
 */
export function dropOfContent(c: CompiledContent): number | null {
  const hash = c.hash.split('~')[0];
  for (const d of SIGNATURE_DROP_IDS) if (dropContent(d, false).hash === hash || (!MERGE15_LIVE && dropContent(d, true).hash === hash)) return d;
  return null;
}

/** The reports folder of a drop run: `<base>/sig<n>` (the live drop keeps `<base>`). */
export function dropReportDir(base: string, drop: number, merged: boolean = merge15Run()): string {
  if (merged) return path.join(base, drop === LIVE_SIGNATURE_DROP ? 'm15' : `sig${drop}-m15`);
  return drop === LIVE_SIGNATURE_DROP ? base : path.join(base, `sig${drop}`);
}

/** What a drop run's report adds to its params: its drop and content hash (nothing on a live run). */
export function dropParams(content: CompiledContent, drop: number = signatureDrop(), merged: boolean = merge15Run()): Record<string, unknown> {
  if (merged) return { signatures: drop, merge15: true, contentHash: content.hash, counters: merge15Counters(drop) };
  return drop === LIVE_SIGNATURE_DROP ? {} : { signatures: drop, contentHash: content.hash };
}

/**
 * Which counter matrix a merged run's bots read (item 15): the merged one of a drop, or the unmerged one of its drop
 * while no merged matrix exists, whose ex-Cosmic rows were measured at their Cosmic stats (`merge15CounterDrop`).
 */
export function merge15Counters(drop: number): string {
  const d = merge15CounterDrop(drop);
  return d !== null ? `merged (counters.m15.sig${d}.json)` : 'unmerged: no merged matrix yet, so the bots overrate the ex-Cosmic cards (run tools/counters.ts --merge15)';
}

/** A report title with its drop (unchanged on a live run). */
export function dropTitle(title: string, drop: number = signatureDrop(), merged: boolean = merge15Run()): string {
  const merge = merged ? `, Future and Cosmic merged (item 15${merge15CounterDrop(drop) === null ? '; unmerged counter matrix' : ''})` : '';
  return drop === LIVE_SIGNATURE_DROP && !merged ? title : `${title}${drop === LIVE_SIGNATURE_DROP ? '' : `, signatures drop ${drop}`}${merge}`;
}
