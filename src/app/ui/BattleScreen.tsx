/**
 * The battle screen (DESIGN A9 #5, B6): WP5's DOM HUD over the persistent canvas, the tutorial
 * prompt, and a compact pause card (WP9's Pause screen replaces it in the meta flow). The battle view
 * on the canvas was created with the session (`AppUi.createView`). The pause card sits at the top and
 * leaves the lane uncovered and its input live, so a paused player can scout (A17.4: the camera pans
 * freely while paused).
 *
 * A live (online) match (queue item 34, `BattleHandle.live`) never pauses: the HUD gets the live layer,
 * its menu (Retreat, Settings over the running battle) and the session's refused pauses (P is the HUD's
 * own; the back button arrives as `pauseAsks`). The opponent mute is per match (the wheel and the live
 * menu, like Clash Royale); Settings › Mute opponents is the default every match starts with, and turning
 * it on or off meanwhile applies to the running match too (orchestrator decision 5). While Settings covers
 * a live battle (`covered`) the HUD's keys rest, so Y, N, F or a card key never act on a hidden battle.
 */
import { useEffect, useMemo, useRef } from 'preact/hooks';
import { Hud, type LiveMenuActions } from '@/ui/hud';
import type { BattleHandle } from '../battle';
import { emoteWheelOf } from '../cosmetics';
import { useApp } from './context';
import { TutorialBubble } from './TutorialBubble';
import { Button } from '@/ui/components/Button';

/** The "Scouted (n)" chip appears from match 3; new players have enough to read (audit #11). */
export const SCOUTED_FROM_MATCH = 3;

export function BattleScreen(p: {
  battle: BattleHandle;
  /** The meta screens draw WP9's Pause overlay instead of the simple panel (Phase 2b). */
  externalPause?: boolean;
  /** Opens Settings over the battle (a live match's menu; the meta screens wire it). */
  onSettings?: () => void;
  /** Another screen (Settings) covers the battle; a live battle runs on underneath and its HUD keys rest. */
  covered?: boolean;
}) {
  const ui = useApp();
  const root = useRef<HTMLDivElement>(null);
  const b = p.battle;
  const s = b.session;
  const status = s.status.value;
  const hud = s.hud.value;
  const view = ui.viewOf(s.sim);
  const save = ui.controller.save.value;
  const settings = save?.settings;
  // the opponent's AI General performs its emotes (docs/requests/custom-c-foe-emote.md)
  const wheel = emoteWheelOf(save, ui.services.content, b.setup.opponent);
  const countdown = b.countdown.value;
  const prompt = b.prompt.value;
  const togglePause = (): void => {
    // Pausing during "3-2-1" ends the countdown, so the pause screen shows a running battle; pausing while the
    // art still loads opens the pause screen at once (the battle starts paused): `AppController.pauseBattle`.
    if (s.status.peek() === 'paused') s.resume();
    else ui.controller.pauseBattle(b);
  };
  // F1: never two teaching texts at once. The HUD's own one-time hint (the power's "Drag onto the battlefield") is
  // on screen: a first-seen caption waits for it (the HUD's hint, in turn, waits while the bubble shows a caption).
  useEffect(() => {
    b.setTeachingProbe(() => root.current?.querySelector('[data-testid="hud-power-hint"]') != null);
    // A HUD moment banner (Overdrive, an evolve, a phase, blocked at their gate) holds a new caption back and cuts one
    // on screen (REVIEW-D3V)
    b.setMomentProbe(() => root.current?.querySelector('.hud-moment') != null);
    // R2F UI S3-6: a first-seen caption counts and starts only with its troops on screen (no view yet: all are)
    b.setViewProbe((id) => {
      const v = ui.viewOf(s.sim);
      const w = root.current?.clientWidth ?? 0;
      if (!v || w <= 0) return true;
      const r = v.unitScreenRect(id);
      return r !== null && r.x + r.w > 0 && r.x < w;
    });
    return () => {
      b.setTeachingProbe(null);
      b.setMomentProbe(null);
      b.setViewProbe(null);
    };
  }, [b]);
  const live = b.live;
  const onSettings = p.onSettings;
  const liveMenu: LiveMenuActions | null = useMemo(
    () => (live ? { retreat: () => ui.controller.retreat(b), ...(onSettings ? { settings: onSettings } : {}) } : null),
    [live, b, ui, onSettings],
  );
  // Settings › Mute opponents (the default for every match) applies to the running live match when changed
  const mutedSetting = settings?.mutedEmotes;
  const firstMute = useRef(true);
  useEffect(() => {
    if (firstMute.current) {
      firstMute.current = false;
      return;
    }
    if (live && mutedSetting !== undefined) live.setMuted(mutedSetting);
  }, [live, mutedSetting]);

  return (
    <div class="ab-layer" ref={root} data-testid="battle" data-tut={prompt?.kind === 'beat' ? prompt.target ?? '' : ''}>
      <Hud
        model={s.hud}
        config={s.sim.config}
        side={0}
        issue={(c) => s.issue(c)}
        onPause={togglePause}
        onSpeed={(sp) => s.setSpeed(sp)}
        {...(view ? { view } : {})}
        portrait={ui.portrait}
        audio={ui.services.audio}
        teamPreset={settings?.teamPreset ?? 'default'}
        scouted={b.setup.matchNumber >= SCOUTED_FROM_MATCH}
        callouts={b.setup.mode !== 'tutorial' && b.setup.script === null}
        {...(wheel ? { emoteWheel: wheel } : {})}
        {...(live && liveMenu ? { live, liveMenu, menuAsks: s.pauseAsks } : {})}
        {...(live && p.covered ? { keyboard: false } : {})}
        t={ui.t}
      />
      {countdown >= 0 ? (
        <div class="ab-countdown" data-testid="countdown" data-count={countdown} aria-live="assertive">
          <span key={countdown} class={`ab-countdown-num${countdown === 0 ? ' is-fight' : ''}`}>
            {countdown === 0 ? ui.t('app.fight') : countdown}
          </span>
        </div>
      ) : null}
      <TutorialBubble
        prompt={prompt}
        root={root.current}
        view={view}
        mountsOwned={hud.mounts.filter((m) => m.owned).length}
        t={ui.t}
        onDismiss={() => {
          b.director.dismissHint();
          b.dismissCaption();
        }}
        subject={prompt && b.captions.caption && prompt.id === `hint.${b.captions.caption.id}` ? (b.captions.caption.subject ?? null) : null}
      />
      {status === 'paused' && !p.externalPause ? (
        <div class="ab-pause" data-testid="pause">
          <div class="ab-pause-card" role="dialog" aria-labelledby="ab-pause-title">
            <h2 id="ab-pause-title">{ui.t('app.paused')}</h2>
            <p class="ab-pause-hint">{ui.t('app.pauseScout')}</p>
            <div class="ab-row">
              <Button kind="primary" size="l" testid="resume" onClick={() => s.resume()}>
                {ui.t('app.resume')}
              </Button>
              {hud.canRetreat && b.setup.mode !== 'tutorial' ? (
                <Button kind="destructive" size="s" testid="retreat" onClick={() => ui.controller.retreat(b)}>
                  {ui.t('app.retreat')}
                </Button>
              ) : null}
              {b.setup.mode === 'skirmish' ? (
                <Button kind="secondary" size="m" testid="restart" onClick={() => ui.controller.quickBattle(b.setup.config.format)}>
                  {ui.t('app.restart')}
                </Button>
              ) : null}
              <Button kind="secondary" size="m" testid="quit" onClick={() => ui.controller.quit()}>
                {ui.t('app.quit')}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
