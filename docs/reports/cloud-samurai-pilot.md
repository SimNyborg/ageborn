# Cloud report: SAMURAI-PILOT (the Samurai Age art pilot gate)

Branch `samurai-pilot` (from `main-ipy06f`). Scope: docs/design-history/item15-samurai-age.md 6.11, the art pilot
gate. Nothing else is modelled until the owner's look check passes. No content rows, no sim or gameplay change, no
manifest entry: the pilot units are rendered only by `art/blender/tools/samurai_pilot_sheet.py`.

## What to look at

All sheets are in `docs/reports/samurai-pilot/`:

| Sheet | What it shows |
|---|---|
| `contact_62px.png` | The three troops at phone scale (Footman = 62 px): the player (blue, ring) facing the enemy (orange, diamond) on a lane, idle, the attack's held extreme, the impact and one more key pose each. Below it the same pixels enlarged 3x, so you can see what the 62 px hold. |
| `silhouettes.png` | Black silhouettes at game scale: Foot Samurai, Whistle Archer and Stirrup Spear (red labels) beside the Footman, Longbowman, Destrier Knight, Corsair, Fusilier and Cuirassier. |
| `strip_foot_samurai.png` | Every unique frame of every clip (idle, walk, attack, First Cut, sheathe, spent idle, hit, death), with each frame's ms and the impact frame marked. |
| `strip_whistle_archer.png` | The same for the archer (idle, walk, attack, hit, death). |
| `strip_stirrup_spear.png` | The same for the mounted spear. |
| `tenshu_62px.png` | The Tenshu blockout beside the Medieval Keep at game scale, a Foot Samurai and a Footman at the gates for scale, then 2x. |

## What was built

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

## Checks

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

## Decisions and open points for the owner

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
  844 x 390 and at 1280 x 720 (DPR 2), at game scale (Footman = 62 px on the phone). I looked at each board and at x3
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
  ring with a 1 lu stroke (was 2.2 lu), so it stays a ring at 62 px.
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
| `lane_idle_dk.webp`, `lane_act_dk.webp` | The same at 1280 x 720 (DPR 2). |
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

### Til ejeren (runde 2)

De seks vigtigste rettelser fra anmeldelsen er lavet: hesten ligner nu en hest (længere krop, hovedet løftet),
buen er en høj, mørk og buet bue, hjelmen har én bambus-pynt i stedet for "katteører", øjnene ses under hjelmen,
det hvide "W" i angrebet er væk, og borgen har ikke længere et forhæng. Se først
`docs/reports/samurai-pilot/r2/before_after_x3.webp`: runde 1 øverst, runde 2 nederst, i telefonstørrelse forstørret
tre gange.

## Summary

The pilot gate's pieces are done: the body kit, the three Common starters with all their clips, the Tenshu
blockout and the review sheets. All frames meet the team share and colour rules and the timing contracts; nothing
is in the manifest or the sim. The evolve capture is left for after the look check (point 3).

### Til ejeren

Samurai-pilotens figurer er klar til dit blik. Åbn billederne i `docs/reports/samurai-pilot/`: kontaktarket viser de
tre soldater i den størrelse, de har på en telefon, blå mod orange. Silhuetterne viser dem i sort ved siden af de
gamle enheder, og strimlerne viser hver bevægelse billede for billede. Tenshu-borgen er en første skitse ved siden
af den middelalderlige borg. Fortæl mig, om udseendet holder, og hvad der skal rettes. Jeg modellerer ikke mere,
før du har sagt god for det.
