# Request: the keyword chips in the tray's long-press tip (SIG-UI, signatures drop 1)

**From:** Track SIG-UI (`docs/signatures/ui-1.md` task 2: "the family name and its glyph ... next to the class chip on the
card detail, the tray's long-press tip and the Collection"). **File:** `src/ui/hud/Tray.tsx` (not in SIG-UI's paths).
**Status:** asks the orchestrator to approve this exact diff; SIG-UI applies it in its own commit once approved.

The chip components live in SIG-UI's `src/ui/components/` (`KeywordChip.tsx`, `keyword.ts`). `unitKeywords` returns null
for every live card (no `signature`, no `formation` role until the switch-on, A18.17.13), and `KeywordRow` renders
nothing for null, so the live tray tip does not change. On drop-1 content the tip shows the keyword chip (and "Forms:
..." for a formation role) as still labels under the class line, inside the 232 px tip (the row wraps).

```diff
--- a/src/ui/hud/Tray.tsx
+++ b/src/ui/hud/Tray.tsx
@@
 import { ClassIcon, CLASS_NAME_KEY } from '../components/ClassIcon';
+import { unitKeywords } from '../components/keyword';
+import { KeywordRow } from '../components/KeywordChip';
 import { animate, ease, reducedMotion, scaleOf } from '../components/motion';
@@ function CardInfo(
       <div class="hud-card-info-role" data-testid="hud-info-class">
         {c.t(CLASS_NAME_KEY[klass])}
         {isLegendaryUnit(def) ? <span class="hud-card-info-legendary">{c.t(CLASS_NAME_KEY.legendary)}</span> : null}
       </div>
+      <KeywordRow keywords={unitKeywords(c.config.content, def)} size="sm" still testid="hud-info-kw" />
       <div class="hud-card-info-desc">{c.t(def.descKey)}</div>
```
