/**
 * Save document and store (DESIGN B15 `save.ts`, B8, A6).
 *
 * The `SaveDoc` is plain JSON, versioned by `v` and migrated by pure functions (DESIGN B8 Load order).
 * Capsule and crate contents are rolled at grant time and written before any animation (DESIGN B8,
 * A6.4, A10): the reveal is honest. Implemented by WP8 in `src/save`.
 */
import type { Bus } from './audio';
import type { Locale } from './i18n';
import type { AgeId, CapsuleTier, CardId, CosmeticKey, Foil, Rarity, Result, SkinId, SkinRarity, TeamPreset } from './ids';
import type { Loadout, ReplayDoc } from './sim';
import type { Command } from './commands';
import type { MatchOutcome } from './events';

/** The slots of the avatar creator's look (owner request 2026-10-07, "Make your General"). */
export type AvatarSlot = 'face' | 'eyes' | 'brows' | 'nose' | 'mouth' | 'hair' | 'facialHair' | 'headwear' | 'top' | 'accessory' | 'background';

/** The tintable colours of a look; each value is an index into the content's tint table. */
export type AvatarTint = 'skin' | 'hair' | 'eyes' | 'cloth';

/**
 * Generated profile avatar (DESIGN A6.1). From save v12 the creator's look lives in `look` (slot →
 * part id) and `tints`; `seed` and `parts` stay for compatibility (a save without `look` is drawn from
 * them by the frozen v12 mapping). `portraitCard` shows an owned troop instead.
 */
export interface AvatarSpec {
  seed: number;
  parts: Record<string, number>;
  portraitCard?: CardId;
  look?: Partial<Record<AvatarSlot, string>>;
  tints?: Partial<Record<AvatarTint, number>>;
}

/** Player settings (DESIGN A9 Settings, A12 feel options, B6 graphics presets). */
export interface Settings {
  volume: Record<Bus, number>;
  graphics: 'auto' | 'high' | 'lite';
  reduceMotion: boolean;
  shake: number;
  hitstop: boolean;
  damageNumbers: 'off' | 'important' | 'all';
  teamPreset: TeamPreset;
  locale: Locale;
  defaultSpeed: 1 | 1.5 | 2;
  /** Vibration on capsule climbs and Legendaries (A13); default false (A15.6). */
  vibrate: boolean;
  mutedEmotes: boolean;
  /** Break reminder after each 60 min of active play (A15.6); default true when missing. */
  breakReminder?: boolean;
  /** Every capsule opens at the burst (A10 step 4) (A15.6); default false when missing. */
  quickReveal?: boolean;
  /** A17.4 "Auto camera": the battle camera follows the fight when you are not scrolling; default true when missing. */
  autoCamera?: boolean;
  /** A17.4 edge scroll on desktop (fine pointer only); default true when missing. */
  edgeScroll?: boolean;
  /**
   * The narrator voice (queue item 39): reads the tutorial's lines and a few first-time moments aloud; the
   * text stays on screen either way. Default true when missing; its loudness is `volume.voice` (save v16).
   */
  narrator?: boolean;
}

/** Profile statistics (DESIGN A6.1). */
export interface ProfileStats {
  matches: number;
  wins: number;
  losses: number;
  draws: number;
  /** Ladder, Daily Challenge and Conquest wins only (A15.9); Skirmish is practice. */
  winsByTier: number[];
  lossesByTier: number[];
  trainedByCard: Record<CardId, number>;
  fastestWinMs: number | null;
  /** Matches that reached the game's last age (A17.13: Cosmic, the end of Full War; the Future Age before A17). */
  futureReached: number;
  /**
   * Lifetime counting wins (A15.5, `isCountingWin`): the service rank's count (queue item 9, save v17). Only a counting
   * win adds 1; nothing subtracts, so the rank derived from it is never lost.
   */
  countingWins: number;
}

/** Quests (DESIGN A6.7). Daily reset at 04:00 local (B8). */
export interface QuestSlot {
  id: string;
  progress: number;
  claimed: boolean;
}

export interface QuestState {
  /** A queue of up to 21 quests; only the first 3 are active and progress (A6.7, A15.4). */
  daily: QuestSlot[];
  rerollUsed: boolean;
  dayKey: string;
  /**
   * War Chest progress (A15.5): `progress` counts counting wins (0-19) and is never reset by
   * `tickTimers`; `weekKey` is unused and kept for contract stability.
   */
  weekly: QuestSlot;
  weekKey: string;
}

/** One card stack inside a capsule (DESIGN A6.4, A10). */
export interface CapsuleStack {
  card: CardId;
  rarity: Rarity;
  copies: number;
  isNew: boolean;
  foil: Foil;
  dust: number;
}

export interface CapsuleContents {
  stacks: CapsuleStack[];
  amber: number;
  dust: number;
  skin: SkinId | null;
  /** A bonus cosmetic collection item (A18.9.4), rolled at grant; absent or null when none. */
  cosmetic?: CosmeticKey | null;
}

/** An unopened Time Capsule, rolled at grant time (DESIGN A6.4, B8). */
export interface PendingCapsule {
  id: string;
  kind: 'win' | 'daily' | 'road' | 'meter' | 'age' | 'codex' | 'conquest' | 'ageUnlock' | 'warPath' | 'script';
  tier: CapsuleTier;
  /** The tier shown before the climb animation (DESIGN A10). */
  startTier: CapsuleTier;
  /** Onboarding script step, if scripted (DESIGN A6.5). */
  scriptIndex: number | null;
  age: AgeId | null;
  contents: CapsuleContents;
  createdAt: number;
}

/** An unopened Wardrobe Crate, rolled at grant time (DESIGN A10.1, A5.8). */
export interface PendingCrate {
  id: string;
  /** `welcome`: the one crate for winning the training match (owner feedback 2026-09-28). */
  source: 'codex' | 'weekly' | 'road' | 'aeon' | 'welcome';
  skin: SkinId;
  rarity: SkinRarity;
  duplicateDust: number;
  createdAt: number;
  /** The crate's cosmetic collection item (A18.9.4), rolled at grant; absent in older crates. */
  cosmetic?: CosmeticKey | null;
}

/** Everything the capsule show needs; pity counters shown before and after (DESIGN A6.5, A10). */
export interface CapsuleReveal {
  capsule: PendingCapsule;
  /**
   * Tiers climbed in total: the climbs of the 4 main strikes plus the summit strikes above
   * `capsules.summitAbove` (Platinum 1, Aeon 2) (DESIGN A10).
   */
  climbs: number;
  /**
   * The 4 main strikes only, back-loaded (a climb is never followed by a non-climb). Summit strikes =
   * `climbs` − the number of `true` entries.
   */
  strikeClimbs: boolean[];
  pityBefore: SaveDoc['pity'];
  pityAfter: SaveDoc['pity'];
  firstLegendaryReveal: CardId[];
  /**
   * True when this is the first Gold, Platinum or Aeon Capsule the save opens (flag
   * `capsule.first.<tier>`); drives the skippable first-of-tier step (A10 step 4b).
   */
  firstOfTier: boolean;
}

/** CS-style reel: the winner always sits at tile index 45 (DESIGN A10.1). */
export interface WardrobeReveal {
  crate: PendingCrate;
  reelTiles: SkinId[];
  winnerIndex: 45;
  stopOffsetBp: number;
}

/**
 * The equipped cosmetic collection items (DESIGN A18.9.4), as keys `<collection>.<id>`. Only owned
 * (or starter) items can be equipped. The national flag is only ever the player's own pick, never
 * inferred from location; null means no national flag.
 */
export interface CosmeticLoadout {
  /** The battle emote wheel: starter emote ids and `emote.<id>` keys, at most 8. */
  emotes: string[];
  /** The quote wheel: `quote.<id>` keys, at most 4. */
  quotes: string[];
  baseFlag: CosmeticKey | null;
  nationalFlag: CosmeticKey | null;
  /** A base skin per age (`baseSkin.<id>`). */
  baseSkins: Partial<Record<AgeId, CosmeticKey>>;
  /** One per base decoration anchor (3 anchors); null leaves it empty. */
  decorations: (CosmeticKey | null)[];
  /**
   * The battle backdrop skin (`backdrop.<id>`, save v8), shown as the "Sky" from save v14: one for
   * every age, re-grading whichever scene shows; null keeps each scene's own daylight.
   */
  backdrop: CosmeticKey | null;
  /**
   * The scene per age (`scene.<id>`, save v14; PLAN 2b): an age without an entry shows its classic
   * scene, which everyone owns. Only an owned, released scene of that age can be equipped.
   */
  scenes: Partial<Record<AgeId, CosmeticKey>>;
}

/** A single-player difficulty (A18.6): Easy, Normal, Hard, Expert, Legendary. */
export type WarPathDifficulty = 'easy' | 'normal' | 'hard' | 'expert' | 'legendary';

/** War Path progress (DESIGN A18.7.10, ui-plan 6.4; save v5). */
export interface WarPathProgress {
  /** The path being played; the Veteran and Legend Paths are v1.1 (A18.7.8). */
  path: 'normal' | 'veteran' | 'legend';
  /** Best stars per level id (`wp.<age>.l01`), 1-3; a level without an entry is not beaten. */
  stars: Record<string, number>;
  /** Highest difficulty beaten per level: 1 Easy ... 5 Legendary (A18.7.4). */
  crowns: Record<string, number>;
  /** War Relics (v1.1). */
  relics: string[];
  /** The difficulty War Path levels are played on (default Normal, remembered). */
  difficulty: WarPathDifficulty;
  /** Losses in a row on War Path levels ("Try Easy" after 3, A18.7.4). */
  lossStreak: number;
  /** A save from before the War Path: every Home feature stays open (A15.1, nothing is taken back). */
  legacy: boolean;
  /**
   * Conquest stars carried onto the War Path (A18.7.10, owner decision D5; item 55 design-8): per level id of a
   * Conquest General's node, the number of Conquest stars (1-3) earned against that General. They count on the
   * Conqueror levels (the milestone chests and the Conqueror title) but are not a clear: the level's first-clear
   * rewards still wait. Absent until the fold's save step writes it; the rules derive it from `conquest` meanwhile.
   */
  carried?: Record<string, number>;
}

/** The whole persisted profile (DESIGN B8, A6). No real-money fields, ever (CLAUDE.md, A6.2). */
/** A Daily difficulty (A9.1): Recruit (tier II), Veteran (V) or Warlord (VIII). */
export type BoardDifficulty = 'recruit' | 'veteran' | 'warlord';

/**
 * What became of a leaderboard run (queue item 41, design 6.4). `started`: dealt, not ended yet; `sent`: its end is
 * on the way (the outbox); `listed`, `unchecked`: on the board (`unchecked` before a sliced check); `checking`: the
 * server is still checking it; `held`: it could not be checked; `practice`: it did not count.
 */
export type BoardRunStatus = 'started' | 'sent' | 'checking' | 'listed' | 'unchecked' | 'held' | 'practice';

/** One leaderboard run on this device (this season and the last). */
export interface BoardRunRecord {
  date: string;
  difficulty: BoardDifficulty;
  attempt: string;
  status: BoardRunStatus;
  points?: number;
  place?: number;
}

/** A finished run whose end has not reached the server yet; retried while its deadline lasts (design 5.10). */
export interface BoardOutboxEntry {
  attempt: string;
  token: string;
  date: string;
  difficulty: BoardDifficulty;
  /** The server's last moment for this end (epoch ms). */
  deadline: number;
  /** The player's own commands, each with the tick it was applied at. */
  commands: [number, Command][];
  claim: { hash: number; outcome: MatchOutcome };
}

/**
 * The player's place on the Daily leaderboard (queue item 41, design 5.7 and 6.4; save v18). Absent until the player
 * joins: nothing about a player who never joined is ever sent. `secret` is the board code (25 characters): the
 * server keeps only its hash, and anyone holding it holds the place, so it is never shown unless asked for.
 */
export interface BoardSave {
  secret: string;
  publicId: string;
  /** The call sign: two word ids and the number the server gave. */
  sign: { a: string; b: string; n: number };
  joinedAt: number;
  runs: BoardRunRecord[];
  /** At most 3. */
  outbox: BoardOutboxEntry[];
  /** Past seasons' places, the last 12. */
  seasons: { key: string; place: number | null; points: number }[];
}

/**
 * A Founder's state (queue item 35, design item35 7.2; save version prepared as v19, registered by the orchestrator).
 * Absent on a save that is not a Founder. Never removed once present: a reset restores it from the device keepsake.
 */
export interface FounderSave {
  /** The save's `createdAt` when it became a Founder (or the keepsake's, after a reset). */
  since: number;
  /** When it became a Founder (epoch ms). */
  grantedAt: number;
  /** Counting wins since then. */
  wins: number;
  /** Hands of the Founders' Wall filled, 0-3. */
  hands: number;
  /** The hand-3 choice: null before that hand, `'pending'` until picked, a skin id, or `'dust'` when none was left. */
  skin: SkinId | 'pending' | 'dust' | null;
  /** Amber the wall has paid (never paid twice, a reset included). */
  amberPaid: number;
}

export interface SaveDoc {
  v: number;
  createdAt: number;
  profile: { name: string; avatar: AvatarSpec; banner: string; frame: string; title: string };
  /** All currencies are earned (DESIGN A6.2). */
  currencies: { amber: number; dust: number };
  trophies: { current: number; best: number; roadClaimed: number[] };
  arenaIndex: number;
  collection: Record<CardId, { level: number; copies: number; isNew: boolean; foil: Foil }>;
  powersOwned: CardId[];
  /** Fort cards owned (A16.14.6, save v11): no copies, levels or Dust; never from capsules. */
  fortsOwned: CardId[];
  skins: { owned: SkinId[]; equipped: Record<string, SkinId> };
  /**
   * Banner and title ids, plus cosmetic collection keys (`<collection>.<id>`, A18.9.4) in `owned`;
   * `equipped` is the chosen look and battle wheel (save v3). `fresh` (save v15) lists the collection
   * keys that joined `owned` from a capsule, a crate or an earned reward and have not been shown in
   * Customize yet: their cards wear a NEW pip until seen. Absent means none (a new save).
   */
  cosmetics: { owned: string[]; equipped: CosmeticLoadout; fresh?: string[] };
  /**
   * War Plans: one loadout per age (DESIGN A3). Item 15's merge folds the Cosmic loadout into the Future and removes it,
   * so `cosmic` is optional in the type (the schema still requires it until the merge's save step is live).
   * `legacyCosmic` is the merge's one-time note (design 5.9): a Cosmic loadout the player built that did not fit the
   * merged Future; the Army's "Your Cosmic deck" card clears it. Absent in every save before the merge's step.
   */
  warPlans: { name: string; loadouts: Record<Exclude<AgeId, 'cosmic'>, Loadout> & { cosmic?: Loadout }; legacyCosmic?: Loadout }[];
  activePlan: number;
  capsules: {
    pending: PendingCapsule[];
    /**
     * Ready Sundial capsules, up to 34 (A6.3; capsule charges, up to 28, before save v10). Any finished
     * match but the tutorial or a Retreat claims one as a Sundial Capsule (`PendingCapsule.kind 'win'`).
     */
    charges: number;
    /** Start of the Sundial's current 5 h period (epoch ms). */
    chargesUpdatedAt: number;
    freeCapsulesLeft: number;
    clayMeter: number;
    /**
     * The Supply Capsule allowance left from before 2026-09-30, up to 7 (A15.4); it never grows again.
     * `PendingCapsule.kind 'daily'` shows as "Supply Capsule".
     */
    dailyBank: number;
    dailyNextAt: number | null;
    /** Sorted tier indices left in the current Sundial Capsule bag (DESIGN A6.4); empty = the next draw refills it. */
    bag: number[];
    /**
     * The size of the Win Capsule bag that `bag` belongs to: 100 for a bag filled before the 2026-09-29
     * ladder, 200 after; 0 when `bag` is empty (DESIGN A6.4).
     */
    bagSize: number;
    wardrobe: PendingCrate[];
  };
  /** Pity counters, visible on every capsule screen (DESIGN A6.5). */
  pity: {
    sinceEpic: number;
    sinceLegendary: number;
    sinceNewCard: number;
    opened: number;
    wardrobeSinceEpic: number;
    wardrobeSinceLegendary: number;
  };
  /**
   * Meta RNG streams (sfc32 state): capsule rolls (DESIGN B8) and, from save v3, the cosmetic
   * collection drops, kept apart so cosmetics never change a capsule's cards.
   */
  rng: { capsule: [number, number, number, number]; cosmetic?: [number, number, number, number] };
  scriptStep: number;
  quests: QuestState;
  codexPoints: number;
  codexLevel: number;
  mmr: number;
  lossStreak: number;
  matchesPlayed: number;
  /** Daily Challenge reward bank (A15.7): +1 at each 04:00, up to 7; a new save starts with 1. */
  daily: { dayKey: string; bank: number };
  conquest: { stars: Record<string, [boolean, boolean, boolean]>; milestonesClaimed: number[] };
  /** War Path progress (A18.7; save v5). */
  warPath: WarPathProgress;
  stats: ProfileStats;
  settings: Settings;
  tutorial: { step: number; hintsShown: Record<string, number> };
  lastExportAt: number | null;
  /**
   * Free flags; meta sets `feat.<id>` for found feats and `featHint.<id>` for shown hints (A15.10).
   * Capsule ladder keys (A6.4, B8): `capsule.first.<tier>` (the save has opened a capsule of that
   * Legendary tier), `capsule.legacySkillAeon` (set by the ladder migration until the legacy skill
   * Aeons are granted) and `notice.capsuleLadder` (the one-time Capsules tab card; cleared when closed).
   * `notice.sundial` (save v10, A6.3): the one-time "The Sundial" Capsules tab card; cleared when closed.
   * `fort.slot` (save v11, A16.14.6): the Fort slot is unlocked (War Path Bronze L4 first clear or 400 trophies).
   * `board.age13` / `board.under13` (queue item 41): the age answer at Join allows listing, or does not (the answer
   * itself never leaves the device and is not kept).
   */
  flags: Record<string, boolean>;
  /** The Daily leaderboard (queue item 41; save v18): absent until the player joins. */
  board?: BoardSave;
  /**
   * The Conquest fold's one-time Home notice (A18.7.10; release review F5). Optional, so the save stays v18: absent
   * until a timer tick after the fold has something to say. Kept once closed, so the explanation never comes back.
   */
  foldNotice?: ConquestFoldNotice;
  /** The founder reward (queue item 35): absent unless the save is a Founder. */
  founder?: FounderSave;
}

/** What Home tells a returning player about the Conquest fold (`foldNotice`, written by meta's timer step). */
export interface ConquestFoldNotice {
  /** Home shows the notice until it is closed. */
  due: boolean;
  /** The save held Conquest stars: the notice says where Conquest and its stars went. */
  explain: boolean;
  /** Conqueror chests a timer tick paid (not a result): the milestone's star count and the capsule it put in the tray. */
  chests: { stars: number; capsuleId: string }[];
  /** Titles those chests gave. */
  titles: string[];
}

/**
 * Persistence behind an interface so IndexedDB or cloud stores can replace localStorage later (DESIGN B8).
 * Writes are debounced 2 s unless `immediate` (after a capsule roll or upgrade). Replays keep a ring of 20.
 */
export interface SaveStore {
  load(): Promise<SaveDoc | null>;
  save(doc: SaveDoc, o?: { immediate?: boolean }): Promise<void>;
  /** JSON → fflate deflate → base64url (DESIGN B8 Export/import). */
  exportCode(doc: SaveDoc): string;
  /** Validates and migrates (DESIGN B8). */
  importCode(code: string): Result<SaveDoc>;
  loadReplays(): ReplayDoc[];
  pushReplay(r: ReplayDoc): void;
}

/** One pure migration step `m[v]: doc_v → doc_{v+1}` (DESIGN B8 Load order). */
export type Migration = (doc: unknown) => unknown;
