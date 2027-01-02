/**
 * Match fixtures for the VS, Pause, Result and Profile screens (tests and the dev page only):
 * opponents for every disclosure case (A7.1, A6.3 warm-up, A7.4 Grogg and The Warden), results
 * with staged rewards (A6.3), pause snapshots and a replay ring for the match history.
 */
import type { Content } from '@/content/types';
import type { FormatId, MatchResultInput, MatchStats, OnlinePlayer, OpponentSpec, ReplayDoc, RewardStep, Side, SideConfig } from '@/contracts';
import { fakeSideConfig } from '@/contracts/fakes/content';
import type { MatchRequest, PauseInfo, ResultInfo } from '../../router';
import type { LedgerStory } from '../result/story/model';

function side(label: string, isBot: boolean): SideConfig {
  // A18.9.4: an AI's base look (a base flag and decorations; AIs never fly a national flag)
  return { ...fakeSideConfig({ label, isBot }), look: { baseFlag: 'baseFlag.cogwheel', nationalFlag: null, baseSkins: {}, decorations: ['decoration.iron_brazier', null, 'decoration.shield_rack'] } };
}

function opponent(o: Partial<OpponentSpec> & Pick<OpponentSpec, 'generalId' | 'displayName' | 'tier' | 'level' | 'format'>): OpponentSpec {
  return {
    isAI: true,
    side: side(o.displayName, true),
    modifiers: [],
    seed: 1234,
    warmUp: false,
    disclosures: [],
    ...o,
  };
}

export type OpponentFixture = 'general' | 'commander' | 'warmUp' | 'warden' | 'grogg' | 'daily' | 'echo' | 'player';

/**
 * The player the ranked Ladder's simulated search "finds" for the fixtures (owner decision 2026-10-07):
 * the bot underneath is a Commander, shown as this made-up online player (meta builds real ones).
 */
export const FIXTURE_PLAYER: OnlinePlayer = {
  name: 'Kenji_77',
  avatar: {
    seed: 7707,
    parts: {},
    look: { face: 'face_oval', eyes: 'eyes_bright', brows: 'brows_determined', nose: 'nose_small', mouth: 'mouth_grin', hair: 'hair_spikes', facialHair: 'beard_none', headwear: 'hat_aviator', top: 'top_flight_jacket', accessory: 'acc_none', background: 'bg_city' },
    tints: { skin: 1, hair: 6, eyes: 1, cloth: 4 },
  },
  trophies: 1064,
  arena: 4,
  banner: 'harbor',
  bars: 3,
  // Queue item 9: shown only while the ranks switch is on (dev `&ranks=1`); the frame only once released.
  rank: 'lochagos',
  frame: 'crest',
};

export function fixtureOpponent(content: Content, which: OpponentFixture): OpponentSpec {
  const name = (id: string) => content.generals.list[id as 'pip']?.nameKey ?? id;
  switch (which) {
    case 'player': {
      const bot = opponent({ generalId: 'commander:kettle:bonker', displayName: FIXTURE_PLAYER.name, tier: 3, level: 4, format: 'short' });
      // Item 55 design-1: VS reads a found player's per-card levels (its level, each card −1, 0 or +1), so the
      // fixture carries the spread the game draws around its level 4 (VS reads "Average level 3.9").
      const spread = [-1, 0, 0, 1, 0, 0, -1];
      const levels = { ...bot.side.levels };
      Object.keys(bot.side.loadouts)
        .sort()
        .flatMap((age) => [...(bot.side.loadouts[age as 'stone']?.units ?? []), ...(bot.side.loadouts[age as 'stone']?.turrets ?? [])])
        .forEach((id, i) => {
          if (id !== null) levels[id] = bot.level + (spread[i % spread.length] ?? 0);
        });
      return {
        ...bot,
        side: { ...bot.side, levels, label: FIXTURE_PLAYER.name, online: FIXTURE_PLAYER, look: { baseFlag: 'baseFlag.cogwheel', nationalFlag: 'nationalFlag.jp', baseSkins: {}, decorations: ['decoration.iron_brazier', null, null] } },
      };
    }
    case 'general':
      return opponent({ generalId: 'kettle', displayName: name('kettle'), tier: 3, level: 4, format: 'standard' });
    case 'commander':
      // Procedural commanders carry `commander:<personality General>:<favourite card>` (meta, A7.4).
      return opponent({
        generalId: 'commander:kettle:bonker',
        displayName: `${content.names.aiPrefix}Brakka Stonejaw`,
        tier: 2,
        level: 3,
        format: 'short',
      });
    case 'warmUp':
      return opponent({
        generalId: 'commander:moss:rock_tosser',
        displayName: `${content.names.aiPrefix}Mossa Flintfist`,
        tier: 1,
        level: 3,
        format: 'short',
        warmUp: true,
      });
    case 'warden':
      return opponent({
        generalId: 'warden',
        displayName: name('warden'),
        tier: 10,
        level: 8,
        format: 'full',
        disclosures: content.generals.list.warden.disclosureKeys,
      });
    case 'grogg':
      return opponent({
        generalId: 'grogg',
        displayName: name('grogg'),
        tier: 0,
        level: 1,
        format: 'tutorial',
        disclosures: content.generals.list.grogg.disclosureKeys,
      });
    case 'daily':
      // A15.7: the Daily is a Standard War with every card on both sides at L7.
      return opponent({ generalId: 'moss', displayName: name('moss'), tier: 4, level: 7, format: 'standard', modifiers: ['gold_rush'], standardLevels: true });
    case 'echo':
      return opponent({ generalId: 'echo', displayName: name('echo'), tier: 5, level: 7, format: 'short' });
  }
}

export function fixtureRequest(which: OpponentFixture): MatchRequest {
  switch (which) {
    case 'daily':
      return { mode: 'daily' };
    case 'warden':
      return { mode: 'conquest', general: 'warden' };
    case 'echo':
      return { mode: 'skirmish', options: { generalId: 'echo', tier: 5, format: 'short', standardLevels: false }, speed: 1 };
    case 'grogg':
      return { mode: 'tutorial', match: 1 };
    case 'player':
      return { mode: 'ladder', format: 'short', online: true };
    default:
      return { mode: 'ladder', format: 'standard' };
  }
}

export const fixtureStats: MatchStats = {
  trained: 42,
  kills: 37,
  turretKills: 9,
  evolves: 3,
  reachedFinalAgeAtMs: 208000,
  powerMaxHits: 6,
  baseDamage: 18400,
  heavyKillsByAA: 4,
  usedTreasury: true,
  usedLastStand: false,
  ownBaseHpBpAtEnd: 6200,
  durationMs: 331000,
  mvpCard: 'pikeman',
};

export type ResultFixture = 'win' | 'loss' | 'draw' | 'conquest' | 'noCapsule' | 'warPath' | 'warPathLoss' | 'lastWin' | 'retreat' | 'player';

export function fixtureResult(content: Content, which: ResultFixture): ResultInfo {
  // 'player': a ranked Ladder win against the bot shown as an online player (owner decision 2026-10-07).
  const base = fixtureOpponent(content, which === 'conquest' ? 'warden' : which === 'player' ? 'player' : 'general');
  // Last Base Standing (A2.10.1): won at 23:41, in Crumble; ranked since 2026-10-03 (+48 trophies, 47 Amber).
  const last = which === 'lastWin';
  const opp = last ? { ...base, format: 'last' } : base;
  const winner = which === 'win' || which === 'player' || which === 'conquest' || which === 'noCapsule' || which === 'warPath' || last ? 0 : which === 'loss' || which === 'warPathLoss' || which === 'retreat' ? 1 : null;
  const path = which === 'warPath' ? 'wp.bronze.l03' : which === 'warPathLoss' ? 'wp.bronze.l07' : null;
  const input: MatchResultInput = {
    mode: which === 'conquest' ? 'conquest' : path ? 'warPath' : 'ladder',
    ...(path ? { warPath: { level: path, difficulty: 'normal' as const } } : {}),
    outcome: {
      winner,
      reason: which === 'draw' ? 'finalBell' : which === 'retreat' ? 'retreat' : 'baseDestroyed',
      // A Retreat (A6.3): left at 1:05, both bases standing; it costs the loss's trophies and pays nothing.
      tick: last ? 28420 : which === 'retreat' ? 1300 : 6620,
      baseHpBp: which === 'retreat' ? [8400, 9300] : winner === 0 ? [6200, 0] : winner === 1 ? [0, 4100] : [3100, 3080],
    },
    mySide: 0,
    opponent: opp,
    stats: last ? { ...fixtureStats, durationMs: 1421000 } : which === 'retreat' ? { ...fixtureStats, durationMs: 65000 } : which === 'warPath' ? { ...fixtureStats, usedLastStand: true } : which === 'loss' || which === 'warPathLoss' ? { ...fixtureStats, mvpCard: 'longbowman', ownBaseHpBpAtEnd: 0, baseDamage: 9100 } : fixtureStats,
  };
  let rewards: RewardStep[];
  switch (which) {
    case 'win':
    case 'player':
      rewards = [
        { kind: 'trophies', delta: 30 },
        { kind: 'amber', amount: 20 },
        { kind: 'capsule', capsuleId: 'cap-mid-1' },
        { kind: 'codex', points: 0, levelUp: false },
        { kind: 'quest', questId: 'win_2', progress: 2, done: true },
        { kind: 'quest', questId: 'train_30', progress: 30, done: true },
      ];
      break;
    case 'lastWin':
      rewards = [
        { kind: 'trophies', delta: 48 },
        { kind: 'amber', amount: 47 },
        { kind: 'capsule', capsuleId: 'cap-mid-1' },
      ];
      break;
    case 'noCapsule':
      rewards = [
        { kind: 'trophies', delta: 30 },
        { kind: 'amber', amount: 40 },
        { kind: 'clayPip', meter: 3 },
        { kind: 'arena', arenaIndex: 4 },
      ];
      break;
    case 'loss':
      rewards = [
        { kind: 'trophies', delta: -20 },
        { kind: 'amber', amount: 15 },
        { kind: 'clayPip', meter: 2 },
        { kind: 'quest', questId: 'play_3', progress: 2, done: false },
      ];
      break;
    case 'draw':
      rewards = [
        { kind: 'trophies', delta: 0 },
        { kind: 'amber', amount: 15 },
        { kind: 'clayPip', meter: 1 },
      ];
      break;
    case 'warPath':
      rewards = [
        { kind: 'pathStar', level: 'wp.bronze.l03', star: 1 },
        { kind: 'amber', amount: 40 },
        { kind: 'card', card: 'standard_bearer', copies: 0 },
        { kind: 'quest', questId: 'win_2', progress: 2, done: true },
      ];
      break;
    case 'warPathLoss':
      rewards = [{ kind: 'quest', questId: 'play_3', progress: 2, done: false }];
      break;
    case 'retreat':
      rewards = [{ kind: 'trophies', delta: -20 }];
      break;
    case 'conquest':
      rewards = [
        { kind: 'star', generalId: 'warden', star: 1 },
        { kind: 'amber', amount: 200 },
        { kind: 'star', generalId: 'warden', star: 2 },
        { kind: 'dust', amount: 100 },
        { kind: 'star', generalId: 'warden', star: 3 },
        { kind: 'capsule', capsuleId: 'cap-mid-5' },
        { kind: 'title', title: 'conqueror' },
      ];
      break;
  }
  return {
    input,
    rewards,
    replayIndex: 0,
    request:
      which === 'conquest'
        ? { mode: 'conquest', general: 'warden' }
        : path
          ? { mode: 'warPath', level: path, difficulty: 'normal' }
          : which === 'player'
            ? { mode: 'ladder', format: 'short', online: true }
            : { mode: 'ladder', format: last ? 'last' : 'standard' },
  };
}

export function fixturePause(which: 'early' | 'late' | 'skirmish' | 'tutorial'): PauseInfo {
  return {
    mode: which === 'skirmish' ? 'skirmish' : which === 'tutorial' ? 'tutorial' : 'ladder',
    scouted: which === 'early' || which === 'tutorial' ? [] : ['footman', 'longbowman', 'crossbow_nest', 'pikeman', 'arrow_storm'],
    clockMs: which === 'early' ? 42000 : 187000,
    // Retreat is open from the start (owner decision 2026-10-07); the training match has none.
    canRetreat: which !== 'tutorial',
    retreatAfterMs: which === 'tutorial' ? null : 0,
  };
}

/**
 * The match story of a 5:33 war lost from ahead, for the Result's ledger card: the ink on both sides of the lane, a
 * pennant at the very end, a coin low on the chart and the short line under it (every part the card can hold).
 */
export function fixtureStory(won: boolean): LedgerStory {
  const at = Array.from({ length: 34 }, (_, i) => (i + 1) * 9_800);
  const sign = won ? -1 : 1;
  const lead = at.map((_, i) => sign * Math.round(i < 12 ? 60 + 90 * Math.sin(i / 2) : i < 24 ? 40 - (i - 12) * 22 : -230 - (i - 24) * 95));
  const gap = at.map((_, i) => sign * (i < 27 ? 150 * i : 4_000 - (i - 27) * 2_000));
  const me: Side = won ? 1 : 0;
  return {
    side: 0,
    winner: won ? 0 : 1,
    durationMs: 333_200,
    armyLead: lead,
    armyShown: lead,
    armyAheadMs: won ? [180_000, 90_000] : [90_000, 180_000],
    baseGap: gap,
    sampleMs: 9_800,
    frameMs: at,
    markers: [{ kind: 'lastStand', side: me, atMs: 331_000 }],
    ageSteps: [[{ atMs: 0, age: 'stone' }], [{ atMs: 0, age: 'stone' }]],
    evolveGapMs: null,
    tradeGold: [1_850, 2_240],
    turningPoint: { atMs: 284_000, leader: won ? 0 : 1, by: 'comeback', decisiveMs: 49_000, levelMs: 296_000, lowBp: 1_900, moment: { kind: 'none' } },
    leadChanges: [{ atMs: 20_000, side: me }, { atMs: 190_000, side: won ? 0 : 1 }],
    endReason: 'base',
    idle: { ms: 0, peakGold: 0 },
    economy: [],
    rope: [null, null],
  };
}

/** A replay ring (newest first) for the Profile history. */
export function fixtureReplays(content: Content, count: number): ReplayDoc[] {
  const names = [
    'Captain Kettle',
    `${content.names.aiPrefix}Brakka Stonejaw`,
    'Mama Moss',
    `${content.names.aiPrefix}Ula Ironhide`,
    'Pip Quickstep',
  ];
  const formats: FormatId[] = ['short', 'standard', 'full'];
  return Array.from({ length: count }, (_, i) => {
    const winner = i % 5 === 3 ? null : i % 3 === 1 ? 1 : 0;
    // Every fourth match is a ranked Ladder match, its bot shown as an online player (owner decision 2026-10-07).
    const online = i % 4 === 2;
    const foe = online ? { ...side(FIXTURE_PLAYER.name, true), online: FIXTURE_PLAYER } : side(names[i % names.length]!, true);
    return {
      v: 1,
      simVersion: 'fixture',
      contentHash: i === count - 1 && count > 5 ? 'older-content' : content.hash,
      seed: 1000 + i,
      format: formats[i % 3]!,
      sides: [side('You', false), foe],
      modifiers: [],
      training: null,
      commands: [],
      result: { winner, reason: winner === null ? 'finalBell' : 'baseDestroyed', tick: 3600 + i * 431, baseHpBp: [5000, 0] },
      finalHash: 0,
      hashes: [],
    } satisfies ReplayDoc;
  });
}
