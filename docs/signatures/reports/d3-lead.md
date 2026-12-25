# Signatures drop 3: the lead's report (M0 and I15)

**Status:** phase 1 (the contracts) done; phases 2-4 in progress. Branch `d3-lead` from `main-ipy06f` at 3cbcaf8.

Brief: PLAN-3 section 6.1 items 1-4 (M0 and the I15 proposal). SIM-A3, SIM-B3, CONTENT-3, GATES-3, AI-3, VIEW-3 and
UI-3 start from the merged M0.

## Phase 1: the contracts (types only)

DESIGN B15.5 lists them; A18.17.18 "Contracts" and `item15-samurai-age.md` B15.5 are the source.
- `ids.ts`: `PendingAgeId` (`'shogun'`), `PendingGeneralId` (`'angler'`).
- `content.ts`: `AttackDef.fuse`, `AttackDef.volleyStepLu`; `AbilityDef` `dive` (with `escortLu?`, new type
  `DiveShape`) and `draw`; `cover.hardlight`, `emp.hardlightOffMs`, `heal.tags`, `timeStop.statuses`;
  `SignatureFamily` `draw`; `SignatureDef.variant`, `SignatureDef.primed`.
- `sim.ts`: `UnitState.coverOffUntil`, `diveReadyTick`, `diveAt`, `draw` (`DrawState`, `DrawPhase`);
  `SideState.diveLockTick`.
- `events.ts`: `fuse`, `dive`, `hardlight`, `primed`, `drawCaught`, `drawSheathe`, `drawReady`; `attackStarted.draw`,
  `hit.draw`.
- `observation.ts`: `units[].fuse`, `diving`, `coverOff`, `primed`, `ready`.
- The event mapper's no-op cases (phase 3's code) landed in this commit, because the mapper's exhaustive `never`
  check does not compile without them.

No change to commands, `ReplayDoc`, `SideConfig` or `SaveDoc`: **no save version is needed** (the save is unchanged).
`SIM_VERSION` stays.

## Decisions (also in `docs/decisions.md`, "Signatures drop 3 (LEAD, M0)")

- `WINDOW_XP_8` is a content value, not a type: it lands with the Samurai's content work in
  `src/content/raw/economy.ts`.
- `drawCaught { id, by }` (not `unit`), as every unit event names its unit `id`.
- `units[].ready`, `coverOff` and `primed` are `true` or absent; `diving.p` is milli-lu in the observer's frame, like
  the unit's own `p`.
- **A hunk outside the lead's paths:** `SignatureFamily` `draw` makes the complete glyph table fail to compile, so the
  lead drew a `draw` glyph in `src/core/keywordGlyphs.ts` (UI's file) and moved `src/render/test/signaturesGlyphs.test.ts`'s
  family count 46 → 47 (VIEW's file). Checked at 96 px and 24 px beside Frenzy, Cleave, Fuse, Dive, Stagger and
  Momentum: it reads as a sheathed sword with a line of blade at the mouth and a glint. The Samurai's UI track owns it
  from here.
- Hash tags: drop 3 −81 `coverOffUntil`, −82 `diveReadyTick`, −83 `diveAt`, −84 `diveLockTick`, −85 reserved for
  SIM-A3's pending delayed impacts, −86 to −89 free by request; the Samurai −91 `draw`, −92 and −93 free.

## Measured

- `tsc` on both configs clean; `src/contracts` and `src/render` tests green (946).

## Not done yet

Phases 2-4.
