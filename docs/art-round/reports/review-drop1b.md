# REVIEW job 9b: signatures drop 1, the player's side

Reviewer: REVIEW job 9b (brief `docs/art-round/review-9b.md`), branch `review-drop1b`, from `main-ipy06f` 2c50647.
Dev server: `http://localhost:5173/?dev=1&sig=1`. Probe scripts: `tools/review-drop1b/`.

Status: in progress (this file is committed as I go; the final commit says "REVIEW job 9b: final").

## Assumptions

- `docs/signatures/video-1.md` (item 10) does not exist in this checkout or in any branch I can see; nor does a
  section 9 in `docs/signatures/PLAN.md` (it ends at section 8). See item 10 for what I did instead.

## 1. Audio

**How I checked.** I read the sound registry (`src/audio/sounds.ts`, `assets.gen.ts`), the feel rules
(`src/render/feel.config.json`, keys `sig.*` and `signature.warCrySounds`), the event mapper
(`src/render/eventMapper.ts`) and the compiled drop-1 content (`tools/review-drop1b/numbers.ts`). This container has no
audio output, so I did not listen; every finding below is about which sound plays, at what level and gap, not about
the sound itself.

**None of the 16 drop-1 sound ids exists.** `charge_rise`, `shield_glance`, `armour_clink`, `shield_shatter`,
`aim_draw`, `warcry_horn`, `warcry_tune`, `warcry_fanfare`, `raid_dash`, `plunder_coins`, `shield_lock`, `pike_set`,
`legion_lock`, `legion_glance`, `legion_break` and `gladius_thrust` are registered nowhere in `src/audio`. AUDIO's job
(`docs/signatures/audio-1.md`) has not landed. The view plays SIG-VIEW's stand-ins from the existing bank instead
(`view.md`, "The mapping"):

| Beat | Planned id | Plays now | Level, gap | Judgement |
|---|---|---|---|---|
| charge starts | `charge_rise` | `swing_whoosh` | -6 dB, 150 ms | the generic melee swing; a charge sounds like any swing |
| charge hit | (impact) | `clash_crash` | -5 dB, 120 ms | fine as an impact |
| shove (stagger) | (none planned) | `leap_land` | -6 dB, 120 ms | a landing thud; acceptable |
| glance off hide or wood | `shield_glance` | `mat_wood` | -4 dB, 90 ms | the material hit sound; reads as "hit wood", not "glanced" |
| glance off bronze, metal | `shield_glance` | `mat_armour` | -5 dB, 90 ms | same as the Hardened clink below: two different mechanics, one sound |
| Hardened clink | `armour_clink` | `mat_armour` (through the hit rule) | | same as the glance |
| Shatter | `shield_shatter` | `hit_armor_crack` | 0 dB, 90 ms | the Anti-heavy crack: Shatter and a ×3 Anti-heavy hit sound the same |
| aim | `aim_draw` | `power_lock` | -12 dB, 300 ms | **the power targeting lock**: an enemy Belly Bowman's aim sounds like a power locking on |
| raider passes | `raid_dash` | `swing_whoosh` | -6 dB, 400 ms | the generic swing again |
| Plunder | `plunder_coins` | `coin_gain` | 0 dB, 150 ms | **the player's own coin-gain sound**, also when the enemy steals the player's gold |
| Shield Wall forms | `shield_lock` | `stance_hold` | -8 dB, 600 ms | **the Hold stance button's sound** (`shield_up`) |
| Phalanx forms | `pike_set` | `brace_clank` | -6 dB, 600 ms | the brace clank; fine |
| Pack forms | (none) | none | | silent; the howl ring is visual only |
| testudo lock | `legion_lock` | `stance_hold` | -4 dB, 300 ms | the Hold button's sound again, louder |
| testudo glance | `legion_glance` | `mat_armour` | -7 dB, 120 ms | |
| testudo break | `legion_break` | `swing_whoosh` | -4 dB, 300 ms | the generic swing |
| Legion's attack | `gladius_thrust` | **nothing** | | `legion.attacks[0].sfx` is `'gladius_thrust'`, which the service drops as unknown (`service.ts` `dropped.unknown`): every Legion stab is silent |
| War Cry, Stone | `warcry_horn` | `escalate_horn` | 0 dB, 600 ms per side | **the match's escalation bell** (`like(B.siege_bell)`), the cue that means "Overdrive / Final Bell is coming"; every 12 s per Elk |
| War Cry, Bronze | `warcry_tune` | `aulos_note` | 0 dB | **the Aulos Piper's own attack sound**, which it already plays every 1.2 s: the cry is lost in its own tooting |
| War Cry, Medieval | `warcry_fanfare` | `trumpet_toot` | 0 dB | **the Herald's own attack sound** (every 1.2 s); the same problem |

Findings:

- **S1 (for the switch-on, not for the preview): the drop has no sounds of its own.** The switch-on checklist in
  `PLAN.md` 7 says "the clips and sounds installed". As it stands, 4 of the stand-ins collide with sounds that already
  mean something else to the player: the escalation bell (Stone War Cry), the Hold button (Shield Wall, testudo), the
  power lock (aim) and the coin gain (enemy Plunder). A player who hears the escalation bell every 12 s from an enemy
  Elk learns to ignore the real escalation; a player who hears their own coin sound while the enemy steals their gold
  hears the opposite of what happened. Fix: AUDIO's 16 ids, or, if they cannot land before the switch-on, at least
  move these four stand-ins off sounds with another meaning (for example a pitched `swing_whoosh` for the aim, a
  lower, muffled `coin_loss`-style variant for enemy Plunder, any short horn or drum hit that is not the escalation
  bell for the Stone cry, `brace_clank` pitched up for the wall and shell locks).
- **S1: the Legion attacks in silence** (`gladius_thrust` unregistered). Moot while the Legion is `released: false`
  (item 9), but it must not ship that way. Fix: register `gladius_thrust`, or point its `sfx` at an existing stab
  (`squire_jab`, `dagger_stab`) until it exists. Also add a content test that every `sfx` of `contentFor(1)` exists in
  the registry; today nothing checks it (CONTENT's report says so: "nothing live checks it until the switch").
- **S2: the Bronze and Medieval War Cries are not distinct.** The cry should be the loudest, rarest thing a supporter
  does; today it is the same note the supporter plays 8 to 12 times between two cries. With the real stingers this
  goes away; until then, play the age's stinger at least 3 semitones lower and longer, or skip the attack sound of the
  crier on the tick it cries.
- **War Cries over a long battle.** Gap 600 ms per side, no volume cut, no per-crier rate limit beyond the ability's
  own period (Elk 12 s, Piper 10 s, Herald 9 s). Two Heralds and an Elk on one side (a Tempest deck) give one cry
  about every 3-4 s with no fall-off. I recommend the stinger's own gap per side at 4 s and -3 dB on the enemy's cries
  (the research-done cue already does this, `volumeDb: -10` for the enemy).
- **Nit: Shatter and the Anti-heavy ×3 crack share one sound**, as do the Hardened clink and the bronze glance. When the
  real ids land, keep them apart: those are four different answers to four different problems.
- **Levels:** every stand-in sits below the impacts (-4 to -12 dB, A13's rule that the impact is loudest), except the
  War Cry and Plunder at 0 dB. Plunder at 0 dB is right for your own raider; for the enemy's it should be the loss cue
  (see above).

**Still silent:** `gladius_thrust` (the Legion's every attack) and the Pack forming. Everything else plays a stand-in.
