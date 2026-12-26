# Item 55, audit 2: the editor's synthesis

Editor: AUDIT55-EDITOR, 2026-12-25. Owner queue item 55 ("No AI tells", CLAUDE.md). This document merges the four
second-round audits of release R3 (live `main` at `84b0d16c`) after a verifier checked every S1 and S2 finding against
the code on `main-ipy06f` (`ab0539ad`):

- art: `item55-audit-2-art.md` (F-01 to F-12), evidence in `item55-audit-2/art/`;
- UI and copy: `item55-audit-2-ui.md` (findings 1 to 21), evidence in `item55-audit-2/ui/`;
- audio: `item55-audit-2-audio.md` (AA-1 to AA-14), scripts and results in `item55-audit-2/audio/`;
- design: `item55-audit-2-design.md` (D2-01 to D2-14), scripts and output in `item55-audit-2/design/`.

The rules are `docs/research/ai-tells.md` (Part 8); the first audit is `item55-ai-tells-audit.md` (2026-12-08, T-IDs).
Verifier IDs used below: `art-N` = F-0N, `ui-N` = UI finding N, `audio-N` = AA-N, `design-N` = D2-0N.

**Severity.** S1: a player would notice it and think "AI made this" (or, for design, a week-long player sees it and
it undercuts a promise). S2: a trained eye notices it. S3: polish.

**The count.** 45 findings were verified: 41 confirmed (6 S1, 25 S2, 10 S3), 3 refuted, 1 unverifiable by
measurement. The S3 findings the auditors filed below their top lists were not verified in this round; section 5.10
lists them and does not count them.

## 1. The 15 tells a player notices most

Ranked by severity times how often a player meets it. Only confirmed findings. "Pkg" is the work package in section 5.

1. **S1. The battle music is stock General MIDI, and every age plays one form** (audio-1). All eight battle cues are
   96.6 s, 110 BPM and -16 LUFS, from one 44-bar recipe through FluidR3_GM (`tools/audio/music/arrangements.py:1-8`,
   `tools/audio/lib/gm.py:1,23`); the files are unchanged since `211e7aa`. Met: every battle. The owner said it in
   his own words ("sounds very bad and AI-like", `docs/owner-queue.md:59`). Pkg P7.
2. **S1. The lane ground follows the arena, not the age** (art-1). The Future city and the Moon base stand on grass
   and tar pits (`item55-audit-2/art/01-ground-tar-pits-under-future-cosmic.jpg`). One ground strip per arena
   (`src/render/backdropView.ts:1247-1259`), read once at boot from the save (`src/app/main.tsx:112-113`), so a player
   who climbs keeps the old ground until a reload. Met: match 1 of every new player (the tutorial format runs Stone to
   Future, `src/content/raw/economy.ts:202`; Arena 1 is Tar Pits, `src/content/arenas.ts:11`). Pkg P1.
3. **S1. The "players" Ranked finds bring one of eight armies** (design-1). A found player is a General's War Plan
   renamed (`src/meta/matchmaking.ts:256-277`; `src/meta/onlinePlayer.ts:251-255`), every refill is the first allowed
   card (`matchmaking.ts:115-123`), and VS prints the foe's level as an integer next to the player's decimal
   (`src/ui/screens/vs/VsScreen.tsx:252` against `:290`). Met: every Ranked match; after a few days a player can name
   the "person" by its army. Pkg P5.
4. **S1. The Dust icon is the violet four-point "AI sparkle"** (ui-1). A violet heap (`#8d5ff6`, practically Tailwind
   violet-500) under a large white four-point star (`src/ui/components/icons.tsx:311-399`), repeated by the collect
   flight's star motes (`src/ui/components/collect.ts:322, 414-417`), against rule 23 (`docs/ui-principles-short.md:38`).
   Met: Home's top bar on every visit, every Result. Pkg P3.
5. **S1. Card stills turned away from the camera** (art-2). Friar, Alchemist and Tragic Chorus show the back or crown
   of the head; Boulder Hurler and Rifleman are in hard profile. The stills reuse the battle yaw of -10 degrees and
   idle frame 0 (`art/blender/render_portraits.py:367-371`, `art/blender/config.py:47`). Met: Collection, deck, card
   detail and the capsule reveal (the Alchemist is an Epic with a walkout). Pkg P2.
6. **S2. VS shows the AI's spec label as the opponent's line** (ui-14). "Tutorial trainer" under Old Grogg on the first
   VS every player sees, then "Rusher", "Turtle", "Counter-picker" (`content.en.json` `general.*.personality`,
   `VsScreen.tsx:309`). Pkg P4.
7. **S2. One GM gunshot is the core of every early gun and every explosion** (audio-2). The four flintlocks share one
   `_powder()` recipe (`tools/audio/sfx/sounds_gunpowder_wave.py:31-38`); `explosion()` (`sounds.py:547-557`) layers
   it under cannons, mech deaths, powers and the base breaking. From Gunpowder to Modern the guns sound for about 28%
   of a battle (`docs/art-round/reports/audio.md:268`). Pkg P7.
8. **S2. Stock esports chat** (ui-3). The four starter quotes ("Good luck, have fun!", "Well played!", "Nice move!",
   "That was close!", `src/content/raw/cosmetics.ts:52-55`) and collectible lines such as "Plot twist!", "That was
   legendary!", "What a battle!"; each quote is named after its own text; the simulated player sends the same set
   (`src/app/live/persona.ts:322`). Met: the emote wheel in every battle. Pkg P4.
9. **S2. Text cut off on a phone** (ui-6). At 844x390 the Result recap scrolls inside its box and cuts "Evolves"
   (`src/ui/screens/result/result.css:207-212`, against the file's own rule at `:651-653`), and Customize's selected
   tab reads "Quot" (`src/ui/theme.css:1788-1798`; the active tab is never scrolled into view). Pkg P3.
10. **S2. A new player's third capsule is from a retired system** (design-7). The scripted capsule is granted as kind
    `daily`, named "Supply Capsule" (`src/meta/capsules/open.ts:143-148`), a system retired on 2026-09-30
    (`docs/DESIGN.md:9`); the Odds sheet shows every player Supply odds and "Sundial and Supply Capsules show their
    tier..." (`src/ui/components/OddsSheet.tsx:129, 273-280`). Met: the first session. Pkg P6 and P4.
11. **S2. Stock sci-fi and fantasy names** (ui-5). Arena 2 is "Frostfang Pass" at 150 trophies (`arenas.ts:19`); the
    late powers in the tray are "Black Hole", "Solar Flare", "EMP Blackout", "Orbital Lance"; forts "Hardlight
    Barrier", "Void Mine"; the wardrobe "Shadow Stalker", "Synthwave", the Phoenix, Wyvern and Ember flags. Pkg P4.
12. **S2. The big moments are GM fanfares** (audio-8). The eight evolve fanfares (one in every match) and the Legendary
    reveal use GM brass, choir, strings and timpani (`tools/audio/sfx/sounds_rarity_burst.py:85-100`;
    `item55-audit-2/audio/results/gm.json`). Pkg P7.
13. **S2. About ten power cards are a stock symbol, not a moment** (art-8). Aegis is a shield glyph, Royal Decree a
    scroll, Great Bell a bell with notes, Field Hospital plus signs, Great Magnet a horseshoe, Stampede one aurochs
    tinted to a brown blob (`src/visuals/parts/powerVignettes.ts:122-346`). Met: the deck row and the battle tray.
    Pkg P3.
14. **S2. The late-age skies** (art-5, art-6). All three Cosmic scenes share one violet sky key
    (`public/art/backdrops/cosmic/*/layers.json`), and Spire City, the Future classic that AI bots show, has a
    lavender sky off the Future palette (`future/classic/layers.json`; `docs/DESIGN.md:2149`). Pkg P1.
15. **S2. The menu and capsule music are short, flat loops** (audio-7). `music.menu` loops every 45.7 s at LRA 2.0 LU,
    `music.capsule` every 38.4 s at LRA 1.3 LU (`src/audio/assets.gen.ts:494, 500`), where players stay longest.
    Pkg P7.

**Just below the cut:**
- design-2 is S1 by severity but met only in Arena 8 (3,400 trophies): the Warden is presented as a found player with
  his AI disclosure under the gamer tag (`matchmaking.ts:307-308`; `VsScreen.tsx:365-371`; 82 of 400 sampled Arena 8
  picks). Pkg P5.
- The S2 findings, roughly in order:
  - audio-9: 55 Kokoro lines in the first matches, with a flat "Evolve!".
  - design-3: 8 gold prices for 166 units.
  - ui-12: Settings promises Danish "in the next update".
  - art-7: one helmet on four Fleet units.
  - ui-9: Friar and Field Surgeon share their card text word for word.
  - design-5: the War Path's "Puzzle" label, and names that promise what the level lacks.
  - art-4: the Home island's masts on a plank.
  - art-10: the horned-helm hat.
  - ui-15: the quest with a design-document parenthetical.

## 2. Already fixed, or in flight

**Fixed since the first audit and held in R3** (auditors' own checks, each audit's "what works" section): the shipped
fonts (T-U1), the splash (T-U4), the slate palette (T-U3, T-U2, except Dust), 0 em dashes, emoji or residue in 4,201
strings, the narrator's rewritten lines (Q1, re-voiced 2026-12-22), plain toasts, the renamed Cosmic and Future troops,
the age-themed AI Commanders (T-C8), the card detail's three figures, uppercase rules cut from 98 to 35, one toon
render for every troop with distinct heads (FACES), no anatomy errors, no residue in the 216 audio files, and no
login calendar, streak, battle pass or store.

**Already fixed among this round's findings:**
- the legacy Supply line shows only while old allowance is left (`src/ui/screens/capsules/CapsulesScreen.tsx:85-97`,
  `home/parts.tsx:400-404`), part of ui-15 and design-7;
- the decks hint is one-time (ui-17, section 3);
- the avatar already follows the troops' look (POLISH `cd92baf0`, art-10's style point).

**In flight:**

| Work | Where it stands | Findings it touches | What it leaves open |
|---|---|---|---|
| Signatures drops 1-3 (DESIGN A18.17) | Drops 1 and 2 built, off (`LIVE_SIGNATURE_DROP = 0`, `src/content/raw/signatures/index.ts:25`; `SIGNATURE_DROPS`, `src/content/drops.ts:30`). Drop 3's inert half on `origin/d3-*` (owner yes 2026-12-25, `owner-queue.md:115`) | design-9 (abilities), design-4 (a `sigStyle` for six Generals, `src/ai/personalities.ts:128-203`); its G1 tuning window is where P8 runs | The numbers (`DESIGN.md:74`); no `sigStyle` for the Twins or Pip. The 40 recorded signature cues are new ids that replace no live sound (`recorded.gen.ts`), so they fix no audio finding |
| Item 15, Future and Cosmic merge | Phase 1 on `origin/merge15`, merged into the orchestrator's `orch-check` (`def64b67`, REVIEW-M15 round 2 PASS) behind the switch; it ships right after drop 2 (`owner-queue.md:111`) | Retires `music.cosmic` and `evolve_fanfare_cosmic` (`item15-merge-future-cosmic.md:307`); one Future theme in three colours (`:174`); "Ride-Along" ends the Space Cadet double (ui-5); Basalt Moon becomes the Future's second classic, and Ringed Giant and Nebula Shipyard become Future scenes (`:97, 301-302`); the Fleet crew (`:31, 159`) | Card names stay (`:607`), arena names stay (`:525`), the Moon keeps void and violet (`:170-171`), no silhouette work for the Fleet, and the merged region repeats the War Path template twice (design-5) |
| Samurai Age (`item15-samurai-age.md`; `origin/samurai-pilot`, round 1 FIX) | Pilot in review | `music.shogun` is briefed as its own through-composed cue (`:1350-1430`), which presumes P4 = yes; `evolve_fanfare_shogun` is briefed (`:1401-1402`) | Its prices are "the same" by slot (`:108, 128`): P8 should cover them |
| Item 58, strategic depth (owner yes to all four, `owner-queue.md:113`) | Change 3 step 6 lets the bot level step by up to 2 and adds a "Cards Lv +1" chip (`item58-strategic-depth.md:303`); change 10 gives each General up to 3 plans (`:365-368`); `origin/depth-stakes` adds the Result's cause row (round 3 FIX) | design-1 (part), design-4 (plans), audio-9 (the "+5%" line turns wrong at +3.5%), ui-6 (more height on the Result) | Found players' own plans, per-card levels, a decimal level on VS |
| Item 57, motion (`docs/feedback/motion-lib.md`) | MOTION-LIB batch 1 (Stone to Gunpowder) round 1 FIX; MOTION-RUNTIME done | A ride for art-7's Fleet heads when it reaches Future | It renders no portraits (its diff has no `public/art/portraits`), so not art-2 |
| FACES | Done | Head types and complexions per age; stills show each card's identifier | No portrait yaw or pose exists (`render_portraits.py:367`), and the knot and bun identifiers sit on the back of the head (`docs/art-round/reports/faces.md:552-566`): art-2 |
| Item 56, backdrops | Done (24 scenes passed, `docs/art-round/scene-logic-audit.md`); WORLD-D's Future and Moon identity pass is live (batch `1f972c36`) | The World's Fair part of art-6 | art-3 and art-9 are leftovers in passed scenes; nothing in flight |
| Items 53/54, audio (`docs/art-round/reports/audio.md`) | The ElevenLabs test batch (a menu cue and ten effects) plays only behind `?dev=1&sound=eleven` (`src/audio/soundSet.ts:18-21`) and waits for the owner's listening page. AUDIO job 1 step 3 plans every age cue but waits for those answers and P4 (`docs/art-round/audio-1.md:65-72`; report `:34-37`). UI-SOUNDS (`ui-sounds`) and AUDIO-3 (`audio-3`) on their branches | audio-3 (curated `ui_click`, `spawn_pop`, `coin_gain`, `hit_pierce`), audio-5 (timbre only) | Voices A and B speak only the announcer's four lines, so the narrator has no A/B yet (audio-9). The three other paid menu takes live only in scratch (`/tmp/claude-0/s/448263306536/scratchpad/audio/takes/music/`), which a cleanup can wipe (audio-7) |
| First audit's proposals | P3 approved; P2 is items 51/52; **P1 (fewer capsule kinds) and P4 (own music per age) still open** (`owner-queue.md:102`; `PROGRESS.md:47`) | design-7, audio-1 | |

## 3. Refuted

**Refuted findings:**
- **ui-17, a Home tip that never leaves.** The decks hint shows once for 5 s and then sets its seen flag
  (`src/ui/screens/shared/Decks.tsx:31, 46-49, 103-108`). The auditor's gallery loaded a fresh save each time. The
  "A player" silhouette is the online preview's pre-search state, which the owner asked for (`DESIGN.md:1797-1799`).
  Home's density stays on the looking list (V1).
- **audio-4, all damage types are a low thump.** The audit's `analyse.py` takes one 85 ms frame from the onset
  (`item55-audit-2/audio/analyse.py:85-93`). Measured over whole clips, the centroids are blunt 489, slash 2,134,
  pierce 843, bullet 1,256 and laser 707 Hz, and the recipes differ per class (`sounds.py:464-523`). What remains is
  S3: the laser's sizzle is buried (2.0% at 2-6 kHz). Pkg P7.
- **design-6, a win pays almost what a loss pays.** The Sundial capsule on win or loss is the owner's request of
  2026-09-30 (`DESIGN.md:9`). Trophies (+30/-20), Amber, the War Chest and the ranks already reward wins
  (`arenas.ts:95-106`, `src/meta/rewards.ts:157-168`, `src/meta/warChest.ts:59`). Spoils of war would add a reward
  source, against P1.
- **audio-10, the late ages do not sound later: unverifiable by measurement.** A centroid measures brightness, not
  era. The late waves use no GM sample (`sounds_future_wave.py`, `sounds_cosmic_wave.py`); `pw_railgun` is Industrial
  and `pw_bolts` Bronze. Ear check E3 decides. The three real late booms (`pw_lance`, `pw_ion`, `pw_starfall`) ride
  audio-2's `explosion()` fix.

**Parts of confirmed findings that did not hold:**
- art-3: the hawthorn is rooted (`misty_moor/layers.json`); it reads as a caterpillar because the troop band hides the trunk.
- art-5: violet is the Cosmic age's own colour (`DESIGN.md:5256`, A17.12). The tell is one sky key used three times.
- art-8: no "two styles"; all 64 power cards are one code-drawn family (`powerVignettes.ts:1-13`).
- art-9: the "same acacia" are London planes and a rain tree by design (`modern.py:233, 1957-1970`). The abbey is
  Misty Moor's brief, and place briefs already exist as scene docstrings (`stone.py:26-38`).
- art-10: a Blender-rendered General is out of proportion. The avatar already uses the troops' rule.
- art-11: the holo rainbow is the Holo foil's identity (`src/capsule/cardFan.ts:139`), and the NEW Epic's violet is
  A10's Epic signal (`DESIGN.md:2091`).
- ui-3: "Clap Clap", "Big Heart", "Party Time", "Cool Shades" and "Sleepy" are not starter emotes. The starters are
  the six General faces (`EmoteWheel.tsx:29`).
- ui-4: "Ranked" and "Ladder" are two doors by design (`docs/copy-guide.md:99-100`), and the adaptive-difficulty line
  is a required disclosure (`DESIGN.md:1792-1793, 1804`).
- ui-6: "FRIEND DUEL" overflows only in the dev mock (`HomeScreen.tsx:602`).
- ui-9: 39 cross-card pairs above 0.85 word overlap, not 188.
- ui-12: "Field powers join battles in a coming update" and "War Path (coming later)" are unreachable
  (`src/core/powerReach.ts:20`; `src/content/types.ts:844`). They are dead strings.
- audio-2: `hit_heavy` uses no gunshot (`sounds.py:526-535`). In the capsule bursts the sample is pitched to 0.5 and
  0.38 under drums, so nobody hears a gun.
- audio-3: `coin_gain` is a synthesized two-coin figure (`sounds.py:702-708`), and switching on the signature drops
  fixes no live sound.
- audio-7: the ElevenLabs menu take is still one 47.9 s loop (`src/audio/eleven.gen.ts:30`). It fixes the timbre, not
  the loop.
- audio-9: the 16 "Heavies! Send {card}." lines exist, but the hint fires at most 3 times per player, ever
  (`src/tutorial/hints.ts:1-3`).
- design-1: the level is not always the arena's (commanders roll -1/0/+1, `arenas.ts:117`, `matchmaking.ts:261-263`),
  and Arena 1's single five-troop list is what a real Arena 1 player can own (`arenas.ts:14`, `cardArena.ts:13`).
- design-4: Rook has real rules (`src/content/generals.ts:213-215`; `personalities.ts:184-191`), but no player can
  see them. Ada & Ivo have none.
- design-5: at "Drone Swarm" the Twins do cast the Drone Swarm power (`powers.ts:377-378`), but their troops have no
  drones.
- UI audit 16 (round levels to whole numbers) conflicts with design-1's verified fix, which shows one decimal on both
  cards. The verified fix wins.

**Severity changes after verification.**
- Down from S1 to S2: ui-2, audio-2 and design-3.
- Down from S2 to S3: art-9, ui-4, ui-7, ui-8, ui-10, ui-11, audio-3, audio-5 and audio-6.
- art-11 stays S3.
- design-9 falls to S3 once the signature drops ship.
- Nothing went up.

## 4. What needs the owner's ear or eye

**Listening** (about 30 minutes, headphones first, then the phone speaker; from the audio audit, section 6):

- **E1. The listening page.** Open https://claude.ai/artifact/WppyrCyjzfDfCADrDerD9s and answer its questions: the
  menu take, voice A or B, and the ten effects. Listen to the coin on the phone speaker; it may be shrill. This
  unblocks audio-3 and the switch-on.
- **E2. Hum test** (audio-1). Play a Medieval battle, wait a minute and hum the tune. Then do the same with the
  ElevenLabs menu take: open the game with `?dev=1&sound=eleven` at the end of the address.
- **E3. Ages with your eyes shut** (audio-1, audio-10). Someone plays 10 s of three random age cues and one shot from
  each age. Can you name the ages? Do this before any late-age sound work.
- **E4. One gun or many** (audio-2). In a Gunpowder battle, listen to a musket, a wall gun and a cannon in a row.
  Three weapons, or one sound at three sizes?
- **E5. Laser or club** (audio-4's rest). In a Future battle, compare a Walker Mech's hit with a Pulse Trooper's. Can
  you hear which one is the laser?
- **E6. A long fight** (audio-6). Play five minutes of a Future and of a Gunpowder battle on the phone. Does anything
  repeat so you notice it? Is anything tiring?
- **E7. The narrator** (audio-9). Play the first tutorial match with the sound on. Which lines sound like a machine?
  The narrator's A/B comes when P7 has rendered five or six of its lines in voice A.
- **E8. Music in a fight** (AA-13, S3). On the phone, in a big fight: can you hear the music at all?
- **E9. The capsule reveal** (audio-8). Open a capsule up to Epic or Legendary. Does it feel big, and does it feel
  like Ageborn?
- **E10. The Victory cartoon** (AA-11, S3, not verified). Win twice. Do the wah-wah and the ta-da sound like our joke,
  or like any game's?

**Looking** (each package sends Playwright captures at 844x390 and 1280x720; look at them on your phone):

- **V1. Home at 844x390** (ui-17's density). Crowded, or fine? If crowded, the deck switch hides until you save a
  second deck.
- **V2. The ground contact sheet** (art-1). Every age on its new ground, before it ships.
- **V3. The re-posed card stills** (art-2): Friar, Tragic Chorus, Boulder Hurler, Rifleman, and the Alchemist once
  you have answered the open Herald and Alchemist question.
- **V4. The new Dust icon** next to Amber in the top bar (ui-1). It replaces item 48's "violet star dust".
- **V5. The late-age skies** after the re-grade (art-5, art-6), and the Moon's basalt butte with its lander.
- **V6. The recomposed power cards** in the deck row and the battle tray (art-8).
- **V7. The name list** for the late ages and the wardrobe (ui-5). Veto any name, as with R2's list.
- **V8. A mixed Fleet fight** (art-7). Can you tell the four Cosmic troopers apart?

## 5. Work packages

Eight packages that independent builders can run in parallel. Costs are agent-days.

### 5.0 Rules for every package

- **One owner per path.** Each package lists the paths it owns, and no other package edits them.
- **i18n.** The existing `src/i18n/*.en.json` files belong to P4. A package that needs a new key writes it in a new
  namespace file of its own (`src/i18n/<package>.en.json`). These files are found by `import.meta.glob`
  (`src/i18n/index.ts:4-8`), so no shared index changes. P4 reviews the wording.
- **One shared helper.** P6 owns `src/ui/components/format.ts` and adds `tierLabel` first. P5 uses it at
  `VsScreen.tsx:302` after that commit lands.
- **Busy files outside the packages.** These go in last, each as a small change after the named branches merge:
  - `src/app/main.tsx` (P1's one line): touched by merge15, depth-stakes and upgrades-12.
  - `src/ui/screens/result/ResultScreen.tsx` (P3's clip-check attributes): touched by depth-stakes and ranks-code.
  - `src/ai/personalities.ts` (P5): touched by upgrades-12.
  - `src/app/abandon.ts` (merge15, upgrades-12): avoided; ui-4 becomes a string fix.
- **Base.** P4 and P6 start from a base that carries merge15. Today that is only `orch-check` (`def64b67`); on
  `main-ipy06f` they wait until it is pushed. merge15 changes `content.en.json`, `cosmetics.en.json`,
  `warpath.en.json`, `ui.en.json`, `raw/warPath.ts`, `src/meta/warPath.ts`, `ui/screens/model/cosmetics.ts` and
  `content/types.ts`.
- **Save version.** P6 needs one save step, and the orchestrator assigns its number. v17 to v20 are taken by
  ranks-code, lb-server, mint-42 and p3-marks (`docs/feedback/p3-marks.md`), and merge15 has planned a v19 of its own
  (`docs/feedback/merge15.md`).
- **No sim change** in P1 to P7, so the goldens hold. P8 works inside a drop's tuning window.
- **No `package.json` or lockfile change.**
- **Before reporting done:** Playwright at 844x390 and 1280x720, the AI-tells pass (`ai-tells.md` Part 8), and the
  copy guide for every string.

### 5.1 P1 WORLD: the world fits the age

- **Owner track:** VISUALS world (WORLD-D), with the WP4 backdrop and ground code.
- **Items:** art-1 (S1), art-5 (S2), art-6 (S2), art-3 (S2), art-9 (S3), art-11 (S3).
- **Work:**
  - **art-1, the ground:**
    - Move `DIORAMA_GROUND` (`src/render/showcase/diorama.ts:112-121`) into visuals as `AGE_GROUND`.
    - BackdropView picks each half's ground from that half's age and fades it across the seam with the existing
      groundSkin path (`backdropView.ts:1484-1487`).
    - `provider.beginMatch` keeps the grounds of the format's ages (`src/visuals/provider.ts:1284`), within the memory
      budget.
    - Arena identity becomes weather (`groundAmbient`) plus a back-verge prop strip: Tar Pits gets pools and bones at
      the verge, not in the walking lane (this also covers F-12's black holes).
    - `main.tsx` reads `controller.save.peek()` inside `createView`.
    - A capture test writes an 8-age by ground contact sheet at 844x390.
    - The orchestrator amends `DESIGN.md:2162` ("the arena controls the ground") to "the age owns the ground, the
      arena owns the weather".
  - **art-11, the walkout:** the Legendary walks out onto its own age's scene, through
    `deps.art.createBackdrop({left: age, right: age, arena: AGE_GROUND[age]})` (`src/capsule/walkout.ts:236-273`).
    The scene preloads during the plan beats, and the zigzag stays as the fallback. A stone plinth replaces the orbit
    rings.
  - **art-5 and art-6, the late skies, under item 15:**
    - Basalt Moon keeps void and violet, and its butte gets the outpost's lander and walkway (item 15, section 3.2).
    - Ringed Giant: a blue-grey void lit by the planet's amber bands.
    - Nebula Shipyard: a hangar under warm sodium light.
    - Spire City: a World's Fair daylight sky, with its cloud masses white and warm underneath.
    - Skyway: two or three cones become saucer towers, with the monorail at mid height.
    - Terraformed Gardens stays as it is.
  - **art-3:** rebuild the moor hawthorn in `medieval.py`: a crown about 2:1, twigs pointing up and leeward, and the
    trunk visible above the troop band.
  - **art-9:**
    - The Troy camp gets ridge tents and beached black ships (`bronze.py:1647-1653`).
    - The Stone hide tents lose their crossed pole tips (`kit.py:513-514`, used at `stone.py:180, 582, 1475, 1821,
      1929`).
    - The Modern planes get the narrower street crown.
    - Each age family gets two or three cloud sets.
- **Files:**
  - code: `src/render/backdropView.ts`, `src/render/showcase/diorama.ts`, `src/visuals/provider.ts`, a new
    `src/visuals/ageGround.ts`, `src/capsule/walkout.ts`, `src/app/main.tsx` (one line, last), the capture test;
  - Blender: `art/blender/world/{medieval,bronze,stone,modern,kit}.py` and the Future and Moon scene scripts;
  - art: `public/art/backdrops/**`, `public/art/ground/**`.
- **Cost:** 6 (code 2.25; scenes 3.75 on a Blender slot).
- **Owner decision:** none. The A11 rule change is the orchestrator's, and the owner looks at V2 and V5.

### 5.2 P2 UNITS: faces to the camera, a head per unit

- **Owner track:** VISUALS art pipeline (the FACES lane, which is free now that FACES is done). The Fleet sheets
  re-render in MOTION-LIB's Future batch.
- **Items:** art-2 (S1), art-7 (S2).
- **Work:**
  - **art-2, the stills:**
    - Add `PORTRAIT_YAW_DEG` (about +25 degrees toward the camera, with a per-card override) and a `still_pose(rig)`
      hook to `render_portraits.py:367-371`: head up and turned to the camera, eyes open (the Friar's open-eye glyph),
      the prop near the face.
    - Add a rig lint. A card fails if its head's forward vector dotted with the camera vector is below cos 55 degrees,
      or if its face centre falls outside the frame's middle 60%.
    - Run the lint on every card. Re-render the failing cards and their skins, the portrait sheet and
      `portraitPreviews.gen.ts`.
  - **art-7, the Fleet heads:**
    - Give each unit one role-tied silhouette feature in the shared material:
      - Nova Thrower: an open visor and an orb pouch;
      - Star Mortar: an antenna and the tube slung on the back;
      - Antimatter Rifler: a scope visor and a long barrel;
      - Void Skimmer: a fin crest and a lower crouch.
    - The four use `FW.cosmic_helmet(rig, "dome")` today (`antimatter_rifler.py:128`, `nova_thrower.py:111`,
      `star_mortar.py:124`, `void_skimmer.py:122`; `kit_cosmic_wave.py:58-75`).
    - The same rule applies to the Future infantry on `wave_trooper` (`futcos_w4.py:269`): Barrier Trooper, Needle
      Gunner, Plasma Lancer, Jetpack Trooper.
    - Review a mixed Fleet fight at 844x390.
- **Files:**
  - pipeline: `art/blender/render_portraits.py`, `art/blender/config.py`;
  - unit scripts: friar, alchemist, tragic_chorus, boulder_hurler and rifleman (portrait overrides only), and the
    eight Fleet and Future scripts;
  - kits: `kit_cosmic_wave.py`, `futcos_w4.py`;
  - outputs: `public/art/portraits/**`, `src/visuals/portraitPreviews.gen.ts`.
  - Unit sheets and `unitSheets.gen.ts` stay MOTION-LIB's. MOTION-LIB leaves the eight scripts and two kits alone
    until P2 hands them over.
- **Cost:** 4.5 (2 for art-2, 2.5 for art-7), plus the sheets' re-render inside MOTION-LIB's batch.
- **Owner decision:** whether the Herald and the Alchemist stay (open, `PROGRESS.md:47`). Recommendation: re-pose the
  other four now and the Alchemist after your answer, so it is rendered once.

### 5.3 P3 UI: icons, clipping and the last stubs

- **Owner track:** UI (POLISH).
- **Items:** ui-1 (S1), ui-2 (S2), ui-6 (S2), art-8 (S2), art-4 (S2), art-10's art (S2), ui-12's Settings and dead
  code (S2), ui-11 (S3).
- **Work:**
  - **ui-1, Dust:**
    - Draw Dust as a pale moonstone or silver-grey heap of fine grit with three or four flecks in the rarity colours
      (green, blue, amethyst, gold). No star, no halo.
    - In motion, one fleck catches the light on the counter tick.
    - The motes in `collect.ts:322-352, 414-418` become grit flecks.
    - Do not use the audit's warm ash: at 24 px it would blur with Amber.
    - Check all three LODs.
  - **ui-2, the favicon:** build it from the Wordmark emblem (`src/ui/components/Wordmark.tsx:2-3`) on slate
    `#0f1218`: only the shield and the hourglass at 16-32 px. Add a 180 px `apple-touch-icon`; its `index.html` line
    is a one-line request to WP0.
  - **ui-6, clipping:**
    - At a max height of 420 px the Result shows four recap rows, and `.result__recapBody` loses `overflow:auto`
      (`result.css:207-212, 715-719`).
    - The active tab scrolls into view, with an edge fade while the strip can scroll (`Tabs.tsx`,
      `theme.css:1788-1798`).
    - Extend `tests/e2e/ui-budget.spec.ts` (`:46-48, 284-296`) with result-heavyGap, a defeat recap, Customize on the
      Quotes tab and Capsules with the Sundial notice, plus clip checks on `.result__stats li` and
      `.result-tip__text`.
    - Re-check once depth-stakes lands.
  - **art-8, the power cards:** recompose about ten as their battle moment from age props:
    - Aegis (`:206`): locked hoplite shields with a spark;
    - Stampede (`:171`): tint 0.78 down to about 0.3, a second aurochs and kicked dust;
    - Rockslide (`:122`): a slope edge with boulders mid-tumble;
    - Field Hospital (`:342`): a stretcher and a tent, no plus signs;
    - Royal Decree (`:272`): the herald's trumpet with the banner unrolling;
    - Great Magnet (`:346`): a rifle and a helmet yanked through the air;
    - Sharpshooter (`:319`): a barrel, a smoke puff and a shako knocked off;
    - Smoke Screen (`:292`): a smoke wall with a barrel poking through;
    - Great Bell (`:254`).
  - **art-4, the Home island:**
    - Powder Bay gets a lagoon notch or a beached wreck (`Diorama.tsx:225-243, 948-949, 118-125`).
    - The far ship (`ArenaScene.tsx:134-141`) is raised above the hills or becomes a crane or lighthouse.
    - Add two more cloud shapes (`warPath/skyArt.tsx:12-31`).
  - **art-10, the hats:** redraw `hat_horned_helm` as an Ageborn helmet (the Hoplite's crested Corinthian, or a
    boar's-tusk helmet), and `hat_tin_crown` as a General's crown. Keep both ids, because `look.ts` LEGACY_MAP must
    equal `save/migrations/v12.ts`.
  - **ui-12:**
    - Remove the disabled Dansk option (`SettingsScreen.tsx:306`).
    - After merge15 lands, remove the dead field-power branch (`model/plan.ts:35-37`) and the bare `warPath` source
      variant (`types.ts:844`, `model/cosmetics.ts:94-95`).
  - **ui-11:**
    - Write the green "Unlocked" kicker and "Cancel" in sentence case.
    - Take `ui-tag--new` off the destructive red (`theme.css:1429-1436`).
    - Conquest's "NEXT" and "YOU ARE HERE" (`conquest.css:163-174, 320-335`) belong to P6, and only matter if Conquest
      stays.
- **Files:**
  - components: `src/ui/components/{icons.tsx, collect.ts, collect.css, Tabs.tsx}`, `src/ui/components/avatar/starter.ts`;
  - styles: `src/ui/theme.css`, `src/ui/screens/result/result.css`;
  - late, after depth-stakes and ranks-code merge: `src/ui/screens/result/ResultScreen.tsx` (attributes only);
  - test: `tests/e2e/ui-budget.spec.ts`;
  - assets: `public/favicon.svg`, `public/apple-touch-icon.png`;
  - power cards: `src/visuals/parts/powerVignettes.ts`;
  - Home island: `src/ui/screens/home/{Diorama.tsx, ArenaScene.tsx, landmarks.tsx}`, `src/ui/screens/warPath/skyArt.tsx`;
  - stubs: `src/ui/screens/settings/SettingsScreen.tsx`, `src/ui/screens/model/{plan.ts, cosmetics.ts}`,
    `src/content/types.ts` (one variant);
  - the unlock kickers' CSS rules.
- **Cost:** 4.75.
- **Owner decision:** Dust's new look replaces item 48's "violet star dust" (`owner-queue.md:54`). Recommendation:
  yes. It removes the last framework violet, and a cool grit heap with rarity flecks still reads as precious and
  stays apart from Amber.

### 5.4 P4 COPY: one editor over every string

- **Owner track:** copy/CONTENT.
- **Items:** ui-14, ui-3, ui-5, ui-9 and ui-15 (S2); ui-4, ui-8 and ui-10 (S3); design-5's level names (S2); and the
  string halves of design-4, design-7, art-10, ui-12 and audio-9.
- **Work:**
  - **ui-14:** each General's personality label becomes an epithet in that General's voice that still says what is
    coming:
    - Grogg "Teaches with a club";
    - Pip "Still learning, like you";
    - Kettle "Charges before the tea cools";
    - Moss "Never leaves her garden";
    - Ledger "Counts every coin";
    - Boomsworth "Brings the big guns";
    - Rook "Answers whatever you bring" (design-4's visible habit);
    - Tempest "Saves her powers for the moment";
    - Warden "Has ended every age so far";
    - Echo "Plays your plan back at you".
    - Rewrite the five generic lines too. The orchestrator updates the A7.3 table.
  - **ui-3:**
    - Keep the quick-chat row plain, with "Good game!" as DESIGN quotes it (`DESIGN.md:1792`).
    - Rewrite the four starter quotes for the same jobs in the collection's voice.
    - Name every quote by its situation, not by its own text.
    - Replace the stock collectible lines.
    - Rename the five generic emotes after what their art shows; check the art first.
    - Keep the quote ids, so `persona.ts:322` and `EmoteWheel.tsx:37` stay untouched.
  - **ui-9:**
    - Rewrite the five healers (Herbalist, Friar, Field Surgeon, Combat Medic, Tendril Nurse), each with its HP per
      second and one detail of its own.
    - Delete the allowlist row and correct the lint's header (`tests/integrity/copyLint.test.ts:14-15, 77`).
    - Amend `copy-guide.md:79-80` to "rule sentence plus one detail of its own".
    - Add a cross-age near-duplicate check (word overlap of 0.9 or more) with its own shrinking allowlist.
  - **ui-15:**
    - The quest becomes "Hit 5 enemies with one Age Power.", with the power families behind its "i".
    - The match-2 VS rope gets one plain line that stays true to the rule.
    - The War Chest quest becomes "win {n} battles that count".
    - Use one name, "Clay Capsule", and "defeat" in quests and feats.
  - **ui-4:**
    - `warChestHint`: "Ranked, Ladder and Daily wins fill it."
    - `clayNote` and `clayRule`: "Trophy battles that bring no capsule fill it."
    - `app.abandoned` drops the mode word, so no code switch is needed in the busy `abandon.ts`.
    - Add a lint rule for "Ladder" in strings that are also shown for Ranked.
  - **ui-8:** a title plus a Stone-age byname, with no digits, from a new `names.player.bynames` list in
    `src/content/names.ts:124-157`. Exclude every General and Commander name. The orchestrator updates DESIGN A6.1 and
    the Echo examples.
  - **ui-10:** `capsule.honesty` and `ui.odds.honest` become "Your taps swing the hammer. What is inside was decided
    when you earned it."
  - **design-5:** rename Drone Swarm, Airfield, Armor Column, Night Offensive, Signal Jam, Gear Puzzle and Phalanx
    Puzzle by the copy guide's method.
  - **ui-5, after merge15 is on the base:** one naming pass with item 15's "the future we were promised" lens, most
    visible first:
    - Frostfang Pass and the three late arenas;
    - the nine late powers (with `hud.trayName` where needed);
    - the forts and troops;
    - the Future War Path levels and the stock wardrobe.
    - Ids stay. Do a web search for each name. The owner gets a veto list.
  - **String halves:**
    - the scripted capsule's name, for Old Grogg, and the Odds note split (design-7);
    - the hat names, with a `decisions.md` line that the ids are historical (art-10);
    - once P3 and P6 have removed the code that reads them, delete `ui.power.fieldSoon`, `ui.power.fieldSoonShort`,
      `cosmetic.ui.source.warPath`, `ui.settings.langSoon` and `ui.modesPanel.friendSoon` (ui-12);
    - `tutorial.upgrade.gain` without a number once item 58's +3.5% lands, so a stat is never voiced (audio-9).
- **Files:**
  - strings: `src/i18n/{content, cosmetics, quickchat, capsule, capsuleLadder, ui, warpath, avatar, tutorial}.en.json`;
  - names: `src/content/names.ts`;
  - lint: `tests/integrity/copyLint.test.ts`;
  - guide: `docs/copy-guide.md`.
  - Rebase on `origin/d3-content` and `origin/d3-ui`, which also touch `content.en.json` and `tutorial.en.json`.
- **Cost:** 5.75 (4.25 now, 1.5 for ui-5 after merge15).
- **Owner decisions:**
  - (a) The name veto list (V7). Recommendation: accept it and veto what you dislike.
  - (b) Renaming the Mode select's "Ladder" card to "Ranked vs AI", a glossary change. Recommendation: no for now;
    the string fixes remove the drift.
  - (c) "Perfect!" and "Good!" on the capsule were your request (`DESIGN.md:2087`). Recommendation: keep them and
    reword only the honesty line.

### 5.5 P5 OPPONENTS: found players with armies of their own

- **Owner track:** meta and AI. One builder for both `matchmaking.ts` and `generals.ts`: the builder of item 58's
  change 3 step 6 and change 10.
- **Items:** design-1 (S1), design-2 (S1), design-4 (S2).
- **Work, in order:**
  - **design-2 first (day 1):**
    - `OpponentOptions` carries `online`.
    - `ladderOpponent` skips the Warden for online requests and re-draws from the same rng (`matchmaking.ts:307-308`;
      `src/app/uiServices.ts:159-162`).
    - VS shows disclosures only for labelled AI (`VsScreen.tsx:365-371`).
    - Tests: no online opponent has `generalId 'warden'` or any disclosure, and `matchmaking.test.ts:129-144` keeps
      the 20% Ladder rate.
    - The announced Arena 8 event ("The Warden challenges you" on Home's Battle) is a later +1 day, and needs
      `HomeScreen.tsx`.
  - **design-1:**
    - Build a recruit plan for online requests only. Keep the brain and the seed, and add a favourite card that
      always sits in the plan.
    - Fill each age's seven slots by a seeded weighted draw from the arena's allowed pool, instead of `pool.find`:
      rushers lean to infantry, turtles to ranged and turrets.
    - Test that no found player's plan equals any General's plan in Arenas 2 to 8.
    - Per-card levels: item 58 step 6's base plus a seeded -1/0/+1 per card, with the mean held. VS shows the true
      mean with one decimal on both cards, and item 58's chip reads it.
    - Weight the persona's temperament by the brain (`persona.ts:395-396`).
    - Run the A6.8 60% strength check once. Labelled AI modes do not change.
  - **design-4:**
    - Ada & Ivo get two plans and two weight sets that swap at every evolve: Ada builds and holds, Ivo pushes. Their
      foe portrait shows who is in charge (view only).
    - Write every General's plans with item 58's change 10, each keeping only the starter Commons its style needs.
    - Add gate rows for the Twins' War Path levels.
  - **ui-7's VS call site:** `VsScreen.tsx:302`, once P6's helper lands.
- **Files:** `src/meta/{matchmaking.ts, onlinePlayer.ts}`, `src/app/live/persona.ts`, `src/app/uiServices.ts`,
  `src/ui/screens/vs/VsScreen.tsx`, `src/content/generals.ts` (plans and weights; the Conquest board data stays as it
  is), `src/ai/personalities.ts` (after upgrades-12), their tests, and a new `src/i18n/opponents.en.json` if needed.
  The Twins' portrait swap needs the HUD file that draws the foe portrait. The builder names it at the start, and
  files a request if another track owns it.
- **Cost:** 7 (design-1 3, design-2 0.5, design-4 3.5), plus 1 for the announced Warden event.
- **Owner decision:** none. The online-preview rule already asks the found player to feel real (CLAUDE.md; A7.1).

### 5.6 P6 CAMPAIGN AND CAPSULES: one campaign, an honest capsule list

- **Owner track:** meta, save and UI (Mode select, War Path, capsules).
- **Items:** design-8 (S2), design-7 (S2), design-5's code (S2), ui-12's Friend Duel card (S2), ui-7 (S3).
- **Work:**
  - **design-7, now:**
    - The scripted third capsule gets its own kind, `script` (it climbs from bronze, has the same contents and counts
      for pity), instead of `daily` (`open.ts:143-148`; `src/content/capsules.ts:142-153`). `daily` stays for the
      legacy allowance.
    - The Odds sheet's Supply section, and the "and Supply" part of its note, show only while the player has
      allowance (`OddsSheet.tsx:129, 273-280`, the same test as `home/parts.tsx:301`).
    - P1 follows on the owner's yes.
  - **design-8, D5 now:**
    - Each Conquest star moves to that General's War Path boss node.
    - The 9, 18 and 27 milestones become star-chest credit, and the Conqueror title stays.
    - The card leaves Mode select (`ModeSelectScreen.tsx:610-629`), the Modes sheet (`ModesSheet.tsx:113`) and Home's
      nav (`home/parts.tsx:627-631`).
    - The `conquestUnlock` gate reward (`arenas.ts:39`) gets a replacement.
    - Add a save step with tests. The board data at `generals.ts:231` stays as unreachable data, so that P5 keeps
      `generals.ts`.
  - **design-5, now:** take `puzzle` out of `SHOWN_ROLES` and tag each level with its real constraint ("No Economy
    research") (`src/ui/screens/warPath/LevelSheet.tsx:29, 123`). The authored levels come after merge15 lands, since
    merge15 rebuilds `raw/warPath.ts` and `meta/warPath.ts`: a fixed-loadout level per region, a General plan built
    for the level's name, and a card copy on first clear.
  - **ui-12:** remove the locked Friend Duel card until online play works (`ModesSheet.tsx:154-160`).
  - **ui-7:**
    - Add `tierLabel(tier, t)` next to `tierNumeral` (`format.ts:44-48`).
    - Use it at `plate.tsx:162`, `parts.tsx:443`, `ModeSelectScreen.tsx:120, 280, 509, 547`, `TitleScreen.tsx:93,
      108, 129`, `LevelSheet.tsx:132`, `ProfileScreen.tsx:267` and the Conquest screen if it stays.
    - Note in `decisions.md` that "Rookie" also names the Rookie AI disclosure.
- **Files:**
  - meta and content: `src/meta/{conquest.ts, warPath.ts}`, `src/meta/capsules/open.ts`,
    `src/content/{capsules.ts, arenas.ts}`, a new `src/save/migrations/<n>.ts`;
  - components: `src/ui/components/{OddsSheet.tsx, format.ts}`;
  - screens: `src/ui/screens/modeSelect/ModeSelectScreen.tsx`, `src/ui/screens/warPath/{ModesSheet.tsx,
    LevelSheet.tsx}`, `src/ui/screens/conquest/**`, `src/ui/screens/home/{parts.tsx, plate.tsx}`,
    `src/app/ui/TitleScreen.tsx`, `src/ui/screens/profile/ProfileScreen.tsx`;
  - strings: a new `src/i18n/campaign.en.json` if needed.
- **Cost:** 3.5 now. Later: 4-6 for the authored levels, and 2-4 for P1 after the owner's yes.
- **Owner decisions:**
  - (a) D5 now, not "until A18 phase 5" (`DESIGN.md:1756`). Recommendation: yes. You already chose the War Path
    over Conquest (D5, `DESIGN.md:6316`); this only moves the date.
  - (b) P1, fewer capsule kinds and tiers. Recommendation: yes, after the scripted capsule's rename ships.

### 5.7 P7 AUDIO: music and sounds of our own

- **Owner track:** AUDIO (items 53/54). ElevenLabs stays inside the monthly cap, and usage billing is off, so nothing
  costs money (`docs/art-round/reports/audio.md`, "Money").
- **Items:** audio-1 (S1); audio-2, audio-7, audio-8 and audio-9 (S2); audio-3, audio-5, audio-6, the rest of
  audio-4, and audio-10 (S3).
- **Work, in order:**
  1. **Tools and takes.**
     - Fix the spectrum method in a maintained copy of `analyse.py` under `tools/audio` (whole clips, or short frames
       over the whole clip) before its numbers drive work.
     - Move the masters of the three paid menu takes out of scratch.
  2. **Switch on** the owner's picks from the test batch (E1).
  3. **Effects (P4 not needed):**
     - The `_powder()` core becomes generated flintlock takes.
     - `explosion()`'s blast layer becomes three sized blast bodies. This one change fixes the explosions, mech
       deaths, `base_destroyed`, the powers and the capsule bursts. `pw_lance`, `pw_ion` and `pw_starfall` get impacts
       of their own (audio-10).
     - Rifle, carbine, pistol and ghillie: a crack and a bolt clack.
     - `shot_mg`, `shot_smg`, `shot_gatling`, `car_mg` and `train_gun`: recorded bursts of 3 to 5 rounds.
     - `hit_laser`'s sizzle goes up 4-6 dB, with a scorch tick (`sounds.py:519`); `hit_bullet` and `hit_laser` join
       the next batch.
     - New ids `swing_servo` and `swing_energy`, each with a ZzFX fallback (audio-5). The seven content rows are
       remapped through a `docs/requests/` note, applied by whoever owns `raw/{future,cosmic}.ts` at the time (P8 or
       the merge15 builder).
     - One UI material family: a wooden token and a brass latch, with `ui_confirm` under 350 ms in 3 takes; the coin
       from the `mint_payout` clink (audio-3).
     - Four era ambience beds of up to 30 s each, plus a sparse layer of one-shots in `src/audio/service.ts` that
       follows the battle's current age (audio-6).
  4. **Music, after P4:**
     - Write six age briefs in the Samurai section 8 format, with the merged Future per item 15 section 3.2.
     - Generate `music.shogun` first, as the gate.
     - Master near -21 LUFS and under -1.5 dBTP.
     - The next age's fanfare bridges the evolve, in place of `musicEngine.ts`'s same-bar cross-fade.
     - If the generator cannot quote the Dawn March, play it as a fixed lead over the stems.
     - Cut each evolve fanfare from its age's cue session, and build one capsule ladder family (audio-8).
     - The menu becomes a pool of the three paid takes (a `pool` cue kind in `music.ts` and `musicEngine.ts`), and
       the capsule cue has two parts (audio-7).
  5. **Voice:**
     - Unvoice "Evolve!" and the Heavies hint.
     - Re-render `tutorial.upgrade.gain` after P4's rewrite.
     - Render five or six tutorial lines in voice A for the owner's A/B (audio-9).
- **Files:** `tools/audio/**`, `public/audio/**`, and in `src/audio/`: `assets.gen.ts`, `eleven.gen.ts`,
  `voice.gen.ts`, `music.ts`, `musicEngine.ts`, `service.ts`, `sounds.ts` and `soundSet.ts`. The late palette goes
  into DESIGN A13 by the orchestrator.
- **Cost:** 15-19 in all (effects and voice about 7-9.5, music about 8-11.5). Credits bind more than agent time:
  - music runs about 900 credits per minute per take (`reports/audio.md:45, 56`), so the full brief at 4 takes is
    about 86,000, over the 60,000 monthly cap (`:41-43`);
  - effects about 100-200, the era beds about 1,600, the capsule cue about 3,600, the narrator A/B about 300.
- **Owner decisions:**
  - (a) P4, its own music per age. Recommendation: yes. The shared form is the S1, and the Samurai brief already
    presumes it.
  - (b) Your listening-page answers (E1).
  - For the orchestrator: spread the cues over two months at the default 4 takes rather than cutting to 2. Start with
    `music.shogun` and the most-heard ages.

### 5.8 P8 BALANCE: numbers with a reason

- **Owner track:** CONTENT/balance in the signature gates track, inside drop 3's G1 tuning window, with one
  counter-matrix regeneration.
- **Items:** design-3 (S2), design-9 (S2).
- **Work:**
  - **design-3, prices:**
    - Each card gets its own price inside its age, keeping each slot's per-age mean: pair and swarm Commons 40, a
      sturdy Common 60, Epics 170-240 by role, Legendaries 300-400.
    - Train time follows the price, and the A16.17 stat budget absorbs the difference.
  - **design-9, age temperaments** on intervals, windups, ranges and walk speeds, keeping each age's HP and DPS budget
    so time-to-kill holds:
    - Gunpowder volleys: interval x1.3 and damage x1.3, with a visible reload;
    - Industrial reach: more range, a slower walk;
    - Modern rate of fire: interval x0.7 and damage x0.7;
    - Future glass: faster, with HP traded inside the budget.
  - **Checks:**
    - Re-measure bounty XP and the age-up thresholds.
    - Check item 58's change 4 (fair answers at 70% of the gold) and change 1 (the age race).
    - The Samurai Age's prices follow the new rule.
- **Files:** the drop-3 tuning rows and the raw age tables, `src/content/raw/{stone, bronze, medieval, gunpowder,
  industrial, modern, future, cosmic}.ts` (the cost and train rows, as the G1 window applies them), the counter matrix
  and the gate table. The lead amends DESIGN line 74 and A5.1 (`DESIGN.md:943-953`).
- **Cost:** 5-7.5 (design-3 4-6 with the re-measuring; design-9 1-1.5 per drop).
- **Owner decision:** per-card prices and age temperaments change a written pillar ("flat role prices", `DESIGN.md:74`;
  `:5584`). Recommendation: yes to both, inside drop 3's tuning, keeping each slot's mean and each age's time-to-kill,
  so bounty, XP and the age-up thresholds hold.

### 5.9 Overview and order

| Pkg | Name | Owner track | Items | Agent-days | Owner decision |
|---|---|---|---|---|---|
| P1 | World fits the age | WORLD-D + WP4 code | art-1, 3, 5, 6, 9, 11 | 6 | none (looks V2, V5) |
| P2 | Faces and heads | VISUALS pipeline (+ MOTION-LIB render) | art-2, 7 | 4.5 | Herald and Alchemist |
| P3 | Icons, clipping, stubs | UI (POLISH) | ui-1, 2, 6, 11, 12a; art-4, 8, 10 | 4.75 | Dust's new look (yes) |
| P4 | Copy | copy/CONTENT | ui-3, 4, 5, 8, 9, 10, 14, 15; design-5 names; string halves | 5.75 | name veto; keep "Perfect!" |
| P5 | Opponents | meta + AI (item 58 builder) | design-1, 2, 4 | 7 (+1) | none |
| P6 | Campaign and capsules | meta + save + UI | design-7, 8, 5 code; ui-7, 12b | 3.5 (+4-6, +2-4) | D5 now (yes); P1 (yes) |
| P7 | Audio | AUDIO | audio-1, 2, 3, 5, 6, 7, 8, 9; 4's rest; 10 | 15-19 | P4 (yes); listening page |
| P8 | Balance | CONTENT/balance in drop 3 | design-3, 9 | 5-7.5 | pillar change (yes) |

About 52-59 agent-days in all, without the follow-ups in brackets.

**When each package can start:**
- **Now:** P1's code and the non-Future scenes, P2's stills, P3 (but not its dead code), P5 (design-2 first, it is an
  S1 for half a day), and P7's tools, switch-on and effects.
- **Once merge15 is on the base:** P4, P6, P1's late skies, P3's dead-code removal.
- **After the owner's answers:** P7's music (P4), P6's P1, P8 (the pillar), P2's Alchemist.
- **In drop 3's tuning window:** P8.

### 5.10 S3 findings not verified in this round

These are not counted above. Each can join the package that owns its files, after a quick check:
- **P1:** F-12 (Treasure Cove's fort, Glacier Valley's snow and waterfall, the Medieval shield bubbles, the splash).
- **P3:** UI 18 (dashboard furniture), UI 20 (glass panels), UI 21 (the info colour, the radar search icon, the
  online VS template).
- **P4:**
  - UI 13 (UK or US spelling, apostrophes, ellipses);
  - UI 19 (stock quests);
  - UI 21 (gamer-tag words that name cards, "Legendary" as a difficulty);
  - D2-13 (gamer-tag template), D2-14 (planned General names).
- **P7:** AA-11 (the Victory gag sounds), AA-12 (near-copy variants, the `xp_tick` beep), AA-13 (music level in a
  fight, by ear), AA-14 (three cues above -1 dBTP).
- **P6 or P5:** D2-10 (the Daily's stat dials), D2-11 (flat rewards), D2-12 (onboarding density).

## 6. Kort resumé til ejeren

Fire nye gennemgange af R3 fandt 45 mulige AI-tegn, og hvert fund blev kontrolleret mod koden: 41 holdt, 3 holdt ikke, og 1 kan kun afgøres med ørerne.
De fem vigtigste: kampmusikken er stadig standard-MIDI og det samme stykke i alle tidsaldre, jorden på banen følger arenaen, så fremtidsbyen og månen står på tjære og græs, de "spillere", Ranked finder, har kun otte forskellige hære, Dust-ikonet er den lilla "AI-stjerne", og tre kort viser bagsiden af hovedet.
Meget fra første gennemgang er rettet (skrift, farver, splash, fortælleren), og noget er på vej (signaturerne, Future-sammenlægningen, punkt 57 og 58, ElevenLabs-lydene).
Rettelserne er delt i 8 pakker, som kan bygges samtidig: verden, kortbilleder, brugerflade, tekster, modstandere, kampagne og kapsler, lyd og balance. Cirka 52 til 59 agent-dage i alt.
Du skal tage stilling til: egen musik til hver tidsalder (P4), færre slags kapsler (P1), egne priser pr. kort, at Conquest lægges ind i War Path nu, Dusts nye udseende samt Herald og Alchemist. Jeg anbefaler ja til de fem første.
Lyt og se: svar på lydsiden, og lyt efter listen i afsnit 4 (cirka en halv time). Se på billederne, når pakkerne sender dem.
Intet af det koster penge.
