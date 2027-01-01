/**
 * Mounts the capsule show (WP10) for the app (docs/requests/wp10-app-wiring.md): the capsule
 * screen for one capsule or "Open all", the Wardrobe Crate screen, and the odds panel with WP9's
 * odds sheet (bag state, tier contents, pity counters) under the honesty line (A15.3).
 *
 * The show draws into the app's persistent Pixi canvas, so while it runs the app renders nothing
 * else over the canvas (AppRoot). The result was saved before this mounts (`capsuleFlow.ts`).
 */
import type { Application } from 'pixi.js';
import { useEffect, useMemo } from 'preact/hooks';
import type { CardId, CompiledContent, SaveDoc } from '@/contracts';
import { CapsuleScreen, WardrobeScreen, createCatalog, type ShowSettings } from '@/capsule';
import { asContent } from '@/content';
import { OddsSheet } from '@/ui/components/OddsSheet';
import { oddsModel } from '@/ui/components/oddsModel';
import { UiKitContext, type UiKit } from '@/ui/components/kit';
import { upgradesTaught } from '@/ui/screens/model/warPath';
import type { ArtProvider, AudioService } from '@/contracts';
import '@/ui/theme.css';
import './capsuleHost.css';
import type { Narration } from '../narration';
import type { CapsuleShows, ShowRecord } from './capsuleFlow';

export interface CapsuleHostProps {
  shows: CapsuleShows;
  record: ShowRecord;
  pixi: Application;
  art: ArtProvider;
  audio: AudioService;
  content: CompiledContent;
  save: SaveDoc;
  t: (key: string, params?: Record<string, string | number>) => string;
  /**
   * A card's tile in the summary opens its card detail, where Upgrade and Use live (item 61: the summary's tiles
   * carry no buttons). The tiles are pictures only when absent (onboarding).
   */
  onOpenCard?: (card: CardId) => void;
  /** The summary was closed. */
  onDone: (record: ShowRecord) => void;
  /** Offer "Open next" (not during onboarding). "Open all" lives on the Capsules tab (item 61). */
  allowMore: boolean;
  /**
   * Opened from the Result: the label of the Result's own path ("Continue", "Next battle"); the
   * summary's primary then continues that path instead of returning to the Result (ui-plan 2.5).
   */
  doneLabel?: string;
  /** Opened from the Result: the secondary way on ("Home", or the Result's path while Home waits). */
  altLabel?: string;
  /** Runs before the show closes; the host then closes it like Done. */
  onAlt?: () => void;
  /**
   * The summary's button that Esc presses (U7, H7: the way back, never the way on; item 61 review F3): from the Result,
   * whichever is Home. Done when absent and the capsule did not come from the Result.
   */
  back?: 'done' | 'alt';
  /** The narrator (queue item 39): the onboarding capsule's guided tap and the first Legendary's moment. */
  narration?: Narration;
  /** Open on the summary: Back from a card's detail opened on it (item 61). */
  atSummary?: boolean;
}

/** The show's settings from the save; `lite` is the Lite graphics preset (A10 step 4: half the particles, static starfield and sheen). */
export function showSettings(s: SaveDoc): Partial<ShowSettings> {
  return {
    reduceMotion: s.settings.reduceMotion,
    vibrate: s.settings.vibrate,
    teamPreset: s.settings.teamPreset,
    quickReveal: s.settings.quickReveal === true,
    lite: s.settings.graphics === 'lite',
  };
}

export function CapsuleHost(p: CapsuleHostProps) {
  const catalog = useMemo(() => createCatalog(p.content), [p.content]);
  const c = asContent(p.content);
  const r = p.record;
  const kit: UiKit = useMemo(
    () => ({ t: p.t, locale: 'en', portrait: p.art.portrait.bind(p.art), reduceMotion: p.save.settings.reduceMotion }),
    [p.t, p.art, p.save.settings.reduceMotion],
  );
  const oddsSheet = () => (
    <UiKitContext.Provider value={kit}>
      <div class="ui-root ab-capsule-odds">
        <OddsSheet hideHonest model={oddsModel(c.capsules, c.rarities, p.save, c.arenas.list[p.save.arenaIndex]?.randomLegendaries ?? true, c.cosmetics.collections)} />
      </div>
    </UiKitContext.Provider>
  );
  const done = () => p.onDone(p.shows.done() ?? r);
  // The narrator (queue item 39) hears the show's states and cues (the guided tap, a first Legendary); it stops with the show.
  const voice = useMemo(() => p.narration?.capsule(r, p.save) ?? null, [r]);
  useEffect(() => () => voice?.end(), [voice]);
  // 2.6: a full bar's up arrow appears once the onboarding's forced upgrade has taught upgrades.
  const taught = upgradesTaught(p.save);
  const pending = p.allowMore ? p.save.capsules.pending.length : 0;
  const common = {
    pixi: p.pixi,
    art: p.art,
    audio: p.audio,
    catalog,
    pityRules: c.capsules.pity,
    settings: showSettings(p.save),
    oddsSheet,
    ...(voice ? { onState: voice.state, onCue: voice.cue } : {}),
    upgradesTaught: taught,
    onDone: done,
    ...(p.doneLabel ? { doneLabel: p.doneLabel } : {}),
    ...(p.altLabel && p.onAlt
      ? {
          altLabel: p.altLabel,
          onAlt: () => {
            p.onAlt?.();
            done();
          },
        }
      : {}),
    ...(p.onOpenCard ? { onOpenCard: p.onOpenCard } : {}),
    ...(p.back ? { back: p.back } : {}),
    ...(p.atSummary ? { atSummary: true } : {}),
  };
  if (r.kind === 'wardrobe') {
    return (
      <div class="ab-capsule" data-testid="capsule-host">
        <WardrobeScreen key={r.reveal.crate.id} {...common} reveal={r.reveal} pity={r.pity} />
      </div>
    );
  }
  const key = r.reveals.map((x) => x.capsule.id).join('|');
  return (
    <div class="ab-capsule" data-testid="capsule-host">
      <CapsuleScreen
        key={key}
        {...common}
        reveals={r.reveals}
        progress={(card) => r.progress[card] ?? null}
        newCardProtection={r.newCardProtection}
        pendingCount={p.doneLabel ? 0 : pending}
        {...(pending > 0 && !p.doneLabel
          ? {
              onOpenNext: () => {
                p.shows.done();
                p.shows.openNext();
              },
            }
          : {})}
      />
    </div>
  );
}
