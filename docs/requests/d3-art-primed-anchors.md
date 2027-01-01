# Request: the primed glint reads ART-3's measured anchors (ART-3 to VIEW-3 / the orchestrator)

**From:** ART-3 (`d3-art`), PLAN-3 §6.9 milestone W3 ("a new `anchorsLu.primed` exported from Blender").
**To:** VIEW-3, or the orchestrator, who applies it (`src/render/signatureFeel.ts` is VIEW's file).
**Status:** applied by ART-3 in push 2 (route 1, the orchestrator's answer of 2026-12-26): the generator writes
`src/render/primedAnchors.gen.ts` and `signatureFeel.ts` reads it as `PRIMED_ANCHORS`. The per-frame anchors of every clip
are in `art/blender/primed_anchors.gen.json`. The text below is the proposal as filed.

## Why a request and not a data drop

The brief asked for the switch to be "a data change VIEW supports". VIEW's glint reads a hand-placed table inside its own
file (`PRIMED_ANCHORS`, signatureFeel.ts ~line 2085) and nothing else, so no data ART-3 owns can reach it. The smallest
change is for VIEW to read ART-3's generated table in place of its own. I kept the generated file in the exact form of
VIEW's table (from the view's hit centre, shares of the body height measured from the head anchor, x along the drawn
facing, y up), so the swap is one import and one lookup.

## The measured anchors (rig at rest, the idle's first frame)

| Card | Point on the rig | ART-3 | VIEW's table now |
|---|---|---|---|
| `dive_bomber` | the bomb under the belly | [0.055, -0.305] | [0.04, -0.2] |
| `star_fighter` | the nose guns, behind the muzzle | [0.366, -0.068] | [0.34, -0.02] |
| `emp_saboteur` | the hub of the backpack coil | [-0.22, 0.291] | [-0.24, 0.26] |
| `chrono_titan` | the hub of the clock halo behind its shoulders | [-0.144, 0.209] | [0.08, 0.12] |
| `gravity_sage` | the orb it holds out (its pulse's source) | [0.081, 0.106] | [0.36, 0.56] |
| skin `chrono_titan@grandfather_clock` | the hub of its ivory halo | [-0.144, 0.209] | (the card's row) |

Two rows move a lot, both on purpose:

- **Sky Hermit**: VIEW's point [0.36, 0.56] lies in empty air in front of the head on the rig's frames (checked by drawing
  both points on the idle, ready and attack frames). The Sky Hermit holds no staff tip there; its orb is held at the belly,
  and the orb is where its pulse comes from, so the glint belongs on it.
- **Clock Titan**: VIEW's comment says "the chest dial". On the rig the dial is edge-on and behind the blade in every frame
  of the idle and the walk, so a glint there reads as sitting on the blade. The halo hub behind the shoulders is the
  Titan's clock face and is clear of the body in every clip.

## The change (VIEW's file)

`render` may not import from `visuals` (eslint.config.js: `render` reaches only `contracts` and `core`), so VIEW cannot
import `src/visuals/primedAnchors.gen.ts` as it stands. Two routes; I recommend the first:

1. **The generator writes the table under `src/render/`**, as VIEW's own `hardlightScreens.ts` is generated from the art
   there. On VIEW's go-ahead I change one constant in `art/blender/primed_anchors.py` (`OUT_TS`) to
   `src/render/primedAnchors.gen.ts`, regenerate, and delete the `visuals` copy. VIEW then changes two lines:

   ```ts
   // src/render/signatureFeel.ts
   import { PRIMED_ANCHORS_ART } from './primedAnchors.gen';

   // replaces the hand-placed table; the export stays for the tests that read it
   export const PRIMED_ANCHORS: Readonly<Record<string, readonly [x: number, y: number]>> = PRIMED_ANCHORS_ART;
   ```

2. **The art provider exposes it** (`ArtProvider.primedAnchor(cardId)` in `contracts`, answered by `visuals` from the
   generated file). Cleaner for swappable art, but it touches the contract, so it is a bigger change.

The skin table (`PRIMED_SKIN_ANCHORS_ART`) only matters if VIEW keys the glint by skin. Today it keys by card id, and the
Grandfather Clock's halo hub is the Clock Titan's own point, so the card row already serves the skin.

## The Lite static glint sprite

PLAN-3 also lists "the Lite static glint sprites". VIEW already draws the glint as a code-made part (`fx.sig.p.primed`)
that holds still in Lite, so a PNG would duplicate it. I made none. If the reviewer wants a painted sprite, I will add one.

## How it was checked

- `python3 art/blender/primed_anchors.py --check` re-probes every rig and fails if the generated files differ.
- The points were drawn on the idle, ready and attack frames of each card (rig probe without Cycles) and sit on the bomb,
  the guns, the coil, the halo hub and the orb in every frame.
