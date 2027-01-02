> **Closed (2027-01-02, R6-LEFTOVERS).** Item 1: a carried first-seen caption waits for its family's event or the match's first clash (`SignatureCaptions` in `src/tutorial/hints.ts`, tests in `src/tutorial/test/sigCaptions.test.ts`; merged with R6-LEFTOVERS push 4). Item 2: the turret hint names a ranged troop that outranges the turret, else says how to attack it (pushes 4 and 5).

# Request from DROP1-RECHECK (R4-PREP round 2): two things the reviewer saw on screen

To: the owner of `src/tutorial` and its strings (the orchestrator assigns). Source: `docs/reviews/r4-prep-r1.md` on
`rev-r4-prep` ("In the browser with drop 1 on"). Neither is a small change, so neither is made on drop1-recheck.

1. **The Stagger caption shows 7 s into match 2, before any fight** (drop 1 on). It is a caption carried over from
   match 1, and R2F made a carried caption wait until its family is on screen (PLAN 10.9, UI S3-6): a Bonker in view is
   enough. A fix is a rule change in the first-seen captions (a carried caption waits for its family's event, or for the
   first clash), with tests in `src/tutorial/test/sigCaptions.test.ts`. Drop-1 only (behind the switch).
2. **"Their turret shreds melee. Try Pebblers." points at the Longbowman in the Medieval Age** (older, live today). The
   hint (`tutorial.hint.turretShredsMelee`, `src/tutorial/scripts.ts:491`, target `card1`) names the Stone card while its
   arrow points at whatever card sits in slot 1. The name should be the card it points at ("Try {card}.", filled from
   the slot), which also means a new voice line for the narration (`src/audio/voice.gen.ts` holds the recorded text) and
   the copy guide's check of the new wording.
