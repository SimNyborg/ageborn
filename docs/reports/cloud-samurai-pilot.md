# Cloud report: SAMURAI-PILOT (the Samurai Age art pilot gate)

Branch `samurai-pilot` (from `main-ipy06f`). Scope: docs/design-history/item15-samurai-age.md 6.11, the art pilot
gate. Nothing else is modelled until the owner's look check passes. No content rows, no sim or gameplay change, no
manifest entry: the pilot units are rendered only by `art/blender/tools/samurai_pilot_sheet.py`.

**Read round 4 first** (the last section: the helmet's crown ring, board `docs/reports/samurai-pilot/r4/tehen.webp`),
then round 3 (its boards in `docs/reports/samurai-pilot/r3/`, regenerated in round 4). The round 1 sections
below ("What to look at" through "Decisions and open points", and "Summary (round 1)" with its "Til ejeren") describe
the first pass and are superseded: the horned helmet, the war curtain and the round 1 PNG sheets are gone. Round 2 is
kept as the history of the answers to review round 1.

## What to look at (round 1, superseded)

All sheets are in `docs/reports/samurai-pilot/`:

| Sheet | What it shows |
|---|---|
| `contact_62px.png` | The three troops at phone scale (Footman = 62 px): the player (blue, ring) facing the enemy (orange, diamond) on a lane, idle, the attack's held extreme, the impact and one more key pose each. Below it the same pixels enlarged 3x, so you can see what the 62 px hold. |
| `silhouettes.png` | Black silhouettes at game scale: Foot Samurai, Whistle Archer and Stirrup Spear (red labels) beside the Footman, Longbowman, Destrier Knight, Corsair, Fusilier and Cuirassier. |
| `strip_foot_samurai.png` | Every unique frame of every clip (idle, walk, attack, First Cut, sheathe, spent idle, hit, death), with each frame's ms and the impact frame marked. |
| `strip_whistle_archer.png` | The same for the archer (idle, walk, attack, hit, death). |
| `strip_stirrup_spear.png` | The same for the mounted spear. |
| `tenshu_62px.png` | The Tenshu blockout beside the Medieval Keep at game scale, a Foot Samurai and a Footman at the gates for scale, then 2x. |

## What was built (round 1, superseded)

- **Body kit** `art/blender/ageborn_art/kit_samurai.py`: the palette (lacquer, cedar, hemp, plaster, iron, indigo,
  muted reds, old gold), the shogun face row in the shared heads kit (bare faces, round eyes, the normal tone range,
  mixed hair), the side crests (an empty plaster ring for the player, a diamond outline for the enemy, never a filled
  disc, sun or rays), the back banner, the laced and the plain cuirass, the laced skirt, the small squared shoulder
  boards, the helmet with its neck guard and crests of our own shapes (flat horns, a half-open fan), the war hat, the
  sword and scabbard, iron shin guards, the native horse's legs and frame, and posing helpers.
- **Foot Samurai** `units/foot_samurai.py`: laced armour, horned helmet, banner, sword drawn in two hands. Clips:
  idle, walk, attack (a diagonal overhead cut with anticipation, a held raise, the cut and a follow-through),
  First Cut (the draw-cut from the scabbard), sheathe, the spent idle, hit and death (the banner snaps and slides off).
- **Whistle Archer** `units/whistle_archer.py`: a foot soldier in the plain black cuirass with a team tasuki cord,
  the war hat, the tall asymmetric bow gripped well below its centre and whistling arrows (a bulb with holes behind a
  forked head) in a back quiver. The attack is the Japanese draw: nock low, raise bow and arrow over the head, lower
  while drawing, the long held full draw, the loose with a twang ring, the bow turning in the hand so the string
  swings to its front, a held follow-through, the next arrow.
- **Stirrup Spear** `units/stirrup_spear.py`: a laced rider with a fan crest and banner on the stocky native horse
  (short legs, round barrel, thick neck, big head, heavy mane and forelock, a dun with dark points; the Destrier's
  head pieces moved onto a lower, rounder frame), no caparison, team tassels and crupper. Clips: idle (mane shake and
  stamp), trot, attack (the rider rises in the stirrups and cocks the spear, then drives it down as the horse lunges),
  hit and the D5 unhorsed death.
- **Tenshu blockout** `world/base_shogun.py`: three tiers (black boards below white plaster, grey tile roofs with
  flared eaves and front gables, two small pale-gold roof fish), a curved plinth of rough natural stone, a team war
  curtain with the side's mark and four team banners along the parapet, a corner turret, and the four mounts as real
  platforms at `BASE_MOUNTS`. No crumble stages, waving flags or treasury yet.
- **Review tool** `tools/samurai_pilot_sheet.py`: renders the pilot units (and neighbours) straight from their
  modules, as preview.py does, and composes the sheets above plus per-frame checks.

## Checks (round 1, superseded)

Every unique frame of the three troops was rendered and measured (render scale 2, v3 outline):

| unit | clip | frames | ms | team share min (frame) | colour rule max | clipped |
|---|---|---|---|---|---|---|
| foot_samurai | idle | 6 | 920 | 27.2% (1) | 0.8% | none |
| foot_samurai | walk | 8 | 616 | 26.9% (5) | 0.7% | none |
| foot_samurai | attack | 11 | 680 | 25.1% (3) | 0.9% | none |
| foot_samurai | hit | 5 | 310 | 27.3% (2) | 0.8% | none |
| foot_samurai | die | 9 | 695 | 23.3% (4) | 0.8% | none |
| foot_samurai | first_cut | 7 | 310 | 26.5% (1) | 1.2% | none |
| foot_samurai | sheathe | 5 | 400 | 26.6% (0) | 0.8% | none |
| foot_samurai | idle_spent | 6 | 920 | 25.9% (1) | 0.7% | none |
| whistle_archer | idle | 6 | 920 | 19.5% (4) | 0.0% | none |
| whistle_archer | walk | 8 | 616 | 19.1% (3) | 0.0% | none |
| whistle_archer | attack | 9 | 799 | 18.6% (3) | 0.3% | none |
| whistle_archer | hit | 5 | 310 | 18.9% (1) | 0.1% | none |
| whistle_archer | die | 8 | 695 | 18.6% (6) | 0.2% | none |
| stirrup_spear | idle | 6 | 900 | 20.4% (5) | 0.6% | none |
| stirrup_spear | walk | 8 | 740 | 19.3% (7) | 0.6% | none |
| stirrup_spear | attack | 10 | 1230 | 18.9% (5) | 0.8% | none |
| stirrup_spear | hit | 5 | 310 | 20.4% (1) | 0.6% | none |
| stirrup_spear | die | 8 | 990 | 18.2% (5) | 0.7% | none |

- Team share is at or above 18% on every frame; the colour rule stays far under its 10% limit; no frame touches the
  canvas edge. The Tenshu blockout's body is at 8.3% team (the Medieval Keep's body is 9.9%, its flags come on top).
- Timing contracts (`moves.check_contract`) pass for all three: the Foot Samurai on the small melee contract (680 ms,
  impactAt 0.4265), the archer on the Longbowman's shipped attack (799 ms, the loose at 0.5419; the sim attack is
  1.6 s, so the clip fits), the Stirrup Spear on the heavy contract (1230 ms, impactAt 0.4634). The sim is untouched.
- AI tells pass (ai-tells.md Part 8): the shapes have reasons in this age (the review's guards), the crests are our
  own fixed shapes, no generic "samurai" props (no sun discs, no crescent crests, no hand shields, no cone hats), and
  every piece was checked at game scale next to its neighbours.

## Decisions and open points for the owner (round 1, superseded)

1. **Crest per team needs a runtime overlay.** Unit sheets are shared by both teams and tinted at runtime, so a
   per-side mark (ring for the player, diamond for the enemy) cannot live in one sheet. The pilot renders each side
   with its own crest (`AGEBORN_CREST=ring|diamond` or `rig.crest`). Shipping needs a small runtime overlay spot on
   the banner (like the level marks): a recommendation, not built here.
2. **First Cut timing.** The pilot clip is 310 ms with the hit at 100 ms (the design's "draw 100 ms"), and the
   sheathe 400 ms. If the sim's First Cut window changes, only the clip's ms table changes.
3. **The evolve capture was not made.** `shogun` is not an AgeId, so a real in-game Medieval-to-Samurai evolve needs
   installed sheets in `public/art` and a dev page (modelled on `src/dev/baseup`). Installing full atlases would add
   large committed images and touch the manifest, both outside this gate's rules ("few and small images", "keep it
   unreleased"). The Tenshu sheet shows the before and after side by side instead. Recommended as the first step after
   the look check passes.
4. **Known weak spots** (worth the owner's eye): the Foot Samurai's impact smear is a little sickle-shaped; the
   overall value of the samurai is dark (lacquer and iron), lifted by lighter sleeves and hemp; the archer's bow
   reads well but the arrow's whistle bulb is only a few pixels at 62 px; the spear's held extreme carries the spear
   level over the horse's neck rather than high over the head; the Tenshu stands visibly lower than the Medieval Keep
   and its windows are dark (no glow yet).

## How to reproduce

```
cd art/blender
D=<scratch dir>
for u in footman longbowman destrier_knight corsair fusilier cuirassier; do
  <venv>/bin/python tools/samurai_pilot_sheet.py render $u $D --frames idle:0; done
for u in foot_samurai whistle_archer stirrup_spear; do <venv>/bin/python tools/samurai_pilot_sheet.py render $u $D; done
<venv>/bin/python tools/samurai_pilot_sheet.py render foot_samurai $D --crest diamond --frames idle:0,attack:3,attack:6,first_cut:3
<venv>/bin/python tools/samurai_pilot_sheet.py render whistle_archer $D --crest diamond --frames idle:0,attack:3,attack:4,attack:6
<venv>/bin/python tools/samurai_pilot_sheet.py render stirrup_spear $D --crest diamond --frames idle:0,attack:3,attack:6,walk:2
<venv>/bin/python tools/samurai_pilot_sheet.py render world.base_medieval $D --frames body:0
<venv>/bin/python tools/samurai_pilot_sheet.py render world.base_shogun $D --frames body:0
python3 tools/samurai_pilot_sheet.py compose $D <out dir>
```

## Feedback log

(Feedback is read from `docs/feedback/samurai-pilot.md` on `main-ipy06f` every 15 minutes for up to 4 hours.)

- Round 1: FIX (six S1, ten S2, five nits). Answered in round 2 below, on branch `samurai-pilot2` (from
  `samurai-pilot` d5ceaed5 with `main-ipy06f` merged in).
- Round 2 (REVIEW at bf9fd784): FIX (two S2: F1 the war hat's half-buried mark, F2 the missing evolve capture; ten
  nits). Answered in round 3.
- Round 3 (REVIEW at 31d77171): FIX (one S3: the crown ring still showed a pale disc, though round 3 said it was
  fixed; five nits). Answered in round 4 at the end of this report.

## Round 2: answers to review round 1

Branch `samurai-pilot2`. Still art only: the changes are in `art/blender` (`kit_samurai.py`, the three unit modules,
`world/base_shogun.py`, and a `--scale` option on the sheet tool for close-up checks). Nothing in the manifest, the
content, the strings or the sim.

### How it was judged

- Every frame of the three troops re-rendered from the modules (render scale 2), plus the diamond key frames, the six
  neighbours at the merged `main-ipy06f` and both bases. Every clip builds through `moves.check_contract` and
  `check_variants` (the render runs `clips()`; it stops on a contract failure). The Foot Samurai's attack keeps 680 ms
  and impactAt 0.4265, the archer 799 ms with the loose at 433 ms (0.5419), the Stirrup Spear 1230 ms and impactAt
  0.4634; the First Cut stays 310 ms and the sheathe 400 ms.
- The pilot and its six neighbours composited into REVIEW's own captures of a real empty Medieval/Gunpowder lane (the
  game's capture page, the same `sam_empty` backgrounds and the same placements as round 1's `lane_*` boards), at
  844 x 390 at game scale (Footman = 62 px) and at 1280 x 720 (DPR 2) as a close-up (that capture's camera shows
  420 lu, about 3.3 times game scale; round 3 adds true-scale desktop boards). I looked at each board and at x3
  crops, and changed what read wrong at 62 px (the crest twice, the impact trail twice, the horse four times).
- Team share at or above 18% on every frame, colour rule at most 1.3%, nothing clipped (table below).

### The six S1 items

| # | Item | What it became |
|---|---|---|
| 1 | The native horse did not read as a horse | The barrel is 54 lu (was 43), so with the chest and rump the body is about 57 lu against 46 at the withers; the legs stand straight under shoulder and hip (knee and hock offsets cut, the legs moved out to 18.5 and -19). The neck stands at about 48 degrees with a lit crest plane under one roached mane (the row of mane lumps is gone); the head is 1.15x (was 1.3x), its poll at the rider's elbow and chest, the muzzle forward and down well clear of the chest, a dark dun muzzle ending the face. The saddle flaps are cut to a third of their depth and the team tassels hang high on the strap and the crupper, so a clear belly line shows over the legs; the jaw tassel that filled the throat is gone (the team share holds through wider straps and a third crupper tassel). Native build kept: short legs, big head, thick neck, heavy mane. |
| 2 | The bow read as two sticks or a frame | A new bow: 92 lu, 1.35x the archer's 68, its top well above the hat; gripped a third of the way up (upper limb 61, lower 31). The limb is one flat dark-brown line, matte, no centre stripe, about 2 px at 62 px, curving back from the grip and flicking forward at horn-capped tips. The string is one thin light line with no outline, a hand's width behind the grip. The bow bends further as the string comes back (one shape per draw), so the full draw is a D, never an A-frame. At idle the grip sits at the chest so the lower tip clears the ground, and the bow tips a little forward, clear of the banner pole. |
| 3 | The two side horns read as cat ears | One front crest instead: a gilt bamboo culm (6.3's object from the age's kit) standing on the brow plate, leaning forward, two nodes and a flat cut top, drawn in the side plane so it reads as a single upright post at 62 px. A first try with a leaf (swept back, then forward) made a second point that read as antlers, so the leaf went. The horns option is removed from the kit. The Tenshu's two roof fish, which echoed the horns, are now squat: a heavy head on the ridge, a short body and a broad Y-shaped tail fin, ornaments rather than points. |
| 4 | The helmet peak hid the eyes; the chin cord read as a scar | The peak is a thin lit lip standing level 0.8 lu higher (it sloped down 16 degrees), its front tipped up; the neck guard now opens from the ear forward and the turned-back flaps sit high on the temple behind the cheek (they were the black patch over the near eye). The eye white and pupil show at 62 px on both samurai; the rider's helmet sits 1.2 lu higher too. The chin cord is dark plum and runs down behind the cheek and under the jaw (the archer's as well). |
| 5 | The attack smear made the white W | The crescent is on the swing frames (attack 4 and 5) only, with no dark outline and no speed lines, so it reads as motion. The impact frame keeps a thin trail hugging the blade over the last tenth of its path, ending at the blade. The impact pose meets the target at its hit centre: the crouch is shallower, the hands at shoulder height and the blade sloping down across the target's body at about 28-30 lu, then the follow-through carries it down to -46 degrees. The First Cut's impact got the same treatment. In the lane the mirrored pair's blades now meet at mid-body with two small hit sparks: no hooks, no W. |
| 6 | The Tenshu's war curtain | `_maku` is deleted. The team zone is the nobori along the parapet (now on L poles with top bars, kept under the first eave, each with the side's mark) and two tall banners standing at the plinth's left and right edges, in front of the eave corners and flying in the sky beside the upper tiers, clear of all four mounts. Body team share 9.4% (the Medieval Keep's body is 9.9%). |

### S2 items and nits folded in

- **7, value:** the lacquer is lifted a step (#23201F to #312C2A, its lit edge #4B4542 to #6A615B), iron, indigo and
  the sleeves a step lighter, the horse's points and mane a step lighter, and the ashigaru cuirass shows four lit
  riveted lames. Dark share on the idle frame (luminance under 0.2, opaque pixels, my measure; it reads about 1.5
  points above REVIEW's on the neighbours): Foot Samurai 39.0 to 30.1%, Stirrup Spear 38.0 to 32.3%, Whistle Archer
  37.2 to 34.6% (neighbours 18.0-26.7%). The archer stays darkest because the new bow is a long dark line with an
  outline on both sides; most of the remaining dark is the shared outer outline. The archer's body team cue is a wider
  hat band (and the tasuki was already full team colour).
- **8, ready crouch:** hips 6 lu down (were 2.4), torso leaning 15 degrees, the scabbard tipped so the hilt points at
  the enemy at waist height, and the hilt wrap is pale silk so it reads as a light line.
- **9, the archer's raise:** both arms straight up, the body stretched (squash and stretch), held 100 ms; the full draw
  hold shortens to 228 ms so the loose stays at 433 ms. The cartoon arm reaches the hat's brim, not clearly over it.
- **10, the spear's held extreme:** the rider stands 7 lu in the stirrups and the spear is raised and cocked forward
  and down; the hands reach the helmet's brim, not over the helmet (the rider's arm is short), so this is partial.
- **11, the sheathe:** 60, 70, 90, 110, 70 ms (the slide slows, the guard meets the mouth on the 110 ms frame, the spot
  for `fx.ready_glint`), and the settle squashes the shoulders to 0.95.
- **13, the war hat:** rim 18.6 lu, 1.7x the head's radius (was 15.4), a wider team band, and the side's mark a 3.2 lu
  ring with a 1 lu stroke (was 2.2 lu). (Review round 2, F1: the claim that it stayed a ring was wrong, the slope and
  the band buried half of it; round 3 seats it on the band.)
- **Nit 18:** the loose shows one thin arc on the string side. **Nit 20:** the archer is the row's fair youth again.
- **Open:** 12 (the archer's death waits for motion-lib's `die_d1v2`, which is not on `main-ipy06f` yet; the horse's
  knees in the D5 death), 14 (the Tenshu's batter, eaves, lattice windows and height: for the real model), 15 (the
  reference board: the cultural review 5.1's list of museum objects is the starting list, but the pages have not been
  opened and checked in this round), 16 (the evolve capture: the owner's call), nits 17 (the fan crest) and 19.

### Checks (round 2)

| unit | clip | frames | ms | team share min (frame) | colour rule max | clipped |
|---|---|---|---|---|---|---|
| foot_samurai | idle | 6 | 920 | 25.3% (2) | 1.0% | none |
| foot_samurai | walk | 8 | 616 | 24.6% (5) | 1.0% | none |
| foot_samurai | attack | 11 | 680 | 24.4% (0) | 1.2% | none |
| foot_samurai | hit | 5 | 310 | 25.4% (2) | 0.9% | none |
| foot_samurai | die | 9 | 695 | 21.4% (4) | 1.0% | none |
| foot_samurai | first_cut | 7 | 310 | 24.1% (1) | 1.3% | none |
| foot_samurai | sheathe | 5 | 400 | 24.3% (2) | 0.9% | none |
| foot_samurai | idle_spent | 6 | 920 | 23.8% (1) | 1.0% | none |
| whistle_archer | idle | 6 | 920 | 23.4% (4) | 0.0% | none |
| whistle_archer | walk | 8 | 616 | 23.1% (3) | 0.1% | none |
| whistle_archer | attack | 9 | 799 | 22.3% (0) | 0.3% | none |
| whistle_archer | hit | 5 | 310 | 21.1% (1) | 0.1% | none |
| whistle_archer | die | 8 | 695 | 18.2% (6) | 0.3% | none |
| stirrup_spear | idle | 6 | 900 | 20.0% (5) | 0.6% | none |
| stirrup_spear | walk | 8 | 740 | 19.1% (7) | 0.6% | none |
| stirrup_spear | attack | 10 | 1230 | 18.5% (3) | 0.8% | none |
| stirrup_spear | hit | 5 | 310 | 19.9% (4) | 0.6% | none |
| stirrup_spear | die | 8 | 990 | 18.4% (2) | 0.7% | none |

### What to look at (round 2, WebP, in `docs/reports/samurai-pilot/r2/`)

| Board | What it shows |
|---|---|
| `before_after_x3.webp` | Round 1 above round 2, the same lane spots at 844 x 390 enlarged 3x: the idle line, the horses, the cut and the bow. Start here. |
| `lane_idle_ph.webp`, `lane_act_ph.webp` | The pilot among its six neighbours in the real empty lane at 844 x 390, idle and in action (blue ring against orange diamond). |
| `lane_ph_x3.webp` | The same two boards' halves enlarged 3x. |
| `lane_idle_dk.webp`, `lane_act_dk.webp` | The same lane spots in a 1280 x 720 (DPR 2) capture, but a close-up: that capture's camera shows 420 lu, about 3.3 times game scale. The true desktop view shows 1400 lu (Footman 62 CSS px); round 3's `r3/lane_*_dk.webp` are at true scale. |
| `contact_62px.webp`, `silhouettes.webp`, `strip_*.webp`, `tenshu_62px.webp` | The round 1 sheets, regenerated. |

The round 1 PNG sheets in `docs/reports/samurai-pilot/` are left as they were, for comparison.

### AI tells pass (round 2, `ai-tells.md` Part 8, the art rules)

1. Specific, not average: yes. The cat-eared horned helmet is gone for a single bamboo-culm crest no stock samurai
   wears, and the Tenshu no longer carries a curtain; its roofs are still blockout lids (item 14, for the real model).
2. Seen in its set: yes, in the real lane beside the six neighbours at both sizes.
3. No residue: yes, nothing in the manifest, content or strings.
4. One measured look: closer. Outline and light match; the value range is now 30-35% dark against 18-27%.
5. Materials read: better. Lacquer plates now show their lit lames and edges; the plinth is still uniform cobbles.
6. Things work: yes for the bow (tall, gripped low, a D at full draw), the horse (neck up, head clear of the chest),
   the cut (contact at the body, no scythe) and the faces (eyes clear).

### Til ejeren (runde 2, se runde 3 nederst)

De seks vigtigste rettelser fra anmeldelsen er lavet: hesten ligner nu en hest (længere krop, hovedet løftet),
buen er en høj, mørk og buet bue, hjelmen har én bambus-pynt i stedet for "katteører", øjnene ses under hjelmen,
det hvide "W" i angrebet er væk, og borgen har ikke længere et forhæng. Se først
`docs/reports/samurai-pilot/r2/before_after_x3.webp`: runde 1 øverst, runde 2 nederst, i telefonstørrelse forstørret
tre gange.

## Summary (round 1, superseded)

The pilot gate's pieces are done: the body kit, the three Common starters with all their clips, the Tenshu
blockout and the review sheets. All frames meet the team share and colour rules and the timing contracts; nothing
is in the manifest or the sim. The evolve capture is left for after the look check (point 3).

### Til ejeren (runde 1, erstattet af runde 3 nederst)

Samurai-pilotens figurer er klar til dit blik. Åbn billederne i `docs/reports/samurai-pilot/`: kontaktarket viser de
tre soldater i den størrelse, de har på en telefon, blå mod orange. Silhuetterne viser dem i sort ved siden af de
gamle enheder, og strimlerne viser hver bevægelse billede for billede. Tenshu-borgen er en første skitse ved siden
af den middelalderlige borg. Fortæl mig, om udseendet holder, og hvad der skal rettes. Jeg modellerer ikke mere,
før du har sagt god for det.

## Round 3: answers to review round 2

Branch `samurai-pilot2`. REVIEW's round 2 verdict was FIX with two S2 items (F1, F2) and ten nits. Still art only:
`kit_samurai.py`, `units/stirrup_spear.py` and `units/whistle_archer.py` change; nothing in the manifest, the content,
the strings or the sim. Boards in `docs/reports/samurai-pilot/r3/` (WebP).

### F1: the war hat's mark is a whole ring (or a whole diamond)

Round 2 stood the mark on a plane that cut into the hat's slope (its normal tipped up only 17 degrees), and it ignored
the hat's 5 degree forward tip, so the slope and the band buried its upper half: an open arc for the player, a caret
for the enemy. Round 2's claim that it "stays a ring at 62 px" was wrong.

The mark is now laid on the band's real surface by a new kit helper, `seat_mark`. The fixed asset (`crest_geo`, the
same ring and diamond as the banners) is projected along the sprite camera's line of sight onto the band's tangent plane
and lifted 0.3 lu off it along the local normal (the slab's 0.3 lu depth runs along the normal too). The surface point
and its normal come from the band's own lathe profile and the hat's tip. The hat is convex, so the tangent plane lies
above the surface everywhere and no part of the mark can sink in. Seen in the sheet the mark is exactly the fixed
outline: a true ring and a true diamond, never redrawn. It is centred between the band's upper and lower edges as the
camera sees them (a bisection on the screen distance to each edge; about 3.8 lu of band each side), 2.7 lu with a 1 lu
stroke, so the diamond's points keep a sliver of team band round them; the rivets that would sit under it are left out.
A mark that does not fit its band stops the build (`ValueError`), so a later hat cannot bury it again.

Checked as REVIEW asked: `samurai_pilot_sheet.py render whistle_archer ... --scale 6 --frames idle:0,attack:3` in both
crests shows the whole ring and the whole diamond (`r3/hat_mark.webp`: round 2 on top, round 3 below, then the same
four frames at phone scale enlarged 3x, where the ring and the diamond are about 6 px across with a 1 px stroke). In the
true-scale lanes they read as a small white ring on the blue band and a small white diamond on the orange band.

### F2: the Medieval-to-Samurai evolve capture

Made as the orchestrator asked: installed locally, captured, and only the capture is committed
(`r3/evolve_ph.webp`, 268 KB).

- **How.** `shogun` is not an AgeId, so the capture borrows the Gunpowder slot in a throwaway worktree (removed after
  the capture; nothing of it is on the branch). The pilot was rendered through the real unit and world pipeline
  (`pipeline.run_unit`, v3 sheets, the player's ring crest) and installed over Gunpowder's files: the Tenshu as
  `base.gunpowder`, the Foot Samurai, Whistle Archer and Stirrup Spear over the Corsair, Fusilier and Cuirassier (their
  extras, pose and skin sheets removed, `gen_unit_manifest.mjs` rerun). The sheet-pixel budget check, which compares
  against the Gunpowder units' shipped sheets, was skipped for this local install only.
- **What it shows.** The game's capture page (`#capture`, the real sim and battle view, frame-exact) at 844 x 390,
  DPR 1, the camera at game scale (923 lu, Footman 62 px), framed on the player's base: a Medieval line marches out of
  the Keep, then a real sim Evolve plays the shipped evolve sequence (the build-up, the Keep bursting into shards, the
  new body assembling band by band, the flourish). The Tenshu stands in the Keep's place, the age-up's Vanguard pair (A2.4; the
  borrowed slot's vanguard card is the Corsair, drawn here as the Foot Samurai) steps out at the beat, then an archer and a rider follow and meet the Medieval
  troops at a hold line, so old and new stand side by side at game scale. Six key frames, 0.7 s to 8.9 s, at 1:1.
- **What is borrowed and not the shipping age.** The left half keeps its Medieval scene (the Samurai scenes, 6.9, are
  not built; the capture's local patch skipped the backdrop wipe), the bar reads "Samurai Age" through a local patch of
  the capture page's label, and the troops move at the borrowed cards' speeds. The capture page draws no tray, so the
  card swap in the HUD is not shown. A full 133-frame animation (15 fps) was made too but not committed (2 MB).
- **What I saw.** The evolve reads: the Keep's shards and the Tenshu's bands carry the same beat as every other age,
  and the Tenshu's white plaster, black boards and grey roofs read at once as another age's keep. At game scale the
  samurai sit at the Medieval troops' size, and the blue banners and lacing carry the team as well as the Medieval
  tabards. Weak spots for the real model, as item 14 says: the roofs are still blockout lids and the plinth's stones
  are uniform.

### The nits

| Nit | Round 3 |
|---|---|
| The horse's ears hidden by the mane's end and the forelock | The roached mane now ends behind the poll, below the ears (it ran to the ears' base), and is a little thicker at the withers with three locks on the near side, so it reads heavy again rather than as a flat strip. The ears are taller (8.4 lu before the head's 1.15x), pricked a little forward, the far one a step ahead of the near one so both tips show; the forelock starts low between them. At game scale two ear points stand above the head in idle, walk and the held raise (`r3/nits.webp`, top two rows). |
| The culm rounds into a lobe at 62 px | Taller and slimmer (16.5 lu long, 1.4 lu radius, was 14.5 and 1.75), leaning 10 degrees, its two nodes standing out of its line (1.45x) and a thinner interior line (0.35 lu). At 62 px it is a slim upright stem with two bands (`r3/nits.webp`, bottom row). |
| The Tenshu's roof fish read as two curled points | Left for the real model, as the review says (item 14). |
| The loose's arc sits on the face and the hat's brim | The one thin arc now runs along the string's lower half, a little behind it, under the arrow and clear of the face, the hat and the body; the few release lines in front of the hand stay. At phone scale it reads as the string's snap, and the face keeps only its own eye white (`r3/nits.webp`, bottom row). |
| The rider's crown ring has a pale centre under the fan crest | **Wrong, corrected in round 4.** This round said the opening was plugged with dark lacquer because the bowl's highlight showed through it. Neither was true: the lathe closed the ring with a flat gold metal cap at 1.8 lu, the plug's top (1.77 lu) sat under it unseen, and the pale disc was the cap's own metal highlight, made paler still by the 2D top rim. The disc was unchanged. |
| Stale docstrings | `kabuto` names the culm with no leaf; `katana` names the pale silk wrap. |
| The report's round 1 sections are stale | Marked superseded at the top of the report and in their headings; round 2's wrong claims (the hat's ring, the "1280 x 720 at game scale" boards) are corrected where they stand. |
| item15 6.1's palette table | Lacquer #312C2A (lit edge #6A615B), and the two other colours round 2 lifted for the same reason: iron grey #666B72 and faded indigo-grey #5A5F6B, in the table and in the draft A11 row (decisions.md, round 3). The DESIGN A11 row waits for the age to land. |
| The "1280 x 720" boards are close-ups | Labelled as such in round 2's table (a 420 lu camera, about 3.3x game scale). Round 3's desktop boards are at true scale: REVIEW's own 1280 x 720 DPR 2 capture of the empty lane (1400 lu, Footman 62 CSS px), with REVIEW's placements. |
| Still open from round 1 | Not before the look check, as the review says: item 7 (dark share on the idle frame, my measure: Foot Samurai 30.9%, Whistle Archer 34.6%, Stirrup Spear 31.8%, unchanged within a point; neighbours 18-27%), items 9 and 10 (partial), item 12 (the deaths wait for motion-lib), item 14 (the Tenshu, for the real model), item 15 (the reference board, before the other 17 troops are modelled). |

### Checks (round 3)

Every unique frame of the three troops re-rendered at render scale 2 (and the diamond key frames); every clip builds
through `moves.check_contract` and `check_variants`, timing unchanged (attack 680, 799 and 1230 ms with impactAt
0.4265, 0.5419 and 0.4634; First Cut 310 ms, sheathe 400 ms).

| unit | clip | frames | ms | team share min (frame) | colour rule max | clipped |
|---|---|---|---|---|---|---|
| foot_samurai | idle | 6 | 920 | 25.4% (2) | 0.9% | none |
| foot_samurai | walk | 8 | 616 | 24.7% (5) | 1.0% | none |
| foot_samurai | attack | 11 | 680 | 24.4% (0) | 1.2% | none |
| foot_samurai | hit | 5 | 310 | 25.5% (2) | 1.0% | none |
| foot_samurai | die | 9 | 695 | 21.4% (4) | 1.0% | none |
| foot_samurai | first_cut | 7 | 310 | 24.1% (1) | 1.4% | none |
| foot_samurai | sheathe | 5 | 400 | 24.4% (2) | 0.9% | none |
| foot_samurai | idle_spent | 6 | 920 | 23.8% (1) | 0.9% | none |
| whistle_archer | idle | 6 | 920 | 22.9% (4) | 0.0% | none |
| whistle_archer | walk | 8 | 616 | 22.6% (3) | 0.1% | none |
| whistle_archer | attack | 9 | 799 | 21.6% (0) | 0.3% | none |
| whistle_archer | hit | 5 | 310 | 20.7% (1) | 0.1% | none |
| whistle_archer | die | 8 | 695 | 18.0% (6) | 0.3% | none |
| stirrup_spear | idle | 6 | 900 | 19.9% (5) | 0.6% | none |
| stirrup_spear | walk | 8 | 740 | 19.0% (7) | 0.6% | none |
| stirrup_spear | attack | 10 | 1230 | 18.6% (3) | 0.8% | none |
| stirrup_spear | hit | 5 | 310 | 19.8% (4) | 0.6% | none |
| stirrup_spear | die | 8 | 990 | 18.4% (2) | 0.7% | none |

The archer's die frame 6 is the closest call (18.03%, round 2 18.2%: the plaster mark now shows whole on the band).

### What to look at (round 3, in `docs/reports/samurai-pilot/r3/`)

| Board | What it shows |
|---|---|
| `evolve_ph.webp` | F2: the Medieval-to-Samurai evolve, six key frames of a real 844 x 390 capture at game scale. Start here. |
| `hat_mark.webp` | F1: the war hat's mark at scale 6, round 2 above round 3, both crests, then at phone scale x3. |
| `nits.webp` | The horse's ears (round 2 above round 3), the culm and the loose's arc (round 2 beside round 3), at phone scale x3. |
| `lane_idle_ph.webp`, `lane_act_ph.webp` | The pilot among its six neighbours in REVIEW's true-scale 844 x 390 capture of the empty lane (923 lu, Footman 62 px), idle and in action. |
| `lane_idle_dk.webp`, `lane_act_dk.webp` | The same in REVIEW's true-scale 1280 x 720 DPR 2 capture (1400 lu, Footman 62 CSS px). |
| `contact_62px.webp`, `silhouettes.webp`, `strip_*.webp` | The pilot sheets, regenerated from round 3's renders. |

The `r2/` boards stay for comparison. Round 4 regenerated the lane boards, `nits.webp` and the sheets from its own
renders (the crown ring changed on the Foot Samurai and the Stirrup Spear); `evolve_ph.webp` and `hat_mark.webp` are
round 3's.

### AI tells pass (round 3, `ai-tells.md` Part 8, the art rules)

1. Specific, not average: yes. The war hat carries the age's own fixed crest, whole, on its team band; the culm is a
   cut bamboo stem, not a generic plume.
2. Seen in its set: yes, in REVIEW's true-scale lanes at both sizes beside the six neighbours, and in a real evolve
   from the Medieval Keep.
3. No residue: yes. The evolve install lived only in a throwaway worktree; nothing in the manifest, content or
   strings, and the committed files are the art modules, the docs and the boards.
4. One measured look: unchanged from round 2 (outline and light match; the value range is still darker, item 7).
5. Materials read: the lacquer, cedar and gilt as in round 2. (Wrong in round 3, corrected in round 4: this point said
   the tehen no longer showed a pale disc; round 3's own renders show the disc unchanged.)
6. Things work: the horse has its ears, the crest is a whole ring or diamond on both sides, the string's snap sits on
   the string.

### Til ejeren (runde 3)

Den manglende optagelse er lavet: `docs/reports/samurai-pilot/r3/evolve_ph.webp` viser, i telefonstørrelse, hvordan
den middelalderlige borg sprænges og samurai-borgen (Tenshu) bygges op i stedet, og hvordan de første samuraier går
ud og stiller sig ved siden af ridderne. Baggrunden er stadig den middelalderlige, fordi samurai-landskabet ikke er
lavet endnu. Desuden: mærket på bueskyttens hat er nu en hel ring (og en hel diamant for modstanderen), hesten har
fået sine ører tilbage, og bambus-pynten på hjelmen er slankere. Se først evolve-billedet, derefter
`r3/hat_mark.webp` og `r3/nits.webp`. Fortæl mig, om udseendet holder; jeg modellerer ikke flere samurai-enheder, før
du har sagt god for det.

## Round 4: answers to review round 3

Branch `samurai-pilot2`. REVIEW's round 3 verdict was FIX with one S3 item: the crown ring (tehen) still showed a pale
disc, though round 3 said it was fixed. Art and docs only: `kit_samurai.py` changes (the kabuto's crown ring and its
ridges); nothing in the manifest, the content, the strings or the sim. New board:
`docs/reports/samurai-pilot/r4/tehen.webp`; round 3's lane boards, nits board and sheets regenerated from round 4's
renders.

### F1: the crown ring is a thin gold rim round a dark centre

Round 3's claim was wrong (corrected where it stands: its nit row and its AI tells point 5), and its cause was wrong
too. Two things made the pale disc:

1. **The lathe's cap**, as REVIEW found. `Geo.lathe` closes a profile's last ring with a flat face, so a flat gold metal
   cap covered the opening at 1.8 lu and round 3's dark plug (top 1.77 lu) sat under it, never seen. On a metal part any
   face turned up takes the white highlight here: +Z lies 27 degrees from `HIGHLIGHT_DIR`, inside metal's threshold
   (0.86, about 31 degrees). The cap's own highlight was the disc; the bowl never showed through.
2. **The 2D top rim** (`look2d.top_rim`, the detail standard's L3), which REVIEW's scratch test also ran into (the lip
   still near-white over a dark slit). On the finished frame it repaints the top 1.35 lu of the silhouette (1.4 lu on
   the rider: 0.35 cover, 0.6 to 0.65 full, 0.4 fade) with a copy of the colour beneath, carried up from deeper inside
   and raised about half way to white: here the bowl's grey and its white ridges. The ring stood 1.3 to 1.4 lu proud of
   the crown and was the silhouette's top wherever nothing rose behind it, so the rim turned its whole top, opening and
   all, into a pale cap on a gold band. An open ring alone does not survive this: with the cap gone and the plug in
   view, the Cycles frame shows a clean gold rim round a dark centre and the finished frame still a pale top over a dark
   slit (`r4/tehen.webp`, third row, left pair).

What changed, in `kit_samurai.kabuto`, so on every samurai helmet in the age:

- **The ring is open.** A metal band whose outer wall stands near upright, so no face of it turns up into the
  highlight; a rolled lip over it in plain lit gold (no highlight, no grazing rim); the opening a flat dark lacquer
  plug 0.2 lu under the lip. The band's and the lip's closing faces lie under the plug.
- **The ring sits low**, as the fitting round a real helmet's crown hole does: the lip stands 0.3 lu proud of the crown
  point (was 1.3 to 1.4), the plug 0.1 lu, so the bowl cannot show through it. The L3 rim now runs over the crown as on
  every helmet in the game, with no bump for it to turn into a cap, and the ring reads just under it.
- **The five ridges end at the ring** (a `stop` on `_ridges`, solved per ridge), so none pokes through the plug; they
  used to run on under the solid ring.

Checked as REVIEW asked: `samurai_pilot_sheet.py render foot_samurai|stirrup_spear ... --scale 6 --frames
idle:0,attack:3`. In all four frames the ring is a thin gold rim round the plug's dark lacquer (about #302B29 in the
finished frame), at the fan's base on the rider. Its brightest pixel is lit gold, #DEC58A to #EFD193, where round 3's
was #FBF6E8 on the Foot Samurai and #FDF9F1 on the rider (`r4/tehen.webp`, top two rows). At 62 px there is no bright
dot at the crown or at the fan's base: the brightest pixel in an 8 lu box round the ring falls from #E6DDCD and #EBE5DB
to #B1A99C and #B9B2A8, which is a ridge of the bowl, not the ring (last two rows, and the regenerated lanes).

### The nits

| Nit | Round 4 |
|---|---|
| The shared evolve's spark burst at the keep (3.6 s) | It is the shipped evolve, white, with no disc, so not the pilot's. Noted for the age's own evolve: check that frame against 6.10's "no rays behind any keep". |
| The 133-frame evolve shows the motion better than six stills | Kept out of the repo (2 MB WebP, 15 fps, the same round 3 capture). It can be shown to the owner on request. |
| The horse's mane locks read as a small saw-tooth at 62 px | Left as the review says (it reads as mane). |
| The archer's death frame 6 at 18.03% team share | Unchanged (the archer does not change this round); to watch if the hat or the banner shrink. |
| Still open from round 1 (S2) | Unchanged, before the other 17 troops and not before the look check: 7 value (dark share), 9 the raise reaches only the brim, 10 the spear cocked at the shoulder, 12 the deaths wait for motion-lib, 14 the Tenshu, 15 the reference board. |

### Checks (round 4)

Every unique frame of the Foot Samurai and the Stirrup Spear re-rendered at render scale 2 (and their diamond key
frames; the archer, the neighbours and the bases are unchanged since round 3). No clip changed, so the contracts and
timing stand (attack 680 and 1230 ms, impactAt 0.4265 and 0.4634). Team share and the colour rule moved by at most
0.2 points:

| unit | clip | frames | ms | team share min (frame) | colour rule max | clipped |
|---|---|---|---|---|---|---|
| foot_samurai | idle | 6 | 920 | 25.4% (2) | 1.1% | none |
| foot_samurai | walk | 8 | 616 | 24.7% (5) | 1.1% | none |
| foot_samurai | attack | 11 | 680 | 24.4% (0) | 1.3% | none |
| foot_samurai | hit | 5 | 310 | 25.5% (2) | 1.1% | none |
| foot_samurai | die | 9 | 695 | 21.6% (4) | 1.0% | none |
| foot_samurai | first_cut | 7 | 310 | 24.2% (1) | 1.4% | none |
| foot_samurai | sheathe | 5 | 400 | 24.4% (2) | 1.1% | none |
| foot_samurai | idle_spent | 6 | 920 | 23.8% (1) | 1.1% | none |
| stirrup_spear | idle | 6 | 900 | 19.9% (5) | 0.6% | none |
| stirrup_spear | walk | 8 | 740 | 19.1% (7) | 0.6% | none |
| stirrup_spear | attack | 10 | 1230 | 18.6% (3) | 0.8% | none |
| stirrup_spear | hit | 5 | 310 | 19.8% (4) | 0.6% | none |
| stirrup_spear | die | 8 | 990 | 18.4% (2) | 0.6% | none |

### What to look at (round 4)

| Board | What it shows |
|---|---|
| `r4/tehen.webp` | The crown ring at scale 6 (x2): round 3 (Foot Samurai idle, Stirrup Spear idle and attack 3), round 4 (the same plus the Foot Samurai's attack 3); why it took two changes (the open ring at round 3's height, Cycles frame and finished frame; round 4's low ring, the same pair); then round 3 and round 4 at phone scale (x4). Start here. |
| `r3/lane_*_ph.webp`, `r3/lane_*_dk.webp`, `r3/nits.webp`, `r3/contact_62px.webp`, `r3/silhouettes.webp`, `r3/strip_*.webp` | Round 3's boards, regenerated from round 4's renders. |

### AI tells pass (round 4, `ai-tells.md` Part 8, the art rules)

1. Specific, not average: yes. The tehen is the fitting round a kabuto's crown hole, low and open, with the ridges
   running up to it; nothing on the helmet reads as a disc, and no sun disc, rays or emblem anywhere.
2. Seen in its set: yes, at scale 6 in four frames and at both true scales in the lanes beside the six neighbours.
3. No residue: yes. Only the kit module, the docs and the boards change.
4. One measured look: unchanged; the ring now takes the same top rim as every other helmet.
5. Materials read: the gold rim is lit gold with a dark centre, on the finished frame and not only in Cycles.
6. Things work: the ridges meet the ring; none shows through its opening.

### Til ejeren (runde 4)

Den lille guldring øverst på samuraihjelmen viste stadig en hvid plet, selv om jeg skrev, at den var rettet. Det var
forkert, og det beklager jeg. Nu er ringen åben og sidder lavt i hjelmen: en tynd guldkant om et mørkt hul, også i
telefonstørrelse, hvor der ikke længere er en lys prik. Se `docs/reports/samurai-pilot/r4/tehen.webp` (øverst før,
derunder nu). Den fulde evolve-animation fra runde 3 kan jeg vise dig, hvis du vil se den. Fortæl mig, om udseendet
holder; jeg modellerer ikke flere samurai-enheder, før du har sagt god for det.
