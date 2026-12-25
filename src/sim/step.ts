/**
 * The tick pipeline (DESIGN B3). The steps MUST run in this order.
 */
import type { SimEvent, TimedCommand } from '@/contracts';
import { applyCommands, applyScript } from './commands';
import { hashState } from './hashState';
import { researchSystem } from './research';
import { buildSpatial } from './spatial';
import type { Ctx } from './state';
import { abilitySystem } from './systems/abilities';
import { ascendSystem } from './systems/ascend';
import { clockSystem } from './systems/clock';
import { combatSystem } from './systems/combat';
import { deathSystem } from './systems/deaths';
import { economySystem } from './systems/economy';
import { formationSystem } from './systems/formations';
import { fortDecaySystem, fortSpawnSystem, trapSystem } from './systems/forts';
import { impactSystem } from './systems/impacts';
import { leadSystem } from './lead';
import { lastStandSystem } from './systems/laststand';
import { movementSystem } from './systems/movement';
import { overrunSystem } from './systems/overrun';
import { powerSystem } from './systems/powers';
import { projectileSystem } from './systems/projectiles';
import { statusSystem } from './systems/status';
import { testudoSystem } from './systems/testudo';
import { trainingSystem } from './systems/training';
import { turretFireSystem, turretTimerSystem } from './systems/turrets';
import { winSystem } from './systems/win';

/** Hash cadence (B3 step 17): every 20 ticks. */
export const HASH_EVERY = 20;

/** Runs one 50 ms tick with this tick's commands (already sorted by side, seq). Returns its events. */
export function stepTick(ctx: Ctx, cmds: readonly TimedCommand[]): SimEvent[] {
  const s = ctx.s;
  if (s.outcome) return [];
  ctx.tick = s.tick + 1;
  s.tick = ctx.tick;
  ctx.ev = [];
  // Interpolation bookkeeping: prevX is the position at the end of the previous tick (B3 step 17, B6).
  for (const u of s.units) u.prevX = u.x;

  applyCommands(ctx, cmds); //                1. commands, then the training script
  applyScript(ctx);
  clockSystem(ctx); //                        2. clock and phase, Siege decay
  economySystem(ctx); //                      3. passive gold and XP, XP cap, Overcharge, power charge
  ascendSystem(ctx); //                       4. Ascension (queue conversion, Vanguard), turret timers,
  turretTimerSystem(ctx); //                     War Council research completion (A18.5.1)
  researchSystem(ctx);
  trainingSystem(ctx); //                     5. training and spawns; fort scaffolds complete, camps send
  fortSpawnSystem(ctx); //                       levies, traps arm and expire (A16.14.2)
  statusSystem(ctx); //                       6. statuses, regen, innate shields, auras; the spatial index
  buildSpatial(ctx); //                          (the formation pass's file order, the range queries of steps
  formationSystem(ctx); //                       7-9); the formation pass and the shields held up (A18.17.5)
  abilitySystem(ctx); //                      7. heals, Roar, EMP, Time Stop, pounce, called strikes
  combatSystem(ctx); //                       8. unit attack state machines (collect)
  turretFireSystem(ctx); //                   9. turrets, mount order, side 0 then 1 (collect); then trap
  trapSystem(ctx); //                            charges (A16.14.3, collect)
  projectileSystem(ctx); //                  10. projectiles advance; arrivals add impacts
  powerSystem(ctx); //                       11. power casts: telegraphs, due impacts
  lastStandSystem(ctx); //                   12. Last Stand arming, charge, blast
  overrunSystem(ctx); //                     13. Overrun's tramples (A18.17.17), impact resolution, then
  impactSystem(ctx); //                          knockback and pulls; then fort
  fortDecaySystem(ctx); //                       decay (A16.14.2)
  deathSystem(ctx); //                       14. deaths, bounties, on-death effects, compaction
  leadSystem(ctx); //                            then the lead's ring and a dead leader (queue item 28; off by default)
  testudoSystem(ctx); //                     15. the testudo's phases (A18.17.6), then movement
  movementSystem(ctx);
  winSystem(ctx); //                         16. win check
  if (s.tick % HASH_EVERY === 0) s.hashes.push(hashState(s)); // 17. state hash
  return ctx.ev;
}
