/**
 * The founder screens load behind the founder switch (R4 follow-up D14): `founder/pack.ts` is a dynamic import the app
 * makes only when `content.founder.phase` is on. Before it loads, the screens' founder wrappers give the model's answer
 * for a switch that is off; once loaded they are the model's own, and the founder looks are in the avatar art. The
 * setup file loads the pack for the other tests, so a fresh module graph is used here.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { content, founderPreview } from '@/content';
import type { SaveDoc } from '@/contracts';
import * as meta from '@/meta';
import * as model from '../model/founder';
import { saveFor } from './harness';

const preview = founderPreview(content);

function founderSave(wins: number): SaveDoc {
  let s = meta.grantFounder({ ...saveFor('mid'), createdAt: 1_790_000_000_000 }, preview, 1_790_000_000_000);
  for (let i = 0; i < wins; i += 1) s = meta.addFounderWin(s, preview).save;
  return { ...s, profile: { ...s.profile, frame: preview.founder.frame.id, title: preview.founder.title.id } };
}

beforeEach(() => {
  vi.resetModules();
});

describe('the founder screens load behind the founder switch', () => {
  it('are needed only with the switch on', async () => {
    const lazy = await import('../founder/lazy');
    expect(lazy.founderUiNeeded(content)).toBe(false);
    expect(lazy.founderUiNeeded(preview)).toBe(true);
    expect(lazy.founderUiNeeded(founderPreview(content, 'closed'))).toBe(true);
  });

  it('answer as the switch off before the load, and as the model after it', async () => {
    const lazy = await import('../founder/lazy');
    const s = founderSave(3);
    const answers = (l: typeof lazy | typeof model) => [
      l.founderShown(preview),
      l.founderOf(s, preview),
      l.founderCloseDate(preview, 'en'),
      l.founderWelcomeDue({ ...s, flags: { ...s.flags, [model.FOUNDER_WELCOME_FLAG]: true } }, preview, true),
      l.wornFrame(s, preview),
      l.founderSpecial(s, preview),
      l.isFounderTitle(preview, s.profile.title),
    ];
    expect(lazy.founderUi()).toBeNull();
    // before: the model's answers for the switch off (the live content), whatever the content says; the title id
    // needs no switch
    expect(answers(lazy)).toEqual([false, null, '', false, 'none', { banner: null, frame: null, title: null }, true]);
    expect(answers(lazy).slice(0, 6)).toEqual([model.founderShown(content), model.founderOf(s, content), model.founderCloseDate(content, 'en'), false, model.wornFrame(s, content), model.founderSpecial(s, content)]);
    await lazy.loadFounderUi();
    expect(lazy.founderUi()).not.toBeNull();
    expect(answers(lazy)).toEqual(answers(model));
    // and with the live content (the switch off) the same as the model either way
    expect([lazy.founderShown(content), lazy.founderOf(s, content), lazy.wornFrame(s, content)]).toEqual([model.founderShown(content), model.founderOf(s, content), model.wornFrame(s, content)]);
  });

  it('bring the founder looks into the avatar art', async () => {
    const art = await import('@/ui/components/avatar/ProfileArt');
    const lazy = await import('../founder/lazy');
    const frame = preview.founder.frame.id;
    const banner = preview.founder.banner.id;
    expect(art.frameSvg(frame)).toBeNull();
    expect(art.FRAME_COLORS[frame]).toBeUndefined();
    const plainBanner = art.bannerSvg(banner);
    await lazy.loadFounderUi();
    expect(art.frameSvg(frame)).toContain('<svg');
    expect(art.FRAME_COLORS[frame]).toBeDefined();
    expect(art.bannerSvg(banner)).not.toBe(plainBanner);
  });

  it('load once', async () => {
    const lazy = await import('../founder/lazy');
    await Promise.all([lazy.loadFounderUi(), lazy.loadFounderUi()]);
    const first = lazy.founderUi();
    await lazy.loadFounderUi();
    expect(lazy.founderUi()).toBe(first);
  });
});
