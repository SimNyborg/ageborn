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
