# Feedback for cloud builder samurai-pilot (the Samurai Age art pilot)

Read-only for the builder. Sections are added newest last. Answer every FIX section first.

## samurai-pilot round 1: FIX (six S1 before the owner's look check)

SAMURAI-PILOT, branch `samurai-pilot` d5ceaed5: the body kit, Foot Samurai, Whistle Archer, Stirrup Spear and the
Tenshu blockout, all unreleased (the branch adds 13 files under `art/blender/` and `docs/reports/`, nothing in the
manifest, content or sim). I judged:
- the six sheets and the report;
- my own renders of the pilot and its six neighbours from the pilot's tool (both crests), composited into a real empty
  Medieval/Gunpowder lane from the game's capture page at 844 x 390 and 1280 x 720 (`S/review/j10/sam/c/lane_*`);
- the unit modules and `kit_samurai.py` against item15 6.1-6.11 and 3.1, and against the cultural review's 5.1 pass
  list and 6.10's ledger.

The four suspicions in the brief all hold at game scale: the horse, the bow, the crest and the white "W".

**What is already good:**
- **Two armour classes read at 62 px.** The samurai (helmet, team lacing on the shoulder guards and skirt) and the
  ashigaru (war hat, plain black plate, no shoulder boards) are different shapes at a glance.
- **Every crest is bare and fixed.** An empty plaster ring for the player, one plain diamond outline for the enemy,
  drawn once in the kit. No filled circle on a plain field anywhere on the sheets, no rays, no imperial, shogunal or
  clan crest, no kanji, no shrine, no cone hat.
- **Flat cloth banners.** Every back banner is a flat rectangle on a short pole and moves a beat behind the body.
- **The First Cut cycle exists and reads.** Ready, the draw from the scabbard, the lunge at full stretch, about
  150 ms of follow-through held high, then the spent idle with a long bright blade line, then the sheathe. No standoff
  beat.
- **Faces come from the shared kit, unaltered.** Mixed hair and beards (crop with a bushy moustache and short beard;
  topknot with a droopy moustache and goatee; the youth's mop), shared tones, no age-specific sculpt.
- **The Tenshu reads as a Japanese keep.** Three tiers on a stone plinth, the four mounts are real platforms, no
  pagoda finial or shrine, and nothing that copies a real castle.
- **Contracts hold.** Every clip builds through `check_contract` (my renders ran it), and team share is 20-27% on
  the idle frames I measured (the tool's table: at or above 18% on every frame).

**Fixes, S1 (before the owner's look check):**
1. **Stirrup Spear: the native horse does not read as a horse at 62 px.** It reads as a squat block with a lump in
   front. The barrel is short (43 lu against the Destrier's 50), the head hangs at the rider's thigh with the muzzle
   tucked down into the chest, and the saddle flaps and tassels hide the belly line. Beside the Destrier and the
   Cuirassier in the lane it loses the horse read their raised heads give.
   - Keep the native build (short legs, big head, thick neck, heavy mane), but raise the neck to about 45-50 degrees
     so the poll sits near the rider's elbow and the muzzle points forward and down, clear of the chest.
   - Make the barrel read longer than the horse is tall at the withers, with legs straight under shoulder and hip
     (no splay at rest) and a clear gap under the belly. Trim the saddle flaps so the belly line shows.
2. **Whistle Archer: the bow reads as two parallel sticks or a frame.** It is about the archer's own height, nearly
   straight at rest, drawn as a brown band with a light centre stripe beside a close string, and gripped near its
   middle. At full draw, bow and string make an A-frame. The Longbowman next to it shows how a bow should read.
   - Make the bow about 1.35 times the archer's height, its top well above the hat.
   - Put the grip a third of the way up from the bottom, so the upper limb is about twice the lower.
   - Draw the limb as one dark line (about 2 px at 62 px) with a visible curve and tips, and the string as one thin
     light line. Drop the centre stripe.
3. **Foot Samurai: the two horns read as cat ears.** They stand at the sides of a round bowl, where ears would be.
   The Tenshu's two roof fish echo the same pair of points.
   - Use a single front crest instead, best the design's own suggestion (6.3): an object from the age's kit, such
     as a bamboo culm, a rice-bale shape or a ladle. Or raise flat horns from the front of the brow, tall and
     flaring outward, so they cannot read as ears.
4. **The helmet peak hides the samurai's eyes** (both samurai). The sloped peak lies over the near eye as a black
   patch, and on the Foot Samurai the pale chin cord crosses the cheek like a scar. At 1280 x 720 it reads as a
   one-eyed, scarred face; at 62 px the eyes are gone while every neighbour's show. This is also the face guard of the
   cultural pass below.
   - Raise the peak so the eye white and pupil show at 62 px, as under the Medieval helmets.
   - Run the chin cord dark, or under the jaw.
5. **Foot Samurai: the attack smear makes the white "W".**
   - On the impact frame (attack 6, held 120 ms), the smear is a tall white hook rising from the blade tip. Facing a
     mirrored enemy, the two hooks make a "W". On frames 4 and 5 the crescent has a dark outline, so it reads as a
     solid scythe blade rather than motion.
   - The blade also meets the target at ground level, not at its body.
   - Fix: put the crescent on the swing frames (4 and 5), without the dark outline. On the impact frame, keep only a
     short trail hugging the blade along the path it travelled, ending at the blade. Make contact at the target's hit
     centre (about 32 lu up), then let the follow-through carry the blade down.
6. **Tenshu: remove the war curtain.**
   - `world/base_shogun.py` `_maku` hangs a team curtain with two marks along the plinth's parapet. Design 6.2 says
     "no curtain" on the base, and the 6.10 ledger keeps the age's one curtain camp for the Curtain Camp skin (the
     report's "team war curtain" contradicts both).
   - The base's team zone is the nobori and two tall banners at the plinth's edge.

**Fixes, S2 (round 2, before the other 17 troops are modelled):**
7. **Value and team read.** The samurai are a value step darker than their neighbours. Measured on the idle frames,
   36-37% of their pixels sit below luminance 0.2 (neighbours 16-25%). Mean luminance is 0.29-0.32 (neighbours
   0.37-0.45), with few highlights. In the lane they read as dark lumps carrying a flag, and the archer's side reads
   almost only from its banner.
   - Keep black as the age's colour, but lift the lacquer a step so each plate's designed highlight streak shows at
     62 px, and lighten the indigo sleeves and trousers a step. Aim for a dark share of 30% or less.
   - Give the archer a body team cue that survives a crowd: a wider hat band, and the tasuki in full team colour.
8. **Foot Samurai's ready idle is upright, with no hilt read.** 6.3's cue is "the low crouch with the hilt forward
   and no blade".
   - Lower the hips 4-6 lu, bend the knees and lean the torso forward.
   - Show the light hilt wrap pointing at the enemy at waist height, with the scabbard running back and down.
9. **Whistle Archer: the Japanese draw has no raise.** Through frames 0-3 the arrow stays at chest and head height.
   - Lift both hands, bow and arrow, above the hat for a held frame of about 100 ms, then lower into the full draw.
     This big upward sweep is the age's archer tell (6.4).
10. **Stirrup Spear's held extreme is a level couch.** Attack 3 holds the spear level at the shoulder.
    - Stand the rider in the stirrups, with the spear high over his head and the point cocked forward (6.3, 6.4),
      then drive it down.
11. **The sheathe is five even 80 ms frames: lay in, slide, home.**
    - Keep the 400 ms total, but give it its beats: the flick, the slide slowing over the last part (longer frames at
      the end), the guard meeting the mouth (the spot for `fx.ready_glint`), then a settle with the shoulders at
      squash 0.95.
12. **Two deaths are on paths the motion library is replacing.**
    - **Whistle Archer:** classic D1 fling and spin. It turns 1.25 times in three steps and is head down from 105 to
      175 ms. That is the fast-spin strobe the motion audit removed. Move it to `die_d1v2` once motion-lib merges, using
      a variant the Longbowman does not use.
    - **Stirrup Spear:** its own D5 tables have the Destrier and Cuirassier horse pop: standing until 290 ms, half down
      until 350 ms, then flat. Give the horse its knees, as motion-lib's fix will (the Dragoon is the model).
13. **War hat: wider and legible.**
    - The rim is only about 1.4 times the head's radius, so the hat reads as a flat cap with a band, not the "flat
      triangle head" of 6.3. Widen the rim to about 1.7 times, keeping it low and lacquered (never a cone).
    - The side's mark on the hat is a 2.2 lu ring, about 4 px on a phone. Make it read as a ring, or drop it; it must
      never collapse into a dot.
14. **Tenshu, for the real model:**
    - The nobori read as blue stripes painted on the first tier. Show their poles and top bars against the sky above
      the parapet, each with the side's mark.
    - The plinth is a mound of same-size round cobbles. Give it a visible curved batter, mixed stone sizes with small
      packing stones, and larger corner stones (6.6, `kit.ishigaki`).
    - Give the eaves an upturn, so the roofs read as irimoya instead of flat lids with painted gables.
    - Make the windows framed lattices, not dark blobs (6.8, cause 8).
    - It stands lower than the Keep (the report says so too).
15. **No reference board in the evidence** (cultural review 5.1, item 1). List the museum objects each piece follows
    (link and date), so provenance can be checked before the other 17 troops are modelled.
16. **Open: the evolve capture.** 6.11 puts the 844 x 390 Medieval-to-Samurai evolve on the pilot sheet, and the
    report defers it (point 3). It can be made without committing atlases: install locally, capture, and commit only
    the small capture. Whether it must come before the owner's look check is the owner's call.

**Nits:**
17. **The Stirrup Spear's fan crest reads as a Roman brush plume** seen edge-on at 62 px. Turn the fan toward the
    camera, or give the rider an object crest of his own (6.3).
18. **The loose's "twang ring" reads as brackets beside the archer's head.** Use one thin arc on the string side,
    or drop it at phone scale.
19. **The Foot Samurai's banner never visibly snaps in the death;** it only tilts. The team scrap is fine for the
    runtime to add.
20. **Complexions.** The archer overrides the row's fair youth with warm, so all three starters sit at warm or tan.
    This is not a guard failure, but keep the row's spread across the age, as FACES dealt it in every other age.
21. **The whistle bulb cannot be seen at 62 px.** I accept that; `proj.whistle_arrow` and the sound carry it.

### The second written cultural pass (item15 6.10, 6.11; cultural review 5.1, item 2)

The same sheets, checked against the cultural review's art guards:

| Guard | Result |
|---|---|
| Samurai and ashigaru read as two armour classes at 62 px | pass |
| War hat low, wide and lacquered, never a peaked straw cone | pass on the guard (low, lacquered, no cone), but not wide enough to read (item 13) |
| Ring and diamond bare, from the fixed assets | pass: one empty ring, one plain diamond, from `kit_samurai.crest_geo` |
| No filled circle on a plain field anywhere | pass on every sheet. Watch the hat mark (item 13); High contrast and both colourblind presets need checking once the runtime crest overlay exists (report decision 1) |
| No sun disc, rays or sunburst | pass: hit sparks are small radial lines with no disc at their centre, and must stay so |
| No imperial or shogunal emblem, no real clan crest or famous helmet | pass: flat horns and a half-open fan of our own, with no disc on the fan; nothing resembles Date's crescent, Honda's antlers or the Ii red |
| Faces from the shared kit, varied hair and beards; no squint, no yellow tint, no shrunken body | fail on one point: hair, beards, tones and proportions pass (the shared tones; both samurai stand 68 lu like the Footman). But both samurai lose their eyes under the helmet peak, so at 62 px the age's Japanese faces are the only ones in the game without visible eyes (item 4) |
| Stirrup Spear's horse has the native build | fail: the build is meant, but it does not read (item 1) |
| Plinth of rough natural stone | pass on the guard (no cut stone), but it reads as uniform cobbles (item 14) |
| Banners flat cloth | pass |
| 6.10 ledger: no curtain outside the Curtain Camp skin | fail: the Tenshu's `_maku` (item 6) |
| 6.10 ledger: no kanji, no blossoms, no shrines, no ninja props, no cone hat, no standoff beat | pass |
| Reference boards checked for copied flags, crests and helmets | not in the evidence (item 15) |

**AI tells pass** (`ai-tells.md` Part 8; the art rules):
1. **Specific, not average: no for two pieces.** The horned round helmet reads as the stock "cat-eared samurai", and
   the Tenshu blockout's flat lids read as the stock pagoda-castle (X-1). The rest is the age's own: banners,
   lacing, the war hat, the First Cut cycle and the Japanese draw.
2. **Seen in its set: yes.** The pilot's sheets, and my lane composites beside the six neighbours. The evolve
   capture is open (item 16).
3. **No residue: yes.** Nothing is in the manifest, the content or the strings.
4. **One measured look: no** (ART-6). The outline and light match the neighbours, but the value range does not
   (item 7).
5. **Materials read: no** (ART-5, X-2). Lacquer, iron and cedar merge into one dark mass at 62 px, and the plinth is
   one uniform cobble fill.
6. **Things must work: no** (ART-2, ART-3).
   - The bow is not a readable bow, and its grip is at the middle.
   - The horse's head and neck do not separate from its chest.
   - The smear reads as a solid scythe.
   - Faces are off-model under the peak.

Rules 7-12 (UI, copy, design, audio) do not apply to these sheets.

Evidence (in `S/review/j10/sam/`):
- `c/lane_idle_ph.jpg` and its x3 crops `c/lane_idle_x3_left.png` and `c/lane_idle_x3_right.png`
- `c/lane_act_ph.jpg` and its x3 crops
- `c/lane_idle_dk.jpg`
- `c/hires_row3.png` (faces, crest, bow)
- `c/fs_att36.png` (smear), `c/wa_die.png` (archer spin), `c/ss_die.png` (horse pop), `c/ss_idle0.png` (horse)
- `c/metrics.txt`
- the renders, in `r/`

Orchestrator: fix the six S1 items first and push (REVIEW re-checks and then the owner sees the sheets); fold in as many S2 items as you can in the same round, above all 7 (too dark), 8 (ready crouch) and 12 (deaths on the new library paths: merge origin/main-ipy06f, which has motion-runtime; motion-lib's library is on origin/motion-lib and lands on main after its batch 1 review). For item 16, make the 844x390 evolve capture now (install locally, capture, commit only the capture).
