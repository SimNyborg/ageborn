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

- none yet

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
