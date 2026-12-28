/** The app shell (DESIGN A9 flow, Phase 1): one screen per route over the persistent canvas. */
import type { ComponentChildren } from 'preact';
import { useEffect, useErrorBoundary, useMemo, useRef, useState } from 'preact/hooks';
import { asContent } from '@/content';
import { CurrencyContext, FoundItemsContext } from '@/capsule/summary';
import { primeCollectArt } from '@/ui/components/collect';
import { useKeyboardFocus } from '@/ui/components/keyboardFocus';
import { CosmeticArtContext, CosmeticPicturesContext } from '@/ui/components/cosmeticArt';
import { showcaseMount } from '@/render';
import { menuStages } from '@/render/showcase';
import { DioramaContext } from '@/ui/components/diorama';
import { ShowcaseContext } from '@/ui/components/showcase';
import { HomeStageContext } from '@/ui/screens/home/homeStage';
import { createRouter, ScreenHost, type UiEnv } from '@/ui/screens';
import type { BattleHandle } from '../battle';
import { cosmeticImageUrl, onCosmeticPicturesChanged } from '@/visuals/cosmetics/art';
import { CapsuleHost } from '../capsules/CapsuleHost';
import { CapsuleShows } from '../capsules/capsuleFlow';
import { createMetaUi, warmMatchArt, type MetaUi } from '../metaUi';
import { boardUrlFromBuild } from '../board/config';
import { attachActivity } from '../stopping';
import { takeAbandonNotice } from '../abandon';
import { ReplayScreen } from '../screens/replay/ReplayScreen';
import {
  resultActionKey,
  resultContinuesAfterCapsule,
  resultOffersTryEasy,
  resultPathAfterCapsule,
  resultStaysAfterCapsule,
} from '@/ui/screens/result/ResultScreen';
import { firstUpgradePending, pendingUnlock } from '@/ui/screens/model/warPath';
import { isMetaRules } from '../uiServices';
import { AgeDialog } from './AgeDialog';
import { BattleScreen } from './BattleScreen';
import { FirstUpgrade } from './FirstUpgrade';
import { currencyEnv } from './currencyEnv';
import { foundItemsEnv } from './foundItems';
import { AppUiContext, type AppUi } from './context';
import { MetaHost } from './MetaHost';
import { ResultScreen } from './ResultScreen';
import { TesterDialog } from './TesterDialog';
import { TitleScreen } from './TitleScreen';
import './app.css';

/**
 * A capsule show that throws while drawing (a record this build cannot play) is dropped, so the app
 * goes on to Home or the next step instead of a blank page (B8: the save already holds the result).
 */
function ShowGuard(p: { shows: CapsuleShows; onAbandon: () => void; children: ComponentChildren }) {
  const [error] = useErrorBoundary((e: unknown) => {
    console.error('capsule show failed; skipping it', e);
    p.shows.abandon();
    p.onAbandon();
  });
  return error ? null : <>{p.children}</>;
}

function Screen(p: { ui: AppUi; meta: MetaUi | null; shows: CapsuleShows | null }) {
  const r = p.ui.controller.route.value;
  // The capsule show (WP10) owns the canvas while it runs: nothing else is drawn over it.
  const show = p.shows?.current.value ?? null;
  const save = p.ui.controller.save.value;
  const m = p.ui.services.meta;
  if (show && p.shows && p.ui.pixi && save && isMetaRules(m)) {
    const ui = p.ui;
    const shows = p.shows;
    const content = ui.services.content;
    const onboarding = show.kind === 'capsules' && show.onboarding !== null;
    const onboardingStep = show.kind === 'capsules' ? show.onboarding : null;
    // Opened from the Result: the summary's primary continues the Result's path (ui-plan 2.5).
    const top = p.meta?.router.current.peek();
    const path = !onboarding && top?.id === 'result' ? resultPathAfterCapsule(top.info, resultOffersTryEasy(top.info, save, asContent(content))) : null;
    // FTUE audit 2026-10-01 #3: while a Home unlock or the first upgrade waits, the primary is Home and
    // the Result's path ("Next battle") the secondary, so a player who follows the primary sees Home.
    // Otherwise Home is the secondary (bug hunt #8: it was missing).
    const homeFirst = path !== null && path !== 'home' && (pendingUnlock(save, asContent(content)) !== null || firstUpgradePending(save));
    const pathLabel = path ? ui.t(resultActionKey(path)) : undefined;
    const homeLabel = ui.t('app.home');
    // Onboarding capsules continue to the map: "Continue", as after every War Path win (4.6).
    const doneLabel = onboarding ? ui.t('ui.result.continue') : path ? (homeFirst ? homeLabel : pathLabel) : undefined;
    const altLabel = path && path !== 'home' ? (homeFirst ? pathLabel : homeLabel) : undefined;
    // Which way Done goes: Home (homeFirst), or the Result's path; the alt button takes the other.
    const choice = { home: homeFirst };
    // Esc is the way back (U7, H7; item 61 review F3): from the Result, whichever button is Home, never the Result's
    // own path (the next ranked battle, Try again); the onboarding's Continue and the Capsules tab's Done close.
    const back: 'done' | 'alt' = altLabel && !homeFirst ? 'alt' : 'done';
    const goHome = () => p.meta?.router.reset({ id: 'home' });
    return (
      <ShowGuard
        key={show}
        shows={shows}
        onAbandon={() => {
          if (onboardingStep) ui.controller.finishCapsuleStep();
        }}
      >
        <CapsuleHost
          shows={shows}
          record={show}
          pixi={ui.pixi!}
          art={ui.art}
          audio={ui.services.audio}
          content={content}
          save={save}
          t={ui.t}
          {...(ui.narration ? { narration: ui.narration } : {})}
          allowMore={!onboarding}
          back={back}
          {...(shows.atSummary ? { atSummary: true } : {})}
          {...(doneLabel ? { doneLabel } : {})}
          {...(altLabel
            ? {
                altLabel,
                onAlt: () => {
                  choice.home = !homeFirst;
                },
              }
            : {})}
          {...(p.meta && !onboarding
            ? {
                // Item 61: a card's tile in the summary opens its card detail, where Upgrade and Use live. Back from
                // it shows the summary again with its buttons (R6 flows review, finding 5); if the player goes on
                // elsewhere, the Result (when the capsule came from one) stays instead of going on to its next battle.
                onOpenCard: (card) => {
                  if (path !== null && top?.id === 'result') resultStaysAfterCapsule(top.info);
                  shows.park(p.meta!.router.stack.peek().length);
                  ui.services.audio.music.setCue('music.menu', { fadeMs: 600 });
                  p.meta?.router.go({ id: 'cardDetail', card });
                },
              }
            : {})}
          onDone={(rec) => {
            // Leaving for Home before the Result re-renders, so its own "after the capsule" path never runs.
            if (path !== null && choice.home) goHome();
            if (rec.kind === 'capsules' && rec.onboarding) ui.controller.finishCapsuleStep();
            else ui.services.audio.music.setCue('music.menu', { fadeMs: 600 });
            // A18.9.4: the collection items the capsules or crate held were picture tiles in the summary
          }}
        />
      </ShowGuard>
    );
  }
  // After onboarding, Home and every match started from it run on WP9's meta screens (Phase 2b).
  if (p.meta && p.ui.controller.save.value && p.meta.owns(r, p.ui.controller.step.value)) return <MetaHost meta={p.meta} />;
  switch (r.id) {
    case 'title':
      return p.meta ? (
        <TitleScreen onSettings={() => p.meta!.openSettings()} notice={p.meta.notice.value} onDismissNotice={() => p.meta!.dismissNotice()} />
      ) : (
        <TitleScreen />
      );
    case 'battle':
      return <OnboardingBattle battle={r.battle} meta={p.meta} ui={p.ui} />;
    case 'result':
      return <ResultScreen result={r.result} />;
    case 'replay':
      return <ReplayScreen replay={r.replay} onBack={() => p.ui.controller.home()} />;
    default:
      return null;
  }
}

/**
 * The app's own battle (the onboarding matches, the training match, `?quick=`) with Settings over its Pause (item 61:
 * every Pause offers Resume, Settings and one leave). Settings opens over the paused battle in its own small screen
 * host, as the meta flow's Pause opens it; closing it shows the Pause again.
 */
function OnboardingBattle(p: { battle: BattleHandle; meta: MetaUi | null; ui: AppUi }) {
  const [settings, setSettings] = useState(false);
  // a battle that resumes (a hidden tab, the dev fast-forward) closes Settings with the Pause under it
  const paused = p.battle.session.status.value === 'paused';
  useEffect(() => {
    if (!paused) setSettings(false);
  }, [paused]);
  return (
    <>
      <BattleScreen battle={p.battle} covered={settings} {...(p.meta ? { onSettings: () => setSettings(true) } : {})} />
      {settings && p.meta ? <PauseSettings meta={p.meta} ui={p.ui} onClose={() => setSettings(false)} /> : null}
    </>
  );
}

/** Settings over the onboarding battle's Pause: a router of its own whose base draws nothing (the battle shows through). */
function PauseSettings(p: { meta: MetaUi; ui: AppUi; onClose: () => void }) {
  const { meta, ui } = p;
  const router = useMemo(() => {
    const r = createRouter({ id: 'boot' });
    r.go({ id: 'settings' }, { overlay: true });
    return r;
  }, []);
  const close = useRef(p.onClose);
  close.current = p.onClose;
  // Settings' Back (and Escape) pops it: the stack is back at its empty base, so the Pause shows again
  useEffect(() => router.stack.subscribe((st) => (st.length <= 1 ? close.current() : undefined)), [router]);
  const env: UiEnv = useMemo(
    () => ({
      save: meta.save,
      content: asContent(ui.services.content),
      t: ui.t,
      locale: 'en',
      now: () => ui.services.clock.now(),
      router,
      services: meta.services,
      portrait: ui.art.portrait.bind(ui.art),
      toasts: meta.toasts,
      sound: (id: string, o?: { pitchBp?: number }) => ui.services.audio.play(id, o),
    }),
    [meta, ui, router],
  );
  return (
    <div class="ab-meta" data-base="battle" data-testid="pause-settings-host">
      <ScreenHost env={env} />
    </div>
  );
}

export function AppRoot(p: { ui: AppUi }) {
  // The capsule show in progress (WP10); a show cut short by a reload plays again (capsuleFlow.ts).
  const shows = useMemo(() => {
    const m = p.ui.services.meta;
    if (!isMetaRules(m) || !p.ui.pixi) return null;
    const controller = p.ui.controller;
    return new CapsuleShows({
      meta: m,
      content: p.ui.services.content,
      save: () => controller.save.peek(),
      commit: (next) => controller.setSave(next, { immediate: true }),
      kv: p.ui.storage ?? null,
    });
  }, [p.ui]);
  const meta = useMemo(() => {
    const m = p.ui.services.meta;
    return isMetaRules(m)
      ? createMetaUi({
          controller: p.ui.controller,
          services: p.ui.services,
          meta: m,
          download: p.ui.download,
          ...(p.ui.artReady ? { artReady: p.ui.artReady } : {}),
          // VS warms the battle's opening art: base skin models and scenes (review 1)
          warm: (setup) => warmMatchArt(p.ui.art, setup) ?? undefined,
          // the Daily leaderboard (queue item 41): off unless the build names its server (board/config.ts)
          boardUrl: boardUrlFromBuild(p.ui.services.platform),
          boardStorage: p.ui.storage ?? null,
          ...(shows
            ? {
                openCapsules: (ids: string[]) => void shows.open(ids),
                openWardrobe: (id: string) => void shows.openWardrobe(id),
              }
            : {}),
        })
      : null;
  }, [p.ui, shows]);
  useEffect(() => {
    if (!meta) return undefined;
    // Bug hunt 2026-10-01 #9: a Ladder battle left by a reload was applied as a Retreat at boot; say so.
    if (takeAbandonNotice()) meta.toasts.show(p.ui.t('app.abandoned'), { ms: 6000 });
    // A15.6 session counters: input, visibility and active battle time (memory only).
    const detach = attachActivity(meta.cues, {
      battleRunning: () => {
        const r = p.ui.controller.route.peek();
        return r.id === 'battle' && r.battle.session.status.peek() === 'running';
      },
      collectionSize: () => Object.keys(p.ui.controller.save.peek()?.collection ?? {}).length,
    });
    return () => {
      detach();
      meta.dispose();
    };
  }, [meta]);
  // A summary parked for a card's detail comes back when that card is left with Back (item 61, capsuleFlow `follow`).
  useEffect(
    () =>
      meta && shows
        ? meta.router.stack.subscribe((st) => {
            const top = st[st.length - 1]?.route;
            if (shows.follow(st) && top?.id === 'result') resultContinuesAfterCapsule(top.info);
          })
        : undefined,
    [meta, shows],
  );
  // Onboarding capsules 1 and 2 (A8): the scripted capsule opens as soon as its step comes up.
  const step = p.ui.controller.step.value;
  const routeId = p.ui.controller.route.value.id;
  useEffect(() => {
    if (!shows || shows.active || routeId !== 'title' || (step !== 'capsule1' && step !== 'capsule2')) return;
    const s = p.ui.controller.save.peek();
    const scripted = s?.capsules.pending.find((c) => c.scriptIndex !== null) ?? s?.capsules.pending[0];
    if (!scripted || !shows.open([scripted.id], step)) p.ui.controller.finishCapsuleStep();
  }, [shows, step, routeId]);
  const reduceMotion = p.ui.controller.save.value?.settings.reduceMotion ?? false;
  // the focus frame shows only while the player navigates with the keyboard (item 59)
  useKeyboardFocus();
  // The live card showcase (owner request 2026-10-07): Card detail and the first forced upgrade play the
  // card's real battle art when the app provides a mount (docs/requests/wp11-card-showcase-wiring.md).
  const showcase = useMemo(() => showcaseMount(p.ui.art, { content: p.ui.services.content }), [p.ui.art, p.ui.services.content]);
  // The Customize diorama (PLAN 2a) and Home's live island (queue item 37) share one Pixi app and with it one
  // WebGL context; null mounts keep the stills.
  const stages = useMemo(() => menuStages(p.ui.art, { content: p.ui.services.content }), [p.ui.art, p.ui.services.content]);
  useEffect(() => {
    // `?dev=1`: the shared context's textures for the memory checks (the app's own are in `__agebornDev.memory()`)
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('dev') === '1') (window as Window & { __menuStages?: unknown }).__menuStages = stages;
  }, [stages]);
  // The capsule and crate summary's found collection items, as picture tiles (PLAN 2a)
  const found = useMemo(
    () =>
      foundItemsEnv({
        content: asContent(p.ui.services.content),
        t: p.ui.t,
        save: () => p.ui.controller.save.peek(),
        art: p.ui.art,
        sound: (id) => p.ui.services.audio.play(id),
      }),
    [p.ui],
  );
  // Queue item 48: the capsule show and summary draw Amber and Dust with the UI's icons, and the summary's
  // totals fly into the wallet
  const currency = useMemo(
    () => currencyEnv({ save: () => p.ui.controller.save.peek(), sound: (id, o) => p.ui.services.audio.play(id, o), t: p.ui.t }),
    [p.ui],
  );
  useEffect(() => {
    // the collect moment's pictures decoded ahead (after the boot's own work), so the first moment never waits
    const id = setTimeout(primeCollectArt, 2000);
    return () => clearTimeout(id);
  }, []);
  return (
    <AppUiContext.Provider value={p.ui}>
      {/* A18.9.4: the code-drawn cosmetic art (flags, decorations, emotes) for the screens and the HUD */}
      <CosmeticArtContext.Provider value={cosmeticImageUrl}>
        {/* a scene or sky still updates itself once its strips have streamed in (Track A) */}
        <CosmeticPicturesContext.Provider value={onCosmeticPicturesChanged}>
          <ShowcaseContext.Provider value={showcase}>
            <DioramaContext.Provider value={stages.diorama}>
              <HomeStageContext.Provider value={stages.home}>
                <FoundItemsContext.Provider value={found}>
                  <CurrencyContext.Provider value={currency}>
                    <div class="ab-root" data-testid="app" {...(reduceMotion ? { 'data-reduce-motion': '' } : {})}>
                      <Screen ui={p.ui} meta={meta} shows={shows} />
                      {shows?.current.value ? null : <FirstUpgrade />}
                      <AgeDialog />
                      <TesterDialog />
                      {/* the "turn your screen" cover is the loading screen's own scene, kept by main.tsx (item 60) */}
                    </div>
                  </CurrencyContext.Provider>
                </FoundItemsContext.Provider>
              </HomeStageContext.Provider>
            </DioramaContext.Provider>
          </ShowcaseContext.Provider>
        </CosmeticPicturesContext.Provider>
      </CosmeticArtContext.Provider>
    </AppUiContext.Provider>
  );
}
