# Request: hand the Mint view its Blender sheet (MINT-ART → owner of src/visuals/provider.ts)

**From:** MINT-ART (cloud builder, branch `mint-art`)
**File:** `src/visuals/provider.ts`, `createFort`, the Mint branch (about ten lines)
**Status:** applied on `mint-art` as its own commit so the branch stays green; accept it, or drop the commit and apply your own version.

## Why

The Mints now have Blender sheets (`public/art/forts/<age>/<id>.*`). `forts.ts` gives a sheet Mint an atlas def whose source is `art/forts/<age>/<id>.json`, the same shape as every other fort sheet, so the per-age preload, the match holds and the card portraits already pick it up. But `createFort` built `MintFortView` without the fort sheet atlas, so the view could never find its frames and always drew the code stand-in.

## The change

In the Mint branch of `createFort`:

1. For an atlas def with a fort source, take the sheet url the same way the plain fort branch does (`fortSheetUrl`, respecting `force`), and `retain` it in `this.forts` while the view lives.
2. Count a fallback when the sheet is not loaded yet (same counters as the fort branch).
3. Pass `sheets: this.forts`, `source: url`, the age from the sheet when the def is not procedural, and `onDestroy` to release the hold.

`MintFortView` attaches the sheet when it is in the atlas and otherwise keeps the code drawing, so procedural Mints (and a missing sheet) behave exactly as before. No sim, content, golden or save change.

## Test

`src/visuals/test/mintSheets.test.ts` ("the provider hands the view its sheet source") covers it.
