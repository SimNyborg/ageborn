/**
 * Service ranks on the screens (queue item 9; design item9-item1 6.11), all behind the ranks switch:
 *
 * - with the switch off (the live game) no screen shows a rank, a badge or a service frame;
 * - with it on (`ranksPreview`): Profile's Rank card and its All ranks list, the Promoted step on Result with
 *   Wear it, the found player's badge and frame on VS, and Customize's Service frames row;
 * - the screens' rank model agrees with meta's (the UI may not import meta, so it derives the rank itself);
 * - the screens draw the art track's final badges and frames (no placeholder is left), matching the rank table.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { content, ranksPreview } from '@/content';
import type { SaveDoc } from '@/contracts';
import * as meta from '@/meta';
import { SERVICE_FRAME_IDS } from '../../components/avatar/serviceFrames';
import { badgeForRank } from '../../components/ranks/rankBadgeArt';
import { fixtureOpponent, fixtureRequest, fixtureResult } from '../fixtures/matches';
import * as model from '../model/ranks';
import quickchat from '@/i18n/quickchat.en.json';
import contentStrings from '@/i18n/content.en.json';
import { sounds as SOUNDS } from '@/audio/sounds';
import { sfxFiles } from '@/audio';
import { text } from './dom';
import { flush, mount, saveFor, type Mounted } from './harness';

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
  vi.useRealTimers();
});

const preview = ranksPreview(content);
const withWins = (s: SaveDoc, n: number): SaveDoc => ({ ...s, stats: { ...s.stats, countingWins: n } });

describe('the screens rank model agrees with meta', () => {
  it('gives the same rank, progress and call-ups for every count up to past the top', () => {
    for (let wins = 0; wins <= 2600; wins += 7) {
      const s = withWins(saveFor('mid'), wins);
      const a = model.rankProgress(s, preview);
      const b = meta.rankProgress(s, preview);
      expect(a.rank.id, `${wins}`).toBe(b.rank.id);
      expect(a.next?.id ?? null).toBe(b.next?.id ?? null);
      expect([a.into, a.span, a.left]).toEqual([b.into, b.span, b.left]);
    }
    for (const r of preview.ranks.list) expect(model.opensArmy(preview, r), r.id).toBe(meta.opensArmy(preview, r));
    expect(model.serviceFrames(preview).map((f) => f.id)).toEqual(meta.serviceFrames(preview).map((f) => f.id));
  });

  it('never shows a found player an unreleased frame or an unknown rank', () => {
    expect(model.onlineFrame(content, { frame: 'helm' })).toBe('none');
    expect(model.onlineRank(content, { rank: 'lochagos' })).toBeNull();
    expect(model.onlineFrame(preview, { frame: 'helm' })).toBe('helm');
    expect(model.onlineFrame(preview, { frame: 'nope' })).toBe('none');
    expect(model.onlineRank(preview, { rank: 'nope' })).toBeNull();
    expect(model.onlineRank(preview, {})).toBeNull();
  });
});

describe('the found player never talks about ranks', () => {
  it('has no rank, rating or rank name in any quick-chat line (the persona is never mean, never brags)', () => {
    const lines: string[] = [];
    const walk = (v: unknown): void => {
      if (typeof v === 'string') lines.push(v);
      else if (v && typeof v === 'object') for (const x of Object.values(v)) walk(x);
    };
    walk(quickchat);
    expect(lines.length).toBeGreaterThan(5);
    const en = contentStrings as unknown as Record<string, Record<string, { name?: string }>>;
    const names = Object.values(en.rank ?? {}).flatMap((x) => (typeof x === 'object' && x && typeof x.name === 'string' ? [x.name] : []));
    expect(names.length).toBe(40);
    for (const l of lines) {
      expect(l, l).not.toMatch(/\b(rank|ranks|rating|promot\w*|outrank\w*)\b/i);
      for (const n of names) expect(l.includes(n), `${l} names ${n}`).toBe(false);
    }
  });
});

describe('the final rank art (RANKS-ART) matches the rank table', () => {
  it('draws a frame for every service frame in content, and a badge whose army, grade and top match every rank', () => {
    const service = content.cosmetics.frames.filter((f) => f.rank !== undefined);
    expect(service.map((f) => f.id).sort()).toEqual([...SERVICE_FRAME_IDS].sort());
    for (const r of content.ranks.list) {
      const b = badgeForRank(r.index);
      expect([b.army, b.grade, b.top === true], r.id).toEqual([r.army, r.grade, r.index === content.ranks.list.length]);
    }
  });

  it('keeps the switch off until the rank moments have their sounds (rank_up, rank_top, frame_on)', () => {
    // A sound is made when the manifest has it and a shipped sheet carries it (the rendered sheets or the recorded ones,
    // `sfxFiles` merges both; the rank moments are recorded, UI-SOUNDS). Until then the audio service drops the id, the
    // moments play silent, and the live game must not show them (ai-tells rule 3, as for the art).
    const missing = Object.values(model.RANK_SOUNDS).filter((id) => !SOUNDS[id] || !sfxFiles.entries[id]);
    if (missing.length > 0) expect(content.ranks.enabled, `sounds still to make: ${missing.join(', ')}`).toBe(false);
  });

  it('leaves no placeholder tag on screen', () => {
    m = mount({ state: 'mid', content: preview, routes: [{ id: 'home' }, { id: 'profile' }] });
    expect(m.qa('.rk-badge').length).toBeGreaterThan(0);
    expect(m.q('[data-placeholder]')).toBeNull();
  });
});

describe('with the ranks switch off (the live game)', () => {
  it('shows no rank on Profile, VS, Result or the Frame tab', () => {
    m = mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'profile' }] });
    expect(m.q('[data-testid="profile-rank"]')).toBeNull();
    expect(m.q('.rk-badge')).toBeNull();
    m.unmount();
    m = mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'vs', request: fixtureRequest('player'), opponent: fixtureOpponent(content, 'player') }] });
    expect(m.q('.rk-badge')).toBeNull();
    m.unmount();
    m = mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'result', info: fixtureResult(content, 'player') }] });
    expect(m.q('.rk-badge')).toBeNull();
    m.unmount();
    m = mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'customize', tab: 'general' }] });
    m.click('[data-testid="gen-tab-frame"]');
    expect(m.q('[data-testid="gen-frames-service"]')).toBeNull();
    expect(m.q('[data-testid="frame-helm"]')).toBeNull();
  });
});

describe('with the ranks switch on (preview)', () => {
  it('Profile: the Rank card names the rank, its army, n of 40 and the wins to the next', () => {
    m = mount({ state: 'mid', content: preview, routes: [{ id: 'home' }, { id: 'profile' }] });
    const s = m.save.value;
    const r = meta.rankOf(s, preview);
    const card = text(m.q('[data-testid="profile-rank"]')!);
    expect(text(m.q('[data-testid="rank-name"]')!)).toBe('Enomotarch');
    expect(r.id).toBe('enomotarch');
    expect(card).toContain('Hellas army');
    expect(card).toContain('7 of 40');
    expect(card).toContain('10 wins to Lochagos');
    expect(text(m.q('[data-testid="profile-rank-name"]')!)).toBe('Enomotarch');
    // the frames of reached ranks read as earned, the rest locked with the rank that grants them
    expect(m.q('[data-testid="rank-frame-tusk"]')!.getAttribute('class')).toContain('is-owned');
    expect(m.q('[data-testid="rank-frame-crest"]')!.getAttribute('class')).toContain('is-owned');
    expect(m.q('[data-testid="rank-frame-helm"]')!.getAttribute('class')).not.toContain('is-owned');
    expect(m.q('[data-testid="rank-frame-helm"]')!.getAttribute('title')).toContain('Rank 11: Man-at-Arms');
  });

  it('Profile: All ranks lists the forty by army and marks yours; the info explains the counting wins', () => {
    m = mount({ state: 'mid', content: preview, routes: [{ id: 'home' }, { id: 'profile' }] });
    m.click('[data-testid="rank-all"]');
    expect(m.qa('.rank-list__row').length).toBe(40);
    expect(m.qa('.rank-list__army').length).toBe(8);
    expect(m.q('[data-testid="rank-row-enomotarch"]')!.getAttribute('class')).toContain('is-mine');
    expect(text(m.q('[data-testid="rank-row-enomotarch"]')!)).toContain('Your rank');
    m.click('[data-testid="rank-info"]');
    expect(text(m.q('[data-testid="rank-info-modal"]')!)).toMatch(/never lost/);
  });

  it('Profile: the top rank reads "Top rank" with no bar', () => {
    m = mount({ save: withWins(saveFor('mid'), 99999), content: preview, routes: [{ id: 'home' }, { id: 'profile' }] });
    expect(text(m.q('[data-testid="rank-next"]')!)).toBe('Top rank');
    expect(m.q('[data-testid="rank-next"] [role="progressbar"]')).toBeNull();
  });

  it('Result: a promotion is its own step with its Dust; a call-up rank shows the frame and Wear it equips it', () => {
    const info = fixtureResult(preview, 'player');
    const r = preview.ranks.list.find((x) => x.id === 'man_at_arms')!;
    const promoted = { ...info, rewards: [...info.rewards, { kind: 'rank' as const, rank: r.id, frame: 'helm', dust: r.dust }] };
    m = mount({ state: 'mid', content: preview, routes: [{ id: 'home' }, { id: 'result', info: promoted }] });
    m.click('[data-testid="result-skip"]');
    const step = m.q('[data-testid="reward-rank-man_at_arms"]')!;
    expect(step).not.toBeNull();
    expect(text(step)).toContain('Promoted');
    expect(text(step)).toContain('Man-at-Arms');
    expect(text(step)).toContain('Called up: Medieval army');
    expect(text(step)).toContain('+220');
    expect(text(step)).toContain('Helm Frame');
    m.click('[data-testid="reward-rank-wear"]');
    expect(m.save.value.profile.frame).toBe('helm');
    expect(m.q('[data-testid="reward-rank-worn"]')).not.toBeNull();
    // the call-up swap plays: the old frame drops away, the new one slams on
    expect(m.q('[data-testid="reward-rank-swap"] .rk-swap__frame--new')).not.toBeNull();
  });

  it('Result: the stamp plays rank_up, rank 40 plays rank_top, and Wear it plays frame_on when the frame lands', () => {
    vi.useFakeTimers();
    const heard: string[] = [];
    const promote = (id: string) => {
      const info = fixtureResult(preview, 'player');
      const r = preview.ranks.list.find((x) => x.id === id)!;
      return { ...info, rewards: [...info.rewards, { kind: 'rank' as const, rank: r.id, frame: r.frame ?? null, dust: r.dust }] };
    };
    m = mount({ state: 'mid', content: preview, sound: (id) => heard.push(id), routes: [{ id: 'home' }, { id: 'result', info: promote('man_at_arms') }] });
    for (let i = 0; i < 40 && !heard.includes('rank_up'); i += 1) flush(() => vi.advanceTimersByTime(250));
    expect(heard).toContain('rank_up');
    m.click('[data-testid="result-skip"]');
    m.click('[data-testid="reward-rank-wear"]');
    expect(heard).not.toContain('frame_on');
    flush(() => vi.advanceTimersByTime(model.FRAME_ON_DELAY_MS + 10));
    expect(heard).toContain('frame_on');
    // once the swap has played, the plain framed avatar is back
    flush(() => vi.advanceTimersByTime(model.FRAME_SWAP_MS));
    expect(m.q('[data-testid="reward-rank-swap"]')).toBeNull();
    expect(m.q('[data-testid="reward-rank-frame"] .ui-avatar')).not.toBeNull();
    m.unmount();
    heard.length = 0;
    const top = preview.ranks.list[preview.ranks.list.length - 1]!;
    m = mount({ state: 'mid', content: preview, sound: (id) => heard.push(id), routes: [{ id: 'home' }, { id: 'result', info: promote(top.id) }] });
    for (let i = 0; i < 40 && !heard.includes('rank_top'); i += 1) flush(() => vi.advanceTimersByTime(250));
    expect(heard).toContain('rank_top');
    expect(heard).not.toContain('rank_up');
  });

  it('Result: the portrait wears the rank badge, during the victory moment too', () => {
    m = mount({ state: 'mid', content: preview, routes: [{ id: 'home' }, { id: 'result', info: fixtureResult(preview, 'loss') }] });
    expect(m.q('.result__hero .rk-badge')!.getAttribute('aria-label')).toBe('Enomotarch, 7 of 40');
  });

  it('VS: both cards wear their badge, and the found player their frame', () => {
    m = mount({ state: 'mid', content: preview, routes: [{ id: 'home' }, { id: 'vs', request: fixtureRequest('player'), opponent: fixtureOpponent(preview, 'player') }] });
    expect(m.q('[data-testid="vs-rank-me"] .rk-badge')).not.toBeNull();
    const foe = m.q('[data-testid="vs-rank-foe"] .rk-badge')!;
    expect(foe.getAttribute('aria-label')).toBe('Lochagos, 8 of 40');
  });

  it('Customize: the Service frames row comes first; a locked tile names its rank; a NEW frame is marked seen', () => {
    const s0 = saveFor('mid');
    const s = { ...s0, cosmetics: { ...s0.cosmetics, owned: [...s0.cosmetics.owned, 'crest'], fresh: [...(s0.cosmetics.fresh ?? []), 'crest'] } };
    m = mount({ save: s, content: preview, routes: [{ id: 'home' }, { id: 'customize', tab: 'general' }] });
    m.click('[data-testid="gen-tab-frame"]');
    expect(m.q('[data-testid="gen-frames-service"]')).not.toBeNull();
    expect(m.q('[data-testid="new-frame-crest"]')).not.toBeNull();
    expect(m.save.value.cosmetics.fresh ?? []).not.toContain('crest');
    expect(text(m.q('[data-testid="frame-helm"]')!)).toContain('Rank 11: Man-at-Arms');
    m.click('[data-testid="frame-crest"]');
    expect(m.save.value.profile.frame).toBe('crest');
    // a locked service frame cannot be worn
    m.click('[data-testid="frame-helm"]');
    expect(m.save.value.profile.frame).toBe('crest');
  });
});
