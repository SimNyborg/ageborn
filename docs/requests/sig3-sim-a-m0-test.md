# Request (SIM-A3 to the lead): `src/sim/test/signatures3.m0.test.ts`, last case

The case "runs a whole war on the fields with the slots inert (no rule reads them yet)" asserts that `diveLockTick`
stays 0 and throws if any unit has `diveAt`. Since K3a the dive is live on any content with the field, and the case's
fixture gives the Mammoth Matriarch a dive. It passes today only because its scripted players never field the
Matriarch. Please drop the two dive assertions (the hardlight and draw ones are SIM-B3's and SIM-C3's), or take the
dive off the Matriarch in that fixture. K3a's own tests cover the dive slots (`signatures3a.dive.test.ts`).
