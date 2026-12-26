/**
 * The Mint's share of the HUD's gold rate (queue item 42, addendum A5): while a side's finished Mint stands with
 * payouts left, outside Siege, its 25 gold every 10 s shows as +2.5/s in the income line. Flat: Overdrive and
 * research never touch it, as in the sim.
 */
import type { CompiledContent, Side, SimState } from '@/contracts';

/** Gold per second from `side`'s standing Mints (not milli). */
export function mintGoldPerSec(state: Readonly<SimState>, content: Readonly<CompiledContent>, side: Side): number {
  if (state.phase === 'siege') return 0;
  let perSec = 0;
  for (const u of state.units) {
    const f = u.fort;
    if (u.side !== side || u.hp <= 0 || !f || f.kind !== 'mint' || !f.done || (f.mintLeft ?? 0) <= 0) continue;
    const m = content.forts[u.card]?.mint;
    if (m && m.everyMs > 0) perSec += m.goldPerPayout / (m.everyMs / 1000);
  }
  return perSec;
}
