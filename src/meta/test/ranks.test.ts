/**
 * Service ranks (queue item 9; design item9-item1 6.1-6.3, 6.6, 6.7, 6.12 and addendum A).
 */
import { describe, expect, it } from 'vitest';
import type { SaveDoc } from '@/contracts';
import { ranksPreview, type Content } from '@/content';
import { createMeta } from '../index';
import { addCountingWin, fillRankFrames, nextRank, onlineRankFor, opensArmy, rankAt, rankOf, rankProgress, serviceFrames } from '../ranks';
import { onlinePlayerFor } from '../onlinePlayer';
import { META_FLAGS } from '../rules';
import { seedSfc32 } from '@/core';
import { C, clock, DAY, M, matchInput, scripted } from './helpers';

/** The content with the switch on and the service frames released (what P3 ships). */
const CR: Content = ranksPreview(C);
const MR = createMeta(CR);
/** Players today, whatever the live data says: the switch off and the service frames unreleased. The release flips
 *  both in the data, and these tests keep proving the off state (and the unreleased-frame guard) after it. */
const OFF: Content = {
  ...C,
  ranks: { ...C.ranks, enabled: false },
  cosmetics: { ...C.cosmetics, frames: C.cosmetics.frames.map((f) => (f.rank !== undefined ? { ...f, released: false } : f)) },
};
const MO = createMeta(OFF);
/** The switch on with the frames still unreleased (the art not shipped). */
const ON_UNRELEASED: Content = { ...OFF, ranks: { ...OFF.ranks, enabled: true } };

const withWins = (s: SaveDoc, n: number): SaveDoc => ({ ...s, stats: { ...s.stats, countingWins: n } });
const rankSteps = (steps: readonly { kind: string }[]) => steps.filter((x) => x.kind === 'rank');

function playOn(meta: typeof M, t: Content, s: SaveDoc, mode: Parameters<typeof matchInput>[0], res: 'win' | 'loss' | 'draw', o: { reason?: 'retreat' } = {}) {
  const c = clock();
  const opp = meta.pickOpponent(s, mode, t, c);
  return meta.applyMatchResult(s, matchInput(mode, res, opp, o.reason ? { reason: o.reason } : {}), t, c);
}

describe('the rank table and the count', () => {
  it('derives the rank from the count: the highest threshold met; rank 1 at 0', () => {
    expect(rankAt(C, 0).id).toBe('pioneer');
    expect(rankAt(C, 1).id).toBe('pioneer');
    expect(rankAt(C, 2).id).toBe('leader_five');
    expect(rankAt(C, 169).id).toBe('strategos');
    expect(rankAt(C, 170).id).toBe('man_at_arms');
    expect(rankAt(C, 3940).id).toBe('lord_high_admiral');
    expect(rankAt(C, 1_000_000).index).toBe(40);
    expect(nextRank(C, rankAt(C, 3940))).toBeNull();
  });

  it('progress: "41 of 58 wins to Castellan" style, and nothing left at the top', () => {
    const s = withWins(scripted(1), 268 + 41);
    const p = rankProgress(s, C);
    expect(p.rank.id).toBe('knight_banneret');
    expect(p.next?.id).toBe('castellan');
    expect([p.into, p.span, p.left]).toEqual([41, 58, 17]);
    expect(rankProgress(withWins(s, 5000), C)).toMatchObject({ next: null, into: 0, span: 0, left: 0 });
  });

  it('call-up ranks open an army: 6, 11, 16 ... 36', () => {
    const opens = C.ranks.list.filter((r) => opensArmy(C, r)).map((r) => r.index);
    expect(opens).toEqual([6, 11, 16, 21, 26, 31, 36]);
  });

  it('counting wins add 1 whatever the switch; skirmish, tutorial, losses, draws and Retreats add nothing', () => {
    for (const [meta, t] of [
      [M, C],
      [MR, CR],
    ] as const) {
      const s = scripted(2);
      expect(playOn(meta, t, s, 'ladder', 'win').save.stats.countingWins).toBe(s.stats.countingWins + 1);
      expect(playOn(meta, t, s, 'daily', 'win').save.stats.countingWins).toBe(s.stats.countingWins + 1);
      for (const [mode, res] of [
        ['skirmish', 'win'],
        ['ladder', 'loss'],
        ['ladder', 'draw'],
        ['daily', 'loss'],
      ] as const) {
        expect(playOn(meta, t, s, mode, res).save.stats.countingWins, `${mode} ${res}`).toBe(s.stats.countingWins);
      }
      expect(playOn(meta, t, s, 'ladder', 'loss', { reason: 'retreat' }).save.stats.countingWins).toBe(s.stats.countingWins);
    }
  });

  it('no sequence of results lowers the rank', () => {
    let s = scripted(3);
    const c = clock();
    let best = rankOf(s, CR).index;
    const results = ['win', 'loss', 'loss', 'win', 'draw', 'win', 'loss'] as const;
    for (let i = 0; i < 40; i += 1) {
      const res = results[i % results.length]!;
      const opp = MR.pickOpponent(s, 'ladder', CR, c);
      s = MR.applyMatchResult(s, matchInput('ladder', res, opp), CR, c).save;
      const now = rankOf(s, CR).index;
      expect(now).toBeGreaterThanOrEqual(best);
      best = now;
    }
  });
});

describe('the switch off (players today): nothing a player sees changes', () => {
  it('a crossing stages no step, pays no Dust and grants no frame', () => {
    const s = withWins(scripted(4), 1);
    const r = addCountingWin(s, OFF);
    expect(r.save.stats.countingWins).toBe(2);
    expect(r.steps).toEqual([]);
    expect(r.save.currencies).toEqual(s.currencies);
    expect(r.save.cosmetics).toEqual(s.cosmetics);
    const m = playOn(MO, OFF, s, 'ladder', 'win');
    expect(rankSteps(m.rewards)).toEqual([]);
  });

  it('the load fill and the found player are untouched', () => {
    const s = withWins(scripted(5), 500);
    expect(fillRankFrames(s, OFF)).toBe(s);
    const p = onlinePlayerFor(s, OFF, 1234).player;
    expect('rank' in p).toBe(false);
    expect('frame' in p).toBe(false);
  });

  it('the service frames are unreleased data', () => {
    const f = serviceFrames(OFF);
    expect(f.map((x) => [x.id, x.rank])).toEqual([
      ['tusk', 2],
      ['crest', 6],
      ['helm', 11],
      ['gorget', 16],
      ['red_tab', 21],
      ['wings', 26],
      ['pennant', 31],
      ['planet', 36],
      ['admiralty', 40],
    ]);
    expect(f.every((x) => x.released === false)).toBe(true);
    expect(OFF.ranks.enabled).toBe(false);
  });
});

describe('promotion (switch on)', () => {
  it('one Promoted step per crossing, with the Dust (20 × n) and the frame', () => {
    const s = withWins(scripted(6), 1);
    const r = addCountingWin(s, CR);
    expect(r.steps).toEqual([{ kind: 'rank', rank: 'leader_five', frame: 'tusk', dust: 40 }]);
    expect(r.save.currencies.dust).toBe(s.currencies.dust + 40);
    expect(r.save.cosmetics.owned).toContain('tusk');
    expect(r.save.cosmetics.fresh).toContain('tusk');
    // a win that crosses nothing stages nothing
    const again = addCountingWin(r.save, CR);
    expect(again.steps).toEqual([]);
    expect(again.save.currencies.dust).toBe(r.save.currencies.dust);
  });

  it('stages through applyMatchResult after the War Chest step', () => {
    const s = withWins(scripted(7), 5);
    const m = playOn(MR, CR, s, 'ladder', 'win');
    expect(rankSteps(m.rewards)).toEqual([{ kind: 'rank', rank: 'leader_ten', frame: null, dust: 60 }]);
  });

  it('pays 16,380 Dust and grants all nine frames over the whole climb, each once', () => {
    let s = withWins(scripted(8), 0);
    let dust = 0;
    let steps = 0;
    for (let i = 0; i < 3940; i += 1) {
      const r = addCountingWin(s, CR);
      s = r.save;
      for (const x of r.steps) {
        if (x.kind !== 'rank') continue;
        dust += x.dust;
        steps += 1;
      }
    }
    expect(steps).toBe(39);
    expect(dust).toBe(16380);
    const owned = s.cosmetics.owned.filter((id) => serviceFrames(CR).some((f) => f.id === id));
    expect(owned).toEqual(serviceFrames(CR).map((f) => f.id));
  });

  it('the new frame goes on only over no frame or a service frame', () => {
    const none = withWins(scripted(9), 1);
    expect(addCountingWin(none, CR).save.profile.frame).toBe('tusk');
    const service = withWins({ ...scripted(9), profile: { ...scripted(9).profile, frame: 'tusk' }, cosmetics: { ...scripted(9).cosmetics, owned: [...scripted(9).cosmetics.owned, 'tusk'] } }, 29);
    expect(addCountingWin(service, CR).save.profile.frame).toBe('crest');
    const codex = withWins({ ...scripted(9), profile: { ...scripted(9).profile, frame: 'bark' } }, 29);
    const after = addCountingWin(codex, CR).save;
    expect(after.profile.frame).toBe('bark');
    expect(after.cosmetics.owned).toContain('crest');
  });

  it('an unreleased frame is never granted: the step says no frame', () => {
    const r = addCountingWin(withWins(scripted(10), 1), ON_UNRELEASED);
    expect(r.steps).toEqual([{ kind: 'rank', rank: 'leader_five', frame: null, dust: 40 }]);
    expect(r.save.cosmetics.owned).not.toContain('tusk');
  });
});

describe('the fill on load (switch on)', () => {
  it('grants the reached ranks\' released frames once, NEW, with no Dust; the highest goes on once over no frame', () => {
    const s = withWins(scripted(11), 500);
    const f = fillRankFrames(s, CR);
    expect(f.currencies).toEqual(s.currencies);
    expect(f.cosmetics.owned.filter((x) => ['tusk', 'crest', 'helm', 'gorget', 'red_tab'].includes(x))).toEqual(['tusk', 'crest', 'helm', 'gorget']);
    expect(f.cosmetics.fresh).toEqual(expect.arrayContaining(['tusk', 'crest', 'helm', 'gorget']));
    expect(f.profile.frame).toBe('gorget');
    expect(f.flags[META_FLAGS.rankFrameEquipped]).toBe(true);
    expect(fillRankFrames(f, CR)).toBe(f);
    // taken off afterwards: the fill does not put it back
    const off = { ...f, profile: { ...f.profile, frame: 'none' } };
    expect(fillRankFrames(off, CR)).toBe(off);
  });

  it('keeps a worn Codex frame, and does nothing below rank 2', () => {
    const s = withWins({ ...scripted(12), profile: { ...scripted(12).profile, frame: 'bark' } }, 40);
    expect(fillRankFrames(s, CR).profile.frame).toBe('bark');
    const low = withWins(scripted(12), 1);
    expect(fillRankFrames(low, CR)).toBe(low);
  });

  it('a save left 30 days keeps its rank (the rank never decays)', () => {
    const c = clock();
    let s = withWins(scripted(13), 700);
    const before = rankOf(s, CR).id;
    for (let d = 0; d < 30; d += 1) {
      c.advance(DAY);
      s = MR.tickTimers(s, c);
    }
    expect(s.stats.countingWins).toBe(700);
    expect(rankOf(s, CR).id).toBe(before);
  });
});

describe('found players (switch on)', () => {
  it('existing names, avatars, trophies, banners and flags are unchanged; rank and frame are added', () => {
    const s = scripted(14, 3);
    for (let seed = 1; seed <= 200; seed += 1) {
      const off = onlinePlayerFor(s, OFF, seed);
      const on = onlinePlayerFor(s, CR, seed);
      const { rank, frame, ...rest } = on.player;
      expect(rest).toEqual(off.player);
      expect(on.nationalFlag).toEqual(off.nationalFlag);
      expect(rank).toBeDefined();
      expect(frame === null || typeof frame === 'string').toBe(true);
    }
  });

  it('ranks sit inside their arena band, near the usual rank; frames are owned for that rank and arena', () => {
    const bands = CR.names.online.rankBands;
    for (let arena = 1; arena <= bands.length; arena += 1) {
      const [lo, usual, hi] = bands[arena - 1]!;
      const seen: number[] = [];
      let frames = { army: 0, other: 0, none: 0 };
      for (let seed = 1; seed <= 2000; seed += 1) {
        const r = onlineRankFor(seedSfc32(`t:${arena}:${seed}`), CR, arena);
        const rank = CR.ranks.list.find((x) => x.id === r.rank)!;
        expect(rank.index).toBeGreaterThanOrEqual(lo);
        expect(rank.index).toBeLessThanOrEqual(hi);
        seen.push(rank.index);
        if (r.frame === null) frames = { ...frames, none: frames.none + 1 };
        else {
          const f = CR.cosmetics.frames.find((x) => x.id === r.frame)!;
          if (f.rank !== undefined) expect(f.rank).toBeLessThanOrEqual(rank.index);
          else expect(f.codexLevel!).toBeLessThanOrEqual(10 * arena - 5);
          frames = serviceFrames(CR).filter((x) => x.rank! <= rank.index).pop()?.id === r.frame ? { ...frames, army: frames.army + 1 } : { ...frames, other: frames.other + 1 };
        }
      }
      const near = seen.filter((x) => Math.abs(x - usual) <= 1).length / seen.length;
      expect(near, `arena ${arena}`).toBeGreaterThan(0.6);
      if (arena >= 3) expect(frames.army / 2000, `arena ${arena} own army frame`).toBeGreaterThan(0.5);
    }
  });

  it('with the frames unreleased, a found player never wears a service frame', () => {
    for (let seed = 1; seed <= 500; seed += 1) {
      const r = onlineRankFor(seedSfc32(`u:${seed}`), ON_UNRELEASED, 8);
      if (r.frame !== null) expect(serviceFrames(OFF).some((f) => f.id === r.frame)).toBe(false);
    }
  });
});
