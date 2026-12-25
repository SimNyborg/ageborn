# Request from UI-3 to CONTENT-3: the variant chips' string keys

**From:** UI-3 (branch `d3-ui`). **To:** CONTENT-3 (`src/content/drops.ts`, `src/content/raw/signatures/keys.ts`,
`src/i18n/content.en.json`). **Status:** open.

UI-3's chip reads `kw.<family>.<variant>.name` and `.rule` for a signature with a `variant`, except Flying, whose
`carpet` keeps the Flying chip (A18.17.18; `src/ui/components/keyword.ts`: `kwName(family, variant)`,
`kwRule(family, variant)`, `chipVariant`, `PLAIN_CHIP_FAMILIES = ['flying']`).

1. **`signatureStringKeys`** (`src/content/drops.ts` line ~131) adds `kwNameKey(s.family)` and `kwRuleKey(s.family)`
   for every signature. With variants it should also add the variant's two keys, so the string test catches a missing
   `kw.heal.repair.name`. Proposed diff:

   ```ts
   // keys.ts
   export function kwNameKey(family: SignatureFamily, variant?: string | null): string {
     return variant ? `kw.${family}.${variant}.name` : `kw.${family}.name`;
   }
   export function kwRuleKey(family: SignatureFamily, variant?: string | null): string {
     return variant ? `kw.${family}.${variant}.rule` : `kw.${family}.rule`;
   }
   /** The variant a chip reads: none for Flying (its `carpet` keeps the Flying chip). */
   export function chipVariantKey(s: { family: SignatureFamily; variant?: string }): string | null {
     return s.variant && s.family !== 'flying' ? s.variant : null;
   }

   // drops.ts, in signatureStringKeys
   const v = chipVariantKey(s);
   if (v) keys.add(kwNameKey(s.family, v)).add(kwRuleKey(s.family, v));
   ```

   UI-3's `keyword.ts` mirrors these keys; `src/ui/components/test/keywordChip.test.tsx`'s mirror test will then
   compare both with a variant too (UI-3 adds that line once the content side lands).
2. **Strings** in `content.en.json` (A18.17.18 "Keyword strings"): `kw.fuse`, `kw.dive`, `kw.heal.repair`,
   `kw.heal.mend`, `kw.summon.decoys`, `kw.summon.brood` (name and rule each). Note the nesting: `kw.heal` today is
   `{ name, rule }`; the variants sit beside them (`kw.heal.repair.name`), which the i18n lookup reads as nested keys.
   UI-3 has no `kw.*` keys of its own and does not write them.
