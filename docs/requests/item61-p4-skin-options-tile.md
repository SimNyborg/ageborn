**Done (ITEM61-WRAP, 2026-12-28):** each owned skin option's button carries `data-tile`; desktop Card detail counts 4 chrome (was 6) and `simple-army.spec.ts` caps it at 4 on both sizes.

# Request from item 61 P4: mark Card detail's skin options as tiles

**To:** the owner of `src/ui/screens/shared/SkinPicker.tsx` (`SkinOptions`).

The item 61 plan counts skins as content tiles, not chrome. On desktop Card detail the two skin options beside the
stage carry no `data-tile`, so `tests/e2e/controls.ts` counts them as chrome (6 at rest instead of 4; review of
item61-p4, nit 5). Please add `data-tile=""` to each skin option's own button (as the Album's skin tile and the
Customize items have). P4 then tightens `tests/e2e/simple-army.spec.ts` from 6 to 4 (or 5) at 1280x720.
