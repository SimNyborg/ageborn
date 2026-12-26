/**
 * Clock-driven state (DESIGN A6.3, A6.7, A9.1, A15.4, B8): the Sundial (+1 ready capsule every 5 h,
 * holds 34), a Clay meter left full by the 3 → 2 pip change, the retired Supply allowance (it no
 * longer grows), the daily and weekly quest resets, and the Daily Challenge's reward bank. Clock
 * tampering is accepted (A6.3): moving the clock only changes when the next reset happens, the banks
 * cap everything.
 */
import type { SaveDoc } from '@/contracts';
import type { Content } from '@/content';
import { accrueCharges, restartSundialOnce, settleClayMeter } from './charges';
import { retireTiers } from './capsules/retire';
import { accrueDaily, dailyRecord } from './daily';
import { grantLegacySkillAeons } from './legacyAeons';
import { settleFoldAtTick } from './conquest';
import { refreshQuests } from './quests';
import { withoutUnreleased } from './release';
import type { LocalTime } from './time';
import { fillNewTroopSlots } from './warplan';
import { fillRankFrames } from './ranks';
import { tickFounder } from './founder';

/** Brings every timer up to `lt`. Returns the same object when nothing changed. */
export function tickTimersAt(s: SaveDoc, t: Content, lt: LocalTime): SaveDoc {
  // The release gate: a save holding a card whose art has not shipped loads without it (`release.ts`).
  let save = withoutUnreleased(s, t);
  // A18.9: the sixth (save v4) and seventh (save v13) troop slots are filled once at the first tick after load.
  save = fillNewTroopSlots(save, t);
  // Queue item 9 (save v17): the released service frames of the reached rank, once the ranks switch is on.
  save = fillRankFrames(save, t);
  // Queue item 35: the founder grant in the open window, and a repaired mark settled (only with the switch on)
  save = tickFounder(save, t, lt.t);
  // A6.4, B8: the capsule ladder migration's one-time legacy skill Aeons
  save = grantLegacySkillAeons(save, t, lt.t);
  // Item 55 P1: once, the tray and the ladder card move to the five-tier ladder (Jade and Platinum retired).
  save = retireTiers(save, t);
  // A18.7.10 (item 55 design-8, round 3 FIX 1): a Conqueror chest the track had already reached when the fold went on.
  // Release review F5: what it paid, and the fold itself for a save that held Conquest stars, wait in `foldNotice`
  // for Home to tell (never silently).
  save = settleFoldAtTick(save, t, lt.t);
  // Save v10: a bank that was full at the old cap restarts its period now (one-for-one carry-over).
  save = restartSundialOnce(save, lt.t);
  save = accrueCharges(save, t, lt.t);
  // A6.3 (2026-09-30): a meter already at the new pip count becomes its Clay capsule once.
  save = settleClayMeter(save, t, lt.t);
  save = accrueDaily(save, t, lt);
  save = refreshQuests(save, t, lt);
  const daily = dailyRecord(save, t, lt);
  return daily === save.daily ? save : { ...save, daily };
}
