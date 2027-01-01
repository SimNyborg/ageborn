/**
 * Item 61 P3b (finding 6): the Result asks "what next?" once. One primary, at most one other forward action and
 * Home as the way back; Watch replay is not on the bar in any mode (Profile › Last matches is its home), while the
 * tilt card keeps its Watch (A15.6). Every summary chip says what it is.
 */
import { content } from '@/content';
import type { RewardStep } from '@/contracts';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fixtureResult } from '../fixtures/matches';
import { resultActions, type ResultActionId } from '../model/result';
import { resultOffersTryEasy, resultPathAfterCapsule } from '../result/ResultScreen';
import { text } from './dom';
import { mount, type Mounted } from './harness';

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
  vi.useRealTimers();
});

const FORWARD: readonly ResultActionId[] = ['next', 'continue', 'tryAgain', 'tryEasy'];
const base = { daily: false, stop: false, capsule: false };

describe('the Result action table (item 61 P3b)', () => {
  const rows: { name: string; o: Parameters<typeof resultActions>[0]; primary: ResultActionId; secondary: ResultActionId[] }[] = [
    { name: 'Ranked win with a capsule', o: { ...base, mode: 'ladder', outcome: 'win', capsule: true }, primary: 'openCapsule', secondary: ['next', 'home'] },
    { name: 'Ranked loss with a capsule', o: { ...base, mode: 'ladder', outcome: 'loss', capsule: true }, primary: 'openCapsule', secondary: ['next', 'home'] },
    { name: 'Quick draw with a capsule', o: { ...base, mode: 'quick', outcome: 'draw', capsule: true }, primary: 'openCapsule', secondary: ['next', 'home'] },
    { name: 'Skirmish without a capsule', o: { ...base, mode: 'skirmish', outcome: 'loss' }, primary: 'next', secondary: ['home'] },
    { name: 'War Path win with a capsule', o: { ...base, mode: 'warPath', outcome: 'win', capsule: true }, primary: 'openCapsule', secondary: ['continue'] },
    { name: 'War Path win', o: { ...base, mode: 'warPath', outcome: 'win' }, primary: 'continue', secondary: [] },
    { name: 'War Path loss', o: { ...base, mode: 'warPath', outcome: 'loss' }, primary: 'tryAgain', secondary: ['home'] },
    { name: 'War Path loss, 3 in a row', o: { ...base, mode: 'warPath', outcome: 'loss', tryEasy: true }, primary: 'tryAgain', secondary: ['home', 'tryEasy'] },
    { name: 'War Path loss with a capsule', o: { ...base, mode: 'warPath', outcome: 'loss', capsule: true }, primary: 'openCapsule', secondary: ['tryAgain', 'home'] },
    { name: 'War Path loss with a capsule, 3 in a row', o: { ...base, mode: 'warPath', outcome: 'loss', capsule: true, tryEasy: true }, primary: 'openCapsule', secondary: ['tryEasy', 'home'] },
    { name: 'Daily', o: { ...base, mode: 'daily', outcome: 'win', daily: true }, primary: 'home', secondary: ['copy'] },
    { name: 'Stopping card', o: { ...base, mode: 'ladder', outcome: 'loss', stop: true }, primary: 'home', secondary: ['next'] },
    { name: 'Onboarding', o: { ...base, mode: 'tutorial', outcome: 'win', capsule: true, onboarding: true }, primary: 'openCapsule', secondary: [] },
  ];
  for (const r of rows) {
    it(`${r.name}: ${r.primary}, then ${r.secondary.join(', ') || 'nothing'}`, () => {
      const a = resultActions(r.o);
      expect(a).toEqual({ primary: r.primary, secondary: r.secondary });
      // at most one other forward action besides the primary
      expect(a.secondary.filter((x) => FORWARD.includes(x)).length).toBeLessThanOrEqual(1);
    });
  }

  it('the next battle stays one tap from every Result outside War Path and the Daily (U2)', () => {
    for (const outcome of ['win', 'loss', 'draw'] as const)
      for (const capsule of [true, false]) {
        const a = resultActions({ ...base, mode: 'ladder', outcome, capsule });
        expect([a.primary, ...a.secondary]).toContain('next');
      }
  });

  it('after a War Path loss with a capsule the summary leads to Try again', () => {
    const info = fixtureResult(content, 'warPathLoss');
    expect(resultPathAfterCapsule(info)).toBe('tryAgain');
    expect(resultPathAfterCapsule(fixtureResult(content, 'loss'))).toBe('next');
    expect(resultPathAfterCapsule(fixtureResult(content, 'warPath'))).toBe('continue');
  });

  it('after 3 War Path losses in a row the summary keeps Try Easy (P3b review nit 2)', () => {
    const info = fixtureResult(content, 'warPathLoss');
    expect(resultPathAfterCapsule(info, true)).toBe('tryEasy');
    const streak = (n: number) => ({ warPath: { lossStreak: n } });
    expect(resultOffersTryEasy(info, streak(content.warPath.tryEasyAfter), content)).toBe(true);
    expect(resultOffersTryEasy(info, streak(content.warPath.tryEasyAfter - 1), content)).toBe(false);
    const easy = { ...info, input: { ...info.input, warPath: { level: info.input.warPath!.level, difficulty: 'easy' as const } } };
    expect(resultOffersTryEasy(easy, streak(9), content)).toBe(false);
    // the bar's Try Easy and the summary's primary are the same action
    expect(resultActions({ ...base, mode: 'warPath', outcome: 'loss', capsule: true, tryEasy: true }).secondary).toContain(resultPathAfterCapsule(info, true));
  });
});

describe('the Result screen (item 61 P3b)', () => {
  const at = (info: ReturnType<typeof fixtureResult>) => [{ id: 'home' as const }, { id: 'result' as const, info }];
  const bar = () => m!.qa('[data-testid="result-actions"] button').map((b) => b.getAttribute('data-testid'));

  it('a win with a capsule: Open capsule, Next battle and Home, no Watch replay', () => {
    m = mount({ state: 'mid', routes: at(fixtureResult(content, 'win')) });
    expect(bar().sort()).toEqual(['result-home', 'result-next', 'result-open']);
    expect(m.q('[data-testid="result-open"]')!.getAttribute('data-primary')).toBe('');
    expect(m.q('[data-testid="result-replay"]')).toBeNull();
  });

  it('a Ranked loss with a capsule shows Open capsule like a win', () => {
    const info = fixtureResult(content, 'loss');
    const rewards: RewardStep[] = [...info.rewards, { kind: 'capsule', capsuleId: 'cap-mid-1' }];
    m = mount({ state: 'mid', routes: at({ ...info, rewards }) });
    expect(bar().sort()).toEqual(['result-home', 'result-next', 'result-open']);
    expect(m.q('[data-testid="result-open"]')!.getAttribute('data-primary')).toBe('');
  });

  it('a Ranked loss without a capsule: Next battle and Home', () => {
    m = mount({ state: 'mid', routes: at(fixtureResult(content, 'loss')) });
    expect(bar().sort()).toEqual(['result-home', 'result-next']);
    expect(m.q('[data-testid="result-next"]')!.getAttribute('data-primary')).toBe('');
  });

  it('a War Path win: Continue alone', () => {
    m = mount({ state: 'mid', routes: at(fixtureResult(content, 'warPath')) });
    expect(bar()).toEqual(['result-continue']);
  });

  it('a War Path loss with a capsule: Open capsule, Try again and Home', () => {
    const info = fixtureResult(content, 'warPathLoss');
    m = mount({ state: 'mid', routes: at({ ...info, rewards: [...info.rewards, { kind: 'capsule', capsuleId: 'cap-mid-1' }] }) });
    expect(bar().sort()).toEqual(['result-again', 'result-home', 'result-open']);
    expect(m.q('[data-testid="result-open"]')!.getAttribute('data-primary')).toBe('');
  });

  it('the tilt card keeps its Watch; the one next battle is the bar\'s, labelled Warm-up match (A15.6)', () => {
    m = mount({ state: 'mid', routes: at({ ...fixtureResult(content, 'loss'), card: { kind: 'tilt', watchIndex: 2 } }) });
    m.click('[data-testid="result-skip"]');
    expect(m.q('[data-testid="result-card-watch"]')).not.toBeNull();
    expect(m.q('[data-testid="result-card-next"]')).toBeNull();
    expect(m.q('[data-testid="result-replay"]')).toBeNull();
    expect(text(m.q('[data-testid="result-next"]')!)).toContain('Warm-up match');
    expect(m.q('[data-testid="result-home"]')!.getAttribute('data-primary')).toBe('');
  });

  it('Next battle on a Result without a match request goes Home, not to the Skirmish setup (i61-p2-result-next)', () => {
    m = mount({ state: 'mid', routes: at({ ...fixtureResult(content, 'loss'), request: null }) });
    m.click('[data-testid="result-next"]');
    expect(m.router.stack.value.map((e) => e.route.id)).toEqual(['home']);
  });

  it('the wrap and break cards: Home first, Next battle in the bar, no Watch replay', () => {
    for (const card of [{ kind: 'wrap' as const, wins: 3, losses: 1, newCards: 2, chargesOut: true }, { kind: 'break' as const }]) {
      m = mount({ state: 'mid', routes: at({ ...fixtureResult(content, 'win'), card }) });
      m.click('[data-testid="result-skip"]');
      expect(m.q(`[data-testid="result-card-${card.kind}"]`)).not.toBeNull();
      expect(bar().sort()).toEqual(['result-home', 'result-next']);
      expect(text(m.q('[data-testid="result-next"]')!)).toContain('Next battle');
      m.unmount();
      m = null;
    }
  });
});

describe('the summary chips say what they are (item 61 P3b)', () => {
  const at = (info: ReturnType<typeof fixtureResult>) => [{ id: 'home' as const }, { id: 'result' as const, info }];
  const chip = (id: string) => text(m!.q(`[data-testid="${id}"]`)!).replace(/\s+/g, ' ').trim();

  it('Amber and a quest in progress', () => {
    m = mount({ state: 'mid', routes: at(fixtureResult(content, 'loss')) });
    m.click('[data-testid="result-skip"]');
    expect(chip('sum-amber')).toBe('+15 Amber');
    expect(chip('sum-quest')).toMatch(/^Quest 2\/\d+$/);
  });

  it('a finished quest', () => {
    const info = fixtureResult(content, 'loss');
    const rewards: RewardStep[] = info.rewards.map((r) => (r.kind === 'quest' ? { ...r, progress: 3, done: true } : r));
    m = mount({ state: 'mid', routes: at({ ...info, rewards }) });
    m.click('[data-testid="result-skip"]');
    expect(chip('sum-quest')).toBe('Quest done');
    expect(m.q('[data-testid="sum-quests"]')).toBeNull();
  });

  it('two finished quests share one chip, not two identical "Quest done" chips', () => {
    m = mount({ state: 'mid', routes: at(fixtureResult(content, 'win')) });
    m.click('[data-testid="result-skip"]');
    expect(chip('sum-quests')).toBe('2 quests done');
    expect(m.qa('[data-testid="sum-quest"]')).toHaveLength(0);
  });

  it('Dust and General stars', () => {
    m = mount({ state: 'mid', routes: at(fixtureResult(content, 'conquest')) });
    m.click('[data-testid="result-skip"]');
    expect(chip('sum-dust')).toBe('+100 Dust');
    expect(m.qa('[data-testid="sum-star"]').map((e) => text(e).trim())).toContain('Star 2 of 3');
  });

  it('a Clay pip in the summary row, and the staged Clay row, name the Clay Capsule', () => {
    const info = fixtureResult(content, 'win');
    // a capsule is the main step, so the Clay pip lands in the summary row
    m = mount({ state: 'mid', routes: at({ ...info, rewards: [...info.rewards, { kind: 'clayPip', meter: 1 }] }) });
    m.click('[data-testid="result-skip"]');
    expect(chip('sum-clay')).toBe(`Clay Capsule 1/${content.capsules.clayMeterPips}`);
    m.unmount();
    m = mount({ state: 'mid', routes: at({ ...fixtureResult(content, 'draw') }) });
    m.click('[data-testid="result-skip"]');
    expect(text(m.q('[data-testid="reward-clay"]')!)).toContain(`Clay Capsule 1/${content.capsules.clayMeterPips}`);
    // the meter beside the label shows its pips only (ClayMeter caption={false}, P3b review nit 4)
    expect(text(m.q('[data-testid="reward-clay"]')!)).not.toContain('Clay meter');
  });
});
