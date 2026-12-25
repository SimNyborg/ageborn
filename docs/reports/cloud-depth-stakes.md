# Cloud builder DEPTH-STAKES: report

Queue item 58, phase A, change 2 "Show the stakes" (`docs/design-history/item58-strategic-depth.md` 3.3 change 2).
Branch `depth-stakes`, from `main-ipy06f`. Presentation only: no sim, contract, content, save, golden or
`SIM_VERSION` change.

## The switch

Everything is behind one switch, off by default: `STAKES_RELEASED` in `src/app/stakesSwitch.ts`. To try it, add
`?dev=1&stakes=1` to the game's URL (for example `http://localhost:5173/?dev=1&stakes=1`); `?dev=1&stakes=0` turns it
off again. The flag works in a dev build and in the Pages build alike, like `?dev=1&autopilot=1`, so the owner can try
it on a phone once it is merged. The battle sandbox (`?dev=1&stakes=1#sandbox/battle`) honours it too.

With the switch off, the battle view never creates the stakes overlay, the HUD's stakes layer renders nothing (its
bridge method returns null), and the Overdrive banner keeps today's line.

## Summary for the owner (Danish)

Alle tre faser er færdige. Når du slår funktionen til, viser kampen de regler, der afgør den. Fjendens Last Stand vises som et
skraveret felt foran deres port med en pæl og et horn ved kanten, der viser, hvor langt sprængningen når. Feltet står
også på minikortet, så du kan se det, selv når kameraet er et andet sted. Når fjendens base nærmer sig grænsen, er
feltet stiplet, og når Last Stand er klar, er det fyldt. Fra Overdrive viser revner foran hver port, hvor tabte tropper
skader basen. 30 sekunder før Siege kommer et banner, og en lille mærkat viser, hvem rebet ville tage lige nu. De sidste
10 sekunder revner kanten af din livsbjælke, hvis det er dig. Når en Last Stand springer, står der "Last Stand" over
sprængningen. Efter et nederlag skriver resultatskærmen den egentlige årsag, når det var Siege-rebet ("Siege began with
the fight in your half") eller fjendens Last Stand ("Their Last Stand broke your army at 3:17"). Reglen for rebet rammer
kun omkring halvdelen af de nederlag, hvor rebet gav det sidste slag; det har jeg beskrevet som et spørgsmål til
reviewer. Første gang en spiller ser fjendens Last Stand klar, eller ser Siege nærme sig, forklarer en kort tekst det
én gang, uden at dække det, den forklarer. Du skal ikke gøre noget nu. Vil du prøve det, så åbn spillet med
`?dev=1&stakes=1` efter adressen.

## What was built, per phase

### Phase 1: the lane bands and the Siege warning

Rules (`src/render/stakes.ts`, pure, over the sim's public state and the content numbers):

- **Last Stand's reach** (`economy.lastStand.radius`, 450 lu, in front of a gate). From 10 points above the arming
  threshold (35% base HP with today's 25%) the band is a warning: dashed edge, light hatch. Armed it is solid, with
  stakes, a marker post with a pennant in that side's colour and the horn on top; charging, a stripe sweeps outward.
  Both sides' bands show, each in its own team colour.
- **The falling gate** (`economy.gateFall.lu`, 300 lu): from Overdrive, cracks grow out of each gate over a shadowed
  wash. A side shows one band at a time; its Last Stand band wins.
- **The Siege call**: 30 s before a timed war's Siege rope (the format's first Crumble step), a rope pegged across
  mid-lane with the dead band as a light strip, and each side's rope front as a chevron in its colour. Who the rope
  would take now is the sim's own rule (`sim/escalation.ts ropeTargets`), compared in the sim's integer units. A test
  checks it against the sim's `observe().escalation.crumbling` on every tick of the rope in two real Short Wars.

Lane decals (`src/visuals/effects/stakesRecipes.ts`): four new art-provider effects, `fx.band_last_stand`,
`fx.band_gate_fall`, `fx.siege_line` and `fx.siege_front`. They are drawn with Pixi graphics in the A11 look (ink
under a lighter stroke, hatch and cracks, no glow), enter the visual manifest through `FX_RECIPES`, and follow
Reduce motion and the lite preset (drawn finished, no sweep; lite also draws fewer strokes). Team hue appears only on a side's own
band and front; everything else is bone and ink.

Placement (`src/render/stakesView.ts`, `StakesOverlay`): keeps one decal per band, under the troops' shadows; a
stage change cross-fades (in 220 ms, out 320 ms); fronts ease after their troops; the rope and fronts dim to 55% once
Siege has run 10 s. A team-colour preset change redraws the decals. It also keeps the snapshot the HUD reads.

HUD (`src/ui/hud/Stakes.tsx`, `stakes.ts`, `stakes.css`, mounted with one line in `Hud.tsx`):

- The Siege call banner in the moment slot ("Siege in 30 s / The side in its own half crumbles"), once per
  match, waiting while another moment banner is up; the far-off Siege bell at -12 dB as its sting; the clock's Siege
  mark pulses three times.
- The rope's verdict chip under the top bar until Siege starts ("Your half: you'd crumble", "Their half: they'd
  crumble", "Too close: both crumble"), with a rope icon whose knot leans to the side that holds. Words and shape, never colour
  alone. It steps aside while any moment banner is up.
- The crack on your HP bar's edge in the last 10 s, when the rope would take only you.
- "Last Stand" with a horn over a blast for 1.5 s.
- Their Last Stand's reach on the minimap: a hatched strip from their gate to the band's edge (dashed while only a
  warning), so the band reads when troops hide it or the camera is elsewhere.
- With the switch on, the Overdrive banner's line names the falling gate: "Gold ×2 · Troops lost at your gate hurt
  your base" (the design asks for the gate to be named where Overdrive starts).

Strings: `src/i18n/stakes.en.json` (final wording in phase 3).

Tests: `src/render/test/stakes.test.ts` (rules, sim parity over two real matches, the overlay's decals, fades,
blast detection and clean-up), `src/ui/hud/test/stakes.test.ts`, `src/app/test/stakesSwitch.test.ts`.

Screenshots (phone 844x390 unless named):

- `docs/reports/img/depth-stakes/p1-armed-1280.png`: their Last Stand armed in a push at 1280x720, with the minimap
  strip.
- `docs/reports/img/depth-stakes/p1-siege-verdict-844.png`: the verdict chip, the rope at mid-lane and the fronts.
- `docs/reports/img/depth-stakes/p1-blast-844.png`: the "Last Stand" caption over a blast.

Checked as well and not committed: the warning band, the falling gate, your own band, the crack, and the blue/yellow
colour-vision preset (the bands read by shape: hatch, post, dashes).

### Phase 2: the defeat's real cause on the Result

The classifier (`src/app/defeatCause.ts`, pure, for change 6 to reuse): `DefeatCauseTracker` collects one side's
facts from the sim's events during the match (base damage taken, the rope's part of it, troops killed by the enemy's
Last Stand and the time of its first kill), and `defeatCause(facts)` names the cause, first rule wins:

1. The rope dealt at least 40% of the loser's base damage: "Siege began with the fight in your half."
2. Their Last Stand killed 8 or more of the loser's troops: "Their Last Stand broke your army at 3:17." (match time
   of its first kill, the same clock as the Result's headline).

Base damage is counted as a share of the base's maximum at the time of each hit (what the HP bar showed), in parts
per million so thousands of small hits keep their rounding. Raw HP would overweight late hits, because evolving
raises the maximum (and heals 5%).

The battle handle tracks the facts in every match (`BattleHandle.cause`, a few additions per tick); only the Result
reads the switch. With the stakes on, `lossTip` takes the design's order: the cause, then the wave tip, then the
Anti-heavy tip. Off, nothing changes. Both Result screens show a cause in its own row (`StakesCause.tsx`): the rule's
sign (rope or horn) in an ink coin, ember tones of the defeat screen, no button and no "Tip:", because it is a fact.

Tests (`src/app/test/defeatCause.test.ts`): the rules on made-up events (overkill counted once, the other side
ignored, thresholds, first rule wins), the tip order with the stakes on and off (the play log's match 6, a Siege loss
that got the wave tip, now gets the Siege reason), and eight real AI matches where the tracker's numbers are checked
against the sim's (every destroyed base lost at least 100%, the rope's and the Last Stand's counts match the events).

Screenshot: `docs/reports/img/depth-stakes/p2-result-rope-844.png`.

**Measured, and a finding for the reviewer.** Over 120 AI matches (60 Short, 60 Standard, tiers 1-9, 112 losses), the
rope dealt the last blow in 58 losses, but the 40% rule names the rope in only 26 of them (45%); in the other 32 the
loser had taken most of its damage before Siege, so the Result falls back to today's tips. It named the rope in 6
losses where something else dealt the last blow (the rope had still taken at least 40%). Their Last Stand reached 8
kills in 2 losses. SK14 asks for the rope in at least 90% of rope losses, so as written the rule will likely miss SK14,
depending on how the "measured cause" is defined (the design does not define it). An alternative I measured: the rope
took at least 40% of the HP the loser had left when the rope started. It names 39 of the 58 (67%), with 12 outside
them. I built the design's rule, with both thresholds as named constants, and recommend settling the SK14 oracle
before tuning (see questions).

### Phase 3: copy, first-time captions and the visual pass

**Copy** (`src/i18n/stakes.en.json`, checked against `docs/copy-guide.md`; the copy lint test passes):

| Where | Text |
|---|---|
| Overdrive banner, second line | Gold ×2 · Troops lost at your gate hurt your base |
| Siege call | Siege in {s} s (the seconds left) / The side in its own half crumbles |
| Verdict chip | Your half: you'd crumble · Their half: they'd crumble · Too close: both crumble |
| Chip, screen reader | If Siege began now: {state} |
| Caption, their Last Stand armed | Their Last Stand is armed. Troops inside the band will be blasted. |
| Caption, the Siege window | When Siege starts, the side in its own half loses base health every second. |
| Result, rope | Siege began with the fight in your half. |
| Result, Last Stand | Their Last Stand broke your army at {time}. |

Changes from the design's draft wording, with reasons: "walls" became "base" in both places, because "wall" is a fort
in the glossary and the falling gate and the rope take base HP, not forts. The Siege call's second line now matches
the existing Siege banner word for word ("The side in its own half crumbles"), so the warning and the event say the
same thing. The chip's first draft ("You're in your half") stated a position but not what it means; it now says the
consequence. The Siege caption no longer repeats "Siege in 30 s", because the banner just said it; it explains
"crumbles" in plain words instead, which is what the banner cannot fit. The Overdrive line says "at your gate" rather
than "near": the rule is a fixed 300 lu, which the cracked band shows.

**First-time captions** (`src/ui/hud/Stakes.tsx`, rules in `stakes.ts`, tests in `src/ui/hud/test/stakes.test.ts`):
each shows once per player for 5 s, a tap closes it. Placement keeps them off what they describe: the Last Stand
caption stands above the troops beside the band's marker post, on the lane side, with its arrow at the post's top, and
follows the post as the camera moves; it shows only while the post is on screen and goes at once if the horn fires or
the base heals out of range. The Siege caption hangs under the verdict chip with its arrow pointing up at it, and waits
for the Siege call banner to finish. Neither starts while a moment banner, a tutorial bubble or the power hint is on
screen (the A8 rule of one teaching text at a time). The counts live in `localStorage` under
`ageborn.stakes.captions`, like the power hint's flag, so there is no save change; blocked storage means a caption may
show again next match. They use the tutorial bubble's parchment-and-ink look at caption size, pop in with the back
ease, and do not bob, so they do not compete with the lane; Reduce motion shows them without the pop.

**Visual pass.** The verdict chip's "they crumble" tone was green against the "you crumble" red, a pair that
red-green colour blindness merges. It is now blue-teal, distinct from the red under the default, blue/yellow and
high-contrast presets, and the words and the knot's place carry the meaning too. The lite preset now also draws the
decals still, as the design asks ("Lite keeps the decals without animation"). Checked at both sizes: the two captions,
the Overdrive banner's new line at its full length, the falling gate, both colour-vision presets with an armed band,
and the chip beside moment banners.

Screenshots:

- `docs/reports/img/depth-stakes/p3-caption-laststand-844.png`: the Last Stand caption beside the post, the band
  uncovered.
- `docs/reports/img/depth-stakes/p3-caption-siege-1280.png`: the Siege caption under the chip, with the rope and the
  fronts.
- `docs/reports/img/depth-stakes/p3-overdrive-844.png`: the Overdrive banner with the falling gate's line.

### Review round 1 (REVIEW-3 FIX)

1. **The Siege caption no longer meets the Siege call banner.** It now waits until the call has shown and ended,
   plus 400 ms for the verdict chip's entry, and needs the chip on screen. A component test
   (`src/ui/hud/test/stakesCaptions.test.tsx`) renders the layer through the whole call and checks on every 100 ms
   step that the banner and the caption are never in the DOM together. In the browser, the caption came after the
   chip was back.
2. **The Last Stand caption keeps clear of the edge badges** (`CAPTION_EDGE_CLEAR`, 78 px from each side, past the
   44 px badges at 20 px and their ring). It needs its post outside those columns to start. It hides while the post
   is out of view instead of sliding off, its 5 s run only while it is on screen, and it counts as seen after 2 s on
   screen or a tap. One that leaves sooner (the horn fires, or the base heals) shows again later. The Siege caption
   counts the same way. Tests cover the edge, the hiding, the paused time and the late count.
3. **The rope fronts stand on the troops' ground line**, slightly behind it and 30 lu ahead of the front troop. Measured
   at 844x390, the feet stand at y 284 and the tray starts at 296, so the old place by the lane's near edge sat under
   the tray. The chevron now sits around y 278, above the tray, at both sizes.

Screenshots: `docs/reports/img/depth-stakes/r1-fronts-844.png` (the fronts above the tray) and
`docs/reports/img/depth-stakes/r1-caption-laststand-844.png` (the caption clear of the left edge column).

The open SK14 question stays with the lead, as the review says.

### Review round 2 (REVIEW-3 FIX, one item, two nits)

1. **The Last Stand caption keeps clear of the edge badges on a notched phone.** The stakes layer now holds two
   invisible probes with the badges' own CSS (`max(20px, calc(env(safe-area-inset-left) + 12px))`, 44 px wide), and the
   caption's free band starts 14 px past the probe's real box (`captionEdges` in `Stakes.tsx`; the fixed 78 px stays as
   the floor). Tests: the band with no inset and with a 47 px inset, the component with the probes at a 47 px inset
   (the post inside the notched badge's column gets no caption; once clear, the caption starts at 117 px), and a check
   that the probes' CSS stays the same as the badges' rules in `hud.css`. In the browser, with the badges moved to
   59 px as a 47 px inset puts them, the caption starts at 117 px.
2. **N1: the fronts are drawn over the troops** (the health-bar layer), their point at the leading troop's front foot,
   so the leading troop no longer hides its own chevron. At contact the two chevrons meet as a small diamond over the
   feet. Still above the tray on the phone.
3. **N2: the Siege call shows the live count**: "Siege in {s} s" with the seconds left, so a call that waited for
   another banner says 25 s rather than 30 s (`callSeconds` in `stakes.ts`, tested).

Screenshots: `docs/reports/img/depth-stakes/r2-caption-notch-844.png` (badges at a 47 px inset, the caption clear of
them) and `docs/reports/img/depth-stakes/r2-fronts-844.png` (the fronts over the troops at contact).

### Review round 3 (REVIEW-3 FIX, one item)

1. **A hidden Last Stand caption no longer holds the caption slot.** Once it has been hidden for 2.5 s in a row (its
   post out of view: `STAKES_CAPTION_HIDDEN_MS`), it gives the slot up. If it was never counted as seen, it comes back
   the next time the post is in view and the slot is free. The HUD also tries the captions in order and takes the
   first whose place is ready (`captionsWanted`), so an armed horn out of view no longer blocks the Siege caption at
   all. A component test runs the case: their horn armed through the Siege window, the Last Stand caption shown,
   then hidden by the camera. The Siege caption takes the slot, the Last Stand one stays unseen, and it shows again
   once the post is back in view. In the browser, with their horn armed at 22% and the camera away, the Siege caption
   showed under the chip.

Screenshot: `docs/reports/img/depth-stakes/r3-siege-while-armed-844.png`.

## Decisions where the design left a choice

- **The Siege call lasts 2.6 s, not 1.2 s.** Nine words cannot be read in 1.2 s; 2.6 s is the phase banner's length.
- **Its sting is the Siege bell at -12 dB.** Sounds are pre-rendered sheets; a sting of its own is an audio request.
- **The rope line and fronts stay through Siege**, dimmed after 10 s: the rope decides the end, so it stays visible.
- **The warning threshold is `thresholdBp + 1000`** (35% today), so it follows any change to the arming threshold.
- **A minimap strip for their Last Stand** (not in the design): troops standing in the band hide most of it, and on a
  phone the enemy gate is often off screen. It adds no control and nothing outside the band's own window.
- **A marker post at the armed band's edge** (not in the design's words): the ground band alone disappeared under a
  push in the screenshots.
- **"Get past the middle" and the Charge glow are not built**: the design gates them on the `siege_aware` board row,
  which is not part of this change.
- **`fx.siege_front`** is a fourth effect id beside the three the design names, so the fronts are art too.
- **Base damage as a share of the HP bar**, not raw HP, for the rope's 40% (see phase 2).
- **The Last Stand time is match time** (counting up), like the Result's headline ("toppled your base in 6:34"),
  not the HUD clock (which counts down).
- **The design's order applies only with the switch on**: the wave tip then comes before the Anti-heavy tip, as the
  design lists them ("only then the trickle tip ... otherwise today's tips").
- **First-time captions are stored in `localStorage`, not the save**, to keep the save unchanged as the brief asks.
  If the owner wants them to follow a player across devices, they can move to `SaveDoc.tutorial.hintsShown` later.
- **The flag works in production builds** with `?dev=1`, like the autopilot flag, so the owner can test on a phone.

## Shared files touched

One mount or call line each where possible. Phase 2 adds: `src/app/battle.ts` (the tracker), `src/app/trickle.ts`
(`lossTip`'s optional `cause`), `src/app/metaUi.ts` and `src/app/ui/ResultScreen.tsx` (the cause when the switch is
on, the time in the line), `src/ui/router.ts` (`tipAtMs`) and `src/ui/screens/result/ResultScreen.tsx` (the cause row
in place of the tip). Phase 1: `src/render/battleView.ts` (an option, the overlay's field, its creation,
update, destroy and the `stakes()` accessor), `src/render/index.ts` (exports), `src/visuals/effects/recipes.ts` (one
spread), `src/ui/hud/bridge.ts` (an optional `stakes?()`), `src/ui/hud/Hud.tsx` (the mount and the banner line),
`src/app/main.tsx` and `src/dev/sandbox/viewBattle.tsx` (the switch). Phase 3 touches no further shared file: the
captions live in the stakes layer's own component.

## Not done yet

- Danish strings (v1.1, like the rest of the game).
- "Get past the middle before Siege" and the Charge glow: gated by the design on the `siege_aware` board row.
- A Siege call sting of its own (an audio request); it reuses the Siege bell at -12 dB.
- The SK3 and SK14 measurements on the board (the proxies are change 3's and the board's work).

## Questions for the owner or reviewer

- **The rope reason's rule and SK14's oracle (reviewer).** What counts as "the rope was the measured cause" for SK14?
  If it is "the rope dealt the last blow", the design's 40%-of-all-damage rule names 45% of those losses. The
  alternative "40% of the HP left when the rope started" names 67%. A cleaner oracle would be "the loser would still
  stand at the Bell without the rope", which needs a sim counterfactual. The thresholds are constants in
  `src/app/defeatCause.ts`.
