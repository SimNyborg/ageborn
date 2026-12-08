# Track SIG-VIEW, job 1: the tells, effects and view hooks of drop 1 (queue items 51 and 52)

On 2026-12-08 the owner approved the signatures design and drop 1 (Stone, Bronze and Medieval with the Legion). A
signature only works if a player can see it happen on a phone in a crowded lane: a charge with dust and an impact,
arrows glancing off a shield, a small hit clinking off armour, a shield shattering, an aim line, a shove, a raider
ducking past a shooter, a war cry ring, troops locking into a formation. You build those tells: the effects (FX) and
the view hooks that play them from the sim's events. The owner cares a great deal that the game looks good and moves
well: these must look like a polished commercial mobile game (CLAUDE.md, A11, A12), not placeholders.

Read first: `docs/signatures/PLAN.md` (section 6 fixes the event, effect, icon, sound and clip ids), `docs/DESIGN.md`
A18.17 (A18.17.1 readability rules, A18.17.3 each family's tell, A18.17.5 formations and their view, A18.17.6 the
Legion's tell, A18.17.10), A11, A12 and B5-B6, `docs/design-history/item45-testudo.md` 4.1 (the shell, the roles,
the gather), `docs/research/unit-abilities.md` section 4, `CLAUDE.md`, `docs/ui-principles-short.md`,
`docs/art-round/COMMON.md` sections 0, 2 and 3. Then `src/render/{eventMapper,battleView,depth,healthbars,aim,
combatFeel,feelConfig}.ts`, `src/render/feel.config.json`, `src/visuals/effects/{recipes,combat,fortRecipes}.ts` and
`src/visuals/manifest.ts`.

- **Worktree:** `S/wt-sig-view` (branch `sig-view`). **Ports:** 8197-8199. **Scratch:** `S/sig-view/` (under 2 GB).
  **Lock tag:** `SIGV`. Screenshot batches through `S/bin/capture.sh SIGV ...`.
- **Report:** `docs/signatures/reports/view.md` (`git add -f`), with the paths of your evidence boards in `S/sig-view/`.
- **You own:** `src/visuals/effects/signatureRecipes.ts` (new) and its registration; the effect and icon ids in
  `src/visuals/manifest.ts`; `src/render/eventMapper.ts` (the signature cases; you replace the lead's no-op case);
  `src/render/feel.config.json` and `feelConfig.ts`; `src/render/{battleView,depth,healthbars,aim}.ts`;
  `src/render/signatureFeel.ts` (new); `src/render/test/signatures*.test.ts`; `src/i18n/hud.en.json` if you need labels.

## Rules

- **The sim owns all timing** (B5): you read events and read-only state, never change a number. Presentation offsets
  (the raider's duck-and-weave, the testudo's gather) never move the sim's x; the minimap, camera and power zones keep
  the sim x.
- **Live battles look exactly as today** until drop 1 ships: every new tell is driven by events or fields only drop-1
  content produces.
- **Readability** (A18.17.1): event tells of at most about 400 ms; one state icon per unit at most (priority burrowed,
  aiming, charging, burning, shielded, raging), only on units in view; one glyph and one ground band per formation,
  not per troop; never colour alone; Lite keeps tells as sprites without particles; Reduce motion keeps poses and
  icons and drops shake and trails. Particle and draw-call caps hold (G9).

## Tasks, in order

1. **The effects** (`signatureRecipes.ts`, ids in PLAN section 6): `fx.momentum_trail`, `fx.charge_hit`,
   `fx.cover_glance`, `fx.cover_arc`, `fx.hardened_clink`, `fx.shatter`, `fx.aim_line`, `fx.shove_dust`,
   `fx.war_cry_ring` (shield, speed and damage variants), `fx.raider_trail`, `fx.plunder_coins`, `fx.formation_band`,
   `fx.shield_glance`, `fx.tortoise_lock`; the icons `icon.formation.<kind>` (shield, spears, musket, arrowhead, paw,
   square, shell), `icon.state.charging`, `icon.state.aiming`, `icon.raid` and the keyword glyphs `icon.kw.<family>`
   (UI shows them; draw them in the class-icon style). Reuse existing parts (rings, dust, sparks, flashes) where they
   fit. Build and judge them on a dev page against a fake event stream first.
2. **The mapper and feel** (`eventMapper.ts`, `feel.config.json`): `attackStarted.charge` and `charged` (trail while
   charging, the heavy impact with a short hit-stop on the charge hit, the `charge` clip or the walk with a lean as the
   fallback), `glanced` (the glance at the shield; the faint arc over covered troops only when a shot is stopped),
   Hardened hits (the clink and a smaller number: the target's card has `hardened`, the source attack no `shatter`),
   Shatter hits (shards; the pop when the target had a shield), `attackStarted.shove` (the heavier attack variant,
   dust, the slide on its `knockback`), Aimed Shot (the sight line for the whole windup of an `aim` attack, the `aim`
   hold clip or the attack clip held), `raidPast` (the duck-and-weave in the depth rows, 200 ms, the trail, the
   `raid_dash` cue rate-limited), `plundered` (coins from the enemy's gold to yours), War Cry (`abilityUsed` with
   `periodicShieldAura`: the ring variant by its statuses, allies flash once), `formed` and `unformed` (the glyph over
   the front member, the band, the pose: `shield_lock`, `spear_set` or `pike_set`; the lock sound), `testudo` (the
   Legion's lock, shell, glance and break; the gather of item 45 4.1 once its art exists). Sounds by the ids of PLAN
   section 6 (map those that exist; the rest as AUDIO lands them).
3. **Staging** (`depth.ts`, `battleView.ts`): linked formation members in neighbouring depth rows; the raider's weave;
   the Legion's roles (front, side, roof) and the gather into one shell.
4. **Icons on units** (`healthbars.ts`): the charging and aiming icons, the raid glyph on the HP pip.
5. **Real battles:** once SIM M1 has landed, watch drop 1 in the sandbox with the dev switch (`?dev=1&sig=1`, UI
   track; until then a local dev page) and fix what reads poorly.

## Checks

- Unit tests for the mapper (every new event maps to the right effects, sounds and clips; none on live content).
- G10: Playwright captures of every family's tell and every formation at 844 × 390 and 1280 × 720, Lite and Reduce
  motion included, as evidence boards in `S/sig-view/`; judge them and improve what looks flat, stiff or
  placeholder-like before you report done.
- G9: the 80-unit stress battle on drop-1 content within +1 ms a frame (High) through `S/bin/quiet.sh SIGV ...`.

Commit at least every 45 minutes; message the orchestrator at each task and hourly. Your final answer: short, with
the commits and the evidence boards' paths.
