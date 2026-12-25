/**
 * `--lead` (queue item 28's prototype, item28-unit-control.md 6.17): every match of the run allows leading for both
 * sides (`MatchConfig.lead`), which also wakes the bots' lead driver. Workers inherit it through the environment, as
 * `--patch` and `--signatures` do. Off by default: a run without the flag plays exactly as before.
 */
import type { MatchConfig } from '../../src/contracts';
import { LEAD_TUNING } from '../../src/content/lead';

export const LEAD_ENV = 'AGEBORN_LEAD';

export function setLead(on: boolean): void {
  if (on) process.env[LEAD_ENV] = '1';
  else delete process.env[LEAD_ENV];
}

export function leadOn(): boolean {
  return process.env[LEAD_ENV] === '1';
}

/** The config part a match spreads in: the tuning when `--lead` is on, else nothing. */
export function leadPart(on: boolean = leadOn()): Pick<MatchConfig, 'lead'> | Record<string, never> {
  return on ? { lead: { ...LEAD_TUNING } } : {};
}
