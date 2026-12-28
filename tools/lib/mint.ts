/**
 * The Mint switch of the tools (queue item 42, `docs/design-history/item42-gold-building.md` addendum A2).
 *
 * `sim-cli --mint` sets the env `AGEBORN_MINT=1` before any content loads, so the main thread and every worker
 * thread (they inherit the environment) play the Mint content, `mintContentFor({ signatures })` on top of the
 * signature drop the tools play (`--signatures n`). Unset, the tools play exactly what they played before. A Mint
 * run names itself in every report (title, `params.mint`, `params.contentHash`) and writes to `reports/mint/`
 * (`reports/sig<n>/mint/` with a drop) unless `--out` says otherwise.
 */
import path from 'node:path';
import type { AgeId, CardId, CompiledContent } from '../../src/contracts';
import { clonePlan, type Plan } from './plans';

export const MINT_ENV = 'AGEBORN_MINT';

/** Whether the tools play the Mint content. */
export function isMintRun(env: NodeJS.ProcessEnv = process.env): boolean {
  return env[MINT_ENV] === '1';
}

/** Turns the Mint content on or off for this process and the worker threads it starts. */
export function setMint(on: boolean): void {
  if (on) process.env[MINT_ENV] = '1';
  else delete process.env[MINT_ENV];
}

/** The reports folder of a Mint run: `<base>/mint` (unchanged otherwise). */
export function mintReportDir(base: string): string {
  return isMintRun() ? path.join(base, 'mint') : base;
}

/** A report title with the Mint (unchanged otherwise). */
export function mintTitle(title: string): string {
  return isMintRun() ? `${title}, with the Mint` : title;
}

// ---------------------------------------------------------------------------------------------------------------------
// The Mint option of the balance and exploit suites (ECON-MEASURE; mint-42's report: "their plans and proxies need a
// Mint option before the Mint can be judged inside them").
//
// With Mint content (`--mint`), the suites put each age's Mint in the Fort slot of every bot plan, so tier III and up
// build it under the A4 rules (`src/ai/mint.ts`), and the exploit suite adds its Mint proxies. Without Mint content
// nothing changes: the plans keep an empty Fort slot (the A2.14 baseline has none) and the jobs are the ones of before.

/** Whether this content holds Mint cards (only the Mint content does; the live content never). */
export function hasMintContent(content: Pick<CompiledContent, 'forts'>): boolean {
  return Object.values(content.forts ?? {}).some((f) => f.mint !== undefined);
}

/** The age's Mint card in this content, or null (no Mint content, or no row for that age). */
export function mintCardOf(content: Pick<CompiledContent, 'forts'>, age: AgeId): CardId | null {
  return Object.values(content.forts ?? {}).find((f) => f.age === age && f.mint !== undefined)?.id ?? null;
}

/**
 * `plan` with each age's Mint in its Fort slot (a fresh copy; the input is not touched). An age without a Mint keeps
 * its slot as it was. On content without Mints this returns an equal copy.
 */
export function withMintPlan(content: Pick<CompiledContent, 'forts'>, plan: Plan): Plan {
  const out = clonePlan(plan);
  for (const age of Object.keys(out) as AgeId[]) {
    const l = out[age];
    const m = mintCardOf(content, age);
    if (l && m !== null) l.fort = m;
  }
  return out;
}

