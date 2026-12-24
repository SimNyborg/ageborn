# F1-AUDIO: the sounds of signatures drop 1 (report)

Track AUDIO, branch `f1-audio` (from `2d0da75`, with `main-ipy06f` 7b62471 and `f1-view` 00c10b3 merged), 2026-12-23.
Brief: `docs/signatures/PLAN.md` 10.3 "F1-AUDIO", with sections 2 and 10; reviews 9 and 9b item 1.

## Result

- **20 cues**: the 16 ids drop-1 content and the view name, plus the enemy Plunder's loss cue (`plunder_loss`), the
  stagger thud (`stagger_thud`) and the charge's run-up by age (`charge_rise_stone`, `charge_rise_bronze`;
  `charge_rise` itself is hooves, for the Medieval age and later; audio-1.md asked for "variants by age").
- **Made with ElevenLabs** (flow "Ageborn audio", 22 `eleven_text_to_sound_v3` nodes, the default 4 takes each),
  curated and mastered with the test batch's tools and style (`tools/audio/eleven/f1_batch.json` is the record of
  every take, layer, filter and level). **Three variants per cue**, the frequent ones (glances, the clink, the stagger,
  plunder, the Legion's thrust) and the rest alike.
- **Shipped files**: one recorded sheet, `public/audio/sfx-rec/signatures.46b1960d.ogg` (208 KB Opus) and its AAC copy
  (294 KB), listed in `src/audio/recorded.gen.ts` (`tools/audio/eleven/install_rec.py`) and merged into the shipped
  manifest (`files.ts` `sfxFiles`). The sheet is no boot sheet (the R2 review's fix, below): it loads on the first
  drop-1 cue and is never let go (`service.ts` `KEPT_SHEETS`). `build.py` does not touch it: `list-sounds.ts` leaves the recorded ids
  out, and `build.py` prunes only `public/audio/sfx` and `public/audio/music`.
- **Registry**: the new group `signatures` in `src/audio/sounds.ts`, with a ZzFX fallback (3 variants, rendered on first
  use) for each id, and `SIGNATURE_SOUND_IDS`.
- **Mapped**: `src/render/feel.config.json` (the `sig.*` rules, `tuning.signatures.warCrySounds` and `clinkSound`), plus
  four small edits in `eventMapper.ts`:
  - the charge rule by age;
  - the enemy's Plunder on `sig.plunder.loss`;
  - the War Cry at most once per `warCryGapMs` (4,000) per side, with the enemy's `warCryEnemyDb` (-3) softer;
  - the Hardened clink from `clinkSound` instead of the hard-coded `mat_armour`.

  No stand-in is left on these beats.
- **The registry test**: `src/audio/test/registry.test.ts`.
  - Every `sfx` and `sfxOverrides` anywhere in the compiled content exists in the registry: units, their attacks and
    abilities, turrets, powers, forts and skins. This is checked for the live content, for `contentFor({ signatures:
    1 })`, and for every later drop (drop 2 passes too).
  - So does every sound the feel rules and tuning name, and every per-sound gap.
  - The drop-1 beats play their own cues, never the four stand-ins that meant something else.
  - Each cue has a recorded file.

## Ledger (ElevenLabs)

| When (UTC) | What | Estimate | Charged |
|---|---|---:|---:|
| 2026-12-23 22:02 | estimate, part A: 11 nodes × 4 takes | 235.4 | 0 |
| 2026-12-23 22:02 | estimate, part B: 11 nodes × 4 takes | 145.2 | 0 |
| 2026-12-23 22:03 | run part A, 44 takes (charge × 3 ages, both glances, clink, shatter, aim, the 3 War Cries) | | 68 |
| 2026-12-23 22:04 | run part B, 44 takes (raid, plunder and loss, the locks, the Legion's break and thrust, stagger, 2 lock layers) | | 44 |
| **F1 total** | 88 takes | 380.6 | **112** |

Every take was charged 1 credit (0.5-0.8 s) or 2 (1.0-1.5 s), with the 50% MCP launch discount. There were no
failures and no repeat calls, and `generations_count` stayed at its default. The December total is 6,096 + 112 =
**6,208** of the 60,000 cap.

## The cues: what plays where, and a listening note per cue

**How the notes were made.** This container has no audio output, so nobody has listened yet. Each note is drawn from:

- the prompt;
- the measurements (`measure.py`: length, onset, envelope, spectral centroid, bands, and the phone-speaker gap through
  the 350 Hz-12 kHz model);
- the pitch tracks of the War Cries;
- the masters' numbers.

The REVIEW re-check and the owner hear them in play (`?dev=1&sig=1`) and one by one on the soundboard
(`?dev=1#soundboard`, group "Signatures drop 1").

**The table's columns.** "Level" is the loudest 200 ms window in LUFS. The hits sit at -22/-23, the heavy hit at
-19.5 and the line clash at -19, so every cue stays under the impacts (A13, A7). Lengths and centroids are per variant.

| Id | Beat (who) | Was (stand-in) | Level | Listening note |
|---|---|---|---:|---|
| `charge_rise` | a Momentum troop's charge starts (`charged`), Medieval and later (Destrier Knight) | `swing_whoosh` −6 | −26 | Hooves breaking from a trot into a gallop, 1.1-1.2 s. The takes were low rumbles: 230-260 Hz, and 10-13 LU lost on a phone. A 220 Hz high pass, a 1.5 kHz lift and an air shelf bring the clops forward (570-590 Hz, −4.4 to −4.8 LU on a phone). Listen for: a gallop on a phone, and that the run-up does not drag under the charge hit. |
| `charge_rise_stone` | the same, Stone (Tuskback) | `swing_whoosh` −6 | −26 | A heavy beast's trampling burst with a snort, 0.6-0.8 s, about 700 Hz, −3 LU on a phone. |
| `charge_rise_bronze` | the same, Bronze (War Chariot) | `swing_whoosh` −6 | −26 | Spoked wheels rattling up to speed under two horses, 1.1-1.2 s, about 400 Hz, −4.5 LU on a phone. |
| `stagger_thud` | a shove's hit staggers (`sig.shove.hit`: every third Bonker and Hoplite swing) | `leap_land` −6 | −27 | A dull bash into a body and a short stumble, 0.20-0.24 s, 460-700 Hz, under the shove's own hit sound. Only two takes were usable (one was sub-bass only, one all hiss), so the third variant is the second, 1.5 semitones lower. It is frequent: listen for fatigue in a Bonker-heavy Stone fight. |
| `shield_glance` | a Cover troop or a Shield Wall stops a shot (`sig.glance.soft`, `.hard`) | `mat_wood` −4, `mat_armour` −5 | −28 (soft −29) | A dull wooden tock and a quick deflected whizz, 0.25-0.35 s, 600-980 Hz, no metal ping. Every shield gets the one glance sound, so it is learned as "glanced", not as "hit wood". At most one per shield per 90 ms. |
| `legion_glance` | an arrow off the testudo (`sig.glance.legion`) | `mat_armour` −7 | −29 | A tock with a short bronze ping (item 45 4.1), 0.38-0.40 s, 1.9-3.0 kHz: brighter than the Cover glance. At most one per squad per 120 ms. |
| `armour_clink` | a light or medium blow on a Hardened troop (Woolly Rhino, War Elephant), in place of its hit sound | `mat_armour` (the hit rule) | −28 | A small stone knocking off thick hide: a muted knock with a faint tick, 0.25 s, 1.9-3.1 kHz after a 6 kHz low pass. No whizz, unlike the glance, and 6 LU under a body hit. |
| `shield_shatter` | a Shatter hit breaks a shield, a hide or a shield bubble (`sig.shatter`) | `hit_armor_crack` 0 | −23 | A wooden shield splitting: a sharp crack and splinters, 0.43-0.67 s, 580-890 Hz. The Anti-heavy ×3 hit keeps its own armour crack, so the two answers no longer sound alike. |
| `aim_draw` | an aimed shot's wind-up starts (`sig.aim`: Belly Bowman, Crossbowman) | `power_lock` −12 | −29 | Wood creaking as the bow is spanned, then the ratchet's click as it holds, 0.47-0.62 s. The model put the creak 35-45 dB under the click, so two variants lift it 20-22 dB as a layer of its own. Listen for: a creak you can hear that is not a squeak. |
| `raid_dash` | a raider runs past a shooter (`sig.raid.past`) | `swing_whoosh` −6 | −28 | Quick footfalls and a whoosh past, 0.38-0.50 s, 740-920 Hz. At most one per raider per 400 ms. |
| `plunder_coins` | your raider plunders their base (`sig.plunder`) | `coin_gain` 0 | −25 | Coins snatched and flung: a bright jingle, 0.23-0.34 s, centroid 8.7-9.3 kHz. A sound of its own, not the kill bounty's `coin_gain`. |
| `plunder_loss` | **their** raider plunders **your** base (new rule `sig.plunder.loss`) | `coin_gain` 0 | −26 | A pouch of coins spilling and falling away, dull: 4 semitones lower, through a 3.5 kHz low pass, 0.44-0.80 s, centroid 1.8-2.8 kHz. That is more than three octaves darker than the gain, so gold leaving never sounds like gold arriving. |
| `shield_lock` | a Shield Wall forms (`sig.formed.shieldWall`) | `stance_hold` −8 (the Hold button) | −26 | Heavy wooden shields slammed edge to edge: three overlapping thuds, 0.33-0.50 s, 300-690 Hz, −2.9 to −4.5 LU on a phone. |
| `pike_set` | a Phalanx forms (`sig.formed.phalanx`) | `brace_clank` −6 | −26 | A pike's butt thudding into the ground and its shaft rattling, 0.55 s. |
| `legion_lock` | the testudo closes (`sig.testudo.lock`) | `stance_hold` −4 (the Hold button) | −24 | Four clacks 60 ms apart and a grounded-shields thud (item 45 4.1), 0.44-0.48 s. No take had the four clacks, so each variant is one clack take placed four times, a little apart in pitch and level, with a thud take under it. It plays once per squad lock (the rule's 300 ms gap); the ripple along the shell is visual. |
| `legion_break` | the testudo opens or is knocked open (`sig.testudo.break`) | `swing_whoosh` −4 | −27 | Shields swung out with a whoosh and short swords drawn, 0.42-0.50 s, about 900 Hz. |
| `gladius_thrust` | the Legion's attack (content `legion.attacks[0].sfx`) | nothing (an unknown id: every stab was silent) | −28 | A short bright sword thrust, with a dull thud 8 dB under it (the take `tZlg`), 0.40 s. The model's thrusts were all air (7 kHz, nothing under 1 kHz); a 7 kHz low pass brings them to 5.1-5.6 kHz. The level is in line with `squire_jab` and `dagger_stab` (−27), and the hit sound carries the impact. Listen for: hiss on small speakers. |
| `warcry_horn` | the Stone War Cry (Elk Chieftain), by age (`tuning.signatures.warCrySounds`) | `escalate_horn` 0 (the escalation's horn) | −23 | One raw animal-horn blast tuned to C4 (Stone's key C, checked on the masters: C4 ±3 cents), 1.2-1.3 s. It is an octave over the escalation's C3 horn chord and taiko, and a single blast where the camp horn calls G3 to C4. On a phone it loses 5.4-6.3 LU (its fundamental sits under the speaker): listen for whether the cry still stands out there. |
| `warcry_tune` | the Bronze War Cry (Aulos Piper) | `aulos_note` 0 (its own attack) | −24 | A four-note marching phrase on real double pipes, in D (D-D-A-D, D-D-A-D-A and F#-F#-A-F#), 1.2-1.7 s. F1-VIEW keeps the piper's own note silent for 600 ms after the cry. |
| `warcry_fanfare` | the Medieval War Cry (Herald) | `trumpet_toot` 0 (its own attack) | −23 | A herald's trumpet: a pickup into a held A4 (the fifth of D, ±1 cent), 1.4-1.5 s. |

**The War Cries in a long battle.** Two Heralds and an Elk on one side used to cry every 3-4 s at full level. Now a
side's cries sound at most once per 4 s, the enemy's 3 dB softer (`-26`/`-27`), and each cry's ring and flash still
show.

**Still silent, as before:** a Pack forming (`sig.formed.pack`, the howl ring is visual only). It is not in the F1
brief; a short howl would fit the next sound round.

## Files

- `src/audio/sounds.ts`: the `signatures` group, `SIGNATURE_SOUNDS` (the ZzFX fallbacks) and `SIGNATURE_SOUND_IDS`.
- `src/audio/recorded.gen.ts` (generated) and `public/audio/sfx-rec/signatures.46b1960d.ogg`, `.24909ddf.m4a`.
- `src/audio/files.ts`: the shipped manifest merges the recorded sheet.
- `src/audio/service.ts`: the sheet is kept once loaded. Since the R2 fix it is no boot sheet; it loads on the first
  drop-1 cue.
- `src/audio/test/registry.test.ts` (new).
- `src/audio/test/sounds.test.ts`: the A13 copy gains the 20 ids (419 → 439).
- `src/audio/test/files.test.ts`:
  - checks the merged manifest, the drop-1 sheet and three variants per cue;
  - raises the effects budget from 3.75 to 4 MiB, because the sheet adds 208 KB.
- `src/render/feel.config.json`: the mapping, the three new rules and the three tuning values.
- `src/render/eventMapper.ts`: the four edits above.
- `src/render/signatureFeel.ts`: `warCryGapMs`, `warCryEnemyDb`, `clinkSound`.
- `src/render/feelConfig.ts`: their validation.
- `src/render/test/signatures.test.ts`: the new ids, plus tests for the run-up by age, the War Cry's gap and enemy
  level, and the loss cue.
- `src/render/test/designIds.ts`: the 20 ids.
- `src/dev/soundboard/page.tsx`: the group's title.
- `tools/audio/eleven/`:
  - `f1_batch.json` (the recipe);
  - `install_rec.py` (new);
  - `master_sfx.py`: layers gain `from_ms`/`to_ms`, `at`, `max_s`, `lp`, `semitones`, and `fade_s` for takes the
    model cut off.
- `tools/audio/list-sounds.ts`.

The takes and masters stay in scratch (`S/audio/takes_f1`, `S/audio/masters/f1`).

## Checks

- `npx tsc -p tsconfig.json --noEmit` and `-p tsconfig.node.json`: pass.
- `npx eslint` on every touched TS path: pass.
- vitest, 22 files pass:
  - `src/audio`, all of it, with the new registry test;
  - `src/render/test/signatures.test.ts`, `signatures2`, `signaturesReal`, `eventMapper`, `feel`;
  - `tests/integrity/ids.test.ts` and `signatures.test.ts`;
  - `src/content/test/signatures.test.ts`.
- `src/sim/test/golden.test.ts`: 25/25 when run alone. In the combined run on the loaded machine (load average about
  28 on 4 cores), four slow golden cases hit vitest's 5 s timeout. Those were timeouts, not mismatches.
- No content, sim or replay file was touched: the live content hash and goldens 01-17 stay as they were.

## For the lead: the DESIGN A13 row

This is the exact row, to add to the table in `## A13. Audio: SFX and music`, after the Bronze wave's row. Every id
is in backticks, so `tests/integrity/ids.test.ts` reads it:

```
| Signatures drop 1 (F1-AUDIO, 2026-12-23, recorded: `public/audio/sfx-rec`) | Momentum: `charge_rise` (a charge starts: hooves breaking into a gallop; Medieval and later), `charge_rise_stone` (a beast's trampling, Stone), `charge_rise_bronze` (a chariot's wheels, Bronze). Shove: `stagger_thud` (a shove's hit staggers its victim). Cover and Shield Wall: `shield_glance` (a shot glances off a shield: a dull tock and a whizz). Hardened: `armour_clink` (a light or medium blow knocks off, in place of the hit sound). Shatter: `shield_shatter` (a shield, hide or shield bubble breaks). Aimed Shot: `aim_draw` (the wind-up: a bow spanned, a click). War Cry by age: `warcry_horn` (Stone, a raw horn in C), `warcry_tune` (Bronze, double pipes in D), `warcry_fanfare` (Medieval, a herald's trumpet on A); at most once per 4 s per side, the enemy's 3 dB softer. Raider: `raid_dash` (it runs past a shooter), `plunder_coins` (your raider plunders), `plunder_loss` (theirs plunders you: dull, falling). Formations: `shield_lock` (a Shield Wall forms), `pike_set` (a Phalanx forms). The Legion: `legion_lock` (the testudo closes: four clacks 60 ms apart and a thud), `legion_glance` (an arrow off a scutum: a tock and a bronze ping), `legion_break` (the shell opens or is knocked open), `gladius_thrust` (its attack) |
```

The same ids, one per line, with their triggers:

- `charge_rise`: a Momentum troop's charge starts (`charged`), Medieval and later ages
- `charge_rise_stone`: the same, Stone
- `charge_rise_bronze`: the same, Bronze
- `stagger_thud`: a shove's hit staggers (`attackStarted.shove`, then its hit)
- `shield_glance`: a Cover troop's shield or a Shield Wall stops a shot (`glanced` cover, shieldWall)
- `armour_clink`: a light or medium blow on a Hardened troop
- `shield_shatter`: a Shatter hit on a shield, a hide or a shield bubble
- `aim_draw`: an aimed shot's wind-up (`attackStarted` with `aim`)
- `warcry_horn`: a Stone War Cry (`abilityUsed` by a warCry crier)
- `warcry_tune`: a Bronze War Cry
- `warcry_fanfare`: a Medieval War Cry
- `raid_dash`: `raidPast`
- `plunder_coins`: `plundered` by your raider
- `plunder_loss`: `plundered` by the enemy's raider
- `shield_lock`: `formed` shieldWall
- `pike_set`: `formed` phalanx
- `legion_lock`: `testudo` closing
- `legion_glance`: `glanced` testudo
- `legion_break`: `testudo` opening, or open from closed
- `gladius_thrust`: the Legion's attack (`attackStarted`)

## Open

- **Nobody has listened yet.** The notes above say what to listen for, mainly:
  - the charge's run-up and the Stone horn on a phone;
  - the gladius's brightness;
  - fatigue from the stagger in a long fight.
- **Fixed after the R2 review (2026-12-24): the sheet no longer boots.** It was a boot sheet, so every live player
  fetched it after the first tap (208 KB, 294 KB as AAC on Safari) and kept about 8 MB decoded (42.5 s mono at 48 kHz)
  for cues the live game cannot play. Now it loads on the first drop-1 cue (that one play is the ZzFX fallback) and
  stays; `files.test.ts` checks that the shipped manifest's boot loads no signature sheet. At the switch-on, the battle
  could warm it when its content carries signatures, so even the first cue is the recording (a VIEW call, not needed
  before).
- **The Pack forming stays silent.** It is outside this brief.
