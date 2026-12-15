# Track SIG-VIEW report: the tells, effects and view hooks of drop 1 (queue items 51 and 52)

Brief: `docs/signatures/view-1.md`. Worktree `S/wt-sig-view` (branch `sig-view`), ports 8197-8199, lock tag SIGV,
scratch and evidence `S/sig-view/` (S = `/tmp/claude-0/s/448263306536/scratchpad`).

## Job 2 (2026-12-15): the orchestrator's answers, then real battles

Brief: the SIG-VIEW section of `docs/signatures/jobs-2.md`. Scratch and evidence for this job: `S/sig-view/job2/`.

### State (keep current)

- **Merge:** main-ipy06f merged three times: fast-forwards to c05a3fd and d3fb323, then b6f4d52 (9247b69). d3fb323
  carried SIG-UI's first dev switch (5cf7a92), which the orchestrator held back; SIG-UI's fix follows through
  main-ipy06f.
- **The five answered items:** all committed.
  - The keyword glyphs moved to `src/core/keywordGlyphs.ts` (496df4b, merged as 9493f21). The paths are byte for
    byte the same; the helpers now take whole tenths, because core bans float literals.
  - The atlas pose loops, with SIG-ART's `loopFrom` (083380d).
  - The icon puppets (7598f01).
  - The smaller, muted number (90e9341).
  - The dev page, kept out of the production bundle (see "The dev page in the production build").
- **Task 5, real battles, on SIM M1:** done. The dev page runs the real sim on `contentFor({ signatures: 1 })`, with
  troops placed by the sim's debug spawn (`r.*` scenes). Ten findings are fixed, and one (the Cover troops' stance
  rate) was judged and left as it is; see "Real battles" below.
  - M2 and M3 ran ahead of their merge, on a preview tree (`sig` and `sig-simb` merged onto sig-view, no ref
    changed): the Legion's shell under M3's real events, and the raider, the Brigand's plunder and the War Cry under
    M2's. Two findings came from it (11 and 12).
- **The Legion's `glance_<role>` (SIG-ART's input 2):** kept on; see "The Legion's glance shudder".
- **G9:** within budget, +0.20 ms (1280 × 720) and +0.15 ms (844 × 390) on a clean round; see "G9 (job 2)".
- **G10:** the real-battle boards and frame strips below (both viewports; High, Lite and Reduce motion on the key
  scenes), on top of job 1's boards of the scripted scenes.
- **Waiting on:** SIM M2 (`sig`) and M3 (`sig-simb`) in main-ipy06f, for a last look at real battles on the merged
  sim; AUDIO's sound ids (A13 stand-ins until then); POLISH's font change in `numbers.ts` (merge when it lands).

### The dev page in the production build

The DevRouter ships with the game (`?dev=1` on the live site), and any production-reachable call of `contentFor`
pulls the drop-1 overlay and its counter matrix into the boot content chunk. So the page exports a notice in a
production build (`import.meta.env.DEV ? SigFxPage : DevServerOnly`), and `sigContent()` reaches `contentFor` only on
the dev server.

Proof: a production build of main-ipy06f (e120449) with only the dev page added (`S/sig-view/job2/buildtree`,
`build-check.mjs` through `S/bin/heavy.sh`):
- the content chunk `content-*.js` is 774,436 bytes raw, as before;
- no chunk contains `sig1-`;
- the page's own chunk is lazy (9,262 bytes) and outside the entry's static closure;
- `src/sim/debug.ts` is in a lazy chunk of its own.

The same build with the final dev page (the real scenes included; `build-sigfx2.log`): the content chunk is 774,436
bytes, no chunk contains `sig1-`, and the page's lazy chunk is 9,349 bytes. On the dev server the page ran every
capture batch with no page error.

### Real battles (task 5)

**How.** The dev page's real scenes (`r.*` in `src/dev/sigfx/real.ts`) run the real sim on the drop-1 content,
with troops placed by the sim's debug spawn, under the real art and battle view; `window.__sigfx.log()` lists their
drop-1 events and `anims()` each unit's base clip changes. The same scenes also run headless
(`S/sig-view/job2/headless.mts`), which counts each scene's drop-1 events and how often each troop stops.

| Scene | What it plays |
|---|---|
| `r.wall` | two Hide Shields in a Shield Wall over slingers, under slings and atlatls; Bonkers later |
| `r.phalanx` | the Bronze Phalanx (Shield Bearer and Hoplite, each with a Phalangite behind) against Hoplites and javelins |
| `r.charge`, `r.chariot`, `r.knight` | Tuskbacks, War Chariots and Destrier Knights run up and charge (the Wedge; Footmen and pikes in Medieval) |
| `r.hard`, `r.shatter` | a Woolly Rhino under slings and boulders; Flailmen against Footmen's shields |
| `r.shove`, `r.pack`, `r.aim`, `r.warcry` | Bonkers shoving; a Pack; Belly Bowmen aiming; the Elk Chieftain's War Cry |
| `r.raid`, `r.brigand`, `r.legion` | the Torch Runner and the Brigand (raid and plunder, SIM M2), and the Legion (SIM M3) |
| `r.stone`, `r.bronze` | a crowded lane with every family of the age at once |

**What the real battles showed, and the fixes** (the first two from reading M1's formation pass, the rest from the
headless runs and the boards):

1. `unformed` lists only the troops that left a formation, but the view dropped the whole formation, so the band
   and glyph vanished while the sim kept it. Now the leavers leave its list, and it ends when fewer than two are
   left (022e5ee).
2. A formation whose membership changed (a troop joined it, or two groups merged) popped its band and glyph out
   and in, and locked again. It now keeps its key (022e5ee).
3. A charge's Wedge forms and breaks every 3-4 ticks between two charges in a crowded lane (`r.stone`: 123-126,
   134-138, 278-282), so its glyph blinked. A formation's band and glyph now show once it has stood 250 ms, and
   linger 300 ms after it ends; the same troops forming again take them over and do not lock again (2fac72b).
4. A squad trains its four on one spot and marches as a clump, so a closed shell drew its legionaries on top of
   each other (SIG-ART's spike, condition 3). Each row of the shell now keeps its members 9.6 lu apart (022e5ee).
5. Cover troops stop about once every five seconds in a jam (headless: 1-7 stops in 30-35 s). Each stop replays the
   W1 `shield_lock`'s 260 ms slam. That rate reads as planting the shield, so it stays unthrottled.
6. SIM M3 (read on `sig-simb`) names a shell only while it closes or stands closed: `formed { kind: 'testudo' }`
   with the lock, `unformed` with the opening. By the break the formation was gone, and with it the role the view
   stages from, so `break_<role>` would never have played. Each legionary now keeps its last role for the break; the
   shell's glyph shows at the lock with no delay and goes with the break (1268633).
7. The War Chariots and Destrier Knights stood too far apart (50 and 60 lu; the link is 48) to charge in a Wedge, so
   the scenes now start them 44 lu apart. `signaturesReal.test.ts` runs the real scenes through the event mapper:
   every M1 family's tell fires on the sim's own events (the glance and the arc, the charge hit and the Wedge, the
   clink, the shatter, the shove's dust, the Pack, the Phalanx), and none storms.
8. On the boards, two chargers in a Wedge carried three near-identical arrow discs (two charging pips and the
   Wedge's arrowhead), and the sim's timing made the pips blink: it forms a Wedge in the tick after its troops begin
   to charge (`r.charge` 35/36, `r.knight` 32/33, `r.chariot` 30/31), the glyph shows 250 ms later, and the Wedge
   breaks at the first hit while the rider behind charges on for 7-8 ticks, about as long as the glyph lingers. The
   Wedge's glyph now marks a Wedge's charge alone: a charge's pip waits 2 ticks and holds while its troop's Wedge
   waits to show, and a charge that ran in a shown Wedge gets no pip for the rest of it. A pip that already shows
   stays through a Wedge that never shows (the blinks of finding 3). A lone charge carries its pip from its third
   tick (5e756d1, 584077e, 7fc654c). The frame strips of batch 3 (`seq3/`) show no pip from the charge's first tick
   to the end of the rider behind's charge, and the Wedge's glyph popping in at the charge's sixth tick.
9. A Bronze line of a Shield Bearer and a Hoplite, each with a Phalangite behind, is two Phalanxes to the sim, so two
   identical spear glyphs floated side by side. Two formations of one kind and side whose bands come within 30 lu now
   show one glyph, over the frontmost, and both bands.
10. What reads well and stays: the charge (the `charge` clips gallop at the charge's pace, the dust and speed lines,
    the hit's star and dust, the knockback slide), the glance (the deflected shot flipping back up is the clearest tell
    of the drop), the aim (the sight line and the reticle for the whole wind-up), the War Cry's ring, the shatter's
    shards, the formation glyphs at 17 px over the front member. The clink is deliberately dull (it replaces the
    contact spark) and the smaller grey number carries it.

**M2 and M3 ahead of their merge.** Neither had reached main-ipy06f, so a preview tree was put together: `sig` (M2,
89e0301) and `sig-simb` (M3, 645f555) were merged onto sig-view with `git merge-tree`, which changes no ref, and
exported to `S/sig-view/job2/m23tree` with this worktree's overlay. Its real scenes ran headless (`m23.mts`,
`m23b.mts`) and on the dev page. Neither milestone touches `src/render`.

11. M3 opens a squad one by one and names the legionaries still shut. In `r.legion`, three open at contact (tick
    124): `formed { testudo, ids: [4] }` names the last one alone, and `unformed` lets the three go. The last one
    opens 13 ticks (650 ms) later. The view kept a one-troop "shell": its glyph and band hopped onto the last
    legionary. Had the formation ended instead, the last one would have dropped his pose and gather while still
    shut. Now:
    - a `formed` list of one that overlaps a formation ends it, as `unformed` would (a legionary who shuts alone,
      the last of his squad, still forms his shell of one and holds the front, as before);
    - a legionary still shut keeps his place, row and role (`hold_<role>`) until he opens, with his own
      `break_<role>` (beda9d9, 0b3707d).

    On the preview's dev page (`seq-m23/r.legion-122-first-open-desktop-high.png`), the shell's glyph shrinks away
    where it stood as the front three break, and the last legionary holds his roof until he opens at tick 137.
12. In `r.raid`, the Bonker walked in front of the slingers and stopped the Torch Runner before it passed any
    shooter, because a melee troop stops a raider. The scene now has no melee foe. On M2 the runner passes three
    shooters (`raidPast` at ticks 53, 55 and 64) and hits the base. Plunder belongs to the Brigand (3 gold a base
    hit), so a Medieval scene, `r.brigand`, was added. On M2 the Brigand passes two Longbowmen (ticks 60 and 63) and
    plunders 19 times from tick 240 (beda9d9). On the preview's boards (`boards-m23/`) the runner weaves past the
    shooters with its raid pip and trail, and each plunder shows a gold "+3" over the enemy tower with coins flying
    home.

**The Legion's glance shudder (`glance_<role>`, SIG-ART's input 2): kept on.** The A/B frame strips
(`S/sig-view/job2/seq/ab-shudder-desktop.png`; top on, bottom off; 33 ms a frame) show the scutum jolting for three
frames (100 ms) under the glance: about 600 pixels change in a 384 × 288 crop, the glance effect unchanged. It is
small at lane scale and plays only while the shell is closed (after the lock; a closed legionary starts no attack, so
it never cuts a swing), never with Reduce motion, at most once per 260 ms per legionary
(`tuning.signatures.glanceShudder`).

### G9 (job 2)

The 80-troop stress battle at High, drop 1 with every tell against live content, 300 frames a round, two rounds,
through `S/bin/quiet.sh SIGV` (11:45-11:48, on 5e756d1's view; `g9-job2-run1.log`, `g9-job2-run1.json`). View CPU
per frame, ms:

| Viewport | Live, round 1 / 2 | Drop 1, round 1 / 2 | Delta, both rounds | Delta, round 2 |
|---|---|---|---|---|
| 1280 × 720 | 1.51 / 1.12 | 1.57 / 1.32 | +0.13 | +0.20 |
| 844 × 390 | 2.51 / 1.18 | 1.38 / 1.33 | -0.49 | +0.15 |

- Budget +1 ms: met. Round 2 is the clean one. Round 1 at 1280 × 720 shared the CPU with this track's own lint, test
  and build run for about 20 s: `heavy.sh` and `capture.sh` let a track's own jobs run under its own quiet lock. Live's
  round 1 at 844 × 390 (2.51 ms) ran on another track's load.
- Draw calls: 26.4 a frame (at most 40) against live's 25.1 (at most 44). Particles at most 90 against live's 100;
  the cap is 1,500, and none was dropped.
- The later pip fixes (584077e, 7fc654c) only change which pips the overlay makes, so the run was not repeated.

### Evidence (job 2)

All under `S/sig-view/job2/` (S = `/tmp/claude-0/s/448263306536/scratchpad`).

- **Real-battle boards, High, every scene:** `boards-real1/board-<scene>-<phone|desktop>-zoom.png` (13 scenes, the
  first event of each kind; shots in `real1/`, with each scene's drop-1 event log `real1/<scene>-log.json` and its
  base-clip changes `real1/<scene>-anims.json`).
- **Real-battle boards of the key scenes, High, Lite and Reduce motion:** `boards-real2/board-<scene>-<phone|desktop>
  [-zoom].png` (`r.wall`, `r.charge`, `r.hard`, `r.shove`, `r.knight`, `r.stone`; beats chosen from the logs).
- **The charge scenes after the first Wedge fix (5e756d1), High, Lite and Reduce motion:** `boards-real3/` (zoomed
  tiles) and `boards-real3-full/` (whole frames; the zoom crops the glyphs over a chariot at phone size).
- **The charge scenes after the pip fixes (584077e, 7fc654c):** `boards-real4/` (the charge, the Wedge, its break,
  the rider behind) and frame strips `seq3/<scene>-<tick>-<charge-start|rider-behind>-<vp>-high.png` (400 ms from
  the charge's first tick, and from the Wedge's break).
- **Frame strips of the real one-shot tells:** `seq2/<scene>-<tick>-<tell>-<vp>-high.png` (12 frames, 33 ms apart):
  the charge hit, the lance hit, the glance and the arc, the clink, the shatter on a hide, the shove, the War Cry, the
  aim.
- **The Legion's glance A/B:** `seq/testudo-028-glance-desktop-high[_shudder_0].png`, tight crop
  `seq/ab-shudder-desktop.png`.
- **An app battle with the HUD** (`?dev=1&sig=1&quick=short&autopilot=1`, phone): `app/`, board `board-app-phone.png`.
- **G9:** `g9-job2-run1.log` and `g9-job2-run1.json`.
- **The M2+M3 preview** (the scratch tree `m23tree`): boards `boards-m23/board-<scene>-<phone|desktop>[-zoom].png`
  (`r.legion`, `r.raid`, `r.brigand`, `r.warcry`; High and Reduce motion; shots and logs in `m23/`), frame strips
  `seq-m23/` (the squad opening one by one, the Brigand's pass and plunder), headless `m23.mts` and `m23b.mts`.
- **Tools:** `probe2.mjs` (pass 1 logs, pass 2 shots), `seqreal.mjs`, `appshot.mjs`, `boards2.py`, `headless.mts` (the
  real scenes without a browser), `charges.mts` (the charge scenes' charge and Wedge ticks, headless),
  `build-check.mjs` (the bundle proof, `build-sigfx.log`, `build-sigfx2.log`), batches `batch1.sh` to `batch3.sh`
  through `run-sh.sh` and `S/bin/capture.sh`, G9 `run-g9.sh` and `g9.mjs` through `S/bin/quiet.sh`.

### Commits (job 2)

- `496df4b`: the keyword glyph data moves to `src/core/keywordGlyphs.ts`.
- `083380d`: the atlas pose loops, with `loopFrom`.
- `7598f01`: the formation glyphs and state pips as manifest icons.
- `90e9341`: a blocked blow's smaller, muted number.
- `022e5ee`: formations follow the sim's leaves and joins; a clumped shell tiles; the scutum's shudder.
- `2fac72b`: a formation's band and glyph show once it stands, linger, and never blink.
- `9247b69`: merge main-ipy06f (b6f4d52).
- `1268633`: the shell's lock, glyph and break under SIM M3's events.
- `a16abd2`: the signature dev page with real battles (dev server only), and `signaturesReal.test.ts`.
- `5e756d1`: a Wedge's chargers carry no pips of their own; one glyph for a line of one kind.
- `584077e`: no charging pip blinks before a Wedge's glyph, or while it lingers.
- `7fc654c`: a charge that ran in a shown Wedge gets no pip for the rest of it.
- `9cac4ce`: this report and `docs/decisions.md`.
- `beda9d9`: a squad that opens one by one under SIM M3; the raid scenes pass their shooters (the M2 preview).
- `f21cb29`: this report and `docs/decisions.md`: the M2+M3 preview.
- `0b3707d`: a legionary who shuts alone, the last of his squad, still forms his shell.
- `f368925`, `8034e79`: this report and `docs/decisions.md` on 0b3707d and batch 3; this list's own update is the
  commit after them.

## Job 1 (2026-12-08)

### State (job 1, as it ended)

- **Task 1, the effects:** done and unit-tested. The code is `src/visuals/effects/signatureRecipes.ts`, with the test
  `signaturesFx.test.ts`.
  - Lite keeps the tells as sprites without particles.
  - The keyword glyphs of all 46 families are drawn (`src/visuals/effects/keywordGlyphs.ts`, contact sheet
    `S/sig-view/board-keyword-glyphs.png`). Where they should live for the UI is asked; see request 5.
- **Task 2, the mapper and feel:** done and unit-tested. The code is in `render/eventMapper.ts`,
  `render/signatureFeel.ts` and `render/feel.config.json`.
- **Task 3, staging:** done.
  - Formation members stand in neighbouring depth rows.
  - The raider weaves past shooters.
  - A testudo group fills two rows with front, side and roof roles; its closed members gather toward the middle; role
    poses and the lock and break one-shots play when the art has them.
  - The Legion's own clips wait for ART.
- **Task 4, icons on units:** done through the overlay (a `fx.state_icon` at the HP bar's left end). `healthbars.ts`
  is unchanged.
- **Task 5, real battles:** waits for SIM M1 and the UI's `?dev=1&sig=1`.
- **G10:** done on the scripted stream (see Evidence). A local dev page, `src/dev/sigfx/page.tsx` with `scenes.ts`
  (not committed; request 4), runs the real art and battle view on drop-1 content and events.
  - It covers 10 scenes, plus the stress pair.
  - Every scene is captured at 844 × 390 and 1280 × 720, in High, Lite and Reduce motion.
  - The one-shot tells are also captured as frame sequences.
  - Real battles wait for SIM M1.
- **G9:** passes on the stress battle (see Evidence). It compares 80 troops with every tell running against the same
  troops on live content: +0.06 ms a frame at 1280 × 720 and +0.30 ms at 844 × 390 (High), with draw calls +2 and
  particles far under the cap.
- **Waiting on:**
  - the orchestrator: requests 1-5
  - SIM M1 for real events
  - AUDIO's sound ids (stand-ins until then)
  - CONTENT C1 for `contentFor({ signatures: 1 })`; tests and the dev page use `src/render/test/drop1Content.ts`
    until then

### Design of the view side

- **One-shot tells** go through the feel config (`sig.*` rules) and the event mapper, like every A12 event.
- **Persistent tells** are state that the view draws every frame. They are:
  - the charge's trail, pip and lean or pose
  - the aim's sight line and pip
  - the formation band and glyph
  - the stances
  - the raider's weave and glyph

  The mapper keeps a small per-match tracker, `SignatureState` (`mapper.sig`), fed by the drop-1 events.
  `SignatureOverlay` reads it each frame through a narrow host interface. No new `ViewAction` kinds were needed.
- **Gating (the release switch, A18.17.13):** every new tell acts only on drop-1 events or on content fields that only
  the drop-1 overlay carries.
  - Events: `charged`, `formed`, `unformed`, `glanced`, `raidPast`, `plundered`, `testudo`.
  - Content fields: `attackStarted.charge` and `.shove`, `AttackDef.aim` and `.shatter`, the `hardened`, `cover`,
    `testudo` and `raider` abilities, `signature.family`, `periodicShieldAura.statuses`.

  Live content maps and draws exactly as before. Both the mapper and the battle view are unit-tested on a live stream.
- **Glyphs and icons** are visuals parts: a white glyph on a team disc, like `icon.role.*`.
  - On the lane they are two loop effects (`fx.formation_glyph`, `fx.state_icon`). The view places them at a constant
    screen size and plays `out: 1` when they leave.
  - The same shapes are the manifest's `icon.formation.<glyph>`, `icon.state.*` and `icon.raid`, for the gallery and
    the UI. These wait for request 1.
- **Tests:** `signatures.test.ts` (the mapper), `signaturesView.test.ts` (the overlay in BattleView),
  `signaturesStaging.test.ts` (rows, the shell, the gather), `signaturesFx.test.ts` (the effects) and
  `signaturesGlyphs.test.ts` (the keyword glyphs). `signaturesPoses.test.ts` (the atlas pose loops) waits for request 2.
- **Lite and Reduce motion:** the recipes read `lite` and `reduce` from their options, like the combat recipes.
  - With Reduce motion, the overlay emits no trail.
  - The lean stays with Reduce motion: it is a pose, and together with the pip it carries the tell.
  - The raider's weave is halved with Reduce motion.
  - The sight line stops marching with Reduce motion.

### The mapping (task 2)

| Event or field | Effects | Sound (stand-in until AUDIO) | Clips, state |
|---|---|---|---|
| `charged` on | `fx.land_dust` at the feet | `swing_whoosh` | the charging state: trail every 240 ms, pip, `charge` pose or a 7° lean |
| `attackStarted.charge`, then its hit | `fx.charge_hit` with `fx.land_dust`; hit-stop 110 ms (victim) and 70 ms (attacker); kick 4 px | `clash_crash` | the swing waits for its own hit (±1 tick, same target) |
| `attackStarted.shove`, then its hit | `fx.shove_dust` along the push | `leap_land` | the knockback is drawn as a slide (low lift, no tumble); the heavier attack variant plays |
| `glanced` (cover, shield wall) | `fx.cover_glance` at the shield; `fx.cover_arc` over the covered troops (at most once per 650 ms per shield) | `mat_wood` (hide, wood) or `mat_armour` (bronze, metal) | the troop's own shield: no body spark, hit sound, stuck arrow, body flash or flinch |
| `glanced` (testudo) | `fx.shield_glance`; deterministically, one arrow in three sticks in the shield (`fx.stuck`) | `mat_armour` | none |
| hit on a `hardened` troop (light or medium, not a Shatter hit) | `fx.hardened_clink` in place of the contact spark | `mat_armour` | no body flash, no flinch (a kill still falls) |
| hit by a `shatter` attack | `fx.shatter` when there is a shield, a hide or a shield bubble (`pop`) to break | `hit_armor_crack` | none |
| `attackStarted` with `aim` | the reticle (`fx.aim_line`, one per aim) and the sight line, both drawn by the overlay and following the target | `power_lock` | the aiming pip until `projectileFired`; a stun or knockback spoils the aim: the line goes, the reticle breaks (`out: 1`) and `fx.puff_resisted` plays |
| a War Cry (`abilityUsed` by a `warCry` crier) | `fx.war_cry_ring` by its boons (damage > speed > shield) | the age's horn (stone `escalate_horn`, bronze `aulos_note`, medieval `trumpet_toot`) | the `ability` clip; the allies it reached flash once |
| `raidPast` | `fx.raider_trail` | `swing_whoosh` | the 200 ms duck-and-weave (14 lu, crouch) |
| `plundered` | `fx.plunder_coins` toward the raider's side; for our raider, coins fly to the gold counter with the number | `coin_gain` | none |
| `formed` / `unformed` | `fx.land_dust` (Shield Wall, Phalanx), `fx.roar_ring` (Pack) | `stance_hold` / `brace_clank` | band and glyph; Cover, Shove and Reach poses |
| `testudo` closing / opening | `fx.tortoise_lock`, rippled from the front (40 ms a rank); the break as `fx.tortoise_lock` with `break: 1` | `stance_hold` / `swing_whoosh` | the shell state; roles, gather, poses |

### Effects (task 1)

| Id | Look | Lite | Reduce motion |
|---|---|---|---|
| `fx.momentum_trail` | dust kicked from the feet that stays on the ground, speed lines off the back, a clod now and then | speed lines only | none (the pose and the icon tell it) |
| `fx.charge_hit` | an impact star, burst lines, two rings, dust and pebbles along the blow | star, lines, a ring, half the dust | slower, no pebbles |
| `fx.cover_glance` | a lit shield face, a tick, the shot flipping back up toward the shooter; sparks (bronze, steel) or chips | no sparks or chips | slower flip, no spin |
| `fx.cover_arc` | a faint team dome sweeping from the shield top back over the covered troops | the core line only | no sweep |
| `fx.hardened_clink` | a small grey tink and ring, a few slow sparks or a hide tuft (replaces the contact spark of small hits) | tink and ring | slower |
| `fx.shatter` | a crack star, shield shards along the blow; with `pop`, a bubble bursting into pale shards | half the shards | little spin |
| `fx.aim_line` | the target's reticle closing in over the aim and locking as the shot leaves; `out: 1` (a spoiled aim) springs the brackets apart and fades them in 160 ms | same | no turn |
| `fx.shove_dust` | dust skating along the push, two furrows growing along the slide | furrows, half the dust | no clods |
| `fx.war_cry_ring` | a shout at the head, a ground ring out to the radius, motes by variant (shield pips, chevrons, sparks) | rings and shout | slower |
| `fx.raider_trail` | speed streaks and dust kicks for the duck-and-weave | streaks | none |
| `fx.plunder_coins` | coins leaping out of the base toward the raider's side, with a glint | same | same |
| `fx.formation_band` | a faint team band the view stretches under the members | same | fade-in |
| `fx.shield_glance` | the Legion's glance (bronze, larger); `stick` keeps the arrow in the shield | no flipping arrow (item 45 4.1) | as cover |
| `fx.tortoise_lock` | a clack along the shield tops and the slam's dust, rippled by `delayMs`; `break: 1` the shields swinging out with dust off both sides | clack and ring; the break a ring | no dust; the break nothing (the pose's cross-fade) |
| `fx.formation_glyph`, `fx.state_icon` | a white glyph on a team disc, popping in; `out: 1` exits | same | fade |

### Requests and coordination (job 1; answered in jobs-2.md)

1. **`src/visuals/library.ts` (2 lines, additive).**
   - The diff: import `SIGNATURE_ICON_PUPPETS` and add it to `ALL`.
   - It goes with 3 lines in `manifest.ts` (mine) that register `icon.formation.*`, `icon.state.*` and `icon.raid`.
   - It is held back until approved. The diff is at `S/sig-view/library-icons.diff`.
2. **`src/visuals/adapters/atlas.ts` (pose loops, about 60 lines).**
   - The pose clips ART installs loop as the base clip while the view asks for them: `charge`, `shield_lock`,
     `spear_set`, `pike_set`, `aim`, `kneel_fire`, `square`, and the Legion's `hold_*` and `walk_*`.
   - The view asks through `setPoses({ stand, move })` and `hasPose`.
   - A charge is retimed at its own `gaitSpeedLuPerS`.
   - A view nobody asks plays exactly as before.
   - The test is `signaturesPoses.test.ts`. The diff is at `S/sig-view/atlas-poses.diff`, with all of it in
     `S/sig-view/pending/`.
3. **A smaller, muted number** for a clinked hit and for a hit the troop's own shield covered (A18.17.3: "the clink
   and a smaller number"; item 45 4.1: small grey numbers under the shell).
   - `src/render/types.ts` gets a `small?` field on the `number` action.
   - `src/render/feel/numbers.ts` draws such a label at 0.76 × its size, in a muted grey.
   - The rest is in my own files.
   - The diff is at `S/sig-view/small-number.diff` (it applies cleanly; tests included).
4. **The dev page `src/dev/sigfx/page.tsx`** (commit or keep local?). It runs the real art and battle view on a
   scripted drop-1 stream: 10 scenes, frame-exact `window.__sigfx`, and the G9 stress scenes with a `measure()`.
5. **Where the keyword glyph data lives.** UI may import only contracts, core, content and i18n. I propose a pure-data
   `src/core/keywordGlyphs.ts`, in the `GlyphPart` style of `core/cardClass.ts`.
6. **Sounds.** None of PLAN section 6's sound ids exists yet. The feel rules use the A13 stand-ins in the mapping table
   and switch to the PLAN ids as AUDIO lands them.

### Evidence (job 1)

All of it is under `S/sig-view/` (S = `/tmp/claude-0/s/448263306536/scratchpad`).

- **G10 boards:** `boards/board-<scene>-<phone|desktop>.png` (the middle of the frame) and
  `boards/board-<scene>-<phone|desktop>-zoom.png` (the action, about 3×).
  - Rows are High, Lite and Reduce motion; columns are the beats.
  - Scenes: `wall` (Cover, the Shield Wall, glances, the arc), `phalanx`, `charge` (Momentum, the Wedge), `aim`,
    `hard` (Hardened, Shatter), `shove`, `warcry`, `raid` (Raider, Plunder), `testudo` (Hoplites stand in for the
    Legion), `live` (live content: nothing new), and the G9 pair `stress` and `stressLive`.
  - The captures are in `shots2/`. The script is `cap.mjs` through `run-cap.sh` and `S/bin/capture.sh`.
- **Frame sequences:** `seq/` and `seq2/`, `<scene>-<tick>-<tell>-desktop-high.png`. Each is 12 frames, 33 ms
  apart, from the beat on: the glance and the arc, the own-shield glance, the clink, both Shatters, the shove, the
  charge hit, the testudo's lock, glance and break, the War Cry and the weave.
- **Keyword glyphs:** `board-keyword-glyphs.png` (glyphs/sheet3.png), at 72, 28, 20, 18 and 14 px, beside the class
  glyphs.
- **G9:** `g9.json` from `g9.mjs` through `run-g9.sh` and `S/bin/quiet.sh`. The view's own CPU time a frame (event
  mapping and `render`, not Pixi's draw) was measured over 300 frames after a 120-frame warm-up, in two alternating
  rounds:

  | Viewport | Live content | Drop 1, every tell | Δ | p95 live / drop 1 | Draw calls live / drop 1 (max) | Particles (cap 1,500) |
  |---|---|---|---|---|---|---|
  | 1280 × 720 | 1.82 ms | 1.88 ms | +0.06 ms | 3.15 / 3.25 ms | 25.2 / 27.3 (40) | max 96, none dropped |
  | 844 × 390 | 1.33 ms | 1.63 ms | +0.30 ms | 2.30 / 2.85 ms | 25.1 / 27.5 (40) | max 96, none dropped |

  A Node proxy with the real visuals provider (`g9-node.json`, no GPU) gave +0.48 ms (9.35 → 9.83 ms) while the
  machine was under e2e load.
- **What the boards showed, and what changed because of them:**
  - The aim reticle was a few pixels on a phone. It now has a constant screen size.
  - A spoiled aim's reticle kept closing. It now breaks.
  - The body flash drowned the clink. A blocked blow no longer flashes or flinches the body.
  - The glance is now brighter, and its shot flips higher.
  - The testudo's break played dust in every mode. It now has its own effect, with no dust in Lite or Reduce motion.

### Commits (job 1)

- `618fb1e`: the drop-1 signature effects, glyphs and state icons (first pass, unit-tested).
- `1cbe8d0`: merge main-ipy06f (0667358).
- `9db4e7a`: the signature tells in the mapper and the battle view (state, overlay, feel rules, 30 tests).
- `42d5940`: report.
- `64fd6b8`: formation staging: neighbouring rows, the Legion's shell and gather.
- `8237299`: the keyword glyphs of all 46 families.
- `ccae508`: Lite tells without particles; three keyword glyphs redrawn.
- `729dbea`: report and decisions.
- `fccfb60`: a legionary that falls in the shell stays where it fell.
- `7e195a1`: the Firing Line's kneel and the Square's levelled bayonets.
- `a355baa`: the aim reticle follows its aim; a spoiled aim breaks it.
- `fb056a5`: Lite flips no arrow off the Legion's shields.
- `0b8f1e0`: the aim reticle at a constant size on screen.
- `b1698fc`: the shell's break as its own beat; no dust on the lock with Reduce motion.
- `a0e8d0e`: a blocked blow reads as blocked: no body flash or flinch; a brighter glance.
- `0acc318`, `40515c9`: report (G9, G10) and decisions.
- Final check on the committed set (the gated files and the dev page set aside): render, integrity and visuals suites,
  97 files and 4,720 tests green; `tsc` (app and node) and eslint clean.
