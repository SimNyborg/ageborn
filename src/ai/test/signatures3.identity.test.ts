/**
 * The drop-3 switch in the AI (DESIGN A18.17.13, docs/signatures/PLAN-3.md 6.5): every drop-3 rule keys on content
 * fields that live, drop-1 and drop-2 content do not carry (`AttackDef.fuse`, `dive`, `cover.hardlight`,
 * `emp.hardlightOffMs`, `heal.tags`, a `timeStop` mark, `SignatureDef.primed`; `CardBook.sig3Active`) or on observation
 * fields the sim emits only for them (`fuse`, `diving`, `coverOff`, `primed`). So these fixed bot-vs-bot matches end in
 * the same state hash, with the same command stream, as they did on origin/main-ipy06f at 9c121745, before any drop-3
 * rule existed: live matches in the drop-3 ages (Modern, the Future), drop-2 matches (Gunpowder, Industrial, Modern,
 * a Standard War) and a drop-1 Short War. The live regression set itself is `signatures.live.test.ts`.
 *
 * Re-record only for an intended change to these contents, never for a drop-3 rule. Who re-records: the track whose
 * change moves a row (a drop-2 number change, F2's or GATES' rows, moves the drop-2 rows; a live change moves the live
 * rows), in the same commit, with the reason in a comment on the row, as `signatures.live.test.ts` does; the lead
 * approves it in that track's review.
 */
import { describe, expect, it } from 'vitest';
import { contentFor } from '@/content/drops';
import { playFixed, type FixedCase, type FixedResult } from './sigRuns';

interface Row {
  drop: 0 | 1 | 2;
  k: FixedCase;
  at: FixedResult;
}

/** Recorded at 9c121745 (origin/main-ipy06f, 2026-12-25). */
const ROWS: readonly Row[] = [
  {
    drop: 0,
    k: { name: 'w1.modern kettle VII vs rook IX', format: 'w1.modern', seed: 305, generals: ['kettle', 'rook'], tiers: [7, 9], level: 7, plans: 'general' },
    // A2.7 reach retarget (SIM_VERSION 10.1.0, 2026-12-27); was { ticks: 5480, winner: 0, commands: 97, commandHash: 504203855, finalHash: 1384209779 }
    at: { ticks: 5480, winner: 0, commands: 97, commandHash: 504203855, finalHash: 1313878487 },
  },
  {
    drop: 0,
    k: { name: 'w1.future twins VIII vs boomsworth VI', format: 'w1.future', seed: 306, generals: ['twins', 'boomsworth'], tiers: [8, 6], level: 7, plans: 'general' },
    // Item 55 design-4 (FIX55-OPPONENTS, 2026-12-25): Ada's new Future plan; same winner, at the window's end.
    // Was { ticks: 5797, winner: 1, commands: 124, commandHash: 4187320986, finalHash: 1140641142 }
    // Ada & Ivo's weight swap (`src/ai/controller.ts`): Ada's weights in the Future; the higher
    // tier (the Twins, VIII) now wins. Was { ticks: 7200, winner: 1, commands: 171, commandHash: 120280283, finalHash: 3516225505 }
    // Review round 3: the Future keeps its old troops (Ada shows by the Cryo Pod and her weights); Boomsworth wins again,
    // as before item 55. Was { ticks: 7200, winner: 0, commands: 177, commandHash: 3935317855, finalHash: 2720749484 }
    // TOP-TIERS 2a (2027-01-02: one base turret on spare gold at tiers VIII-X); same winner. Was { ticks: 6300, winner: 1, commands: 130, commandHash: 281339078, finalHash: 2059363234 }
    at: { ticks: 6647, winner: 1, commands: 155, commandHash: 731260241, finalHash: 2349417170 },
  },
  {
    drop: 1,
    k: { name: 'short boomsworth VI vs twins VII', format: 'short', seed: 304, generals: ['boomsworth', 'twins'], tiers: [6, 7], level: 7, plans: 'general' },
    // Item 55 design-4 (FIX55-OPPONENTS, 2026-12-25): Ada & Ivo's new plan; the higher tier (the Twins, VII) now wins.
    // Was { ticks: 8932, winner: 0, commands: 217, commandHash: 262468635, finalHash: 1151405784 }
    // A2.7 reach retarget (SIM_VERSION 10.1.0, 2026-12-27); was { ticks: 9520, winner: 1, commands: 233, commandHash: 1809660801, finalHash: 2283932200 }
    at: { ticks: 9480, winner: 1, commands: 222, commandHash: 4003180206, finalHash: 710728612 },
  },
  {
    drop: 2,
    k: { name: 'w1.gunpowder ledger V vs tempest VII', format: 'w1.gunpowder', seed: 301, generals: ['ledger', 'tempest'], tiers: [5, 7], level: 7, plans: 'general' },
    // DROP2-NUMBERS (2027-01-01; drop 2 content a6c6e5b2: the Grenadier's HP 262, the matrices regenerated): the
    // window ends the other way. Was { ticks: 7200, winner: 0, commands: 156, commandHash: 1493272511, finalHash: 1024972029 }
    // MERGE15 push 57 ruling 4 (2027-01-02): the bots' lane-power rules. Was { ticks: 7200, winner: 1, commands: 165,
    // commandHash: 583586548, finalHash: 2927205244 }; the reload rate counted once in that wait moves the commands only
    at: { ticks: 7200, winner: 1, commands: 168, commandHash: 1375194865, finalHash: 1936037612 },
  },
  {
    drop: 2,
    k: { name: 'w1.industrial rook VII vs moss VIII', format: 'w1.industrial', seed: 302, generals: ['rook', 'moss'], tiers: [7, 8], level: 7, plans: 'general' },
    // re-recorded at F2 round 3 (f2-lead; drop 2 content 8fd22de2: the raiders held back, the Steam Golem at today's
    // charge pace, the Iron Mantlet's HP 380, the Armoured Car's Hardened 11, X2 regenerated); was 6380 ticks, 146 commands
    // re-recorded at round 3's reading (f2-lead-r3; drop 2 content 30643b66: the Iron Mantlet's HP 410, X2 regenerated);
    // same winner, at the window's end. Was { ticks: 6681, winner: 0, commands: 156, commandHash: 279672222, finalHash: 4256060192 }
    // DROP2-BOTS (2027-01-02: drop 2's near-tie rule and the tunneler's worth in the AI); same winner and length.
    // Was { ticks: 7200, winner: 0, commands: 167, commandHash: 2391243388, finalHash: 3913716084 }
    // TOP-TIERS 2a (2027-01-02: one base turret on spare gold at tiers VIII-X); same winner. Was { ticks: 7200, winner: 0, commands: 169, commandHash: 874635178, finalHash: 1342449874 }
    at: { ticks: 6357, winner: 0, commands: 141, commandHash: 2705525333, finalHash: 4046670835 },
  },
  {
    drop: 2,
    k: { name: 'w1.modern kettle VII vs rook IX', format: 'w1.modern', seed: 305, generals: ['kettle', 'rook'], tiers: [7, 9], level: 7, plans: 'general' },
    // A2.7 reach retarget (SIM_VERSION 10.1.0, 2026-12-27); was { ticks: 7200, winner: 0, commands: 144, commandHash: 219721203, finalHash: 462993416 }
    // DROP2-BOTS (as above), then DROP1-MODERN-LANE (2027-01-02: drop 1's Bazooka Trooper at damage 69, inherited by
    // drop 2; a Modern match). Was { ticks: 7200, winner: 0, commands: 145, commandHash: 100846836, finalHash: 104417902 }
    at: { ticks: 5589, winner: 0, commands: 99, commandHash: 4154626924, finalHash: 7195563 },
  },
  {
    drop: 2,
    k: { name: 'standard echo IX vs warden VII', format: 'standard', seed: 303, generals: ['echo', 'warden'], tiers: [9, 7], level: 7, plans: 'general' },
    // re-recorded at F2 round 3 (as above, and the Grand Marshal's War Cry every 7 s); was 13780 ticks, 328 commands
    // A2.7 reach retarget (SIM_VERSION 10.1.0, 2026-12-27); was { ticks: 14023, winner: 0, commands: 338, commandHash: 266479396, finalHash: 3382950989 }
    // DROP2-NUMBERS (as above); same winner. Was { ticks: 13840, winner: 0, commands: 330, commandHash: 2215075046, finalHash: 3503703529 }
    // TOP-TIERS 2a (2027-01-02: one base turret on spare gold at tiers VIII-X); same winner. Was { ticks: 13217, winner: 0, commands: 314, commandHash: 1187842221, finalHash: 965628850 }
    at: { ticks: 12688, winner: 0, commands: 302, commandHash: 134662922, finalHash: 1586733048 },
  },
];

describe('signatures drop 3: the bots play live, drop-1 and drop-2 content exactly as before', () => {
  for (const r of ROWS) {
    it(`drop ${r.drop}, ${r.k.name}: same commands, same final hash`, () => {
      expect(playFixed(contentFor({ signatures: r.drop }), r.k)).toEqual(r.at);
    }, 180000);
  }
});
