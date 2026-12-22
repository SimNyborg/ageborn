# REVIEW job 9b: signatures drop 1, the player's side

Reviewer: REVIEW job 9b (brief `docs/art-round/review-9b.md`), branch `review-drop1b`, from `main-ipy06f` 2c50647.
Dev server: `http://localhost:5173/?dev=1&sig=1`. Probe scripts: `tools/review-drop1b/`.

Status: final. The verdict is at the end.

## Assumptions

- `docs/signatures/video-1.md` (item 10) does not exist in this checkout or in any branch I can see; nor does a
  section 9 in `docs/signatures/PLAN.md` (it ends at section 8). See item 10 for what I did instead.
- This container has no audio output. Item 1 judges which sound plays where, at what level and gap, not how it sounds.
- Matches were played by the dev autopilot (`setAutopilot`), not by hand; it plays like an average new player. Where
  that limits a finding, the item says so.
- Balance numbers are smoke runs (100 paired matches a row); I give the 95% intervals and do not grade on noise.
- I do not repeat review 9's items (readability of each tell in High, art, UI, copy style, uniqueness, formations,
  bots, frame time, the AI-tells pass). Where a finding here touches one of them, it says so.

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

## 2. Graphics Lite and Reduce motion

**How I checked.** `tools/review-drop1b/probe-sigfx-cap.mjs` on the sigfx dev page with the real scenes
(`?dev=1[&lite=1|&reduce=1]#sigfx/r.<scene>`, 844x390, frame-exact stepping): every drop-1 beat of all 16 real scenes
captured 2 and 8 ticks after the event, in High, Lite and Reduce motion (about 140 frames per mode), then compared
side by side, beat by beat. I also read what each setting removes (`signatureFeel.ts`, `signatureRecipes.ts`).

**What the settings remove.** Lite halves the pieces and drops the loose particles (dust, chunks, sparks, the bloom and
second ring on a charge hit) but keeps every tell's sprites. Reduce motion drops the charge's dust trail, the aim
line's marching dashes, half of the raider's weave, the shell's glance shudder and the legionaries' lock and break
clips (a cross-fade instead), slows some of the remaining particles (the shove dust to 60%), and removes the chunks and clods.

| Tell | High | Lite | Reduce motion |
|---|---|---|---|
| State pips (charging, aiming, raider) | read | read | read (static) |
| Formation glyphs and bands (Shield Wall, Phalanx, Wedge, Pack, Tortoise) | read | read | read |
| Aim: sight line and reticle | read | read | read (the line stands still) |
| Cover and Shield Wall glance (the arc and the shield ring) | read | read | read |
| Hardened clink | small, reads | smaller (no sparks) | as Lite |
| Shatter crack | read | read (half the shards) | read |
| War Cry ring and flash | read | read | read |
| Plunder coins | read | read | read |
| Raider running past | streaks and pip | streaks and pip | **pip only** (no streaks) |
| Charge | trail, lean, pip | lean, pip, lighter trail | lean and pip, no trail |
| Testudo close, glance, open | glyph, lock clip, shudder | the same | glyph only; the lock is a cross-fade |
| Stagger (shove) | faint | **almost nothing** | faint |

Findings:

- **Every tell that names a state survives both settings**: the pips, glyphs and bands are sprites and are the same in
  all three modes. A player with Lite or Reduce on can still see who is charging, aiming, raiding or in a formation.
- **S2: the stagger is the one tell that does not survive Lite.** Drop 1's shove has `knockback: 0`, so
  `fx.shove_dust` gets a distance of 0 and draws its minimum: two 8 lu furrows and a ring at alpha 0.24. In High the
  dust particles carry it; Lite removes them, which leaves a faint ring at the victim's feet: in my captures it is a small
  grey puff that I only noticed when zoomed in. The eventMapper even passes `knockback ?? 20`, a fallback meant for a shove that pushes.
  Since the stagger's whole effect is a spoiled swing, the tell belongs on the victim: a short recoil or "dazed" beat
  on the target (a pose or a 300 ms wobble of its HP pip), which is not a particle and so survives Lite and Reduce.
  Review 9 covers the stagger's readability in High; this is the Lite part of it.
- **Nit: in Reduce motion the raider has only its pip.** The streaks are the part that says "it is running past",
  and they are drawn as fast-moving lines, so dropping them is right. A static alternative (the pip's glyph pointing
  forward, or a ghost silhouette 10 lu behind for 200 ms) would keep the "past" in "runs past".
- **Nit: with Reduce motion, a closed testudo and an open one differ only by the glyph** (no lock clip). This is the
  same weakness as in High (item 9); lowering the roof shields in the "opening" pose itself, rather than in the clip,
  fixes both.

## 3. Colour vision

**How I checked.** I ran the Machado (2009) full-severity matrices for deuteranopia, protanopia and tritanopia (in
linear RGB) over the sigfx captures at 844x390 (shield wall, phalanx, pack, aim, raider, charge pip, testudo, wedge,
with zoomed crops of the glyphs and pips on both sides), and computed the team colours' separation (CIELAB ΔE) and the
contrast of the white glyph on each team disc, for all three team presets. For the keyword chips I read
`keywordChip.css` and the icon recipe (`signatureRecipes.ts`) rather than screenshotting the card screens.

**How the tells are coloured.** No drop-1 tell carries its meaning in hue. The formation glyphs and state pips are a
white shape on a team-coloured disc with an ink rim; the formation band is the team colour under the members' feet;
the aim line is a dark shadow, the team colour and a white dashed core; glances, clinks, cracks and the War Cry flash
are white, cream and grey. The keyword chips are deliberately hue-free (a charcoal disc with the white glyph, the
CSS's own rule "a keyword has no colour meaning"), so colour vision cannot merge two keywords.

| Preset | Team ΔE normal / deut / prot / trit | White on the player's disc | White on the enemy's disc (normal, deut, prot, trit) |
|---|---|---|---|
| default (blue, orange) | 136 / 141 / 130 / 92 | 3.9:1 | 2.5, 2.3, 3.0, 2.7 :1 |
| blueYellow | 148 / 150 / 145 / 69 | 3.9:1 | 1.7, 1.6, 1.8, 1.8 :1 |
| highContrast | 142 / 142 / 124 / 105 | 5.7:1 | 2.9, 2.5, 3.8, 3.4 :1 |

Findings:

- **The team split survives all three deficiencies** in every preset (ΔE 69 or more; in tritanopia blue turns teal and
  orange turns pink, still far apart). Which side a glyph belongs to is always clear.
- **Shapes carry the meaning, so no two tells collapse into one** under any simulation. What limits them is size, not
  colour (17 px glyphs and 13 px pips at 844x390; review 9's scope).
- **S2: the white glyph on the enemy's disc is low contrast, and worst on the preset a colour-blind player picks.** On
  the default orange it is 2.5:1 (2.3:1 in deuteranopia); on `blueYellow`, the preset offered for colour vision, it
  is 1.6 to 1.8:1. The ink rim around the disc keeps the disc visible, but the shape inside it, which is the only
  thing that says "Phalanx" or "Aiming", is a pale shape on a pale disc. At 13 to 17 px this is where an enemy's aim
  pip or Wedge glyph gets lost. Fix: give the white shape a 1 px ink outline (the `ink` 0x4a3f36 the icons already
  have in `ICON_PALETTE`), or draw the disc in a darkened team colour (`shade(team, 0.3)`), which brings the
  yellow disc to about 3:1 without changing which side it reads as. The player's own blue disc (3.9:1) needs nothing.
- **The keyword chips are fine** (white on charcoal, far above 4.5:1; no hue meaning). The bands are the team colour,
  which is the one thing a band has to say.

## 4. The named counters, read as a player

I read every "Weak:" line (`card.<id>.weak`) against the card's `signature.counters` in `drop1.ts` and asked: would a
player who reads it believe it, own the card it names, and win with it?

- **Most lines work.** They name a card and say why in a few words ("Spear Hunter (braced)", "the Pebbler's bouncing
  rocks", "Shield Bearer (blocks its javelins)"). The pattern "card (why)" is the right one and is used consistently.
- **S2: "Shove" no longer reads right, and two Weak lines still promise a push.** Drop 1's shove only staggers
  (`knockback: 0`), but the keyword is "Shove", the effect is `fx.shove_dust` "along the push", and two lines still say
  "too big to push far": `card.bonker.weak` ("Tuskback and Woolly Rhino (too big to push far), ...") and
  `card.hoplite.weak` ("War Chariot and War Elephant (too big to push far), ..."). A player reading them looks for a
  push that never happens. The keyword's own rule (`kw.shove.rule`) already says "staggers". Fix: rename the keyword
  to **"Stagger"** (7 letters, inside the 12-letter chip limit; the flavour names "Bonk" and "Shield Bash" stay), and
  rewrite the two lines to the real reason: "Tuskback and Woolly Rhino (they shrug off a spoiled swing)" and "War
  Chariot and War Elephant (they shrug off a spoiled swing)". If "Shove" is kept because drop 2's Steam Tractor and
  Assault Gun will push, keep it then; for drop 1 it describes the wrong thing. The aim caption ("Aimed shot: shove
  or stun the shooter to spoil it") then says "stagger or stun".
- **S2: the Siege Belfry (Kennel Master) is believable only with its reason.** A player facing a big siege tower
  reaches for the Pikeman (Anti-heavy, ×3, and the Pikeman's own Strong line says "Knights and the Battering Ram").
  The Belfry's line, "The Kennel Master's hounds: they keep coming at the tower and the Footmen that jump out", names
  the card but not why the obvious answer fails. Fix: "Pikemen break the tower but lose to the Footmen inside; the
  Kennel Master's hounds keep coming at both." Same for the Wooden Horse below.
- **S2: the Wooden Horse (Bronze Colossus) names a counter most players cannot use.** A 350-gold Legendary as the
  answer to a 200-gold Epic, which a new Bronze player rarely owns, reads as "there is no answer". The line is true
  (with its riders counted only the Colossus wins at equal gold), but a player needs the two-step answer that a
  cheap deck has: "Phalangites and the War Elephant break the horse; keep a Hoplite back for the two that jump out.
  The Bronze Colossus crushes both." It is longer, but the Weak line is on the detail screen, not the chip.
- **Nit: the Shield Bearer names the Bronze Colossus** (a 350 Legendary against a 50 Common). True, but no player
  answers a Common with a Legendary. The two others (Cretan Archer, Scorpion) are the useful ones; put the Colossus
  last or drop it from the line (it can stay in `counters` for G2).
- **The Mammoth Matriarch keeps a class answer:** "Spear Hunter and Boulder Hurler: braced, triple damage." A player
  believes it (both cards say "triple damage to armored"), and it matches what the Spear Hunter's own Strong line
  promises ("Heavies and the Mammoth Matriarch"). It is honest as a class answer. The G3 gap (no same-age card beats her
  at equal gold) is a tuning matter, not a copy one; no change to the line.
- **The Kennel Master names one counter** (the Yeoman Archer) and the line explains it well. Fine.
- **The War Elephant's "the War Chariot's charge"** is believable (a charge is a big hit) and the chariot is a starter,
  so every Bronze player owns it. Good.

## 5. The strings against the tuned numbers

Checked every drop-1 `card.<id>.sig.desc`, `strong`, `weak`, `kw.*`, `formation.*`, `card.legion.*` and `hint.sig.*`
against the compiled `contentFor({ signatures: 1 })` (dump: `npx tsx tools/review-drop1b/numbers.ts`). The aim time is
the windup, `windupPct` × `intervalMs`.

| String | Says | Sim | Verdict |
|---|---|---|---|
| `card.belly_bowman.sig.desc` | about 1.4 s; triple to armored and mech | 70% of 2,000 ms = 1.40 s; ×3 armored and mech | correct |
| `card.crossbowman.sig.desc` | about 1.7 s; 25% harder against armour; ground and air | 70% of 2,500 ms = 1.75 s; ×1.25 armored; hits air | nit: 1.75 rounds to 1.8 |
| `card.bonker.sig.desc`, `kw.shove.rule` | every third bonk staggers | `shove { every: 3, knockback: 0 }`, damage 17 | correct |
| `card.hoplite.sig.desc` | every third blow ... staggers | same, damage 19 | correct |
| `card.elk_chieftain.sig.desc` | every 12 s; faster and harder for 4 s; antlers sweep two | 12,000 ms, radius 200, +20% speed and +15% damage for 4,000 ms, 8 targets; cleave 2 | correct (no numbers for the boons; fine) |
| `card.aulos_piper.sig.desc` | every 10 s; 30% faster for 4 s | 10,000 ms, radius 180, +30% speed 4,000 ms | correct |
| `card.herald.desc` (kept) | every 9 s shields the 4 nearest (61 for 5 s) | 9,000 ms, 4 targets, shield 61, 5,000 ms | correct; note it cries every 9 s, outside the brief's "10-15 s" |
| `card.kennel_master.sig.desc` | a War Hound every 9 s, two at a time; hounds leap the front and **hunt in packs** | summon every 9,000 ms (first at 2 s), at most 2 alive; hound `pounce` search 150 | the numbers are right; **"hunt in packs" is wrong**, see below |
| `card.brigand.sig.desc` | steals 3 gold; double at the base | `plunderGold: 3`; 52 to the base against 26 | correct |
| `card.torch_runner.sig.desc` | its torch deals double | 40 against 20 | correct |
| `card.thracian_raider.sig.desc` | its blade deals double | 41 against 22 (×1.86) | close enough |
| `card.woolly_rhino.sig.desc`, `card.war_elephant.sig.desc` | 5 weaker, 6 weaker | `hardened.perHit` 5 and 6 | correct |
| `card.bolas_thrower.sig.desc` | 35% for 2 s | slow 3,500 bp, 2,000 ms | correct |
| `card.longbowman.sig.desc` | 20% for 1.5 s; ground and air | slow 2,000 bp, 1,500 ms; hits air | correct |
| `card.tuskback/war_chariot/destrier_knight.sig.desc` | first hit double and knocks back | ×2, knockback 30, run-up 120 | correct |
| `card.scorpion.sig.desc` | up to 3 in a row; not within 150 or air; quarter to bases | pierce 3; `minRange` 150; ground only; 16 = 64 / 4 | correct |
| `card.mangonel_cart.sig.desc` | big splash; not within 150 or air; quarter to bases | splash 50; `minRange` 150; 20 = 82 / 4 rounded down | correct |
| `card.ursa_paladin.sig.desc` | every 15 s stuns for 1 s, Legendaries half; cleaves two | 15,000 ms, radius 110, 1,000 / 500 ms; cleave 2 | correct |
| `card.beast_caller.sig.desc` | a Cave Pup every 8 s, two at a time | 8,000 ms, at most 2 | correct |
| `card.flailman.sig.desc` | ignores cover and armour, smashes shields | `shatter: true` | correct |
| `card.legion.desc` | 70% less from arrows, javelins, stones **and bolts**; half pace; no attacks | `bp` 7,000; stops blunt, pierce, slash; `paceBp` 5,000 | see below |
| `kw.warCry.rule` | "every few seconds" | 9 to 12 s | nit: "every 10 s or so" |
| `kw.siegeRange.rule`, `kw.raider.rule`, `kw.cover.rule`, `kw.hardened.rule`, `kw.shatter.rule`, `kw.aimedShot.rule`, `kw.testudo.rule` | | | correct |
| `formation.*.rule` (Shield Wall, Phalanx, Wedge, Pack, Tortoise) | 2+, a spear behind a shield or shove troop, 2+ charging, 3+ beasts | `links` min 2, Phalanx pair, Wedge min 2, Pack min 3 | correct |
| `hint.sig.*` (5 captions) | | | correct (see item 6 for how they teach) |

Findings:

- **S2: the Kennel Master's "hunt in packs" cannot happen with one Kennel Master.** A Pack needs 3 linked beasts
  (`links.pack.min` 3); the Kennel Master keeps at most 2 hounds (`maxAlive` 2), and the War Hound is the only beast in
  Medieval (the formation roles by age: Stone has the wolves, pups and the Sabertooth; Bronze has no beast at all;
  Medieval only the hound). So a player who plays one Kennel Master, reads "hunt in packs" and sees the "Forms: Pack"
  chip on the hound never sees a Pack. Fix: "... Hounds leap the front at enemy shooters; with a second Kennel Master
  they hunt as a Pack." (or drop the clause).
- **S2: the Legion's card text says its shields stop "bolts", and its Weak line says "the Scorpion's bolts (they pass
  shields)".** Both are true (a Belly Bowman's or Crossbowman's bolt is a covered pierce shot; the Scorpion's is
  `coverPass`), but on one card the same word means opposite things. Fix: "70% less damage from arrows, javelins,
  stones and crossbow bolts", and keep "the Scorpion's siege bolts" in the Weak line.
- **The tuned numbers made no string stale** except the two "too big to push far" Weak lines (item 4). The lead's
  retunes (Bonker 17, Hoplite 19, Kennel Master HP 225, Belly Bowman 93 per 2.0 s, the raiders' HP, the Elk's HP) are
  either in no string or in the right one.
- **Nit, not player-facing:** the Flailman's comment in `drop1.ts` says "damage 22 -> 31"; the value is 28.

## 6. A new player: matches 1 to 3, the captions, raids

**How I checked.** `tools/review-drop1b/probe-onboarding.mjs`: a fresh preview profile (`?dev=1&sig=1`, phone
844x390), the onboarding run with the dev autopilot through match 1 (Old Grogg, training), match 2 (Pip, Stone L2) and
match 3 (the first Home "Play"), logging every tutorial bubble with its time and every drop-1 sim event. The autopilot
plays a sensible new player's game (it builds, ages and uses stances), not a perfect one. Plus the raid rows of
`sim-cli sigrows --signatures 1` (smoke) for the new-player tiers.

| Match | Opponent | Drop-1 captions shown | Drop-1 events seen | Result |
|---|---|---|---|---|
| 1 | Old Grogg (training) | Cover, at 81.8 s for 5.1 s | 132 shove swings, 3 Shield Walls, 1 Phalanx, no charge | win, base 100% |
| 2 | Pip (Stone L2) | Momentum, at 82 s, while a power tooltip was open | 7 charges, 15 gold plundered by **our** Brigands, 2 glances | win, base 100% |
| 3 | Home Play (AI tier) | none | 80 gold plundered by us; no `raidPast` | win, base 100% |

What a new player meets, in order:

- **Match 1 is already the densest match of the game, and drop 1 adds to it.** The tutorial bubbles at 64 s ("Drag
  arrows ...") and 88.3 s ("Charge attacks. Hold guards your base.") have the Cover caption between them (81.8 s to
  86.9 s). The stance lesson then appears 1.4 s after the Cover caption leaves. A player who has just learnt to drag a
  power reads about shields, straight shots and arcs (two ideas they have not met: nothing in match 1 shoots in an
  arc on purpose) and then has to switch to stances. The Bonker in Grogg's deck also staggers (132 shove swings),
  which is fine visually but is a fourth new thing. **S2. Fix:** no drop-1 caption in the scripted matches (the
  training format, `w1.stone` L1), or at least none within 10 s of a tutorial prompt: let `SignatureCaptions` treat
  "a tutorial prompt is due or was shown in the last 10 s" as busy, and let a caption still waiting when match 1 ends
  carry to match 2. The counts stay per profile, so nothing is lost.
- **The Momentum caption uses the word "Charge" for a second thing.** The HUD's stance button is called "Charge"
  (`hud.en.json`), and match 1 teaches it ("Charge attacks. Hold guards your base."; `tutorial.en.json` also has
  "Tap Charge to attack their base."). A match later, the caption says
  "Charge: its next hit deals double. Spears stop it." A new player reads it as being about the button they have just
  learnt ("my Charge deals double?"). The keyword chip on the cards is "Momentum" (`kw.momentum`), not Charge.
  **S2. Fix:** start the caption with the keyword and say who: "Momentum: a running beast or rider hits double on
  its first blow. Braced spears stop it." It is longer than today's line; if it must stay short, "Momentum: its first
  hit deals double. Braced spears stop it." keeps the keyword, which is the part that matters. (I did not measure
  the longer line in the bubble at 844x390.)
- **No caption says which unit it means.** "its next hit", "Shields stop straight shots": the bubble is fixed at the
  top and nothing on the field is marked while it shows. On a crowded 844x390 lane, the player has to guess which of
  ten troops is meant. Nit (an S2 if the fix above is not done): pulse the event's own tell (the charge streak, the
  glance arc) once more when its caption appears, or add the card's portrait to the bubble's left.
- **The raider caption depends on a raider running past a shooter (`raidPast`), which never happened in my three
  matches**, while 95 gold of plunder did (all by the player's own Brigands; on War Path Medieval L1 the enemy took 17
  gold from the player, item 7). A new player whose gold vanishes from an enemy Brigand's hit at the base gets no
  explanation; the coin sound they hear is their own (item 1). **S2. Fix:** let the raider caption also fire on the
  first enemy `plunder` against the player (text: "Raiders steal gold when they hit your base. Block them with
  melee.") and keep the `raidPast` trigger for the first one.
- **The captions themselves are short, correct and in the copy guide's voice** (item 5). They count per profile, so a
  player who skips one with a tap never sees it again; that is right.

**Do raids feel unfair?** The numbers say no, for now. In the `sigrows` raid rows (smoke, drop 1), a raid deals more
than 30% of the loser's base damage in 14.1% of Short War matches at tier 2 (95% interval 7.8 to 24.0, 71 matches),
11.1% at tier 3 and 9.7% at tier 4; on the War Path, 10.0% of 40 matches in Stone and in Bronze. The mean raid share
of base damage is 4.4% to 10.1%. A raider steals 3 gold per hit, at most 6 at the base, so the loss is small; in my
three matches the player's own Brigands did all the plundering. The feeling of unfairness comes from not
understanding (the sound and the missing caption above), not from the numbers. No comparison with live is possible:
`--signatures` must name a defined drop, and live has no raiders.

## 7. The War Path on `?sig=1`

**How I checked.** `tools/review-drop1b/probe-warpath.mjs`: the preview profile with every Stone, Bronze and Medieval
node opened, the map panned to each node, the level's preview panel read, Play, the match fast-forwarded with the dev
autopilot, and the drop-1 events counted. Seven levels: L1 and L2 of each age plus Medieval s2. The autopilot plays the
preview's starter War Plan; a loss here says "this level is not a walkover for an average plan", not "this level is too
hard" (that is a win-rate question for `sim-cli`, outside this job).

| Level | Name, General | Drop-1 events (count) | Autopilot |
|---|---|---|---|
| Stone L1 | Training Grounds, Old Grogg | 49 shoves, 7 charges, 3 Phalanxes | win, base 100% |
| Stone L2 | Hold the Line, Pip | 120 shoves, 12 charges, 2 Phalanxes | win, base 100% |
| Bronze L1 | Bronze Dawn, Pip | 45 shoves, 38 charges, 7 Phalanxes, 1 Wedge | win, base 84% |
| Bronze L2 | Shields of Hellas, Kettle | 117 shoves, 6 charges, 4 Packs, 2 Shield Walls, 2 Phalanxes, 35 cover glances | loss, enemy base 93% |
| Medieval L1 | Castle Gate, Kettle | 9 Shield Walls, 5 Phalanxes, 12 charges, 47 glances, 17 gold plundered from the player, 1 raider past | loss, enemy base 28% |
| Medieval L2 | Muddy Fields, Ledger | 11 Shield Walls, 10 Phalanxes, 11 charges, 10 hounds summoned, 70 glances | loss, enemy base 98% |
| Medieval s2 | Snare Wood, Ledger | 21 Shield Walls, 11 Phalanxes, 20 charges, 12 hounds, 84 glances | win, base 78% |

No page errors in any run.

Findings:

- **Every level plays, and the Generals use the drop.** Kettle's and Ledger's Bronze and Medieval decks build Shield
  Walls and Phalanxes on their own; Pip's Tuskbacks and Chariots charge. The level names that used to be flavour now
  describe real mechanics, mostly in the player's favour: "Shields of Hellas" (Kettle forms Shield Walls; 35 shots
  glanced), "Kettle's Charge" (Stone L5; Kettle's Tuskbacks now charge), "Phalanx Puzzle" (Bronze L8, Ledger's Hoplites
  and Phalangites form Phalanxes) and "Pike and Shot" (Medieval L8). That is a good accident; keep the names.
- **Nit: "Spear Wall" (Stone L8) is now one word away from the "Shield Wall" formation** and teaches something else
  (`teach.defences`: "Their archers outrange turrets: research Defences"). A player looks for a formation called Spear
  Wall. Rename to something that does not collide, e.g. "Archers on the Ridge", or leave it (it is L8, after the player
  has met the real Shield Wall).
- **S2 (the same root as item 6): Stone L2's tip says "The enemy rushes: Hold, then Charge."** In drop 1, Pip's deck on that
  level has Tuskbacks and a Woolly Rhino that charge with Momentum, and this is the level where the Momentum caption fires
  ("Charge: its next hit deals double"). Tip and caption use "Charge" for two different things in the same match. The
  fix in item 6 (the caption says "Momentum") is enough; the tip can stay.
- **The difficulty step from Bronze L1 to Bronze L2 and into Medieval looks steeper with drop 1** (three autopilot
  losses in four, two of them with the enemy base above 90%). I cannot say from seven matches whether drop 1 caused it:
  the same probe without `sig=1` would need the live profile, and the autopilot is not a player. Request for the
  balance side: run `sigrows`-style War Path win rates (tier II-IV stand-ins) for Bronze and Medieval L1-L3, live
  against drop 1, before the switch-on. Not graded S1/S2 here because I have no live comparison.
- **"Snare Wood" and the hounds' leap.** The Bear Snares (the s2 node's reward, `trap ... side: 2`) never trigger on a
  leaping unit (`trapSystem`: `e.leapEnd > 0` is skipped), and drop 1 gives the War Hound a 0.5 s leap at shooters
  within 150. A hound that leaps across a snare's pad skips it. The leap needs a shooter within 150, and the snares sit
  near the player's gate in front of the shooters, so it will happen, but rarely (once or twice a match against a hound
  deck). "Ledger's hounds run at the Bear Snares" is only a code comment, and the map text "Snare Wood" promises
  nothing, so no player-facing text is wrong. Nit: if the snares should catch hounds, let a leap that ends on a trap's
  pad trigger it.
- **The map and preview texts read well.** Each preview names the General, says "AI" and "Plays by the same rules as
  you", and shows the objective, ages, rules and the star goal. Nothing in them names a drop-1 mechanic wrongly.

## 8. The Stone and Bronze camps

**What changed.** A camp (War Camp in Stone, a starter fort; Muster Tents in Bronze, War Path L4) costs 150 gold and 6
pop and sends one levy every 10 s, one alive at a time. The levy is 35% of the age's Infantry Common, and drop 1
retuned those Commons: the Bonker hits for 17, so the Cave Youth hits for 5 (was 7); the Hoplite hits for 19, so the
Citizen Levy hits for 6 (was 8). HP is unchanged.

**Is a camp still worth its price?** I ran the fort gates for camps only, live and drop 1 side by side (`sim-cli forts
--mode smoke --kinds camp --rows forced,value,card --formats short`, 100 paired matches a row; smoke, so the
intervals are wide):

| Row | Live | Drop 1 |
|---|---|---|
| Forced mirror, camp Bell Δ (short) | 0.0 pts [-5.6, 5.6] | -1.0 pts [-6.9, 4.9] |
| Fort AI value, camp (tier VII with against without, target 50-62%) | 48.0% | 55.0% |
| Camp against the wall, score Δ, Stone (target ±3) | -1.5 pts [-14.5, 11.5] | +6.0 pts [-7.3, 19.3] |
| Camp against the wall, score Δ, Bronze | +3.5 pts [-8.2, 15.2] | +4.5 pts [-7.9, 16.9] |
| Camp against the wall, Bell Δ, Stone (target ±5) | +6.0 pts [-8.2, 20.2] | **+18.0 pts [5.4, 30.6]** |
| Camp against the wall, Bell Δ, Bronze | +2.0 pts [-11.1, 15.1] | -13.0 pts [-26.5, 0.5] |
| Levies per match, fort kill % (Stone; Bronze) | 10.2, 2.0%; 10.8, 1.6% | 10.9, 2.8%; 11.8, 1.9% |

- **Yes, the camp is still worth its price.** Nothing got worse: the AI's value of a camp went up (48% to 55%, now
  inside its target), and against the wall the camp scores the same or better in both ages. A levy's job is to be a
  body in front of your troops and to tie up enemy swings, and 2 damage less per hit does not change that. I see no
  reason to raise the levy's damage back.
- **Info for the balance side (not a player-facing S1/S2): in Stone, camp games reach the Final Bell more often than
  wall games in drop 1** (Bell Δ +18 points, the interval clear of zero; in live +6). Most of it is the wall rows
  getting shorter (wall Bell 48% → 28%; camp 54% → 46%), so it is the drop changing the wall's games, not the camp
  becoming a stall. Worth one full-mode run (`--mode full`) before the switch-on; the smoke run cannot settle it.
- **Does a levy read as plain militia, with no stagger?** Yes, by construction: `compile.ts` `plainLevy` strips the
  template's signature, formation role and every `shove`, `shatter`, `aim` and `coverPass` field from a levy in a
  signature drop, so a Cave Youth never staggers, never shows a Shield Wall glyph and never gets a keyword chip. Its
  card text ("A very weak levy sent by a War Camp. It always marches.") makes no promise. The levy is drawn as its
  Common at 85% size (`LEVY_VISUALS`: the Cave Youth is a small Bonker, the Citizen Levy a small Hoplite), so it
  swings the Common's plain attack clip. I did not see a levy in a captured frame (the sigfx scenes have no camp); the
  view only plays the shove swing on an `attackStarted` that carries `shove`, which a levy never emits, so I am
  confident but have not watched it.
- **Nit: the Cave Youth looks like a small Bonker, and the Bonker is the card that staggers.** A player who has learnt
  "the Bonker's third bonk staggers" sees a small Bonker that never does. That is acceptable for "plain militia" and
  was already the case before (the Bonker gained the stagger, the levy did not), but a different head or a plain stick
  instead of the club would make the difference visible. Art, optional.

## 9. The Legion: ship it or keep it held back?

**Recommendation: keep it held back (`released: false`) for the switch-on.** Reasons, from the player's side:

1. **It attacks in silence** (`gladius_thrust` is not registered, item 1) and its three testudo sounds are stand-ins,
   two of them the Hold button's sound. A Legendary that a player has waited for must not be the quietest card.
2. **Its formation is not yet worth forming.** G6's testudo row (`formation.off`) is +1.0, against the +2 to +8
   target. A player who reads "Tortoise: arrows glance off" and builds around it gains about one point of win rate.
3. **It plays like a Hoplite.** G4's counter-twin check puts the Hoplite and the Legion at a 0.987 correlation of
   their counter profiles: they beat and lose to the same cards. A Legendary must feel different from the age's
   Common, and today it does not. (Its duels pass 9 of 9; Hoplite against Legion is 41.5%; G1 is +2.1. It is not
   broken, only not distinct.)
4. **The art is ready and reads well at phone size.** The shell, its glyph and the shield roof are clear at 844x390
   (`sigfx#r.legion`): closing, glancing, opening and breaking each look different, and the glyph above the shell is
   the strongest tell. The one weak beat: between "opening" and "unformed" the soldiers keep the roof shields up for a
   few frames, so open and closed differ mostly by the glyph. Nit for SIG-VIEW: lower the roof shields by the
   "opening" beat's end.

**What would make it shippable** (all three, then a short look at G6 and G4 again): the 4 Legion sounds registered;
the testudo's damage reduction or pace tuned until `formation.off` is at least +2 (for example `bp` 7,000 → 7,500, or
the half pace lifted to 60%); one thing a Hoplite cannot do (the PLAN's idea of the shell pushing slowly through a
Shield Wall, or the testudo blocking `coverPass` shots too, which would also settle item 5's "bolts" text).

If the owner wants it in the drop anyway, it can ship as a capsule-only Legendary with its sound fixed (the
`squire_jab` stand-in from item 1) and accept the +1.0; that is a balance risk of "a dull Legendary", not of an
unfair one.

## 10. The owner's video

**Assumption.** `docs/signatures/video-1.md` does not exist in this checkout or on any branch I can see, so there are
no seeds, cards or times to replay. As the closest stand-in I used the sigfx page's 16 **real** scenes (real drop-1
content and sim, staged with fixed seeds; `?dev=1#sigfx/r.<scene>`), which are the setups a shot list would most
likely be built from, and judged one shot per mechanic at 844x390 (the High captures of item 2; times are scene
ticks at 20 per second). When `video-1.md` lands, the same probe (`probe-sigfx-cap.mjs`) can be pointed at its
setups in a few minutes; the judgements below should carry over where the setup is the same.

| # | Mechanic | Best setup I found | Does the tell read at phone size? | What would make it read better |
|---|---|---|---|---|
| 1 | Momentum charge | `r.stone`, the Tuskback's charge into troops at t≈295 (or `r.bronze`, the War Chariot at t≈267) | **Yes**: lean, trail, the charging pip and a big hit on a troop | Do not use `r.charge`, `r.chariot` or `r.knight` for this shot: in `r.charge` the charge ends about 16 ticks after it starts with no charge hit, and in `r.chariot` and `r.knight` the charge swing lands on the base (target -1). A charge into a base does not show "first hit double, knocks back". |
| 2 | Cover and the Shield Wall | `r.wall`, the Shield Wall glance at t≈42, the cover glance at t≈123 | **Yes**: the white glance arc off the shield and the ring; the Shield Wall glyph above | Hold the shot 2 s so several arrows glance; one glance is gone in 150 ms. |
| 3 | Phalanx | `r.phalanx` or `r.bronze` t≈1 | Yes: the spears glyph and the band | Frame it so the enemy charges into it (the Phalanx's point is stopping a charge); in `r.phalanx` nothing charges. |
| 4 | Wedge | `r.bronze`, the Wedge forms at t≈133 | Partly: the arrowhead glyph is small and the Wedge lasts only while two troops charge | Slow-motion (0.5x) for this shot, or show the glyph's chip in a caption. |
| 5 | Pack and the leap | `r.pack`, formed at t=1, pounce at t≈23 | Yes: the paw glyph and the leap are clear | Start with the three wolves on screen; at t=1 the Pack forms at the right edge. |
| 6 | Aimed shot (and spoiling it) | `r.aim`, aim at t≈27, the Hoplite's shove at t≈69 | **Yes, the best shot of the set**: the dashed sight line and the reticle read even at 844x390 | Keep the shove in: the line vanishing when the bowman is staggered is the counter in one image. |
| 7 | War Cry | `r.stone` t≈121 or `r.warcry` t≈102 | Yes: the ring and the flash, and the +25 shields | With the stand-in sound (item 1) the cry sounds like the escalation bell; record after the real sounds, or mute that beat. |
| 8 | Raider and Plunder | `r.raid` t≈53 (past a shooter), then `r.brigand` t≈240 (the coins at the base) | Yes: the streaks and the raider pip, then the coins and the damage number at the base | The plunder coins are small at the base; a "+3" gold number at the player's gold counter would close the loop. |
| 9 | Hardened | `r.hard`, the Pebbler's hits on the Woolly Rhino at t≈35 | **Weakly**: the clink is a small burst at the rhino's front that I missed at first look at full size | Use a volley of small hits (several Pebblers) followed by one big hit (the Boulder Hurler or a Shatter), so the difference is the shot; or show damage numbers in this one shot. |
| 10 | Shatter | `r.shatter`, the Flailman's hit on a Shield Wall | Yes: the crack and the shards, and the wall's glyph going away | Fine as it is. |

Not given a shot: the stagger (it does not read well enough yet, item 2 and review 9), siege minimum range (no real
scene covers it) and the testudo (the Legion is held back, item 9; `r.legion` reads well enough if it ships).

No S1 or S2 here: the video is not part of the switch-on. The one thing to fix before recording is the shot choice
for the charge (row 1).

## 11. The live save

**Test** (`tools/review-drop1b/probe-livesave.mjs`, one Chromium profile): a live profile plays match 1 and opens its
capsule (`?dev=1&autopilot=1`); the same browser then opens the preview (`?dev=1&sig=1`), plays a match, opens its
capsule, gets the Legion into its collection and switches Graphics to Lite and Reduce motion on; then the live game is
opened again (`?dev=1&game=1`).

**Result: the save is isolated.**
- The preview's save starts as a copy of the live one (same 50 cards, 190 Amber, step 2) and from then on lives under
  `ageborn.sig1/` (`ageborn.sig1/ageborn.save.A`, `.save.B`, `.eventlog`, `.replays`).
- After the preview's match, capsule, Legion and settings change, the live `ageborn.save.A`, `ageborn.save.B`,
  `ageborn.replays` and `ageborn.eventlog` are byte-identical (same hashes), and the reopened live game shows 1 match,
  50 cards, 190 Amber, no Legion, Graphics "auto", Reduce motion off. Settings live inside the save, so they are
  isolated too.

**Nit: three kinds of key outside the save are shared.** The preview writes the same un-prefixed keys as the live game:
- `ageborn.home.troopBoxes` and `ageborn.strips.recent` (render caches: the Home island's troop sizes and the last
  sheet strips to prefetch at boot). Both changed in the test. Harmless for progress; at worst the live game prefetches
  a Legion strip it never draws.
- the one-time HUD hints `ageborn.hud.fortHint`, `ageborn.hud.flagHint`, `ageborn.hud.powerDragHint` and
  `ageborn.hud.keys` (by reading the code; my flow did not trigger them). A hint first seen in the preview is then never
  shown in the live game on that device. Only the owner and the team can open the preview, so no player is affected;
  but the owner testing the preview on their own phone would lose those hints in their live game. Fix (optional):
  route these through `previewStorage` like the save and the event log.

No S1 or S2 here.

## Verdict

**Drop 1 can switch on from the player's side once the two S1s below are fixed, with the Legion held back.** The
drop plays well for a new player: every tell that names a state survives Lite, Reduce motion and all three colour
vision deficiencies; the numbers in the strings match the sim; the War Path levels play and the Generals use the new
mechanics; camps are still worth their price; raids are not unfair in numbers; and the preview never touches the live
save. What stands in the way is sound, and a handful of words that teach the wrong thing.

### S1 (blocks the switch-on)

1. **The drop has no sounds of its own, and four stand-ins mean something else** (item 1). Fix: land AUDIO's 16 ids
   before the switch-on; if they cannot land in time, move at least these stand-ins: the Stone War Cry off
   `escalate_horn` (the escalation bell), enemy Plunder off `coin_gain` (play a loss cue for the enemy's steals), the
   aim off `power_lock`, and the Shield Wall and testudo locks off `stance_hold`.
2. **An unregistered sound id goes silent with no test to catch it** (item 1: `gladius_thrust`, every Legion attack).
   Fix: a content test that every `sfx` and feel-rule sound of `contentFor({ signatures: 1 })` exists in the sound
   registry; register `gladius_thrust` or point it at `squire_jab` until it exists. (The Legion itself stays held
   back, so the silent stab only bites if that changes; the missing test bites any drop.)

### S2 (before or soon after the switch-on)

1. **"Charge" means two things** (items 6 and 7): the stance button, its match-1 prompt and Stone L2's tip say
   "Charge"; the Momentum caption says "Charge: its next hit deals double". Fix: caption "Momentum: a running beast
   or rider hits double on its first blow. Braced spears stop it."
2. **Match 1 is too dense** (item 6): the Cover caption lands between two tutorial prompts, 1.4 s before the stance
   lesson. Fix: no drop-1 caption in the scripted training match, or treat "a tutorial prompt due or shown in the last
   10 s" as busy and carry a waiting caption to the next match.
3. **Plunder is never explained** (item 6): the raider caption fires only on `raidPast`, which did not happen in three
   onboarding matches while 95 gold was plundered. Fix: also fire it on the first enemy `plunder` against the player,
   with "Raiders steal gold when they hit your base. Block them with melee."
4. **"Shove" describes a push that drop 1 does not have** (item 4): two Weak lines still say "too big to push far".
   Fix: rename the keyword to "Stagger" and rewrite the two lines ("they shrug off a spoiled swing"); the aim caption
   becomes "stagger or stun the shooter to spoil it".
5. **The stagger does not survive Lite** (item 2): with `knockback: 0` the shove's dust is particles only. Fix: a
   short recoil or dazed beat on the victim (a pose, or a 300 ms wobble of its pip), which is not a particle.
6. **White glyphs on the enemy's disc are low contrast**, worst on the `blueYellow` preset (1.6 to 1.8:1; item 3).
   Fix: a 1 px ink outline on the glyph's white shape, or the disc in `shade(team, 0.3)`.
7. **The Bronze and Medieval War Cries play their crier's own attack note** (item 1). Fix: the real stingers; until
   then a lower, longer variant, or skip the crier's attack sound on the tick it cries.
8. **The Kennel Master's "hunt in packs" cannot happen with one Kennel Master** (item 5). Fix: "with a second Kennel
   Master they hunt as a Pack", or drop the clause.
9. **"Bolts" means opposite things on the Legion's card** (item 5). Fix: "crossbow bolts" in the description,
   "the Scorpion's siege bolts" in the Weak line. (Only needed when the Legion ships.)
10. **The Siege Belfry's and the Wooden Horse's Weak lines name the counter without the reason** (item 4), and the
    Wooden Horse names a 350-gold Legendary. Fix: the two-step answers written out in item 4.

### The Legion

Keep it held back (item 9) until its sounds exist, its testudo is worth at least +2 in G6 and it does something a
Hoplite cannot. Its art is ready and reads well.

### Also worth doing (not graded)

- A War Path win-rate check for Bronze and Medieval L1-L3, live against drop 1 (item 7: three autopilot losses in
  four there; no live comparison).
- One full-mode camp run for the Stone Bell Δ of +18 points (item 8).
- Route the HUD hint keys and the render caches through `previewStorage` (item 11).
- The nits in each item.
