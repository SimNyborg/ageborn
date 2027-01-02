// The drop-2 tells as staged battles: format, each side's cards, and the event that marks the beat.
export const SHOTS = [
  { id: 'burn', sheet: 'showpieces', age: 'medieval', format: 'w1.medieval', you: ['lindworm', 'footman', 'longbowman'], ai: ['greatsword_knight', 'crossbowman', 'footman'], beat: 'burn', side: 1, script: { order: [1, 0, 2, 1] } },
  { id: 'overrun', sheet: 'showpieces', age: 'stone', format: 'w1.stone', you: ['mammoth_matriarch', 'bonker', 'pebbler'], ai: ['bonker', 'pebbler', 'hunting_wolves'], beat: 'trampled', side: 1 },
  { id: 'rampage', sheet: 'showpieces', age: 'bronze', format: 'w1.bronze', you: ['hydra', 'hoplite', 'javelineer'], ai: ['javelineer', 'rhodian_slingers', 'hoplite'], beat: 'rampage2', side: 0, script: { order: [1, 0, 2, 1, 0] } },
  { id: 'backstep', sheet: 'gunpowder', age: 'gunpowder', format: 'w1.gunpowder', you: ['voltigeurs', 'fusilier'], ai: ['corsair', 'highlander'], beat: 'backstep', side: 0 },
  { id: 'firingLine', sheet: 'gunpowder', age: 'gunpowder', format: 'w1.gunpowder', you: ['fusilier', 'corsair'], ai: ['corsair', 'grenadier', 'highlander'], beat: 'formed.firingLine', side: 0 },
  { id: 'square', sheet: 'gunpowder', age: 'gunpowder', format: 'w1.gunpowder', you: ['fusilier', 'corsair'], ai: ['cuirassier', 'corsair'], beat: 'formed.square', side: 0, script: { order: [0, 0, 1, 0, 0], hold: 700 } },
  { id: 'momentumG', sheet: 'gunpowder', age: 'gunpowder', format: 'w1.gunpowder', you: ['cuirassier', 'fusilier', 'corsair'], ai: ['fusilier', 'corsair', 'grenadier'], beat: 'chargeHit', side: 0 },
  { id: 'focus', sheet: 'industrial', age: 'industrial', format: 'w1.industrial', you: ['steam_driller', 'iron_mantlet', 'riveter'], ai: ['steam_golem', 'riveter', 'armoured_car'], beat: 'focus4', side: 0 },
  { id: 'tunnel', sheet: 'industrial', age: 'industrial', format: 'w1.industrial', you: ['sapper', 'riveter', 'carbineer'], ai: ['carbineer', 'riveter', 'coal_miners'], beat: 'tunnel.surfacing', side: 0, anyX: true, script: { order: [1, 0, 2, 0] } },
  { id: 'tunnelMine', sheet: 'industrial', age: 'industrial', format: 'w1.industrial', you: ['riveter', 'carbineer', 'coal_miners'], ai: ['sapper', 'riveter', 'carbineer'], beat: 'tunnel.surfacing', side: 1, anyX: true },
  { id: 'spotting', sheet: 'industrial', age: 'industrial', format: 'w1.industrial', you: ['flare_spotter', 'trench_mortar', 'iron_mantlet'], ai: ['carbineer', 'riveter', 'bomb_bowler'], beat: 'spotted', side: 0, script: { order: [2, 0, 1, 1, 2, 1] } },
  { id: 'firingLineI', sheet: 'industrial', age: 'industrial', format: 'w1.industrial', you: ['carbineer', 'riveter'], ai: ['riveter', 'bomb_bowler', 'coal_miners'], beat: 'formed.firingLine', side: 0 },
  { id: 'phalanxI', sheet: 'industrial', age: 'industrial', format: 'w1.industrial', you: ['iron_mantlet', 'steam_driller', 'carbineer'], ai: ['riveter', 'carbineer', 'steam_golem'], beat: 'formed.phalanx', side: 0 },
  { id: 'wedgeI', sheet: 'industrial', age: 'industrial', format: 'w1.industrial', you: ['steam_golem'], ai: ['carbineer', 'riveter', 'bomb_bowler'], beat: 'formed.wedge', side: 0 },
  { id: 'warCryG', sheet: 'gunpowder', age: 'gunpowder', format: 'w1.gunpowder', you: ['grand_marshal', 'corsair', 'fusilier'], ai: ['corsair', 'fusilier', 'grenadier'], beat: 'ability.periodicShieldAura', side: 0, script: { order: [1, 2, 0, 1, 2] } },
  { id: 'wallI', sheet: 'industrial', age: 'industrial', format: 'w1.industrial', you: ['iron_mantlet', 'carbineer'], ai: ['carbineer', 'harpoon_gunner', 'riveter'], beat: 'formed.shieldWall', side: 0 },
  { id: 'glanceI', sheet: 'industrial', age: 'industrial', format: 'w1.industrial', you: ['iron_mantlet', 'carbineer'], ai: ['carbineer', 'harpoon_gunner', 'riveter'], beat: 'glanced', side: 0 },
  { id: 'shoveI', sheet: 'industrial', age: 'industrial', format: 'w1.industrial', you: ['steam_tractor', 'carbineer'], ai: ['steam_driller', 'carbineer', 'riveter'], beat: 'spoiled', side: 1 },
];

/** The picked beat of each shot (seed scan on the dev server, Kettle at Easy): seed, beat tick, lane x, frames after. */
export const PICKS = {
  burn: { seed: 2, tick: 1349, x: 759, after: 10 },
  overrun: { seed: 7, tick: 1823, x: 396, after: 3 },
  rampage: { seed: 5, tick: 1443, x: 408, after: 4 },
  backstep: { seed: 1, tick: 276, x: 820, after: 3 },
  firingLine: { seed: 2, tick: 323, x: 755, after: 16 },
  square: { seed: 6, tick: 837, x: 700, after: 14 },
  momentumG: { seed: 4, tick: 578, x: 304, after: 5 },
  focus: { seed: 3, tick: 1110, x: 904, after: 6 },
  tunnelUnder: { shot: 'tunnel', seed: 1, tick: 713, x: null, after: -40, follow: 'sapper' },
  tunnel: { seed: 1, tick: 713, x: 1900, after: 15 },
  tunnelMine: { seed: 4, tick: 959, x: 160, after: 8 },
  spotting: { seed: 1, tick: 381, x: 600, after: 5 },
  firingLineI: { seed: 2, tick: 320, x: 743, after: 16 },
  phalanxI: { seed: 8, tick: 1049, x: 724, after: 10 },
  wedgeI: { seed: 1, tick: 1125, x: 482, after: 5 },
};

/** DROP2-PLAY-REVIEW: the three drop-1 rules on drop-2 bodies that missed the matrix (re-scanned on f3e0b07c). */
export const PICKS_PLAY = {
  warCryG: { seed: 1, tick: 1399, x: 721, after: 3 },
  wallI: { seed: 1, tick: 316, x: 950, after: 4 },
  glanceI: { seed: 1, tick: 323, x: 950, after: 1 },
  shoveI: { seed: 6, tick: 899, x: 684, after: 1 },
};
