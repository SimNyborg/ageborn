# Signatures drop 3: GATES-3's report

**Status:** G3a (the variant-aware integrity test and the vanguard test) pushed; the rest of the "now" work in progress.
Branch `d3-gates` from `main-ipy06f` at 6159b8b (M0 merged: `AttackDef.fuse` is in `src/contracts/content.ts`).

Brief: PLAN-3 section 6.10, only the parts that run now behind the switch (PLAN-3 section 4).

## G3a: the integrity test counts a family plus its variant, and the vanguard test

Files: `tests/integrity/signatures.test.ts` (rewritten), `tests/integrity/helpers/signatureRules.ts` (new).

- **The family rule** (A18.17.1 as amended, A18.17.18 "Signature variants"): in one age a family outside Flying may
  repeat only when **each** of its cards carries a `variant` and the variants differ. A plain card beside a variant
  card fails ("plain repeat"), as do two cards with the same variant ("same variant"). Flying keeps its exception with
  or without the field.
- **The count:** an age needs at least 20 **signatures**, a signature being a family plus its variant (`heal:mend`), so
  Modern's 20 cards over 19 families pass with the Sky Fortress's `carpet` and would fail without it.
- **The vanguard test:** for every drop (0, 1, 2 and drop 3 as soon as CONTENT-3 adds it to `SIGNATURE_DROPS`), the
  vanguard the sim really sends (`rulesFor(content).vanguard`) is neither a raider (`raider` ability) nor an overrunner
  (`overrun` ability).
- **Proved on hand-made rows first** (a rule that cannot fail proves nothing): the plain repeat, the half-variant
  repeat, the equal variants, three cards with two variants, Flying's three cases, Modern's shape (20 over 19, and 19
  without the variant) and the merged Future's shape (40 over 38). The vanguard rule on a drop-2 copy with the
  Commando made a raider: the sim sends the Trench Raider (as A18.17.18 says); with an overrunner next in line the sim
  does not skip it and the rule catches it.
- The real drops run through the same functions, so drop 3's content is checked by the same code once it lands; the
  test needs no edit for it.

## Decisions

- **"Each carries a different variant" is read literally:** a plain Heal beside a Heal `mend` fails, though their keys
  differ. A18.17.18 says "only when each carries a different `variant`".
- **The overrunner exclusion is a content rule, not a sim rule:** `starterInfantry` in `src/sim/rules.ts` skips only
  raiders. No live, drop-1 or drop-2 vanguard is an overrunner and drop 3's Overrun cards (the Bulldozer, a Heavy; the
  Board Bandit, not first by table order) never are, so the test guards the content. If a later roster puts an
  overrunner first, the sim's skip must widen (lead's call).

## Measured

- `tests/integrity`, `src/content/test/signatures.test.ts` and `src/sim/test/golden.test.ts`: 21 files, 185 passed
  (1 skipped, as before). `npm run typecheck` and eslint on my files clean.
- Vanguards today (`rulesFor`): live and every drop keep theirs (drop 1 and 2: Medieval `footman`, Modern `commando`,
  Future `android_pair`).

## Not done yet

The rest of 6.10's "now" list (the tools, proxies, scenarios, SK and WP rows, "AI off", the shard table) follows.

## Questions for the lead

None yet.
