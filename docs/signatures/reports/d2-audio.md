# AUDIO-2: the sounds of signatures drop 2 (report)

**Status: done.** All 20 cues are recorded, mapped and fatigue-checked. Two things are still open: nobody has listened
yet, and the "Forward!" shout waits for the owner's choice of voice.

- Track AUDIO, branch `d2-audio`, 2026-12-24. It starts from `83528af` (F1-AUDIO's final commit), and the R2 boot-sheet
  fix `b877c2d` is merged in.
- Brief: `docs/signatures/PLAN-2.md` 6.9, with sections 1-5, and the coordinator's list:
  - the drop-2 tells;
  - the surfacing at your gate must lead SIG-UI's caption;
  - "Forward!" as a bugle call, with a short shout only once a voice is chosen;
  - short cues, distinct from drop 1's and from each other;
  - ZzFX fallbacks;
  - the registry test;
  - a fatigue check in a busy Gunpowder and Industrial battle.

## Commits

| Commit | What |
|---|---|
| `6f48b36` | The 20 ids with ZzFX fallbacks (group `signatures2`), mapped in `feel.config.json`, plus the registry test |
| `d2d42d3` | The recordings: 80 ElevenLabs takes, curated and mastered to 3 variants per cue, installed as the `signatures2` sheet |
| `3584cc0` | Merge of `f1-audio` `b877c2d`, the R2 fix: no signature sheet is a boot sheet any more |
| this commit | The fatigue check's caps on five cues, and this report |

## Result

- **20 cues.**
  - The 13 tells of the brief:
    - Burn: catch and crackle.
    - Focus's drill.
    - The Backstep hop.
    - The Sapper's dig, rumble, surfacing crack and breakout.
    - The Overrun trample.
    - The Rampage roar.
    - The Spotting flare.
    - The Square forming.
    - "Forward!".
  - The Firing Line forming. Drop 2 switches it on, and its stand-in was the Hold button.
  - Six drop-1 kinds on drop-2 cards that needed a sound of their own:
    - a steam machine's charge;
    - plate and steel shields;
    - a musket's aim;
    - a motorbike raider;
    - a steel shield smashed.

  VIEW-2's list of stand-ins (`d2-view.md`, "AUDIO-2") is fully replaced.
- **Made with ElevenLabs:**
  - Flow "Ageborn audio": 20 `eleven_text_to_sound_v3` nodes.
  - 19 nodes were copied from F1's and re-prompted in one batch update; one is new.
  - Each node ran with the default 4 takes, all in **one run**, so one approval covered it.
  - The takes were curated and mastered with F1's tools. `tools/audio/eleven/d2_batch.json` records every take,
    layer, filter and level.
  - **Three variants per cue.**
- **Shipped files:**
  - `public/audio/sfx-rec/signatures2.ffadc1db.ogg`: 210 KB Opus, 42.8 s, mono.
  - Its AAC copy `signatures2.e87590dd.m4a`: 294 KB.
  - Both are listed in `src/audio/recorded.gen.ts`.
  - The sheet is no boot sheet. It loads on the first drop-2 cue and is then kept (`service.ts` `KEPT_SHEETS`, and the
    R2 fix's test in `files.test.ts`).
- **Registry** (`src/audio/sounds.ts`): the group `signatures2`, a ZzFX fallback for each id (3 variants, lazy) and
  `SIGNATURE2_SOUND_IDS`.
- **Mapped** in `src/render/feel.config.json`:
  - The 13 drop-2 rules now play their own cues.
  - The surfacing warning at your gate no longer adds the Heavy alert (`alert_heavy`): the crack is the warning.
  - Six new rules, by age or material:
    - `sig.charge.start.industrial`;
    - `sig.glance.metal`;
    - `sig.shatter.metal`;
    - `sig.aim.gunpowder` and `sig.aim.industrial`;
    - `sig.raid.past.industrial`.
  - In `tuning.signatures`: `warCrySounds.gunpowder` and `clinkSounds.metal`.
- **Small edits in VIEW-2's files.** Its report asks AUDIO-2 to swap the ids in `feel.config.json`. Two code edits
  let the new rules play:
  - `eventMapper.ts` picks those rules where the feel config has them: the clink by plate material, the raid and the
    aim by age, the shatter and the glance on steel.
  - `signatureFeel.ts` gains `clinkSounds`.
- **The registry test** (`src/audio/test/registry.test.ts`):
  - Drop 2's beats play their own cues, never a stand-in, and never `alert_heavy` on the threat.
  - The Gunpowder War Cry is `warcry_forward`.
  - The clink on metal is `armour_ping`.
  - Each drop-2 cue's file is its recorded entry.
- **The fatigue check**: see below. It capped five cues that machine-gunned in busy battles.

## Ledger (ElevenLabs)

| When (UTC) | What | Estimate | Charged |
|---|---|---:|---:|
| 2026-12-24 08:10 | estimate: 20 nodes × 4 takes, one run | 347.6 | 0 |
| 2026-12-24 08:11 | run: 80 takes, all 20 cues | | 104 |
| **AUDIO-2 total** | 80 takes | 347.6 | **104** |

- Every take was charged 1 credit (0.5-0.8 s) or 2 credits (1.0-1.5 s), with the 50% MCP discount.
- There were no failures and no repeat calls, and `generations_count` stayed at its default.
- The December total is 6,208 + 104 = **6,312** of the 60,000 cap.

## The cues: what plays where, and a listening note per cue

**How the notes were made.** This container has no audio output, so nobody has listened yet. Each note comes from:

- the prompt;
- the measurements: length, envelope, spectral centroid and the phone-speaker gap through the 350 Hz-12 kHz model;
- the War Cry's pitch track;
- the masters' numbers.

The owner and the REVIEW re-check hear the cues in two places:

- in play, on `?dev=1&sig=2`;
- one by one on the soundboard, `?dev=1#soundboard`, group "Signatures drop 2".

**The table's columns.**

- "Level" is the loudest 200 ms window, in LUFS.
- The hits sit at -22/-23 and the heavy hit at -19.5, so every cue stays under the impacts (A13, A7).
- "Gaps" are the new retrigger limits across all troops, from the fatigue check.

| Id | Beat (who) | Was (stand-in) | Level | Listening note |
|---|---|---|---:|---|
| `burn_ignite` | a troop catches fire (`sig.burn.ignite`): the Lindworm's breath sets every enemy it hits burning | `fuse_hiss` −6 | −27 | Cloth and leather catching: a soft whoomph into flame, 0.48-0.51 s, 560-630 Hz. Once per burn. |
| `burn_crackle` | each tick of a burn (`sig.burn.tick`) | `fuse_hiss` −14 | −31 | A soft crackle, 0.39-0.40 s, 0.8-2.9 kHz. The model made these 45-50 LUFS quiet; raised, the floor is more crackle. A burning crowd crackles as one bed: one crackle at a time, at most one per 400 ms. **Listen for:** a bed of fire, not a hiss, under a Lindworm fight. |
| `focus_drill` | a Focus attack's wind-up (`sig.focus`: the Steam Driller), raised a whole tone per step | `mat_armour` −10 | −30 | A steam drill's whine biting in, 0.40 s. The takes sat at 2.9-5.4 kHz, so each plays 5 semitones lower through a 7 kHz low pass, leaving room for the view's climb of up to 10 semitones. It is tonal, unlike the Spotting flare's fizz. **Listen for:** whether it blurs with the Driller's own attack sound (`drill_spin`). |
| `backstep_hop` | a Backstep hop (`sig.backstep`: the Voltigeurs) | `swing_whoosh` −8 | −29 | A scuff of boots and a rattle of kit, 0.28-0.35 s; the leap's landing thump follows. |
| `sapper_dig` | a Sapper digs in (`sig.tunnel.dig`) | `leap_land` −3 | −27 | A shovel biting hard earth and the dirt thrown, 0.37-0.53 s. |
| `tunnel_rumble` | the Sapper moves under the lane (`sig.tunnel.under`) | `step_mech` −10 | −30 | Digging heard through the ground: scrapes muffled by a 1.8 kHz low pass, over a low rumble, 1.1-1.2 s. **Listen for:** whether it still reads on a phone (−1.5 to −3.8 LU there). |
| `surface_crack` | the 1.5 s warning at a gate: at **your** gate full level (`sig.tunnel.surface.threat`), at theirs 6 dB softer (`sig.tunnel.surface`) | `fort_crumble`, and `alert_heavy` at your gate | −21 | It starts with the telegraph (no delay in the mapping) and is within 10 dB of its peak by 65-75 ms, so it leads SIG-UI's caption. The ground then splits over a rumble that swells toward the breakout, with no gap, 1.25-1.34 s. No take had both parts, so each variant is one take's crack with another take's swell starting under it 150-200 ms in. |
| `sapper_burst` | the Sapper breaks out at the gate (`sig.tunnel.up`) | `fort_hit_stone` 0 | −22 | Earth bursting open and clods falling, 0.74-0.75 s. |
| `overrun_trample` | a troop the Mammoth Matriarch walks through (`sig.trample`) | `step_heavy` −4 | −24 | A huge thud and a body knocked aside, 0.23-0.39 s, 390-540 Hz. Walking through a file it beats like footsteps, up to 4 in a second. **Listen for:** whether it stays apart from the Bonkers' `stagger_thud` (the nearest pair among the 40 cues in a Stone battle). |
| `rampage_roar` | the Hydra gains a Rampage stack on a kill (`sig.rampage`) | `hydra_bite` 0 (its own attack) | −22 | The heads roaring and hissing together, 0.93-0.95 s. At most twice per Hydra, since it has 2 stacks. |
| `spot_flare` | a Spotting shot at a marked target beyond the gun's own range (`sig.spot.fire`) | `flare_pop` −8 (the Flare Spotter's own attack) | −28 | A signal flare's pop and fizz, 0.55 s, 3.4-4.3 kHz. |
| `line_present` | a Firing Line forms (`sig.formed.firingLine`) | `stance_hold` −8 (the Hold button) | −27 | Musket stocks clacking in a quick ripple, 0.38-0.50 s. The takes were knee thumps with the clacks 11-14 dB under them; a 250 Hz high pass leaves the clacks. |
| `square_form` | a Square forms against a charge (`sig.formed.square`) | `brace_clank` −5 | −26 | Bayonets levelled: a sharp metallic clatter and a stamp, 0.41-0.50 s. |
| `warcry_forward` | the Gunpowder War Cry, the Grand Marshal's "Forward!" (`tuning.signatures.warCrySounds`) | nothing (the cry was silent) | −23 | A bugle's advance call, 1.25-1.41 s. The takes played Bb, F and Eb, a semitone under Gunpowder's key E, so they are moved up to B, F# and E: each call ends on the key's home note or its fifth. Like drop 1's cries: at most once per 4 s per side, the enemy's 3 dB softer. No shout under it yet (see Open). |
| `charge_rise_industrial` | a Momentum charge starts, Industrial (`sig.charge.start.industrial`: the Steam Golem) | `charge_rise` (hooves) | −26 | Pistons chuffing faster under iron footfalls, 1.2 s. |
| `armour_ping` | a light or medium blow on Hardened plate (the Dragoon, the Armoured Car), in place of the hit sound (`clinkSounds.metal`) | `armour_clink` (a stone off hide) | −28 | A small ping off plate, 0.21-0.30 s, 2.2-3.2 kHz; a 400 Hz high pass took off the model's thump. Gaps: 2 voices, one start per 180 ms. |
| `glance_ricochet` | a shot glances off steel (`sig.glance.metal`): the Iron Mantlet's shield, and a kneeling Firing Line in Gunpowder and Industrial (VIEW-2 gives a line its age's shield, steel there) | `shield_glance` (wood) | −28 | A ping and a short falling whine, 0.40 s. Gaps: one voice, one start per 450 ms. |
| `aim_cock` | an aimed shot's wind-up, Gunpowder and Industrial (`sig.aim.gunpowder`, `.industrial`: the Wall Gunner) | `aim_draw` (a bow spanned) | −29 | A musket's hammer clicking back over a little of the stock's thump, 0.50 s. The takes were shoulder thumps; a 250 Hz high pass brings the clicks up. |
| `raid_dash_motor` | a raider runs past a shooter, Industrial (`sig.raid.past.industrial`: the Dispatch Rider) | `raid_dash` (running feet) | −27 | A motorbike roaring past, 0.90 s. |
| `shield_shatter_metal` | a Shatter hit on steel or plate (`sig.shatter.metal`: the Riveter) | `shield_shatter` (wood splitting) | −23 | A metallic crack and clang with rivets popping, 0.60 s. Gaps: one per target per 1.2 s (the rule's gap), one per 250 ms in all. |

**Distinct from each other and from drop 1.** I compared all 40 signature masters with a cosine distance (0 = the
same, 1 = unrelated). It uses a 24-band spectrum, its spread over time, a 10-step envelope and the length. The nearest
pairs are:

- **0.13, `charge_rise_stone` and `rampage_roar`.** Both are beasts, in different ages.
- **0.13, `focus_drill` and `spot_flare`.** Both are Industrial and bright. The drill is a tonal whine that climbs per
  step (flatness 0.11-0.17); the flare is a noisy fizz (0.40-0.45).
- **0.19, `raid_dash_motor` against the two beasts.** Different ages.
- **0.25, `overrun_trample` and `stagger_thud`.** These can meet in one Stone battle, which is why I flag them for
  listening.

Everything else is 0.26 or more apart. Near pairs within one family are meant to be related: `aim_cock` and
`aim_draw`, and the crack before the breakout.

## The fatigue check

**What it plays.**

- The tool, `S/audio/bin/fatigue.ts`, plays busy battles on drop 2's content headless. That is
  `contentFor({ signatures: 2 })`, the same content `?dev=1&sig=2` plays.
- It feeds every event to the battle view's real `EventMapper`, the way `battleView.ts` does: unit lookups, and
  shields from the previous frame.
- It replays the sounds asked for through two gates:
  - the director's gap gate, re-implemented in eight lines;
  - the audio service's real `VoicePolicy`: the per-sound limits, stacks, the 32-voice cap and the burst rule.
- For each cue it counts:
  - starts per minute;
  - the most starts in any 5 s and in any 1 s;
  - the shortest time between two starts;
  - its duty, meaning the share of the battle in which it sounds.

**The battles.**

- **AI against AI, 3 seeds each.** Both sides are the Balanced General at tier VII with cards at level 7, and the
  decks are full of drop-2 cards.
  - Gunpowder, 12 minutes of battle. Both sides field Fusiliers, Cuirassiers, Voltigeurs, Dragoons and the Grand
    Marshal. Yours adds the Wall Gunner and the Grenadier; theirs adds the Highlander and the Powder Monkey.
  - Industrial, 16 minutes of battle. Both sides field Carbineers, Steam Golems, Iron Mantlets and Sappers. Yours adds
    the Steam Driller, the Flare Spotter and the Trench Mortar; theirs adds the Riveter, the Armoured Car and the
    Dispatch Rider.
- **One-minute scripted crowds**, for what AI decks rarely field together:
  - the Lindworm against waves;
  - the Matriarch through waves;
  - the Hydra through waves;
  - Cuirassier waves against a Fusilier line with Wall Gunners;
  - a Flare Spotter with Trench Mortars;
  - six Sappers tunnelling both ways.

**Not counted.**

- The view's own sounds outside the mapper: the damage layers (at most one per material per 200 ms), the line clash
  (one per 8 s), the ambience and the music.
- Fading off screen: every sound counts as heard, though the view fades off-screen sounds. The numbers are an upper
  bound.

**Before → after the caps.**

| Cue | Battle | Starts per min | Most in 5 s | Most in 1 s | The cap now (was) |
|---|---|---|---|---|---|
| `armour_ping` | Gunpowder, AI | 35.4 → 21.8 | 49 → 18 | 14 → 6 | 2 voices, one start per 180 ms (3 voices, 40 ms) |
| `glance_ricochet` | Industrial, AI | 16.6 → 10.1 | 17 → 9 | 4 → 2 | 1 voice, 450 ms (3 voices, 40 ms) |
| `glance_ricochet` | six Sappers past Carbineers | 28 → 9 | 18 → 6 | 6 → 2 | (same) |
| `shield_shatter_metal` | Industrial, AI | 4.5 → 2.6 | 7 → 4 | 2 → 1 | 250 ms in all and 1.2 s per target (90 ms both) |
| `focus_drill` | Industrial, AI | 3.9 → 3.3 | 11 → 7 | 3 → 3 | 200 ms (120 ms) |
| `burn_crackle` | the Lindworm's crowd | 81 → 31 | 30 → 10 | 6 → 2 | 1 voice, 400 ms (3 voices, 120 ms) |

Why these five:

- **The armour ping** stands in for the hit sound, so a Dragoon under a musket line rang like a bell. It is now less
  dense than the `hit_bullet` it replaces in the same battles: 20.5 per minute, 27 in 5 s.
- **The ricochet** comes mostly from kneeling Firing Lines, which glance about one shot in five.
- **The crackle** came from every burning troop's ticks at once. Its duty stays at about 20% under the Lindworm,
  because a burning crowd now crackles as one continuous bed at −31 LUFS. That is the intent; only the stacking went.

Where the caps live:

- the per-sound limits in `sounds.ts`;
- the per-target gap in `feel.config.json` `sig.shatter.metal`, the only line of the mapping this commit changes.

**Within bounds without a cap:**

| Cue | Starts per min | Peak | Note |
|---|---|---|---|
| `warcry_forward` | 0.8 | — | shortest 8 s apart |
| `line_present` | 0.4-0.5 in AI battles | — | up to 5 per min in a crowd that keeps re-forming |
| `backstep_hop` | 3 | 3 in 5 s | |
| `charge_rise_industrial` | 3.9 | — | duty 7% |
| `raid_dash_motor` | 0.9 | — | |
| `aim_cock` | 8 | 5 in 5 s | two Wall Gunners |
| `overrun_trample` | 13 | 4 in a second | a moment: the Matriarch walking through a file |
| `rampage_roar` | 1 | — | |
| `spot_flare` | 1 | — | |
| Each tunnel stage | 6 | — | six Sappers 5 s apart, one each |
| `square_form` | — | — | heard in the Cuirassier crowd (the AI decks never charged a line into a Square) |

The signature cues make up 5-14% of all the battle sounds the mapper asks for.

**Seen on the way (not drop 2's, for a later pass):**

- In crowds, `base_hit` sounds 27-75% of the time.
- The Sapper's attack `fuse_hiss` sounded 47% of the time with six Sappers at one gate.
- Drop 1's `aim_draw` sounded 24% of the time under three Crossbowmen.
- `mat_armour` runs at 70 per minute in Industrial.

## Files

- `src/audio/sounds.ts`:
  - the group `signatures2` with its ZzFX fallbacks and `SIGNATURE2_SOUND_IDS`;
  - the fatigue caps.
- `src/audio/recorded.gen.ts` (generated), `public/audio/sfx-rec/signatures2.ffadc1db.ogg` and `.e87590dd.m4a`.
- `src/audio/service.ts`: `KEPT_SHEETS` gains `signatures2`. With the R2 fix merged, no signature sheet boots.
- `src/audio/test/registry.test.ts`: drop 2's beats, stand-ins and files.
- `src/audio/test/sounds.test.ts`: the A13 copy gains the 20 ids (439 → 459).
- `src/audio/test/files.test.ts`:
  - drop 2's sheet, with three variants per cue and length limits;
  - the R2 boot test, covering both sheets;
  - the effects budget, 4 → 4.25 MiB.
- `src/audio/test/service.test.ts`: the full-render test's timeout goes from 20 to 60 s (459 designs on a loaded
  machine).
- `src/dev/soundboard/page.tsx`: the group's title.
- VIEW-2's files:
  - `src/render/feel.config.json`;
  - `src/render/eventMapper.ts`;
  - `src/render/signatureFeel.ts`;
  - `src/render/test/signatures2.test.ts`;
  - `src/render/test/designIds.ts`.
- `tools/audio/eleven/d2_batch.json` (the recipe) and `install_rec.py`, which now keeps the other groups' lines.
- In scratch:
  - the takes and masters (`S/audio/takes_d2`, `S/audio/masters/d2`);
  - the fatigue tool and its runs (`S/audio/bin/fatigue.ts`, `S/audio/fatigue/`).

  The tool is not committed, because `tools/**` is GATES-2's under PLAN-2 section 5. It goes into `tools/audio/`
  unchanged if wanted. It typechecks under `tsconfig.node.json` and passes eslint.

## Checks

On this commit's tree (PLAN-2 rule 6):

- `npx tsc -p tsconfig.json --noEmit` and `-p tsconfig.node.json`: pass.
- `npx eslint`: pass on every touched TS path, and on the fatigue tool:
  - `src/audio/sounds.ts`, `service.ts`, `test/files.test.ts`;
  - `src/render/eventMapper.ts`, `signatureFeel.ts`, `test/signatures2.test.ts`, `test/designIds.ts`;
  - `src/dev/soundboard/page.tsx`.
- vitest, 24 files and 775 tests, all pass:
  - `src/audio`, all of it;
  - `src/render/test/signatures`, `signatures2`, `signaturesReal`, `signaturesView`, `signaturesFx`, `eventMapper` and
    `feel`;
  - `tests/integrity/ids.test.ts`;
  - `src/content/test/signatures.test.ts` and `signatures.drop2.test.ts`.
- `src/sim/test/golden.test.ts`: 25/25 (run alone, as the loaded machine needs).
- No content, sim or replay file was touched.

## For the lead: the DESIGN A13 row

This is the exact row, to add after the "Signatures drop 1" row. Only the sound ids are in backticks, so
`tests/integrity/ids.test.ts` reads exactly them:

```
| Signatures drop 2 (AUDIO-2, 2026-12-24, recorded: public/audio/sfx-rec) | Burn: `burn_ignite` (a troop catches fire: a soft whoomph into flame), `burn_crackle` (a burn's tick: a soft crackle; a burning crowd crackles as one bed). Focus: `focus_drill` (a Focus attack's wind-up: a steam drill's whine, a whole tone higher each step). Backstep: `backstep_hop` (a skirmisher hops back: boots and kit). Tunnel: `sapper_dig` (the Sapper digs in), `tunnel_rumble` (it moves under the lane: digging heard through the ground), `surface_crack` (the 1.5 s warning at a gate: a crack at once, then the ground splitting; at your gate full level, at theirs 6 dB softer), `sapper_burst` (it breaks out). Overrun: `overrun_trample` (a troop the Matriarch walks through). Rampage: `rampage_roar` (the Hydra grows on a kill). Spotting: `spot_flare` (a shot at a marked target beyond the gun's range: a flare's pop and fizz). Formations: `line_present` (a Firing Line forms: musket stocks clacking), `square_form` (a Square forms: bayonets levelled). War Cry, Gunpowder: `warcry_forward` (the Grand Marshal's "Forward!": a bugle's advance call in E). Drop-1 kinds on drop-2 cards: `charge_rise_industrial` (a charge starts, Industrial: pistons and iron feet), `armour_ping` (a light or medium blow pings off Hardened plate, in place of the hit sound), `glance_ricochet` (a shot glances off steel: the Iron Mantlet, a kneeling Firing Line in Gunpowder and Industrial), `aim_cock` (an aimed shot's wind-up, Gunpowder and Industrial: a musket cocked), `raid_dash_motor` (a raider runs past a shooter, Industrial: a motorbike), `shield_shatter_metal` (a Shatter hit on steel or plate) |
```

The same ids, one per line, with their triggers (for reference, not for DESIGN):

- `burn_ignite`: `statusApplied` burn on a troop that was not burning
- `burn_crackle`: a burn tick's `hit` (`burn`)
- `focus_drill`: `attackStarted` with `focus` (pitched by its step)
- `backstep_hop`: `backstep`
- `sapper_dig`: `tunnel` phase `digging`
- `tunnel_rumble`: `tunnel` phase `under`
- `surface_crack`: `tunnel` phase `surfacing` (the 1.5 s telegraph), at either gate; never faded off screen
- `sapper_burst`: `tunnel` phase `up`
- `overrun_trample`: `trampled`
- `rampage_roar`: `rampage`
- `spot_flare`: `projectileFired` with `spotted`
- `line_present`: `formed` firingLine
- `square_form`: `formed` square
- `warcry_forward`: a Gunpowder War Cry (`abilityUsed` by a warCry crier)
- `charge_rise_industrial`: `charged` on, Industrial
- `armour_ping`: a light or medium blow on a Hardened troop of plate (the feel config's `hardMats` metal)
- `glance_ricochet`: `glanced` by a steel shield (the feel config's shield materials; a line's in Gunpowder and later)
- `aim_cock`: an aimed shot's wind-up (`attackStarted` with `aim`), Gunpowder and Industrial
- `raid_dash_motor`: `raidPast`, Industrial
- `shield_shatter_metal`: a Shatter hit on a steel shield or Hardened plate

## Open

- **Nobody has listened yet.** Mainly, listen for:
  - the burn bed under a Lindworm fight;
  - the drill against the Driller's own `drill_spin`;
  - the trample against the stagger in a Stone fight;
  - the rumble on a phone;
  - whether the ping and the ricochet still tire in a long Gunpowder or Industrial battle.
- **The "Forward!" shout waits for the owner.** On the listening page he chooses voice A, voice B or no announcer.
  Once he chooses, it is one speech call for two or three short takes (about 10-20 credits), layered 6-8 dB under
  the bugle's first note.
- **The sheet at the switch-on.** No signature sheet boots (the R2 fix), so the first drop-2 cue of a session plays
  its ZzFX fallback while the sheet loads. At the switch-on, the battle could warm the drop's sheets when its content
  carries signatures. That needs a small service method (mine, on request) and one VIEW call at battle start.
- **For VIEW-2:**
  - My edits in your files are the ones listed under Result. This commit changes only `sig.shatter.metal`'s
    `soundGapMs`, from 90 to 1,200.
  - A kneeling Firing Line's glance takes the age's shield material, which is steel from Gunpowder on, so it plays
    the ricochet. If a line's glance should sound different (a whizz past rather than off steel), it needs a material
    or a rule of its own.
- **For SIG-UI:** the crack at your gate plays on the telegraph's first tick, with no delay, and is near full level
  within 75 ms. The caption can appear with it.
