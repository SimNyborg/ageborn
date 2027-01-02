# Signatures drop 3: UI-3's report (chips, glyphs, captions, card detail, showcase)

**Status:** round 5 passed; this push is its text fixes (see "Round 5"). Earlier: This push answers the orchestrator's message after C3b landed (`main-ipy06f` 86d38206,
merged as a fast-forward): drop 1's Stagger line, the Future on its real cards, the dev page's `sig` switch and the Dive
node behind drop 3. Branch `d3-ui` from `main-ipy06f` at 6159b8b (M0), with `main-ipy06f` brought in eight times (the
last 86d38206). Brief: PLAN-3 6.8, the "now, behind the switch" part (section 4). No save change: the save is untouched,
so no migration and no save-version bump. Live play, drop 1's rules, every golden and SIM_VERSION are unchanged.

## Round 5 (the Future on its real cards, PASS): the text push

**1. The Dive tip names a control, and says only what is true.** Checked in the sim first (a scratch test, not kept):
three troops holding under a locked bomb, with Back (Fall back) tapped 0, 0.5 or 1 s into the 2 s telegraph. Tankettes
walked 62-125 lu off the point and took no hit. Riflemen and Bazooka Troopers did not move at all and took all three
hits: a troop with a target in range stays engaged and never walks back (`movement.ts`, the engaged check before the
stance line), and the plane itself flies into range of anything that hits air. So "move off it" was not true for a
fighting troop, and "tap Back to leave it" would not be either. What is true: Back pulls out troops that are not
fighting, and shooting the plane down spoils the dive. The texts now say that:

- Level tip (`warpath.en.json`): "The Dive Bomber marks a shadow: shoot it down, or tap Back to pull out troops not yet
  fighting." Two lines on the sheet at 844x390 (`d3-ui/warpath-dive-back-tip-844.webp`, `-1280.webp`; the new dev variant
  `warPath-modern` opens it on `?dev=1&sig=3`).
- Captions (`tutorial.en.json`), which had the same fault ("keep your troops moving", "spread out"): "Dive: a bomb hits
  the shadow 2 s later. Shoot the plane down; Back saves troops not fighting." and "Dive: a strafe hits the strip 2 s
  later. Shoot the plane down; Back saves troops not fighting." Both fit two lines at 844x390 (the bubble test with the
  real font's metrics).

**2. One word per effect.** The Clock Titan's line says "nearby enemies are dazed for 1.5 s" (its chip is Daze; it said
"freeze"). Across the other cards' lines one more differed: the Hook Halberdier "pulls" where Hook's rule says "drags",
now "drags". The rest use their chip's word or a word the rule itself uses (EMP "stuns mechs", Snag "slows", Dread
"slower", Momentum's run).

**3. Who benefits.** The Sky Hermit's line says "... take 20% more damage for 4 s, and the mortars and cannon behind him
reach them from further away" (Spotting's own words: mortars and cannon). No other Future line has a mark or a boost
without saying whose it is.

Tests: `signatures.drop3.future.test.ts` pins the Titan's and the Hermit's new words; `sigCaptions3.test.ts` the Dive
captions. Typecheck and lint are clean; `src/content`, `src/i18n`, `src/tutorial` and the War Path UI pass (1,195 tests).
The two line files are CONTENT's; the change is text and their tests only.

## After C3b: the Future on its real cards

**1. Drop 1's Stagger claim (its own commit, 44b9b427, pushed first).** The caption "Big troops shrug it off" had
already gone with R2F ("Heavies outlast it", which claims no resistance), but two drop-1 Weak lines still said it: the
Bonker's and the Hoplite's "Heavies that shrug off a spoiled swing: ...". Size and Brace resist only the push, never
the spoiled swing, so both now read "Heavies that lose a swing and still win the trade: ...". Nothing else repeats the
claim: the Stagger keyword rule ("Every third blow staggers the target and spoils its swing or aim") and every card line
are true. `signatures.drop1.test.ts` now asserts the new words and keeps "shrug(s) it / the stagger / a spoiled" and
"big troops" out of every string. The line fits the card detail at 667x375 in two lines
(`d3-ui/stagger-weak-hoplite-667.webp`, `-bonker-667.webp`). That file is CONTENT's; the change is text and its test only.

**2. The Future on its real cards.** The two test fixtures (`drop3Fixture.ts`, `drop3Show.ts`) are now the real overlay
(`contentFor({ signatures: 3 })`); a new test checks the real cards against the table the UI was built on and finds
every variant or primed card in it. The real data matches the fixture in every field the chips and captions read. One
beat changed with it:

- **The Barrier Trooper is also a Shield Wall** on the real cards, so its move ran Cover, the EMP scene and the
  formation for 10.1 s, past the 8.5 s every beat keeps, and the stage cut it before it ended. A hardlight wall with a
  formation after it now plays tight: one glance (with the arc) before the EMP, the partner pops in beside it instead of
  walking in, and the formation holds 1.4 s. It lasts under 8.5 s and ends in idle, in both motion modes. A wall without
  a formation keeps its three glances (a test), and no drop-1 or drop-2 beat changes (`tight` needs the hardlight).
- The real bomb is 50 lu either side; the stage draws at most 34, as it always did (the test expected 30).

Seen at 667x375, 844x390 and 1280x720 on `?dev=1&sig=3` (`d3-ui/future-cards-<size>.webp`): the Barrier Trooper (Cover
and the EMP scene, then Forms: Shield Wall; `d3-ui/future-hardlight-shieldwall-844.webp` frame by frame), the Repair Drone
and the Tendril Nurse (the Repair and Mend chips and beats), the EMP Saboteur and the Sky Hermit (the glint and the bait;
the Sky Hermit plays its Sunder pulse), the Projectionist and the Bug Nanny (the Decoys and Brood chips; Summon variants
have no beat, by design). Every chip shows CONTENT-3's strings (`kw.heal.repair.name` and so on). Nothing is clipped; at
667 and 844 the stats need a scroll, as on every card.

**The Future's captions** (Cover on hardlight, Sunder, the glint) were set into the real battle bubble on a real
`?dev=1&sig=3` match at all three sizes: each fits in three lines, none overflows (`d3-ui/future-captions-667.webp`,
`future-caption-844.webp`, `-1280.webp`). Their triggers are tested on the real content (`sigCaptions3.test.ts`). I did
not play a Future match until each fires on its own: that needs a Future battle set up by hand.

**3. The dev page follows `?sig=`** (review d3-c3b-r1 finding 9). `src/dev/screens/page.tsx` builds its content as the
app does (`previewFromUrl`, then `contentFor({ signatures, merge15 })`), so `?dev=1&sig=3#screens/card-...` shows drop
3's texts and stats. Any card now has a page, listed or not: `#screens/card-<id>` and `#screens/card-<id>-l<level>`
(the 40 Future cards included). `&merge=1` and `&shogun=1` work as before.

**4. The Dive node, behind drop 3.** Drop 3's Modern half now carries the meta patch `warPathLevels: { 'wp.modern.l02':
{ teaches: 'dive' } }` (the same way drops 1 and 2 place theirs), `drop3` merges both halves' meta, and
`warpath.en.json` has the tip "The Dive Bomber marks a shadow: move off it, or shoot it down." (seen before in
`d3-ui/warpath-dive-tip-844.webp`, `-1280.webp`; same string, same sheet). Live and drops 1-2 are unchanged.
**It merges after AI-3**: until Boomsworth fields the Dive Bomber (AI-3 on `d3-ai`), the level teaches a card the bot
never trains. The Samurai build (`shogun=1`) rebuilt the War Path and dropped the tip, so `shogunWarPath` now keeps a
teaching node set by the tables below it (three lines in `raw/shogun/index.ts`, another track's file; the Samurai test
that compares the builds caught it).

**A finding for the lead (not fixed; not mine).** On any merged build (`merge=1`, drop 3) drop 1's and drop 2's teaching
nodes are gone: `applyMerge15` rebuilds the War Path after drops 1-2 are applied, so Stone L2 teaches the live `stance`
instead of drop 1's `runUp`, and Gunpowder L2 and L8 teach nothing instead of the Firing Line and the Square. Once item
15 is live the merge no longer runs there, so it bites only the previews and drop 3's switch-on if it comes first. The
fix is the same as the Samurai one, in `applyMerge15`.

**5. The Fuse beat on the Tankette:** kept, as ruled.

The Future's EMP node still waits for item 15's region rework.

## Fix round 3 (REVIEW-D3V): PASS; N1 and the next phase

**N1: the inset probe left the render path.** `TutorialBubble.tsx` (on `main-ipy06f` since the bubble request was
applied, so this edit is the orchestrator's ask in the PASS note) now reads `readSideInsets` in a `useLayoutEffect`
keyed on the caption, kept in state; the render only passes the state to `placeFree`. The effect runs before paint, so a
caption's first placement already has the insets. Checked by mounting the real bubble in the browser over a fake view
whose subject sits at one edge: with a 47 px notch the left slot starts at x = 55 and the right slot ends at 789 (8 and
836 without one), and no probe stays in the DOM (`d3-ui/n1-insets-effect-844.webp`). `src/app/test` and
`src/tutorial` pass (502 tests); typecheck and lint are clean.

**The next PLAN-3 phase: the War Path teaching nodes.** The Future's node (the EMP switch in the City half) waits for
item 15's region rework, as 6.8 says. The Modern one is written as a dev patch in
`docs/requests/d3-ui-warpath-dive-node.md` (my reading of question 3, still unanswered): `wp.modern.l02`, Sgt.
Boomsworth's first Modern level, teaches `dive`, with the tip "The Dive Bomber marks a shadow: move off it, or shoot it
down." (one line on the phone; `d3-ui/warpath-dive-tip-844.webp`, `-1280.webp`). With the patch applied, typecheck is
clean and 1,440 tests pass in `src/content`, `src/i18n`, `src/meta` and the War Path UI; it is not committed, since the
War Path rows stay frozen until the switch-on commit.

**A finding that blocks the node.** In 16 headless matches on drop-3 content (8 seeds each on `wp.modern.l02` and
`wp.modern.l09`, Boomsworth's own plan at the level's tier and bot level) Boomsworth reached Modern every time and
never trained the Dive Bomber; a `signatureCards` bias changed nothing in 6 more. A tip about a plane the player never
meets would mislead, so the request asks the lead to choose: the AI fields it on that level (recommended, then checked
with the same count), or the node is cut (item 2 of the cut list; the caption and the Info preview still teach Dive).

## Fix round 2 (REVIEW-D3V): FIX answered

Both items touch the two requests as well as my files; the requests now carry the new diffs, and both still apply on
`d3-ui` alone or together, in either order (checked after the merge of `main-ipy06f` 63e2e18e).

1. **A moment that starts while a caption is up now cuts it.** In `hints.ts` a HUD moment counts like another
   teaching text for a caption on screen: it ends it, and one shown under 2 s goes back in the queue uncounted. A
   warning keeps its subject and its `until` when it goes back, so it shows again only if the banner leaves before its
   blast or landing, and is dropped otherwise (the first version lost both, so a re-queued warning would have died
   after 1.5 s). One read for 2 s or more counts and does not come back. `sigCaptions3.test.ts` covers the cut, the
   re-show with its subject, a cut that outlasts the landing, and a read caption cut late; the request's comments now
   say "gives way". In a running battle (`?dev=1&sig=1&quick=short`, 844 x 390, on a scratch tree with both requests),
   a `.hud-moment` element put into the battle layer while drop 1's Momentum caption showed removed the bubble within
   two ticks, kept it away while it stayed, and the same line came back after it went
   (`d3-ui/moment-cut-844.webp`). The banner there is a stand-in with Overdrive's text; I did not redo the Rook run
   with the real Overdrive over the Fuse warning (the urgent path is the unit test's).
2. **The bubble's edge slots keep inside the safe area.** `placeFree` takes the left and right insets: the left slot
   starts at 8 px plus the left inset, the right slot ends 8 px plus the right inset from the edge; the middle slots do
   not move. `readSideInsets` reads `env(safe-area-inset-left/right)` from a hidden probe's computed padding, once per
   caption. With Chromium's safe-area override at 47 px it read `{ l: 47, r: 47 }` from the real CSS, and the Dive
   bubble took the left slot at x = 55 (plane right of the middle) and the right slot ending at x = 789 (plane left of
   it): `d3-ui/bubble-notch-left-844.webp`, `bubble-notch-right-844.webp` (the housings drawn black, the subject
   dashed). A new test in `bubbleAvoid.test.ts` runs every case with 47 px insets, one-sided insets and the middle.

Nits:
- **N1.** The glint line says "ability", the design's word: "A glinting enemy has its ability ready. Bait it with a
  cheap troop, then send your wave."
- **N2.** The shell stagger line now says what stops it: "Stagger: every third shell staggers its target and spoils its
  swing or aim. Fliers are out of reach." True for the Assault Gun (its shell `hitsAir: false`), and the every-card test
  now asserts that every shell staggerer is ground-only. Two lines at 844 x 390 (the line-fit test passes).
- **N3.** A Fuse card's "Strong vs" class note says "Its charges stick to armor and blow." instead of "Spears and rockets
  pierce armor." (`ui.class.legend.fuse`; the card detail swaps it only for a card whose signature family is `fuse`, so
  live content and every other anti-heavy card keep today's line). `d3-ui/fuse-class-note-1280.webp`, `-844.webp`; two
  tests in `counterCards.test.tsx` (drop 3's Sticky Bomber, the live Sticky Bomber, drop 3's Bazooka Trooper).

## Phases 3 and 4 round 1 (REVIEW-D3V): answered

Items 1 and 2 (Repair, the captions) were reviewed on 1b699f3, before my push of 027f07d6, which answers both (see
round 2 below; the bubble request is now on the branch). The two nits:

- **N1, the Reduce-motion Fuse still.** The tank now stands where it would roll to (no roll: a still needs no motion), the
  charge sticks on it, is held for the fuse, fizzles, and the dud is held 1.1 s before the beat moves on, so the still
  says "on hulls" and the fizzle can be seen. `d3-ui/fuse-reduce-still-844.webp`, `fuse-reduce-dud-844.webp`; the
  Reduce test checks the tank, the charges on it and the hold.
- **N2, the empty "Strong vs".** "Card by card" shows a column only with a card in it (58 live troops have an empty
  Strong vs list, the Dive Bomber among them), and the whole block only when either has one.
  `d3-ui/card-by-card-dive-1280.webp`, `-844.webp`; a test opens every live troop and finds no heading over an empty
  row (it fails without the fix).

Also now that C3a is on `main-ipy06f` (merged at f2ba3e4e): `chipVariant` calls the content's `kwChipKeys`, and the
`PLAIN_CHIP_FAMILIES` list is gone (the lead's ruling, PLAN-3 14.1). The drop-3 caption tests that skipped without C3a
now run here and pass.

## Feedback round 2 (REVIEW-D3V): both FIX sections answered

### Phase 1 round 2: the Repair glyph

Repair no longer reads as a magnifying glass. The spanner's jaw is open (two prongs and a gap, never a ring), the
spanner is tilted 45 degrees, and the gold nut sits beside the head in the lower right, not inside it. No gear (Repair
must not read as a setting) and no spark (Fuse has one in the same corner). I drew five candidates and checked them at
the phone's 18 px badge and the desktop's 22 px badge at scale 1 next to Frenzy, the close X, the Settings gear, Heal,
Fuse and Squad; the chosen one is in `d3-ui/glyphs.png` (redrawn). No closed ring with a handle is left at 18 px.

### Phase 2 round 1: the captions

1. **A warning covers its subject.** Every drop-3 caption now carries a `subject` in `hints.ts`: the troops it names
   (the diver; the charge's carrier and planter; the pulse's source; the glinting troop; the hardlight wall) and the
   lane points it marks (the locked shadow or strip with its half width, the ring, the blast point). The bubble's side
   is `docs/requests/d3-ui-bubble-avoid.md`, with the exact diff and a test: two read-only getters in `battleView.ts`
   (a troop's drawn box; a craft is widened by its height, since its body size gave the Dive Bomber 41 px for an 80 px
   drawing) and `placeFree` in `TutorialBubble.tsx` (six slots: the middle, the two edges, the same three under the top
   bar; the first clear of the subject and the minimap wins; the slot is kept while it stays clear, so it does not hop).
   Checked in a real Modern sandbox match on the drop-3 content (a scratch tree, never pushed) with the real
   `placeFree`, the real CSS and a real Dive Bomber's telegraph: `d3-ui/bubble-dive-right-844.webp`,
   `-midright-844.webp`, `-middle-844.webp` and `bubble-dive-1280.webp`. With the plane in the middle of a phone screen
   no slot beside it is clear, so the bubble goes under the top bar and covers the minimap strip for the warning's few
   seconds; covering the strip briefly costs less than covering the plane. Not checked: a full Quick Battle with the
   bubble up (the sandbox draws no tutorial bubble), so the reviewer's live check still applies.
2. **Captions over the HUD's moment banners.** `CaptionGate.moment`: while it is true no caption starts, an urgent one
   included (it keeps waiting until its blast or landing, then is dropped), and a caption already up stays. Tested in
   `sigCaptions3.test.ts`. The probe (`.hud-moment` on screen, next to the power hint's probe) is
   `docs/requests/d3-ui-caption-moment.md`, with the exact diff. It fixes drop 1's calm path too (Momentum over
   "Blocked at their gate"), which changes no text and no timing when no banner is up. Both requests apply alone or
   together in either order, on `d3-ui` before and after the merge of b4be0cc0.
3. **Four lines took three on a phone.** All six drop-3 lines are rewritten to fit two lines at 844x390 and three at
   1280x720. The test no longer caps characters: `bubbleLines.ts` wraps each line with the real font's advance widths
   and kerning (the 700 file's metrics fixture the tray test already uses) at the bubble's real width and font size.
   It reproduces the reviewer's measurements (the old `dive`, `diveStrafe`, `coverHardlight` and `sunderPulse` take
   three lines at 844, `diveStrafe` four at 1280; every drop-1 and drop-2 line takes two). New lines are checked
   against a box 8 px narrower than the bubble's 398 px text box, so a font hinting difference cannot push them to a third line.
4. **Shared captions must be true for drop-3 cards.** The drop-3 cards get lines of their own rather than rewording
   drop 1 and drop 2 (their text must not change): `hint.sig.momentumRush` for a rush with no knockback (the Tankette:
   "A slow or a stop ends the rush"), `hint.sig.overrunSmall` for an overrun of small troops only (the Board Bandit),
   and `hint.sig.shoveShell` for a shove on a splash attack (the Assault Gun: "spoils its swing or aim"). The criteria
   are rules, not card ids. A test runs over every card of the drop-3 content that can fire each caption and checks it
   gets drop 3's line, and that live, drop 1 and drop 2 have no such card. On C3a in the scratch tree it passes; the
   Board Bandit is C3b, so its line is tested on the fixture only.

Nits: N1 the glint caption waits no longer than the card's cycle (else it is dropped and the next bait brings it back),
and it is never carried behind another caption. N2 no "this ... wall" or "its ability"; one phrasing for downing the
plane ("Shoot the plane down first") in both Dive lines; a no-break space in every "2 s" and "4 s", with a test. N3 the
strafe counts as its own caption (`sig.diveStrafe`), so a player who met the bomb still reads the strafe. N4 the merge of
b4be0cc0 was clean this time.

## Feedback round 1 (REVIEW-D3V, phase 1): FIX answered

The board `docs/signatures/reports/d3-ui/glyphs.png` now shows each glyph beside the one it was confused with (Dive,
Frenzy and the close X; Repair beside Heal; Decoys beside Summon and Squad), at the phone's 18 px, the desktop's 22 px,
in a chip, enlarged and in greyscale.

1. **Dive** no longer reads as an X: it is the plane head-on as it dives at you, gull wings in one wide V (no line
   crosses another), the tail fin, the gold spinner on its nose, two speed streaks trailing up, and the wide gold shadow
   below. At 18 px it reads as a winged shape over a gold oval; Frenzy stays crossed blades and the close X two bars. I
   tried the side view pitched 65° first: the plane came out as a thin diagonal stick and its wing as a blob at chip
   size.
2. **Repair** has no gear: an open-end spanner (cream) grips a gold hex bolt head, the handle running to the lower left.
   A first draft with a ring on the bolt read as a magnifier at 18 px, so the bolt is plain with one highlight. It is
   apart from Fuse's flat hull plate and from Heal's heart.
3. **Mend** keeps the heart, with no closed curl: a gold vine grows inside it from the tip toward the right lobe, one leaf
   on the way and one at its end. A sprout out of the notch read as an apple, and a vine on the outline as a crack.
4. **N1** Fuse's line is now `line(..., 34, 18)` (as Momentum's streaks) and the spark is larger (4.2).
5. **N2** Decoys: the Stand-In is a hollow gold outline standing in the gold beam that fans up from its disc; the soldier
   behind it stays solid, so it reads as one soldier and one projection, not a squad.
6. **N3** Brood: the two side eggs are gone (they read as ears); one big egg with a wide, jagged gold crack and one
   small egg behind it.
7. **N4** the chip test asserts `data-kw` is exactly `heal.repair`.
8. **N5** done before this round: `main-ipy06f` 9f9bc0c is merged into `d3-ui` (commit `d5104e1`), keeping both sides
   of `docs/decisions.md`.

## The lead's rulings round 1 (PLAN-3 14.1): acted on

`main-ipy06f` ab0539ad is merged in (commit `eddf512b`; `docs/decisions.md` conflicted again, both sides kept). The
ruling that names UI-3 is CONTENT-3's point 3: a Flying variant's chip reads `kw.flying.name` and `kw.flying.rule`, and
only Heal's and Summon's variants get `kw.<family>.<variant>.*`. The UI already does exactly that (`chipVariant` returns
null for Flying, tested in `keywordVariants.test.tsx`), and no UI file reads or writes `kw.flying.carpet.*`. The ruling
also moves the choice into one helper, `kwChipKeys` in `raw/signatures/keys.ts`, so the UI does not re-derive it. That
file is CONTENT-3's and the helper is not on `main-ipy06f` or `d3-content` yet, so for now `PLAIN_CHIP_FAMILIES` stays,
with a comment in `keyword.ts` that names the ruling; once C3a ships the helper, `chipVariant` calls it and the list
goes (one small commit, no visible change). My question 1 is answered by this ruling. The other rulings (SIM-A3's
casts, REVIEW-D3S's G6 and standing) touch no UI-3 file.

Checks after the merge: typecheck clean, `eslint src` clean, the whole vitest suite (500 files passed, 1 skipped;
10,411 tests passed, 4 skipped, including the inertness proof with unchanged hashes) and `npm run build` pass.
`npm run lint` reports 48 errors, all in `docs/design-history/item55-audit-2/design/` and `docs/reviews/d1r2-ui/`,
files that came from `main-ipy06f` unchanged; none is UI-3's.

## Phase 1: the variant chips, the Fuse and Dive glyphs, the Collection filter

**The variant chips** (`src/ui/components/keyword.ts`, `KeywordChip.tsx`):
- `kwName(family, variant?)` and `kwRule(family, variant?)` read `kw.<family>.<variant>.name` and `.rule` when the chip
  reads a variant (A18.17.18), else the family's keys as before.
- `chipVariant(sig)`: the signature's variant, except for the families in `PLAIN_CHIP_FAMILIES` (`flying`): the Sky
  Fortress's `carpet` keeps the Flying chip, as the design says (it tells a player only air-hitters reach it).
- `CardKeywords.variant?` is set only on a variant chip, so every drop-1 and drop-2 card's chips are the same object as
  before (existing tests compare them with `toEqual`). The chip, the inline label (the tray's tip), the row (the card
  tip), the card detail's chip and the album's tile label pass it through; `data-kw` / the chip's data carry
  `<family>.<variant>`.
- No change to the tray (`src/ui/hud/Tray.tsx`, not UI-3's): it hands `unitKeywords(...)` to `KeywordInline`, which now
  reads the variant itself.

**The glyphs** (`src/core/keywordGlyphs.ts`). The board: `docs/signatures/reports/d3-ui/glyphs.png` (each glyph at the
phone chip's 18 px badge, the desktop's 22 px, in a chip, enlarged, in greyscale). Seen at chip scale beside their
neighbours (Siege, Lob, Call-in, Flying, EMP, Heal, Summon, Squad; the AI-tells pass, rules 1 and 2):

| Glyph | Before | After |
|---|---|---|
| Fuse | a dynamite stick with a fuse (any game's bomb icon) | the Sticky Bomber's charge: a sticky gold lump slapped on a riveted hull plate, drips at its foot, its fuse curling up to a sputtering spark (1940s, no beeper) |
| Dive | a winged arrow pointing down (any app's "download") | the Dive Bomber head-on as it dives at you: gull wings in one wide V, its fin, the gold spinner, speed streaks trailing up, over the wide gold shadow it marks (the strike lands on the mark) |
| Heal `repair` (new) | | an open-end spanner gripping a gold hex bolt head (the Repair Drone treats machines only) |
| Heal `mend` (new) | | the Heal heart with a gold vine growing inside it from the tip, two leaves (the Tendril Nurse; living troops only) |
| Summon `decoys` (new) | | a solid soldier, and in front of it a hologram Stand-In: a hollow gold outline in the beam fanning up from its projector disc |
| Summon `brood` (new) | | a big egg cracking open, gold light in its wide jagged crack, one small egg behind it (the Swarm Matron's Swarmlings) |

Drafts that failed at chip size: a side-view dive bomber (the fuselage and gull wing vanish into a line at 18 px), a gear
outlined part by part (each tooth's outline showed as a dashed ring; now the teeth and rim are outlined first and filled
over), and a gear whose rim covered its teeth. `KEYWORD_VARIANT_GLYPHS` is keyed `<family>.<variant>`;
`keywordGlyph(family, variant)` falls back to the family's glyph (Flying's `carpet`, an unknown variant). VIEW-3's
`icon.kw.fuse` and `icon.kw.dive` read `KEYWORD_GLYPHS`, so the lane's icons follow the new drawings with no change on
VIEW-3's side.

**The Collection's keyword filter** (`src/ui/screens/collection/keywordFilter.ts`, `CardDex.tsx`): its chips are keyed
by `KeywordKey` (the family, or `<family>.<variant>`), so the sheet lists "Repair", "Mend", "Decoys" and "Brood" apart
from the drop-1 and drop-2 "Heal" and "Summon", and a variant chip finds its variant's cards only. On drop 2 the keys
are exactly its families in the same order (a test), so nothing there changes.

**Tests** (`src/ui/components/test/keywordVariants.test.tsx`, on `drop3Fixture.ts`: drop 2's content with the drop-3
signatures written onto the real cards until CONTENT-3's overlay exists): the keys, Flying's exception, the variant field
only on variant chips, live, drop-1 and drop-2 content with no variant anywhere, one glyph per A18.17.18 variant and
none for Flying, every glyph path inside the view box with at most two decimals, every glyph distinct, the chip and
inline label on screen, and the filter (lists, narrows, unchanged on drop 2).

## Phase 2: the first-seen captions

`src/tutorial/hints.ts` (`SignatureCaptions`), `src/i18n/tutorial.en.json`. Five captions, on scripted streams until K3a,
K3b and C3a land (`src/tutorial/test/sigCaptions3.test.ts`):

| Caption | Fires on | Path | Text |
|---|---|---|---|
| `fuse` | `fuse { phase: 'stuck' }` on one of the player's troops (an enemy planter) | urgent, waits until `blastTick` | "Fuse: the charge blows 2 s after it sticks. Stop the Sticky Bomber before then and it fizzles." |
| `dive` | an enemy diver's `dive { phase: 'telegraph' }`, shape `bomb` | urgent, waits until `impactTick` | "Dive: the shadow marks standing troops, and the bomb falls 2 s later. Down the plane first, or keep the group moving." |
| `dive` (strafe text, `hint.sig.diveStrafe`) | the same, shape `strafe` | the same | "Dive: the dotted strip marks standing troops, and the strafe hits it 2 s later. Shoot the fighter down first, or spread out." |
| `coverHardlight` | a glance or Shield Wall whose covering troop has hardlight Cover; a `hardlight { on: false }` switch | calm gate | "Cover: bolts and bullets glance off this hardlight wall. Lobs pass; the EMP Saboteur switches it off." |
| `sunderPulse` | `abilityUsed` `timeStop` by a card whose pulse marks (`statuses`), either side | urgent, waits while the mark lasts | "Sunder: troops in the ring take 20% more damage for 4 s. Strike now, or bait the next pulse." |
| `primed` | an enemy primed card's `primed { on: false }` with a bait in its reach (below) | calm gate, once | "A glint means its ability is ready. Spend it on a cheap troop, then send your wave." |

- **The urgent path** is the Sapper's (`URGENT`), with one change: each drop-3 warning waits until the moment it warns of
  is over (`Waiting.until`: the blast tick, the landing tick, the mark's last tick), read from the event or the card's
  data, instead of the Sapper's fixed 1.5 s. The Sapper keeps its own rule untouched. Warnings never carry to the next
  match.
- **Whose:** Fuse warns only when the charge is on the player's troop and Dive only for an enemy diver (a warning about
  the player's own attack teaches nothing). The pulse line speaks to both sides ("Strike now" to its owner, "bait the
  next pulse" to its target), so either side's pulse fires it. The hardlight caption fires on either side, like drop 1's
  Cover.
- **A bait** (the glint's trigger, "shown once, on the first cycle spent on a bait"): the spent cycle's reach holds one
  or two of the player's troops, each costing at most 75 gold (`PRIMED_BAIT_GOLD`, an age's cheapest trained card) or
  summoned (Stand-Ins always count). The reach is the locked dive's circle or strip (this tick's `dive` telegraph, else
  the diver's `diveAt`), or the EMP's or the pulse's radius around the card. An enemy cycle only: the glint teaches the
  player to bait the other side's.
- **The hardlight wall** has its own caption id (`sig.coverHardlight`), so a player who met drop 1's Cover still learns
  the switch; a sandbag wall keeps the plain Cover caption.
- **No "charge now" advice:** it ships only if `emp_window` passes +5 (item 58's rule), which T3 reads later.

**Decisions (copy).**
- **The strafe gets its own line** (`hint.sig.diveStrafe`, one Dive caption per profile, whichever shape came first). The
  design's single line says "the bomb falls" and "keep the group moving", which is wrong for the Strafer: a strafe has no
  bomb and cannot be walked off (A18.17.18); PLAN-3 2.9 wants each shared string true for every card that uses it.
- **"20% more damage"** in the Sunder line, not "20% more": "take 20% more" alone does not say of what.
- **The glint keeps the design's words without a keyword** ("A glint means..."): primed has no chip, so there is no chip
  word to lead with; the drop-1 template test skips it and its own test checks the exact line.
- Every number in these lines is checked against the drop-3 data by a test that runs once `contentFor({ signatures: 3
  })` exists (skipped until C3a: it reads `delayMs`, `telegraphMs` and the pulse's mark).

## Phase 3: the Info preview's drop-3 beats

`src/render/showcase/signature.ts` (with the UI's mirror in `src/ui/components/keyword.ts` and the caption in
`CardShowcase.tsx`). Scripted streams, as drops 1 and 2: each beat emits the battle's event shapes (`fuse`, `dive`,
`hardlight`, `primed`, plus hits, statuses and abilities), so VIEW-3's mapper cases and effects show in the showcase the
day they land, with no change here.

| Beat | Who | What plays |
|---|---|---|
| Fuse | Sticky Bomber | the age's tank (the Tankette) rolls up a row back; the swing sticks a charge (`fuse stuck`, in the hit's batch), it blows 2 s later (`fuse blast` and a heavy blast hit); the second charge sticks as the first blows, the thrower is stunned and it fizzles (`fuse dud`) |
| Dive (bomb) | Dive Bomber | two more dummies join the dummy in a clump; the glint; the lock (`dive telegraph`, the glint goes dark), the plane flies to the point over the telegraph and the bomb lands on all three (`dive strike`) |
| Dive (strafe) | the Strafer (fixture: the Star Fighter) | the same clump spread along the strip; the strafe runs left to right and hits each as it passes |
| Hardlight Cover | the Barrier Trooper (Future) | the Cover beat's three glances, then the age's EMP troop walks up and pulses (`abilityUsed emp`, `hardlight on:false`); two shots pass the dark wall and hit the dummy behind it; the wall comes back on (`hardlight on:true`) and the next shot glances again. A Cover troop without the switch keeps drop 1's beat |
| Heal `repair` / `mend` | Repair Drone, the mender (fixture: Bio-Weaver) | two hurt allies ahead of the healer, the one its tags skip first; it moves past that one and heals the one they fit, three pulses |
| Primed bait | a primed card whose family has no beat (the Sky Hermit, the EMP Saboteur, the Chrono Titan) | the glint; a lone bait dummy walks in and the cycle (the ring, the pulse) is spent on it, the glint goes dark (the pulse marks it); the wave walks in behind it while the card is spent |

- **Flyers:** a flyer gets a beat only for Dive or a drone's Heal variant (`AIR_BEAT_FAMILIES`), never a formation; every
  other flyer, the Sky Fortress's `carpet` and the Gyrocopter included, keeps none (as drops 1 and 2). A plain Heal and
  the Summon variants get no beat.
- **Due ticks:** a scripted event's `blastTick`, `impactTick` and `untilTick` are written in ms from the beat; the stage
  turns them into its own ticks in the batch (a test checks the charge's blast tick is 40 ticks after it stuck, and the
  blast comes on it). Extra training dummies now take the row their spawn beat gives (no earlier beat passes one).
- **Reduce motion:** the pose and the chip only: the stuck charge and the dud, the clump under the shadow and the
  strike where they stand, the wall off and on, the healer's one pulse, the glint on and off. No runs, swings or shots.
- **Lengths:** 3.6-7.7 s (the Fuse longest: it keeps the real 2 s fuse twice, since the caption teaches it). The wall's
  3 s off shows as 1.8 s, like the stage's compressed ranges.
- **The caption** names the variant (`kw.heal.repair.name`) with its glyph; the hardlight wall's caption stays Cover's.
- **Tests:** `src/render/showcase/test/signature3.test.ts` (14) on `drop3Show.ts` (the UI fixture plus the fields of
  A18.17.18 the beats read): each beat's events and timing, Reduce motion, the window and framing, the parts equal to the
  UI's on every card, the stage playing each beat to its end (and in Reduce motion) leaving no extra actor, the due
  ticks, and no live, drop-1 or drop-2 card getting a drop-3 beat, event or variant part.
- **What is not visible yet:** the charge, its fuse and blast, the shadow and the dive pose, the wall's flicker, the
  glint: VIEW-3's mapper cases and effects. Until they land the beats show the actors, the moves, the hit flashes, the
  stun and the EMP ring, and the caption.

## Phase 4: screenshots, the real sim, the inertness proof

**Screenshots** on a local, uncommitted tree: `d3-ui` with `d3-content` (C3a), `d3-sim-a` (K3a) and `d3-sim-b` (K3b)
merged, and the dev screens page patched to compile `contentFor({ signatures: 3 })` with `?sig=3` (that page plays live
content otherwise). In `docs/signatures/reports/d3-ui/`:
- `fuse-844.png` (six moments: the tank in, the stick, the blast, the second stick, the stun, the dummy back),
  `fuse-1280.png`;
- `dive-844.png` (the clump forms, the plane flies to it, the bomb hits all three, the clump breaks), `dive-1280.png`,
  `dive-reduce-844.png` (Reduce motion);
- `chips-filter.png` (the album's keyword filter with Fuse and Dive at 2x); `sky-fortress-844.png` (Flying chip, no
  beat).

What I changed after looking: the tank first stood on the bomber (placed by its collision size; its hull is drawn much
longer), so it now stands by its drawn length, a row back, with the stage framing its whole hull; the clump's three
dummies read as one blob at 14 lu, so they stand 24 lu apart on two rows. Lite was not shot separately: no beat branches
on it. The Future's beats (the hardlight wall, the Heal variants, the bait) were checked only in tests: their cards
have no drop-3 data until C3b.

**Modern on the real sim** (same local tree, C3a data): in a 60-troop Modern battle the sim emitted 22 charges stuck,
11 blasts, 11 duds, 6 dives (telegraph and strike) and 6 glints, and `SignatureCaptions` showed the Dive caption at
tick 80 and the Fuse caption at tick 180, each once. C3a's numbers (the 2 s fuse, the 2 s telegraph) match the caption
text, and the number test that waited for drop 3 passes there. The showcase's parts equal the UI's on every Modern card,
and the Sticky Bomber and the Dive Bomber play their beats on the real rows. All my test files pass on that tree (336
tests, none skipped).

**Inertness:** `src/tutorial/test/ui3Inert.test.ts` plays a live, a drop-1 and a drop-2 match (seed 7, balanced
against rush, each to its end in the last age) and pins their final hashes, recorded on `main-ipy06f` 9f9bc0c; `d3-ui`
gives the same three. UI-3 touches no file under `sim`, `ai`, `meta` or `content`; SIM_VERSION is unchanged.

## Decisions (phase 1)

- **A variant chip has its own glyph**, not the family's: the chip exists to tell two cards of one age apart, and two
  identical hearts side by side would not.
- **`variant` absent, not null,** on plain chips: the chips of every drop-1 and drop-2 card stay the same object.
- **The filter key is a string** (`heal.repair`), not a pair, so the album's state, test ids (`dex-kw-heal.repair`) and
  sort stay as simple as before.

## Decisions (phase 3)

- One scripted stream per kind, with the age's own cards where the content has them (its tank, its EMP troop, its tagged
  allies) and the training dummy otherwise.
- A primed diver glints inside its dive beat and goes dark at the lock; the separate bait scene is for primed cards
  whose family has no beat of its own.
- The UI's `signatureParts` applies the same three rules as render (a family with a beat, a Heal variant, a primed card
  with a cycle), and a test checks both agree on every card of every content.

## Requests

- `docs/requests/d3-ui-bubble-avoid.md` to the orchestrator: the bubble keeps clear of a drop-3 warning's subject
  (`src/app`, plus two read-only getters in VIEW's `battleView.ts`).
- `docs/requests/d3-ui-caption-moment.md` to the orchestrator: a HUD moment banner holds a new caption back, and
  cuts one on screen (fix round 2).
- Both diffs were regenerated in fix round 2 (the bubble's safe-area insets; the moment's comments) and apply on
  `d3-ui` after the merge of `main-ipy06f` 63e2e18e, alone or together in either order.
- Both are applied on `main-ipy06f` (fix round 3's PASS note).
- `docs/requests/d3-ui-warpath-dive-node.md` to the lead, for the switch-on commit: the Dive teaching node on
  `wp.modern.l02` (a diff for `warPath.ts` and `warpath.en.json`), and the finding that Boomsworth never fields the plane.
- `docs/requests/sig3-ui-variant-keys.md` to CONTENT-3: `signatureStringKeys` should list the variant keys (a proposed
  diff for `keys.ts` and `drops.ts`), and the `kw.fuse`, `kw.dive` and four variant strings are CONTENT-3's.

## Waiting on others

- **The Future** and **the variant strings**: done with C3b and CONTENT-3 (see "After C3b").
- **The effects** (the charge, the shadow, the strip, the wall's flicker, the glint): VIEW-3.
- **The War Path teaching nodes:** the Dive node is in drop 3 and merges after AI-3 (Boomsworth's Dive Bomber on
  `d3-ai`). The Future's EMP node waits for item 15's region rework.

## Questions for the lead

1. Answered in PLAN-3 14.1 (CONTENT-3 point 3): the key goes, and the choice moves into `kwChipKeys`. See above.
2. Answered: keep the Fuse beat on the Tankette.
3. Answered: Boomsworth fields the Dive Bomber on `wp.modern.l02` (AI-3); the node is in drop 3 and merges after AI-3.
4. Answered: reworded in drop 1's own strings (the two Weak lines; see "After C3b", item 1).
5. New: drop 1's and drop 2's teaching nodes are lost on merged builds (`applyMerge15`; see "After C3b"). Fix it there,
   or leave it for item 15's switch-on?

## Commits

- `9ea0c33` phase 1: variant chips, the Fuse and Dive glyphs, the Collection filter.
- `7d69330` phase 2: the first-seen captions.
- `20d5aa6` phase 3: the Info preview's drop-3 beats.
- `d5104e1` merge of `main-ipy06f` 9f9bc0c.
- `376c3af` phase 4: framing fixes after the screenshots, the inertness proof, this report and the screenshots.
- `0cacd474` the FIX round: the redrawn Dive, Repair, Mend, Decoys and Brood glyphs, the thicker Fuse line, the chip
  test.
- `eddf512b` merge of `main-ipy06f` ab0539ad (the lead's rulings round 1), and the rulings commit after it (the
  `kwChipKeys` note in `keyword.ts`, this report).

- `1bc9237e` FIX round 2: the Repair glyph; the captions' subject, two-line copy, drop-3 lines, glint wait and strafe
  count; the line-fit test.
- the requests commit (`d3-ui-bubble-avoid.md`, `d3-ui-caption-moment.md`, four screenshots) and the merge of
  `main-ipy06f` b4be0cc0.
- the merge of `main-ipy06f` f2ba3e4e (C3a) and the phases 3-4 nits: the Reduce Fuse still keeps the tank, "Card by
  card" hides an empty column, `chipVariant` calls `kwChipKeys`.
- the merge of `main-ipy06f` b02b03f6 (clean; both requests still apply).
- the merge of `main-ipy06f` 63e2e18e (clean) and fix round 2: a moment cuts a caption on screen, the safe-area
  insets in the bubble request, the "ability" and shell lines, the Fuse class note.
- `c591d9b3` fix round 3's N1: the safe-area insets read in a layout effect; then this report, the Dive node request
  and three screenshots.

- `44b9b427` drop 1's Stagger Weak lines (on its own, pushed first).
- the next commit: the Future on its real cards (the fixtures now the real overlay, the tight hardlight wall), the dev
  page's `sig` switch and any-card pages, the Dive node behind drop 3 (merges after AI-3), this report and its screenshots.

Note for the orchestrator's 18:56 check-in: every item it lists is on `d3-ui` (the Repair glyph and the captions in
`1bc9237e`, both requests in `0e0fa34b`); the review it quotes was made on 1b699f3, before those were pushed.

One edit beside my own files: `src/tutorial/test/sigCaptions.test.ts` (drop 1's caption template test, next to
`hints.ts`) learned the four drop-3 chip words and skips the glint, which has no chip word; round 2 added the strafe's word.

## Summary

Phases 1-4 are done and pushed, and both FIX sections of round 2 are answered: Repair is an open spanner with the nut
beside it; every drop-3 caption names its subject, fits two lines on a phone (measured with the real font), and the
drop-3 cards that fire a drop-1 or drop-2 caption get a true line of their own. The two `src/app` changes (the bubble
keeps clear of the subject; a HUD moment holds a caption back) are requests with exact diffs and tests for the
orchestrator. Live play, drop 1, drop 2 and every golden are unchanged (hash-proven), and the save is untouched.
The phases 3-4 nits are done too (the Reduce Fuse still keeps its tank; no empty "Strong vs"), and the chips now take
their variant from `kwChipKeys`. Fix round 2 is answered: a banner that comes up over a caption cuts it (checked in a
running battle), the bubble's edge slots keep clear of a notch (checked with a 47 px safe area), and the three nits are
done. Fix round 3 passed, and both requests are on `main-ipy06f`. This push takes N1 (the inset probe moved into a
layout effect, checked in the browser) and writes the Dive teaching node as a dev patch, but the node is blocked: in 16
headless matches Boomsworth never fields the Dive Bomber, so the lead must choose between an AI change and the cut.
After C3b: drop 1's Weak lines no longer claim heavies shrug off a stagger (its own commit); the Future plays on its real
cards, checked at three sizes, with the Barrier Trooper's wall and Shield Wall tightened to fit the beat window; the dev
page follows `?sig=` and opens any card; the Dive node is in drop 3's Modern half and merges after AI-3. Remaining: the
review of this push; the Future's EMP node after item 15's region rework; the lead's view on the lost drop-1 and drop-2
teaching nodes on merged builds.

Round 5's text push: the Dive tip and captions name Back and say only what the sim does (fighting troops stay), the Clock
Titan's line says dazed, the Hook Halberdier's drags, and the Sky Hermit's says the mortars and cannon behind him gain.

READY FOR REVIEW 26c039d4
