# Cloud builder RANKS-ART: report

Branch `ranks-art`, cut from `origin/main-ipy06f` at `03d0b5f6`. Scope: the art of owner queue items 9 and 1
(`docs/design-history/item9-item1-ranks-and-rating.md` 6.2, 6.3, 6.8, 6.10, 7.1 P3): nine service frames,
eight army badges with their marks plus the top badge, the rating glyph and the three rank moments. Sounds
are out of scope.

Save version at the start commit: `SAVE_VERSION = 16` (`src/meta/rules.ts`). This branch makes no save,
sim, ai, meta, core or content change, so goldens and `SIM_VERSION` are untouched.

## Phase 1: frames, badges, glyph, moments

### What was built

| File | What |
|---|---|
| `src/ui/components/avatar/frameKit.ts` | Frame geometry shared by the Codex and the service frames (moved out of `ProfileArt.tsx`, plus `tiltedEll`, `ringFront`, `sides`, `corners`, `pair`). |
| `src/ui/components/avatar/serviceFrames.ts` | The nine service frames with the ids of 6.8: `tusk, crest, helm, gorget, red_tab, wings, pennant, planet, admiralty`, and their ring colours. |
| `src/ui/components/avatar/ProfileArt.tsx` | Merges the service frames into the same table as the Codex frames, so `frameSvg`, `frameStyle`, `FRAME_COLORS` and `<Avatar ring="helm">` work for them unchanged. Codex frames are byte for byte the same as before (checked by comparing the old and new output of all eight, still and live). |
| `src/ui/components/ranks/rankBadgeArt.ts` | The badge art: one shape per army, 1-5 marks, the top badge, `badgeForRank(1..40)`. |
| `src/ui/components/ranks/RankBadge.tsx` | `RankBadge` (with the promotion stamp), `RankSeat` (badge on an avatar at 28%, 16 px at least, hidden under 44 px), `FrameSwap` (the call-up), `badgeSizeFor`. |
| `src/ui/components/ranks/RatingGlyph.tsx` | The rating glyph: a level balance, drawn like the meta icons. |
| `src/ui/components/ranks/ranks.css` | Stamp, mark ticks, glint, puff, rank 40 rays, frame swap, reduce-motion variants. Easing only through `var(--ui-ease-*)`. |
| `src/dev/ranks/page.tsx` | Contact sheet: `?dev=1#ranks`, options `/844x390`, `/rm` (reduce motion), `/still`. |
| Tests | `avatar/test/serviceFrames.test.ts` (7), `ranks/test/rankBadge.test.tsx` (12). |

### The frames

Each frame is an ordinary entry in the frame table (same 120-unit ring, same cel rules: one shadow band, one
highlight, outlines in the fill's dark, interior lines dropped at low detail). Each has a crest on the top
band and a seat on the bottom band where the badge sits, both made of the army's own material:

| id | Army | Ring | Crest | Seat |
|---|---|---|---|---|
| `tusk` | Stone | rawhide with sinew wraps, knucklebone corners | two ivory tusks on a rawhide knot | flat stone with moss |
| `crest` | Hellas | bronze with a running key | horsehair crest in its holder | bronze boss |
| `helm` | Medieval | oak with iron straps and nails | great helm on azure mantling | azure heater shield |
| `gorget` | Musket | dark wood with brass edging and braid | bicorne with lace, tassels and cockade | brass gorget on green rosettes |
| `red_tab` | Great War | riveted steel plate with gussets | Brodie helmet | collar tab with brass buttons |
| `wings` | Air force | olive canvas with rib tapes and grommets | wooden propeller | silver pilot wings |
| `pennant` | Sky navy | white ceramic with mint light strips (pulse) | flight helmet with visor | mint pennant on a staff |
| `planet` | Star fleet | violet-black with star rivets (twinkle) | ringed planet | comet |
| `admiralty` | Top (rank 40) | gold rope with stars (shimmer) | fouled anchor in a cartouche | amethyst in a gold setting |

Only the last three move, and only in the live picture, as the Codex frames do.

### The badges

The army gives the shape; the grade gives the number of marks; the marks always sit like the faces of a die
(one in the middle, two and three on the diagonal, four as a square, five as a square with a centre). The
mark shape stays the army's own: ochre dabs on a stretched hide, bronze studs on a boss, gold lozenges on an azure shield,
braid knots on a gorget, chevrons on a collar tab, sleeve stripes on a wing plate, light strips on a ceramic
hex, stars on a ringed planet. The top badge is a gold medallion with the fouled anchor under five stars.

![badges](img/ranks-art-badges.png)

![frames](img/ranks-art-frames.png)

### The moments

- **Promotion stamp** (Medium, about 1.6 s): the badge drops in with squash and settle, the marks tick in one
  by one, the army's material puffs out at the impact, a glint flashes and goes.
- **Call-up** (Medium, about 1.4 s): the old frame shakes and drops away, the new one slams on with a puff.
- **Rank 40** (Large, about 4.5 s): a slower stamp, gold rays turn behind the badge and fade, the five stars
  land one by one.
- **Reduce motion** keeps every count and replaces movement with fades: no puffs, no rays, the marks fade in
  one by one, the glint blinks once.

![moments](img/ranks-art-moments.png)

### Decisions and why

1. **Die faces for the marks.** Bars and chevrons stacked five high merged into one stripe at 16 px (the found
   card). Die faces read without counting up to five at every size. Two exceptions with a reason: the
   Medieval shield uses heraldry's "two and one" for three, and the air force stacks its sleeve stripes in a
   column, because stripes side by side read as a face.
2. **Shared geometry in `frameKit.ts`** so the service frames are drawn exactly like the Codex frames and are
   ordinary entries in the same table (the brief's "same pipeline"). Frames are code-drawn SVG in
   `ProfileArt.tsx`, not visual-manifest assets, so that is the pipeline used.
3. **The badge sits in a wrapper (`RankSeat`)**, not inside `Avatar.tsx`, so this branch does not touch the
   avatar component RANKS-CODE may edit. It keeps inside the plate, so no layout around the avatar changes.
4. **Seats are wider than the badge** so the frame still reads as its army when the badge covers the seat's
   middle.
5. **The Sky navy pennant is mint, not magenta.** Magenta falls in the violet range that means Epic, Cosmic,
   Dust and Aeon. Violet appears only on `planet` and `admiralty` (Star fleet and the top), enforced by a test.
6. **The anchor's cable drapes symmetrically.** A single S-shaped cable around the shank read as a "$" at
   small sizes. On the badge the cable is an interior line, so it drops out under 24 px.
7. **Contact sheet at `#ranks`**, not `#screens/ranks` as the design suggests, so this branch does not edit
   the screens dev page, which other packages own.
8. **No content or i18n changes.** The frame entries in `src/content` (`rank`, `released: false`), the frame
   names and the rank names are RANKS-CODE's. The badge takes its accessible name from the caller.
9. **Crests overlap tall hats.** The crest sits inside the 120 box (the plate clips anything outside), so a
   crown or helmet overlaps it. Every crest was enlarged until it still reads at Profile size with the
   tallest hats; at 32-44 px only the ring colour and seat carry the frame, which is enough there.

### For RANKS-CODE: how to wire it

- Frame on an avatar: `<Avatar ring="helm" frameColor={FRAME_COLORS.helm} … />` (as with Codex frames).
- Badge: `<RankSeat size={104} badge={badgeForRank(rank)} label={t('…rank name…, 13 of 40')}>{avatar}</RankSeat>`;
  on 32 px avatars it draws nothing.
- Promotion: pass `stamp="rank"` (or `"grand"` for rank 40) and bump `stampKey` to replay.
- Call-up: `<FrameSwap from="crest" to="helm" size={…}>{avatar drawn without ring}</FrameSwap>`.
- Rating: `<RatingGlyph size={…} />` beside the number.

### Future and Cosmic frames (item 15 merge)

`pennant` (white ceramic, mint light) and `planet` (violet-black, stars) stay separate as the brief asks. If
item 15 merges the two ages, the simplest path is one frame that keeps Planet's violet-black ring and star
rivets and takes Pennant's mint light strips as the inner trim, with the ringed-planet crest and the pennant
as the seat; the id would be `planet`, and `pennant` would be retired (or kept as a Codex-style cosmetic).
The badges would follow: the hex with light strips folds into the planet badge as its five marks. Ids stay
stable either way.

### Measurements

- Frame SVG size (live): 12-25 KB each; the Codex frames run 1.5-20 KB. Gorget is the largest (its braid).
- Badge SVG: 2-5 KB each.
- Checks: `npm run typecheck`, `npm run lint` clean; `npx vitest run src/ui/components` 173 passed.
- Screenshots reviewed at 1280x720 and 844x390 (still, live, reduce motion, timed frames of the moments).

### Not done

- Sounds for the moments (out of scope).
- Wiring into Profile, VS, Result and the found card (RANKS-CODE).

### Questions

None blocking.

## Phase 1, round 1: FIX from REVIEW-3

1. **Stone badge read as a cookie.** Redrawn as a hide stretched to dry: neck point and four leg points with
   lacing holes and thongs (full detail only), a dark hair-side rim around a pale scraped flesh side, and the
   marks as finger dabs of red ochre (a round head dragged into a tail) in place of round chips. Checked at
   16, 24 and 42 px next to the Bronze boss: no round silhouette left.
2. **Medieval and Industrial badges were the same red pointed shape at 16 px.** The Medieval shield's field
   is now azure (`#28508f`, a deep heraldic blue, far from the team blue `#2F7DF6` in value and saturation);
   the Great War tab keeps its red. The Helm frame follows its badge: its seat shield and the helm's mantling
   are azure too, so frame and badge stay one set. Checked the rows side by side at 16 px.

The note on crests overlapping tall hats (decision 9) is left for the owner check, as the review says. The
public API (`RankBadge`, `RankSeat`, `FrameSwap`, `badgeForRank`, `badgeSizeFor`, `RatingGlyph`, the frame
ids and `FRAME_COLORS`) is unchanged.

![badges after round 1](img/ranks-art-badges.png)
