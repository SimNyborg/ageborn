# FIX55-OPPONENTS → item 58 change 10: every General's plans, keeping only the starter Commons its style needs

**From:** FIX55-OPPONENTS (item 55 P5, design-4; `docs/design-history/item55-audit-2.md` section 5.5, audit D2-04).
**To:** the builder of item 58's change 10 (each General's row gains up to 3 plans and a matchup table; after drop 2).
**Status:** open. Data proposal with a measurement; nothing here is built.

## Why it waits for change 10

design-4 asks to "write every General's plans with item 58's change 10, each keeping only the starter Commons its
style needs". Change 10 is not built (one `warPlan` per General today), so P5 built only the Twins' plan
(`src/content/generals.ts`, commit on `fix55-opponents`). I wrote and measured one trimmed plan for each of the six
other ladder Generals too (below), and they move the War Path too far to ship without the retuning change 10 brings
with its own gates.

Today 7 or more of the 9 plans in every age hold the same three starter Commons, and two Generals share 24-40 of their
56 troops (mean 33.5). The trimmed plans below bring that to 19-33 (mean 27.1); Pip (the beginner who owns only the
starter kit) and The Warden (the complete army) keep theirs. Cosmic is left as it is in every plan, because item 15's
`MERGE15_MOON_PLANS` copies each General's Cosmic plan (`src/meta/test/merge15.meta.test.ts`); change it there in the
same commit if Cosmic changes.

## The rule behind each plan

- **Kettle** (rusher) keeps the infantry starter and the starter Heavy (the faster of each age's two Heavies), and
  trades the ranged starter for the age's other ranged Common.
- **Moss** (turtle) keeps the ranged starter; the shield infantry (Hide Shield, Shield Bearer, Highlander, Iron Mantlet,
  Sandbag Carrier, Barrier Trooper) and the slower, tougher Heavy replace the others, and a second ranged card the
  infantry starter.
- **Ledger** (economy, heavies) keeps the starter Heavy; the shield infantry and the other ranged Common replace the
  others.
- **Boomsworth** (artillery) keeps the infantry and ranged starters as the screen and the line for his guns; the
  slower Heavy replaces the starter.
- **Rook** (counter-picker) keeps no starter: both Anti-heavy cards, two ranged answers, the slower Heavy and a fast
  runner, the "answers" tray.
- **Tempest** (power timing) keeps the starter Heavy as the front her powers protect; fast skirmishers replace the
  others.

## Measured effect on the War Path

`docs/reports/fix55-opponents/warpath.ts` (every level at Normal, the reference player a save's own plan at the
level's bot level with the Balanced brain at the level's tier, 24 seeds a level, old plans against these on the same
seeds; before the Twins' final plan). Player win %:

| General | old | trimmed | change |
|---|---|---|---|
| Kettle | 36.6 | 39.1 | +2.5 |
| Moss | 35.4 | 46.9 | +11.5 |
| Ledger | 48.9 | 58.0 | +9.1 |
| Boomsworth | 42.3 | 37.3 | -5.0 |
| Rook | 50.5 | 41.9 | -8.6 |
| Tempest | 44.1 | 46.2 | +2.1 |

Single levels moved by up to 40 points (Rook's Modern boss 45.8 → 4.2, Moss's Bronze L3 20.8 → 54.2). The pattern
under it: in the late ages the Commons and Rares a player collects beat the starter Commons, so a plan without
starters is stronger there (the same reason found players were strong in Arena 8 Standard, design-1), and in Bronze
the reverse. Change 10's plans need the War Path bands rerun level by level with them.

## The plans (only the ages that change)

```ts
// KETTLE
stone: lo(['hunting_wolves', 'bolas_thrower', 'tuskback', 'spear_hunter', 'sabertooth', 'torch_runner', 'bonker'], ['angry_beehive', 'rock_tosser'], 'stampede'),
medieval: lo(['squire_pair', 'crossbowman', 'destrier_knight', 'pikeman', 'battering_ram', 'brigand', 'footman'], ['pitch_cauldron', 'crossbow_nest'], 'royal_decree'),
industrial: lo(['coal_miners', 'bomb_bowler', 'steam_golem', 'harpoon_gunner', 'alpine_climber', 'dispatch_rider', 'riveter'], ['gatling_gun', 'mortar_pit'], 'iron_horse'),
modern: lo(['smg_squad', 'rifle_grenadier', 'tankette', 'bazooka_trooper', 'gyrocopter', 'commando', 'trench_raider'], ['mg_nest', 'flak_gun'], 'paratroopers'),
future: lo(['android_pair', 'needle_gunner', 'walker_mech', 'rail_gunner', 'jetpack_trooper', 'hover_bike', 'photon_knight'], ['pulse_laser', 'arc_coil'], 'orbital_lance'),

// MOSS
stone: lo(['hide_shield', 'pebbler', 'woolly_rhino', 'spear_hunter', 'herbalist', 'atlatl_thrower', 'bolas_thrower'], ['log_roller', 'grumpy_toad'], 'stampede'),
bronze: lo(['shield_bearer', 'javelineer', 'war_elephant', 'phalangite', 'standard_bearer', 'discus_thrower', 'rhodian_slingers'], ['onager', 'gorgon_bust'], 'tidal_wave'),
medieval: lo(['flailman', 'longbowman', 'greatsword_knight', 'pikeman', 'herald', 'crossbowman', 'yeoman_archer'], ['trebuchet', 'pitch_cauldron'], 'arrow_storm'),
gunpowder: lo(['highlander', 'fusilier', 'dragoon', 'grenadier', 'drummer_boy', 'blunderbuss', 'voltigeurs'], ['grapeshot_gun', 'carronade'], 'smoke_screen'),
industrial: lo(['iron_mantlet', 'carbineer', 'steam_tractor', 'harpoon_gunner', 'bandmaster', 'trench_mortar', 'bomb_bowler'], ['steam_hammer', 'tesla_tower'], 'iron_horse'),
modern: lo(['sandbag_carrier', 'rifleman', 'assault_gun', 'bazooka_trooper', 'combat_medic', 'rifle_grenadier', 'smg_squad'], ['howitzer', 'flak_gun'], 'paratroopers'),
future: lo(['barrier_trooper', 'pulse_trooper', 'crab_mech', 'rail_gunner', 'overclock_engineer', 'arc_lobber', 'needle_gunner'], ['cryo_pod', 'gravity_well'], 'orbital_lance'),

// LEDGER
stone: lo(['hide_shield', 'bolas_thrower', 'tuskback', 'spear_hunter', 'drum_shaman', 'beast_caller', 'woolly_rhino'], ['rock_tosser', 'angry_beehive'], 'stampede'),
bronze: lo(['shield_bearer', 'discus_thrower', 'war_chariot', 'phalangite', 'aulos_piper', 'wooden_horse', 'war_elephant'], ['archer_tower', 'onager'], 'aegis'),
medieval: lo(['flailman', 'crossbowman', 'destrier_knight', 'pikeman', 'kennel_master', 'siege_belfry', 'greatsword_knight'], ['crossbow_nest', 'honk_ballista'], 'royal_decree'),
gunpowder: lo(['highlander', 'blunderbuss', 'cuirassier', 'grenadier', 'bronze_cannon', 'drummer_boy', 'dragoon'], ['swivel_gun', 'congreve_rack'], 'broadside'),
industrial: lo(['iron_mantlet', 'bomb_bowler', 'steam_golem', 'harpoon_gunner', 'clockwork_tinker', 'sapper', 'steam_tractor'], ['gatling_gun', 'tesla_tower'], 'zeppelin_raid'),
modern: lo(['sandbag_carrier', 'rifle_grenadier', 'tankette', 'bazooka_trooper', 'gyrocopter', 'bulldozer', 'assault_gun'], ['mg_nest', 'searchlight_sniper'], 'carpet_bomber'),
future: lo(['barrier_trooper', 'needle_gunner', 'walker_mech', 'rail_gunner', 'holo_projector', 'emp_saboteur', 'crab_mech'], ['pulse_laser', 'plasma_mortar'], 'nanite_surge'),

// BOOMSWORTH
stone: lo(['bonker', 'pebbler', 'woolly_rhino', 'spear_hunter', 'drum_shaman', 'atlatl_thrower', 'bolas_thrower'], ['rock_tosser', 'sapling_sling'], 'meteor_shower'),
bronze: lo(['hoplite', 'javelineer', 'war_elephant', 'phalangite', 'scorpion', 'cretan_archer', 'rhodian_slingers'], ['onager', 'polybolos'], 'tidal_wave'),
medieval: lo(['footman', 'longbowman', 'greatsword_knight', 'pikeman', 'mangonel_cart', 'yeoman_archer', 'crossbowman'], ['trebuchet', 'springald'], 'arrow_storm'),
gunpowder: lo(['corsair', 'coehorn_crew', 'dragoon', 'grenadier', 'bronze_cannon', 'rocket_cart', 'fusilier'], ['sea_mortar', 'swivel_gun'], 'broadside'),
industrial: lo(['riveter', 'trench_mortar', 'steam_tractor', 'harpoon_gunner', 'flare_spotter', 'armoured_car', 'carbineer'], ['boiler_mortar', 'mortar_pit'], 'zeppelin_raid'),
modern: lo(['trench_raider', 'mortar_team', 'assault_gun', 'bazooka_trooper', 'radio_operator', 'dive_bomber', 'rifleman'], ['howitzer', 'rocket_battery'], 'carpet_bomber'),
future: lo(['photon_knight', 'arc_lobber', 'crab_mech', 'rail_gunner', 'repair_drone', 'particle_cannon', 'pulse_trooper'], ['plasma_mortar', 'pulse_laser'], 'orbital_lance'),

// ROOK
stone: lo(['torch_runner', 'atlatl_thrower', 'woolly_rhino', 'spear_hunter', 'drum_shaman', 'bolas_thrower', 'boulder_hurler'], ['quill_porcupine', 'grumpy_toad'], 'stampede'),
bronze: lo(['thracian_raider', 'cretan_archer', 'war_elephant', 'phalangite', 'scorpion', 'discus_thrower', 'belly_bowman'], ['net_caster', 'onager'], 'tidal_wave'),
medieval: lo(['crossbowman', 'yeoman_archer', 'greatsword_knight', 'pikeman', 'battering_ram', 'brigand', 'warhammer_sergeant'], ['grapple_crane', 'trebuchet'], 'arrow_storm'),
gunpowder: lo(['powder_monkey', 'coehorn_crew', 'dragoon', 'grenadier', 'bronze_cannon', 'blunderbuss', 'wall_gunner'], ['carronade', 'congreve_rack'], 'smoke_screen'),
industrial: lo(['dispatch_rider', 'trench_mortar', 'steam_tractor', 'harpoon_gunner', 'flare_spotter', 'bomb_bowler', 'steam_driller'], ['rivet_spitter', 'boiler_mortar'], 'iron_horse'),
modern: lo(['commando', 'mortar_team', 'assault_gun', 'bazooka_trooper', 'ghillie_sniper', 'rifle_grenadier', 'sticky_bomber'], ['anti_tank_gun', 'howitzer'], 'paratroopers'),
future: lo(['hover_bike', 'arc_lobber', 'crab_mech', 'rail_gunner', 'emp_saboteur', 'needle_gunner', 'plasma_lancer'], ['tractor_beam', 'gravity_well'], 'orbital_lance'),

// TEMPEST
stone: lo(['hunting_wolves', 'bolas_thrower', 'tuskback', 'spear_hunter', 'drum_shaman', 'rockfall_shaman', 'herbalist'], ['rock_tosser', 'angry_beehive'], 'tangle_vines', 'pebble_hail'),
bronze: lo(['thracian_raider', 'rhodian_slingers', 'war_chariot', 'phalangite', 'standard_bearer', 'minotaur', 'aulos_piper'], ['archer_tower', 'gorgon_bust'], 'charybdis', 'sandstorm'),
medieval: lo(['brigand', 'crossbowman', 'destrier_knight', 'pikeman', 'friar', 'alchemist', 'herald'], ['crossbow_nest', 'honk_ballista'], 'great_bell', 'longbow_volley'),
gunpowder: lo(['powder_monkey', 'voltigeurs', 'cuirassier', 'grenadier', 'field_surgeon', 'mesmerist', 'drummer_boy'], ['swivel_gun', 'chainshot_cannon'], 'cannon_salute', 'rocket_volley'),
industrial: lo(['coal_miners', 'bomb_bowler', 'steam_golem', 'harpoon_gunner', 'flare_spotter', 'spark_scientist', 'bandmaster'], ['gatling_gun', 'tesla_tower'], 'great_magnet', 'shrapnel_shells'),
modern: lo(['commando', 'smg_squad', 'tankette', 'bazooka_trooper', 'radio_operator', 'bulldog_sergeant', 'combat_medic'], ['mg_nest', 'searchlight_sniper'], 'concussion_shells', 'creeping_barrage'),
future: lo(['android_pair', 'needle_gunner', 'walker_mech', 'rail_gunner', 'repair_drone', 'overload_android', 'overclock_engineer'], ['pulse_laser', 'gravity_well'], 'nano_mesh', 'target_painter'),
```

Every plan here passes the content schema (seven distinct troops of the age, released, two turrets of the age).
Two of item 55's AI-identity pins move with the Twins' plan alone; these plans would move more of
`signatures.live.test.ts` and `signatures3.identity.test.ts`, re-recorded in the same commit by their rule.
