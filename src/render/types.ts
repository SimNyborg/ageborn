/**
 * Shared render types: view settings, view actions (the event mapper's output) and view events
 * (what the battle view tells the HUD).
 */
import type { AgeId, CardId, ClipName, Command, DmgType, EffectId, EmoteId, MatchOutcome, MusicCueId, MusicLayer, PowerSlot, Pt, Side, SoundId, TeamPreset, VisualId } from '@/contracts';
import type { BodySize, HitTier } from './combatFeel';
import type { GraphicsSetting } from './presets';

/** The player settings the battle view reads (a subset of `Settings`, DESIGN A9 Settings, A12). */
export interface ViewSettings {
  graphics: GraphicsSetting;
  reduceMotion: boolean;
  /** Shake slider, 0..1. */
  shake: number;
  hitstop: boolean;
  damageNumbers: 'off' | 'important' | 'all';
  teamPreset: TeamPreset;
  mutedEmotes: boolean;
  /** A17.4 "Auto camera": follow the fight when you are not scrolling; Off never resumes by itself. */
  autoCamera: boolean;
  /** A17.4 edge scroll (desktop, fine pointer only). */
  edgeScroll: boolean;
}

export const DEFAULT_VIEW_SETTINGS: ViewSettings = {
  graphics: 'auto',
  reduceMotion: false,
  shake: 1,
  hitstop: true,
  damageNumbers: 'important',
  teamPreset: 'default',
  mutedEmotes: false,
  autoCamera: true,
  edgeScroll: true,
};

/** One unit dot on the minimap (A17.5): size 0 = Infantry, Ranged, Anti-armor, Support; 1 = Heavy, Epic; 2 = Legendary. */
export interface MinimapUnit {
  x: number;
  side: Side;
  air: boolean;
  size: 0 | 1 | 2;
}

/** A power zone on the minimap: its telegraph, its effect, or your drag preview. */
export interface MinimapZone {
  x: number;
  width: number;
  side: Side;
  kind: 'telegraph' | 'effect' | 'preview';
}

/** An off-screen indicator (A17.5): base under attack, power incoming, enemy Legendary. */
export interface EdgeBadge {
  /** Stable id (the HUD keys its elements by it). */
  id: string;
  kind: 'base' | 'power' | 'legendary';
  edge: 'left' | 'right';
  /** World x the badge points at (a tap jumps the camera there). */
  x: number;
  /** The side the thing belongs to (colours the badge). */
  side: Side;
  /** The power or the Legendary's card. */
  card?: CardId;
  /** 0..1 left of a power's telegraph (the countdown ring); null outside it. */
  countdown: number | null;
  /** Game ms since it appeared (newest on top). */
  ageMs: number;
}

/** Everything the HUD's minimap strip and edge badges draw (A17.5), in world lu unless named. */
export interface MinimapSnapshot {
  worldLeft: number;
  worldRight: number;
  lane: number;
  mySide: Side;
  /** The camera window. */
  view: { left: number; right: number };
  following: boolean;
  autoCamera: boolean;
  units: MinimapUnit[];
  /** Each side's front (world x), null without units. */
  fronts: [number | null, number | null];
  bases: [MinimapBase, MinimapBase];
  /** Each side owns at least one turret (the turret-cover bracket shows). */
  cover: [boolean, boolean];
  coverLu: number;
  zones: MinimapZone[];
  badges: EdgeBadge[];
  /** The lane band in CSS px (the badges sit at its edges). */
  band: { y: number; h: number };
  /** The reach band of the power being aimed (world x), or null (A2.9.10: the minimap shows the same tint). */
  reach: { from: number; to: number; side: Side; invalid: boolean } | null;
}

/** Options of a power preview (mirrors `ui/hud/bridge.ts` `HudPowerPreview`, A2.9.10 targeting). */
export interface PowerPreviewOpts {
  slot?: PowerSlot;
  invalid?: 'hud' | 'reach' | undefined;
  edge?: boolean;
  bandLabel?: string;
  invalidLabel?: string;
}

export interface MinimapBase {
  hpBp: number;
  age: AgeId;
  /** Real ms since the last hit by a unit or turret (the red flash), or null. */
  hitAgoMs: number | null;
  /** Real ms since an evolve whose push did not run because the base was off-screen, or null. */
  evolveAgoMs: number | null;
}

/** Camera commands from the HUD (minimap, jump buttons, badges). */
export type CameraCommand = { t: 'base' } | { t: 'front' } | { t: 'center'; x: number } | { t: 'scrub'; x: number };

/** Where an action happens. The view resolves anchors to world points at execution time. */
export type Anchor =
  | { k: 'unit'; id: number; part?: 'feet' | 'hit' | 'head' }
  | { k: 'world'; x: number; y: number }
  | { k: 'base'; side: Side; part?: 'center' | 'front' | 'top' }
  | { k: 'mount'; side: Side; mount: number };

/** Throttle for repeated sounds or trauma: at most once per `gapMs` for the same key. */
export interface Gap {
  key: string;
  gapMs: number;
}

/** A primitive view action produced by the event mapper and executed by the battle view. */
export type ViewAction =
  | { a: 'unitSpawn'; id: number; side: Side; card: CardId; x: number; summoned: boolean; level: number }
  /**
   * `attackIndex` >= 1 is a second attacker (riders, sponsons, an MG): it never restarts the body clip (ANIM_SPEC R3).
   * A `hit` carries its tier and the world direction of the push (queue item 38 A2): views with `react()` react on
   * every hit; the others play the hit clip as before.
   */
  | {
      a: 'unitClip';
      id: number;
      clip: ClipName;
      impactAtMs?: number;
      attackIndex?: number;
      tier?: HitTier;
      dir?: 1 | -1;
      /** An attack's target as the sim has it (a unit id, -1 the base, 0 none): a ranged shooter aims at it (queue item 44). */
      targetId?: number;
      /**
       * A `hit`'s damage type and whether it was an effective counter hit (x1.5 or more): the damage mark of the step it
       * crosses matches the blow (queue item 40; views with `react` take it as its third and fourth argument).
       */
      kind?: DmgType;
      effective?: boolean;
    }
  /**
   * A death (A4): `dir` the world direction of the killing blow, `tier` its share tier (U's `dieWith` throws a heavy
   * blow back and crumples a lighter one), `heavy` a heavy body, `size` its body class (dust and the fall sound).
   */
  | { a: 'unitDie'; id: number; dir?: 1 | -1; tier?: Exclude<HitTier, 'kill'>; heavy?: boolean; size?: BodySize }
  /** A sim knockback (A2): the drawn x follows the sim's jump of `dx` lu over `ms` instead of in one tick, with a hop. */
  | { a: 'unitKnock'; id: number; dx: number; ms: number }
  /**
   * A shove that pushes nobody staggers its victim (signatures, A18.17.3; F1): a reel back on its feet along `dir`
   * (the world direction of the shove), its pending swing cut short; `spoiled` when the sim says the shove cancelled a
   * windup (the swing breaks off with a fizzle). A pose on the unit, not particles: it shows in Lite and Reduce motion.
   */
  | { a: 'unitStagger'; id: number; dir: 1 | -1; spoiled?: true }
  /** A directional screen kick (A3) along `dir`, if `at` is in view; the director keeps one per about 120 ms. */
  | { a: 'kick'; px: number; dir: Pt; at: Anchor }
  /**
   * A pounce or leap (A8): the sim carries the unit `dx` lu in a straight line over `ms`; the view draws the hop (its
   * take-off, arc and landing, U's `airborne`) and the landing dust and sound on touch-down.
   */
  | { a: 'unitLeap'; id: number; dx: number; ms: number; kind: 'pounce' | 'leap' }
  /**
   * The clash moment (A6) at world x. When it is in view: its shake (`trauma`) and camera punch, a short hit-stop on
   * the engaged units near it (not those in their wind-up) and, with `lean`, the wide-screen lean-in toward the
   * fight. Its crash, dust and kick come as their own actions (the `clash` feel rule).
   */
  | { a: 'clash'; x: number; freezeMs: number; lean: boolean; trauma: number; punchZoom: number; punchMs: number }
  /**
   * Slow motion of the whole match (A8, a Legendary's fall): game time and the match clock run at `scale` for `ms`
   * (real time), easing back over `easeMs`. Only where the host scales its clock by the view's `simTimeScale`
   * (offline matches and replays); never in a live match, never with Reduce motion.
   */
  | { a: 'simSlowMo'; scale: number; ms: number; easeMs?: number }
  | { a: 'unitFlash'; id: number; ms: number; color?: number }
  | { a: 'unitFreeze'; id: number; ms: number; jitterPx?: number }
  /** A fort's own moment (A16.14.8): `place`, `build`, `spawn` (a camp's door), `hit`, `attack`. */
  | { a: 'fortClip'; id: number; clip: string }
  /** A trap's state (A16.14.3): `armed`, `trigger`, `spent`. */
  | { a: 'trapClip'; id: number; clip: string }
  | { a: 'cheer'; side: Side }
  | {
      a: 'projectile';
      pid: number;
      from: number;
      side: Side | null;
      targetId: number;
      toX: number;
      travelMs: number;
      visualId: VisualId;
      arc: boolean;
      /** Which of the unit's attacks fired it (absent: 0); the view starts it at that attacker's muzzle (ANIM_SPEC R4). */
      attackIndex?: number;
    }
  /**
   * Particles at an anchor. `opts` use the art's effect option names (WP4 `effects/recipes.ts`: side,
   * dir, radius, zone, width, height, distance, speed, durationMs, ...). `follow` keeps the effect on
   * its unit while the unit lives and ends it when the unit dies (A12 checklist 10).
   */
  | {
      a: 'fx';
      effectId: EffectId;
      at: Anchor;
      count: number;
      priority: number;
      spreadLu?: number;
      opts?: Record<string, number>;
      follow?: boolean;
      /**
       * F1 (signatures): drawn over the HP bars and the formation glyphs (the bars layer) instead of under them: a
       * stagger's daze stars over the bar of a formation's front member. Views without bars may ignore it.
       */
      over?: true;
      /**
       * Queue item 38 A5: the effect plays where the blow lands on the unit `at` names: the attacker `from`'s weapon
       * tip clamped into the victim's drawn body, or the victim's surface facing the blow (`dir`, its world direction).
       * Views that do not stage contact use `at` (the hit centre). DROP2-TELLS: with `tip`, the effect sits on `from`'s own
       * weapon tip (its impact-frame reach at its own tip height, not clamped to the victim's body) and follows `from`:
       * a tool's heat on the tool (the Focus bit), whatever the victim's height.
       */
      contact?: { from?: number; dir?: 1 | -1; tip?: true };
    }
  /** One effect on every live unit of `side`, following each unit (Royal Decree, Nanite Surge). */
  /** An effect on every visible unit of a side; `roles` limits it to units of those roles (a research shimmer). */
  | { a: 'fxUnits'; effectId: EffectId; side: Side; priority: number; opts?: Record<string, number>; roles?: readonly string[]; /** Only the side's `max` frontmost units (a capped buff, A2.9.6). */ max?: number }
  | { a: 'fxFly'; effectId: EffectId; from: Anchor; to: 'gold' | 'xp'; count: number; priority: number }
  | {
      a: 'sound';
      id: SoundId;
      delayMs?: number;
      gap?: Gap;
      climb?: string;
      priority?: number;
      /** 10000 = as recorded (a caller-pitched sound). */
      pitchBp?: number;
      volumeDb?: number;
      /** World x of the source (queue item 38 step 7): the view pans it by its screen x and fades it off view (A13). */
      x?: number;
      /** With `x`: pan only, never faded off view (a power's hits, A13 "power impacts are never faded"). */
      noFade?: boolean;
    }
  | { a: 'trauma'; amount: number; dir?: Pt; gap?: Gap }
  | { a: 'screenFlash'; ms: number; color: number; alpha: number }
  | { a: 'baseFlash'; side: Side; ms: number }
  | { a: 'freeze'; ms: number; exempt: boolean }
  /** View-only slow motion; `easeMs` ramps back to full speed over the end of the window. */
  | { a: 'slowMo'; scale: number; ms: number; easeMs?: number }
  /** A short zoom kick (the base's break, A12), springing back over `ms`. */
  | { a: 'cameraPunch'; zoom: number; ms: number }
  /** A camera moment: push in on an anchor, hold, ease out (`outMs` 0 = hold until the end). */
  | { a: 'camera'; at: Anchor; zoom: number; inMs: number; holdMs: number; outMs: number }
  | { a: 'duck'; db: number; ms: number }
  | { a: 'musicCue'; cue: MusicCueId; fadeMs: number }
  | { a: 'musicTranspose'; semitones: number }
  | { a: 'musicLayer'; layer: MusicLayer; v: number }
  | { a: 'intensity'; amount: number }
  | { a: 'number'; kind: 'damage' | 'power' | 'base' | 'kill' | 'heal' | 'gold' | 'income'; value: number; at: Anchor; important: boolean; key?: string; /** Merge window for `key` (default the tuning's). */ mergeMs?: number; /** Items 51/52: a smaller, muted label (a hit clinked off a Hardened hide or caught by the troop's own shield). */ small?: boolean }
  | { a: 'turret'; side: Side; mount: number; op: 'buildStart' | 'built' | 'sell' | 'replace' | 'fire'; card: CardId; targetId?: number }
  | { a: 'base'; side: Side; op: 'hit' | 'collapse' }
  | { a: 'baseTreasury'; side: Side; level: number }
  | { a: 'baseGlow'; side: Side; on: boolean }
  | { a: 'baseMorph'; side: Side; age: AgeId; ms: number }
  /** The evolve build-up on the base during the Ascension (`ms` until `ageUp`). */
  | { a: 'baseAscend'; side: Side; ms: number }
  /** A new turret slot is built on the base. */
  | { a: 'baseMount'; side: Side; mount: number }
  | { a: 'backdropWipe'; side: Side; age: AgeId; ms: number }
  | { a: 'telegraph'; side: Side; castId: number; power: CardId; x: number; zone: number; ms: number; targetId?: number }
  /** Suppress (A2.9.7): a mount of `side` is silenced for `ms` (its jam mark shows). */
  | { a: 'jam'; side: Side; mount: number; ms: number }
  | { a: 'phase'; phase: 'regulation' | 'overdrive' | 'siege' }
  | { a: 'view'; ev: ViewEvent };

/** Events the battle view raises for the HUD and the session. */
export type ViewEvent =
  | { t: 'emote'; side: Side; emote: EmoteId }
  /** `slot` is set for a rejected `power` command, so the HUD flashes the right button (A2.9.7). */
  | { t: 'denied'; command: Command['t']; reason: string; slot?: PowerSlot }
  | { t: 'evolved'; side: Side; age: AgeId }
  | { t: 'ascending'; side: Side; age: AgeId }
  | { t: 'lastStandArmed'; side: Side }
  | { t: 'coins'; count: number }
  | { t: 'baseHit'; side: Side }
  | { t: 'trained'; card: CardId }
  | { t: 'matchEnded'; outcome: MatchOutcome }
  | { t: 'mountTap'; mount: number; kind: 'mount' | 'buy'; screen: Pt; shift: boolean }
  /** A tap on one of your troops (queue item 28 prototype: it leads it); only in matches that allow leading. */
  | { t: 'unitTap'; id: number; screen: Pt };

export type ViewEventListener = (ev: ViewEvent) => void;
