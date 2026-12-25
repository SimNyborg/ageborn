/**
 * War Council III and the turret paths (queue item 12 prototype; `docs/design-history/item12-upgrade-paths.md`,
 * Option C with the addendum of 2026-12-24, section A.4). Data only: the overlay `src/content/upgradePaths.ts` puts
 * these tables in place of the live War Council when the `upgradePaths` switch is on; the live game never reads them.
 *
 * Changes against the live table (`raw/research.ts`):
 * - every line reaches rank III; Ranged gets its rank II, Command its ranks II and III;
 * - Defences becomes the base's line (Watchtowers / Thick Walls, Engineers / Sally Port, Keep Walls / Bastion); its
 *   turret stat picks (Quick Loaders, Arsenal) move onto every turret's own path (`turretPaths` below);
 * - every line costs 125 / 250 / 400 (live: 150 / 300 / 450-500).
 *
 * The owner's rules (2026-12-24): troop picks belong to the class (Epics and Legendaries count in their base role's
 * class) and apply to troops trained after they complete; turret, base and gold picks apply at once.
 *
 * Units: gold, ms, lu and bp, like the other raw tables.
 */
import type { ResearchAiHint, ResearchClass, ResearchEffect, ResearchPickDef, ResearchRules, ResearchTrack, TurretPathBotOptions, TurretPathRules } from '@/contracts/content';
import { research as live } from './research';

function pick(track: ResearchTrack, group: ResearchClass | null, rank: 1 | 2 | 3, side: 0 | 1, slug: string, aiHint: ResearchAiHint, effects: ResearchEffect[]): ResearchPickDef {
  const id = group ? `${track}.${group}.${slug}` : `${track}.${slug}`;
  return { id, track, group, rank, pick: side, effects, aiHint, nameKey: `research.${id}.name`, descKey: `research.${id}.desc` };
}

/** A live pick kept as it is (same id, effects, hint and strings). */
function kept(id: string): ResearchPickDef {
  const p = live.picks.find((q) => q.id === id);
  if (!p) throw new Error(`upgradePaths: live research pick ${id} is missing`);
  return p;
}

/** Troops: the live ranks I-II, Ranged II and every rank III (addendum A.4). */
const troops: ResearchPickDef[] = [
  // Infantry
  kept('troops.infantry.weapons'),
  kept('troops.infantry.mail'),
  kept('troops.infantry.shield_wall'),
  kept('troops.infantry.rush'),
  pick('troops', 'infantry', 3, 0, 'veterans', 'push', [{ kind: 'veteran', perKillBp: 800, maxStacks: 3 }]),
  pick('troops', 'infantry', 3, 1, 'phalanx', 'vsHeavy', [{ kind: 'brace' }]),
  // Ranged
  kept('troops.ranged.weapons'),
  kept('troops.ranged.long_draw'),
  pick('troops', 'ranged', 2, 0, 'fire_arrows', 'vsSwarm', [{ kind: 'burn', magnitudeBp: 1500, durationMs: 3000 }]),
  pick('troops', 'ranged', 2, 1, 'pierce', 'busy', [{ kind: 'pierce', radius: 40, bp: 5000 }]),
  pick('troops', 'ranged', 3, 0, 'marksmen', 'vsHeavy', [{ kind: 'damageVs', tags: ['armored'], bp: 2500 }]),
  pick('troops', 'ranged', 3, 1, 'quick_nock', 'vsSwarm', [{ kind: 'unitStat', stat: 'attackSpeed', bp: 1800 }]),
  // Heavy
  kept('troops.heavy.plating'),
  kept('troops.heavy.weapons'),
  kept('troops.heavy.trample'),
  kept('troops.heavy.bulwark'),
  pick('troops', 'heavy', 3, 0, 'juggernaut', 'vsHeavy', [{ kind: 'kbImmune' }]),
  pick('troops', 'heavy', 3, 1, 'breaker', 'push', [{ kind: 'vsStructures', bp: 2500 }]),
  // Anti-heavy (the `antiArmor` class)
  kept('troops.antiArmor.hunters'),
  kept('troops.antiArmor.lightfoot'),
  kept('troops.antiArmor.ambush'),
  kept('troops.antiArmor.skirmish'),
  pick('troops', 'antiArmor', 3, 0, 'tank_killers', 'vsHeavy', [{ kind: 'damageVs2', tags: ['mech'], bp: 2000 }]),
  pick('troops', 'antiArmor', 3, 1, 'harriers', 'busy', [{ kind: 'unitStat', stat: 'attackSpeed', bp: 1500 }]),
  // Support
  kept('troops.support.field_care'),
  kept('troops.support.mail'),
  kept('troops.support.war_drums'),
  kept('troops.support.rally'),
  pick('troops', 'support', 3, 0, 'miracle', 'busy', [{ kind: 'revive', radius: 160, hpBp: 3000 }]),
  pick('troops', 'support', 3, 1, 'banners', 'push', [{ kind: 'auraRadius', bp: 5000 }]),
];

/** Defences: the base's line. Range stays at rank I only (A18.5.3); turret stats live on the turret paths. */
const defences: ResearchPickDef[] = [
  kept('defences.watchtowers'),
  pick('defences', null, 1, 1, 'thick_walls', 'defend', [{ kind: 'baseHp', bp: 600 }]),
  kept('defences.engineers'),
  pick('defences', null, 2, 1, 'sally_port', 'push', [{ kind: 'sallyPort', spawnLu: 60, holdMinLu: 380 }]),
  pick('defences', null, 3, 0, 'keep_walls', 'defend', [{ kind: 'baseHp', bp: 1000 }]),
  pick('defences', null, 3, 1, 'bastion', 'defend', [{ kind: 'spawnBuffBelow', belowBp: 5000, damageBp: 1000 }]),
];

/** Economy: income is never doubled by Overdrive and never touches the Mint's gold (item 42). */
const economy: ResearchPickDef[] = [
  kept('economy.granary'),
  kept('economy.forage'),
  kept('economy.market'),
  kept('economy.bounty_hunters'),
  pick('economy', null, 3, 0, 'guildhall', 'quiet', [
    { kind: 'income', milliGoldPerSec: 2500 },
    { kind: 'queue', delta: -1 },
  ]),
  pick('economy', null, 3, 1, 'levy', 'busy', [
    { kind: 'unitCost', rarity: 'common', bp: 1200 },
    { kind: 'upkeep', milliGoldPerSec: -1000 },
  ]),
];

/** Command: Survey Corps is replaced by Standing Orders (addendum A.4). */
const command: ResearchPickDef[] = [
  kept('command.signal_fires'),
  kept('command.war_horns'),
  pick('command', null, 2, 0, 'standing_orders', 'power', [{ kind: 'powerControl', bp: 2000 }]),
  pick('command', null, 2, 1, 'master_gunners', 'power', [{ kind: 'powerDamage', bp: 1200 }]),
  pick('command', null, 3, 0, 'quartermasters', 'power', [{ kind: 'powerCost', bp: 2000 }]),
  pick('command', null, 3, 1, 'last_stand_drill', 'defend', [{ kind: 'lastStandDrill', thresholdBp: 3500, damageBp: 2000 }]),
];

/**
 * The War Council III table (48 picks). Times, cancel and underdog stay as live. The window table opens rank III one
 * age later than live in Standard and Full War (positions 4 and 5; turret rank III follows it): phase 4's lever for
 * the Full War's length and Final Bells (addendum A.7, "Measured in phase 4"). Short War keeps it at its last age.
 */
export const councilThree: ResearchRules = {
  ...live,
  picks: [...economy, ...defences, ...troops, ...command],
  cost: { troops: [125, 250, 400], defences: [125, 250, 400], economy: [125, 250, 400], command: [125, 250, 400] },
  unlockAt: { ...live.unlockAt, '5': [0, 1, 4], '7': [0, 2, 5] },
};

/** The turret path (addendum A.4): Reinforced, Drilled Crew, then Heavy Shot or Tar Shot. */
export const turretPaths: TurretPathRules = {
  cost: [100, 175, 250],
  refitMs: 1000,
  damageBp: 2000,
  attackSpeedBp: 2000,
  branches: [
    {
      id: 'heavy_shot',
      vsTags: ['armored', 'mech'],
      vsModBp: 15000,
      nameKey: 'paths.turret.heavy_shot.name',
      descKey: 'paths.turret.heavy_shot.desc',
      visualId: 'turret.path.heavy',
    },
    {
      id: 'tar_shot',
      snare: { bp: 2500, durationMs: 1500, legendaryBp: 5000 },
      nameKey: 'paths.turret.tar_shot.name',
      descKey: 'paths.turret.tar_shot.desc',
      visualId: 'turret.path.tar',
    },
  ],
  sellRefundBp: 5000,
  rankNameKeys: ['paths.turret.reinforced.name', 'paths.turret.drilled.name'],
  rankDescKeys: ['paths.turret.reinforced.desc', 'paths.turret.drilled.desc'],
};

/**
 * The gate 2 proposals for the owner (addendum A.7, phase 4): the bots' upgrade share is about 1 coin in 5, the owner
 * asked for about 1 in 4, and no price moves it. Each is an AI option the overlay can carry (`withUpgradePaths(c,
 * 'calm')`, `sim-cli --upgrades 1 --upgrades-bot calm`); the default overlay carries neither.
 * - `calm`: (a) the bots also rank a turret in calm moments, when no enemy is on their half and the gold is spare.
 * - `gap`: (b) the bots start research sooner after the last one (the tier's gap times this share).
 */
export const UPGRADE_BOT_OPTIONS = {
  calm: { calmRankBp: 9000 },
  gap: { researchGapBp: 5500 },
} as const satisfies Record<string, TurretPathBotOptions>;

export type UpgradeBotOption = keyof typeof UPGRADE_BOT_OPTIONS;

