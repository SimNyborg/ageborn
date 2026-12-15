/**
 * The Card Album's numbers (owner request 2026-09-30, "a long scroll like a Pokedex"; ui-plan 4.3):
 * every troop, turret and power card has a fixed album number, No. = its place in this list. The
 * numbers are part of the collection's identity and never change: a card added later is appended at
 * the end (it gets the next free number and is still shown under its own age), and a retired card
 * keeps its entry (the album skips ids content no longer has), so no number is ever reused. A content
 * test checks that every card has exactly one number.
 */
import type { CardId } from '@/contracts';
import { overlaysUpTo } from './raw/signatures';

export const ALBUM: readonly CardId[] = [
  // stone
  'bonker', // 1
  'pebbler', // 2
  'tuskback', // 3
  'spear_hunter', // 4
  'drum_shaman', // 5
  'sabertooth', // 6
  'mammoth_matriarch', // 7
  'rock_tosser', // 8
  'angry_beehive', // 9
  'log_roller', // 10
  'grumpy_toad', // 11
  'rockslide', // 12
  'stampede', // 13
  'meteor_shower', // 14
  'sticky_tar', // 15
  'hunt_cry', // 16
  'hunters_spear', // 17
  // bronze
  'hoplite', // 18
  'javelineer', // 19
  'war_chariot', // 20
  'phalangite', // 21
  'standard_bearer', // 22
  'scorpion', // 23
  'bronze_colossus', // 24
  'archer_tower', // 25
  'sun_mirror', // 26
  'onager', // 27
  'gorgon_bust', // 28
  'tidal_wave', // 29
  'chariot_rush', // 30
  'zeus_bolts', // 31
  'medusa_gaze', // 32
  'aegis', // 33
  'apollo_arrow', // 34
  // medieval
  'footman', // 35
  'longbowman', // 36
  'destrier_knight', // 37
  'pikeman', // 38
  'friar', // 39
  'battering_ram', // 40
  'ursa_paladin', // 41
  'crossbow_nest', // 42
  'pitch_cauldron', // 43
  'trebuchet', // 44
  'honk_ballista', // 45
  'arrow_storm', // 46
  'knights_charge', // 47
  'caltrops', // 48
  'boiling_oil', // 49
  'royal_decree', // 50
  'undermine', // 51
  // gunpowder
  'corsair', // 52
  'fusilier', // 53
  'cuirassier', // 54
  'grenadier', // 55
  'field_surgeon', // 56
  'bronze_cannon', // 57
  'balloon_admiral', // 58
  'swivel_gun', // 59
  'grapeshot_gun', // 60
  'congreve_rack', // 61
  'chainshot_cannon', // 62
  'volley_fire', // 63
  'smoke_screen', // 64
  'broadside', // 65
  'boarding_nets', // 66
  'horse_artillery', // 67
  'sharpshooter', // 68
  // industrial
  'riveter', // 69
  'carbineer', // 70
  'steam_golem', // 71
  'harpoon_gunner', // 72
  'flare_spotter', // 73
  'sapper', // 74
  'land_dreadnought', // 75
  'gatling_gun', // 76
  'mortar_pit', // 77
  'boiler_mortar', // 78
  'tesla_tower', // 79
  'gun_line', // 80
  'iron_horse', // 81
  'zeppelin_raid', // 82
  'barbed_wire', // 83
  'railway_gun', // 84
  'field_hospital', // 85
  // modern
  'trench_raider', // 86
  'rifleman', // 87
  'tankette', // 88
  'bazooka_trooper', // 89
  'radio_operator', // 90
  'gyrocopter', // 91
  'behemoth_tank', // 92
  'mg_nest', // 93
  'flak_gun', // 94
  'howitzer', // 95
  'searchlight_sniper', // 96
  'strafing_run', // 97
  'paratroopers', // 98
  'carpet_bomber', // 99
  'aa_screen', // 100
  'tank_rush', // 101
  'sniper_team', // 102
  // future
  'photon_knight', // 103
  'pulse_trooper', // 104
  'walker_mech', // 105
  'rail_gunner', // 106
  'repair_drone', // 107
  'emp_saboteur', // 108
  'chrono_titan', // 109
  'pulse_laser', // 110
  'arc_coil', // 111
  'plasma_mortar', // 112
  'gravity_well', // 113
  'orbital_lance', // 114
  'drone_swarm', // 115
  'point_defense', // 116
  'stasis_field', // 117
  'nanite_surge', // 118
  'emp_blackout', // 119
  // cosmic
  'star_legionnaire', // 120
  'ion_ranger', // 121
  'hover_tank', // 122
  'graviton_halberdier', // 123
  'starwarden', // 124
  'warp_stalker', // 125
  'mothership', // 126
  'ion_turret', // 127
  'starburst_gun', // 128
  'starfall_battery', // 129
  'tachyon_lance', // 130
  'starfall', // 131
  'comet_run', // 132
  'singularity', // 133
  'solar_flare', // 134
  'warp_strike', // 135
  'ion_cannon', // 136
  // X0: the 32 original forts (A16.14.4), numbered after No. 136 in age order
  // forts: stone
  'palisade', // 137
  'sling_perch', // 138
  'war_camp', // 139
  'spike_pit', // 140
  // forts: bronze
  'cyclopean_wall', // 141
  'pyrgos_tower', // 142
  'muster_tents', // 143
  'hidden_stakes', // 144
  // forts: medieval
  'shield_barricade', // 145
  'longbow_tower', // 146
  'levy_camp', // 147
  'wolf_pits', // 148
  // forts: gunpowder
  'gabion_wall', // 149
  'musket_redoubt', // 150
  'militia_muster', // 151
  'powder_keg', // 152
  // forts: industrial
  'trench_parapet', // 153
  'sniper_nest', // 154
  'recruiting_depot', // 155
  'tripwire_charge', // 156
  // forts: modern
  'sandbag_bunker', // 157
  'pillbox', // 158
  'forward_base', // 159
  'minefield', // 160
  // forts: future
  'hardlight_barrier', // 161
  'sentry_pylon', // 162
  'clone_bay', // 163
  'grav_mire', // 164
  // forts: cosmic
  'void_rampart', // 165
  'ion_spire', // 166
  'warp_barracks', // 167
  'void_mine', // 168
  // W1 Stone wave (2026-10-02): troops, turrets, powers and forts in build order
  'hunting_wolves', // 169
  'hide_shield', // 170
  'torch_runner', // 171
  'bolas_thrower', // 172
  'woolly_rhino', // 173
  'atlatl_thrower', // 174
  'boulder_hurler', // 175
  'herbalist', // 176
  'pelt_rager', // 177
  'beast_caller', // 178
  'cave_bear', // 179
  'rockfall_shaman', // 180
  'elk_chieftain', // 181
  'quill_porcupine', // 182
  'sapling_sling', // 183
  'pebble_hail', // 184
  'tangle_vines', // 185
  'thorn_hedge', // 186
  'bone_watchtower', // 187
  // W2 Bronze wave (2026-10-03): troops, turrets, powers and forts in build order
  'shield_bearer', // 188
  'thracian_raider', // 189
  'rhodian_slingers', // 190
  'discus_thrower', // 191
  'war_elephant', // 192
  'cretan_archer', // 193
  'belly_bowman', // 194
  'aulos_piper', // 195
  'tragic_chorus', // 196
  'wooden_horse', // 197
  'amazon_rider', // 198
  'minotaur', // 199
  'hydra', // 200
  'net_caster', // 201
  'polybolos', // 202
  'sandstorm', // 203
  'charybdis', // 204
  'hoplon_line', // 205
  'slinger_camp', // 206
  // W3 Medieval wave (2026-10-03): troops, turrets, powers and forts in build order
  'squire_pair', // 207
  'flailman', // 208
  'brigand', // 209
  'crossbowman', // 210
  'greatsword_knight', // 211
  'yeoman_archer', // 212
  'warhammer_sergeant', // 213
  'herald', // 214
  'kennel_master', // 215
  'mangonel_cart', // 216
  'siege_belfry', // 217
  'alchemist', // 218
  'lindworm', // 219
  'springald', // 220
  'grapple_crane', // 221
  'longbow_volley', // 222
  'great_bell', // 223
  'bear_snares', // 224
  'crossbow_keep', // 225
  // W4 Gunpowder wave (2026-10-03): troops, turrets, powers and forts in build order
  'highlander', // 226
  'powder_monkey', // 227
  'voltigeurs', // 228
  'blunderbuss', // 229
  'dragoon', // 230
  'coehorn_crew', // 231
  'wall_gunner', // 232
  'drummer_boy', // 233
  'bagpiper', // 234
  'rocket_cart', // 235
  'hussar', // 236
  'mesmerist', // 237
  'grand_marshal', // 238
  'carronade', // 239
  'sea_mortar', // 240
  'rocket_volley', // 241
  'cannon_salute', // 242
  'cavalry_picket', // 243
  'fougasse', // 244
  // W5 Industrial wave (2026-10-03): troops, turrets, powers and forts in build order
  'coal_miners', // 245
  'iron_mantlet', // 246
  'dispatch_rider', // 247
  'bomb_bowler', // 248
  'steam_tractor', // 249
  'trench_mortar', // 250
  'steam_driller', // 251
  'bandmaster', // 252
  'clockwork_tinker', // 253
  'armoured_car', // 254
  'alpine_climber', // 255
  'spark_scientist', // 256
  'armoured_train', // 257
  'rivet_spitter', // 258
  'steam_hammer', // 259
  'shrapnel_shells', // 260
  'great_magnet', // 261
  'rail_barricade', // 262
  'tesla_pylon', // 263
  // W6 Modern wave (2026-10-03): troops, turrets, powers and forts in build order
  'commando', // 264
  'sandbag_carrier', // 265
  'smg_squad', // 266
  'rifle_grenadier', // 267
  'assault_gun', // 268
  'mortar_team', // 269
  'sticky_bomber', // 270
  'combat_medic', // 271
  'bulldog_sergeant', // 272
  'dive_bomber', // 273
  'bulldozer', // 274
  'ghillie_sniper', // 275
  'sky_fortress', // 276
  'anti_tank_gun', // 277
  'rocket_battery', // 278
  'creeping_barrage', // 279
  'concussion_shells', // 280
  'rifle_depot', // 281
  'wire_snare', // 282
  // W7 Future wave (2026-10-03): troops, turrets, powers and forts in build order
  'android_pair', // 283
  'barrier_trooper', // 284
  'hover_bike', // 285
  'needle_gunner', // 286
  'crab_mech', // 287
  'arc_lobber', // 288
  'plasma_lancer', // 289
  'overclock_engineer', // 290
  'holo_projector', // 291
  'jetpack_trooper', // 292
  'particle_cannon', // 293
  'overload_android', // 294
  'drone_carrier', // 295
  'cryo_pod', // 296
  'tractor_beam', // 297
  'target_painter', // 298
  'nano_mesh', // 299
  'skyguard_pylon', // 300
  'mech_bay', // 301
  // W8 Cosmic wave (2026-10-04): troops, turrets, powers and forts in build order
  'crystal_guard', // 302
  'void_skimmer', // 303
  'moonlings', // 304
  'nova_thrower', // 305
  'asteroid_golem', // 306
  'star_mortar', // 307
  'antimatter_rifler', // 308
  'bio_weaver', // 309
  'void_whisperer', // 310
  'star_fighter', // 311
  'swarm_matron', // 312
  'gravity_sage', // 313
  'star_leviathan', // 314
  'shard_spitter', // 315
  'event_horizon', // 316
  'meteor_drizzle', // 317
  'pulsar_pulse', // 318
  'star_bulwark', // 319
  'stardust_snare', // 320
];

/** Album number of every card (1-based), from {@link ALBUM}. */
export const ALBUM_NO: Readonly<Record<CardId, number>> = Object.freeze(Object.fromEntries(ALBUM.map((id, i) => [id, i + 1])));

/**
 * The album of a signature drop (DESIGN A18.17.13): {@link ALBUM} with the cards each drop up to `drop` appends
 * (drop 1: the Legion, No. 321). Drop 0 is {@link ALBUM} itself. Throws on a drop that is not defined.
 */
export function albumFor(drop: number): readonly CardId[] {
  const extra = overlaysUpTo(drop).flatMap((o) => o.album ?? []);
  return extra.length === 0 ? ALBUM : [...ALBUM, ...extra];
}

/** Album numbers of a signature drop's album ({@link albumFor}); drop 0 is {@link ALBUM_NO} itself. */
export function albumNoFor(drop: number): Readonly<Record<CardId, number>> {
  const list = albumFor(drop);
  return list === ALBUM ? ALBUM_NO : Object.freeze(Object.fromEntries(list.map((id, i) => [id, i + 1])));
}
