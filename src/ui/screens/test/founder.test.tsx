/**
 * The founder reward on the screens (queue item 35; design item35 6.4-6.6), all behind the founder switch:
 *
 * - the screens' founder model agrees with meta's (the UI may not import meta, so it derives progress and the pool);
 * - with the switch off (the live game) no screen shows the wall, the welcome, the About line or a Special row,
 *   even for a save that carries a founder field;
 * - with it on: the welcome comes once on Home and closes for good, the Profile card shows the wall and the pick,
 *   the pick owns the skin, Settings › About has its line and the reset step says what is kept;
 * - the Result step shows the hand with its looks, and Wear it puts them on; after the pick, hand 3 shows the skin.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { content, founderPreview } from '@/content';
import type { SaveDoc } from '@/contracts';
import * as meta from '@/meta';
import * as model from '../model/founder';
import { fixtureResult } from '../fixtures/matches';
import { text } from './dom';
import { flush, mount, saveFor, type Mounted } from './harness';

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
});

const preview = founderPreview(content);

/** A Founder made by the open window, with `wins` counting wins added through meta. */
function founder(wins = 0, base: SaveDoc = saveFor('mid')): SaveDoc {
  let s = meta.grantFounder({ ...base, createdAt: 1_790_000_000_000 }, preview, 1_790_000_000_000);
  for (let i = 0; i < wins; i += 1) s = meta.addFounderWin(s, preview).save;
  return s;
}

describe('the screens founder model agrees with meta', () => {
  it('gives the same wall progress for every count of wins', () => {
    for (let wins = 0; wins <= 9; wins += 1) {
      const f = founder(wins).founder!;
      const a = model.founderWallView(f, preview);
      const b = meta.founderProgress(f, preview);
      expect([a.hands, a.total, a.left, a.skinPending], `${wins}`).toEqual([b.hands, b.total, b.left, b.skinPending]);
    }
  });

  it('offers the same skins as meta, for an empty and a full wardrobe', () => {
    const s = founder(7);
    expect(model.founderSkinChoices(s, preview)).toEqual(meta.pickableSkins(s, preview));
    expect(model.founderSkinChoices(s, preview).length).toBeGreaterThan(0);
    const all = { ...s, skins: { ...s.skins, owned: [...content.order.skins] } };
    expect(model.founderSkinChoices(all, preview)).toEqual([]);
    expect(meta.pickableSkins(all, preview)).toEqual([]);
  });

  it('uses meta flag for the welcome', () => {
    expect(model.FOUNDER_WELCOME_FLAG).toBe(meta.FOUNDER_NOTICE_FLAG);
  });

  it('shows nothing while the switch is off, even for a save with a founder field', () => {
    const s = founder(3);
    expect(model.founderShown(content)).toBe(false);
    expect(model.founderOf(s, content)).toBeNull();
    expect(model.founderSpecial(s, content)).toEqual({ banner: null, frame: null, title: null });
    expect(model.wornFrame({ ...s, profile: { ...s.profile, frame: content.founder.frame.id } }, content)).toBe('none');
    expect(model.founderWelcomeDue(s, content, true)).toBe(false);
    expect(model.founderCloseDate(content, 'en')).toBe('');
  });

  it('reads the close date as the copy says it, in the zone the window ends in', () => {
    expect(model.founderCloseDate(preview, 'en')).toBe('March\u00a01,\u00a02027');
    // UTC-12: the named day runs until 11:59:59 UTC the next day, and the next instant is the next day
    const at = (closesAt: number) => model.founderCloseDate({ ...preview, founder: { ...preview.founder, closesAt } }, 'en');
    expect(at(Date.UTC(2027, 2, 2, 11, 59, 59))).toBe('March\u00a01,\u00a02027');
    expect(at(Date.UTC(2027, 2, 2, 12, 0, 0))).toBe('March\u00a02,\u00a02027');
  });
});

describe('the switch off: no founder surface anywhere', () => {
  it('Home, Profile and Settings show no welcome, wall or About line', () => {
    const s = founder(3);
    m = mount({ save: s, routes: [{ id: 'home' }] });
    expect(m.q('[data-testid="founder-welcome"]')).toBeNull();
    m.unmount();
    m = mount({ save: s, routes: [{ id: 'home' }, { id: 'profile' }] });
    expect(m.q('[data-testid="profile-founder"]')).toBeNull();
    m.unmount();
    m = mount({ save: s, routes: [{ id: 'home' }, { id: 'settings' }] });
    expect(m.q('[data-testid="about-founder"]')).toBeNull();
  });
});

describe('the switch on', () => {
  it('shows the welcome once on Home; Play closes it for good', () => {
    m = mount({ save: founder(0), content: preview, routes: [{ id: 'home' }] });
    const card = m.q('[data-testid="founder-welcome"]');
    expect(card).not.toBeNull();
    expect(card!.textContent).toContain('March\u00a01,\u00a02027');
    m.click('[data-testid="founder-welcome-play"]');
    expect(m.q('[data-testid="founder-welcome"]')).toBeNull();
    expect(m.save.value.flags[meta.FOUNDER_NOTICE_FLAG]).toBeUndefined();
    expect(m.log.calls.some((c) => c.name === 'closeFounderWelcome')).toBe(true);
  });

  it('waits for Customize to unlock (the onboarding script is untouched)', () => {
    m = mount({ save: founder(0, saveFor('new')), content: preview, routes: [{ id: 'home' }] });
    expect(m.q('[data-testid="founder-welcome"]')).toBeNull();
  });

  it('a save that is not a Founder sees only the About line', () => {
    m = mount({ state: 'mid', content: preview, routes: [{ id: 'home' }, { id: 'settings' }] });
    expect(m.q('[data-testid="about-founder"]')).not.toBeNull();
    m.unmount();
    m = mount({ state: 'mid', content: preview, routes: [{ id: 'home' }, { id: 'profile' }] });
    expect(m.q('[data-testid="profile-founder"]')).toBeNull();
    m.unmount();
    m = mount({ state: 'mid', content: preview, routes: [{ id: 'home' }] });
    expect(m.q('[data-testid="founder-welcome"]')).toBeNull();
  });

  it('Profile shows the wall and what is next', () => {
    m = mount({ save: founder(1), content: preview, routes: [{ id: 'home' }, { id: 'profile' }] });
    expect(m.q('[data-testid="profile-founder"]')).not.toBeNull();
    expect(text(m.q('[data-testid="founder-next"]')!)).toContain('2');
    expect(m.q('[data-testid="founder-pick-open"]')).toBeNull();
  });

  it('the third hand opens the pick; taking a skin owns it and the button goes', () => {
    m = mount({ save: founder(7), content: preview, routes: [{ id: 'home' }, { id: 'profile' }] });
    m.click('[data-testid="founder-pick-open"]');
    expect(m.q('[data-testid="founder-pick"]')).not.toBeNull();
    const first = model.founderSkinChoices(m.save.value, preview)[0]!;
    m.click(`[data-testid="founder-pick-${first}"]`);
    m.click('[data-testid="founder-pick-take"]');
    flush();
    expect(m.save.value.founder?.skin).toBe(first);
    expect(m.save.value.skins.owned).toContain(first);
    expect(m.q('[data-testid="founder-pick-open"]')).toBeNull();
  });

  it('the reset step says the Founder mark is kept', () => {
    m = mount({ save: founder(1), content: preview, routes: [{ id: 'home' }, { id: 'settings' }] });
    const reset = m.qa('button').find((b) => /reset/i.test(text(b)));
    expect(reset).toBeDefined();
    flush(() => reset!.click());
    const next = m.qa('button').find((b) => /reset/i.test(text(b)) && b !== reset);
    if (next) flush(() => next.click());
    expect(m.q('[data-testid="reset-founder"]')).not.toBeNull();
  });

  it('the Result step shows the hand and its looks; Wear it puts them on', () => {
    const s = founder(1);
    const info = fixtureResult(preview, 'player');
    const step = meta.addFounderWin(founder(0), preview).steps[0]!;
    expect(step.kind).toBe('founder');
    m = mount({ save: s, content: preview, routes: [{ id: 'home' }, { id: 'result', info: { ...info, rewards: [...info.rewards, step] } }] });
    m.click('[data-testid="result-skip"]');
    expect(m.q('[data-testid="reward-founder-1"]')).not.toBeNull();
    expect(m.q('[data-testid="reward-founder-gift"]')).not.toBeNull();
    m.click('[data-testid="reward-founder-wear"]');
    expect(m.save.value.profile.banner).toBe(preview.founder.banner.id);
    expect(m.save.value.profile.title).toBe(preview.founder.title.id);
    expect(m.q('[data-testid="reward-founder-worn"]')).not.toBeNull();
    expect(text(m.q('[data-testid="reward-founder-worn"]')!)).toContain('Wearing it');
  });

  it('the hand-3 step shows the chosen skin where the pick button was', () => {
    const before = founder(6);
    const r = meta.addFounderWin(before, preview);
    const step = r.steps[0]!;
    expect(step.kind === 'founder' && step.skinPick).toBe(true);
    const info = fixtureResult(preview, 'player');
    m = mount({ save: r.save, content: preview, routes: [{ id: 'home' }, { id: 'result', info: { ...info, rewards: [...info.rewards, step] } }] });
    m.click('[data-testid="result-skip"]');
    expect(m.q('[data-testid="reward-founder-chosen"]')).toBeNull();
    m.click('[data-testid="reward-founder-pick"]');
    m.click('[data-testid="founder-pick-take"]');
    const chosen = m.save.value.founder?.skin;
    expect(typeof chosen === 'string' && chosen !== 'pending' && chosen !== 'dust').toBe(true);
    expect(m.q('[data-testid="reward-founder-pick"]')).toBeNull();
    expect(m.q('[data-testid="reward-founder-chosen"]')).not.toBeNull();
    expect(m.q('[data-testid="reward-founder-worn"]')).not.toBeNull();
  });
});
