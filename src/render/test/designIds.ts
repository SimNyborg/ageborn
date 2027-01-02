/**
 * The effect and sound IDs from DESIGN A14.1 and A13 (with the merged A17.12 ids), copied verbatim so the render tests can check
 * that every ID the feel config and the event mapper use exists in the ID appendix.
 */
export const A14_EFFECT_IDS = new Set([
  // Instant and attack effects
  'fx.beam_laser', 'fx.beam_rail', 'fx.arc_chain', 'fx.tongue', 'fx.pitch_pour', 'fx.heal_beam',
  'fx.sun_beam', 'fx.gorgon_gaze', 'fx.tesla_arc', 'fx.beam_void', 'fx.beam_ion', 'fx.beam_tachyon',
  // Bronze wave (CONTENT_PLAN 5.2)
  'fx.note_pop', 'fx.wail_ring', 'fx.sandstorm', 'fx.whirlpool',
  // Medieval wave (CONTENT_PLAN 5.3)
  'fx.lindworm_breath', 'fx.grapple_hook', 'fx.longbow_volley', 'fx.arrow_thud', 'fx.great_bell',
  // Gunpowder wave (CONTENT_PLAN 5.4)
  'fx.blunderbuss_spray', 'fx.drum_boom', 'fx.pipe_drone', 'fx.mesmer_spiral', 'fx.rocket_volley', 'fx.rocket_pop', 'fx.cannon_salute',
  // Industrial wave (CONTENT_PLAN 5.5)
  'fx.coil_arc', 'fx.hammer_shock', 'fx.shrapnel_shells', 'fx.shrapnel_burst', 'fx.great_magnet',
  // Modern wave (CONTENT_PLAN 5.6)
  'fx.creeping_barrage', 'fx.barrage_burst', 'fx.concussion_shells',
  // Future wave (CONTENT_PLAN 5.7)
  'fx.zap_beam', 'fx.particle_beam', 'fx.tractor_beam', 'fx.target_paint', 'fx.nano_mesh',
  // Cosmic wave (CONTENT_PLAN 5.8)
  'fx.tendril_lash', 'fx.void_ripple', 'fx.song_wave', 'fx.horizon_pulse', 'fx.meteor_drizzle', 'fx.meteor_pop', 'fx.pulsar_pulse',
  // Hit and death effects
  'fx.spark_blunt', 'fx.spark_slash', 'fx.spark_pierce', 'fx.spark_bullet', 'fx.scorch_laser', 'fx.blast',
  'fx.spark_effective', 'fx.puff_resisted', 'fx.muzzle', 'fx.trail', 'fx.splash_ring', 'fx.explosion_s',
  'fx.explosion_m', 'fx.explosion_l', 'fx.dust_poof', 'fx.ko_stars', 'fx.coin', 'fx.xp_sparkle', 'fx.debris',
  // Status and ability effects
  'fx.heal_glyph', 'fx.shield_bubble', 'fx.mark_reticle', 'fx.gravity_swirl', 'fx.smoke_cloud', 'fx.emp_ring',
  'fx.time_ripple', 'fx.roar_ring', 'fx.call_marker', 'fx.dizzy', 'fx.legendary_aura',
  'fx.stomp_ring', 'fx.fuse_spark', 'fx.beacon_ring', 'fx.blink',
  // Power effects
  'fx.telegraph_zone', 'fx.aurochs', 'fx.meteor', 'fx.arrow_rain', 'fx.decree_glow', 'fx.cannonball_rain',
  'fx.plane_bomber', 'fx.parachute', 'fx.orbital_beam', 'fx.nanite_swarm',
  'fx.tidal_wave', 'fx.aegis_glow', 'fx.iron_horse', 'fx.zeppelin', 'fx.star_shard_rain', 'fx.warp_portal',
  // The power rework (A5.7): per-power effects, the shared cues and their parts (telegraph decorations,
  // sub-effects).
  'fx.rockslide', 'fx.sticky_tar', 'fx.hunt_cry', 'fx.reed_burst', 'fx.reed_mark', 'fx.spear_throw', 'fx.lightning_bolt', 'fx.medusa_gaze',
  'fx.chariot_rush', 'fx.golden_arrow', 'fx.caltrops', 'fx.boiling_oil', 'fx.knights_charge', 'fx.undermine',
  'fx.volley_fire', 'fx.boarding_nets', 'fx.horse_artillery', 'fx.sharpshot', 'fx.gun_line', 'fx.barbed_wire',
  'fx.railway_shell', 'fx.field_hospital', 'fx.strafing_run', 'fx.flak_burst', 'fx.tank_rush', 'fx.sniper_trace',
  'fx.point_defense', 'fx.stasis_dome', 'fx.drone_swarm', 'fx.emp_blackout', 'fx.singularity', 'fx.solar_flare',
  'fx.comet_run', 'fx.ion_cannon',
  // X0 Stone wave (CONTENT_PLAN 5.1)
  'fx.pebble_hail', 'fx.pebble_pop', 'fx.tangle_vines',
  'fx.field_zone', 'fx.target_lock', 'fx.turret_jammed', 'fx.power_cast_cue',
  'fx.tele_shadow', 'fx.tele_rumble', 'fx.tele_glint', 'fx.tele_gather', 'fx.storm_cloud', 'fx.dirt_blast',
  'fx.plasma_pop', 'fx.drone_cloud', 'fx.jammed_rubble', 'fx.tele_rally', 'fx.tele_sap', 'fx.tele_charge', 'fx.tele_flak',
  // Match effects
  'fx.evolve_pillar', 'fx.last_stand_wave', 'fx.overdrive_frame', 'fx.siege_vignette',
  // MVP pass (audit 2026-10-01): stance cues, slow and snare marks, Brace, research done, levy pennant
  'fx.stance_charge', 'fx.stance_hold', 'fx.stance_fallback', 'fx.status_slow', 'fx.status_snare', 'fx.brace_plant',
  'fx.research_done', 'fx.levy_marker',
  // Queue item 38 Phase A (combat feel, 2026-10-18; track U's recipes, DESIGN A14.1 in the phase's final pass)
  'fx.contact_spark', 'fx.land_dust', 'fx.clash_dust', 'fx.bits', 'fx.stuck', 'fx.ground_glow',
  // review A, S4: the clash's rings in the ground layer
  'fx.clash_ring',
  // Queue item 40 (visible battle damage, 2026-11-01): a step's burst, the emitters' particles, the fire catching, a mend
  'fx.dmg_burst', 'fx.dmg_smoke', 'fx.dmg_smoke_dark', 'fx.dmg_steam', 'fx.dmg_fire', 'fx.dmg_spark', 'fx.dmg_breath', 'fx.dmg_motes',
  'fx.dmg_ignite', 'fx.dmg_mend',
  // Queue items 51 and 52, signatures drop 1 (DESIGN A18.17.10, docs/signatures/PLAN.md section 6; track SIG-VIEW): the
  // tells of the families and formations, and the players of the formation glyphs and the state pips
  'fx.momentum_trail', 'fx.charge_hit', 'fx.cover_glance', 'fx.cover_arc', 'fx.hardened_clink', 'fx.shatter', 'fx.aim_line',
  'fx.shove_dust', 'fx.war_cry_ring', 'fx.raider_trail', 'fx.plunder_coins', 'fx.formation_band', 'fx.shield_glance',
  'fx.tortoise_lock', 'fx.formation_glyph', 'fx.state_icon',
  // F1-VIEW: the stagger's daze over a staggered troop's head , a spoiled swing's fizzle (drop 1's shovers) and the Cover zone
  'fx.stagger_daze', 'fx.swing_fizzle', 'fx.cover_zone',
  // Signatures drop 2 (DESIGN A18.17.17, docs/signatures/PLAN-2.md 6.4; track VIEW-2): Burn, Focus, Backstep, Tunnel,
  // Overrun, Rampage and Spotting
  'fx.burn', 'fx.burn_tick', 'fx.focus_heat', 'fx.backstep_dust', 'fx.tunnel_burst', 'fx.tunnel_mound', 'fx.tunnel_trail',
  'fx.surface_crack', 'fx.trample', 'fx.rampage', 'fx.spot_mark',
  // Signatures drop 3 (DESIGN A18.17.18, docs/signatures/PLAN-3.md 6.6; track VIEW-3): Fuse, Dive, the hardlight Cover
  // and the EMP switch, the Sandbag's glance and the primed glint
  'fx.fuse_charge', 'fx.fuse_blast', 'fx.fuse_dud', 'fx.fuse_hand', 'fx.dive_shadow', 'fx.strafe_line', 'fx.dive_bomb',
  'fx.strafe_stitch', 'fx.dive_spoiled', 'fx.hardlight_glance', 'fx.sand_glance', 'fx.hardlight_panel', 'fx.hardlight_off',
  'fx.hardlight_dead', 'fx.hardlight_on', 'fx.emp_switch', 'fx.primed', 'fx.overrun_kick', 'fx.mend', 'fx.geode_burst', 'fx.geode_cracks', 'fx.pulse_ring', 'fx.pulse_tint', 'fx.ring_pull', 'fx.stagger_splash', 'fx.star_land',
]);

const AGES = ['stone', 'bronze', 'medieval', 'gunpowder', 'industrial', 'modern', 'future', 'cosmic'];

/** The power sounds added by the Age Power rework (A2.9, A5.7; DESIGN A13 "Powers" row). */
const REWORK_POWER_SOUND_IDS = [
  'pw_rockslide', 'pw_tar', 'pw_huntcry', 'pw_spear', 'pw_chariots', 'pw_bolts', 'pw_apollo', 'pw_gaze',
  'pw_knights', 'pw_caltrops', 'pw_undermine', 'pw_oil', 'pw_volley', 'pw_nets', 'pw_sharpshooter', 'pw_horse_art',
  'pw_gunline', 'pw_wire', 'pw_flak', 'pw_hospital', 'pw_strafe', 'pw_emp', 'pw_sniper', 'pw_tanks',
  'pw_drones', 'pw_stasis', 'pw_pdg', 'pw_railgun', 'pw_comet', 'pw_flare', 'pw_ion', 'pw_singularity',
  'power_cast', 'power_lock', 'turret_jammed',
];

/** Sound ids added by A17 (docs/design-lane-ages.md, A17.12). */
const A17_SOUND_IDS = [
  'shot_javelin', 'shot_scorpion', 'stomp_colossus', 'mirror_beam', 'gorgon_gaze', 'shot_carbine', 'shot_harpoon',
  'flare_pop', 'fuse_hiss', 'shot_gatling', 'tesla_zap', 'shot_ion', 'shot_void', 'shot_starburst', 'shot_tachyon',
  'blink_warp', 'drone_launch', 'pw_wave', 'pw_aegis', 'pw_iron_horse', 'pw_zeppelin', 'pw_starfall', 'pw_warp', 'alert_base',
];

/** Fort sounds (A16.14.8, A13). */
const FORT_SOUND_IDS = [
  'fort_place', 'fort_build', 'fort_complete', 'fort_hit_wood', 'fort_hit_stone', 'fort_hit_metal', 'fort_hit_energy', 'fort_crumble', 'fort_collapse', 'fort_decay', 'trap_arm', 'trap_snap', 'trap_blast', 'camp_horn', 'levy_spawn', 'fort_denied',
];

/** MVP pass sounds (audio audit 2026-10-01; DESIGN A13 "MVP pass" row). */
const MVP_SOUND_IDS = [
  'ui_sheet', 'ui_pop', 'ui_whoosh', 'ui_stamp', 'card_lift', 'card_place', 'star_stamp', 'path_draw', 'node_drop', 'region_open', 'ui_unlock', 'reward_fly',
  'council_open', 'council_pick', 'vs_slam', 'sundial_claim', 'glyph_light',
  'stance_charge', 'stance_hold', 'stance_fallback', 'research_done', 'alert_heavy', 'hit_armor_crack', 'brace_clank', 'thunder', 'escalate_horn', 'crumble_pulse',
  'fort_build_energy', 'camp_warp', 'levy_warp', 'trap_blast_energy',
];

/** The base collapse (A11 Bases, A12, A13; 2026-10-08). */
const COLLAPSE_SOUND_IDS = [
  'base_doom_rumble', 'base_break_stone', 'base_break_iron', 'base_break_concrete', 'base_break_energy',
  'base_debris_stone', 'base_debris_iron', 'base_debris_concrete', 'base_debris_energy', 'base_settle_thud',
];

/** Bronze wave sounds (CONTENT_PLAN 5.2). */
const BRONZE_WAVE_SOUND_IDS = [
  'kopis_hack', 'rhomphaia_cut', 'shot_discus', 'trunk_lash', 'shot_belly_bow', 'aulos_note', 'chorus_wail', 'horse_ram',
  'sagaris_sweep', 'labrys_chop', 'hydra_bite', 'net_cast', 'shot_polybolos', 'pw_sandstorm', 'pw_whirlpool',
];

/** Medieval wave sounds (CONTENT_PLAN 5.3). */
const MEDIEVAL_WAVE_SOUND_IDS = [
  'squire_jab', 'flail_smash', 'dagger_stab', 'shot_windlass', 'greatsword_sweep', 'shot_longbow', 'hammer_clang',
  'trumpet_toot', 'whip_crack', 'shot_mangonel', 'drawbridge_slam', 'vial_toss', 'wyrm_breath', 'hound_bite',
  'shot_springald', 'crane_hook', 'pw_longbow', 'pw_bell',
];

/** Cosmic wave sounds (CONTENT_PLAN 5.8). */
const COSMIC_WAVE_SOUND_IDS = [
  'crystal_slam', 'board_kick', 'moon_spit', 'nova_lob', 'golem_uppercut', 'shot_star_mortar', 'shot_antimatter', 'tendril_flick',
  'void_whisper', 'shot_twin_laser', 'matron_spit', 'sage_orb', 'leviathan_song', 'swarm_bite', 'shot_shard', 'horizon_pulse',
  'pw_drizzle', 'pw_pulsar',
];

/**
 * Queue item 38 Phase A (combat feel, 2026-10-18): the sound pass's new ids (track S, `src/audio/sounds.ts`;
 * requests/S-to-B-sounds.md). DESIGN A13 gains a row for them in the final pass of the phase.
 */
const COMBAT38_SOUND_IDS = [
  'kill_accent', 'mat_armour', 'mat_wood', 'body_fall_s', 'body_fall_m', 'body_fall_l', 'die_bio_l', 'die_mech_l', 'clash_crash', 'leap_land', 'ambience_battle',
];

/** Queue item 40 (visible battle damage, 2026-11-01): a damage step's quiet material layers and the fire catching. */
const DAMAGE40_SOUND_IDS = ['dmg_rip', 'dmg_clank', 'dmg_splinter', 'dmg_crunch', 'dmg_zap', 'dmg_ignite'];

/** Signatures drop 1 (F1-AUDIO, 2026-12-23; `SIGNATURE_SOUND_IDS` in `src/audio/sounds.ts`, the A13 row "Signatures drop 1"). */
const SIGNATURES1_SOUND_IDS = [
  'charge_rise', 'charge_rise_stone', 'charge_rise_bronze', 'shield_glance', 'armour_clink', 'shield_shatter', 'aim_draw',
  'warcry_horn', 'warcry_tune', 'warcry_fanfare', 'raid_dash', 'plunder_coins', 'plunder_loss', 'shield_lock', 'pike_set',
  'stagger_thud', 'legion_lock', 'legion_glance', 'legion_break', 'gladius_thrust',
];

/** Signatures drop 2 (AUDIO-2; `SIGNATURE2_SOUND_IDS` in `src/audio/sounds.ts`, the A13 row "Signatures drop 2"). */
const SIGNATURES2_SOUND_IDS = [
  'burn_ignite', 'burn_crackle', 'focus_drill', 'backstep_hop', 'sapper_dig', 'tunnel_rumble', 'surface_crack', 'sapper_burst',
  'overrun_trample', 'rampage_roar', 'spot_flare', 'line_present', 'square_form', 'warcry_forward', 'charge_rise_industrial',
  'armour_ping', 'glance_ricochet', 'aim_cock', 'raid_dash_motor', 'shield_shatter_metal',
];

/** The menus' reward moments and the Mint's own (UI-SOUNDS; the A13 rows "Reward moments" and "The Mint"). */
const UI_SOUNDS_SOUND_IDS = ['rank_up', 'rank_top', 'frame_on', 'mark_arrive', 'mint_payout', 'mint_close', 'mint_collapse'];
/** Item 55 audit 2, P7 (AUDIO, 2026-12-25): the machines' and energy blades' swings (audio-5) and the era ambience (AA-6). */
const P7_SOUND_IDS = [
  'swing_servo', 'swing_energy',
  // the era ambience (AA-6)
  'ambience_ancient', 'amb_ancient_horn', 'amb_ancient_cry', 'amb_ancient_drums',
  'ambience_powder', 'amb_powder_volley', 'amb_powder_cannon', 'amb_powder_fife',
  'ambience_machine', 'amb_machine_shell', 'amb_machine_whistle', 'amb_machine_engine',
  'ambience_future', 'amb_future_zap', 'amb_future_flyby', 'amb_future_pulse',
];

export const A13_SOUND_IDS = new Set([
  ...COMBAT38_SOUND_IDS,
  ...UI_SOUNDS_SOUND_IDS,
  ...P7_SOUND_IDS,
  ...SIGNATURES1_SOUND_IDS,
  ...SIGNATURES2_SOUND_IDS,
  ...DAMAGE40_SOUND_IDS,
  ...COSMIC_WAVE_SOUND_IDS,
  ...A17_SOUND_IDS,
  ...BRONZE_WAVE_SOUND_IDS,
  ...MEDIEVAL_WAVE_SOUND_IDS,
  ...MVP_SOUND_IDS,
  ...FORT_SOUND_IDS,
  ...COLLAPSE_SOUND_IDS,
  ...REWORK_POWER_SOUND_IDS,
  'ui_click', 'ui_hover', 'ui_deny', 'ui_toggle', 'ui_tab', 'ui_confirm', 'meter_pip',
  'spawn_pop', 'spawn_heavy', 'spawn_legendary', 'step_heavy', 'step_mech',
  'swing_whoosh', 'shot_sling', 'shot_bow', 'shot_crossbow', 'shot_catapult', 'shot_musket', 'shot_lob', 'shot_cannon',
  'shot_grapeshot', 'shot_rifle', 'shot_mg', 'shot_flak', 'shot_rocket', 'shot_rail', 'shot_laser', 'shot_arc',
  'shot_plasma', 'bee_buzz', 'log_roll', 'cauldron_pour', 'toad_tongue', 'goose_honk', 'bomb_whistle', 'radio_call',
  'emp_pulse', 'time_stop', 'gravity_hum',
  'hit_blunt', 'hit_slash', 'hit_pierce', 'hit_bullet', 'hit_laser', 'hit_heavy', 'hit_effective', 'explosion_s',
  'explosion_m', 'explosion_l', 'die_bio', 'die_mech', 'prop_drop', 'heal_tick', 'shield_up',
  'turret_build', 'turret_sell', 'turret_upgrade', 'slot_buy', 'base_hit', 'base_crumble', 'base_destroyed',
  'coin_gain', 'xp_tick', 'treasury_up',
  'evolve_ready', 'evolve_riser', ...AGES.map((a) => `evolve_fanfare_${a}`), 'evolve_enemy',
  'power_ready', 'power_telegraph', 'pw_stampede', 'pw_meteor', 'pw_arrows', 'pw_decree', 'pw_smoke', 'pw_broadside',
  'pw_paratroop', 'pw_bomber', 'pw_lance', 'pw_nanite',
  'last_stand_armed', 'last_stand_charge', 'last_stand_fire', 'overdrive_horn', 'siege_bell', 'victory_jingle',
  'defeat_jingle', 'emote_pop',
]);

export const A14_MUSIC_CUES = new Set([
  'music.menu', 'music.capsule', ...AGES.map((a) => `music.${a}`), 'stinger.victory', 'stinger.defeat',
]);

export const A14_PROJECTILE_IDS = new Set([
  'proj.rock', 'proj.boulder', 'proj.bee', 'proj.log', 'proj.arrow', 'proj.bolt', 'proj.goose', 'proj.musket', 'proj.lob',
  'proj.cannonball', 'proj.grapeshot', 'proj.rocket', 'proj.chainshot', 'proj.bomb', 'proj.bullet', 'proj.shell', 'proj.flak',
  'proj.plasma', 'proj.plasma_mortar', 'proj.gravity_orb',
  'proj.javelin', 'proj.scorpion_bolt', 'proj.harpoon', 'proj.flare', 'proj.ion', 'proj.starburst', 'proj.star_shard',
  // Bronze wave (CONTENT_PLAN 5.2)
  'proj.discus', 'proj.net', 'proj.arrow_arc',
]);
