/**
 * The release switch in the AI (DESIGN A18.17.13, docs/signatures/ai-1.md "The rule above all"): every signature
 * rule keys on content fields that live content does not carry (`cover`, `raider`, `hardened`, `testudo`,
 * `firstHitBonus.runUpLu`, `AttackDef.shove|shatter`, `UnitDef.formation`, `economy.formation.links`) or on
 * observation fields the sim emits only for them (`charging`, `formation`, `testudo`). So on the live content the
 * bots play exactly as before: these fixed bot-vs-bot matches end in the same state hash, with the same command
 * stream, as they did at c05a3fd, before any signature rule existed.
 *
 * Re-record only for an intended live change (the switch-on commit plays drop 1 live; then these cases move to
 * `contentFor({ signatures: 0 })` as they are, or are re-recorded with the lead's approval).
 *
 * One intended live change so far: SIG-AI job 2 (2026-12-21, `balls.ts`), the answer to a held long-range ball, a
 * live rule outside the drops. Four of the 18 matches moved, each where one side held with Long range troops and a
 * tier V+ bot on the other side read its ball (held, never set): `short boomsworth VI vs twins VII` (Twins read
 * Boomsworth's ball 28 times from 4:08; same winner, 16 s sooner), fuzz case 1 (Warden VIII read Moss's from 5:48;
 * same winner), fuzz case 3 (Tempest X read Boomsworth's from 3:48, Boomsworth Tempest's from 9:53; the tier X side
 * now wins) and fuzz case 5 (Tempest VI read Echo's from 4:46; the winner flips at equal tiers). The other 14 keep
 * their c05a3fd results.
 *
 * The second, SIG-AI job 3 (2026-12-22, `balls.ts`), the answer to a held shield ball, moved none of the 18: no side
 * held a line a quarter Shield Wall troops for 20 s, so no bot read one, and every match keeps its job-2 result (and
 * so did job 4's mix for that answer).
 *
 * The third, F1-AI (2026-12-23, `brain.ts`; review 9's S2s "over-commit flicker" and "the Hold flag hunts"): a
 * mistaken stance now starts the 8 s stance dwell as a chosen one does, and the Hold flag gets a margin on its switch
 * between defending and the army's centre and makes no move the opposite way of its last within 4 s. Every match
 * where a tier V+ bot holds moved: 14 of the 18 (all but `short pip I vs kettle III`, `w1.stone echo 0 vs echo II` and
 * fuzz cases 0 and 2, whose bots never hold). Four winners changed, each towards the higher tier or between equals:
 * `short rook VIII vs tempest VIII` and fuzz case 5 (equal tiers), `w2.stone tempest IX vs ledger VI` (now tier IX)
 * and `standard rook IX vs warden X` (now tier X, 84 s sooner than the old Final Bell result). Since the over-commit
 * now lasts the dwell, the bot makes none into a held ball it reads.
 */
import { describe, expect, it } from 'vitest';
import { fnv1a32 } from '@/core';
import { contentFor } from '@/content/drops';
import { botProfile } from '@/ai';
import { fuzzCase } from './runs';
import { LIVE_CASES, playBots, playFixed, type FixedResult } from './sigRuns';

/**
 * Recorded at c05a3fd (2026-12-15) on `contentFor({ signatures: 0 })`; one row re-recorded for SIG-AI job 2, ten for
 * F1-AI, two for item 55 design-4 (the Twins' plan, a live content change).
 */
const RECORDED: Readonly<Record<string, FixedResult>> = {
  'short pip I vs kettle III': { ticks: 4934, winner: 1, commands: 76, commandHash: 1312727139, finalHash: 2737871901 },
  // F1-AI (2026-12-23); was { ticks: 8340, winner: 1, commands: 173, commandHash: 2928678019, finalHash: 3553136529 }
  'short moss III vs ledger V': { ticks: 8460, winner: 1, commands: 181, commandHash: 3723905343, finalHash: 1601195388 },
  // SIG-AI job 2 (2026-12-21); was { ticks: 9180, winner: 1, commands: 230, commandHash: 1754156796, finalHash: 1879993543 }
  // F1-AI (2026-12-23); was { ticks: 8868, winner: 1, commands: 225, commandHash: 3173638367, finalHash: 1738702654 }
  // Item 55 design-4 (FIX55-OPPONENTS, 2026-12-25): Ada & Ivo's new plan; same winner, 25 s sooner.
  // Was { ticks: 9400, winner: 1, commands: 243, commandHash: 360220365, finalHash: 3939618422 }
  'short boomsworth VI vs twins VII': { ticks: 8900, winner: 1, commands: 233, commandHash: 3064463040, finalHash: 2698767489 },
  // F1-AI (2026-12-23); was { ticks: 10200, winner: 0, commands: 287, commandHash: 2100236140, finalHash: 3681025631 }
  'short rook VIII vs tempest VIII': { ticks: 10200, winner: 1, commands: 269, commandHash: 708015063, finalHash: 2431328845 },
  // F1-AI (2026-12-23); was { ticks: 8640, winner: 0, commands: 191, commandHash: 1468617862, finalHash: 2134842517 }
  'short warden X vs echo V': { ticks: 9647, winner: 0, commands: 256, commandHash: 851850652, finalHash: 1841805873 },
  'w1.stone echo 0 vs echo II': { ticks: 6272, winner: 1, commands: 77, commandHash: 3212567351, finalHash: 3952698730 },
  // F1-AI (2026-12-23); was { ticks: 4740, winner: 0, commands: 82, commandHash: 1420853496, finalHash: 338557194 }
  'w1.bronze kettle IV vs rook VII': { ticks: 4983, winner: 0, commands: 91, commandHash: 1343515643, finalHash: 513433796 },
  // F1-AI (2026-12-23); was { ticks: 7200, winner: 1, commands: 173, commandHash: 1415743423, finalHash: 3404664330 }
  'w1.medieval moss IV vs boomsworth VII': { ticks: 7200, winner: 1, commands: 179, commandHash: 2756986710, finalHash: 120157606 },
  // F1-AI (2026-12-23); was { ticks: 8203, winner: 1, commands: 212, commandHash: 663706284, finalHash: 41765557 }
  'w2.stone tempest IX vs ledger VI': { ticks: 7806, winner: 0, commands: 191, commandHash: 1960944714, finalHash: 3408994127 },
  // F1-AI (2026-12-23); was { ticks: 6740, winner: 0, commands: 105, commandHash: 3335350479, finalHash: 2080293842 }
  // Item 55 design-4 (FIX55-OPPONENTS, 2026-12-25): Ada & Ivo's new plan; same winner, 3 s later.
  // Was { ticks: 6253, winner: 0, commands: 92, commandHash: 1979715732, finalHash: 662985067 }
  'w2.bronze twins VIII vs pip II': { ticks: 6311, winner: 0, commands: 103, commandHash: 497842615, finalHash: 2273543175 },
  // F1-AI (2026-12-23); was { ticks: 15000, winner: 0, commands: 354, commandHash: 968338122, finalHash: 1609903912 }
  'standard rook IX vs warden X': { ticks: 13320, winner: 1, commands: 316, commandHash: 757734982, finalHash: 3990842446 },
  // F1-AI (2026-12-23); was { ticks: 14500, winner: 0, commands: 338, commandHash: 1403681064, finalHash: 2726631117 }
  'standard echo VII vs echo V': { ticks: 14420, winner: 0, commands: 354, commandHash: 2432788121, finalHash: 1470198062 },
};

/**
 * The first fuzz cases (`runs.ts`: random plans, Generals, tiers, levels, formats, modifiers), recorded at c05a3fd;
 * cases 1, 3 and 5 re-recorded for SIG-AI job 2, cases 1, 3, 4 and 5 for F1-AI.
 */
const RECORDED_FUZZ: readonly FixedResult[] = [
  { ticks: 3468, winner: 0, commands: 44, commandHash: 3634879147, finalHash: 554996264 },
  { ticks: 9019, winner: 1, commands: 210, commandHash: 3653362594, finalHash: 3485606337 }, // job 2 was 9042, 1, 229, 3184960808, 1460631461; F1-AI was 9085, 1, 224, 2983593610, 1853639743
  { ticks: 8960, winner: 1, commands: 122, commandHash: 3669507584, finalHash: 2811453040 },
  { ticks: 13160, winner: 0, commands: 328, commandHash: 3838053856, finalHash: 1983357868 }, // job 2 was 14880, 1, 414, 1644358539, 1150776745; F1-AI was 14260, 0, 409, 1470066014, 3294527305
  { ticks: 7096, winner: 1, commands: 96, commandHash: 2570974973, finalHash: 1300518490 }, // F1-AI was 7018, 1, 100, 1208118857, 174298278
  { ticks: 12734, winner: 1, commands: 293, commandHash: 43193735, finalHash: 3496816494 }, // job 2 was 15000, 1, 401, 1826044925, 875278023; F1-AI was 12660, 0, 336, 2784110730, 1621835368
];

describe('signatures: the bots play live content exactly as before (A18.17.13)', () => {
  const live = contentFor({ signatures: 0 });

  for (const k of LIVE_CASES) {
    it(`${k.name}: same commands, same final hash`, () => {
      expect(playFixed(live, k)).toEqual(RECORDED[k.name]);
    }, 120000);
  }

  it('the first fuzz cases (random plans, levels, modifiers): same commands, same final hash', () => {
    const got = RECORDED_FUZZ.map((_, i) => {
      const c = fuzzCase(i);
      const profiles = [0, 1].map((s) =>
        botProfile(c.cfg.content, { generalId: c.generals[s] as string, tier: c.tiers[s] as number, mistakeBonusBp: c.bonus[s] as number }),
      ) as [ReturnType<typeof botProfile>, ReturnType<typeof botProfile>];
      expect(c.cfg.content).toBe(live);
      const r = playBots(c.cfg, profiles);
      return { ticks: r.ticks, winner: r.outcome?.winner ?? -1, commands: r.commands.length, commandHash: fnv1a32(JSON.stringify(r.commands)), finalHash: r.finalHash };
    });
    expect(got).toEqual(RECORDED_FUZZ);
  }, 240000);
});
