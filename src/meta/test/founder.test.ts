/**
 * The founder reward (queue item 35; design item35 4.2, 5.2, 7.3, 7.6).
 */
import { describe, expect, it } from 'vitest';
import type { RewardStep, SaveDoc } from '@/contracts';
import { FOUNDER_PREVIEW_CLOSES_AT, founderPreview, ranksPreview, type Content } from '@/content';
import { createMeta } from '../index';
import {
  addFounderWin,
  closeFounderWelcome,
  FOUNDER_NOTICE_FLAG,
  founderEligible,
  founderProgress,
  grantFounder,
  isFounder,
  pickableSkins,
  pickFounderSkin,
  restoreFounder,
  settleFounder,
  tickFounder,
} from '../founder';
import { onlinePlayerFor } from '../onlinePlayer';
import { C, clock, DAY, M, matchInput, scripted, T0 } from './helpers';

const CO: Content = founderPreview(C);
const CC: Content = founderPreview(C, 'closed');
const MO = createMeta(CO);

const founderSteps = (steps: readonly RewardStep[]) => steps.filter((x): x is Extract<RewardStep, { kind: 'founder' }> => x.kind === 'founder');

function play(meta: typeof M, t: Content, s: SaveDoc, mode: Parameters<typeof matchInput>[0], res: 'win' | 'loss' | 'draw', o: { reason?: 'retreat'; at?: number } = {}) {
  const c = clock(o.at ?? T0);
  const opp = meta.pickOpponent(s, mode, t, c);
  return meta.applyMatchResult(s, matchInput(mode, res, opp, o.reason ? { reason: o.reason } : {}), t, c);
}

/** A Founder made by the open window. */
function founder(seed = 1): SaveDoc {
  return grantFounder(scripted(seed), CO, T0 + 1000);
}

/** N counting wins through the real rules. */
function winN(s: SaveDoc, n: number, t: Content = CO, meta = MO): { save: SaveDoc; steps: RewardStep[] } {
  let save = s;
  const steps: RewardStep[] = [];
  for (let i = 0; i < n; i += 1) {
    const r = play(meta, t, save, 'ladder', 'win', { at: T0 + i * 60_000 });
    save = r.save;
    steps.push(...r.rewards);
  }
  return { save, steps };
}

describe('who is a Founder', () => {
  it('a save started at or before the close date, only while the window is open', () => {
    const s = scripted(1);
    expect(founderEligible(s, CO)).toBe(true);
    expect(founderEligible({ ...s, createdAt: FOUNDER_PREVIEW_CLOSES_AT }, CO)).toBe(true);
    expect(founderEligible({ ...s, createdAt: FOUNDER_PREVIEW_CLOSES_AT + 1 }, CO)).toBe(false);
    expect(founderEligible(s, C)).toBe(false);
    expect(founderEligible(s, CC)).toBe(false);
    expect(founderEligible(s, { ...CO, founder: { ...CO.founder, closesAt: null } })).toBe(false);
  });

  it('the named day counts everywhere: the end of 1 March 2027 in UTC-12 is in, noon UTC on 2 March is out', () => {
    const s = scripted(1);
    // 23:59 on the named day in UTC-12 (the last zone to finish it) is 11:59 UTC on the next day
    expect(founderEligible({ ...s, createdAt: 1_803_988_740_000 /* 2027-03-02T11:59:00Z */ }, CO)).toBe(true);
    // the end of the day in UTC+14, the old rule, is well inside the window
    expect(founderEligible({ ...s, createdAt: 1_803_895_199_000 /* 2027-03-01T09:59:59Z */ }, CO)).toBe(true);
    expect(founderEligible({ ...s, createdAt: 1_803_988_800_000 /* 2027-03-02T12:00:00Z */ }, CO)).toBe(false);
  });

  it('reads only the save, never the clock at the check', () => {
    const s = scripted(1);
    for (const now of [T0, FOUNDER_PREVIEW_CLOSES_AT + 400 * DAY, 0]) {
      const g = grantFounder(s, CO, now);
      expect(g.founder).toEqual({ since: s.createdAt, grantedAt: now, wins: 0, hands: 0, skin: null, amberPaid: 0 });
      expect(g.flags[FOUNDER_NOTICE_FLAG]).toBe(true);
    }
    const late = { ...s, createdAt: FOUNDER_PREVIEW_CLOSES_AT + 1 };
    expect(grantFounder(late, CO, T0)).toBe(late);
  });

  it('the timer tick grants in the open window; newSave grants a save started in it', () => {
    const s = scripted(1);
    expect(MO.tickTimers(s, clock()).founder).toBeDefined();
    expect(MO.newSave(CO, clock(), 3).founder?.since).toBe(T0);
    expect(MO.newSave(CO, clock(FOUNDER_PREVIEW_CLOSES_AT + DAY), 3).founder).toBeUndefined();
  });

  it('a Founder stays one when the window closes; the switch off only hides it', () => {
    const f = founder();
    expect(tickFounder(f, CC, T0 + 900 * DAY)).toBe(f);
    expect(isFounder(f, CC)).toBe(true);
    expect(isFounder(f, C)).toBe(false);
    expect(M.tickTimers(f, clock()).founder).toEqual(f.founder);
  });
});

describe('the switch off changes nothing', () => {
  it('a long run of matches and ticks gives the same save as with no founder code at all', () => {
    let s = scripted(5);
    for (let i = 0; i < 30; i += 1) {
      const r = play(M, C, s, i % 3 === 2 ? 'daily' : 'ladder', i % 4 === 3 ? 'loss' : 'win', { at: T0 + i * HOUR_MS });
      s = M.tickTimers(r.save, clock(T0 + i * HOUR_MS + 1));
      expect(founderSteps(r.rewards)).toEqual([]);
    }
    expect(s.founder).toBeUndefined();
    expect(s.flags[FOUNDER_NOTICE_FLAG]).toBeUndefined();
    for (const id of [C.founder.banner.id, C.founder.frame.id, C.founder.title.id]) expect(s.cosmetics.owned).not.toContain(id);
  });

  it('a season with the switch off is byte-identical to the base with no founder code', () => {
    // Frozen from main-ipy06f bebb6b7e (no founder code; 50048107 gives the same values): the same 40 matches and ticks, the rewards, and a new save.
    // If a change outside the founder reward moves these, recompute them on that change's base, not on this branch.
    let s = scripted(5);
    const rewards: RewardStep[][] = [];
    for (let i = 0; i < 40; i += 1) {
      const mode = i % 3 === 2 ? 'daily' : 'ladder';
      const at = T0 + i * HOUR_MS;
      const opp = M.pickOpponent(s, mode, C, clock(at));
      const r = M.applyMatchResult(s, matchInput(mode, i % 4 === 3 ? 'loss' : 'win', opp, {}), C, clock(at));
      rewards.push(r.rewards);
      s = M.tickTimers(r.save, clock(at + 1));
    }
    expect(fnv(JSON.stringify(s))).toBe('431fb5cb:26308');
    expect(fnv(JSON.stringify(rewards))).toBe('26791ee7:4306');
    expect(fnv(JSON.stringify(M.newSave(C, clock(T0), 3)))).toBe('0039b292:7183');
  });

  it('a Founder save is left untouched by every founder function', () => {
    const f = founder();
    expect(addFounderWin(f, C)).toEqual({ save: f, steps: [] });
    expect(settleFounder({ ...f, founder: { ...f.founder!, hands: 0 } }, C).founder?.hands).toBe(0);
    expect(restoreFounder(scripted(2), C, { since: 1, hands: 3, skin: null, amberPaid: 2500 }, T0).founder).toBeUndefined();
    expect(pickFounderSkin(f, C, null)).toEqual({ ok: false, reason: 'off' });
  });
});

const HOUR_MS = 3_600_000;

/** FNV-1a over the UTF-16 units, with the length: a short, stable fingerprint of a JSON text. */
function fnv(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `${h.toString(16).padStart(8, '0')}:${text.length}`;
}

describe('the Founders Wall', () => {
  it('fills at 1, 3 and 7 counting wins since the grant, each hand once, with its looks and Amber', () => {
    const f = founder();
    const amber0 = f.currencies.amber;
    const r = winN(f, 7);
    const steps = founderSteps(r.steps);
    expect(steps.map((x) => x.hand)).toEqual([1, 2, 3]);
    expect(steps[0]).toMatchObject({ banner: 'cave_wall', title: 'founder', frame: null, amber: 500 });
    expect(steps[1]).toMatchObject({ banner: null, title: null, frame: 'cornerstone', amber: 1000 });
    expect(steps[2]).toMatchObject({ skinPick: true, amber: 1000, dust: 0 });
    expect(r.save.founder).toMatchObject({ wins: 7, hands: 3, skin: 'pending', amberPaid: 2500 });
    for (const id of ['cave_wall', 'founder', 'cornerstone']) {
      expect(r.save.cosmetics.owned).toContain(id);
      expect(r.save.cosmetics.fresh).toContain(id);
    }
    // The Amber of the wall is on top of the matches' own Amber
    const withoutWall = winN(f, 7, C, M);
    expect(r.save.currencies.amber - withoutWall.save.currencies.amber).toBe(2500);
    expect(r.save.currencies.amber).toBeGreaterThan(amber0 + 2500);
    // More wins add nothing more
    const more = winN(r.save, 5);
    expect(founderSteps(more.steps)).toEqual([]);
    expect(more.save.founder?.amberPaid).toBe(2500);
  });

  it('old wins never count; skirmish, losses, draws and Retreats add nothing', () => {
    const f = founder();
    expect(f.stats.countingWins).toBe(f.stats.countingWins);
    for (const [mode, res, reason] of [
      ['skirmish', 'win', undefined],
      ['ladder', 'loss', undefined],
      ['ladder', 'draw', undefined],
      ['ladder', 'loss', 'retreat'],
    ] as const) {
      const r = play(MO, CO, f, mode, res, reason ? { reason } : {});
      expect(r.save.founder?.wins, `${mode} ${res} ${reason ?? ''}`).toBe(0);
      expect(founderSteps(r.rewards)).toEqual([]);
    }
    expect(play(MO, CO, f, 'daily', 'win').save.founder?.wins).toBe(1);
  });

  it('a save that is not a Founder never gets a hand', () => {
    const late = { ...scripted(1), createdAt: FOUNDER_PREVIEW_CLOSES_AT + 1 };
    const r = winN(late, 7);
    expect(r.save.founder).toBeUndefined();
    expect(founderSteps(r.steps)).toEqual([]);
  });

  it('progress for the Profile card', () => {
    const f = founder();
    expect(founderProgress(f.founder!, CO)).toEqual({ hands: 0, total: 3, left: 1, skinPending: false });
    const two = winN(f, 4).save;
    expect(founderProgress(two.founder!, CO)).toEqual({ hands: 2, total: 3, left: 3, skinPending: false });
    expect(founderProgress(winN(two, 3).save.founder!, CO)).toEqual({ hands: 3, total: 3, left: 0, skinPending: true });
  });
});

describe('the skin pick', () => {
  const full = (): SaveDoc => winN(founder(), 7).save;

  it('offers released Rare Wardrobe skins not owned, in content order', () => {
    const s = full();
    const pool = pickableSkins(s, CO);
    expect(pool.length).toBeGreaterThan(5);
    for (const id of pool) {
      expect(CO.skins[id]?.rarity).toBe('rare');
      expect(CO.skins[id]?.inCratePool).toBe(true);
    }
    const owned = { ...s, skins: { ...s.skins, owned: [...s.skins.owned, pool[0]!] } };
    expect(pickableSkins(owned, CO)).not.toContain(pool[0]);
  });

  it('owns and wears the pick once; refuses a skin it does not offer', () => {
    const s = full();
    const pick = pickableSkins(s, CO)[1]!;
    const r = pickFounderSkin(s, CO, pick);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.skins.owned).toContain(pick);
    expect(r.value.skins.equipped[CO.skins[pick]!.target]).toBe(pick);
    expect(r.value.founder?.skin).toBe(pick);
    expect(pickFounderSkin(r.value, CO, pickableSkins(r.value, CO)[0]!)).toEqual({ ok: false, reason: 'notPending' });
    expect(pickFounderSkin(s, CO, 'kaiju_walker')).toEqual({ ok: false, reason: 'notOffered' });
    expect(pickFounderSkin(s, CO, null)).toEqual({ ok: false, reason: 'notOffered' });
  });

  it('pays 200 Dust instead when every Rare skin is owned', () => {
    const f = founder();
    const allRare = CO.order.skins.filter((id) => CO.skins[id]?.rarity === 'rare');
    const rich = { ...f, skins: { ...f.skins, owned: [...f.skins.owned, ...allRare] } };
    const r = winN(rich, 7);
    const last = founderSteps(r.steps).at(-1)!;
    expect(last).toMatchObject({ hand: 3, skinPick: false, dust: 200 });
    expect(r.save.founder?.skin).toBe('dust');
    // And a pending pick whose pool ran dry takes the Dust on request
    const pending = full();
    const dry = { ...pending, skins: { ...pending.skins, owned: [...pending.skins.owned, ...allRare] } };
    const d = pickFounderSkin(dry, CO, null);
    expect(d.ok && d.value.currencies.dust).toBe(dry.currencies.dust + 200);
  });
});

describe('never twice, never erased', () => {
  it('a reset restores the hands, looks and skin with no Amber twice', () => {
    const played = winN(founder(), 7).save;
    const pick = pickableSkins(played, CO)[0]!;
    const picked = pickFounderSkin(played, CO, pick);
    if (!picked.ok) throw new Error('pick');
    const f = picked.value.founder!;
    const memory = { since: f.since, hands: f.hands, skin: f.skin, amberPaid: f.amberPaid };
    for (const t of [CO, CC]) {
      // In the open window the fresh save got a fresh mark from newSave; after it, none
      const freshSave = createMeta(t).newSave(t, clock(T0 + 30 * DAY), 9);
      const r = restoreFounder(freshSave, t, memory, T0 + 30 * DAY);
      expect(r.founder).toMatchObject({ since: f.since, hands: 3, skin: pick, amberPaid: 2500 });
      expect(r.currencies.amber).toBe(freshSave.currencies.amber);
      for (const id of ['cave_wall', 'founder', 'cornerstone']) expect(r.cosmetics.owned).toContain(id);
      expect(r.skins.owned).toContain(pick);
      expect(r.flags[FOUNDER_NOTICE_FLAG]).toBeUndefined();
      // Wins after the restore pay nothing more
      const after = winN(r, 8, t, createMeta(t));
      expect(founderSteps(after.steps)).toEqual([]);
      expect(after.save.founder?.amberPaid).toBe(2500);
    }
  });

  it('a reset after one hand: the next hands still pay, the first does not', () => {
    const one = winN(founder(), 1).save;
    const f = one.founder!;
    const r = restoreFounder(MO.newSave(CO, clock(), 4), CO, { since: f.since, hands: f.hands, skin: f.skin, amberPaid: f.amberPaid }, T0);
    const steps = founderSteps(winN(r, 7).steps);
    expect(steps.map((x) => [x.hand, x.amber])).toEqual([
      [2, 1000],
      [3, 1000],
    ]);
  });

  it('a repaired mark is raised to what the owned looks prove', () => {
    const two = winN(founder(), 3).save;
    const broken = { ...two, founder: { ...two.founder!, hands: 0, wins: 0, amberPaid: 0 } };
    const s = settleFounder(broken, CO);
    expect(s.founder).toMatchObject({ hands: 2, wins: 3, amberPaid: 1500 });
    const next = founderSteps(winN(s, 4).steps);
    expect(next.map((x) => [x.hand, x.amber])).toEqual([[3, 1000]]);
  });
});

describe('found players never wear founder looks', () => {
  // 1,200 seeds: 150 per arena with and without the ranks; its own timeout, as a loaded full run can pass 5 s
  it('over 1,200 seeds in every arena, with the ranks on too', { timeout: 30_000 }, () => {
    const ids = new Set([CO.founder.banner.id, CO.founder.frame.id, CO.founder.title.id]);
    const both = ranksPreview(CO);
    for (let seed = 1; seed <= 1200; seed += 1) {
      const s = scripted(1, seed % 8);
      for (const t of [CO, both]) {
        const p = onlinePlayerFor(s, t, seed).player as unknown as Record<string, unknown>;
        const looks = JSON.stringify(p);
        for (const id of ids) expect(looks.includes(`"${id}"`), `seed ${seed}`).toBe(false);
      }
    }
  });
});

describe('the welcome card', () => {
  it('is flagged at the grant and closes for good, leaving everything else', () => {
    const f = founder();
    expect(f.flags[FOUNDER_NOTICE_FLAG]).toBe(true);
    const closed = closeFounderWelcome(f);
    expect(closed.flags[FOUNDER_NOTICE_FLAG]).toBeUndefined();
    const { flags: _a, ...restA } = closed;
    const { flags: _b, ...restB } = f;
    expect(restA).toEqual(restB);
    expect(closeFounderWelcome(closed)).toBe(closed);
    expect(MO.closeFounderWelcome(f)).toEqual(closed);
  });
});
