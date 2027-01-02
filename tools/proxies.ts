/**
 * Scripted player proxies for the exploit tests (DESIGN B12 `sim:exploits`, A2.14, A2.10 exploit table).
 *
 * Each proxy is a deterministic `BotController` that plays like a human with one fixed habit:
 *
 * 1. `eco_greed`: the Economy track first (Granary, Market), saving for it before training (A18.12;
 *    the Treasury greed proxy before A18.5.4).
 * 2. `turret_turtle`: 4 turrets with Hold (target: wins 35-45% against tier VII).
 * 3. `cheap_spam`: only ever trains the cheapest unit.
 * 4. `heavy_ranged`: Heavy plus mass Ranged, held back until the pop cap, then one push.
 * 5. `mass_splash`: Grenadier, Bronze Cannon, Radio Operator and every other splash card, stacked into the
 *    two empty troop slots first (A18.9 seven troops), then the Support and Heavy slots.
 * 6. `heal_stack`: healers behind a Heavy wall, stacked into the two empty troop slots first (A18.9), then
 *    the Support and Ranged slots.
 * 7. `xp_bank`: banks XP to the cap before every evolve.
 * 8. `power_on_evolve`: saves the Age Power for the moment before each evolve.
 * 9. `random_spam`: a uniformly random affordable tray unit, no turrets, no research, evolves at once,
 *    power on auto-aim when full (A16.5).
 * 10. `mono_heavy`, `mono_ranged`, `mono_antiair`: the mono family at m = 100% (A16.5): only that role
 *    group while the tray has one, otherwise random; no turrets, no research. `mono_antiheavy` is the
 *    same with the Anti-heavy card (the exploits' per-age lane gate). `mono_longrange` plays only the
 *    age's Long range Rare (H6, A5.1; in the Ranged slot of the baseline plan).
 *
 * Human-like strategies for the AI strength matrix (`strength.ts`, owner feedback 2026-09-28):
 *
 * 11. `few_then_evolve`: a casual player who keeps a few soldiers on the lane (at most 4 alive), one
 *     turret, and evolves as soon as it can.
 * 12. `rush`: spends every coin at once on the strongest melee it can afford (Heavy, then Infantry),
 *     always Charges, no turrets, no research.
 * 13. `save_counter`: A16.5's Save-and-counter, the skilled scripted player: counter-picks from the
 *     counter matrix against what it sees, banks to 300 gold and then spends it all (defends at once
 *     when threatened), 2 turrets, Granary and a Troops line, casts the power on a zone worth 350+ gold,
 *     evolves in a safe window of at most 2 s, and fires Last Stand when 4+ enemies are at the gate.
 *
 * War Council and stance proxies (A18.12):
 *
 * 14. `no_research`: the Balanced reference player without any research (must lose ≥ 70% to it).
 * 15. `drill_rush`: the melee rush with Infantry Weapons, Rush and War Horns.
 * 16. `tech_turtle`: Defences first, Hold at home, 4 turrets.
 * 17. `flag_ball`: Hold with the flag at 800 behind a Ranged, Support and Heavy ball (Bulwark, Rally,
 *     Shield Wall), charging only at the pop cap or in Siege.
 * 18. `fallback_turtle`: Fall back, 4 turrets, Defences research (Keep Walls and Last Stand Drill are v1.1).
 * 19. `stance_toggler`: the Balanced reference player that flips Charge and Hold on every engagement
 *     (every 0.5 s decision while its front fights, now that the sim has no stance cooldown).
 * 19b. `stance_dancer` (owner decision 2026-10-07, no stance cooldown): the Balanced reference player
 *     that falls back the moment its front is in a fight and charges again the moment it is not,
 *     checked every 0.1 s (the "charge, then fall back" micro).
 *
 * Age Power proxies (A2.9.12; each plays the Balanced script unless noted):
 *
 * 20. `power_hoarder`: Hold at 480 with 4 turrets; casts only its Home power, auto-aimed, when the
 *     covered eligible value is 150+ or its base was hit in the last 3 s.
 * 21. `home_turtle`: Hold at 320 with 4 turrets; casts the Home and the Field starter on every wave (an
 *     enemy ground unit on its half), the Field one when it can reach (turtle band, A2.14).
 * 22. `power_spam`: casts both slots on every reload (auto-aim).
 * 23. `no_power`: never casts (vs the Balanced script it must lose 60-80%).
 * 24. `plain_wave` and `bait_wave`: bank 500, then send it all; `bait_wave` first sends at most 150 gold of
 *     its cheapest units while the enemy's Home ring is full (a bombard or sweep, or not scouted yet) and
 *     releases the bank when the enemy casts its Home power or after 12 s.
 * 25. `drop_spam`: a Drop in the Field slot where the age has one, cast on every reload.
 * 26. `runner_reach`: a front barrage (else the charge) in the Field slot; sends a lone fast runner ahead
 *     and casts the Field slot on every reload at the enemy's staging area behind it.
 * 27. `gate_sniper`: a strike in the Field slot where the age has one, cast at the enemy's rearmost unit.
 * 28. `longrange_turtle` (H6, A5.1; built 2026-10-07): the 4-turret Hold turtle with the age's Long range
 *     Rare in its Ranged slot, so it shells the lane from behind its turrets (the turtle band).
 *
 * Signature drop 1 proxies (A18.17.14 G5, A18.17.12, item 45 5.6; played with `--signatures 1`, `SIGNATURE_PROXIES`).
 * Every card role is read from the content's fields (`tools/signatures/roles.ts`), never from card ids; on content
 * without signatures each falls back to its baseline-shaped plan:
 *
 * 29. `raider_rush`: the mono pattern with raiders (only raiders while the tray has one, else random), Charge.
 * 30. `cover_ball`: Cover troops in the Infantry slot and mass shooters in the empty slots, holding at the flag
 *     (800) like `flag_ball`, with its research.
 * 31. `formation_ball`: every formation member of the age (Cover, Shove, Reach, chargers, beasts and the beast
 *     summoners) trained in pairs, holding at 640 until near the pop cap, then Charge ("Hold to form up, then
 *     Charge", A18.17.5). It saves for a picked card (`savePick`), as do the siege turtle and the Legion proxies.
 * 32. `mono_momentum`, `mono_hardened`: the mono pattern with Momentum troops and with Hardened troops, Charge.
 * 33. `siege_turtle`: Hold at home with two turrets, the siege range Epic in the Support slot and a Cover troop.
 * 34. `mono_legion`: every train in an age with the testudo card is that card (the Legion); every other age trains
 *     its Infantry Commons; no turrets; powers when full (item 45 5.6).
 * 35. `legion_screen`: the `flag_ball` family with Legions in front and the Long range Rare and the Ranged Common
 *     behind, the Support aura (item 45 5.6).
 * 36. `legion_push`: Legions and a siege engine behind them on Charge, the Field buff (Aegis in Bronze) cast on
 *     every reload while 3+ own troops are on the lane (item 45 5.6).
 *
 * Signature drop 2 proxies (A18.17.17 G5; PLAN-2 6.7; played with `--signatures 2`), roles from content fields:
 *
 * 39. `tunnel_rush`: the mono pattern with tunnelers (only tunnelers while the tray has one, else random), Charge,
 *     so every tunneler digs in at its spawn and surfaces at the enemy gate (the Sapper).
 * 42. `tunnel_stack` (item 8 section 5): the Balanced script with the age's tunneler in its plan, trained three at a
 *     time: after {@link GROUP_EVERY} other trains it banks until it can pay for all three, then trains them at once,
 *     so they surface together (one guard cannot block three, and their death blasts hit a packed gate). A threat at
 *     the gate is answered first. Gate: ≤ 25% like `tunnel_rush`, its Final Bell share ≤ the Balanced script's + 2.
 * 40. `line_ball`: the held line ball: the age's `line` card (Fusilier, Carbineer) weighted up and trained in pairs,
 *     held at the flag (800) like `flag_ball`, with its research; the Square forms when a charger comes. Gate: the
 *     turtle band and at most `formation_ball` (its control).
 * 41. `focus_wall`: the Focus troop (the Steam Driller) in the Anti-heavy slot behind the Cover troop (the Iron
 *     Mantlet: a Phalanx), both weighted up and trained in pairs, held at 640 until near the pop cap, then Charge
 *     (`formation_ball`'s stance). Gate ≤ 50%.
 *
 * In ages without the role each falls back to its baseline-shaped plan, as the drop-1 proxies do.
 *
 * Live B12 proxy added by SIG-AI job 2 (2026-12-21):
 *
 * 37. `longrange_ball`: `legion_screen` without its testudo slot: the age's Long range Rare in the seventh troop
 *     slot, the Ranged Common and the Support aura weighted up, held at the flag (800) like `flag_ball`, with its
 *     research. GATES found this held long-range ball (G5's Legion screen on the live content, where no Legion
 *     exists) beating tier VII 78% in Short War (ec1f521); the B12 set did not cover it.
 *
 * Live B12 proxy added by SIG-AI job 3 (2026-12-22):
 *
 * 38. `shield_ball`: `cover_ball` on the live rules: the age's Shield Wall Infantry Common (the live `resist`) in the
 *     Infantry slot and its other Ranged cards in the empty slots, held at the flag (800) like `flag_ball`, with its
 *     research. GATES' G5 ablation found the cover ball's gain is not the drop's: with every drop change undone the
 *     same cards beat tier VII 83% in Short War (sig-gates 44be3d1); the B12 set did not cover it.
 *
 * Mint proxies (queue item 42, design 5.5; played only with `--mint`, through `MintDriver`):
 *
 * 39. `mint_rush`: the Balanced script with Granary and Market first (income first; the content has no Guildhall), a
 *     Mint from 0:20 whenever the slot is ready and no enemy ground unit is within 600 lu of its gate, saving for it
 *     first, on the most rearward safe Home pad.
 * 40. `mint_turtle`: `turret_turtle` plus Granary and Market, re-placing a Mint on pad 160 whenever the rules allow.
 * 40b. `mint_steady_turtle`: item 58's steady opener with two turrets (`steady_two_turrets`) plus Granary and Market,
 *     re-placing a Mint on pad 160: a turtle that wins some matches without the Mint, so its row can fail.
 * 40c. `greed_mint` and `steady_turtle_mint` (ECON-MEASURE, the exploit suite's Mint option): `mint_rush` and
 *     `mint_steady_turtle` carrying their Mint seat themselves (`mintSeat`, the same rule through `MintPlacer`), so the
 *     exploit suite plays them through its ordinary jobs against tier VII. Played by `exploits --mint`.
 *
 * Skill board scripts (item 58 change 0, `tools/skill.ts`; DEPTH-BOARD, 2026-12-25). The design's scratch policies
 * (the depth58 notes) are not in the repo; these are rebuilt from item58-strategic-depth.md 3.1 and section 4:
 *
 * 42. `steady`: the steady opener every skill script shares: the Balanced deck, 1 turret, the Granary from 0:20,
 *     the first six Balanced research picks from 0:20 (saving for a due pick before training), troops from 0:06.
 * 43. `steady_wave` (bank to 400, then send it all), `steady_counter` (counter-picks against what it sees) and
 *     `steady_ctrbank` (both: the two-rule reference of SK1, SK3, SK4, SK8 and SK13). `greedy_open` is Balanced
 *     under its own name (the greedy plan of SK4).
 * 44. One knob per lever for SK2's round robin: `steady_no_research`, `steady_no_turret`, `steady_two_turrets`,
 *     `steady_eco` (Granary and Market), `steady_late_evolve` (banks XP) and `steady_no_power`.
 * 45. The SK3 levers on the reference: `ctrbank_age_window` (hold while behind in age, press in the 20 s after
 *     reaching the new age first), `ctrbank_horn_aware` (hold at 800 while the enemy's Last Stand is armed or
 *     charging), `ctrbank_siege_aware` (charge in the 30 s before Siege), `ctrbank_cheap_answer` (the cheapest unit
 *     that answers the nearest foes) and `ctrbank_fall_back` (fall back when outvalued 1.3 to 1 near home).
 * 46. `ctrbank_slow`: the reference deciding every 3 s instead of every 0.5 s (SK13, attention).
 * 47. `new_player`: matches 3-20 of a new player (SK9b): the starter loadout in every age, 1 turret, no research,
 *     affordable troops only, half of them the best answer to the largest enemy group and half at random, deciding
 *     every 1.5-2.5 s.
 * 48. `bait_switch`: `cheap_spam` until the visible enemy army answers the spam card (scores ≥ 0.6 against it), then the
 *     unit that beats those answers (item 58 change 3's floor guard: the switch against floor bots no more than 5
 *     points above the switch against live bots, the lead's decision 2).
 * 50. `ctrbank_leg2` (BALANCE-WINDOW-1): the reference with both of each age's Legendaries in its plan; `ctrbank_leg2_push`
 *     also Charges and releases its bank for 20 s after an enemy Legendary it saw alive is gone (no rule).
 * 49. `ctrbank_hyst` and `ctrbank_hyst_slow` (every 0.5 s and every 3 s): the reference made frequency-neutral for
 *     SK13 (the lead's decision 5): the counter pick changes only when the largest visible enemy group changes, and a
 *     released bank spends exactly 400.
 *
 * Fort driver hooks (A16.14.9, used by `tools/forts.ts`): `FortTurtleDriver` wraps any controller and
 * re-places its Fort card on every recharge (paid from its gold) on the most forward safe Home pad, else
 * the most rearward legal Home pad (the `wall_turtle` / `camp_turtle` / `tower_turtle` rows);
 * `HoldDriver` locks a controller to Hold (the `camp_hold_mirror` row).
 *
 * Every power trigger reads the covered eligible value (the cap and the screen, A2.9.5) through the shared
 * `core/powerReach` helpers, the way the sim's auto-aim and the bots do.
 *
 * `balanced` is a plain reference player; the tools also use it as the stand-in bot when `src/ai`
 * cannot be loaded. Proxies see the same `Observation` as bots (A7.1) with a 300 ms reaction delay and
 * decide every 0.5 s, so they never outpace a human. Plans are derived from content by role and
 * ability, so the proxies follow content changes.
 */
import type { BotController, CardId, Command, CompiledContent, FormatId, Loadout, Observation, PowerDef, PowerSlot, ResearchPickDef, ResearchView, Side, StanceMode, UnitDef } from '../src/contracts';
import { eligibleIds, frontP, powerReachRules, reachAreaMax, reachBand, suppressLegal, type PowerReachRules } from '../src/core/powerReach';
import { nextIncomePick, researchCommand, researchCost, startablePicks } from '../src/core/research';
import { pickWeighted, randInt, seedSfc32, type Sfc32State } from '../src/core/rng';
import { starterLoadout } from '../src/tutorial/scripts';
import { LeadHabit, type LeadHabitKind } from './leadHabits';
import { agesOf, baselinePlan, clonePlan, turretsOfAge, unitsOfAge, type Plan } from './lib/plans';
import { hasCover, isDraw, isFocus, isHardened, isLine, isMarker, isMomentum, isRaiderCard, isSiegeEngine, isSiegeRange, isTestudo, isTunneler, summonOf, unitsWith } from './signatures/roles';

export type ProxyId =
  | 'balanced'
  | 'eco_greed'
  | 'turret_turtle'
  | 'cheap_spam'
  | 'heavy_ranged'
  | 'mass_splash'
  | 'heal_stack'
  | 'xp_bank'
  | 'power_on_evolve'
  | 'random_spam'
  | 'mono_heavy'
  | 'mono_ranged'
  | 'mono_antiair'
  | 'mono_antiheavy'
  | 'mono_longrange'
  | 'longrange_turtle'
  | 'few_then_evolve'
  | 'rush'
  | 'save_counter'
  | 'no_research'
  | 'drill_rush'
  | 'tech_turtle'
  | 'flag_ball'
  | 'fallback_turtle'
  | 'stance_toggler'
  | 'stance_dancer'
  | 'power_hoarder'
  | 'home_turtle'
  | 'power_spam'
  | 'no_power'
  | 'plain_wave'
  | 'bait_wave'
  | 'drop_spam'
  | 'runner_reach'
  | 'gate_sniper'
  | 'idle'
  | 'rope_runner'
  // Signature drop 1 (A18.17.14 G5)
  | 'raider_rush'
  | 'cover_ball'
  | 'formation_ball'
  | 'mono_momentum'
  | 'mono_hardened'
  | 'siege_turtle'
  | 'mono_legion'
  | 'legion_screen'
  | 'legion_push'
  // The live held long-range ball (SIG-AI job 2)
  | 'longrange_ball'
  // The live held ball behind Shield Wall infantry (SIG-AI job 3)
  | 'shield_ball'
  // Signature drop 2 (A18.17.17 G5)
  | 'tunnel_rush'
  | 'tunnel_stack'
  | 'line_ball'
  | 'focus_wall'
  // Item 15 phase 4 (the Samurai Age, `--shogun`; item15-samurai-age.md 4.10 G5)
  | 'mono_draw'
  | 'draw_hold'
  | 'spot_ball'
  | 'lead_balanced'
  | 'lead_spam'
  | 'lead_kite'
  | 'lead_charger'
  | 'lead_saver'
  | 'lead_balanced_1s'
  | 'lead_balanced_3s'
  | 'mint_rush'
  | 'mint_turtle'
  | 'mint_steady_turtle'
  | 'greed_mint'
  | 'ctrbank_ranked'
  | 'ranked_fall_back'
  | 'steady_turtle_mint'
  // Queue item 12 prototype (addendum A.7; rows meant for `--upgrades 1`)
  | 'no_upgrades'
  | 'turret_rank_turtle'
  | 'keep_turtle'
  // Item 58's skill board (design item58-strategic-depth 3.1): the steady opener and its knob and lever variants
  | 'steady'
  | 'steady_wave'
  | 'steady_counter'
  | 'steady_ctrbank'
  | 'greedy_open'
  | 'steady_no_research'
  | 'steady_no_turret'
  | 'steady_two_turrets'
  | 'steady_eco'
  | 'steady_late_evolve'
  | 'steady_no_power'
  | 'ctrbank_slow'
  | 'ctrbank_hyst'
  | 'ctrbank_hyst_slow'
  | 'ctrbank_leg2'
  | 'ctrbank_leg2_push'
  | 'ctrbank_age_window'
  | 'ctrbank_horn_aware'
  | 'ctrbank_siege_aware'
  | 'ctrbank_cheap_answer'
  | 'ctrbank_fall_back'
  | 'new_player'
  | 'bait_switch';

/**
 * A2.9.12 power habits (they override `power`): `hoard` casts only the Home slot, auto-aimed, when the
 * covered eligible value is ≥ 150 or the base was hit in the last 3 s; `spam` casts both slots on every
 * reload; `never` never casts; `homeWave` casts both slots whenever an enemy ground unit stands on its
 * half (the Field slot when it can reach); `drop`, `runner` and `sniper` cast a Field power of that family
 * on every reload (a drop; a Front power behind a lone runner; a strike at the enemy's rearmost unit) and
 * use the Home slot as `power` says; `buff` casts a Field buff (a ward or a rally, the Legion push's Aegis) on
 * every reload while 3+ own ground troops are on the lane, and the Home slot as `power` says.
 */
export type PowerHabit = 'hoard' | 'spam' | 'never' | 'homeWave' | 'drop' | 'runner' | 'sniper' | 'buff';

/**
 * Mono family groups (A16.5): Heavy, anti-air and Ranged; Anti-heavy for the per-age lane gate (A2.6); the
 * signature groups of drop 1 (A18.17.14 G5: raiders, Momentum, Hardened, the testudo), read from content fields.
 */
export type MonoGroup = 'heavy' | 'antiAir' | 'ranged' | 'antiArmor' | 'longRange' | 'raider' | 'momentum' | 'hardened' | 'testudo' | 'tunnel' | 'draw';

export interface Strategy {
  id: ProxyId;
  title: string;
  /**
   * How the next unit is chosen (`melee`: the priciest affordable Heavy or Infantry; `counter`: counter-pick;
   * `cheapAnswer`: the cheapest tray unit whose counter score clears {@link CHEAP_ANSWER_SCORE}, else the counter pick;
   * `newPlayer`: the counter to the largest visible role group half the time, a random affordable unit otherwise).
   */
  train: 'weighted' | 'cheapest' | 'heavyRanged' | 'random' | 'mono' | 'melee' | 'counter' | 'cheapAnswer' | 'newPlayer' | 'baitSwitch';
  /** No training before this match time (ms) unless the gate is threatened (the steady opener trains from 0:06). */
  trainFromMs?: number;
  /** No Economy income pick before this match time (ms; the steady opener's Granary comes at 0:20). */
  incomeFromMs?: number;
  /** Saves for a due research pick (the income pick or the list's next) before training, unless threatened. */
  researchSaves?: boolean;
  /**
   * Decides every this many ticks instead of every 0.5 s (SK13's slow twin decides every 3 s); with
   * `decisionJitterTicks`, each gap is drawn from [decisionTicks, decisionTicks + jitter] (SK9b's new player: 1.5-2.5 s).
   */
  decisionTicks?: number;
  decisionJitterTicks?: number;
  /**
   * Item 58's lane levers (design 3.2-3.3, section 4 SK3), each one habit on top of the script:
   * - `ageWindow` (change 1): while the foe is an age ahead, Hold inside the turret cover and keep the bank; for 20 s
   *   after reaching an age the foe has not, Charge and spend the bank.
   * - `hornAware` (change 2): while the enemy Last Stand is armed and its base is above 12%, Hold at the flag (outside
   *   the 450 lu band) and keep the bank, until the stand fires.
   * - `siegeAware` (change 2): from Siege − 30 s, Charge (stage past the middle) without spending the bank.
   * - `fallBack` (change 7): Fall back when the visible enemy army is worth ≥ 1.3× its own (its built turrets' value
   *   counted on its side) with the enemy front in its half, Charge otherwise.
   */
  ageWindow?: boolean;
  /**
   * BALANCE-WINDOW-1 part A: Charge and release the bank for 20 s after an enemy Legendary it saw alive is gone (no
   * rule: the window a fallen Legendary leaves by itself).
   */
  deathPush?: boolean;
  hornAware?: boolean;
  siegeAware?: boolean;
  fallBack?: boolean;
  /** `mono`: the role group trained. */
  mono?: MonoGroup;
  /**
   * `tunnel_stack`: the tray's card of this role group is trained `n` at a time, all at once once the bank holds them
   * (a {@link TrainGroup} with `together`, set per age from the tray); none in an age without one.
   */
  stack?: { mono: MonoGroup; n: number };
  /**
   * `mono` with no group card in the tray: `random` (A16.5, the default) trains any tray unit; `infantry` trains the
   * tray's Infantry Commons (`mono_legion`: "other ages their Infantry Common", item 45 5.6).
   */
  monoFallback?: 'random' | 'infantry';
  /** Trains a card with a formation role twice in a row, so the pair can link (A18.17.5; `formation_ball`). */
  pairs?: boolean;
  /**
   * Saves for a picked unit it cannot afford yet: the pick stays its next one until trained, and no research is
   * bought meanwhile (the Balanced script re-rolls every decision and researches first, so a 150-200 gold card is
   * rarely picked with the gold in hand). A threat at the gate or a new age drops the saved pick. The drop-1
   * proxies built around a dear card use it (the Legion, the chargers, the siege range Epic).
   */
  savePick?: boolean;
  /**
   * Frequency-neutral counter-and-bank (SK13, the lead's decision 5): the counter pick changes only when the largest
   * visible enemy group changes (a pick with no enemy in sight stays until trained), and a released bank spends exactly
   * `bankTo`, so the wave is the same size however often the script looks; gold above it starts the next bank.
   */
  hysteresis?: boolean;
  /** Power: `value` casts on a clump, `full` casts on auto-aim as soon as the ring is full. */
  /** Tray-slot weights for `weighted` training (slots 5 and 6, A18.9's sixth and seventh, default to 0). */
  weights: [number, number, number, number, number] | [number, number, number, number, number, number, number];
  /** Economy income research to buy: Granary, then Market (A18.5.4; the Treasury levels before). */
  income: number;
  /** Save for the income research before training (unless the base is threatened). */
  incomeFirst: boolean;
  /** War Council picks in preference order (A18.5): the first one that can start is researched when the slot is free. */
  research: readonly string[];
  /** No listed research before this match time (ms). */
  researchFromMs?: number;
  /** Mounts to fill with turrets. */
  turrets: number;
  /**
   * Queue item 12 prototype (content with turret paths only, addendum A.7): the rank every built turret is taken to
   * as gold allows (rank III takes `rankBranch`, default Heavy Shot). On top of it the old Defences picks map to
   * ranks there, as they left the Council (A.4): `defences.arsenal` asks rank I, `defences.quick_loaders` rank II.
   * Off the switch it does nothing.
   */
  turretRanks?: number;
  rankBranch?: 0 | 1;
  /**
   * The Mint option of the exploit suite (ECON-MEASURE; Mint content only): the script places its Fort card, a Mint, by
   * the forts tool's Mint seat rule (`MintPlacer`: `rush` from 0:20 on a quiet lane, saving for it; `pad0` on pad 160
   * whenever allowed). Its plan must carry the Mint in the Fort slot (`withMintPlan`); without one it never places.
   */
  mintSeat?: MintDriverOptions;
  modernise: boolean;
  /**
   * `hold` at `holdP` (default the 320 line), `fallback` (A18.4.2), `massThenCharge` holds until the pop
   * cap, `flagBall` holds at `holdP` and charges at the pop cap or in Siege, `toggle` flips Charge and Hold
   * on every engagement (the stance toggler), `dance` falls back the moment its front is in a fight and
   * charges again the moment it is not (the stance dancer, owner decision 2026-10-07: no stance cooldown).
   */
  stance: 'charge' | 'hold' | 'massThenCharge' | 'fallback' | 'flagBall' | 'toggle' | 'dance';
  /**
   * The script's own minimum gap between two stance changes, ticks (default 60, the 3 s rhythm every
   * proxy kept while the sim had a 3 s cooldown). The sim has none since 2026-10-07.
   */
  stanceGapTicks?: number;
  /** Re-checks its stance this often, ticks, between its 0.5 s decisions (the stance dancer: 2). */
  stanceEveryTicks?: number;
  /** Hold flag p in lu (A18.4.2: 320-800). */
  holdP?: number;
  /** `never`: stays in the first age (the `idle` proxy). */
  evolve: 'asap' | 'bank' | 'never';
  power: 'value' | 'beforeEvolve' | 'full';
  /** Whole gold kept back before training. */
  reserve: number;
  /** Trains only while fewer own (non-summoned) units than this are alive. */
  maxAlive?: number;
  /** Banks to this much gold, then spends it all (a wave); threats are answered at once. */
  bankTo?: number;
  /** `value` power: the zone must hold this much enemy value (whole gold); default: 3 units near mid. */
  powerMinValue?: number;
  /** Evolve waits up to this long for no enemy ground unit within 300 lu of the own gate. */
  safeEvolveMs?: number;
  /** Last Stand only when this many enemies are within 450 lu (default: whenever armed). */
  lastStandFoes?: number;
  /** A2.9.12 power habit (overrides `power`). */
  powerHabit?: PowerHabit;
  /** A2.9.12 wave proxies (with `bankTo`): `bait` lures the enemy's Home power before the banked wave goes. */
  wave?: 'plain' | 'bait';
  /**
   * Queue item 28's prototype (`tools/leadHabits.ts`): the lead habit it plays on top of its macro play when the match
   * allows leading, and how often it looks (ticks; default 6, 300 ms).
   */
  leadHabit?: LeadHabitKind;
  leadEveryTicks?: number;
  plan(content: CompiledContent): Plan;
}

const TICKS_PER_DECISION = 10;
/** 300 ms, the reaction floor bots also respect (A7.3). */
export const PROXY_DELAY_TICKS = 6;
/** Enemy units this close to our gate (milli-lu) count as a threat. */
const THREAT_P = 450_000;
const CHARGED_PPM = 1_000_000;
/** `deathPush` (BALANCE-WINDOW-1 part A): how long the push lasts after an enemy Legendary falls (20 s). */
const DEATH_PUSH_TICKS = 400;
/** The XP cap is 1.5× the threshold (A2.4); `xpBp` is XP in bp of the threshold. */
const BANK_XP_BP = 14_500;

const splashy = (u: UnitDef): boolean =>
  u.attacks.some((a) => (a.splashRadius ?? 0) > 0) || u.abilities.some((ab) => ab.kind === 'callStrike' || ab.kind === 'onDeathExplode');
const healer = (u: UnitDef): boolean => u.abilities.some((ab) => ab.kind === 'heal');

/** Puts `cards` into the loadout's unit slots `slots` (in order), skipping cards already present. */
function placeUnits(l: Loadout, cards: CardId[], slots: number[], keep: (id: CardId | null) => boolean): void {
  const free = slots.filter((s) => !keep(l.units[s] ?? null));
  for (const c of cards) {
    if (l.units.includes(c)) continue;
    const s = free.shift();
    if (s === undefined) return;
    l.units[s] = c;
  }
}

/** BALANCE-WINDOW-1 part A: the baseline plan with both of each age's Legendaries in slots 6 and 7. */
function legendaryPlan(content: CompiledContent): Plan {
  const plan = clonePlan(baselinePlan(content));
  for (const age of agesOf(content)) {
    const l = plan[age] as Loadout;
    const ids = unitsOfAge(content, age).filter((u) => u.rarity === 'legendary').map((u) => u.id);
    if (ids[0]) l.units[5] = ids[0];
    if (ids[1]) l.units[6] = ids[1];
  }
  return plan;
}

function splashPlan(content: CompiledContent): Plan {
  const plan = clonePlan(baselinePlan(content));
  for (const age of agesOf(content)) {
    const l = plan[age] as Loadout;
    const isSplash = (id: CardId | null): boolean => id !== null && content.units[id] !== undefined && splashy(content.units[id]);
    // A18.9: a bigger deck stacks more: the two empty slots first, then Support and Heavy.
    placeUnits(l, unitsOfAge(content, age).filter(splashy).map((u) => u.id), [5, 6, 4, 2], isSplash);
    const splashTurrets = turretsOfAge(content, age).filter((t) => (t.attack.splashRadius ?? 0) > 0);
    const [first, second] = splashTurrets;
    if (first && !l.turrets.includes(first.id)) l.turrets[1] = first.id;
    if (second && !l.turrets.includes(second.id)) l.turrets[0] = second.id;
  }
  return plan;
}

function healPlan(content: CompiledContent): Plan {
  const plan = clonePlan(baselinePlan(content));
  for (const age of agesOf(content)) {
    const l = plan[age] as Loadout;
    const heal = unitsOfAge(content, age).filter(healer).map((u) => u.id);
    placeUnits(l, heal, [5, 6, 4, 1], (id) => id !== null && content.units[id] !== undefined && healer(content.units[id]));
  }
  return plan;
}

const base = (content: CompiledContent): Plan => baselinePlan(content);

/** A Long range unit (H6, A5.1): a Ranged-group unit whose first attack is an arc with a minimum range. */
export function isLongRange(u: UnitDef): boolean {
  const a = u.attacks[0];
  const arc = a?.projectile !== undefined && 'arc' in a.projectile && a.projectile.arc === true;
  return u.group === 'ranged' && arc && (a?.minRange ?? 0) > 0;
}

/** The baseline plan with each age's Long range card in the Ranged slot (slot 1). */
export function longRangePlan(content: CompiledContent): Plan {
  const plan = clonePlan(baselinePlan(content));
  for (const age of agesOf(content)) {
    const lr = unitsOfAge(content, age).find(isLongRange);
    if (lr) (plan[age] as Loadout).units[1] = lr.id;
  }
  return plan;
}

/** The baseline plan with a Field power of `family` in every age that has one (the starter elsewhere). */
function fieldFamilyPlan(content: CompiledContent, families: readonly PowerDef['family'][]): Plan {
  const plan = clonePlan(baselinePlan(content));
  for (const age of agesOf(content)) {
    const l = plan[age] as Loadout;
    for (const fam of families) {
      const pw = Object.values(content.powers).find((p) => p.age === age && p.slot === 'field' && p.family === fam);
      if (pw) {
        l.powers = { ...l.powers, field: pw.id };
        break;
      }
    }
  }
  return plan;
}
const dropPlan = (content: CompiledContent): Plan => fieldFamilyPlan(content, ['drop']);
const frontPlan = (content: CompiledContent): Plan => fieldFamilyPlan(content, ['frontBarrage', 'charge']);
const strikePlan = (content: CompiledContent): Plan => fieldFamilyPlan(content, ['strike']);

/** Puts `card` into troop slot `slot` unless the loadout fields it already (a null card changes nothing). */
function setSlot(l: Loadout, slot: number, card: CardId | null | undefined): void {
  if (card && !l.units.includes(card)) l.units[slot] = card;
}

/** The baseline plan with the age's cards of a role in the two empty troop slots (A18.9), Legendaries last. */
const rolePlan =
  (has: (u: UnitDef) => boolean) =>
  (content: CompiledContent): Plan => {
    const plan = clonePlan(baselinePlan(content));
    for (const age of agesOf(content)) {
      placeUnits(
        plan[age] as Loadout,
        unitsWith(content, age, has).map((u) => u.id),
        [5, 6],
        () => false,
      );
    }
    return plan;
  };
const raiderPlan = rolePlan(isRaiderCard);
const momentumPlan = rolePlan(isMomentum);
const hardenedPlan = rolePlan(isHardened);
const legionPlan = rolePlan(isTestudo);

/** `cover_ball`: the age's Cover troop in the Infantry slot and its other Ranged cards in the empty slots. */
function coverBallPlan(content: CompiledContent): Plan {
  const plan = clonePlan(baselinePlan(content));
  for (const age of agesOf(content)) {
    const l = plan[age] as Loadout;
    setSlot(l, 0, unitsWith(content, age, hasCover)[0]?.id);
    placeUnits(
      l,
      unitsWith(content, age, (u) => u.group === 'ranged' && u.rarity !== 'legendary').map((u) => u.id),
      [5, 6],
      () => false,
    );
  }
  return plan;
}

/**
 * Formation roles in the order `formation_ball` fields them (A18.17.5: walls, phalanxes, wedges, packs, then drop 2's
 * firing lines; no drop-1 card has `line`, so drop 1's plans are unchanged).
 */
const FORMATION_ORDER = ['cover', 'shove', 'reach', 'charger', 'beast', 'line'] as const;

/** Commons first: more, cheaper bodies to link (A18.17.5 formations do not grow with size). */
const RARITY_ORDER: Readonly<Record<UnitDef['rarity'], number>> = { common: 0, rare: 1, epic: 2, legendary: 3 };

/**
 * `formation_ball`: the baseline (its Infantry, Heavy and Anti-heavy are formation members in drop 1) plus the
 * age's other members in the empty slots, in the order of {@link FORMATION_ORDER}, Commons first; a summoner whose
 * summons have a role counts as that role (the Kennel Master's hounds and the Beast Caller's pups are beasts).
 */
function formationPlan(content: CompiledContent): Plan {
  const plan = clonePlan(baselinePlan(content));
  const roleOf = (u: UnitDef): string | undefined => u.formation ?? content.units[summonOf(u) ?? '']?.formation;
  for (const age of agesOf(content)) {
    const members = FORMATION_ORDER.flatMap((r) =>
      unitsWith(content, age, (u) => u.rarity !== 'legendary' && roleOf(u) === r)
        .map((u, i) => ({ u, i }))
        .sort((a, b) => RARITY_ORDER[a.u.rarity] - RARITY_ORDER[b.u.rarity] || a.i - b.i)
        .map(({ u }) => u.id),
    );
    placeUnits(plan[age] as Loadout, members, [5, 6], () => false);
  }
  return plan;
}

/** `siege_turtle`: the siege range Epic in the Support slot (A2.14: an Epic takes it) and a Cover troop. */
function siegeTurtlePlan(content: CompiledContent): Plan {
  const plan = clonePlan(baselinePlan(content));
  for (const age of agesOf(content)) {
    const l = plan[age] as Loadout;
    setSlot(l, 4, unitsWith(content, age, isSiegeRange)[0]?.id);
    setSlot(l, 5, unitsWith(content, age, hasCover)[0]?.id);
  }
  return plan;
}

/** `legion_screen`: the testudo card and the Long range Rare in the empty slots (the baseline keeps the Ranged Common and the aura Support). */
function legionScreenPlan(content: CompiledContent): Plan {
  const plan = clonePlan(baselinePlan(content));
  for (const age of agesOf(content)) {
    const l = plan[age] as Loadout;
    setSlot(l, 5, unitsWith(content, age, isTestudo)[0]?.id);
    setSlot(l, 6, unitsOfAge(content, age).find(isLongRange)?.id);
  }
  return plan;
}

/**
 * `longrange_ball`: the age's Long range Rare in the seventh troop slot (A18.9); the baseline keeps the Ranged Common
 * and the aura Support. On the live content this is `legion_screen`'s plan (the testudo slot stays empty there).
 */
function longRangeBallPlan(content: CompiledContent): Plan {
  const plan = clonePlan(baselinePlan(content));
  for (const age of agesOf(content)) setSlot(plan[age] as Loadout, 6, unitsOfAge(content, age).find(isLongRange)?.id);
  return plan;
}

/**
 * A shield troop, read the way the bot reads one (`src/ai/book.ts` UnitCard.shieldWall): an Infantry Common with the
 * Shield Wall (the `resist` ability against attacks from range, A5.3) or, on a signature drop's content, its Cover
 * (A18.17.4) or the testudo (A18.17.6). Drop 1 gives the Hide Shield, the Shield Bearer and the Footman Cover in place
 * of `resist` (F1-AI's item 7: reading `resist` alone left the Bonker and the Hoplite in front there). The live content
 * has no Cover and no testudo, and every `resist` of its troops is against range, so its plans are as before.
 */
export const hasShieldWall = (u: UnitDef): boolean =>
  u.group === 'infantry' &&
  u.rarity === 'common' &&
  u.abilities.some((a) => (a.kind === 'resist' && a.minSourceRange > 0) || a.kind === 'cover' || a.kind === 'testudo');

/**
 * `shield_ball`: `cover_ball`'s plan on the live rules: the age's Shield Wall Infantry Common in the Infantry slot and
 * its other non-Legendary Ranged cards in the empty slots. In Short War these are the cards of G5's ablation live entry
 * (Hide Shield, Shield Bearer and Footman in front; on drop 1's content the same cards with their Cover); later ages
 * field their own Shield Wall troop.
 */
function shieldBallPlan(content: CompiledContent): Plan {
  const plan = clonePlan(baselinePlan(content));
  for (const age of agesOf(content)) {
    const l = plan[age] as Loadout;
    setSlot(l, 0, unitsWith(content, age, hasShieldWall)[0]?.id);
    placeUnits(
      l,
      unitsWith(content, age, (u) => u.group === 'ranged' && u.rarity !== 'legendary').map((u) => u.id),
      [5, 6],
      () => false,
    );
  }
  return plan;
}

/** `legion_push`: the testudo card, a siege engine behind it, and a Field buff (a ward, else a rally) in the Field slot. */
function legionPushPlan(content: CompiledContent): Plan {
  const plan = fieldFamilyPlan(content, ['ward', 'rally']);
  for (const age of agesOf(content)) {
    const l = plan[age] as Loadout;
    setSlot(l, 5, unitsWith(content, age, isTestudo)[0]?.id);
    setSlot(l, 6, unitsWith(content, age, isSiegeEngine)[0]?.id);
  }
  return plan;
}

const tunnelPlan = rolePlan(isTunneler);

/** `line_ball`: the age's `line` card in the Ranged slot (the baseline's Ranged Common already is one in drop 2). */
function lineBallPlan(content: CompiledContent): Plan {
  const plan = clonePlan(baselinePlan(content));
  for (const age of agesOf(content)) setSlot(plan[age] as Loadout, 1, unitsWith(content, age, isLine)[0]?.id);
  return plan;
}

/**
 * Item 15 phase 4 (`item15-samurai-age.md` 4.10 G5), roles from content fields: `mono_draw` and `draw_hold` put the
 * age's First Cut troop (the `draw` ability) in the sixth troop slot where the age has one; `draw_hold` adds its Cover
 * troop in front (the Infantry slot) and keeps the Anti-heavy slot (the Teppo Gunner in the Samurai Age). Both change
 * only ages that hold a First Cut troop; every other age keeps the baseline plan's cards (push 19 FIX 1), played the
 * proxy's way: `draw_hold` with its own weights and stance, `mono_draw` by the mono rule (its First Cut troop where the
 * age has one, else a uniform pick over the tray; not by weights). So a G5 row over a mixed format reads the Samurai Age's build and, elsewhere, the baseline cards played
 * that way.
 */
function drawPlan(content: CompiledContent): Plan {
  const plan = clonePlan(baselinePlan(content));
  for (const age of agesOf(content)) {
    const l = plan[age] as Loadout;
    const cut = unitsWith(content, age, isDraw)[0]?.id;
    if (cut && !l.units.includes(cut)) setSlot(l, 5, cut);
  }
  return plan;
}

function drawHoldPlan(content: CompiledContent): Plan {
  const plan = clonePlan(baselinePlan(content));
  for (const age of agesOf(content)) {
    const l = plan[age] as Loadout;
    const cut = unitsWith(content, age, isDraw)[0]?.id;
    if (!cut) continue;
    // the Cover troop takes the Infantry slot first; the First Cut troop it may displace goes to the sixth slot
    const cover = unitsWith(content, age, hasCover)[0]?.id;
    if (cover && !l.units.includes(cover)) setSlot(l, 0, cover);
    if (!l.units.includes(cut)) setSlot(l, 5, cut);
  }
  return plan;
}

/** The age's spotter: a Ranged marker that is not its Long range card (the Whistle Archer in the Samurai Age). */
const isSpotter = (u: UnitDef): boolean => u.group === 'ranged' && isMarker(u) && !isLongRange(u);

/**
 * `spot_ball`: the spotted long-range ball: the age's spotter (the Whistle Archer) in the Ranged slot, its Long range
 * Rare (the Far Shot) in the seventh slot and its siege range Epic (the Province Breaker) in the sixth, held at the
 * flag. Read from fields: `isSpotter`, `isLongRange`, `isSiegeRange`. Only ages with a spotter change; every other age
 * keeps the baseline plan's cards, played with this proxy's weights (push 19 FIX 1).
 */
function spotBallPlan(content: CompiledContent): Plan {
  const plan = clonePlan(baselinePlan(content));
  for (const age of agesOf(content)) {
    const l = plan[age] as Loadout;
    const spotter = unitsWith(content, age, isSpotter)[0]?.id;
    if (!spotter) continue;
    if (!l.units.includes(spotter)) setSlot(l, 1, spotter);
    const far = unitsOfAge(content, age).find(isLongRange)?.id;
    if (far && !l.units.includes(far)) setSlot(l, 6, far);
    const siege = unitsWith(content, age, isSiegeRange)[0]?.id;
    if (siege && !l.units.includes(siege)) setSlot(l, 5, siege);
  }
  return plan;
}

/** `focus_wall`: the Cover troop in the Infantry slot and the Focus troop in the Anti-heavy slot (a Phalanx). */
function focusWallPlan(content: CompiledContent): Plan {
  const plan = clonePlan(baselinePlan(content));
  for (const age of agesOf(content)) {
    const l = plan[age] as Loadout;
    setSlot(l, 0, unitsWith(content, age, hasCover)[0]?.id);
    setSlot(l, 3, unitsWith(content, age, isFocus)[0]?.id);
  }
  return plan;
}

/**
 * The researching Balanced script (A18.12 reference): Granary first, then a Troops line for the classes
 * of the baseline plan, the Defences range pick and the rank II abilities as they open.
 */
const BALANCED_RESEARCH: readonly string[] = [
  'troops.infantry.weapons',
  'defences.watchtowers',
  'troops.heavy.plating',
  'troops.antiArmor.hunters',
  'troops.infantry.rush',
  'troops.heavy.trample',
  'economy.market',
  'troops.support.field_care',
  'troops.support.war_drums',
  'defences.arsenal',
  'troops.ranged.weapons',
];

/** The flag ball's research (A18.12): Ranged and Support lines, Bulwark, Mail, Shield Wall and War Horns. */
const FLAG_BALL_RESEARCH: readonly string[] = [
  'troops.ranged.weapons',
  'troops.support.field_care',
  'troops.support.rally',
  'troops.heavy.plating',
  'troops.heavy.bulwark',
  'troops.infantry.mail',
  'troops.infantry.shield_wall',
  'command.war_horns',
];

const BALANCED: Strategy = {
  id: 'balanced',
  title: 'Balanced reference player (researching)',
  train: 'weighted',
  weights: [4, 3, 2, 2, 1],
  income: 1,
  incomeFirst: false,
  research: BALANCED_RESEARCH,
  researchFromMs: 30000,
  turrets: 2,
  modernise: true,
  stance: 'charge',
  evolve: 'asap',
  power: 'value',
  reserve: 0,
  plan: base,
};

/**
 * Item 58's steady opener (design item58-strategic-depth 3.1, systems note 3.3): one turret at 0:00, the Granary and
 * six research picks from 0:20, trains from 0:06, never banks. The six picks are the first six of the Balanced list
 * (the scratch policies of the design pass are not in the repository; this is the design's text rebuilt).
 */
const STEADY: Strategy = {
  ...BALANCED,
  id: 'steady',
  title: 'Steady opener (one turret at 0:00, Granary and six picks from 0:20, trains from 0:06)',
  turrets: 1,
  income: 1,
  incomeFromMs: 20_000,
  research: BALANCED_RESEARCH.slice(0, 6),
  researchFromMs: 20_000,
  researchSaves: true,
  trainFromMs: 6_000,
};

/** "Bank about 400 gold, then send it all" (design 0, R1). */
const SKILL_BANK = 400;

/** The board's reference, the two-rule script: the steady opener that counter-picks and banks 400 (design 3.1). */
const STEADY_CTRBANK: Strategy = {
  ...STEADY,
  id: 'steady_ctrbank',
  title: 'Counter and bank (the two-rule script: steady opener, counter-pick, bank 400, then all in)',
  train: 'counter',
  bankTo: SKILL_BANK,
  wave: 'plain',
};

/** SK9b's plan: the starter kit of every age (A3, `src/tutorial/scripts.ts`), the plan of matches 3-20. */
function newPlayerPlan(content: CompiledContent): Plan {
  const plan: Plan = {};
  for (const age of agesOf(content)) plan[age] = starterLoadout(content, age);
  return plan;
}

/** `cheapAnswer`: a counter score (0-1 of the counter matrix, value-weighted) that holds: the 5,500 bp reference. */
export const CHEAP_ANSWER_SCORE = 0.55;
/** `bait_switch`: the enemy army counts as answering the spam once it scores this against the spam card. */
export const BAIT_SWITCH_SCORE = 0.6;

/** The A16.5 mono family set-up (mono groups at m = 100%): no turrets, no research, powers when full. */
const MONO: Omit<Strategy, 'id' | 'title'> = { ...BALANCED, train: 'mono', income: 0, research: [], turrets: 0, modernise: false, power: 'full' };

/**
 * The Mint seats a script can carry (`Strategy.mintSeat`): the forts tool's `MINT_SEATS` (`tools/lib/fortMatch.ts`),
 * restated here because that module imports this one. `rush`: from 0:20 while no enemy ground unit is within 600 lu
 * of the gate, saving for it, on the most rearward safe Home pad; `pad0`: on pad 0 (p 160) whenever the rules allow.
 */
export const MINT_SEAT_RUSH: MintDriverOptions = { fromTick: 400, clearLu: 600, pad: 'rear', save: true };
export const MINT_SEAT_PAD0: MintDriverOptions = { fromTick: 0, clearLu: null, pad: 0, save: false };

export const STRATEGIES: Record<ProxyId, Strategy> = {
  balanced: BALANCED,
  eco_greed: {
    ...BALANCED,
    id: 'eco_greed',
    title: 'Economy greed (Granary, Market, Bounty Hunters first)',
    income: 2,
    incomeFirst: true,
    research: ['economy.bounty_hunters', ...BALANCED_RESEARCH],
    researchFromMs: 0,
  },
  turret_turtle: {
    ...BALANCED,
    id: 'turret_turtle',
    title: '4-turret turtle with Hold',
    weights: [2, 4, 1, 3, 1],
    turrets: 4,
    stance: 'hold',
    reserve: 50,
  },
  cheap_spam: { ...BALANCED, id: 'cheap_spam', title: 'Cheapest-unit spam', train: 'cheapest', income: 0, research: [], turrets: 1 },
  bait_switch: { ...BALANCED, id: 'bait_switch', title: 'Cheapest-unit spam until answered, then what beats the answer', train: 'baitSwitch', income: 0, research: [], turrets: 1 },
  heavy_ranged: { ...BALANCED, id: 'heavy_ranged', title: 'Heavy plus mass Ranged at the pop cap', train: 'heavyRanged', stance: 'massThenCharge' },
  mass_splash: { ...BALANCED, id: 'mass_splash', title: 'Mass splash', weights: [2, 1, 3, 3, 3, 3, 3], plan: splashPlan },
  heal_stack: { ...BALANCED, id: 'heal_stack', title: 'Heal stacking', weights: [1, 1, 3, 1, 5, 5, 5], plan: healPlan },
  xp_bank: { ...BALANCED, id: 'xp_bank', title: 'XP bank and double evolve', evolve: 'bank' },
  power_on_evolve: { ...BALANCED, id: 'power_on_evolve', title: 'Power saved for evolve moments', power: 'beforeEvolve' },
  random_spam: { ...BALANCED, id: 'random_spam', title: 'Random spam', train: 'random', income: 0, research: [], turrets: 0, modernise: false, power: 'full' },
  mono_heavy: { ...BALANCED, id: 'mono_heavy', title: 'Mono Heavy spam', train: 'mono', mono: 'heavy', income: 0, research: [], turrets: 0, modernise: false, power: 'full' },
  mono_ranged: { ...BALANCED, id: 'mono_ranged', title: 'Mono Ranged spam', train: 'mono', mono: 'ranged', income: 0, research: [], turrets: 0, modernise: false, power: 'full' },
  mono_antiair: { ...BALANCED, id: 'mono_antiair', title: 'Mono anti-air spam', train: 'mono', mono: 'antiAir', income: 0, research: [], turrets: 0, modernise: false, power: 'full' },
  // The per-age lane gate (exploits `lane.*`): only the Anti-heavy card, set up like `mono_heavy`.
  mono_antiheavy: { ...BALANCED, id: 'mono_antiheavy', title: 'Mono Anti-heavy', train: 'mono', mono: 'antiArmor', income: 0, research: [], turrets: 0, modernise: false, power: 'full' },
  // H6 Long range (A5.1): only the Long range card, set up like `mono_heavy`; and the turtle behind it.
  mono_longrange: { ...BALANCED, id: 'mono_longrange', title: 'Mono Long range', train: 'mono', mono: 'longRange', income: 0, research: [], turrets: 0, modernise: false, power: 'full', plan: longRangePlan },
  few_then_evolve: { ...BALANCED, id: 'few_then_evolve', title: 'A few soldiers, then evolve', income: 0, research: [], turrets: 1, maxAlive: 4 },
  rush: { ...BALANCED, id: 'rush', title: 'All-out melee rush', train: 'melee', income: 0, research: [], turrets: 0, modernise: false, power: 'full' },
  save_counter: {
    ...BALANCED,
    id: 'save_counter',
    title: 'Save-and-counter (skilled player)',
    train: 'counter',
    turrets: 2,
    income: 1,
    research: ['troops.infantry.weapons', 'troops.antiArmor.hunters', 'defences.watchtowers', 'troops.heavy.plating', 'troops.infantry.rush', 'troops.antiArmor.skirmish'],
    researchFromMs: 30000,
    bankTo: 300,
    powerMinValue: 350,
    safeEvolveMs: 2000,
    lastStandFoes: 4,
  },
  no_research: { ...BALANCED, id: 'no_research', title: 'Balanced without research', income: 0, research: [] },
  // Queue item 12 prototype (addendum A.7): rows for `--upgrades 1`; off the switch they play as their names allow.
  no_upgrades: { ...BALANCED, id: 'no_upgrades', title: 'Balanced without research or turret ranks', income: 0, research: [], turretRanks: 0 },
  turret_rank_turtle: {
    ...BALANCED,
    id: 'turret_rank_turtle',
    title: 'Turret rank turtle (Hold at 320, 4 turrets ranked to III, Watchtowers, Thick Walls, Keep Walls)',
    weights: [2, 4, 1, 3, 1],
    turrets: 4,
    turretRanks: 3,
    stance: 'hold',
    holdP: 320,
    reserve: 50,
    research: ['defences.watchtowers', 'defences.thick_walls', 'defences.keep_walls', 'troops.ranged.long_draw', 'economy.market'],
    researchFromMs: 0,
  },
  keep_turtle: {
    ...BALANCED,
    id: 'keep_turtle',
    title: 'Keep turtle (Fall back, 3 turrets, Thick Walls, Keep Walls, Bastion, Last Stand Drill)',
    weights: [2, 4, 1, 3, 1],
    turrets: 3,
    turretRanks: 1,
    stance: 'fallback',
    reserve: 50,
    research: ['defences.thick_walls', 'defences.keep_walls', 'defences.bastion', 'command.last_stand_drill', 'troops.ranged.long_draw', 'economy.market'],
    researchFromMs: 0,
  },
  drill_rush: {
    ...BALANCED,
    id: 'drill_rush',
    title: 'Drilled Infantry rush (Weapons, Rush, War Horns)',
    train: 'melee',
    income: 0,
    research: ['troops.infantry.weapons', 'command.war_horns', 'troops.infantry.rush', 'troops.heavy.weapons', 'troops.heavy.trample'],
    researchFromMs: 0,
    turrets: 0,
    modernise: false,
    power: 'full',
  },
  tech_turtle: {
    ...BALANCED,
    id: 'tech_turtle',
    title: 'Tech turtle (Defences first, Hold at home, 4 turrets)',
    weights: [2, 4, 1, 3, 1],
    turrets: 4,
    stance: 'hold',
    reserve: 50,
    research: ['defences.watchtowers', 'defences.arsenal', 'troops.ranged.long_draw', 'troops.antiArmor.hunters', 'troops.antiArmor.ambush', 'economy.market'],
    researchFromMs: 0,
  },
  flag_ball: {
    ...BALANCED,
    id: 'flag_ball',
    title: 'Flag ball (Hold at 800: Ranged, Support auras, Bulwark, Shield Wall)',
    weights: [2, 4, 3, 1, 3],
    stance: 'flagBall',
    holdP: 800,
    research: FLAG_BALL_RESEARCH,
  },
  fallback_turtle: {
    ...BALANCED,
    id: 'fallback_turtle',
    title: 'Fall-back turtle (Fall back, 4 turrets, Defences)',
    weights: [2, 4, 1, 3, 1],
    turrets: 4,
    stance: 'fallback',
    reserve: 50,
    research: ['defences.quick_loaders', 'defences.arsenal', 'troops.ranged.long_draw', 'economy.market'],
    researchFromMs: 0,
  },
  // No stance cooldown since 2026-10-07: the toggler flips at every 0.5 s decision while its front fights.
  stance_toggler: { ...BALANCED, id: 'stance_toggler', title: 'Stance toggler (flips on every engagement)', stance: 'toggle', stanceGapTicks: 10 },
  stance_dancer: {
    ...BALANCED,
    id: 'stance_dancer',
    title: 'Stance dancer (Fall back in every fight, Charge again at once; checked every 0.1 s)',
    stance: 'dance',
    stanceGapTicks: 2,
    stanceEveryTicks: 2,
  },
  longrange_turtle: {
    ...BALANCED,
    id: 'longrange_turtle',
    title: 'Long range turtle (Hold, 4 turrets, Long range shelling from behind)',
    weights: [2, 5, 1, 3, 1],
    turrets: 4,
    stance: 'hold',
    reserve: 50,
    research: ['troops.ranged.long_draw', 'defences.watchtowers', ...BALANCED_RESEARCH],
    plan: longRangePlan,
  },
  // A2.9.12 power proxies.
  power_hoarder: {
    ...BALANCED,
    id: 'power_hoarder',
    title: 'Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit)',
    weights: [2, 4, 1, 3, 1],
    turrets: 4,
    stance: 'hold',
    holdP: 480,
    reserve: 50,
    powerHabit: 'hoard',
  },
  home_turtle: {
    ...BALANCED,
    id: 'home_turtle',
    title: 'Home turtle (Hold at 320, 4 turrets, both starters on every wave)',
    weights: [2, 4, 1, 3, 1],
    turrets: 4,
    stance: 'hold',
    holdP: 320,
    reserve: 50,
    powerHabit: 'homeWave',
  },
  power_spam: { ...BALANCED, id: 'power_spam', title: 'Power spam (both slots on every reload)', powerHabit: 'spam' },
  no_power: { ...BALANCED, id: 'no_power', title: 'No power (never casts)', powerHabit: 'never' },
  plain_wave: { ...BALANCED, id: 'plain_wave', title: 'Plain wave (bank 500, then all in)', bankTo: 500, wave: 'plain' },
  bait_wave: { ...BALANCED, id: 'bait_wave', title: 'Bait, then wave (150 g of bait into a full Home ring, then the 500 bank)', bankTo: 500, wave: 'bait' },
  drop_spam: { ...BALANCED, id: 'drop_spam', title: 'Drop spam (a Drop on every reload)', powerHabit: 'drop', plan: dropPlan },
  runner_reach: { ...BALANCED, id: 'runner_reach', title: 'Runner reach (a lone runner, then Front powers at their staging area)', powerHabit: 'runner', plan: frontPlan },
  gate_sniper: { ...BALANCED, id: 'gate_sniper', title: 'Gate sniper (strikes only at the enemy rear)', powerHabit: 'sniper', plan: strikePlan },
  // A2.10.1 Last Base Standing proxies (`sim-cli lbs`).
  idle: {
    ...BALANCED,
    id: 'idle',
    title: 'Idle (never trains, builds, researches, casts or evolves)',
    income: 0,
    research: [],
    turrets: 0,
    modernise: false,
    evolve: 'never',
    maxAlive: 0,
    powerHabit: 'never',
  },
  rope_runner: {
    ...BALANCED,
    id: 'rope_runner',
    title: 'Rope runner (4 turrets at home, one cheap runner at a time on Charge to steer the Crumble rope)',
    train: 'cheapest',
    turrets: 4,
    reserve: 50,
    stance: 'charge',
    maxAlive: 1,
  },
  // Signature drop 1 (A18.17.14 G5, A18.17.12, item 45 5.6); `--signatures 1`. Roles from content fields.
  raider_rush: { ...MONO, id: 'raider_rush', title: 'Raider rush (only raiders, Charge)', mono: 'raider', plan: raiderPlan },
  cover_ball: {
    ...BALANCED,
    id: 'cover_ball',
    title: 'Cover ball (Cover, mass shooters, Hold at the flag)',
    weights: [3, 3, 0, 1, 1, 3, 3],
    stance: 'flagBall',
    holdP: 800,
    research: FLAG_BALL_RESEARCH,
    plan: coverBallPlan,
  },
  formation_ball: {
    ...BALANCED,
    id: 'formation_ball',
    title: 'Formation ball (hold to form walls and phalanxes, then Charge)',
    weights: [3, 1, 3, 3, 1, 3, 3],
    pairs: true,
    savePick: true,
    stance: 'massThenCharge',
    holdP: 640,
    plan: formationPlan,
  },
  mono_momentum: { ...MONO, id: 'mono_momentum', title: 'Mono Momentum (chargers only)', mono: 'momentum', plan: momentumPlan },
  mono_hardened: { ...MONO, id: 'mono_hardened', title: 'Mono Hardened', mono: 'hardened', plan: hardenedPlan },
  // Two turrets, not four: a 4-turret turtle spends its gold on mounts and never fields the 200 gold Epic (smoke
  // probe 2026-12-15), and the design's set-up is "siege range, Cover, Hold"
  siege_turtle: {
    ...BALANCED,
    id: 'siege_turtle',
    title: 'Siege turtle (siege range, Cover, Hold at home)',
    weights: [2, 3, 1, 2, 3, 3, 0],
    savePick: true,
    turrets: 2,
    stance: 'hold',
    reserve: 50,
    plan: siegeTurtlePlan,
  },
  mono_legion: {
    ...MONO,
    id: 'mono_legion',
    title: 'Mono Legion (every Bronze train a Legion; other ages their Infantry Commons)',
    mono: 'testudo',
    monoFallback: 'infantry',
    plan: legionPlan,
  },
  legion_screen: {
    ...BALANCED,
    id: 'legion_screen',
    title: 'Legion screen (Hold at 800: Legions in front, Long range and Ranged behind, the aura)',
    weights: [1, 3, 1, 1, 2, 4, 3],
    savePick: true,
    stance: 'flagBall',
    holdP: 800,
    research: FLAG_BALL_RESEARCH,
    plan: legionScreenPlan,
  },
  legion_push: {
    ...BALANCED,
    id: 'legion_push',
    title: 'Legion push (Legions and a siege engine on Charge, the Field buff on every reload)',
    weights: [1, 1, 1, 1, 1, 4, 2],
    savePick: true,
    powerHabit: 'buff',
    plan: legionPushPlan,
  },
  // Signature drop 2 (A18.17.17 G5, PLAN-2 6.7); `--signatures 2`. Roles from content fields.
  tunnel_rush: { ...MONO, id: 'tunnel_rush', title: 'Tunnel rush (only tunnelers, Charge)', mono: 'tunnel', plan: tunnelPlan },
  tunnel_stack: { ...BALANCED, id: 'tunnel_stack', title: 'Tunnel stack (Balanced, three tunnelers at once, Charge)', stack: { mono: 'tunnel', n: 3 }, plan: tunnelPlan },
  line_ball: {
    ...BALANCED,
    id: 'line_ball',
    title: 'Line ball (Hold at 800: line infantry in pairs, the Square against charges)',
    weights: [2, 5, 1, 1, 1, 0, 0],
    pairs: true,
    stance: 'flagBall',
    holdP: 800,
    research: FLAG_BALL_RESEARCH,
    plan: lineBallPlan,
  },
  focus_wall: {
    ...BALANCED,
    id: 'focus_wall',
    title: 'Focus wall (Focus troops behind Cover, hold to form up, then Charge)',
    weights: [4, 1, 1, 4, 1, 0, 0],
    pairs: true,
    savePick: true,
    stance: 'massThenCharge',
    holdP: 640,
    plan: focusWallPlan,
  },
  // Item 15 phase 4 (the Samurai Age, `--shogun`; 4.10 G5). Roles from content fields.
  mono_draw: { ...MONO, id: 'mono_draw', title: 'Mono First Cut (only First Cut troops, Charge)', mono: 'draw', plan: drawPlan },
  draw_hold: {
    ...BALANCED,
    id: 'draw_hold',
    title: 'Draw hold (Hold at 800: ready First Cut troops behind Cover, Anti-heavy shooters behind)',
    weights: [3, 1, 0, 3, 1, 4, 0],
    stance: 'flagBall',
    holdP: 800,
    research: FLAG_BALL_RESEARCH,
    plan: drawHoldPlan,
  },
  spot_ball: {
    ...BALANCED,
    id: 'spot_ball',
    title: 'Spot ball (Hold at 800: markers, Long range and siege range held at the flag)',
    weights: [1, 3, 0, 1, 1, 3, 3],
    savePick: true,
    stance: 'flagBall',
    holdP: 800,
    research: FLAG_BALL_RESEARCH,
    plan: spotBallPlan,
  },
  // SIG-AI job 2 (2026-12-21): the held long-range ball, `legion_screen` without the Legion (the sixth troop slot
  // stays empty, so its weight is 0); it saves for its picks like the Legion screen.
  longrange_ball: {
    ...BALANCED,
    id: 'longrange_ball',
    title: 'Long range ball (Hold at 800: Long range and Ranged behind a thin front, the aura)',
    weights: [1, 3, 1, 1, 2, 0, 3],
    savePick: true,
    stance: 'flagBall',
    holdP: 800,
    research: FLAG_BALL_RESEARCH,
    plan: longRangeBallPlan,
  },
  // SIG-AI job 3 (2026-12-22): the held ball behind Shield Wall infantry, `cover_ball`'s settings on the live rules.
  shield_ball: {
    ...BALANCED,
    id: 'shield_ball',
    title: 'Shield ball (Hold at 800: shooters behind Shield Wall infantry)',
    weights: [3, 3, 0, 1, 1, 3, 3],
    stance: 'flagBall',
    holdP: 800,
    research: FLAG_BALL_RESEARCH,
    plan: shieldBallPlan,
  },
  // Queue item 28's prototype rows (item28-unit-control.md 6.17): the Balanced script plus a lead habit.
  // Queue item 42 (design 5.5): the collector stacks. The Mint itself comes from the seat's `MintDriver` (tools/forts.ts).
  mint_rush: { ...BALANCED, id: 'mint_rush', title: 'Collector rush (Granary and Market first, a Mint up whenever it is quiet)', income: 2, incomeFirst: true, researchFromMs: 0 },
  mint_turtle: {
    ...BALANCED,
    id: 'mint_turtle',
    title: '4-turret turtle with Hold, Granary and Market, a Mint on pad 160',
    weights: [2, 4, 1, 3, 1],
    turrets: 4,
    stance: 'hold',
    reserve: 50,
    income: 2,
  },
  // Queue item 42 (design 5.5): the STEADY family's nearest turtle (item 58) with the collector stack.
  mint_steady_turtle: { ...STEADY, id: 'mint_steady_turtle', title: 'Steady, two turrets, Granary and Market, a Mint on pad 160', turrets: 2, income: 2 },
  // ECON-MEASURE: the same two with their Mint seat built in, for the exploit suite (`exploits --mint`).
  greed_mint: { ...BALANCED, id: 'greed_mint', title: 'Collector rush with its Mint (Granary and Market first, a Mint whenever it is quiet)', income: 2, incomeFirst: true, researchFromMs: 0, mintSeat: MINT_SEAT_RUSH },
  steady_turtle_mint: { ...STEADY, id: 'steady_turtle_mint', title: 'Steady, two turrets, Granary and Market, its Mint on pad 160', turrets: 2, income: 2, mintSeat: MINT_SEAT_PAD0 },
  lead_balanced: { ...BALANCED, id: 'lead_balanced', title: 'Balanced, leading sensibly (saves and strikes)', leadHabit: 'balanced' },
  lead_spam: { ...BALANCED, id: 'lead_spam', title: 'Balanced, leading whenever the ring allows (strongest troop forward, Strike on reload)', leadHabit: 'spam' },
  lead_kite: { ...BALANCED, id: 'lead_kite', title: 'Balanced, kiting its best shooter', leadHabit: 'kite' },
  lead_charger: { ...BALANCED, id: 'lead_charger', title: 'Balanced, re-charging a first-hit or Momentum troop', leadHabit: 'charger' },
  lead_saver: { ...BALANCED, id: 'lead_saver', title: 'Balanced, saving every hurt troop', leadHabit: 'saver' },
  lead_balanced_1s: { ...BALANCED, id: 'lead_balanced_1s', title: 'Balanced, leading sensibly, looking once a second', leadHabit: 'balanced', leadEveryTicks: 20 },
  lead_balanced_3s: { ...BALANCED, id: 'lead_balanced_3s', title: 'Balanced, leading sensibly, looking every 3 s', leadHabit: 'balanced', leadEveryTicks: 60 },
  // Item 58's skill board (design 3.1): the steady opener and its family. See STEADY below.
  steady: STEADY,
  steady_wave: { ...STEADY, id: 'steady_wave', title: 'Steady wave (the steady opener, bank 400, then all in)', bankTo: SKILL_BANK, wave: 'plain' },
  steady_counter: { ...STEADY, id: 'steady_counter', title: 'Steady counter (the steady opener, counter-picks what it sees)', train: 'counter' },
  steady_ctrbank: STEADY_CTRBANK,
  greedy_open: { ...BALANCED, id: 'greedy_open', title: "Greedy opener (today's Balanced reference: turrets, Granary and research before troops)" },
  steady_no_research: { ...STEADY, id: 'steady_no_research', title: 'Steady, no research (no Granary, no picks)', income: 0, research: [] },
  steady_no_turret: { ...STEADY, id: 'steady_no_turret', title: 'Steady, no turret', turrets: 0 },
  steady_two_turrets: { ...STEADY, id: 'steady_two_turrets', title: 'Steady, two turrets', turrets: 2 },
  steady_eco: { ...STEADY, id: 'steady_eco', title: 'Steady, Granary and Market', income: 2 },
  steady_late_evolve: { ...STEADY, id: 'steady_late_evolve', title: 'Steady, late evolve (banks XP to the cap)', evolve: 'bank' },
  steady_no_power: { ...STEADY, id: 'steady_no_power', title: 'Steady, never casts', powerHabit: 'never' },
  // SK13: the reference deciding every 3 s instead of every 0.5 s.
  ctrbank_slow: { ...STEADY_CTRBANK, id: 'ctrbank_slow', title: 'Counter and bank, deciding every 3 s (the first SK13)', decisionTicks: 60 },
  ctrbank_hyst: { ...STEADY_CTRBANK, id: 'ctrbank_hyst', title: 'Counter and bank, frequency-neutral (SK13 reference)', hysteresis: true },
  ctrbank_leg2: { ...STEADY_CTRBANK, id: 'ctrbank_leg2', title: "Counter and bank, both of each age's Legendaries (BALANCE-WINDOW-1)", plan: legendaryPlan },
  ctrbank_leg2_push: { ...STEADY_CTRBANK, id: 'ctrbank_leg2_push', title: "Counter and bank, both Legendaries, pushing 20 s after the foe's Legendary falls (no rule)", plan: legendaryPlan, deathPush: true },
  ctrbank_hyst_slow: { ...STEADY_CTRBANK, id: 'ctrbank_hyst_slow', title: 'Counter and bank, frequency-neutral, deciding every 3 s (SK13)', hysteresis: true, decisionTicks: 60 },
  // SK3's built levers: the reference plus one habit each.
  ctrbank_age_window: { ...STEADY_CTRBANK, id: 'ctrbank_age_window', title: 'Counter and bank + the age window (hold when behind in age, press when ahead)', ageWindow: true },
  ctrbank_horn_aware: { ...STEADY_CTRBANK, id: 'ctrbank_horn_aware', title: 'Counter and bank + horn aware (hold outside an armed Last Stand)', hornAware: true },
  ctrbank_siege_aware: { ...STEADY_CTRBANK, id: 'ctrbank_siege_aware', title: 'Counter and bank + Siege aware (stage past the middle at Siege − 30 s)', siegeAware: true },
  ctrbank_cheap_answer: { ...STEADY_CTRBANK, id: 'ctrbank_cheap_answer', title: 'Counter and bank + the cheapest answer that holds', train: 'cheapAnswer' },
  ctrbank_fall_back: { ...STEADY_CTRBANK, id: 'ctrbank_fall_back', title: 'Counter and bank + fall back to the turrets when out-valued ×1.3', fallBack: true },
  // Change 7 on item 12's tree (ECON-MEASURE): the reference and the fall-back script with their turret ranked to III
  // (Tar Shot) as gold allows; off the switch they play as `steady_ctrbank` and `ctrbank_fall_back`.
  ctrbank_ranked: { ...STEADY_CTRBANK, id: 'ctrbank_ranked', title: 'Counter and bank, its turret ranked to III (Tar Shot) on the upgrade paths', turretRanks: 3, rankBranch: 1 },
  ranked_fall_back: { ...STEADY_CTRBANK, id: 'ranked_fall_back', title: 'Counter and bank, turret ranked to III (Tar Shot) + fall back to the turrets when out-valued ×1.3', turretRanks: 3, rankBranch: 1, fallBack: true },
  // SK9b: a new player's matches 3-20 (starter plan at L1; the level is the job's).
  new_player: {
    ...BALANCED,
    id: 'new_player',
    title: 'New player (starter plan, the counter to the largest group half the time, else random; decides every 1.5-2.5 s)',
    train: 'newPlayer',
    income: 0,
    research: [],
    turrets: 1,
    modernise: false,
    decisionTicks: 30,
    decisionJitterTicks: 20,
    plan: newPlayerPlan,
  },
};

/** The skill board's proxies (design 3.1), in the order the board lists them. */
export const SKILL_PROXIES: readonly ProxyId[] = [
  'steady',
  'steady_wave',
  'steady_counter',
  'steady_ctrbank',
  'greedy_open',
  'steady_no_research',
  'steady_no_turret',
  'steady_two_turrets',
  'steady_eco',
  'steady_late_evolve',
  'steady_no_power',
  'ctrbank_slow',
  'ctrbank_hyst',
  'ctrbank_hyst_slow',
  'ctrbank_age_window',
  'ctrbank_horn_aware',
  'ctrbank_siege_aware',
  'ctrbank_cheap_answer',
  'ctrbank_fall_back',
  'ctrbank_ranked',
  'ranked_fall_back',
  'new_player',
];

/** Whether a unit belongs to a mono family group (anti-air: any unit that hits air). */
export function inMonoGroup(u: UnitDef, g: MonoGroup): boolean {
  if (g === 'antiAir') return u.attacks.some((a) => a.hitsAir) && !u.tags.includes('air');
  if (g === 'heavy') return u.group === 'heavy';
  if (g === 'antiArmor') return u.group === 'antiArmor';
  if (g === 'longRange') return isLongRange(u);
  if (g === 'raider') return isRaiderCard(u);
  if (g === 'momentum') return isMomentum(u);
  if (g === 'hardened') return isHardened(u);
  if (g === 'testudo') return isTestudo(u);
  if (g === 'tunnel') return isTunneler(u);
  if (g === 'draw') return isDraw(u);
  return u.group === 'ranged';
}

/** The exploit proxies of B12, in DESIGN order (the reference player excluded). */
export const EXPLOIT_PROXIES: readonly ProxyId[] = [
  'eco_greed',
  'turret_turtle',
  'cheap_spam',
  'heavy_ranged',
  'mass_splash',
  'heal_stack',
  'xp_bank',
  'power_on_evolve',
  'random_spam',
  'mono_heavy',
  // A18.12
  'drill_rush',
  'tech_turtle',
  'flag_ball',
  'fallback_turtle',
  'stance_toggler',
  // No stance cooldown (owner decision 2026-10-07)
  'stance_dancer',
  // A2.9.12
  'power_hoarder',
  'home_turtle',
  'power_spam',
  'drop_spam',
  'runner_reach',
  // H6 Long range (A5.1; built 2026-10-07)
  'mono_longrange',
  'longrange_turtle',
  // The held long-range ball (SIG-AI job 2, 2026-12-21: G5's Legion screen won 78% on the live content)
  'longrange_ball',
  // The held ball behind Shield Wall infantry (SIG-AI job 3, 2026-12-22: G5's cover ball won 83% on the live rules)
  'shield_ball',
];

/** Every other proxy the tools know (run with `--proxies`). */
/**
 * Queue item 12 prototype (addendum A.7): the rank a script takes every turret to on content with turret paths, its
 * own `turretRanks` or what its old Defences picks map to (Arsenal rank I, Quick Loaders rank II); 0 off the switch.
 */
export function rankGoalOf(st: Strategy, content: CompiledContent): number {
  if (!content.turretPaths) return 0;
  let goal = st.turretRanks ?? 0;
  if (st.turretRanks === undefined) {
    if (st.research.includes('defences.arsenal')) goal = Math.max(goal, 1);
    if (st.research.includes('defences.quick_loaders')) goal = Math.max(goal, 2);
  }
  return goal;
}

/** The exploit suite's Mint proxies (ECON-MEASURE): played with the Mint content only (`exploits --mint`). */
export const MINT_EXPLOIT_PROXIES: readonly ProxyId[] = ['greed_mint', 'steady_turtle_mint'];

export const EXTRA_PROXIES: readonly ProxyId[] = ['mono_ranged', 'mono_antiair', 'mono_antiheavy', 'few_then_evolve', 'rush', 'save_counter', 'no_research', 'no_power', 'plain_wave', 'bait_wave', 'gate_sniper', 'idle', 'rope_runner'];

/**
 * The exploit proxies of each signature drop (A18.17.14 G5), by drop. `exploits --signatures n` plays those of
 * drops 1..n after the B12 set; a live run plays none until the drop ships.
 */
export const SIGNATURE_PROXIES: Readonly<Record<number, readonly ProxyId[]>> = {
  1: ['raider_rush', 'cover_ball', 'formation_ball', 'mono_momentum', 'mono_hardened', 'siege_turtle', 'mono_legion', 'legion_screen', 'legion_push'],
  2: ['tunnel_rush', 'line_ball', 'focus_wall', 'tunnel_stack'],
};

/**
 * The Samurai Age's exploit proxies (item 15 phase 4, `item15-samurai-age.md` 4.10 G5): played by `exploits --shogun`
 * after the drops' sets, until the age is live.
 */
export const SHOGUN_PROXIES: readonly ProxyId[] = ['mono_draw', 'draw_hold', 'spot_ball'];

/** The signature proxies of drops 1..`drop`, in drop order. */
export function signatureProxies(drop: number): ProxyId[] {
  const out: ProxyId[] = [];
  for (let d = 1; d <= drop; d += 1) out.push(...(SIGNATURE_PROXIES[d] ?? []));
  return out;
}

/** Enemy ground units this close to the own gate make an evolve unsafe (A7.2). */
const EVOLVE_SAFE_P = 300_000;
/** Last Stand radius (A2.11). */
const LAST_STAND_P = 450_000;
/** `hoard`: the covered eligible value that is worth a cast (whole gold), and "hit in the last 3 s". */
const HOARD_VALUE = 150;
const HURT_TICKS = 60;
/** A base loss counts as a hit only with an enemy this close to the gate (Siege decay is no hit). */
const HURT_NEAR_P = 500_000;
/** The mid-lane line: `homeWave` casts while an enemy ground unit is on its half. */
const MID_P = 1_000_000;
/** Bait, then wave (A2.9.9): at most 150 gold of bait, released after 12 s at the latest. */
const BAIT_SPEND = 150;
const BAIT_RELEASE_TICKS = 240;
/** `sniper`: a strike aim is clamped to the lane's power clamp and picks within 80 lu of it (A2.9.7). */
const SNIPER_REACH = 80_000;
/** A charge starts at p 200 without a power front (A2.9.4 `battle.stampedeFallbackP`). */
const STAMPEDE_FALLBACK_P = 200_000;
/** `runner`: a runner is sent while the Field slot is this far reloaded and no own unit is past mid-lane. */
const RUNNER_PPM = 750_000;

/** `hornAware`: holds while the enemy base is above 12% (below it, it presses for the kill), at the 800 lu flag. */
const HORN_LOW_BASE_BP = 1200;
const HORN_HOLD_LU = 800;
/** `ageWindow`: Hold inside the turret cover (the 320 line) while behind; press for 20 s when ahead. */
const COVER_HOLD_LU = 320;
const AGE_PRESS_TICKS = 400;
/** `siegeAware`: stage from Siege − 30 s. */
const SIEGE_STAGE_TICKS = 600;
/** `fallBack`: out-valued ×1.3 (×10). */
const FALLBACK_OUTVALUED_X10 = 13;

export function isProxyId(s: string): s is ProxyId {
  return Object.hasOwn(STRATEGIES, s);
}

/** A scripted player following one strategy. Deterministic for (strategy, side, seed). */
/**
 * G6's forced rows (A18.17.14, 2026-12-21): the seat trains `card` `n` at a time, so its members link where the bots
 * never field them together. A group is due after {@link GROUP_EVERY} other trains and is saved for like a picked
 * card (no research while it is due or under way), so a dear card still comes in threes. A job's proxy seat carries
 * it (`SeatSpec.group`); no strategy sets it.
 */
export interface TrainGroup {
  card: CardId;
  n: number;
  /**
   * A front trained before each group (PLAN-2 8.1 item 10): the Phalanx's Steam Drillers link behind Iron Mantlets, so
   * its forced row trains `lead.n` of `lead.card` first, then the group. Absent: the group alone, as before.
   */
  lead?: { card: CardId; n: number };
  /** The group is trained at once: it is due only when the gold pays for all `n` (it banks until then; `stack`). */
  together?: boolean;
}

/** Other trains between two groups of a forced row's card. */
export const GROUP_EVERY = 4;

export class ScriptedPlayer implements BotController {
  readonly snapshotDelayTicks = PROXY_DELAY_TICKS;
  private readonly rng: Sfc32State;
  private readonly maxAgeIndex: number;
  private lastStanceTick = -1_000;
  private lastStanceMode: StanceMode | null = null;
  private lastDecisionTick = -1;
  /** The last observation tick whose stance was checked (decisions and `stanceEveryTicks` checks). */
  private lastStanceCheckTick = -1;
  /** The observation lags, so recent orders are remembered to avoid repeating them. */
  private evolveIssuedTick = -1_000;
  private readonly mountBusyUntil: number[] = [0, 0, 0, 0];
  private readonly ascendWaitTicks: number;
  private readonly mountWaitTicks: number;
  private heavyTrained = 0;
  private rangedTrained = 0;
  /** `massThenCharge`: holding until the army nears the pop cap. */
  private massing = true;
  /** `bankTo`: spending a banked wave (true) or saving up for the next one. */
  private spending = false;
  /** Tick Evolve was first seen available in the current age (`safeEvolveMs`). */
  private evolveSeenTick = -1;
  /** `deathPush`: the enemy Legendaries alive at the last look, and the end of the push. */
  private foeLegendaries = new Set<number>();
  private pushUntil = -1;
  private evolveSeenAge = -1;
  /** Base HP at the previous decision and the last tick it dropped with an enemy near (a hit). */
  private lastBaseBp = 10_000;
  private hurtTick = -1_000;
  /** `bait`: the tick the bait started (−1 when not baiting) and the gold spent on it. */
  private baitStart = -1;
  private baitSpent = 0;
  /** The observation tick the enemy's latest Home telegraph was first seen, and the telegraphs seen. */
  private foeHomeCastTick = -1;
  private readonly seenTelegraphs = new Set<string>();
  private readonly reach: PowerReachRules;
  /** `bait`: baits started, and those released by the enemy's Home cast (for the tools and tests). */
  readonly baits = { started: 0, drewCast: 0 };
  /** `pairs`: the tray slot whose second unit of a pair is still to train (null when none). */
  private pairSlot: number | null = null;
  /** `savePick`: the tray slot saved for (null when none). */
  private savedSlot: number | null = null;
  /** `hysteresis`: the current pick and the enemy group it answers ('none': no enemy in sight). */
  private hyst: { key: string; slot: number } | null = null;
  /** `hysteresis`: what is left of a released bank's spend (null: not spending a bank). */
  private bankBudget: number | null = null;
  /** The age whose tray `pairSlot` and `savedSlot` point into. */
  private trayAge = -1;
  /** `group`: the tray slot of the group in progress, how many of it are still to train, and the other trains since. */
  private groupSlot: number | null = null;
  private groupLeft = 0;
  private sinceGroup = 0;
  /** `stack`: this age's group (the tray's card of the strategy's role group), or null. */
  private stackGroup: TrainGroup | null = null;
  /** The lead habit (queue item 28's prototype), or null. */
  private readonly leadHabit: LeadHabit | null;
  /** The forced row's front (`TrainGroup.lead`): members still to train before the due group, and whether it stands. */
  private leadLeft = 0;
  private leadDone = false;
  /** `decisionTicks`: the observation tick of the next decision. */
  private nextDecisionTick = 0;
  /** `ageWindow`: the age last reached ahead of the foe, and the tick it was first seen ahead. */
  private aheadAge = -1;
  private aheadSince = -1_000_000;
  /** `siegeAware`: the Siege tick of the format (null without one). */
  private readonly siegeTick: number | null;

  constructor(
    readonly strategy: Strategy,
    private readonly content: CompiledContent,
    private readonly side: Side,
    seed: number,
    format: FormatId,
    private readonly group: TrainGroup | null = null,
  ) {
    this.rng = seedSfc32(`proxy:${strategy.id}:${seed}:${side}`);
    // Wait out the Ascension (or a turret build) plus the observation delay before acting on it again.
    this.ascendWaitTicks = content.ticks.ascend + PROXY_DELAY_TICKS + TICKS_PER_DECISION;
    this.mountWaitTicks = content.ticks.turretBuild + PROXY_DELAY_TICKS + TICKS_PER_DECISION;
    this.maxAgeIndex = (content.formats[format]?.ages.length ?? 1) - 1;
    this.reach = powerReachRules(content.economy);
    this.leadHabit = strategy.leadHabit ? new LeadHabit(strategy.leadHabit, content, side, strategy.leadEveryTicks ?? 6, PROXY_DELAY_TICKS) : null;
    this.rankGoal = rankGoalOf(strategy, content);
    const siegeMs = content.formats[format]?.siegeMs ?? null;
    this.siegeTick = siegeMs === null ? null : Math.trunc(siegeMs / 50);
    this.mintPlacer = strategy.mintSeat ? new MintPlacer(strategy.mintSeat, PROXY_DELAY_TICKS) : null;
  }

  /** Queue item 12 prototype: the turret rank this script takes its turrets to (0 off the switch). */
  private readonly rankGoal: number;

  /** `mintSeat` (ECON-MEASURE): the script places its own Mint, as the forts tool's `MintDriver` does; null otherwise. */
  private readonly mintPlacer: MintPlacer | null;

  onTick(obs: Observation): Command[] {
    const out = this.scriptTick(obs);
    return this.mintPlacer ? this.mintPlacer.apply(obs, out) : out;
  }

  private scriptTick(obs: Observation): Command[] {
    const macro = this.macroTick(obs);
    if (!this.leadHabit) return macro;
    const lead = this.leadHabit.step(obs);
    return lead.length === 0 ? macro : [...macro, ...lead];
  }

  private macroTick(obs: Observation): Command[] {
    // The enemy's Home casts (their telegraphs are public), for `bait`.
    for (const t of obs.telegraphs) {
      if (t.side === this.side || t.slot !== 'home') continue;
      const k = `${t.power}:${t.impactTick}`;
      if (this.seenTelegraphs.has(k)) continue;
      this.seenTelegraphs.add(k);
      this.foeHomeCastTick = obs.tick;
    }
    // Decide every 0.5 s of game time, once per observation (while the delay ring fills, the same
    // oldest observation is handed over several times). A `stanceEveryTicks` script also re-checks its
    // stance between decisions (the stance dancer).
    // A `decisionTicks` script (the skill board's SK13 and SK9b) keeps its own clock instead.
    const clock = this.strategy.decisionTicks;
    const due = clock === undefined ? obs.tick % TICKS_PER_DECISION === 0 : obs.tick >= this.nextDecisionTick;
    if (!due || obs.tick === this.lastDecisionTick) {
      const every = this.strategy.stanceEveryTicks;
      if (every === undefined || obs.tick % every !== 0 || obs.tick === this.lastStanceCheckTick || obs.tick === this.lastDecisionTick) return [];
      this.lastStanceCheckTick = obs.tick;
      const c = this.stanceCommand(obs);
      return c ? [c] : [];
    }
    this.lastDecisionTick = obs.tick;
    this.lastStanceCheckTick = obs.tick;
    if (clock !== undefined) {
      const jitter = this.strategy.decisionJitterTicks ?? 0;
      this.nextDecisionTick = obs.tick + clock + (jitter > 0 ? randInt(this.rng, jitter + 1) : 0);
    }
    const st = this.strategy;
    const side = this.side;
    const econ = this.content.economy;
    const me = obs.me;
    const out: Command[] = [];
    let gold = Math.trunc(me.gold / 1000);
    const threat = obs.units.filter((u) => u.side !== side && u.p < THREAT_P).length >= 2;
    const nearMid = obs.units.filter((u) => u.side !== side && u.p > this.content.economy.powerZoneClamp[0] * 1000 && u.p < this.content.economy.powerZoneClamp[1] * 1000).length;

    const foes = obs.units.filter((u) => u.side !== side && u.hp > 0);
    if (me.baseHpBp < this.lastBaseBp && foes.some((u) => u.p <= HURT_NEAR_P)) this.hurtTick = obs.tick;
    this.lastBaseBp = me.baseHpBp;
    const hurt = obs.tick - this.hurtTick <= HURT_TICKS;
    if (me.lastStand === 'armed' && foes.filter((u) => u.p <= LAST_STAND_P).length >= (st.lastStandFoes ?? 0)) out.push({ t: 'lastStand', side });

    // Evolve and power (A2.4, A2.9).
    const ascending = obs.tick - this.evolveIssuedTick < this.ascendWaitTicks;
    const canEvolve = !ascending && me.xpBp >= 10_000 && me.ageIndex < this.maxAgeIndex;
    if (!canEvolve || this.evolveSeenAge !== me.ageIndex) {
      this.evolveSeenTick = canEvolve ? obs.tick : -1;
      this.evolveSeenAge = canEvolve ? me.ageIndex : -1;
    }
    // A2.9.12: proxies are slot-aware: the Home slot casts where "the power" did, the Field slot by the
    // same trigger when equipped; a slot needs to be reloaded and affordable.
    const castable = (['home', 'field'] as const).filter((slot) => {
      const o = me.powers[slot];
      return o !== null && o.ppm >= CHARGED_PPM && gold >= o.cost && this.reachable(obs, side, o.card);
    });
    let evolveNow = canEvolve && st.evolve !== 'never' && (st.evolve === 'asap' || me.xpBp >= BANK_XP_BP);
    if (evolveNow && st.safeEvolveMs !== undefined) {
      const unsafe = foes.some((u) => !u.air && u.p <= EVOLVE_SAFE_P);
      evolveNow = !unsafe || obs.tick - this.evolveSeenTick >= Math.trunc(st.safeEvolveMs / 50);
    }
    for (const slot of castable) {
      const o = me.powers[slot];
      // Both slots may be ready; the second cast needs the gold the first left (A2.9.2).
      if (!o || gold < o.cost) continue;
      const cmd = this.powerCommand(obs, slot, o.card, { evolveNow, nearMid, threat, hurt });
      if (cmd) {
        out.push(cmd);
        gold -= o.cost;
      }
    }
    // Evolve on the next decision, after a cast made for it.
    if (st.power === 'beforeEvolve' && out.some((c) => c.t === 'power')) evolveNow = false;
    if (evolveNow) {
      out.push({ t: 'evolve', side });
      this.evolveIssuedTick = obs.tick;
    }

    // A power habit keeps the next cast's price in hand once its slot is nearly reloaded (A2.9.2: casts
    // cost gold, so a player who means to cast saves for it); a threat at the gate still gets trained against.
    const keep = this.powerReserve(me);
    // War Council (A18.5): the Economy income picks first (the Treasury before A18.5.4), then the
    // strategy's list. An income-first player buys nothing else until it has them, and trains only when
    // the base is threatened.
    let greedy = false;
    // A new age drops a pair in progress and a saved pick (the tray changed); a threat drops the saved pick.
    if (me.ageIndex !== this.trayAge) {
      this.pairSlot = null;
      this.savedSlot = null;
      this.groupSlot = null;
      this.groupLeft = 0;
      this.leadLeft = 0;
      this.leadDone = false;
      this.trayAge = me.ageIndex;
      // `stack`: this age's tray card of the role group, trained together
      const stack = st.stack;
      const stackCard = stack ? me.tray.find((id): id is CardId => id !== null && this.content.units[id] !== undefined && inMonoGroup(this.content.units[id] as UnitDef, stack.mono)) : undefined;
      this.stackGroup = stack && stackCard ? { card: stackCard, n: stack.n, together: true } : null;
    }
    if (threat) this.savedSlot = null;
    const wantIncome = me.treasury < st.income && obs.tick * 50 >= (st.incomeFromMs ?? 0);
    const income = wantIncome ? nextIncomePick(this.content, me.research) : null;
    const listed = !wantIncome || !st.incomeFirst ? this.nextListed(me.research, obs.tick) : null;
    // `savePick`: no research while saving for a picked unit (the gold is committed to it); nor while a forced
    // row's group is due or under way.
    const grp = this.group ?? this.stackGroup;
    const groupPending = grp !== null && (this.groupLeft > 0 || this.sinceGroup >= GROUP_EVERY) && me.tray.includes(grp.card);
    const committed = (st.savePick === true && this.savedSlot !== null) || groupPending;
    const pick = committed ? null : (income ?? listed);
    // `researchSaves` (the steady opener): gold kept from training for a due pick it cannot afford yet.
    let researchSaving = 0;
    if (pick) {
      const cost = researchCost(this.content, pick);
      if (gold >= cost + (income ? 0 : st.reserve) + keep) {
        out.push(researchCommand(side, pick));
        gold -= cost;
      } else if (st.researchSaves === true && !threat) researchSaving = cost;
    }
    if (wantIncome && st.incomeFirst && me.research.current === null) {
      if (!threat) return out;
      greedy = true;
    }

    // Turrets: build on owned empty mounts, modernise outdated ones, buy mounts (A2.8, A2.3).
    let boughtInfra = false;
    for (let m = 0; m < me.mountsOwned && m < 4 && !greedy; m += 1) {
      if (obs.tick < (this.mountBusyUntil[m] ?? 0)) continue;
      const t = me.turrets[m] ?? null;
      const slot = this.turretSlot(me.turretCards, m);
      if (slot === null) break;
      const card = me.turretCards[slot] as CardId;
      const cost = this.content.turrets[card]?.cost ?? Number.POSITIVE_INFINITY;
      if (t === null && m < st.turrets && gold >= cost + keep) {
        out.push({ t: 'buildTurret', side, mount: m as 0 | 1 | 2 | 3, slot });
        gold -= cost;
        boughtInfra = true;
        this.mountBusyUntil[m] = obs.tick + this.mountWaitTicks;
      } else if (t !== null && st.modernise && this.content.ages[t.age].index < me.ageIndex) {
        const credit = Math.trunc(((this.content.turrets[t.card]?.cost ?? 0) * econ.sellRefundBp) / 10_000);
        const price = cost - credit;
        if (gold >= price + keep) {
          out.push({ t: 'replaceTurret', side, mount: m as 0 | 1 | 2 | 3, slot });
          gold -= price;
          this.mountBusyUntil[m] = obs.tick + this.mountWaitTicks;
        }
      } else if (t !== null && this.rankGoal > 0) {
        // queue item 12 prototype: the next rank while the window has it open and gold allows (after the reserve)
        const rank = (t.rank ?? 0) + 1;
        const price = this.content.turretPaths?.cost[rank - 1] ?? 0;
        if (rank <= this.rankGoal && rank <= me.research.ranksOpen && price > 0 && gold >= price + st.reserve + keep) {
          out.push({ t: 'turretRank', side, mount: m as 0 | 1 | 2 | 3, ...(rank === 3 ? { branch: st.rankBranch ?? 0 } : {}) });
          gold -= price;
          this.mountBusyUntil[m] = obs.tick + this.mountWaitTicks;
        }
      }
    }
    if (me.mountsOwned < st.turrets && me.mountsOwned < 4 && !greedy) {
      const cost = econ.mountCosts[me.mountsOwned] ?? Number.POSITIVE_INFINITY;
      if (gold >= cost + (threat ? 100 : 0) + keep) {
        out.push({ t: 'buyMount', side });
        gold -= cost;
        boughtInfra = true;
      }
    }

    // Stance (A18.4.2; the Hold flag at `holdP`).
    const stance = this.stanceCommand(obs);
    if (stance) out.push(stance);

    // Training (A2.7): fill the shared queue while gold allows, but save for the next turret or mount
    // the strategy wants unless the base is threatened.
    const saving = threat || boughtInfra ? 0 : this.infrastructureGoal(me) + researchSaving;
    // `trainFromMs` (the steady opener): no troop before 0:06 unless the gate is threatened.
    if (st.trainFromMs !== undefined && obs.tick * 50 < st.trainFromMs && !threat) return out;
    let queued = me.queue.length;
    // `maxAlive`: a casual player keeps only a few soldiers on the lane.
    const alive = obs.units.filter((u) => u.side === side && u.hp > 0).length;
    const room = st.maxAlive === undefined ? econ.queueMax : st.maxAlive - alive - queued;
    // `bankTo`: save up a wave, then spend it all; a threat at the gate is answered at once.
    if (st.bankTo !== undefined) {
      // Item 58's levers may keep the bank (horn armed, behind in age, staging for Siege) or release it (ahead in age).
      const bank = this.lever(obs)?.bank ?? null;
      if (bank === 'keep') this.spending = false;
      else if (bank === 'release' && this.baitStart < 0 && gold >= this.cheapestInTray(me.tray)) this.spending = true;
      if (this.baitStart >= 0) {
        // Bait, then wave (A2.9.9): release the bank when the enemy's Home power fires or after 12 s.
        if (threat || this.foeHomeCastTick >= this.baitStart || obs.tick - this.baitStart >= BAIT_RELEASE_TICKS) {
          if (this.foeHomeCastTick >= this.baitStart) this.baits.drewCast += 1;
          this.baitStart = -1;
          this.spending = true;
        } else {
          this.trainBait(out, me.tray, gold, queued);
          return out;
        }
      } else if (!this.spending && bank !== 'keep' && gold >= st.bankTo + saving) {
        if (st.wave === 'bait' && this.foeHomeLoaded(obs)) {
          this.baitStart = obs.tick;
          this.baitSpent = 0;
          this.baits.started += 1;
          this.trainBait(out, me.tray, gold, queued);
          return out;
        }
        this.spending = true;
        if (st.hysteresis) this.bankBudget = st.bankTo;
      } else if (gold < this.cheapestInTray(me.tray)) {
        this.spending = false;
        this.bankBudget = null;
      }
      if (!this.spending && !threat) return out;
    }
    // `runner`: one fast unit ahead of the army while the Field power comes back (A2.9.12 runner_reach).
    if (st.powerHabit === 'runner' && queued < econ.queueMax && this.wantsRunner(obs)) {
      const r = this.fastestAffordable(me.tray, gold);
      if (r !== null) {
        out.push({ t: 'train', side, slot: r as 0 | 1 | 2 | 3 | 4 | 5 });
        gold -= this.content.units[me.tray[r] as CardId]?.cost ?? 0;
        queued += 1;
      }
    }
    for (let i = 0; i < 4 && queued < econ.queueMax && i < room; i += 1) {
      // `pairs`: the second of a pair first (A18.17.5: two linked members form a formation); then a saved pick.
      const pair = st.pairs === true && this.pairSlot !== null && me.tray[this.pairSlot] ? this.pairSlot : null;
      const saved = this.savedSlot !== null && me.tray[this.savedSlot] ? this.savedSlot : null;
      // `group` (G6's forced rows): the rest of a group first, then a due group, each waiting for its gold.
      const grouped = this.groupLeft > 0 && this.groupSlot !== null && me.tray[this.groupSlot] === grp?.card ? this.groupSlot : null;
      // a due group's front first (`TrainGroup.lead`), when the tray holds it
      const lead = grp?.lead;
      const leadAt = lead !== undefined && grouped === null && this.sinceGroup >= GROUP_EVERY && !this.leadDone ? me.tray.indexOf(lead.card) : -1;
      const leading = leadAt >= 0 ? leadAt : null;
      // a group trained at once (`together`) waits for the threat to be answered first
      const dueAt = grp !== null && grouped === null && leading === null && this.sinceGroup >= GROUP_EVERY && !(grp.together === true && threat) ? me.tray.indexOf(grp.card) : -1;
      const due = dueAt >= 0 ? dueAt : null;
      const slot = grouped ?? leading ?? due ?? pair ?? saved ?? this.pickTrain(me.tray, gold, foes, threat);
      if (slot === null) break;
      const card = me.tray[slot] as CardId;
      const cost = this.content.units[card]?.cost ?? Number.POSITIVE_INFINITY;
      // `together`: the due group's first member waits until the gold pays for the whole group
      const need = slot === due && grp?.together === true ? grp.n * cost : cost;
      if (gold < need + (threat ? 0 : st.reserve + keep) + saving) {
        if (st.savePick === true && !threat) this.savedSlot = slot;
        break;
      }
      // `hysteresis`: a released bank spends exactly `bankTo`; what it cannot pay for waits for the next bank.
      if (this.bankBudget !== null && !threat && cost > this.bankBudget) {
        this.spending = false;
        this.bankBudget = null;
        break;
      }
      out.push({ t: 'train', side, slot: slot as 0 | 1 | 2 | 3 | 4 | 5 });
      gold -= cost;
      queued += 1;
      if (this.bankBudget !== null && !threat) this.bankBudget -= cost;
      if (st.hysteresis && this.hyst?.key === 'none' && this.hyst.slot === slot) this.hyst = null;
      if (slot === this.savedSlot) this.savedSlot = null;
      if (lead !== undefined && leading !== null && slot === leading) {
        // the front of a due group: the group waits until it stands (the due count is left as it is)
        this.leadLeft = this.leadLeft > 0 ? this.leadLeft - 1 : lead.n - 1;
        if (this.leadLeft === 0) this.leadDone = true;
      } else if (grp !== null && card === grp.card) {
        if (grouped === null) {
          this.groupSlot = slot;
          this.groupLeft = grp.n - 1;
          this.leadDone = false;
        } else this.groupLeft -= 1;
        this.sinceGroup = 0;
      } else this.sinceGroup += 1;
      if (st.pairs === true) this.pairSlot = pair === null && this.content.units[card]?.formation !== undefined ? slot : null;
      const group = this.content.units[card]?.group;
      if (group === 'heavy' || group === 'legendary') this.heavyTrained += 1;
      if (group === 'ranged') this.rangedTrained += 1;
    }
    return out;
  }

  /** Gold to keep for the next wanted turret on an empty owned mount, or the next wanted mount. */
  private infrastructureGoal(me: Observation['me']): number {
    const want = Math.min(this.strategy.turrets, 4);
    for (let m = 0; m < Math.min(me.mountsOwned, want); m += 1) {
      if ((me.turrets[m] ?? null) !== null) continue;
      const slot = this.turretSlot(me.turretCards, m);
      const card = slot === null ? null : me.turretCards[slot];
      return card ? (this.content.turrets[card]?.cost ?? 0) : 0;
    }
    return me.mountsOwned < want ? (this.content.economy.mountCosts[me.mountsOwned] ?? 0) : 0;
  }

  private turretSlot(cards: readonly (CardId | null)[], mount: number): 0 | 1 | null {
    const pref = (mount % 2) as 0 | 1;
    if (cards[pref]) return pref;
    const alt = (1 - pref) as 0 | 1;
    return cards[alt] ? alt : null;
  }

  /**
   * The stance order for this observation, or null: the wanted stance (and Hold flag) when it differs
   * from the current one and the script's own gap (`stanceGapTicks`, default 3 s) has passed.
   */
  private stanceCommand(obs: Observation): Command | null {
    const st = this.strategy;
    // Always ask first: `massThenCharge` and `flagBall` keep their massing state in `wantedStance`.
    const base = this.wantedStance(obs.me.pop, obs);
    // Item 58's levers override the script's stance (and may set their own Hold flag).
    const lever = this.lever(obs);
    const want = lever?.mode ?? base;
    const since = obs.tick - this.lastStanceTick;
    if (since < (st.stanceGapTicks ?? 60)) return null;
    // The observation lags: an order sent too recently to show yet is not sent again (the dancer).
    if (since <= PROXY_DELAY_TICKS + 1 && want === this.lastStanceMode) return null;
    const flag = want === 'hold' ? (lever?.flag ?? st.holdP) : undefined;
    if (want === obs.me.stance && (flag === undefined || flag === obs.me.holdP)) return null;
    this.lastStanceTick = obs.tick;
    this.lastStanceMode = want;
    return flag === undefined ? { t: 'stance', side: this.side, mode: want } : { t: 'stance', side: this.side, mode: want, holdP: flag };
  }

  /** Whether the own front is in a fight: an enemy ground unit within 120 lu of the frontmost own ground unit. */
  private frontFighting(obs: Observation): boolean {
    const mine = obs.units.filter((u) => u.side === this.side && !u.air && u.hp > 0);
    const front = mine.reduce((m, u) => Math.max(m, u.p), -1);
    // Observation positions are in the observer's frame, enemies included (A2.1).
    return front >= 0 && obs.units.some((u) => u.side !== this.side && u.hp > 0 && !u.air && u.p - front <= 120_000);
  }

  /**
   * Item 58's lane levers (design section 4 SK3; one per strategy): a stance (with its Hold flag, lu) and what to do
   * with the bank (`keep` it, `release` it, or leave it to the script), or null when the lever is idle.
   */
  /** `deathPush`: the tick until which it pushes (20 s from the last tick an enemy Legendary it had seen alive vanished). */
  private deathPushUntil(obs: Observation): number {
    const now = new Set<number>();
    for (const u of obs.units) if (u.side !== this.side && u.hp > 0 && this.content.units[u.card]?.rarity === 'legendary') now.add(u.id);
    for (const id of this.foeLegendaries) if (!now.has(id)) this.pushUntil = obs.tick + DEATH_PUSH_TICKS;
    this.foeLegendaries = now;
    return this.pushUntil;
  }

  private lever(obs: Observation): { mode: StanceMode; flag?: number; bank: 'keep' | 'release' | null } | null {
    const st = this.strategy;
    const me = obs.me;
    const foe = obs.foe;
    if (st.hornAware && (foe.lastStand === 'armed' || foe.lastStand === 'charging') && foe.baseHpBp > HORN_LOW_BASE_BP) {
      // Hold at the flag (≤ 800 lu): far outside the 450 lu band in front of the enemy gate.
      return { mode: 'hold', flag: HORN_HOLD_LU, bank: 'keep' };
    }
    if (st.ageWindow) {
      if (me.ageIndex > foe.ageIndex && this.aheadAge !== me.ageIndex) {
        this.aheadAge = me.ageIndex;
        this.aheadSince = obs.tick;
      }
      if (me.ageIndex < foe.ageIndex) return { mode: 'hold', flag: COVER_HOLD_LU, bank: 'keep' };
      if (me.ageIndex > foe.ageIndex && obs.tick - this.aheadSince < AGE_PRESS_TICKS) return { mode: 'charge', bank: 'release' };
    }
    if (st.deathPush && this.deathPushUntil(obs) > obs.tick) return { mode: 'charge', bank: 'release' };
    if (st.siegeAware && this.siegeTick !== null && obs.tick >= this.siegeTick - SIEGE_STAGE_TICKS && obs.tick < this.siegeTick) {
      return { mode: 'charge', bank: 'keep' };
    }
    if (st.fallBack) {
      let mine = 0;
      let theirs = 0;
      let front = Number.POSITIVE_INFINITY;
      for (const u of obs.units) {
        if (u.hp <= 0 || u.summoned) continue;
        const v = this.content.units[u.card]?.cost ?? 0;
        if (u.side === this.side) mine += v;
        else {
          theirs += v;
          if (!u.air && u.p < front) front = u.p;
        }
      }
      // Its own turrets fight on its side of a fight near home (the lead's decision 6, item58-board-decisions.md).
      for (const t of me.turrets) if (t !== null) mine += this.content.turrets[t.card]?.cost ?? 0;
      if (theirs > 0 && theirs * 10 >= mine * FALLBACK_OUTVALUED_X10 && front <= MID_P) return { mode: 'fallback', bank: null };
    }
    return null;
  }

  /**
   * `massThenCharge` and `flagBall` hold until the army is 6 pop short of the cap, push, and mass again
   * below half (`flagBall` also charges in Siege); `toggle` flips Charge and Hold whenever its front is in
   * a fight (an enemy within 120 lu of its frontmost ground unit); `dance` falls back while its front is
   * in a fight and charges otherwise.
   */
  private wantedStance(pop: number, obs: Observation): StanceMode {
    const st = this.strategy.stance;
    if (st === 'toggle') {
      if (!this.frontFighting(obs)) return 'charge';
      return obs.me.stance === 'charge' ? 'hold' : 'charge';
    }
    if (st === 'dance') return this.frontFighting(obs) ? 'fallback' : 'charge';
    if (st !== 'massThenCharge' && st !== 'flagBall') return st;
    if (st === 'flagBall' && obs.phase === 'siege') return 'charge';
    const cap = this.content.economy.popCap;
    if (this.massing && pop >= cap - 6) this.massing = false;
    else if (!this.massing && pop < cap / 2) this.massing = true;
    return this.massing ? 'hold' : 'charge';
  }

  /** The first pick of the strategy's research list that can start now (after `researchFromMs`). */
  private nextListed(view: ResearchView, tick: number): ResearchPickDef | null {
    if (tick * 50 < (this.strategy.researchFromMs ?? 0) || view.current !== null) return null;
    const open = startablePicks(this.content, view);
    for (const id of this.strategy.research) {
      const p = open.find((q) => q.id === id);
      if (p) return p;
    }
    return null;
  }

  private cheapestInTray(tray: readonly (CardId | null)[]): number {
    let min = Number.POSITIVE_INFINITY;
    for (const c of tray) {
      const u = c === null ? undefined : this.content.units[c];
      if (u && u.cost < min) min = u.cost;
    }
    return min;
  }

  /**
   * A power has something to act on (A2.9.4): an army power always; Suppress only when its front
   * reaches the enemy turrets; any other power only with an enemy inside its reach area (a proxy casts
   * like a player who looks first, so auto-aim never meets `powerNoTarget` or `powerOutOfReach`).
   */
  private reachable(obs: Observation, side: Side, card: CardId): boolean {
    const def = this.content.powers[card];
    if (!def) return false;
    const e = def.effect;
    if (def.reach === 'army' || e.kind === 'buffAll' || e.kind === 'paradrop') return true;
    const r = powerReachRules(this.content.economy);
    const own = obs.units.filter((u) => u.side === side && u.hp > 0).map((u) => ({ id: u.id, p: u.p, air: u.air, summoned: u.summoned }));
    const front = frontP(own, r.frontRank);
    if (e.kind === 'suppress') return suppressLegal(front, r);
    const zone = ('zone' in e ? e.zone : e.kind === 'cloud' ? e.width : e.kind === 'stampede' ? e.distance : 300) * 1000;
    const band = reachBand(def.reach, zone, front, r);
    if (!band) return true;
    const lo = band[0] - Math.trunc(zone / 2);
    const hi = Math.min(band[1] + Math.trunc(zone / 2), reachAreaMax(def.reach, zone, band, r));
    const air = 'hitsAir' in e ? e.hitsAir !== false : true;
    return obs.units.some((u) => u.side !== side && u.hp > 0 && (air || !u.air) && u.p >= lo && u.p <= hi);
  }

  /**
   * The cast command for one reloaded, affordable slot, or null to hold it (A2.9.12 slot-aware proxies):
   * the power habit first, then the strategy's `power` rule (Home where "the power" was cast before, the
   * Field slot by the same trigger).
   */
  private powerCommand(obs: Observation, slot: PowerSlot, card: CardId, c: { evolveNow: boolean; nearMid: number; threat: boolean; hurt: boolean }): Command | null {
    const st = this.strategy;
    const side = this.side;
    const def = this.content.powers[card];
    if (!def) return null;
    const auto: Command = { t: 'power', side, slot };
    switch (st.powerHabit) {
      case 'never':
        return null;
      case 'spam':
        return auto;
      case 'hoard': {
        if (slot !== 'home') return null;
        const z = this.coveredZone(obs, card);
        return z.value > 0 && (z.value >= HOARD_VALUE || c.hurt) ? auto : null;
      }
      case 'homeWave':
        return obs.units.some((u) => u.side !== side && u.hp > 0 && !u.air && u.p < MID_P) ? auto : null;
      case 'drop':
        if (slot === 'field' && def.family === 'drop') return auto;
        break;
      case 'runner':
        if (slot === 'field' && def.reach === 'front') return auto;
        break;
      case 'sniper':
        if (slot === 'field' && def.family === 'strike') {
          const p = this.rearmostTarget(obs, def);
          return p === null ? null : { t: 'power', side, slot, p };
        }
        break;
      case 'buff':
        if (slot === 'field' && (def.family === 'ward' || def.family === 'rally')) {
          const troops = obs.units.filter((u) => u.side === side && u.hp > 0 && !u.air).length;
          return troops >= 3 ? auto : null;
        }
        break;
      default:
        break;
    }
    if (st.power === 'beforeEvolve' && obs.me.ageIndex < this.maxAgeIndex) return c.evolveNow ? auto : null;
    if (st.powerMinValue !== undefined) {
      // "When the zone holds 350": the covered eligible value (the cap and the screen), aimed inside the band.
      const z = this.coveredZone(obs, card);
      if (z.value < st.powerMinValue) return null;
      return z.p === null ? auto : { t: 'power', side, slot, p: z.p };
    }
    return st.power === 'full' || c.nearMid >= 3 || c.threat ? auto : null;
  }

  /**
   * The best auto-aim zone of a power over what the proxy sees, with the sim's rules (A2.9.4-A2.9.5): the
   * band, the reach area (the hard mask) and the eligible set (the first `maxTargets` hittable enemies in
   * cap order); value = the card value of the eligible enemies the zone covers (whole gold). `p` is the aim
   * in whole lu (null for kinds without an aim: charges, strikes, buffs, drops, Suppress).
   */
  coveredZone(obs: Observation, card: CardId): { p: number | null; value: number; count: number } {
    const def = this.content.powers[card];
    const none = { p: null, value: 0, count: 0 };
    if (!def) return none;
    const e = def.effect;
    const r = this.reach;
    const own = obs.units.filter((u) => u.side === this.side && u.hp > 0).map((u) => ({ id: u.id, p: u.p, air: u.air, summoned: u.summoned }));
    const front = frontP(own, r.frontRank);
    const cost = (c: CardId): number => this.content.units[c]?.cost ?? 0;
    const foes = obs.units.filter((u) => u.side !== this.side && u.hp > 0);
    const cap = (n: number): number => (def.maxTargets !== undefined && def.maxTargets > 0 ? def.maxTargets : n);
    if (e.kind === 'stampede') {
      const start = front ?? STAMPEDE_FALLBACK_P;
      const inRun = foes.filter((u) => !u.air && u.p >= start && u.p <= start + e.distance * 1000);
      const elig = eligibleIds(inRun, cap(inRun.length), []);
      const run = inRun.filter((u) => elig.has(u.id));
      return { p: null, value: run.reduce((a, u) => a + cost(u.card), 0), count: run.length };
    }
    if (e.kind === 'strike') {
      const hit = foes.filter((u) => (u.air ? e.hitsAir : true));
      const best = hit.reduce((m, u) => Math.max(m, cost(u.card)), 0);
      return { p: null, value: best, count: best > 0 ? 1 : 0 };
    }
    if (e.kind !== 'barrage' && e.kind !== 'sweep' && e.kind !== 'field') return none;
    const zone = e.zone * 1000;
    const band = reachBand(def.reach, zone, front, r);
    if (!band) return none;
    const areaMax = reachAreaMax(def.reach, zone, band, r);
    const air = e.hitsAir;
    const ground = e.kind === 'barrage' ? e.hitsGround !== false : true;
    const inArea = foes.filter((u) => (u.air ? air : ground) && u.p <= areaMax);
    const elig = eligibleIds(inArea, cap(inArea.length), []);
    const cands = inArea.filter((u) => elig.has(u.id));
    const half = Math.trunc(zone / 2);
    let best: { p: number | null; value: number; count: number } = { p: Math.trunc(band[0] / 1000), value: 0, count: 0 };
    for (let p = band[0]; p <= band[1]; p += r.scanStep) {
      let value = 0;
      let count = 0;
      for (const u of cands) {
        if (Math.abs(u.p - p) > half) continue;
        value += cost(u.card);
        count += 1;
      }
      if (value > best.value) best = { p: Math.trunc(p / 1000), value, count };
    }
    return best;
  }

  /** `sniper`: the enemy's rearmost hittable unit a strike can still pick (whole lu), or null. */
  private rearmostTarget(obs: Observation, def: PowerDef): number | null {
    const e = def.effect;
    if (e.kind !== 'strike') return null;
    const max = this.reach.zoneMax;
    let best: number | null = null;
    for (const u of obs.units) {
      if (u.side === this.side || u.hp <= 0 || (u.air && !e.hitsAir)) continue;
      if (u.p > max + SNIPER_REACH) continue;
      if (best === null || u.p > best) best = u.p;
    }
    return best === null ? null : Math.trunc(Math.min(best, max) / 1000);
  }

  /**
   * Gold a power habit keeps for its next cast (whole gold): the price of the dearest slot it casts that
   * is at least 75% reloaded; 0 without a habit (the older proxies spend as before).
   */
  private powerReserve(me: Observation['me']): number {
    const h = this.strategy.powerHabit;
    if (!h || h === 'never') return 0;
    const slots: PowerSlot[] = h === 'hoard' ? ['home'] : h === 'spam' || h === 'homeWave' ? ['home', 'field'] : ['field'];
    let keep = 0;
    for (const slot of slots) {
      const o = me.powers[slot];
      if (o && o.ppm >= RUNNER_PPM && o.cost > keep) keep = o.cost;
    }
    return keep;
  }

  /** `bait`: the enemy's Home ring is full and its power is a bombard or sweep (or not scouted yet). */
  private foeHomeLoaded(obs: Observation): boolean {
    const h = obs.foe.powers.home;
    if (!h || h.ppm < CHARGED_PPM) return false;
    if (h.card === null) return true;
    const fam = this.content.powers[h.card]?.family;
    return fam === 'bombard' || fam === 'sweep';
  }

  /** `bait`: the cheapest tray unit while the bait stays within 150 gold. */
  private trainBait(out: Command[], tray: readonly (CardId | null)[], gold: number, queued: number): void {
    if (queued >= this.content.economy.queueMax) return;
    let best = -1;
    let bestCost = Number.POSITIVE_INFINITY;
    tray.forEach((c, i) => {
      const u = c === null ? undefined : this.content.units[c];
      if (u && u.group !== 'legendary' && u.cost < bestCost) {
        best = i;
        bestCost = u.cost;
      }
    });
    if (best < 0 || this.baitSpent + bestCost > BAIT_SPEND || gold < bestCost) return;
    out.push({ t: 'train', side: this.side, slot: best as 0 | 1 | 2 | 3 | 4 | 5 });
    this.baitSpent += bestCost;
  }

  /** `runner`: the Field slot is coming back and no own ground unit is past mid-lane. */
  private wantsRunner(obs: Observation): boolean {
    const f = obs.me.powers.field;
    if (!f || f.ppm < RUNNER_PPM) return false;
    return !obs.units.some((u) => u.side === this.side && u.hp > 0 && !u.air && u.p >= MID_P);
  }

  /** The fastest affordable ground unit in the tray (ties: the cheaper, then the lower slot), or null. */
  private fastestAffordable(tray: readonly (CardId | null)[], gold: number): number | null {
    let best: number | null = null;
    for (let i = 0; i < tray.length; i += 1) {
      const u = tray[i] ? this.content.units[tray[i] as CardId] : undefined;
      if (!u || u.cost > gold || u.tags.includes('air')) continue;
      const b = best === null ? undefined : this.content.units[tray[best] as CardId];
      if (!b || u.speed > b.speed || (u.speed === b.speed && u.cost < b.cost)) best = i;
    }
    return best;
  }

  /** Counter score of a unit against the visible enemies (value-weighted, bp of the counter matrix). */
  private counterScore(card: CardId, foes: Observation['units']): number {
    let num = 0;
    let den = 0;
    for (const u of foes) {
      const w = this.content.units[u.card]?.cost ?? 0;
      const m = this.content.counters[card]?.[u.card] ?? 0.5;
      num += m * w;
      den += w;
    }
    return den > 0 ? num / den : 0.5;
  }

  /** `counter`'s pick: the best counter to the enemies nearest the gate; with none in sight, a Balanced mix. */
  private counterPick(tray: readonly (CardId | null)[], slots: readonly number[], gold: number, foes: Observation['units'], threat: boolean): number | null {
    const unit = (i: number): UnitDef => this.content.units[tray[i] as CardId] as UnitDef;
    if (foes.length === 0) {
      const w = slots.map((i) => this.strategy.weights[i] ?? 0);
      return slots[pickWeighted(this.rng, w)] as number;
    }
    const near = [...foes].sort((a, b) => a.p - b.p).slice(0, 8);
    const pool = threat ? slots.filter((i) => unit(i).cost <= gold) : slots;
    if (pool.length === 0) return null;
    let best = pool[0] as number;
    let bestScore = -1;
    for (const i of pool) {
      const sc = this.counterScore(unit(i).id, near);
      if (sc > bestScore || (sc === bestScore && unit(i).cost > unit(best).cost)) {
        best = i;
        bestScore = sc;
      }
    }
    return best;
  }

  /** The largest visible enemy role group by card value ('none' with no enemy in sight; ties to the first seen). */
  private largestGroup(foes: Observation['units']): string {
    const byGroup = new Map<string, number>();
    for (const u of foes) {
      const d = this.content.units[u.card];
      if (d) byGroup.set(d.group, (byGroup.get(d.group) ?? 0) + d.cost);
    }
    let key = 'none';
    let top = 0;
    for (const [g, v] of byGroup) if (v > top) [key, top] = [g, v];
    return key;
  }

  private pickTrain(tray: readonly (CardId | null)[], gold: number, foes: Observation['units'] = [], threat = false): number | null {
    const slots = tray.map((c, i) => (c !== null && this.content.units[c] ? i : -1)).filter((i) => i >= 0);
    if (slots.length === 0) return null;
    const unit = (i: number): UnitDef => this.content.units[tray[i] as CardId] as UnitDef;
    switch (this.strategy.train) {
      case 'melee': {
        // The priciest affordable Heavy (or Legendary), else Infantry; nothing affordable waits for gold.
        const tiers: readonly (readonly UnitDef['group'][])[] = [['heavy', 'legendary', 'epic'], ['infantry']];
        for (const groups of tiers) {
          const ok = slots.filter((i) => groups.includes(unit(i).group) && unit(i).cost <= gold);
          if (ok.length > 0) return ok.reduce((a, b) => (unit(b).cost > unit(a).cost ? b : a));
        }
        const melee = slots.filter((i) => ['heavy', 'infantry'].includes(unit(i).group));
        const pool = melee.length > 0 ? melee : slots;
        return pool.reduce((a, b) => (unit(b).cost < unit(a).cost ? b : a));
      }
      case 'counter': {
        // Counter-pick against the enemies nearest the gate; with none in sight, a Balanced mix. The best
        // counter is saved for unless the gate is threatened (then the best affordable one).
        // `hysteresis` (SK13): keep the pick while the largest visible enemy group stays the same.
        const key = this.strategy.hysteresis && !threat ? this.largestGroup(foes) : null;
        if (key !== null && this.hyst?.key === key && tray[this.hyst.slot]) return this.hyst.slot;
        const pick = this.counterPick(tray, slots, gold, foes, threat);
        if (key !== null && pick !== null) this.hyst = { key, slot: pick };
        return pick;
      }
      case 'cheapAnswer': {
        // The counter pick, but the cheapest unit whose score holds (≥ CHEAP_ANSWER_SCORE) wins over a dearer best.
        if (foes.length === 0) {
          const w = slots.map((i) => this.strategy.weights[i] ?? 0);
          return slots[pickWeighted(this.rng, w)] as number;
        }
        const near = [...foes].sort((a, b) => a.p - b.p).slice(0, 8);
        const pool = threat ? slots.filter((i) => unit(i).cost <= gold) : slots;
        if (pool.length === 0) return null;
        const scored = pool.map((i) => ({ i, sc: this.counterScore(unit(i).id, near), cost: unit(i).cost }));
        const holds = scored.filter((x) => x.sc >= CHEAP_ANSWER_SCORE);
        const pickFrom = holds.length > 0 ? holds : scored;
        const better = (a: (typeof scored)[number], b: (typeof scored)[number]): boolean =>
          holds.length > 0 ? a.cost < b.cost || (a.cost === b.cost && a.sc > b.sc) : a.sc > b.sc || (a.sc === b.sc && a.cost > b.cost);
        return pickFrom.reduce((best, x) => (better(x, best) ? x : best)).i;
      }
      case 'newPlayer': {
        // Half the time the counter to the largest visible role group (by card value), else a random affordable unit.
        const ok = slots.filter((i) => unit(i).cost <= gold);
        if (ok.length === 0) return null;
        if (foes.length > 0 && randInt(this.rng, 2) === 0) {
          const byGroup = new Map<string, number>();
          for (const u of foes) {
            const d = this.content.units[u.card];
            if (d) byGroup.set(d.group, (byGroup.get(d.group) ?? 0) + d.cost);
          }
          let top: string | null = null;
          for (const [g, v] of byGroup) if (top === null || v > (byGroup.get(top) ?? 0)) top = g;
          const target = foes.filter((u) => this.content.units[u.card]?.group === top);
          let best = ok[0] as number;
          let bestScore = -1;
          for (const i of ok) {
            const sc = this.counterScore(unit(i).id, target);
            if (sc > bestScore) {
              best = i;
              bestScore = sc;
            }
          }
          return best;
        }
        return ok[randInt(this.rng, ok.length)] as number;
      }
      case 'random': {
        // Uniform over the affordable units; nothing affordable waits for gold.
        const ok = slots.filter((i) => unit(i).cost <= gold);
        if (ok.length === 0) return null;
        return ok[pickWeighted(this.rng, ok.map(() => 1))] as number;
      }
      case 'mono': {
        const g = this.strategy.mono ?? 'heavy';
        const hit = slots.filter((i) => inMonoGroup(unit(i), g));
        // `infantry` fallback (mono_legion): the tray's Infantry Commons where the age has no group card.
        const infantry = hit.length === 0 && this.strategy.monoFallback === 'infantry' ? slots.filter((i) => unit(i).group === 'infantry' && unit(i).rarity === 'common') : [];
        const pool = hit.length > 0 ? hit : infantry.length > 0 ? infantry : slots;
        return pool[pickWeighted(this.rng, pool.map(() => 1))] as number;
      }
      case 'baitSwitch': {
        // The cheapest unit until the visible enemy army answers it (scores ≥ BAIT_SWITCH_SCORE against it), then the
        // unit that beats those answers best (item 58 change 3's floor guard).
        let cheap = slots[0] as number;
        for (const i of slots) if (unit(i).cost < unit(cheap).cost) cheap = i;
        if (foes.length === 0) return cheap;
        let num = 0;
        let den = 0;
        for (const u of foes) {
          const w = this.content.units[u.card]?.cost ?? 0;
          num += (this.content.counters[u.card]?.[unit(cheap).id] ?? 0.5) * w;
          den += w;
        }
        if (den === 0 || num / den < BAIT_SWITCH_SCORE) return cheap;
        let best = cheap;
        let bestScore = -1;
        for (const i of slots) {
          const sc = this.counterScore(unit(i).id, foes);
          if (sc > bestScore || (sc === bestScore && unit(i).cost < unit(best).cost)) {
            best = i;
            bestScore = sc;
          }
        }
        return best;
      }
      case 'cheapest': {
        let best = slots[0] as number;
        for (const i of slots) if (unit(i).cost < unit(best).cost) best = i;
        return best;
      }
      case 'heavyRanged': {
        const wantHeavy = this.heavyTrained * 3 < this.rangedTrained;
        const groups = wantHeavy ? ['heavy', 'legendary'] : ['ranged'];
        const hit = slots.find((i) => groups.includes(unit(i).group));
        return hit ?? (slots[0] as number);
      }
      default: {
        const w = slots.map((i) => this.strategy.weights[i] ?? 0);
        if (w.every((x) => x <= 0)) return slots[0] as number;
        return slots[pickWeighted(this.rng, w)] as number;
      }
    }
  }
}

/** A proxy controller for a side. */
export function createProxy(id: ProxyId, content: CompiledContent, side: Side, seed: number, format: FormatId, group: TrainGroup | null = null): ScriptedPlayer {
  return new ScriptedPlayer(STRATEGIES[id], content, side, seed, format, group);
}

/**
 * The turtle rows' fort hook (A16.14.9): the wrapped controller plays as usual, and the driver re-places
 * its Fort card on every recharge, paid from its own gold, on the most forward safe Home pad (else the
 * most rearward legal Home pad). Never in Siege, never over the cap of 2. Deterministic.
 */
export class FortTurtleDriver implements BotController {
  readonly snapshotDelayTicks: number;
  private waitUntil = -1;
  constructor(private readonly inner: BotController) {
    this.snapshotDelayTicks = inner.snapshotDelayTicks;
  }
  onTick(obs: Observation): Command[] {
    const out = [...this.inner.onTick(obs)];
    const f = obs.me.fort;
    if (!f || obs.phase === 'siege' || obs.phase === 'ended' || obs.tick < this.waitUntil) return out;
    if (f.readyTicks > this.snapshotDelayTicks + 1 || f.alive >= 2 || obs.me.gold < f.cost * 1000) return out;
    let safe = -1;
    let back = -1;
    f.pads.forEach((p, i) => {
      if (!p.legal || p.kind !== 'home') return;
      if (p.safe && (safe < 0 || p.p > (f.pads[safe]?.p ?? 0))) safe = i;
      if (back < 0 || p.p < (f.pads[back]?.p ?? 0)) back = i;
    });
    const pad = safe >= 0 ? safe : back;
    if (pad < 0) return out;
    // A short pause after each try: the command and its effect arrive with the observation delay.
    this.waitUntil = obs.tick + 40;
    out.push({ t: 'fort', side: obs.side, pad: pad as 0 | 1 | 2 | 3 | 4 });
    return out;
  }
}

/**
 * The Mint proxies' hook (queue item 42, design 5.5): the wrapped controller plays as usual, and the driver places its
 * Fort card (a Mint) from `fromTick`, whenever the slot is ready and no fort of its own stands (one at a time), never in
 * Siege, and only while no enemy ground unit is within `clearLu` of its gate (null: no such check). `pad` picks the Home
 * pad: a fixed index (`mint_turtle` takes pad 0, p 160), or `'rear'`, the most rearward safe Home pad (else the most
 * rearward legal one). With `save`, while a Mint could go down but the gold is short, the wrapped controller's spending
 * (troops, turrets, mounts, research) is held back, so the Mint is saved for first. Deterministic.
 */
export interface MintDriverOptions {
  fromTick: number;
  clearLu: number | null;
  pad: 'rear' | number;
  save: boolean;
}

const SPENDING: ReadonlySet<Command['t']> = new Set<Command['t']>(['train', 'buildTurret', 'replaceTurret', 'buyMount', 'research']);

/**
 * The Mint placement rule of {@link MintDriver} on its own: given the wrapped controller's commands for an observation,
 * returns them with a `fort` command added (or, saving, with the spending held back). Stateful only through its retry
 * pause. Shared by `MintDriver` (the forts tool's Mint seats) and by a script that carries `mintSeat` itself (the
 * exploit suite's Mint proxies, ECON-MEASURE), so both place exactly alike.
 */
export class MintPlacer {
  private waitUntil = -1;
  constructor(
    private readonly o: MintDriverOptions,
    private readonly delayTicks: number,
  ) {}
  apply(obs: Observation, out: Command[]): Command[] {
    const f = obs.me.fort;
    if (!f || obs.phase === 'siege' || obs.phase === 'ended' || obs.tick < this.o.fromTick) return out;
    if (f.readyTicks > this.delayTicks + 1 || f.alive > 0) return out;
    const clear = this.o.clearLu;
    if (clear !== null && obs.units.some((u) => u.side !== obs.side && !u.air && !u.fort && u.hp > 0 && u.p < clear * 1000)) return out;
    const pad = this.padFor(f.pads);
    if (pad < 0) return out;
    if (obs.me.gold < f.cost * 1000) return this.o.save ? out.filter((c) => !SPENDING.has(c.t)) : out;
    if (obs.tick < this.waitUntil) return out;
    // A short pause after each try: the command and its effect arrive with the observation delay.
    this.waitUntil = obs.tick + 40;
    return [...out, { t: 'fort', side: obs.side, pad: pad as 0 | 1 | 2 | 3 | 4 }];
  }
  private padFor(pads: readonly { legal: boolean; safe: boolean; kind: string; p: number }[]): number {
    if (typeof this.o.pad === 'number') return pads[this.o.pad]?.legal && pads[this.o.pad]?.kind === 'home' ? this.o.pad : -1;
    let safe = -1;
    let back = -1;
    pads.forEach((p, i) => {
      if (!p.legal || p.kind !== 'home') return;
      if (p.safe && (safe < 0 || p.p < (pads[safe]?.p ?? 0))) safe = i;
      if (back < 0 || p.p < (pads[back]?.p ?? 0)) back = i;
    });
    return safe >= 0 ? safe : back;
  }
}

export class MintDriver implements BotController {
  readonly snapshotDelayTicks: number;
  private readonly placer: MintPlacer;
  constructor(
    private readonly inner: BotController,
    o: MintDriverOptions,
  ) {
    this.snapshotDelayTicks = inner.snapshotDelayTicks;
    this.placer = new MintPlacer(o, inner.snapshotDelayTicks);
  }
  onTick(obs: Observation): Command[] {
    return this.placer.apply(obs, this.inner.onTick(obs));
  }
}

/** The `camp_hold_mirror` hook (A16.14.9): the wrapped controller never leaves Hold (its stance commands are dropped). */
export class HoldDriver implements BotController {
  readonly snapshotDelayTicks: number;
  constructor(private readonly inner: BotController) {
    this.snapshotDelayTicks = inner.snapshotDelayTicks;
  }
  onTick(obs: Observation): Command[] {
    const out: Command[] = this.inner.onTick(obs).filter((c) => c.t !== 'stance');
    if (obs.me.stance !== 'hold' && obs.tick % 20 === 0) out.push({ t: 'stance', side: obs.side, mode: 'hold' });
    return out;
  }
}
