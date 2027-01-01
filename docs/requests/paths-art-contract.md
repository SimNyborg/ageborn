# Request (PATHS-ART): two optional parts for the Council marks in the art contract

From PATHS-ART (item 12 P3) to the owners of `src/contracts/art.ts` and `src/visuals/provider.ts` (mint-art). Types
only; no behaviour changes, and nothing live (the marks exist only on content with paths, `LIVE_UPGRADE_PATHS` off).

1. `src/contracts/art.ts`, `CouncilMarksView`: add `setAge?(age: AgeId | PendingAgeId): void;` ("the age whose look
   the marks take; redrawn when it changes").
2. `src/contracts/art.ts`, `ArtProvider.createCouncilMarks`: widen `kind` to `'unit' | 'turret' | 'base'` ("`base`:
   a base's wall courses, `base.walls.<1|2>`").
3. `src/visuals/provider.ts:1514`: the same `kind` union in `createCouncilMarks`' parameter type. Its body already
   passes the kind to `new CouncilMarks(o.kind, ...)` and returns the instance, which has `setAge`.

Until then `src/render/councilMarks.ts` reaches both through a local type (`AgedMarks`, `CreateMarks`) and works with
today's provider, because the provider passes the kind through untouched. After the change that cast can go.
