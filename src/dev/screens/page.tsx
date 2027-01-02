/**
 * Meta UI screen gallery (WP9, `?dev=1#screens`): every WP9 screen in the fixture states new player,
 * mid-game and maxed (DESIGN C2/WP9 DoD), at common landscape sizes, with preview services that
 * make the buttons do something locally. Real content, real strings, real portraits from the
 * visuals provider.
 *
 * Deep links for screenshots: `?dev=1#screens/<variant>/<state>/<viewport>`, for example
 * `#screens/home/mid/844x390` or `#screens/result-win/new/1280x720`.
 *
 * Dev pages are internal tools and are exempt from the i18n rule.
 */
import { content as liveContent, founderPreview, ranksPreview } from '@/content';
import { SHOGUN } from '@/content/ages';
import { plannedStep } from '@/save/migrations/planned';
import { i18n } from '@/i18n';
import { createRouter, type Route, type Router, type TabId } from '@/ui/router';
import {
  fixtureOpponent,
  fixturePause,
  fixtureRequest,
  fixtureResult,
  fixtureStory,
  type OpponentFixture,
  type ResultFixture,
} from '@/ui/screens/fixtures/matches';
import { FIXTURE_NOW, FIXTURE_STATES, fixtureSave, type FixtureState } from '@/ui/screens/fixtures/saves';
import { createPreviewServices } from '@/ui/screens/fixtures/services';
import { fixtureBoard, BOARD_FIXTURES, type BoardFixture } from '@/ui/screens/fixtures/board';
import { ScreenHost } from '@/ui/screens/ScreenHost';
import { primeWarPathSeen } from '@/ui/screens/warPath/WarPathScreen';
import { onlineMock, type OnlineMock } from '@/ui/screens/home/online';
import { rankedPreview } from '@/ui/screens/home/ranked';
import { momentPreview, VICTORY_MOVES, type VictoryMoveDef } from '@/ui/screens/result/victory/moves';
import { shellTabs, TAB_ROOTS } from '@/ui/screens/warPath/shell';
import type { CardId, OpponentSpec, SaveDoc, ShowcaseHandle, ShowcaseMount } from '@/contracts';
import { setFortSlotPreview } from '@/ui/screens/model/plan';
import { CosmeticArtContext, CosmeticPicturesContext } from '@/ui/components/cosmeticArt';
import { providerDropPortrait } from '@/ui/components/kit';
import { ShowcaseContext } from '@/ui/components/showcase';
import { showcaseMount } from '@/render/showcase';
import { loadLazyPacks } from '@/app/lazyPacks';
import { previewFromUrl } from '@/app/sigSwitch';
import { createArtProvider } from '@/visuals';
import { cosmeticImageUrl, onCosmeticPicturesChanged } from '@/visuals/cosmetics/art';
import { signal } from '@preact/signals';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { installCollectCapture } from '../collectStep';
import { levelMarksUi } from '@/ui/screens/cardDetail/levelMarks';
import { levelMarksEnabled } from '@/visuals/levelMarks/switch';

export const title = 'Meta UI screens (WP9)';

/**
 * Queue item 9: `&ranks=1` previews every screen with the service ranks switched on and their frames released
 * (`ranksPreview`), the way they ship once their art passes. The live game never builds this content.
 */
const RANKS_PREVIEW = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('ranks') === '1';
/**
 * Queue item 15: `&merge=1` (dev and owner preview builds only, `src/app/devSwitches.ts`) previews every screen on the Future and Cosmic merge
 * (`contentFor({ signatures: 0, merge15: true })`). The live game never builds this content.
 */
const MERGE15_PREVIEW = (import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__) && typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('merge') === '1';
/**
 * Item 15 phase 3: `&shogun=1` (dev and owner preview builds only) previews every screen with the Samurai Age, on
 * the merge and signature drop 2 (`contentFor({ signatures: 2, merge15: true, shogun: true })`). The live game never builds it.
 */
const SHOGUN_PREVIEW = (import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__) && typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('shogun') === '1';
/** `?dev=1&sig=<drop>` (with or without `merge=1`): the preview the app would boot (`sigSwitch.ts`). */
const SIG_PREVIEW = typeof window !== 'undefined' ? previewFromUrl(window.location.search) : { drop: 0, merge15: false };
// loaded only for the preview: `drops` pulls the drops' counter matrices and builds the merged rows
let base: typeof liveContent = liveContent;
/**
 * Queue item 35: `&founder=1` previews every screen with the founder switch on (`founderPreview`: the open window and
 * a preview close date); the `founder-*` variants make the fixture save a Founder. The live game never builds this.
 */
const FOUNDER_PREVIEW = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('founder') === '1';
const previewOf = (b: typeof liveContent): typeof liveContent => {
  const withRanks = RANKS_PREVIEW ? ranksPreview(b) : b;
  return FOUNDER_PREVIEW ? founderPreview(withRanks) : withRanks;
};
let content = previewOf(base);
/**
 * Resolves once the merged content (with `merge=1`, or the Samurai build with `shogun=1`) and the packs the content needs are in: the founder screens and
 * drop 3's beats load for the content shown, as the app loads them (R4 follow-up D14). The page renders after it. No
 * top-level await here: a module with one anywhere in the build turns off Rolldown's chunk merging for every chunk.
 */
const ready: Promise<void> = (async () => {
  if (SHOGUN_PREVIEW) {
    base = (await import('@/content/drops')).contentFor({ signatures: 2, merge15: true, shogun: true });
    content = previewOf(base);
  } else if (MERGE15_PREVIEW || SIG_PREVIEW.drop > 0) {
    // `?dev=1&sig=<drop>` (review d3-c3b-r1 finding 9): the screens show the drop's content, as the app does (`boot.ts`)
    base = (await import('@/content/drops')).contentFor({ signatures: SIG_PREVIEW.drop, merge15: SIG_PREVIEW.merge15 });
    content = previewOf(base);
  }
  await loadLazyPacks(content);
})();

/**
 * The fixture save as a player's would read after the Samurai Age's switch-on: the planned save step
 * (`save/shogun/step.ts`) grants the starter kit, writes the starter loadouts and catches up the Road items. The
 * fixture's own Samurai loadouts (built before it owned the kit) are dropped first, so the step writes them.
 */
function withShogunKit(s: SaveDoc): SaveDoc {
  const plans = s.warPlans.map((p) => {
    const loadouts = { ...p.loadouts } as Partial<Record<string, unknown>>;
    delete loadouts[SHOGUN];
    return { ...p, loadouts };
  });
  const stepped = plannedStep('shogun').up!(structuredClone({ ...s, warPlans: plans })) as SaveDoc;
  return { ...stepped, v: s.v };
}

// Queue item 48: `?step=1` steps the collect moments (the Result's Amber and Dust) frame by frame for captures
installCollectCapture();

interface Variant {
  id: string;
  label: string;
  route: () => Route[];
  opponent?: OpponentFixture;
  /** Changes the fixture save (War Path first launch, ceremonies). */
  save?: (s: SaveDoc) => SaveDoc;
  /** Runs before the screens mount (primes the War Path ceremony). */
  prime?: (s: SaveDoc) => void;
  /** Opens the routes inside this tab of the shell (the tab bar shows). */
  tab?: TabId;
  /** Shows the Fort slot before battles play it (A16.14.7 preview, `setFortSlotPreview`). */
  forts?: boolean;
  /** The leaderboard switched on with this fixture board (queue item 41). */
  board?: BoardFixture;
}

/**
 * A save with the Fort slot open (A16.14.6): the 8 walls and the Stone set owned, every age's wall in
 * the slot, plus the Bronze camp and trap from War Path; `fort: null` in Stone for the empty slot.
 */
function withForts(s: SaveDoc, o: { empty?: boolean; locked?: boolean; camp?: boolean } = {}): SaveDoc {
  const forts = content.order.forts ?? [];
  const wall = (age: string) => forts.find((id) => content.forts?.[id]?.age === age && content.forts?.[id]?.fortKind === 'wall') ?? null;
  const owned = forts.filter((id) => {
    const f = content.forts?.[id];
    return !!f && (f.fortKind === 'wall' || f.age === 'stone' || (f.age === 'bronze' && f.fortKind !== 'tower'));
  });
  const plans = s.warPlans.map((plan) => ({
    ...plan,
    loadouts: Object.fromEntries(
      Object.entries(plan.loadouts).map(([age, l]) => [age, { ...l, fort: o.locked || (o.empty && age === 'stone') ? null : o.camp && age === 'stone' ? 'war_camp' : wall(age) }]),
    ) as typeof plan.loadouts,
  }));
  return { ...s, fortsOwned: o.locked ? [] : owned, flags: { ...s.flags, 'fort.slot': !o.locked }, warPlans: plans };
}

/** A save on its very first launch (War Path level 1 next, nothing earned yet; ui-plan 2.6). */
function firstLaunch(s: SaveDoc): SaveDoc {
  return {
    ...s,
    currencies: { amber: 0, dust: 0 },
    matchesPlayed: 0,
    stats: { ...s.stats, wins: 0, losses: 0, matches: 0 },
    trophies: { ...s.trophies, current: 0, best: 0 },
    tutorial: { step: 0, hintsShown: {} },
    warPath: { ...s.warPath, stars: {}, crowns: {}, legacy: false },
    flags: {},
  };
}

/** Two stars on every main-path level up to this one (map order). */
function starsThrough(level: string): Record<string, number> {
  const order = content.warPath.order;
  return Object.fromEntries(order.slice(0, order.indexOf(level) + 1).map((id) => [id, 2]));
}

/** The level just beaten is shown as not yet celebrated, so Home plays MR-41 (and MR-42 for a boss). */
function ceremony(level: string, before: number) {
  return (s: SaveDoc) => {
    const stars = { ...s.warPath.stars };
    if (before > 0) stars[level] = before;
    else delete stars[level];
    primeWarPathSeen(stars);
  };
}

/** A save at a trophy count (and its arena), with the Home flags patched (the mode switcher). */
function homeAt(trophies: number, flags: Record<string, boolean> = {}) {
  return (s: SaveDoc): SaveDoc => {
    const idx = Math.max(0, content.arenas.list.filter((a) => a.trophies <= trophies).length - 1);
    return { ...s, trophies: { ...s.trophies, current: trophies, best: Math.max(trophies, s.trophies.best) }, arenaIndex: idx, flags: { ...s.flags, ...flags } };
  };
}

/**
 * The online mock (spec "online-first Battle hub" 1.8): the plate, search, room and VS of online play,
 * shown only here until M2/M4 work. The player Ana is a made-up person for the screenshots.
 */
const ANA = { name: 'Ana', avatar: { seed: 4242, parts: {} }, trophies: 1180, arena: 4, banner: 'harbor', bars: 3 as const };
function online(id: string, label: string, o: Partial<OnlineMock>): Variant {
  return {
    id,
    label: `Home online (mock): ${label}`,
    route: () => [{ id: 'home' }],
    prime: () => {
      onlineMock.value = { mode: 'online', state: 'idle', foe: ANA, code: 'K7MPQ4', foundAfterMs: 6000, ...o };
    },
  };
}

/**
 * The ranked Ladder's simulated matchmaking (owner decision 2026-10-07), held in one phase for
 * screenshots: the radar search (the time frozen) or the found player (the beat never moves on to VS).
 */
function ranked(id: string, label: string, preview: { phase: 'searching' | 'found'; elapsedMs?: number; opponent?: OpponentSpec }): Variant {
  return {
    id,
    label: `Home ranked: ${label}`,
    route: () => [{ id: 'home' }],
    prime: () => {
      rankedPreview.value = preview;
    },
  };
}

const HOME_MODES: Variant[] = [
  ranked('home-search', 'searching for an opponent (0:04)', { phase: 'searching', elapsedMs: 4000 }),
  // The found player is the online fixture (Kenji_77: Lochagos, the Crest frame), so with `&ranks=1` the card's badge and
  // frame always show.
  ranked('home-found', 'opponent found', { phase: 'found', opponent: fixtureOpponent(content, 'player') }),
  { id: 'home-a1', label: 'Home: Ladder at Arena 1 (every length open)', route: () => [{ id: 'home' }], save: homeAt(80) },
  { id: 'home-a2', label: 'Home: Ladder at Arena 2 (every length open)', route: () => [{ id: 'home' }], save: homeAt(220) },
  { id: 'home-last', label: 'Home: Last Base Standing picked (first time)', route: () => [{ id: 'home' }], save: homeAt(1020, { 'ui-ladderFormat.last': true }) },
  { id: 'home-quick', label: 'Home: Quick Battle selected', route: () => [{ id: 'home' }], save: homeAt(1020, { 'ui-homeMode.quick': true }) },
  { id: 'home-daily', label: 'Home: Daily selected', route: () => [{ id: 'home' }], save: homeAt(1020, { 'ui-homeMode.daily': true }) },
  {
    id: 'home-skirmish',
    label: 'Home: Skirmish selected (last setup)',
    route: () => [{ id: 'home' }],
    save: homeAt(1020, { 'ui-homeMode.skirmish': true, 'ui-skirmish.set': true, 'ui-skirmish.g.boomsworth': true, 'ui-skirmish.f.full': true }),
  },
  online('home-online', 'idle', {}),
  online('home-online-search', 'searching 0:12', { state: 'searching', elapsedMs: 12_000, foundAfterMs: null }),
  online('home-online-wait', 'searching past 25 s (AI choice)', { state: 'searching', elapsedMs: 27_000, foundAfterMs: null }),
  online('home-online-found', 'found', { state: 'found' }),
  online('home-online-noconn', 'no connection', { state: 'noConnection' }),
  online('home-online-full', 'online full', { state: 'full' }),
  online('home-online-update', 'update needed', { state: 'update' }),
  online('home-friend', 'Friend Duel', { mode: 'friend' }),
  online('home-room', 'Friend Duel room (waiting)', { mode: 'friend', room: 'host' }),
  online('home-room-joined', 'Friend Duel room (friend joined)', { mode: 'friend', room: 'host', friendJoined: true }),
  online('home-join', 'Friend Duel: enter a code', { mode: 'friend', room: 'join' }),
  online('vs-online', 'VS between two players', { state: 'found', vs: true }),
];

const vs = (o: OpponentFixture): Variant => ({
  id: `vs-${o}`,
  label: `VS: ${o}`,
  route: () => [{ id: 'home' }, { id: 'vs', request: fixtureRequest(o), opponent: fixtureOpponent(content, o) }],
});
const result = (r: ResultFixture): Variant => ({
  id: `result-${r}`,
  label: `Result: ${r}`,
  route: () => [{ id: 'home' }, { id: 'result', info: fixtureResult(content, r) }],
});
/** Queue item 9: a ranked win that promotes (with `&ranks=1` the rest of the screens match). */
const promoted = (rankId: string, label: string): Variant => ({
  id: `result-rank-${rankId}`,
  label: `Result: promoted to ${label}`,
  // the save has just reached the rank, so the portrait's badge is the new one
  save: (s) => ({ ...s, stats: { ...s.stats, countingWins: content.ranks.list.find((x) => x.id === rankId)!.wins } }),
  route: () => {
    const info = fixtureResult(content, 'player');
    const r = content.ranks.list.find((x) => x.id === rankId)!;
    return [{ id: 'home' }, { id: 'result', info: { ...info, rewards: [...info.rewards, { kind: 'rank', rank: r.id, frame: r.frame ?? null, dust: r.dust }] } }];
  },
});
/**
 * The Result's victory moment (owner request 2026-10-07, MR-129) with a chosen move, holding its last
 * frame for screenshots (the frame sequences pause the Web Animations and step them).
 */
const moment = (m: VictoryMoveDef, fx: ResultFixture, suffix = ''): Variant => ({
  id: `result-moment-${m.id}${suffix}`,
  label: `Result moment: ${m.id}${suffix} (holds)`,
  route: () => [{ id: 'home' }, { id: 'result', info: fixtureResult(content, fx) }],
  prime: () => {
    momentPreview.value = { move: m.id, hold: true };
  },
});
const MOMENTS: Variant[] = [
  ...VICTORY_MOVES.map((m) => moment(m, m.kind === 'win' ? 'player' : m.kind === 'loss' ? 'loss' : 'draw')),
  // Against an AI General (Captain Kettle) instead of the ranked online player.
  moment(VICTORY_MOVES[0]!, 'win', '-ai'),
];
const pause = (w: 'early' | 'late' | 'skirmish' | 'tutorial'): Variant => ({
  id: `pause-${w}`,
  label: `Pause: ${w}`,
  route: () => [
    { id: 'battle', request: fixtureRequest('general'), opponent: fixtureOpponent(content, 'general') },
    { id: 'pause', info: fixturePause(w) },
  ],
});
const card = (id: string): Variant => ({
  id: `card-${id}`,
  label: `Card: ${id}`,
  route: () => [{ id: 'home' }, { id: 'collection' }, { id: 'cardDetail', card: id }],
});

/**
 * P3 marks: a card at a given level with the copies and Amber for the next (`?dev=1&marks=1`: its first tap names the
 * mark, the upgrade plays the moment).
 */
const cardAt = (id: string, level: number): Variant => ({
  ...card(id),
  id: `card-${id}-l${level}`,
  label: `Card: ${id} at Lv ${level}`,
  save: (s) => ({
    ...s,
    currencies: { ...s.currencies, amber: 99_999 },
    collection: { ...s.collection, [id]: { level, copies: 200, isNew: false, foil: s.collection[id]?.foil ?? 'none' } },
  }),
});

/** A Fort card's detail with the Fort slot open (A16.14.7). */
const fortCard = (id: string): Variant => ({ ...card(id), forts: true, save: (s) => withForts(s) });

/** Queue item 41: the leaderboard in every state (`#screens/leaderboard-joined/mid/844x390`). */
const BOARD_VARIANTS: Variant[] = [
  ...BOARD_FIXTURES.map((f): Variant => ({ id: `leaderboard-${f}`, label: `Leaderboard: ${f}`, board: f, route: () => [{ id: 'progress' }, { id: 'leaderboard' }] })),
  { id: 'leaderboard-season', label: 'Leaderboard: season', board: 'joined', route: () => [{ id: 'progress' }, { id: 'leaderboard', tab: 'season' }] },
  { id: 'progress-board', label: 'Progress tab: leaderboard joined', board: 'joined', route: () => [{ id: 'progress' }] },
  { id: 'progress-board-new', label: 'Progress tab: leaderboard to join', board: 'new', route: () => [{ id: 'progress' }] },
  { id: 'home-daily-board', label: 'Home: Daily with the leaderboard', board: 'joined', route: () => [{ id: 'home' }], save: homeAt(1020, { 'ui-homeMode.daily': true, 'ui-dailyDiff.recruit': true, 'power.field': true, 'fort.slot': true }) },
  { id: 'home-daily-board-later', label: 'Home: Daily, leaderboard on, slots not open (the Daily as today)', board: 'closedJoined', route: () => [{ id: 'home' }], save: homeAt(120, { 'ui-homeMode.daily': true, 'ui-dailyDiff.recruit': true, 'power.field': false, 'fort.slot': false }) },
  { id: 'home-daily-board-done', label: 'Home: Daily, leaderboard run done', board: 'joined', route: () => [{ id: 'home' }], save: homeAt(1020, { 'ui-homeMode.daily': true, 'power.field': true, 'fort.slot': true }) },
  { id: 'home-daily-board-new', label: 'Home: Daily, leaderboard not joined', board: 'new', route: () => [{ id: 'home' }], save: homeAt(1020, { 'ui-homeMode.daily': true, 'power.field': true, 'fort.slot': true }) },
  { id: 'settings-board', label: 'Settings: leaderboard joined', board: 'joined', route: () => [{ id: 'home' }, { id: 'settings' }] },
  { id: 'settings-board-new', label: 'Settings: leaderboard not joined', board: 'new', route: () => [{ id: 'home' }, { id: 'settings' }] },
];

/**
 * Queue item 35: the fixture save as a Founder with `hands` filled (their looks owned and, with `wear`, worn), `wins`
 * counting wins on the wall and the skin choice as given. Open with `&founder=1`.
 */
function founderSave(hands: number, o: { wins?: number; skin?: 'pending' | 'dust' | null | string; wear?: boolean; welcome?: boolean } = {}) {
  return (s: SaveDoc): SaveDoc => {
    const f = content.founder;
    const looks = [hands >= 1 ? f.banner.id : null, hands >= 1 ? f.title.id : null, hands >= 2 ? f.frame.id : null].filter((x): x is string => x !== null);
    const amberPaid = f.hands.slice(0, hands).reduce((a, h) => a + h.amber, 0);
    const skin = o.skin !== undefined ? o.skin : hands >= 3 ? 'pending' : null;
    const owned = typeof skin === 'string' && skin !== 'pending' && skin !== 'dust' ? [...s.skins.owned, skin] : s.skins.owned;
    return {
      ...s,
      founder: { since: Date.UTC(2027, 1, 12), grantedAt: Date.UTC(2027, 1, 12), wins: o.wins ?? (f.hands[hands - 1]?.wins ?? 0), hands, skin, amberPaid },
      cosmetics: { ...s.cosmetics, owned: [...s.cosmetics.owned.filter((x) => !looks.includes(x)), ...looks] },
      skins: { ...s.skins, owned },
      profile: o.wear ? { ...s.profile, banner: hands >= 1 ? f.banner.id : s.profile.banner, title: hands >= 1 ? f.title.id : s.profile.title, frame: hands >= 2 ? f.frame.id : s.profile.frame } : s.profile,
      flags: o.welcome ? { ...s.flags, 'notice.founder': true } : s.flags,
    };
  };
}

/** Queue item 35: a counting win that fills hand `hand` of the Founders' Wall. */
const founderResult = (hand: 1 | 2 | 3): Variant => {
  const f = content.founder;
  const h = f.hands[hand - 1]!;
  return {
    id: `founder-result-${hand}`,
    label: `Founder: Result, hand ${hand}`,
    save: founderSave(hand),
    route: () => {
      const info = fixtureResult(content, 'player');
      const step = { kind: 'founder' as const, hand, banner: h.banner ? f.banner.id : null, title: h.title ? f.title.id : null, frame: h.frame ? f.frame.id : null, skinPick: h.skinPick === true, amber: h.amber, dust: 0 };
      return [{ id: 'home' }, { id: 'result', info: { ...info, rewards: [...info.rewards, step] } }];
    },
  };
};

const FOUNDER_VARIANTS: Variant[] = [
  { id: 'founder-welcome', label: 'Founder: welcome on Home', route: () => [{ id: 'home' }], save: founderSave(0, { welcome: true }) },
  { id: 'founder-profile-0', label: 'Founder: Profile, no hands', route: () => [{ id: 'home' }, { id: 'profile' }], save: founderSave(0) },
  { id: 'founder-profile-2', label: 'Founder: Profile, two hands, worn', route: () => [{ id: 'home' }, { id: 'profile' }], save: founderSave(2, { wins: 5, wear: true }) },
  { id: 'founder-profile-3', label: 'Founder: Profile, skin to pick', route: () => [{ id: 'home' }, { id: 'profile' }], save: founderSave(3, { wear: true }) },
  { id: 'founder-profile-done', label: 'Founder: Profile, wall full', route: () => [{ id: 'home' }, { id: 'profile' }], save: founderSave(3, { wear: true, skin: 'dust' }) },
  founderResult(1),
  founderResult(2),
  founderResult(3),
  { id: 'founder-customize', label: 'Founder: Customize, Special rows', route: () => [{ id: 'home' }, { id: 'customize', tab: 'general' }], save: founderSave(2, { wear: true }) },
  { id: 'founder-settings', label: 'Founder: Settings, About line', route: () => [{ id: 'home' }, { id: 'settings' }], save: founderSave(2) },
  { id: 'founder-home', label: 'Founder: Home, looks worn', route: () => [{ id: 'home' }], save: founderSave(2, { wear: true }) },
];

const ALL_VARIANTS: Variant[] = [
  { id: 'home', label: 'Home', route: () => [{ id: 'home' }] },
  { id: 'home-first', label: 'Home: first launch', route: () => [{ id: 'home' }], save: firstLaunch },
  ...HOME_MODES,
  {
    id: 'home-unlock',
    label: 'Home: Army unlock (after L1)',
    route: () => [{ id: 'home' }],
    save: (s) => ({ ...firstLaunch(s), currencies: { amber: 60, dust: 0 }, matchesPlayed: 1, stats: { ...s.stats, wins: 1, losses: 0, matches: 1 }, tutorial: { step: 2, hintsShown: {} }, warPath: { ...s.warPath, stars: { 'wp.stone.l01': 2 }, crowns: { 'wp.stone.l01': 2 }, legacy: false } }),
    prime: () => primeWarPathSeen({}),
  },
  {
    id: 'home-campaign',
    label: 'Home: Campaign unlock (after onboarding)',
    route: () => [{ id: 'home' }],
    save: (s) => ({
      ...firstLaunch(s),
      currencies: { amber: 60, dust: 0 },
      matchesPlayed: 2,
      tutorial: { step: 4, hintsShown: {} },
      stats: { ...s.stats, wins: 2, losses: 0, matches: 2 },
      trophies: { ...s.trophies, current: 0, best: 0 },
      warPath: { ...s.warPath, stars: { 'wp.stone.l01': 2, 'wp.stone.l02': 1 }, crowns: {}, legacy: false },
      flags: { 'ui-unlock.army': true, 'ui-unlock.ladder': true, 'ui-unlock.capsules': true },
    }),
  },
  { id: 'warPath', label: 'War Path map', route: () => [{ id: 'home' }, { id: 'warPath' }] },
  { id: 'home-cleared', label: 'War Path: level cleared (MR-41)', route: () => [{ id: 'home' }, { id: 'warPath' }], prime: ceremony('wp.bronze.l06', 0) },
  {
    id: 'home-boss',
    label: 'War Path: boss beaten (MR-42)',
    route: () => [{ id: 'home' }, { id: 'warPath' }],
    save: (s) => ({ ...s, warPath: { ...s.warPath, stars: Object.fromEntries(content.warPath.order.slice(0, 20).map((id) => [id, 2])) } }),
    prime: ceremony('wp.bronze.l10', 0),
  },
  // Signatures drop 3 (with &sig=3): Modern L1 beaten, so Modern L2's sheet shows the Dive's teaching tip
  {
    id: 'warPath-modern',
    label: 'War Path: Modern L2 next (with &sig=3: the Dive tip)',
    route: () => [{ id: 'home' }, { id: 'warPath' }],
    save: (s) => ({ ...s, warPath: { ...s.warPath, stars: starsThrough('wp.modern.l01') } }),
  },
  // Queue item 15 (with &merge=1): the merged Future's two chapters on the map, and the City's boss opening the Moon
  {
    id: 'warPath-moon',
    label: 'War Path: the Moon chapter (with &merge=1)',
    route: () => [{ id: 'home' }, { id: 'warPath' }],
    save: (s) => ({ ...s, warPath: { ...s.warPath, stars: starsThrough('wp.cosmic.l02') } }),
  },
  {
    id: 'warPath-chapter',
    label: 'War Path: the City boss opens the Moon (with &merge=1)',
    route: () => [{ id: 'home' }, { id: 'warPath' }],
    save: (s) => ({ ...s, warPath: { ...s.warPath, stars: starsThrough('wp.future.l10') } }),
    prime: ceremony('wp.future.l10', 0),
  },
  // Item 15 phase 3 (with &shogun=1): the Samurai region between the Medieval and Gunpowder regions
  {
    id: 'warPath-shogun',
    label: 'War Path: the Samurai region (with &shogun=1)',
    route: () => [{ id: 'home' }, { id: 'warPath' }],
    save: (s) => ({ ...s, warPath: { ...s.warPath, stars: starsThrough('wp.shogun.l03') } }),
  },
  {
    // the region's boss is next: tap Lady Angler's lair to see her level sheet (her stand-in face and her quote)
    id: 'warPath-shogun-boss',
    label: 'War Path: Lady Angler next (with &shogun=1)',
    route: () => [{ id: 'home' }, { id: 'warPath' }],
    save: (s) => ({ ...s, warPath: { ...s.warPath, stars: starsThrough('wp.shogun.l09') } }),
  },
  {
    // Item 15 7.1 (with &shogun=1): Lady Angler on the VS screen, her line and her quote, her tagged stand-in face
    id: 'vs-angler',
    label: 'VS: Lady Angler (with &shogun=1)',
    route: () => {
      const o = fixtureOpponent(content, 'general');
      const name = content.generals.list['angler' as 'pip']?.nameKey ?? 'angler';
      return [{ id: 'home' }, { id: 'vs', request: fixtureRequest('general'), opponent: { ...o, generalId: 'angler', displayName: name, tier: 6, level: 4, side: { ...o.side, label: name } } }];
    },
  },
  { id: 'capsules', label: 'Capsules tab', route: () => [{ id: 'capsules' }] },
  // As the app shows it, under the tab bar (item 43: the stage is far shorter there on a short phone).
  { id: 'capsules-tab', label: 'Capsules tab: in the tab shell', tab: 'capsules', route: () => [{ id: 'capsules' }] },
  {
    // The 2026-09-29 ladder notice for a veteran: one closable card, plus one skill Aeon granted again.
    id: 'capsules-ladder',
    label: 'Capsules tab: ladder notice',
    route: () => [{ id: 'capsules' }],
    // The granted skill Aeon sits on the shelf (a fixed-tier road Aeon), as the real grant leaves it.
    save: (s) => {
      const like = s.capsules.pending[0];
      const aeon = like ? [{ ...like, id: 'fixture-legacy-aeon', kind: 'road' as const, tier: 'aeon' as const, startTier: 'aeon' as const, scriptIndex: null }] : [];
      return {
        ...s,
        capsules: { ...s.capsules, pending: [...aeon, ...s.capsules.pending] },
        flags: { ...s.flags, 'notice.capsuleLadder': true, 'capsule.legacySkillAeon.road': true },
      };
    },
  },
  {
    // The Sundial (2026-09-30): the one-time notice for a save that played before it.
    id: 'capsules-sundial',
    label: 'Capsules tab: Sundial notice',
    route: () => [{ id: 'capsules' }],
    save: (s) => ({ ...s, flags: { ...s.flags, 'notice.sundial': true } }),
  },
  {
    // The Sundial empty, the old Supply allowance used up, nothing on the shelf.
    id: 'capsules-sundial-empty',
    label: 'Capsules tab: Sundial empty',
    route: () => [{ id: 'capsules' }],
    save: (s) => ({ ...s, capsules: { ...s.capsules, pending: [], wardrobe: [], charges: 0, freeCapsulesLeft: 0, dailyBank: 0, clayMeter: 1, chargesUpdatedAt: FIXTURE_NOW - 2 * 3_600_000 } }),
  },
  {
    // The Sundial full (34): it has stopped filling.
    id: 'capsules-sundial-full',
    label: 'Capsules tab: Sundial full',
    route: () => [{ id: 'capsules' }],
    save: (s) => ({ ...s, capsules: { ...s.capsules, charges: 34, freeCapsulesLeft: 0, dailyBank: 0 } }),
  },
  { id: 'progress', label: 'Progress tab', route: () => [{ id: 'progress' }] },
  { id: 'modeSelect', label: 'Mode select', route: () => [{ id: 'home' }, { id: 'modeSelect' }] },
  vs('general'),
  vs('commander'),
  vs('warmUp'),
  vs('warden'),
  vs('grogg'),
  vs('daily'),
  vs('echo'),
  // The ranked Ladder's VS: the bot shown as the online player the search found (owner decision 2026-10-07).
  vs('player'),
  {
    // A18.9.4 backdrop skins: your equipped backdrop behind your half of VS (review 11)
    ...vs('general'),
    id: 'vs-backdrop',
    label: 'VS: your backdrop (Winterfall)',
    save: (s) => ({ ...s, cosmetics: { ...s.cosmetics, owned: [...new Set([...s.cosmetics.owned, 'backdrop.winterfall'])], equipped: { ...s.cosmetics.equipped, backdrop: 'backdrop.winterfall' } } }),
  },
  pause('early'),
  pause('late'),
  pause('skirmish'),
  pause('tutorial'),
  result('win'),
  result('player'),
  promoted('lochagos', 'Lochagos'),
  promoted('man_at_arms', 'Man-at-Arms (called up, a frame)'),
  result('loss'),
  {
    id: 'result-heavyGap',
    label: 'Result: loss with the Anti-heavy tip (A9.2)',
    route: () => [{ id: 'home' }, { id: 'result', info: { ...fixtureResult(content, 'loss'), tipKey: 'app.tip.heavyGap', tipCard: 'pikeman', tipAge: 'medieval' } }],
  },
  {
    id: 'result-heldLine',
    label: 'Result: loss with the held-line tip (HELD-LINE-TIP)',
    route: () => [{ id: 'home' }, { id: 'result', info: { ...fixtureResult(content, 'loss'), tipKey: 'app.tip.heldLine', tipCard: 'battering_ram' } }],
  },
  {
    id: 'result-heldLineAdd',
    label: 'Result: loss with the held-line tip, a card to add (HELD-LINE-TIP)',
    route: () => [{ id: 'home' }, { id: 'result', info: { ...fixtureResult(content, 'loss'), tipKey: 'app.tip.heldLineAdd', tipCard: 'wooden_horse', tipAge: 'bronze' } }],
  },
  {
    id: 'result-heldLineGather',
    label: 'Result: loss with the held-line tip, no siege card to name',
    route: () => [{ id: 'home' }, { id: 'result', info: { ...fixtureResult(content, 'loss'), tipKey: 'app.tip.heldLineGather' } }],
  },
  result('draw'),
  result('lastWin'),
  result('conquest'),
  result('noCapsule'),
  result('warPath'),
  result('warPathLoss'),
  // The match story's card under a War Path level: the shortest card there is (R10 screens review, finding 2)
  ...(['warPath', 'warPathLoss'] as const).map(
    (r): Variant => ({
      id: `result-${r}Story`,
      label: `Result: ${r} with the match story`,
      route: () => [{ id: 'home' }, { id: 'result', info: { ...fixtureResult(content, r), story: fixtureStory(r === 'warPath') } }],
    }),
  ),
  // ... and the two ends of its banner: no reason line (the one-age windows have no crumble) and the longest (R11 delta review)
  ...(
    [
      ['warPathShort', 'w1.stone', 6620, 'wp.stone.l09', 'without a reason line'],
      ['warPathCrumble', 'short.medieval', 10000, 'wp.medieval.l05', 'ended by the crumble, with a long name'],
    ] as const
  ).map(
    ([id, format, tick, level, label]): Variant => ({
      id: `result-${id}Story`,
      label: `Result: a War Path level with the match story, ${label}`,
      route: () => {
        const r = fixtureResult(content, 'warPath');
        // the level's own General (A18.7): the longest name of theirs beside the longest level name
        const general = content.warPath.levels[level]!.general;
        const displayName = content.generals.list[general as 'pip']?.nameKey ?? general;
        const opponent = { ...r.input.opponent, format, generalId: general, displayName, side: { ...r.input.opponent.side, label: displayName } };
        const input = { ...r.input, warPath: { level, difficulty: 'normal' as const }, outcome: { ...r.input.outcome, tick }, opponent };
        return [{ id: 'home' }, { id: 'result', info: { ...r, input, story: fixtureStory(true) } }];
      },
    }),
  ),
  result('retreat'),
  // Item 61 P3b (finding 6): a loss with a capsule, and the stopping cards, on the simplified Result.
  {
    id: 'result-lossCapsule',
    label: 'Result: Ranked loss with a Sundial capsule (item 61)',
    route: () => {
      const info = fixtureResult(content, 'loss');
      return [{ id: 'home' }, { id: 'result', info: { ...info, rewards: [...info.rewards, { kind: 'capsule', capsuleId: 'cap-mid-1' }] } }];
    },
  },
  {
    id: 'result-warPathLossCapsule',
    label: 'Result: War Path loss with a capsule (item 61)',
    route: () => {
      const info = fixtureResult(content, 'warPathLoss');
      return [{ id: 'home' }, { id: 'result', info: { ...info, rewards: [...info.rewards, { kind: 'capsule', capsuleId: 'cap-mid-1' }] } }];
    },
  },
  { id: 'result-tilt', label: 'Result: tilt card (A15.6)', route: () => [{ id: 'home' }, { id: 'result', info: { ...fixtureResult(content, 'loss'), card: { kind: 'tilt', watchIndex: 0 } } }] },
  {
    id: 'result-wrap',
    label: 'Result: wrap card (A15.6)',
    route: () => [{ id: 'home' }, { id: 'result', info: { ...fixtureResult(content, 'win'), card: { kind: 'wrap', wins: 3, losses: 1, newCards: 2, chargesOut: true } } }],
  },
  { id: 'result-break', label: 'Result: break card (A15.6)', route: () => [{ id: 'home' }, { id: 'result', info: { ...fixtureResult(content, 'win'), card: { kind: 'break' } } }] },
  ...MOMENTS,
  { id: 'warPlan', label: 'War Plan', route: () => [{ id: 'home' }, { id: 'warPlan' }] },
  { id: 'army', label: 'Army tab', tab: 'army', route: () => [{ id: 'warPlan' }] },
  { id: 'army-bronze', label: 'Army tab: Bronze', tab: 'army', route: () => [{ id: 'warPlan', age: 'bronze' }] },
  { id: 'army-future', label: 'Army tab: Future (with &merge=1: the merged age)', tab: 'army', route: () => [{ id: 'warPlan', age: 'future' }] },
  { id: 'army-shogun', label: 'Army tab: Samurai (with &shogun=1)', tab: 'army', route: () => [{ id: 'warPlan', age: SHOGUN }] },
  { id: 'card-shogun', label: 'Card detail: Foot Samurai (with &shogun=1)', route: () => [{ id: 'home' }, { id: 'collection' }, { id: 'cardDetail', card: 'foot_samurai' as CardId }] },
  {
    id: 'army-warn',
    label: 'Army tab: advice and a gap',
    tab: 'army',
    route: () => [{ id: 'warPlan', age: 'stone' }],
    save: (s) => {
      const plan = s.warPlans[s.activePlan]!;
      const stone = plan.loadouts.stone;
      const next = { ...plan, loadouts: { ...plan.loadouts, stone: { ...stone, units: stone.units.map((u, i) => (i >= 3 ? null : u)), turrets: [stone.turrets[0] ?? null, null] } } };
      return { ...s, warPlans: s.warPlans.map((p, i) => (i === s.activePlan ? next : p)) };
    },
  },
  { id: 'army-first', label: 'Army tab: new player', tab: 'army', route: () => [{ id: 'warPlan' }], save: (s) => ({ ...s, flags: { ...s.flags, 'ui-seen.army': false } }) },
  {
    // A2.9.10: the Field power slot before War Path Stone L5 (or 150 trophies): a padlock and its unlock line.
    id: 'army-field-locked',
    label: 'Army tab: Field slot locked',
    tab: 'army',
    route: () => [{ id: 'warPlan', age: 'stone' }],
    save: (s) => ({ ...s, flags: { ...s.flags, 'power.field': false } }),
  },
  // A16.14.7: the Fort slot in the Army band (open with the wall, empty, locked) and a fort's card detail.
  { id: 'army-fort', label: 'Army tab: Fort slot', tab: 'army', forts: true, route: () => [{ id: 'warPlan', age: 'bronze' }], save: (s) => withForts(s) },
  { id: 'army-fort-empty', label: 'Army tab: Fort slot empty', tab: 'army', forts: true, route: () => [{ id: 'warPlan', age: 'stone' }], save: (s) => withForts(s, { empty: true }) },
  { id: 'army-fort-camp', label: 'Army tab: a Camp in the Fort slot', tab: 'army', forts: true, route: () => [{ id: 'warPlan', age: 'stone' }], save: (s) => withForts(s, { camp: true }) },
  { id: 'army-fort-locked', label: 'Army tab: Fort slot locked', tab: 'army', forts: true, route: () => [{ id: 'warPlan', age: 'stone' }], save: (s) => withForts(s, { locked: true }) },
  fortCard('palisade'),
  fortCard('sling_perch'),
  fortCard('war_camp'),
  fortCard('spike_pit'),
  fortCard('muster_tents'),
  fortCard('ion_spire'),
  { id: 'collection', label: 'Collection', route: () => [{ id: 'home' }, { id: 'collection' }] },
  { id: 'collection-skins', label: 'Collection: skins', route: () => [{ id: 'home' }, { id: 'collection', tab: 'skins' }] },
  card('bonker'),
  cardAt('bonker', 3),
  cardAt('bonker', 6),
  cardAt('bonker', 9),
  cardAt('sabertooth', 9),
  card('pikeman'),
  // Anti-heavy (owner feedback 2026-09-29): the counter pair, Strong vs Heavy / Weak vs Anti-heavy.
  card('spear_hunter'),
  card('tuskback'),
  card('friar'),
  card('mammoth_matriarch'),
  card('chrono_titan'),
  card('rock_tosser'),
  card('meteor_shower'),
  card('rockslide'),
  card('horse_artillery'),
  card('hunters_spear'),
  card('undermine'),
  // Card detail's live showcase (owner request 2026-10-07): a card per gait and kind.
  ...['longbowman', 'atlatl_thrower', 'sabertooth', 'destrier_knight', 'war_chariot', 'gyrocopter', 'hunting_wolves', 'beast_caller', 'bronze_cannon', 'photon_knight', 'arrow_storm', 'paratroopers', 'archer_tower', 'gatling_gun', 'stampede', 'hunt_cry', 'sticky_tar', 'land_dreadnought'].map(card),
  { id: 'trophyRoad', label: 'Trophy Road', route: () => [{ id: 'home' }, { id: 'trophyRoad' }] },
  { id: 'profile', label: 'Profile', route: () => [{ id: 'home' }, { id: 'profile' }] },
  { id: 'settings', label: 'Settings', route: () => [{ id: 'home' }, { id: 'settings' }] },
  { id: 'conquest', label: 'Conquest', route: () => [{ id: 'home' }, { id: 'conquest' }] },
  ...BOARD_VARIANTS,
  ...FOUNDER_VARIANTS,
  ...(['general', 'troops', 'bases', 'backdrops', 'flags', 'decorations', 'emotes', 'quotes', 'look'] as const).map(
    (tab): Variant => ({ id: `customize-${tab}`, label: `Customize: ${tab}`, route: () => [{ id: 'home' }, { id: 'customize', tab }] }),
  ),
  // Item 61 P4: Army's first open in the onboarding (board, new card and hint only) and a card not found yet.
  {
    id: 'army-first-open',
    label: 'Army tab: first open (onboarding)',
    tab: 'army',
    route: () => [{ id: 'warPlan', age: 'stone' }],
    save: (s) => ({ ...s, tutorial: { ...s.tutorial, step: 2 }, flags: { ...s.flags, 'ui-seen.army': false } }),
  },
  {
    id: 'card-unowned',
    label: 'Card: not found yet (spear_hunter)',
    route: () => [{ id: 'home' }, { id: 'collection' }, { id: 'cardDetail', card: 'spear_hunter' }],
    save: (s) => {
      const collection = { ...s.collection };
      delete collection['spear_hunter'];
      return { ...s, collection };
    },
  },
  // Item 61 P3a: Ladder vs AI with the AI's level off the arena's (owner item 58 Q3: the gap shows on VS), in Arena 4.
  ...([2, -1] as const).map(
    (gap): Variant => ({
      id: `vs-ladder-gap${gap > 0 ? 'up' : 'down'}`,
      label: `VS: Ladder vs AI, level ${gap > 0 ? `+${gap}` : gap} from the arena's`,
      save: (s) => ({ ...s, arenaIndex: 3 }),
      route: () => {
        const o = fixtureOpponent(content, 'commander');
        return [{ id: 'home' }, { id: 'vs', request: { mode: 'ladder', format: 'short' }, opponent: { ...o, level: (content.arenas.list[3]?.botLevel ?? 1) + gap } }];
      },
    }),
  ),
  // Item 61, P2: the Ladder against the labelled AI (no search), selected in the Modes panel.
  { id: 'home-ladderAi', label: 'Home: Ladder vs AI selected', route: () => [{ id: 'home' }], save: homeAt(1020, { 'ui-homeMode.ladderAi': true }) },
];
// The Samurai pages need the Samurai build (`&shogun=1` in a dev or owner preview build); anywhere else they cannot
// load (`army-shogun` threw on an age the content has not got), so they are not listed (SMALL-FIXES-5 item 5).
const VARIANTS: Variant[] = ALL_VARIANTS.filter((v) => SHOGUN_PREVIEW || !v.id.includes('shogun'));

const VIEWPORTS = ['fill', '1280x720', '1920x1080', '844x390', '667x375', '1024x768', '390x844'] as const;

function parseHash(): { variant: string; state: FixtureState; viewport: string } {
  const parts = decodeURIComponent(window.location.hash.replace(/^#/, '')).split('/');
  const state = (FIXTURE_STATES as readonly string[]).includes(parts[2] ?? '') ? (parts[2] as FixtureState) : 'mid';
  return { variant: parts[1] || 'home', state, viewport: parts[3] || 'fill' };
}

function applyRoutes(router: Router, routes: Route[], tab?: TabId) {
  if (tab) router.switchTab(tab, routes[0]!);
  router.reset(routes[0]!);
  for (const r of routes.slice(1)) router.go(r);
}

const art = createArtProvider({ quality: 'high' });
// P3: the level marks' switch for the UI's "Before paying" line (the app sets it at boot)
levelMarksUi.value = levelMarksEnabled();
/**
 * Card detail's live showcase (owner request 2026-10-07), as the app injects it. Live stages are listed
 * in `window.__showcaseStages` so screenshots can pause one (`setVisible(false)`) and step it.
 */
const showcase: ShowcaseMount = (host, req) => {
  const h = showcaseMount(art, { content })(host, req);
  const w = window as Window & { __showcaseStages?: ShowcaseHandle[] };
  (w.__showcaseStages ??= []).push(h);
  return h;
};
/**
 * `&sfx=log` records the UI's sound calls in `window.__uiSounds` instead of staying silent (the
 * showcase's hits and swings can then be checked from Playwright; the dev page has no audio).
 */
const logSounds = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('sfx') === 'log';
/** `&hold=1`: no battle begins, so a VS stays up instead of starting the match (darkMode.spec shoots it). */
const holdBattle = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('hold') === '1';
const soundLog = (id: string, o?: { pitchBp?: number; volumeDb?: number }): void => {
  const w = window as Window & { __uiSounds?: { id: string; volumeDb?: number; t: number }[] };
  const list = (w.__uiSounds ??= []);
  list.push({ id, ...(o?.volumeDb !== undefined ? { volumeDb: o.volumeDb } : {}), t: Math.round(performance.now()) });
  if (list.length > 400) list.splice(0, list.length - 400);
};

const bar: Record<string, string | number> = {
  display: 'flex',
  gap: '8px',
  alignItems: 'center',
  padding: '6px 10px',
  background: '#0d0b1c',
  color: '#f4ecd8',
  fontFamily: 'ui-monospace, Menlo, Consolas, monospace',
  fontSize: '12px',
  flexWrap: 'wrap',
};

export default function ScreensPage() {
  const [isReady, setReady] = useState(false);
  useEffect(() => {
    void ready.then(() => setReady(true));
  }, []);
  return isReady ? <ScreensPageReady /> : null;
}

/**
 * Any card in the content shown, listed or not (review d3-c3b-r1 finding 9): `#screens/card-<id>` or
 * `#screens/card-<id>-l<level>`, so a drop's new cards can be looked at (`?dev=1&sig=3#screens/card-hardlight_wall`).
 */
function anyCard(variant: string): Variant | undefined {
  const m = /^card-([a-z0-9_]+?)(?:-l(\d+))?$/.exec(variant);
  if (!m || !(m[1]! in content.units || m[1]! in content.turrets || m[1]! in content.powers)) return undefined;
  return m[2] ? cardAt(m[1]!, Number(m[2])) : card(m[1]!);
}

function ScreensPageReady() {
  const initial = parseHash();
  const [variant, setVariant] = useState(initial.variant);
  const [state, setState] = useState<FixtureState>(initial.state);
  const [viewport, setViewport] = useState(initial.viewport);
  const [portraits, setPortraits] = useState(true);
  const [epoch, setEpoch] = useState(0);

  const v = VARIANTS.find((x) => x.id === variant) ?? anyCard(variant) ?? VARIANTS[0]!;
  const env = useMemo(() => {
    setFortSlotPreview(v.forts === true);
    const base = SHOGUN_PREVIEW ? withShogunKit(fixtureSave(content, state)) : fixtureSave(content, state);
    const initial = v.save ? v.save(base) : base;
    primeWarPathSeen(null);
    onlineMock.value = null;
    rankedPreview.value = null;
    momentPreview.value = null;
    v.prime?.(initial);
    const save = signal(initial);
    const router = createRouter({ id: 'home' });
    const services = createPreviewServices({ save, content, router, opponent: v.opponent, ...(v.board ? { board: fixtureBoard(content, v.board) } : {}), ...(holdBattle ? { hold: true } : {}) });
    applyRoutes(router, v.route(), v.tab);
    return {
      save,
      content,
      t: (k: string, p?: Record<string, string | number>) => i18n.t(k, p),
      locale: 'en',
      now: () => FIXTURE_NOW,
      router,
      services,
      portrait: portraits ? art.portrait.bind(art) : null,
      ...(portraits ? providerDropPortrait(art) : {}),
      ...(logSounds ? { sound: soundLog } : {}),
    };
  }, [variant, state, portraits, epoch]);

  useEffect(() => {
    const hash = `#screens/${variant}/${state}/${viewport}`;
    if (window.location.hash !== hash) history.replaceState(null, '', `${window.location.search}${hash}`);
  }, [variant, state, viewport]);

  const [w, h] = viewport === 'fill' ? [0, 0] : viewport.split('x').map(Number);
  const frame: Record<string, string | number> =
    viewport === 'fill'
      ? { position: 'relative', flex: 1 }
      : { position: 'relative', width: `${w}px`, height: `${h}px`, margin: '12px auto', outline: '2px solid #333', flex: 'none' };

  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', background: '#050410', overflow: 'auto' }}>
      <div style={bar} data-testid="screens-toolbar">
        <b>WP9 screens</b>
        {/* Owner report 2026-10-01: a shared screens link was taken for the game (the mock Battle never starts a match). */}
        <span style={{ color: '#ffb347', fontWeight: 700 }} data-testid="screens-mock-note">
          Preview with fake data: no real battles here.
        </span>
        <a href="./" style={{ color: '#7fd1ff', fontWeight: 700 }} data-testid="screens-play-link">
          Play the real game
        </a>
        <select value={variant} onChange={(e) => setVariant((e.currentTarget as HTMLSelectElement).value)} data-testid="variant">
          {VARIANTS.map((x) => (
            <option key={x.id} value={x.id}>
              {x.label}
            </option>
          ))}
        </select>
        {FIXTURE_STATES.map((s) => (
          <button key={s} onClick={() => setState(s)} style={{ fontWeight: s === state ? 900 : 400 }} data-testid={`state-${s}`}>
            {s}
          </button>
        ))}
        <select value={viewport} onChange={(e) => setViewport((e.currentTarget as HTMLSelectElement).value)}>
          {VIEWPORTS.map((x) => (
            <option key={x} value={x}>
              {x}
            </option>
          ))}
        </select>
        <label>
          <input type="checkbox" checked={portraits} onChange={() => setPortraits(!portraits)} /> portraits
        </label>
        <button onClick={() => setEpoch(epoch + 1)}>reset</button>
      </div>
      <div style={frame} key={`${variant}|${state}|${portraits}|${epoch}`}>
        <CosmeticArtContext.Provider value={cosmeticImageUrl}>
          {/* stills that improve once their Blender strips stream in re-render, as in the app (custom-a-scenes 1) */}
          <CosmeticPicturesContext.Provider value={onCosmeticPicturesChanged}>
          <ShowcaseContext.Provider value={portraits ? showcase : null}>
          <ScreenHost
            env={env}
            shell={{ tabs: shellTabs(env.save.value, content), roots: TAB_ROOTS }}
          slots={{
            battle: () => (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(#2b2946 0 62%, #5b4430 62%)',
                  display: 'grid',
                  placeItems: 'center',
                  color: '#fff8',
                  font: '900 28px system-ui',
                }}
              >
                battle (WP5/WP11)
              </div>
            ),
          }}
          />
          </ShowcaseContext.Provider>
          </CosmeticPicturesContext.Provider>
        </CosmeticArtContext.Provider>
      </div>
    </div>
  );
}
