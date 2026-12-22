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
import { SIGNATURE_DROP_IDS, contentFor } from '../../src/content/drops';

/** The env the tools share for the signature drop (also read by `tools/counters.ts`). */
export const SIGNATURES_ENV = 'AGEBORN_SIGNATURES';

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

/** Whether the tools play a drop other than the live one (a drop run: reports name it). */
export function isDropRun(env: NodeJS.ProcessEnv = process.env): boolean {
  return signatureDrop(env) !== LIVE_SIGNATURE_DROP;
}

/** Sets the drop for this process and the worker threads it starts (the live drop clears the env). */
export function setSignatureDrop(drop: number): void {
  const n = parseDrop(String(drop));
  if (n === LIVE_SIGNATURE_DROP) delete process.env[SIGNATURES_ENV];
  else process.env[SIGNATURES_ENV] = String(n);
}

/** The compiled content of a drop: the live `content` itself for the live drop. */
export function dropContent(drop: number): CompiledContent {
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
  return drop <= LIVE_SIGNATURE_DROP ? liveContent : dropContent(referenceDrop(drop));
}

/**
 * The drop whose content `c` is (its hash, a variant's `~<variant>` suffix ignored), or null when it is none of the
 * defined drops (a `--patch` or a test content). Compiles each drop once on first use.
 */
export function dropOfContent(c: CompiledContent): number | null {
  const hash = c.hash.split('~')[0];
  for (const d of SIGNATURE_DROP_IDS) if (dropContent(d).hash === hash) return d;
  return null;
}

/** The reports folder of a drop run: `<base>/sig<n>` (the live drop keeps `<base>`). */
export function dropReportDir(base: string, drop: number): string {
  return drop === LIVE_SIGNATURE_DROP ? base : path.join(base, `sig${drop}`);
}

/** What a drop run's report adds to its params: its drop and content hash (nothing on a live run). */
export function dropParams(content: CompiledContent, drop: number = signatureDrop()): Record<string, unknown> {
  return drop === LIVE_SIGNATURE_DROP ? {} : { signatures: drop, contentHash: content.hash };
}

/** A report title with its drop (unchanged on a live run). */
export function dropTitle(title: string, drop: number = signatureDrop()): string {
  return drop === LIVE_SIGNATURE_DROP ? title : `${title}, signatures drop ${drop}`;
}
