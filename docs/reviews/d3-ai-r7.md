FIX (d3-ai 7838e5b09f7e1cbb672087c43c0919e12dcc8395; the head `105768d8` only adds the report's READY line)

# AI-3 round 7: the bots' drop-3 rules on the real Future

Reviewer REV-DEPTH-B, 2027-01-02. One S1: on fresh seeds the Epic ask costs the bot wins, so the shipped drop-3 AI is
worse than the AI off in `w1.future`. One S2 in the same rule. Parity, the removals, the strike weight and the tests
hold.

## How I checked

- Trial merge of `7838e5b0` with `origin/main-ipy06f` `b2219598`: clean. `tsc --noEmit` pass, `eslint src tools tests`
  clean, `vitest run src/ai tools/test tests/integrity src/sim src/content/test/signatures.live.test.ts`: 191 files,
  2,207 passed, 1 skipped (the identity rows and the goldens included).
- The report's round 7 probe (appendix, `probe7`), unchanged except for one env `SEEDBASE`, so the round robin can
  start on seeds nobody used: 9 Generals, each ordered pair, tier VII, `w1.future`, the on side alternating. I ran it
  on the merge and on `7838e5b0` alone (identical results), and on `86d38206` (before the removals) for item 3.

## (1) Live, drop 1 and drop 2: untouched

The same 36 seeded bot-vs-bot matches as my earlier reviews (live, drop 1, drop 2 × Short, Standard, Full) hash the
same on the merge as on main `b2219598`. The end hash covers every command, so the matches agree command by command.
The 7 identity rows and the goldens pass.

## (5) The win flips on fresh seeds: the AI with its rules on is worse, and the Epic ask is why

Round robin, 72 matches a seed set, paired against the AI-off arm on the same seeds:

| Arm (on side vs AI off) | Seeds | On side | Off mirror | Flips to / against | p (sign test) |
|---|---|---|---|---|---|
| **All rules (the shipped AI)** | 5 fresh sets, 30000-34000 (360) | **41.7%** | 47.8% | **+24 / −46** | 0.012 |
| All rules | the builder's sets, 7000-9000 (216) | 49.5% | 49.3% | +21 / −21 | 1.0 |
| **The Epic ask alone** | the same 5 fresh sets (360) | **40.7%** | 47.8% | **+19 / −45** | |
| The Epic ask alone | 8 fresh sets, 30000-34000 and 40000-42000 (576) | | | **+39 / −64** | 0.018 |
| Every rule but the ask | the same 5 fresh sets (360) | **49.2%** | 47.8% | +10 / −4 | |

By set, the ask alone reads +3/−8, +2/−11, +6/−10, +3/−8, +5/−8, +5/−6, +6/−11, +9/−2: seven of eight sets go
against it. Pooled with the report's 144 (13/16), the shipped AI reads **37 against 62, p = 0.015**. The report's
"no measurable cost" came from seed sets that happen to be neutral: I reproduce them (ask +18/−19, all +21/−21 on
7000-9000). Fresh sets say otherwise, and every rule but the ask is neutral or better. The ask makes the bot save for
and field an Epic whose duel value against the Future's troops is low (the report's own cells: 0 to 0.16), and that
costs matches. The kept rules do not.

## (2) The Epic ask

- **Does what it says:** yes. It raises the EMP Saboteur from 11 to 63 trains in 72 matches and makes the Sky Hermit and
  the Dive Bomber appear. I reproduce the EMP, pulse and mark counts on my seeds.
- **Starving the bot:** the saving part is bounded. The goal clears as soon as the gold covers the card (`brain.ts`
  line 931), and it lapses with an enemy within 300 lu of the gate or all-in. But see S2-1: the train bonus outlives
  those checks.
- **A full queue** skips the train before scoring, so nothing breaks. **A full army:** the card cannot be trained, the
  saving stops once 200 gold is in hand, and the renewed ask keeps 200 in reserve. Mild. **A card the plan lost:**
  the goal lapses when the card leaves the tray, and the ask only asks for cards in the tray.
- **30,000 on the train score** outranks every other train once affordable. That is intended, but it makes S2-1
  matter.
- **Fair to the player:** nothing here reads hidden information. The fairness question is the win-rate cost above:
  the bot plays worse to show its cards.

## (3) Two removed rules, fresh seeds

On `86d38206` (the code before the removals), every kept rule on, each removed rule switched off alone through its
brain hook: the cycle bait (`baitableCycle`) and the EMP ball limit (`empBallSpot`). Five fresh sets (360 matches, 68
EMP pulses, 239 primed flips): **0 of 360 differ** for either. The claims hold. One caveat: this tree has no Epic ask,
so fewer EMPs reach the lane than in the builder's run with the ask on both sides. The Charge tap and the mark weight
are called inside `sig3.ts`, so a module mock cannot switch them off; I did not rerun those.

## (4) The strike weight

`sig3StrikeWeight` multiplies a planter's kill value by 1.5 in the strike ranking only (`scoring.ts` line 300), for
planters of pending charges on the bot's own units (`planterIds`, a record the player sees too). It is gated with the
rest at V+ (`sig3On` and `sig3Plans`), it does not change whether a strike is cast, and the test pins both the pick and
the V+ gate. Sound.

## (6) Tests

The fake drop-3 content is gone. The rules test builds its views on `contentFor({ signatures: 3 })`, and the removed
rules have tests that pin they move nothing. There is no test for the ask under pressure (S2-1).

## FIX

**S1-1. The Epic ask costs wins, and the report says it does not.** Evidence: the table in (5), 576 fresh matches for
the ask alone (+39/−64, p = 0.018), and the shipped AI pooled with the report's seeds at 37/62 (p = 0.015).
Fix: take the ask out of the shipped rules. Every other rule together is neutral or better (+10/−4), so the drop-3 AI
would no longer cost General play. If the cards must show up (the Dive lesson on `wp.modern.l02`, the census), gate
the ask to where that is the point, for example the War Path level that teaches the card, not General play on the
Ladder. Then read the shipped AI against the AI off again on at least 300 fresh matches and correct the report's
"no measurable cost" lines (the summary, section 2, section 3's last paragraph).

**S2-1. The ask's train bonus outlives the ask.** `Sig3Track.asked` returns the card while `ask.until ≥ 0`, but the
expiry and the "fielded" bookkeeping run only inside `epicAsk`. The brain skips that call while the bot is urgent,
all-in, has an enemy within 300 lu of its gate or runs another counter goal. So in a crisis the +30,000 bonus stays on
the Epic for as long as the crisis lasts, and the Epic is never marked fielded, so the bot can train it again and
again instead of defending. Shown directly: `epicAsk` at tick 1,000 (until 1,600), then no call; 6,000 ticks later
`asked` is still the card and `epicAskBonus` still 30,000.
Fix: drop the ask (`ask = null`) under the same lapse conditions, and update `fielded` from the lane and the queue on
every decision, not only inside `epicAsk`. Add a test: an urgent decision after an ask gives no bonus. I tried that drop
on the fresh sets: it does not change the win numbers (ask alone 40.4%, +19/−46), so it is not the cause of S1-1, but
the rule is wrong without it.

## Not checked

- The Modern round robin on fresh seeds (the report's 2 against 2), and the proxy rows.
- The Charge tap and Sky Hermit mark removals (see (3)).
- The Dive lesson counts on `wp.modern.l02`.
