# SK14: legibility is true (match story and defeat reasons)

> **Correction (round 1 review, 2026-12-28):** the oracle-stability rows below (rope-off against `ropeBlind`, and the
> five-replay unanimity) do not measure the oracle's noise. The `ropeBlind` replay is a different match before the
> first crumble (the AI stages only when it sees a rope), and unanimity is not pairwise agreement. Measured with a
> real small change, the oracle agrees with itself 88-92%. SK14's second half fails because the Result's facts do not
> carry the answer. See `docs/reports/cloud-match-story.md` (part 2) and the correction in `docs/decisions.md`.


Short War at L7, seed 58014; 200 tier VII mirrors, 200 decisive pair matches, 200 replayed losses; 153 s.

## The story leader

| Row | Turning-point leader wins | Target | Verdict | Longer army lead wins | More troop value killed wins | More bounty gold wins | By army lead | TP to decisive / to end (median s) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Tier VII mirror | 96.5% [93.0, 98.3] (n = 200) | ≥ 75% | pass | 82.0% [76.1, 86.7] (n = 200) | 57.3% [50.3, 64.0] (n = 199) | 69.2% [62.4, 75.2] (n = 198) | 100% | 75 / 135 |
| Decisive pair (steady_ctrbank vs steady) | 99.5% [97.2, 99.9] (n = 200) | ≥ 80% | pass | 5.0% [2.7, 9.0] (n = 200) | 96.5% [93.0, 98.3] (n = 200) | 98.0% [95.0, 99.2] (n = 200) | 100% | 94 / 127 |

Moments (mirror): {"fight":125,"none":21,"rope":17,"wave":32,"evolve":2,"power":3}; (pair): {"fight":106,"wave":71,"none":20,"rope":2,"lastStand":1}

## The blame oracle (counterfactual replays)

| Row | Value | Target | Verdict |
| --- | --- | --- | --- |
| Classifier names the measured cause | 69.0% [62.3, 75.0] (n = 200) | ≥ 80% | fail |
| Rope losses named the rope (recall) | 87.2% [79.0, 92.5] (n = 94) | ≥ 90% | fail |
| Rope named where the replay found another cause (false positives) | 50 | reported | info |
| Their Last Stand losses named it (recall) | 0.0% [0.0, 65.8] (n = 2) | reported | info |
| Last Stand named where the replay found another cause | 0 | reported | info |
| Replays identical to the original up to the first crumble or blast | 100.0% [98.0, 100.0] (n = 191) | 100% | pass |
| The oracle's stability: the rope replay with the bots seeing the real rope and with them seeing none agree | 73.3% [66.5, 79.1] (n = 187) | reported | info |
| The oracle's stability: the rope ensemble's five replays all agree | 56.7% [49.5, 63.6] (n = 187) | reported | info |

Said → measured: {"rope→rope":82,"none→none":56,"rope→none":48,"none→rope":12,"rope→lastStand":2}

With the ensemble's majority (3 of 5 rope replays) as the oracle, reported beside the ruling's single replay:

| Row | Value | Target | Verdict |
| --- | --- | --- | --- |
| Classifier names the measured cause (majority) | 70.5% [63.8, 76.4] (n = 200) | ≥ 80% | fail |
| Rope losses named the rope (majority) | 87.6% [79.6, 92.8] (n = 97) | ≥ 90% | fail |
| Rope false positives (majority) | 47 | reported | info |

Said → measured (majority): {"rope→rope":85,"none→none":56,"rope→none":45,"none→rope":12,"rope→lastStand":2}

Reported beside it, the decisive pair's losses (200, scripts, not the gate): agreement 93.0% [88.6, 95.8] (n = 200), rope recall 85.7% [48.7, 97.4] (n = 7), rope false positives 13, prefix same 100.0% [98.1, 100.0] (n = 199); said → measured {"rope→rope":6,"none→none":180,"rope→none":12,"none→rope":1,"rope→lastStand":1}.

Today's rope threshold: 40% of all base damage.

### Rope threshold sweep

| Rule | Threshold | Agreement | Rope recall | Rope false positives | Majority oracle: agreement / recall / false positives |
| --- | --- | --- | --- | --- | --- |
| share of all base damage | 10% | 58.0% | 97.9% | 82 | 59.5% / 97.9% / 79 |
| share of HP left at the rope | 10% | 53.5% | 100.0% | 93 | 55.0% / 100.0% / 90 |
| share of all base damage | 15% | 61.0% | 96.8% | 75 | 62.5% / 96.9% / 72 |
| share of HP left at the rope | 15% | 54.0% | 100.0% | 92 | 55.5% / 100.0% / 89 |
| share of all base damage | 20% | 64.0% | 93.6% | 66 | 65.5% / 93.8% / 63 |
| share of HP left at the rope | 20% | 54.5% | 100.0% | 91 | 56.0% / 100.0% / 88 |
| share of all base damage | 25% | 64.5% | 91.5% | 63 | 65.0% / 90.7% / 61 |
| share of HP left at the rope | 25% | 57.0% | 100.0% | 86 | 57.5% / 99.0% / 84 |
| share of all base damage | 30% | 65.5% | 91.5% | 61 | 66.0% / 90.7% / 59 |
| share of HP left at the rope | 30% | 60.0% | 100.0% | 80 | 60.5% / 99.0% / 78 |
| share of all base damage | 35% | 68.0% | 89.4% | 54 | 69.5% / 89.7% / 51 |
| share of HP left at the rope | 35% | 62.0% | 98.9% | 75 | 63.5% / 99.0% / 72 |
| share of all base damage | 40% | 69.0% | 87.2% | 50 | 70.5% / 87.6% / 47 |
| share of HP left at the rope | 40% | 62.0% | 95.7% | 72 | 63.5% / 95.9% / 69 |
| share of all base damage | 45% | 69.0% | 83.0% | 46 | 70.5% / 83.5% / 43 |
| share of HP left at the rope | 45% | 63.0% | 94.7% | 69 | 64.5% / 94.8% / 66 |
| share of all base damage | 50% | 68.0% | 79.8% | 45 | 69.5% / 80.4% / 42 |
| share of HP left at the rope | 50% | 62.5% | 89.4% | 65 | 64.0% / 89.7% / 62 |
| share of all base damage | 55% | 66.0% | 71.3% | 40 | 69.5% / 74.2% / 35 |
| share of HP left at the rope | 55% | 62.0% | 84.0% | 60 | 65.5% / 86.6% / 55 |
| share of all base damage | 60% | 69.5% | 69.1% | 31 | 74.0% / 73.2% / 25 |
| share of HP left at the rope | 60% | 64.0% | 79.8% | 52 | 69.5% / 84.5% / 45 |
| share of all base damage | 65% | 71.0% | 64.9% | 24 | 73.5% / 67.0% / 20 |
| share of HP left at the rope | 65% | 65.0% | 75.5% | 46 | 68.5% / 78.4% / 41 |
| share of all base damage | 70% | 72.0% | 60.6% | 18 | 74.5% / 62.9% / 14 |
| share of HP left at the rope | 70% | 66.0% | 71.3% | 40 | 69.5% / 74.2% / 35 |
| share of all base damage | 75% | 72.5% | 57.4% | 14 | 75.0% / 59.8% / 10 |
| share of HP left at the rope | 75% | 68.5% | 71.3% | 35 | 72.0% / 74.2% / 30 |
| share of all base damage | 80% | 70.0% | 51.1% | 13 | 72.5% / 53.6% / 9 |
| share of HP left at the rope | 80% | 70.0% | 71.3% | 32 | 72.5% / 73.2% / 28 |
| share of all base damage | 85% | 65.0% | 39.4% | 12 | 66.5% / 41.2% / 9 |
| share of HP left at the rope | 85% | 69.0% | 66.0% | 29 | 69.5% / 66.0% / 27 |
| share of all base damage | 90% | 63.0% | 33.0% | 10 | 64.5% / 35.1% / 7 |
| share of HP left at the rope | 90% | 65.0% | 56.4% | 28 | 65.5% / 56.7% / 26 |
| HP left at the rope ≥ threshold × the troops' damage projected to the Bell | 50% | 62.5% | 100.0% | 75 | 63.0% / 99.0% / 73 |
| HP left at the rope ≥ threshold × the troops' damage projected to the Bell | 75% | 63.5% | 92.6% | 66 | 65.0% / 92.8% / 63 |
| HP left at the rope ≥ threshold × the troops' damage projected to the Bell | 100% | 64.5% | 88.3% | 60 | 66.0% / 88.7% / 57 |
| HP left at the rope ≥ threshold × the troops' damage projected to the Bell | 125% | 64.5% | 83.0% | 54 | 68.0% / 85.6% / 49 |
| HP left at the rope ≥ threshold × the troops' damage projected to the Bell | 150% | 67.5% | 79.8% | 45 | 70.0% / 81.4% / 41 |
| HP left at the rope ≥ threshold × the troops' damage projected to the Bell | 200% | 70.0% | 74.5% | 35 | 73.5% / 77.3% / 30 |

### Rope cases

| Seed | Loser | Said | Measured | Rope share of damage | Rope share of HP left | HP left ÷ projected troop damage | Rope replay saves | Ensemble saves | Prefix same |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 58014 | 1 | rope | rope | 82% | 83% | 999% | true | 5 of 5 | true |
| 58015 | 1 | rope | none | 57% | 57% | 119% | false | 2 of 5 | true |
| 58016 | 1 | rope | rope | 75% | 94% | 998% | true | 5 of 5 | true |
| 58016 | 1 | rope | rope | 63% | 65% | 151% | true | 5 of 5 | true |
| 58017 | 1 | rope | none | 41% | 41% | 67% | false | 0 of 5 | true |
| 58017 | 0 | rope | rope | 77% | 82% | 999% | true | 5 of 5 | true |
| 58018 | 1 | rope | rope | 69% | 69% | 253% | true | 5 of 5 | true |
| 58019 | 1 | rope | none | 64% | 64% | 151% | false | 0 of 5 | true |
| 58019 | 0 | rope | none | 78% | 78% | 284% | false | 2 of 5 | true |
| 58021 | 0 | rope | rope | 82% | 87% | 489% | true | 3 of 5 | true |
| 58021 | 0 | rope | rope | 48% | 48% | 86% | true | 5 of 5 | true |
| 58022 | 0 | rope | none | 67% | 67% | 169% | false | 0 of 5 | true |
| 58023 | 0 | rope | none | 61% | 61% | 137% | false | 3 of 5 | true |
| 58023 | 0 | rope | none | 55% | 55% | 142% | false | 2 of 5 | true |
| 58024 | 1 | rope | rope | 100% | 100% | 999% | true | 5 of 5 | true |
| 58024 | 0 | rope | rope | 45% | 45% | 79% | true | 3 of 5 | true |
| 58025 | 0 | rope | rope | 55% | 55% | 113% | true | 2 of 5 | true |
| 58026 | 0 | rope | rope | 52% | 53% | 99% | true | 4 of 5 | true |
| 58026 | 1 | rope | none | 67% | 67% | 166% | false | 1 of 5 | true |
| 58027 | 1 | rope | rope | 100% | 100% | 999% | true | 4 of 5 | true |
| 58028 | 1 | rope | rope | 69% | 69% | 212% | true | 5 of 5 | true |
| 58028 | 1 | rope | none | 57% | 57% | 128% | false | 1 of 5 | true |
| 58029 | 0 | rope | rope | 89% | 100% | 999% | true | 5 of 5 | true |
| 58030 | 1 | rope | rope | 94% | 100% | 999% | true | 5 of 5 | true |
| 58030 | 1 | rope | rope | 54% | 55% | 129% | true | 5 of 5 | true |
| 58031 | 1 | rope | none | 95% | 95% | 999% | false | 1 of 5 | true |
| 58031 | 0 | rope | none | 48% | 53% | 94% | false | 0 of 5 | true |
| 58032 | 0 | rope | none | 59% | 59% | 150% | false | 1 of 5 | true |
| 58032 | 0 | rope | none | 70% | 70% | 193% | false | 0 of 5 | true |
| 58033 | 1 | rope | none | 96% | 100% | 999% | false | 1 of 5 | true |
| 58034 | 0 | rope | none | 58% | 58% | 118% | false | 0 of 5 | true |
| 58035 | 0 | rope | none | 51% | 63% | 131% | false | 1 of 5 | true |
| 58035 | 0 | rope | rope | 81% | 100% | 999% | true | 3 of 5 | true |
| 58037 | 0 | rope | rope | 83% | 94% | 999% | true | 5 of 5 | true |
| 58037 | 1 | rope | rope | 83% | 94% | 999% | true | 5 of 5 | true |
| 58038 | 1 | rope | rope | 63% | 100% | 999% | true | 5 of 5 | true |
| 58038 | 0 | rope | none | 67% | 72% | 197% | false | 2 of 5 | true |
| 58039 | 1 | rope | none | 55% | 59% | 126% | false | 1 of 5 | true |
| 58039 | 0 | rope | rope | 93% | 100% | 999% | true | 5 of 5 | true |
| 58040 | 1 | rope | rope | 96% | 100% | 999% | true | 5 of 5 | true |
| 58041 | 1 | rope | rope | 55% | 55% | 107% | true | 1 of 5 | true |
| 58042 | 1 | rope | rope | 96% | 100% | 999% | true | 5 of 5 | true |
| 58043 | 0 | rope | rope | 100% | 100% | 999% | true | 5 of 5 | true |
| 58043 | 0 | rope | rope | 72% | 100% | 999% | true | 5 of 5 | true |
| 58044 | 1 | rope | none | 60% | 79% | 285% | false | 4 of 5 | true |
| 58044 | 1 | rope | none | 63% | 63% | 143% | false | 3 of 5 | true |
| 58045 | 1 | rope | rope | 66% | 68% | 205% | true | 5 of 5 | true |
| 58046 | 0 | rope | rope | 52% | 61% | 132% | true | 5 of 5 | true |
| 58047 | 1 | rope | none | 100% | 100% | 999% | false | 3 of 5 | true |
| 58047 | 1 | rope | rope | 100% | 100% | 999% | true | 5 of 5 | true |
| 58048 | 1 | rope | rope | 42% | 47% | 72% | true | 5 of 5 | true |
| 58048 | 0 | rope | rope | 42% | 47% | 72% | true | 4 of 5 | true |
| 58049 | 1 | none | rope | 21% | 100% | 999% | true | 5 of 5 | true |
| 58050 | 1 | rope | rope | 100% | 91% | 999% | true | 5 of 5 | true |
| 58050 | 1 | rope | none | 55% | 57% | 123% | false | 0 of 5 | true |
| 58051 | 0 | rope | rope | 84% | 100% | 999% | true | 3 of 5 | true |
| 58051 | 0 | rope | none | 84% | 84% | 426% | false | 3 of 5 | true |
| 58052 | 1 | none | rope | 5% | 100% | 999% | true | 5 of 5 | true |
| 58052 | 1 | rope | rope | 96% | 100% | 999% | true | 5 of 5 | true |
| 58053 | 0 | rope | none | 67% | 67% | 172% | false | 1 of 5 | true |
| 58053 | 0 | rope | rope | 65% | 65% | 152% | true | 4 of 5 | true |
| 58054 | 1 | rope | rope | 100% | 97% | 999% | true | 5 of 5 | true |
| 58055 | 1 | rope | rope | 79% | 88% | 648% | true | 5 of 5 | true |
| 58057 | 1 | rope | rope | 98% | 100% | 999% | true | 4 of 5 | true |
| 58058 | 0 | rope | rope | 89% | 89% | 745% | true | 5 of 5 | true |
| 58059 | 1 | rope | lastStand | 61% | 71% | 160% | false | 2 of 5 | true |
| 58060 | 0 | rope | none | 60% | 79% | 244% | false | 0 of 5 | true |
| 58060 | 0 | rope | rope | 84% | 84% | 479% | true | 4 of 5 | true |
| 58061 | 1 | rope | none | 65% | 65% | 155% | false | 0 of 5 | true |
| 58061 | 0 | rope | none | 58% | 58% | 118% | false | 0 of 5 | true |
| 58062 | 1 | rope | none | 92% | 100% | 999% | false | 1 of 5 | true |
| 58062 | 0 | rope | rope | 52% | 57% | 112% | true | 5 of 5 | true |
| 58063 | 0 | rope | rope | 86% | 100% | 999% | true | 5 of 5 | true |
| 58063 | 0 | rope | rope | 100% | 100% | 999% | true | 5 of 5 | true |
| 58064 | 0 | rope | none | 73% | 73% | 222% | false | 2 of 5 | true |
| 58066 | 0 | rope | rope | 75% | 100% | 999% | true | 5 of 5 | true |
| 58067 | 1 | none | rope | 17% | 100% | 999% | true | 3 of 5 | true |
| 58068 | 0 | rope | none | 87% | 100% | 999% | false | 2 of 5 | true |
| 58069 | 1 | rope | rope | 93% | 93% | 999% | true | 3 of 5 | true |
| 58070 | 0 | none | rope | 23% | 100% | 999% | true | 3 of 5 | true |
| 58071 | 0 | rope | rope | 49% | 49% | 92% | true | 3 of 5 | true |
| 58071 | 1 | rope | none | 52% | 52% | 99% | false | 0 of 5 | true |
| 58072 | 0 | rope | rope | 86% | 92% | 876% | true | 4 of 5 | true |
| 58072 | 1 | rope | rope | 59% | 59% | 128% | true | 2 of 5 | true |
| 58074 | 0 | rope | rope | 45% | 63% | 114% | true | 5 of 5 | true |
| 58074 | 0 | rope | none | 92% | 92% | 991% | false | 1 of 5 | true |
| 58075 | 0 | rope | none | 100% | 100% | 999% | false | 4 of 5 | true |
| 58076 | 0 | rope | none | 61% | 64% | 147% | false | 1 of 5 | true |
| 58077 | 1 | rope | rope | 100% | 100% | 999% | true | 5 of 5 | true |
| 58077 | 0 | rope | none | 71% | 87% | 452% | false | 2 of 5 | true |
| 58078 | 1 | rope | rope | 88% | 88% | 589% | true | 5 of 5 | true |
| 58078 | 1 | rope | rope | 98% | 100% | 999% | true | 5 of 5 | true |
| 58079 | 0 | rope | none | 53% | 53% | 100% | false | 0 of 5 | true |
| 58079 | 0 | rope | rope | 100% | 100% | 999% | true | 3 of 5 | true |
| 58080 | 0 | rope | rope | 84% | 86% | 501% | true | 4 of 5 | true |
| 58083 | 1 | none | rope | 16% | 100% | 999% | true | 2 of 5 | true |
| 58084 | 1 | rope | rope | 97% | 100% | 999% | true | 5 of 5 | true |
| 58084 | 1 | rope | none | 43% | 43% | 72% | false | 2 of 5 | true |
| 58085 | 0 | rope | rope | 98% | 100% | 999% | true | 5 of 5 | true |
| 58085 | 1 | rope | none | 96% | 100% | 999% | false | 3 of 5 | true |
| 58086 | 0 | none | rope | 11% | 100% | 999% | true | 4 of 5 | true |
| 58086 | 0 | rope | rope | 52% | 52% | 107% | true | 5 of 5 | true |
| 58087 | 0 | none | rope | 15% | 100% | 999% | true | 5 of 5 | true |
| 58088 | 0 | rope | none | 72% | 72% | 205% | false | 0 of 5 | true |
| 58089 | 0 | rope | rope | 79% | 100% | 999% | true | 5 of 5 | true |
| 58089 | 0 | rope | none | 92% | 92% | 905% | false | 0 of 5 | true |
| 58090 | 1 | rope | rope | 93% | 100% | 999% | true | 4 of 5 | true |
| 58092 | 0 | rope | rope | 100% | 100% | 999% | true | 5 of 5 | true |
| 58092 | 1 | rope | rope | 92% | 92% | 905% | true | 3 of 5 | true |
| 58093 | 1 | rope | lastStand | 55% | 55% | 106% | false | 0 of 5 | true |
| 58093 | 0 | rope | rope | 100% | 98% | 999% | true | 5 of 5 | true |
| 58094 | 1 | rope | none | 65% | 65% | 168% | false | 0 of 5 | true |
| 58095 | 0 | rope | rope | 51% | 57% | 163% | true | 3 of 5 | true |
| 58095 | 1 | rope | rope | 61% | 89% | 512% | true | 4 of 5 | true |
| 58096 | 0 | rope | rope | 84% | 84% | 418% | true | 4 of 5 | true |
| 58096 | 1 | rope | rope | 84% | 84% | 418% | true | 4 of 5 | true |
| 58097 | 1 | rope | none | 43% | 48% | 75% | false | 0 of 5 | true |
| 58098 | 1 | rope | rope | 43% | 43% | 72% | true | 3 of 5 | true |
| 58098 | 0 | rope | rope | 100% | 100% | 999% | true | 5 of 5 | true |
| 58099 | 0 | rope | rope | 100% | 100% | 999% | true | 4 of 5 | true |
| 58099 | 0 | none | rope | 34% | 34% | 52% | true | 2 of 5 | true |
| 58100 | 1 | rope | rope | 100% | 100% | 999% | true | 5 of 5 | true |
| 58100 | 1 | rope | rope | 69% | 69% | 186% | true | 5 of 5 | true |
| 58101 | 0 | rope | rope | 84% | 88% | 576% | true | 4 of 5 | true |
| 58101 | 1 | rope | none | 58% | 69% | 140% | false | 1 of 5 | true |
| 58102 | 1 | rope | none | 100% | 100% | 999% | false | 2 of 5 | true |
| 58102 | 0 | rope | rope | 70% | 87% | 470% | true | 5 of 5 | true |
| 58103 | 1 | rope | rope | 100% | 100% | 999% | true | 5 of 5 | true |
| 58104 | 0 | rope | none | 86% | 92% | 946% | false | 1 of 5 | true |
| 58104 | 1 | none | rope | 38% | 38% | 61% | true | 4 of 5 | true |
| 58105 | 1 | none | rope | 34% | 35% | 56% | true | 4 of 5 | true |
| 58105 | 0 | rope | rope | 76% | 100% | 999% | true | 4 of 5 | true |
| 58106 | 0 | rope | rope | 100% | 100% | 999% | true | 5 of 5 | true |
| 58107 | 1 | none | rope | 38% | 38% | 63% | true | 5 of 5 | true |
| 58107 | 1 | rope | rope | 51% | 51% | 164% | true | 1 of 5 | true |
| 58108 | 0 | rope | rope | 86% | 100% | 999% | true | 5 of 5 | true |
| 58109 | 0 | rope | rope | 73% | 88% | 499% | true | 4 of 5 | true |
| 58109 | 1 | rope | none | 44% | 46% | 77% | false | 0 of 5 | true |
| 58110 | 0 | rope | none | 69% | 69% | 194% | false | 0 of 5 | true |
| 58111 | 0 | rope | rope | 95% | 100% | 999% | true | 5 of 5 | true |
| 58111 | 0 | rope | none | 92% | 81% | 999% | false | 3 of 5 | true |
| 58112 | 1 | none | rope | 8% | 100% | 999% | true | 5 of 5 | true |
| 58113 | 0 | rope | rope | 100% | 100% | 999% | true | 5 of 5 | true |
| 58113 | 1 | rope | rope | 100% | 100% | 999% | true | 2 of 5 | true |
