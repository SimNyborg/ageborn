/**
 * SK14's tool (`tools/matchStory.ts`): the jobs, the replay content, the oracle's reducers, and one real loss replayed
 * with the rope off, which must be the same match up to the first crumble.
 */
import { describe, expect, it } from 'vitest';
import type { MatchOutcome, Side } from '../../src/contracts';
import { content } from '../../src/content';
import type { DefeatFacts } from '../../src/app/defeatCause';
import type { MatchStory } from '../../src/app/matchStory';
import { loadBots } from '../lib/modules';
import {
  counterfactualJobs,
  lastStandOffContent,
  leaderRow,
  lossCases,
  loserOf,
  oracleRow,
  playStoryJob,
  projectedLast,
  ropeOffContent,
  ropeSweep,
  samePrefix,
  storyJobs,
  survives,
  SK14_DEFAULTS,
  type LossCase,
  type StoryJob,
  type StoryResult,
} from '../matchStory';

const facts = (baseDamageBp: number, ropeDamageBp: number, lastStandKills = 0): DefeatFacts => ({ baseDamageBp, ropeDamageBp, lastStandKills, lastStandAtMs: lastStandKills > 0 ? 1000 : null });
const out = (winner: Side | null, reason: MatchOutcome['reason'], baseHpBp: [number, number], tick = 8000): MatchOutcome => ({ winner, reason, tick, baseHpBp });

function result(o: Partial<StoryResult> & Pick<StoryResult, 'id'>): StoryResult {
  return {
    tag: 'mirror',
    seed: 1,
    subject: null,
    cf: 'none',
    of: null,
    jitter: 0,
    outcome: null,
    ticks: 8000,
    story: null,
    facts: [facts(0, 0), facts(0, 0)],
    ropeAt: [null, null],
    hpAtRopeBp: [null, null],
    lastStandKillAt: [null, null],
    firstCrumble: null,
    firstBlast: null,
    factsAtRope: [null, null],
    hashes: [],
    ms: 0,
    ...o,
  };
}

describe('SK14 jobs and replay content', () => {
  it('plays mirrors with swapped streams and the decisive pair in both seats', () => {
    const jobs = storyJobs({ ...SK14_DEFAULTS, mirror: 4, pairs: 4 });
    expect(jobs.map((j) => j.tag)).toEqual(['mirror', 'mirror', 'mirror', 'mirror', 'pair', 'pair', 'pair', 'pair']);
    expect(jobs.map((j) => j.id)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(jobs[1]?.seats).toEqual([
      { kind: 'bot', generalId: 'echo', tier: 7, seedSide: 1 },
      { kind: 'bot', generalId: 'echo', tier: 7, seedSide: 0 },
    ]);
    expect(jobs[4]?.subject).toBe(0);
    expect(jobs[5]?.subject).toBe(1);
    expect(jobs[5]?.seats[1]).toEqual({ kind: 'proxy', proxy: 'steady_ctrbank' });
  });

  it('turns the rope off (only the crumble) and Last Stand off (only the blast), with their own hash', () => {
    const r = ropeOffContent(content);
    const esc = r.formats.short?.escalation ?? [];
    expect(esc.length).toBeGreaterThan(0);
    expect(esc.every((s) => s.crumbleBpPerSec === 0)).toBe(true);
    expect(esc.map((s) => s.baseDamageBp)).toEqual((content.formats.short?.escalation ?? []).map((s) => s.baseDamageBp));
    expect(r.formats.short?.finalBellMs).toBe(content.formats.short?.finalBellMs);
    expect(r.hash).not.toBe(content.hash);
    const l = lastStandOffContent(content);
    expect(l.economy.lastStand).toMatchObject({ damagePerP: 0, knockback: 0, thresholdBp: content.economy.lastStand.thresholdBp, autoBp: content.economy.lastStand.autoBp });
    // the live content is untouched
    expect(content.economy.lastStand.damagePerP).toBeGreaterThan(0);
    expect((content.formats.short?.escalation ?? []).some((s) => s.crumbleBpPerSec > 0)).toBe(true);
  });

  it('replays a loss only where the rope took the loser or their Last Stand killed its troops', () => {
    const jobs: StoryJob[] = storyJobs({ ...SK14_DEFAULTS, mirror: 4, pairs: 0 });
    const results = [
      result({ id: 0, outcome: out(0, 'baseDestroyed', [5000, 0]), ropeAt: [null, 7000], lastStandKillAt: [null, 6000] }),
      result({ id: 1, outcome: out(null, 'finalBell', [5000, 5000]), ropeAt: [7000, 7000] }),
      result({ id: 2, outcome: out(1, 'baseDestroyed', [0, 5000]), ropeAt: [null, 7000] }),
      result({ id: 3, outcome: out(1, 'baseDestroyed', [0, 5000]) }),
    ];
    const cf = counterfactualJobs(results, jobs, 10, 100);
    expect(cf.picked.map((r) => r.id)).toEqual([0, 2, 3]);
    expect(cf.jobs.map((j) => [j.id, j.of, j.cf, j.jitter ?? 0])).toEqual([
      [100, 0, 'rope', 0],
      [101, 0, 'rope', 1],
      [102, 0, 'rope', 2],
      [103, 0, 'rope', 3],
      [104, 0, 'rope', 4],
      [105, 0, 'ropeBlind', 0],
      [106, 0, 'lastStand', 0],
    ]);
    expect(loserOf(results[1]!)).toBeNull();
  });
});

describe('SK14 reducers', () => {
  it("counts the story leader's wins over decided matches", () => {
    const st = (leader: Side, lead: [number, number], kill: [number, number]): MatchStory =>
      ({ turningPoint: { leader, by: 'army', atMs: 1000, decisiveMs: 5000, moment: { kind: 'none' } }, armyLeadMs: lead, killValue: kill, tradeGold: kill, durationMs: 9000 }) as unknown as MatchStory;
    const row = leaderRow([
      result({ id: 0, outcome: out(0, 'baseDestroyed', [5000, 0]), story: st(0, [10, 5], [100, 50]) }),
      result({ id: 1, outcome: out(1, 'baseDestroyed', [0, 5000]), story: st(0, [10, 5], [100, 100]) }),
      result({ id: 2, outcome: out(null, 'finalBell', [5000, 5000]), story: st(0, [10, 5], [100, 50]) }),
    ]);
    expect(row.decided).toBe(2);
    expect(row.turningPoint.value).toBe(50);
    expect(row.longerLead.value).toBe(50);
    // a tie in troop value killed is left out
    expect(row.trade.n).toBe(1);
    expect(row.trade.value).toBe(100);
    expect(row.toDecisiveSec).toBe(4);
  });

  it('a loser survives a replay unless its base is destroyed', () => {
    expect(survives(result({ id: 0, outcome: out(0, 'finalBell', [6000, 4000]) }), 1)).toBe(true);
    expect(survives(result({ id: 0, outcome: out(1, 'baseDestroyed', [0, 3000]) }), 1)).toBe(true);
    expect(survives(result({ id: 0, outcome: out(0, 'baseDestroyed', [3000, 0]) }), 1)).toBe(false);
    expect(survives(result({ id: 0, outcome: out(null, 'bothDestroyed', [0, 0]) }), 1)).toBe(false);
  });

  it('compares the once-a-second hashes before a tick', () => {
    expect(samePrefix([1, 2, 3, 4], [1, 2, 9, 9], 60)).toBe(true);
    expect(samePrefix([1, 2, 3, 4], [1, 2, 9, 9], 61)).toBe(false);
    expect(samePrefix([1, 2, 3], [1, 7, 3], 200)).toBe(false);
  });

  it('projects whether the base would have lasted to the Bell at the troops’ rate after the rope began', () => {
    // rope at 6000, dead at 7000 (1000 ticks), Bell at 8000 (2000 ticks to go); 40% left at the rope, troops did 30% after it
    const r = result({ id: 0, outcome: out(0, 'baseDestroyed', [5000, 0], 7000), ropeAt: [null, 6000], hpAtRopeBp: [null, 4000], factsAtRope: [null, facts(6000, 100)], facts: [facts(0, 0), facts(10_000, 1100)] });
    // troops: (10000 − 6000) − (1100 − 100) = 3000; projected to the Bell 6000; 4000 ÷ 6000 = 66.66%
    expect(projectedLast(r, 1, 8000)).toBe(6666);
    expect(projectedLast(r, 0, 8000)).toBeNull();
    expect(projectedLast(r, 1, null)).toBeNull();
  });

  it('scores the classifier against the measured causes, with recall and false positives', () => {
    const c = (said: 'rope' | 'lastStand' | null, measured: LossCase['measured'], ropeDamage = 0): LossCase =>
      ({
        id: 0,
        seed: 0,
        loser: 1,
        facts: facts(10_000, ropeDamage, said === 'lastStand' ? 9 : 0),
        said: said === null ? null : said === 'rope' ? { kind: 'rope', shareBp: ropeDamage } : { kind: 'lastStand', kills: 9, atMs: 1000 },
        ropeSaves: measured === 'rope',
        lastStandSaves: measured === 'lastStand',
        measured,
        ropeShareOfLeftBp: ropeDamage,
        projectedLastBp: null,
        ropeVotes: null,
        ropeReplays: 0,
        measuredMajority: measured,
        ropeBlindSaves: measured === 'rope',
        ropeReplayEndTick: null,
        ropeAtTick: null,
        endTick: 0,
        armyAtRope: null,
        baseGapAtRope: null,
        ropePrefixSame: true,
        lastStandPrefixSame: null,
      }) as LossCase;
    const cases = [c('rope', 'rope', 6000), c('rope', 'none', 5000), c(null, 'rope', 3000), c(null, 'none'), c('lastStand', 'lastStand')];
    const row = oracleRow(cases);
    expect(row.agreement.value).toBe(60);
    expect(row.ropeRecall.value).toBe(50);
    expect(row.ropeFalsePositives).toBe(1);
    expect(row.lastStandRecall.value).toBe(100);
    expect(row.confusion).toEqual({ 'rope→rope': 1, 'rope→none': 1, 'none→rope': 1, 'none→none': 1, 'lastStand→lastStand': 1 });
    expect(row.prefixSame.value).toBe(100);
    // the sweep at 30% of all damage names the third case too
    const at30 = ropeSweep(cases).find((s) => s.rule === 'damage' && s.thresholdPct === 30)!;
    expect(at30.row.ropeRecall.value).toBe(100);
  });

  it('builds a loss case from the original and its replays', () => {
    const orig = result({ id: 7, outcome: out(0, 'baseDestroyed', [5000, 0]), facts: [facts(0, 0), facts(10_000, 5000)], ropeAt: [null, 6000], hpAtRopeBp: [null, 5000], firstCrumble: 5000, hashes: [1, 2, 3] });
    const rope = result({ id: 8, cf: 'rope', of: 7, outcome: out(0, 'finalBell', [6000, 2000]), hashes: [1, 2, 3] });
    const [lc] = lossCases([orig], [rope], 8000);
    expect(lc).toMatchObject({ id: 7, loser: 1, measured: 'rope', ropeSaves: true, lastStandSaves: null, said: { kind: 'rope' }, ropeShareOfLeftBp: 10_000, ropePrefixSame: true, ropeAtTick: 6000 });
  });
});

describe('SK14 on a real match', () => {
  it('replays a mirror loss with the rope off as the same match up to the first crumble', async () => {
    const bots = await loadBots();
    const jobs = storyJobs({ ...SK14_DEFAULTS, mirror: 2, pairs: 0 });
    // the first mirror seed whose loser the rope took (seed 58,014 does at the time of writing; look a little further if not)
    let found: { orig: StoryResult; job: StoryJob } | null = null;
    for (let i = 0; i < 6 && !found; i += 1) {
      const job = { ...(jobs[0] as StoryJob), id: i, seed: SK14_DEFAULTS.seed + i };
      const orig = playStoryJob(job, bots, content);
      const l = loserOf(orig);
      if (l !== null && orig.ropeAt[l] !== null) found = { orig, job };
    }
    expect(found).not.toBeNull();
    const { orig, job } = found!;
    const again = playStoryJob(job, bots, content);
    expect(again.hashes).toEqual(orig.hashes);
    expect(again.story).toEqual(orig.story);
    const replay = playStoryJob({ ...job, cf: 'rope', of: job.id, tag: 'cf' }, bots, content);
    expect(samePrefix(orig.hashes, replay.hashes, orig.firstCrumble!)).toBe(true);
    // the replay never crumbles
    expect(replay.firstCrumble).toBeNull();
    expect(replay.facts[0].ropeDamageBp + replay.facts[1].ropeDamageBp).toBe(0);
    // an ensemble replay (one bot's commands 2 ticks late from the crumble) is the same match up to the crumble too
    const jittered = playStoryJob({ ...job, cf: 'rope', of: job.id, tag: 'cf', jitter: 3, jitterFrom: orig.firstCrumble! }, bots, content);
    expect(samePrefix(orig.hashes, jittered.hashes, orig.firstCrumble!)).toBe(true);
    expect(jittered.firstCrumble).toBeNull();
  }, 120_000);
});
