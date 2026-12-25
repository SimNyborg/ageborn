# Signatures drop 3: UI-3's report (chips, glyphs, captions, card detail, showcase)

**Status:** phase 1 (chips, glyphs, the Collection filter) pushed; phases 2-4 under way. Branch `d3-ui` from
`main-ipy06f` at 6159b8b (M0 merged). Brief: PLAN-3 6.8, the "now, behind the switch" part (section 4).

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
| Dive | a winged arrow pointing down (any app's "download") | a plane seen from above, nose down in its dive with a gold spinner, over the gold shadow it marks on the ground (the strike lands on the mark) |
| Heal `repair` (new) | | a gold spanner on a gear (the Repair Drone treats machines only) |
| Heal `mend` (new) | | the Heal heart held in a curling gold tendril with a leaf (the Tendril Nurse; living troops only) |
| Summon `decoys` (new) | | a solid soldier, and in front of it a hologram Stand-In with scan lines on its gold projector disc |
| Summon `brood` (new) | | a clutch of three eggs, the front one cracking with gold light inside (the Swarm Matron's Swarmlings) |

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

## Decisions

- **A variant chip has its own glyph**, not the family's: the chip exists to tell two cards of one age apart, and two
  identical hearts side by side would not.
- **`variant` absent, not null,** on plain chips: the chips of every drop-1 and drop-2 card stay the same object.
- **The filter key is a string** (`heal.repair`), not a pair, so the album's state, test ids (`dex-kw-heal.repair`) and
  sort stay as simple as before.

## Requests

- `docs/requests/sig3-ui-variant-keys.md` to CONTENT-3: `signatureStringKeys` should list the variant keys (a proposed
  diff for `keys.ts` and `drops.ts`), and the `kw.fuse`, `kw.dive` and four variant strings are CONTENT-3's.

## Not done yet (this push)

- Phase 2: the five first-seen captions. Phase 3: the Info preview beats on scripted streams. Phase 4: screenshots at
  844 x 390 and 1280 x 720 on a drop-3 preview.
- Waiting on others: Modern on the real sim (K3a, K3b, C3a); the Future's checks (C3b, item 15's `ArtAge`); the War
  Path teaching nodes (a dev patch for the switch-on commit).
