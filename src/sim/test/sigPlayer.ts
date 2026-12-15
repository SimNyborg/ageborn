/**
 * Golden 18's scripted player (DESIGN A18.17.13: "scripted players that hold to form up and charge"): deterministic,
 * observation only, like a bot. Test code.
 */
import type { CompiledContent, Command, Observation, Side, TraySlot } from '@/contracts';

/** A drop-1 plan: a build order over the seven tray slots (A18.9), the gather size and the decision cadence. */
export interface SigPlan {
  /** Tray slots to train, in order, round and round. */
  order: readonly TraySlot[];
  /** Hold at the flag until this many own ground troops are on the lane, then Charge until `regroup` or fewer are left. */
  gather: number;
  regroup: number;
  /** Decision cadence in ticks. */
  every: number;
  /** Turrets to keep (mounts filled in order with the tray's first turret card). */
  turrets: number;
}

/**
 * Stone only (it never evolves): Hold at the default flag until `gather` troops stand, then Charge (formations form
 * where troops gather; a released wave runs up to its charge), back to Hold when the wave is spent. Trains its build
 * order round and round, each card when it can pay for it. No randomness.
 */
export function sigPlayer(content: CompiledContent, side: Side, plan: SigPlan): (obs: Observation) => Command[] {
  let next = 0;
  return (obs) => {
    if (obs.tick % plan.every !== 0) return [];
    const me = obs.me;
    const out: Command[] = [];
    let gold = Math.trunc(me.gold / 1000);
    if (me.lastStand === 'armed') out.push({ t: 'lastStand', side });
    const card = me.turretCards[0];
    const tc = card ? (content.turrets[card]?.cost ?? 99999) : 99999;
    for (let m = 0; m < plan.turrets && m < me.mountsOwned; m += 1) {
      if (me.turrets[m] || !card || gold < tc + 50) continue;
      out.push({ t: 'buildTurret', side, mount: m as 0 | 1 | 2 | 3, slot: 0 });
      gold -= tc;
    }
    const mine = obs.units.filter((u) => u.side === side && !u.air && u.fort === undefined).length;
    if (me.stance !== 'charge' && mine >= plan.gather) out.push({ t: 'stance', side, mode: 'charge' });
    else if (me.stance === 'charge' && mine <= plan.regroup) out.push({ t: 'stance', side, mode: 'hold' });
    while (me.queue.length + out.filter((c) => c.t === 'train').length < 5) {
      const slot = plan.order[next % plan.order.length] as TraySlot;
      const id = me.tray[slot];
      const cost = id ? (content.units[id]?.cost ?? 99999) : 99999;
      if (gold < cost) break;
      out.push({ t: 'train', side, slot });
      gold -= cost;
      next += 1;
    }
    return out;
  };
}
