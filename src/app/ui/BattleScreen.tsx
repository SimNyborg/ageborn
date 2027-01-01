/**
 * The battle screen (DESIGN A9 #5, B6): WP5's DOM HUD over the persistent canvas, the tutorial
 * prompt, and the Pause card (`PauseCard`, the same one WP9's Pause screen draws in the meta flow; item 61
 * finding 12): Resume, Settings (over the battle, through `AppRoot`) and one leave: Leave battle in a training
 * match (no result), Retreat elsewhere. The battle view on the canvas was created with the session
 * (`AppUi.createView`). The card sits under the minimap and leaves the lane uncovered and its input live, so a
 * paused player can scout (A17.4: the camera pans freely while paused).
 *
 * The HUD is staged by match (item 61 finding 2, `hudStage`): the camera buttons from match 2, the emote button
 * and "Enemy cards seen" from match 3.
 *
 * A live (online) match (queue item 34, `BattleHandle.live`) never pauses: the HUD gets the live layer,
 * its menu (Retreat, Settings over the running battle) and the session's refused pauses (P is the HUD's
 * own; the back button arrives as `pauseAsks`). The opponent mute is per match (the wheel and the live
 * menu, like Clash Royale); Settings › Mute opponents is the default every match starts with, and turning
 * it on or off meanwhile applies to the running match too (orchestrator decision 5). While Settings covers
 * a battle (`covered`) the HUD's keys rest, so Y, N, F or a card key never act on a hidden battle.
 */
import { useEffect, useMemo, useRef } from 'preact/hooks';
import { hudStage } from '@/tutorial';
import { Hud, type LiveMenuActions } from '@/ui/hud';
import { formatClock } from '@/ui/components/format';
import { PauseCard } from '@/ui/screens/pause/PauseCard';
import type { BattleHandle } from '../battle';
import { emoteWheelOf } from '../cosmetics';
import { useApp } from './context';
import { TutorialBubble } from './TutorialBubble';

export function BattleScreen(p: {
  battle: BattleHandle;
  /** The meta screens draw WP9's Pause overlay instead of the simple panel (Phase 2b). */
  externalPause?: boolean;
  /** Opens Settings over the battle (a live match's menu; the meta screens wire it). */
  onSettings?: () => void;
  /** Another screen (Settings) covers the battle; its HUD keys rest (a live battle runs on underneath). */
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
  // Escape toggles this screen's own Pause, as P does and as the meta flow's Pause resumes on Escape (R7 code review,
  // nit 2: Escape did nothing in the onboarding battle on desktop). It acts after the key has been everywhere, and only
  // if nothing claimed it: the War Council, an open confirm, toast, chip, the emote wheel and the HUD's aiming modes
  // prevent it; the HUD's mount popover (which closes on Escape without claiming it) is checked here. Not under the meta flow's Pause
  // (`externalPause`: its router has the key), not while Settings covers the battle, and never in a live match,
  // which does not pause (its menu has Escape).
  const ownsEscape = !p.externalPause && !p.covered && !b.live;
  useEffect(() => {
    if (!ownsEscape || typeof window === 'undefined') return undefined;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key !== 'Escape' || e.defaultPrevented || e.repeat) return;
      // the mount popover closes on Escape without claiming it: seen now, before it leaves the DOM
      if (root.current?.querySelector('[data-testid="hud-mount-popover"]')) return;
      // Decide once every other listener has had the key, whatever their order of registration (R6 leftovers review
      // round 2, finding 1: the Escape that closed the War Council also paused): only an Escape nobody claimed pauses.
      timer = setTimeout(() => {
        timer = null;
        if (e.defaultPrevented) return;
        const st = s.status.peek();
        if (st === 'ended' || st === 'disposed') return;
        togglePause();
      }, 0);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (timer) clearTimeout(timer);
    };
  }, [ownsEscape, b]);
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
  // the staged HUD of this match (item 61): one prop, from the match number
  const stage = useMemo(() => hudStage(b.setup.matchNumber), [b.setup.matchNumber]);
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
        stage={stage}
        callouts={b.setup.mode !== 'tutorial' && b.setup.script === null}
        {...(wheel ? { emoteWheel: wheel } : {})}
        {...(live && liveMenu ? { live, liveMenu, menuAsks: s.pauseAsks } : {})}
        {...(p.covered ? { keyboard: false } : {})}
        t={ui.t}
      />
      {countdown >= 0 ? (
        <div class="ab-countdown" data-testid="countdown" data-count={countdown} aria-live="assertive">
          <span key={countdown} class={`ab-countdown-num${countdown === 0 ? ' is-fight' : ''}`}>
            {countdown === 0 ? ui.t('app.fight') : countdown}
          </span>
        </div>
      ) : null}
      {/* not over Settings (review FIX 2): the bubble, ring and hand would point at the Settings rows */}
      {p.covered ? null : (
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
          onFollow={(id) => b.director.follow(id)}
          subject={prompt && b.captions.caption && prompt.id === `hint.${b.captions.caption.id}` ? (b.captions.caption.subject ?? null) : null}
        />
      )}
      {status === 'paused' && !p.externalPause && !p.covered ? (
        <section class="ui-screen pause" data-overlay="" data-testid="pause" aria-labelledby="pause-title">
          <PauseCard
            t={ui.t}
            title={ui.t('ui.pause.title')}
            // the training match has no clock on the HUD, so its Pause shows none either
            clock={s.sim.config.training?.noClock ? null : ui.t('ui.pause.clock', { time: formatClock(hud.clockMs) })}
            seen={null}
            leave={b.setup.mode === 'tutorial' ? 'training' : hud.canRetreat ? 'retreat' : null}
            resumeLabel={ui.t('ui.pause.resume')}
            onResume={() => s.resume()}
            {...(p.onSettings ? { onSettings: p.onSettings } : {})}
            onLeave={() => (b.setup.mode === 'tutorial' ? ui.controller.quit() : ui.controller.retreat(b))}
          />
        </section>
      ) : null}
    </div>
  );
}
