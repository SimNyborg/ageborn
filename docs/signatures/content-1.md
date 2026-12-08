# Track SIG-CONTENT, job 1: the drop-1 content behind its release switch, and its strings (queue items 51 and 52)

On 2026-12-08 the owner approved the signatures design and drop 1: Stone, Bronze and Medieval with the Legion. You
make drop 1's content: the release switch that keeps it out of the live game, the schema for the new fields, the
rows of the 60 cards, the Legion and the War Hound as data, the formation table, the meta tables they touch, the
strings, and the drop-1 counter matrix.

Read first: `docs/signatures/PLAN.md` (all of it: rules, ownership, interfaces), `docs/DESIGN.md` A18.17 (the
spec: A18.17.3 rules, A18.17.5 formations, A18.17.6 the Legion, A18.17.7 the roster, A18.17.9 strings, A18.17.13 the
switch) and B15.3 (the contracts), `docs/design-history/item51-signatures.md` sections 7.1-7.3 and 8.1 (flavour and
the "Works with" column), `item45-testudo.md` 5.2, 6.2 and 6.3, `CLAUDE.md`, `docs/art-round/COMMON.md` sections 0, 2
and 3. Then the code you change: `src/content/{compile,index,schema,types,util,release,gate,rosterShape,album,
cardArena,generals}.ts`, `src/content/raw/{index,types,stone,bronze,medieval,economy}.ts`, `tools/counters.ts`.

- **Worktree:** `S/wt-sig-content` (branch `sig-content`, at `main-ipy06f` with the lead's 8ee0b2c).
- **Ports:** 8188-8190. **Scratch:** `S/sig-content/`. **Lock tag:** `SIGC`.
- **Report:** `docs/signatures/reports/content.md` (`git add -f`).
- **You own** (PLAN section 3): `src/content/raw/signatures/**` (new), in `src/content/`: `schema.ts`, `compile.ts`,
  `index.ts`, `types.ts`, `util.ts`, `release.ts`, `rosterShape.ts`, `album.ts`, `cardArena.ts`, `generals.ts`,
  `test/signatures*.test.ts`, `generated/counters.sig1.json`; `tools/counters.ts`; `src/i18n/content.en.json`.

## The rule above all

**The live content must not change.** `content` (the default export) stays the same object built from the same
inputs, with the same `content.hash`; the live rows in `src/content/raw/<age>.ts` and the live strings keep their
text. Everything of drop 1 goes into the overlay. Write a test that pins the live hash (record today's value) and
keep it green on every commit, with `src/sim/test/golden.test.ts`.

## Tasks, in order

### C1. The switch (first; within about half a day)

1. `src/content/raw/signatures/index.ts`: `export const LIVE_SIGNATURE_DROP = 0`; the overlay type (per drop: unit
   patches by id as shallow merges where an array field replaces the whole array, new unit rows, economy patches
   such as `formation.links`, meta-table patches: General plans, the roster shape, the album, the arena gating);
   `applySignatures(raw, meta, drop)` returning patched copies (never mutating the inputs); an empty drop-1 overlay
   module (`drop1.ts`) to fill in C3.
2. `src/content/index.ts`: `contentFor({ signatures: number })`, compiled once per drop and frozen;
   `contentFor({ signatures: LIVE_SIGNATURE_DROP })` returns `content` itself. For a drop above the live one, the
   counter file is `generated/counters.sig<drop>.json` when it exists, else the live one.
3. Tests: the live hash pinned; `contentFor({ signatures: 0 }) === content`; an overlay patch reaches the compiled
   drop-1 content; the input tables are not mutated.
4. Commit, then message the orchestrator: GATES, AI and UI code against `contentFor`.

### C2. The schema and the compiler

- `schema.ts`: `AttackSchema` gains `shove`, `shatter`, `aim`, `coverPass`; `AbilitySchema` gains `cover`, `hardened`,
  `raider`, `testudo`, the Momentum fields on `firstHitBonus`, `statuses` on `periodicShieldAura` (its `shield`
  becomes non-negative); `UnitSchema` gains `formation`, `signature` and squads of 4; the formation `links` table.
  Semantic checks: a squad of 4 needs cost and pop divisible by 4; a `signature`'s counters exist and share the
  card's age; its keys exist in `content.en.json`; a testudo's `linkLu` < its `openLu`; every time ≥ one tick;
  `cover` and `testudo` `stops` non-empty; no two cards of one age share a family (Flying excepted, A18.17.1).
- `util.ts`: `stripPresentation` also drops `signature` and `aim` (presentation; pre-approved by the lead).
- `rosterShape.ts`, `album.ts`, `cardArena.ts`: read their drop-1 patches (Bronze 8 / 6 / 5 / 2, the Legion as album
  No. 321, arena E) only through the overlay.
- Run the schema on both `content` and `contentFor({ signatures: 1 })` in your tests.

### C3. The rows (DESIGN A18.17.7)

Write `src/content/raw/signatures/drop1.ts` (split per age if it reads better): for every card of Stone, Bronze and
Medieval, its signature patch from the roster table, with today's numbers where the table says so and the
starting numbers of A18.17.3 and A18.17.6 elsewhere:

- every card: `signature` (`family`, `strongKey` `card.<id>.strong`, `weakKey` `card.<id>.weak`, `counters` = the
  "Weak vs" ids), `descKey` `card.<id>.sig.desc` where the card text changes, `formation` where the table gives a role;
- the changed mechanics: Momentum (Tuskback, War Chariot, Destrier Knight: `runUpLu` 120, `chargeSpeedBp` 5,000);
  Cover (Hide Shield, Shield Bearer, Footman: their `resist` replaced by `cover`); Hardened (Woolly Rhino 5, War
  Elephant 6: their cleave removed); Shatter (Boulder Hurler, Flailman: Flailman's cleave removed); Shove (Bonker,
  Hoplite: Hoplite's first-hit bonus removed); Aimed Shot (Belly Bowman, Crossbowman: `windupPct` 70, `aim`); Raider
  (Torch Runner, Thracian Raider, Brigand with `plunderGold` 3); War Cry (Elk Chieftain: aura and first-hit bonus
  replaced; Aulos Piper: speed aura replaced; Herald: its shields, as the family); siege range (Scorpion with
  `coverPass`, Mangonel); the Bolas Thrower's and the Longbowman's Snag; the Ursa Paladin's roar (`timeStop` with
  `frozen: false`, its shield roar removed: take the Cave Bear's daze as the model for radius); the Minotaur's
  first-hit charge removed; the War Hound's `pounce` (search 150, cooldown 10 s, first bite ×1.5) and `beast` role;
  the Cave Pup's `beast` role;
- the Legion (A18.17.6): a new Bronze Epic row (`legion`, squad 4, the numbers there, `released: false` until its
  art and sounds ship, `visualId` `unit.legion`);
- `economy.formation.links`: `linkLu` 48, `shieldWall { min 2, behindLu 100, bp 3,500 }`, `phalanx { damageBp 2,500 }`,
  `wedge { min 2, behindBp 5,000, extraKnockbackLu 20 }`, `pack { min 3, speedBp 1,500, attackSpeedBp 1,500 }`; no
  `firingLine` or `square` (drop 2).
- The General plans of A18.17.11 (Kettle and Rook take the Legion), as overlay patches.

A held-back raider (A18.17.12) is a one-line change in this file: its patch loses the `raider` ability. Keep the
three raider patches easy to find and say so in a comment.

### C4. The strings (`src/i18n/content.en.json`)

- `card.<id>.sig.desc`: the card text of A18.17.7 (one plain line, English; Danish comes in v1.1).
- `card.<id>.strong` and `card.<id>.weak`: one short sentence each, from the "Strong vs" and "Weak vs" columns, naming
  the counter cards by their display names ("Weak: Spear Hunter (braced) and slows such as the Bolas Thrower.").
- `kw.<family>.name` and `kw.<family>.rule` for every family a drop-1 card uses, `formation.<kind>.name` and
  `formation.<kind>.rule` for the five drop-1 formations, `card.legion.name` and `card.legion.desc`, and the Bronze
  lore line as a new key the overlay points to.
- Plain words, no jargon, no numbers the player cannot see; follow `docs/ui-principles-short.md`. Keep each line short
  enough for the card detail on a phone (844 × 390).

### C5. The drop-1 counter matrix

`tools/counters.ts --signatures 1` writes `src/content/generated/counters.sig1.json` from `contentFor({ signatures:
1 })` (its input hash names the drop). Regenerate it after each SIM milestone that changes a kind (M1, M2, M3) and
after each tuning pass. Run it through `S/bin/quiet.sh SIGC 10 "counters sig1"`. Before SIM's kinds land, the matrix
shows today's behaviour for the changed cards: say so in your report.

## Done means

- The live content, its hash and goldens 01-17 unchanged; typecheck and lint green on your paths; your tests green.
- `contentFor({ signatures: 1 })` validates, holds all 60 cards with a signature, the Legion and the War Hound, the
  formation table and the meta patches, and every key it names exists.
- Your report lists every card's patch in one line, the numbers you chose where the design gives a range, and open
  questions for the lead.

Commit at least every 45 minutes; message the orchestrator at C1, C3 and C4 (and hourly). Your final answer: short,
with the commits.
