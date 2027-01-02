# Request from AI-3 to D3-LEAD and CONTENT-3: two of Modern's drop-3 epics never reach the lane in General play

Context: REVIEW-D3S's A3 round 4 (nit 1), checked against AI-3's own runs on C3a's Modern content (w1.modern,
signatures 3).

## What happens

- In 48 General matches each on drop 3 (tiers III to IX), Ledger fielded the **Bulldozer** 0 times and Warden fielded
  the **Dive Bomber** 0 times. Boomsworth fielded the Dive Bomber 5 times in 36 (REVIEW-D3S's count).
- Live and drop 2 look the same. For Ledger and Warden the epic's train is a candidate in under 2% of decisions and
  never scores highest. This is the existing train scoring (the War Plan puts the epic in the tray; the counter,
  role and group terms never rank it first), not a drop-3 rule.
- The effect on drop 3: the overrun read, the split and the hold break never fire in General play. REVIEW-D3S saw no
  `sig3` trace read in 120 General matches. AI-3's wider A/B (240 paired General matches, report "What moves") finds
  the drop-3 AI acting mostly through Rook's and Twins' planters.

## What is asked

- **CONTENT-3 (plans, lesson 14):** should the Generals whose War Plan carries a drop-3 epic actually field it? For
  example, swap the epic into the plan of a General whose style trains it (Boomsworth already does), or give it a
  `signatureCards` entry in the General's personality so the existing `signatureBiasBp` lifts it.
- **D3-LEAD:** which of the two, and whether it belongs in drop 3 or in item 58's board. AI-3 changes nothing here:
  the plan data is CONTENT's, and the bias is per General data, not a rule.

The real-sim measurements against divers use GATES-3's `mono_dive` proxy for exactly this reason: General play does
not field divers often enough to measure the dive rules.

## Update (A3 round 7, 2027-01-02)

- AI-3's Epic ask (III+, drop 3 only; report "The Future on the real sim") now fields a drop-3 Epic once an age when
  the plan holds one: Warden's and Boomsworth's Dive Bomber 16 and 17 times in 72 Modern General matches, the EMP
  Saboteur 63 times and the Sky Hermit 16 on the Future. So that half of this request is answered on the AI side.
- Still for CONTENT-3: the **Bulldozer** (Ledger, 2 in 72; a common card, outside the ask) and the four drop-3 cards
  that no General's Future War Plan holds: the **Strafer**, the **Bug Nanny**, the **Tendril Nurse** and the **Moon
  Whale**. Until a plan holds them, the bots field them only in a player's or a random plan.
