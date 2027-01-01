/**
 * Headless tools entry point (DESIGN B12). Run with tsx:
 *
 *   npx tsx tools/sim-cli.ts balance   [--mode smoke|full] [--matches N] [--mirror N] [--cards a,b] [--formats short,standard,full]
 *                                      [--tier 5] [--level 7] [--seed 1] [--workers N]
 *                                      [--no-mirror] [--no-scenarios] [--no-gate] [--patch file.json] [--upgrades 1 [--upgrades-bot calm|gap] [--upgrades-pace fullWar]]
 *   npx tsx tools/sim-cli.ts exploits  [--mode smoke|full] [--matches N] [--proxies a,b] [--formats short,standard] [--tier 7] [--workers N] [--no-a18] [--no-power-rows] [--no-lane] [--lane-matches N] [--no-gate] [--patch file.json]
 *   npx tsx tools/sim-cli.ts strength  [--mode smoke|full] [--matches N] [--pairs N] [--tiers 2,4,6,8,10] [--proxies a,b]
 *                                      [--formats short,standard,full] [--general echo] [--level 7] [--workers N] [--no-gate]
 *   npx tsx tools/sim-cli.ts rating    [--mode smoke|full] [--matches N] [--pairs N] [--levels 3,5,8] [--offsets 0,1,2]
 *                                      [--pair-tiers 0,...,10] [--level-points N] [--players N] [--battles N] [--workers N] [--no-gate]
 *   npx tsx tools/sim-cli.ts skill     [--mode smoke|full] [--rows SK1,SK3] [--matches N] [--detect N] [--robin N] [--formats short,standard]
 *                                      [--level 7] [--floor-level 1] [--floor-level2 2] [--floor phase-in|whole|live] [--ai-rules a,b] [--levers a,b] [--sk7-tiers 0,1,2] [--seed 58001] [--patch f.json] [--signatures n]
 *   npx tsx tools/sim-cli.ts arms      --rows SK7 [--a-rules a,b] [--b-rules a,b] [--a-patch f.json] [--b-patch f.json] [--sk7-tiers 0,1,2] [--wp-seeds n [--wp-regions a,b]] [skill flags]
 *   npx tsx tools/sim-cli.ts punish    [--mode smoke|full] [--parts trace,floor,stand,ab,step4a] [--ai-rules floor] [--trace N] [--matches N] [--ab N]
 *   npx tsx tools/sim-cli.ts forts     [--mode smoke|full] [--rows placebo,mirror,...] [--kinds wall,camp] [--formats short,standard]
 *                                      [--matches N] [--matches-full N] [--card-matches N] [--tier 7] [--level 7] [--seed 5001] [--raw f.json] [--patch file.json]
 *   npx tsx tools/sim-cli.ts economy   [--days 365] [--seed 1] [--seeds 30] [--matches-per-day 7] [--formats mixed|short,full,...] [--plan-days 548] [--no-gate]
 *   npx tsx tools/sim-cli.ts drops     [--mode smoke|full] [--openings N] [--streams N] [--no-gate]
 *   npx tsx tools/sim-cli.ts replay-verify <file|dir>...
 *   npx tsx tools/sim-cli.ts csv export|import [--dir reports/csv] [--raw src/content/raw] [--dry-run]
 *   npx tsx tools/sim-cli.ts lbs       [--mode smoke|full] [--mirror N] [--matches N] [--proxies a,b] [--format last]
 *                                      [--tier 7] [--level 7] [--seed 9001] [--workers N] [--no-gate]
 *   npx tsx tools/sim-cli.ts match     [--format full] [--seed 1] [--p0 bot:echo:5] [--p1 proxy:turret_turtle]
 *                                      [--level 7] [--replay out.json]
 *   npx tsx tools/sim-cli.ts gates     --signatures n [--no-scenarios] [--seeds 5]
 *   npx tsx tools/sim-cli.ts formations --signatures n [--mode smoke|full] [--pairs N] [--formations a,b] [--ages a,b] [--no-breakers]
 *   npx tsx tools/sim-cli.ts sigrows   --signatures n [--mode smoke|full] [--tiers 2,3,4] [--regions stone,bronze]
 *   npx tsx tools/sim-cli.ts bench     --signatures n [--runs 3] [--rounds 3] [--in-process]
 *   npx tsx tools/sim-cli.ts duels     --signatures n [--pairs a:b,c:d]
 *   npx tsx tools/sim-cli.ts lead      [--mode smoke|full] [--matches N] [--formats short,standard] [--rows value,spam,...]
 *   npx tsx tools/sim-cli.ts ablation  --signatures n [--proxy cover_ball] [--format short] [--matches 100]
 *
 * Every command writes `reports/<tool>.json` and `.md` (`--out <dir>` to change) and exits non-zero when
 * a DESIGN target fails, unless `--no-gate`. `smoke` is the CI size; `full` is the A2.14 size.
 */
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { AgeId, FormatId, Side } from '../src/contracts';
import { content, LIVE_SIGNATURE_DROP } from '../src/content';
import { buildReplay, createSim } from '../src/sim';
import { balanceDefaults, balanceSections, runBalance, writeCardsCsv, type BalanceMode } from './balance';
import { csvSections, runCsv } from './csv';
import { dropsDefaults, dropsSections, runDrops } from './drops';
import { economyDefaults, economySections, MIXED_FORMATS, runEconomy } from './economy';
import { exploitDefaults, exploitSections, runExploits } from './exploits';
import { FORT_KINDS, FORT_ROW_GROUPS, fortKindsFor, fortsDefaults, fortsSections, runForts, type FortRowGroup } from './forts';
import { lbsDefaults, lbsSections, runLbs } from './lbs';
import { runStrength, strengthDefaults, strengthSections } from './strength';
import { ratingDefaults, ratingSections, runRating } from './rating';
import { punishDefaults, PUNISH_PARTS, punishSections, runPunish, type PunishPart } from './punish';
import { FLOOR_MODES, runSkill, SKILL_ROWS, skillDefaults, skillSections, type FloorMode, type SkillRow } from './skill';
import { armsSections, runArms } from './arms';
import { bool, int, list, parseArgs, str, type Args } from './lib/args';
import { HeadlessMatch } from './lib/driver';
import { isMintRun, mintReportDir, mintTitle, setMint } from './lib/mint';
import { PATCH_ENV, patchedGameContent } from './lib/patch';
import { parseUpgrades, parseUpgradesBot, parseUpgradesPace, setUpgrades, setUpgradesBot, setUpgradesPace, upgradesOn, upgradesParams, upgradesReportDir, upgradesTitle } from './lib/upgrades';
import { dropParams, dropReportDir, dropTitle, isDropRun, merge15Run, parseDrop, referenceContent, referenceDrop, setMerge15, setShogun, setSignatureDrop, signatureDrop } from './lib/signatures';
import { BALANCED_GENERAL, matchTickCap, seatLabel, type SeatSpec } from './lib/jobs';
import { MatchTally } from './lib/metrics';
import { leadOn, leadPart, setLead } from './lib/lead';
import { leadDefaults, leadSections, runLead, type LeadRow } from './lead';
import { loadBots } from './lib/modules';
import { baselinePlan, sideConfig } from './lib/plans';
import { defaultWorkers, progressPrinter } from './lib/runner';
import { createProxy, isProxyId, STRATEGIES, type ProxyId } from './proxies';
import { exitCode, fmtClock, printChecks, REPORTS_DIR, writeReport, type Report } from './report';
import { replaySections, runReplayVerify } from './replayVerify';
import { ablationDefaults, ablationSections, runAblation } from './signatures/ablation';
import { benchSections, runBench } from './signatures/bench';
import { mintBenchSections, runMintBench } from './mint/bench';
import { defaultDuels, duelsSections, runDuels } from './signatures/duels';
import { baselineProbes, changedCards } from './signatures/cards';
import { formationsDefaults, formationsSections, runFormations } from './signatures/formations';
import { kindsSections, runKinds } from './signatures/kinds';
import { gatesSections, runGates } from './signatures/report';
import { cutBaitSections, runCutBaitRows } from './signatures/cutBaitRows';
import { isVariantId } from './signatures/variants';
import { rowsDefaults, rowsSections, runRows } from './signatures/rows';
import { SCENARIO_SEEDS } from './signatures/scenarios';

export const HELP = `Ageborn headless tools (DESIGN B12)

Commands:
  balance         balance matrix: Balanced mirror, per-card win-rate deltas, scenarios (A2.14)
                  --mode smoke|full --matches N (per card) --mirror N (per format) | --no-mirror
                  --formats short,standard (mirror formats; Full War only at gates, A18.3.4)
                  --cards a,b --card-format w1.stone (the window card tests play in) --tier 5 --level 7 --seed 1 --bound 6 (CI half-width) --no-scenarios
                  --live-rows (with --signatures: each card's row also on the live content's rules, G1's reading)
                  --variant <id> (with --signatures: every job but the live rows plays a content variant; G1's
                  probes: revert.<card> plays today's card on the drop's content)
                  --today-self (with --signatures: each baseline card in --cards plays as today's card in its own
                  slot against the drop's baseline, judged against 0: G1's self probe; no live row, no --variant)
                  --deck 5|6|7 (troop slots the baseline fills; 5 = A2.14, 7 = every slot, A18.9)
  exploits        scripted exploit proxies vs the tier VII Balanced bot (A2.14); with --signatures n also the
                  drops' proxies (A18.17.14 G5: raider_rush, cover_ball, formation_ball, mono_momentum,
                  mono_hardened, siege_turtle, mono_legion, legion_screen, legion_push)
                  --mode smoke|full --matches N (per proxy and format) --proxies a,b --formats short,standard
                  --tier 7 --level 7 --seed 1 --no-a18 (skip the A18.12 duel and difficulty rows)
                  --no-power-rows (skip the A2.9.12 no_power, bait and gate sniper rows)
                  --no-lane (skip the per-age lane gate: mono Heavy vs tier VII and mono Anti-heavy vs
                  mono Heavy in every one-age window), --lane-matches N (per row and age; 40 smoke, 80 full),
                  --variant <id> (with --signatures: every job plays a content variant, e.g. cover.off)
  skill           item 58's skill board (design item58-strategic-depth 3.1, section 4): the seventeen SK rows with their
                  targets on the steady opener's scripts (tools/proxies.ts SKILL_PROXIES); gated rows fail the run,
                  the trigger rows (SK4b, SK6b) never do
                  --mode smoke|full --rows SK1,SK2,... (a subset) --matches N (per guard row; 40 smoke, 200 full)
                  --detect N (per row that must detect 3-5 points; 40 smoke, 800 full) --robin N (per SK2 pair; 4, 40)
                  --formats short,standard (SK3, SK5, SK8, SK10; full: both) --level 7
                  --floor-level 1 --floor-level2 2 (SK9, SK9b: Arenas 1 and 2) --floor phase-in|whole|live (the floor
                  rows' bots: Home defence in Arena 1, the counter floor too from Arena 2, the default)
                  --ai-rules floor,last-stand,... (src/ai/rules.ts experiment switches, every bot seat) --levers age_window
                  (SK3's levers to run) --sk7-tiers 0,1,2,3 (SK7's adjacent pairs among these tiers; default 0-X) --seed 58001
  arms            item 58 phase B: the same skill-board cells and seeds under two arms, each with its own AI rules and
                  content patch, with the paired difference B − A per cell (tools/arms.ts)
                  --rows SK7,SK8,... and/or --wp-seeds n (War Path role rows with A18.7.2's bands; --wp-regions stone,...)
                  --a-rules a,b --b-rules a,b --a-patch f.json --b-patch f.json --a-name --b-name
                  and the skill flags --mode --matches --detect --formats --level --floor-level --floor-level2 --floor
                  --levers --sk7-tiers --seed
  punish          item 58 change 3 (opponents that punish): the Arena 1 Home-power trace, the floor's guards, Last Stand
                  play and the tier A/B, the AI experiment rules of src/ai/rules.ts beside the live AI
                  --parts trace,floor,stand,ab,step4a --ai-rules floor (the rules-on arm; default floor) --floor-ablation (each
                  floor rule alone in the floor guards) --trace N (per trace
                  cell; 20 smoke, 100 full) --trace-tiers 0,1,2 (the trace's tiers) --matches N (per guard cell; 40, 200) --ab N (per A/B cell; 40, 800)
                  --level 7 --floor-level 1 --format short --seed 58301
  forts           fort gates (A16.14.9) with paired seeds: placebo, fort-AI and forced mirrors, fort AI value,
                  fort_spam, turret/home turtles and flag_ball + towers, camp_hold_mirror, runner_camp and the
                  per-card rows (each fort vs its age's wall in every one-age window)
                  --mode smoke|full --rows ${FORT_ROW_GROUPS.join(',')} --kinds ${FORT_KINDS.join(',')}[,mint with --mint]
                  --formats short,standard --matches N --matches-full N --card-matches N --tier 7 --level 7 --seed 5001 --raw f.json
                  --card-ages stone,bronze (the card rows' one-age windows; default every age)
                  --variant <id> (with --signatures: every job plays a content variant, a diagnosis; e.g. revert.<card>, links.off)
  strength        AI tiers vs human-like scripted strategies, and adjacent tiers head to head
                  --mode smoke|full --matches N (per cell) --pairs N (per tier pair, 0 = none)
                  --tiers 2,4,6,8,10 --proxies a,b --formats short,standard,full --general echo --level 7 --seed 1
  rating          items 1 and 9, P0: the card-level edge (tier V mirrors with one side +0/+1/+2 levels at each base
                  level), adjacent tiers head to head, and the level-fair rating model (design item9-item1 7.1)
                  --mode smoke|full --matches N (per edge cell) --pairs N (per tier pair, 0 = none) --levels 3,5,8
                  --offsets 0,1,2 --formats short,standard --tier 5 --pair-tiers 0,1,...,10 --pair-level 7
                  --level-points N (the model's rule; default the measured edge) --players N --battles N --strength N --seed 1
                  --ai-rules depth-b,... (every bot seat) --lift-cost 30 (item 58 phase B's level step in the model) --patch f.json
  economy         365-day economy sim against the A6.9 pacing table (median of --seeds runs)
                  --days 365 --seed 1 --seeds 30 --matches-per-day 7 --plan-days 548 (a War-Plan-only player is gated,
                  a casual 3-match player is reported; --plan-days 0 skips the War-Plan-only runs)
                  --formats mixed (3 Short, 2 Standard, 1 Long, 1 No clock a day) or a list of lengths to cycle
  drops           capsule openings: bag totals, chi-square of published odds, pity (A6.4, A6.5)
                  --mode smoke|full --openings N --streams N --seed 1
  replay-verify   re-simulate replay files or folders and compare hashes (B3)
                  <file|dir>...
  csv             export|import the unit, turret and power tables as CSV (B4)
                  --dir reports/csv --raw src/content/raw --dry-run
  lbs             Last Base Standing gates (A2.10.1): tier VII mirror length (median, p90, longest, none past
                  endByMs), where wars end, draws, first-mover; turtles, rope_runner and cheap_spam vs tier VII;
                  idle vs tier 0; the headless cost of the longest war
                  --mode smoke|full --mirror N --matches N (per proxy) --proxies a,b --format last --tier 7 --level 7 --seed 9001
  match           play one headless match and print its summary (debugging)
                  --format full --seed 1 --level 7 --p0 bot:echo:5 --p1 proxy:turret_turtle --replay out.json
  gates           the signature gate table of a drop (A18.17.14 G1-G10): G2, G3, G4 and the signatures per age
                  from the drop's content and counter matrix now (G2's scenarios where the matrix does not show
                  a counter), the match gates from the drop's reports under reports/sig<n>/ (any depth)
                  --signatures n (required) --no-scenarios --seeds N (per scenario, default 5)
                  --from <dir> (the reports to read; default reports/sig<n>)
  formations      G6 (A18.17.14): each formation's member cards in their one-age window with the formation on
                  and off on paired seeds (a baseline member plays its swap-out row), and each named breaker's
                  lane scenario (cuts the formation's value by >= 5 points)
                  --signatures n (required) --mode smoke|full --pairs N (seeds per card) --formations a,b --ages a,b
                  --tier 5 --level 7 --seed 1 --no-breakers --breaker-seeds N --no-forced (no forced rows in threes)
  sigrows         the new-player raid report (A18.17.12: Short Wars vs tiers II-IV, War Path Stone and Bronze
                  levels), G8's Heavy share of winning armies (tier VII mirror), and the new player's win rate on
                  the War Path's Stone, Bronze and Medieval levels 1-5, drop against live, with GATES' stand-in and
                  the starter deck (review 9b, PLAN 10.9)
                  --signatures n (required) --mode smoke|full --tiers 2,3,4 --regions stone,bronze --short-seeds N
                  --level-seeds N --mirror N --formats short,standard --level 7 --seed 1
                  --wp-regions stone,bronze,medieval --wp-levels 5 --wp-seeds N --wp-ids a,b (the War Path win-rate rows)
                  --variant <id> (the drop's War Path rows on a content variant: revert.<card>, wpbot.<level>-1, ...)
  cutbait         item 15 4.8's bait train firing rows: the Balanced brain on the deck-7 baseline with first-cut-bait
                  off and on, tiers V and VII, vs mono_draw, random_spam, draw_hold and balanced in w1.shogun
                  (proxy win rates, bait episodes a match and their endings; reported until the A2.7 fix)
                  --signatures 2 --shogun (required) --matches N (a cell, default 200) --seed 1 --level 7
  mintbench       B3 with Mints (queue item 42): the worst-case Full War with both sides keeping a Mint up, ≤ 850 ms
                  --mint [--runs 5] [--rounds 3] [--seed 1]
  bench           G9's headless worst-case Full War, live against drop content, and with the Legion (a
                  measurement: run it through S/bin/quiet.sh); each battle in its own worker thread
                  --signatures n (required) --runs N (per round, 3) --rounds N (3, the order rotated) --seed 1
                  --in-process (all battles in this thread)
  duels           fresh equal-gold duels on the drop's sim (the matrix harness, both ways): by default the Legion's
                  item 45 rows and each drop age's triangle (G8: Heavy beats Infantry >= 65)
                  --signatures n (required) --pairs a:b,c:d (a's score against b; any band reported 0-100)
  kinds           drop 2's family scenarios (A18.17.17 G2): Focus against chaff and summons, Backstep against fast
                  melee and leapers, Tunnel against gate defenders and turrets, Overrun against braced and large,
                  the Firing Line against artillery and lobs, the Square against a charge, Spotting with and
                  without its marker, Burn against heals; each with the kind on and off
                  --signatures n (required) --ages gunpowder,industrial --seeds N (5)
  probes          G1's baseline probes of a drop (A18.17.14's G1 reading): the unchanged card read for each changed
                  baseline card, and the balance command that measures it
                  --signatures n (required) --cards-for <age> (print only the age's G1 cards, comma-separated:
                  the drop's changed cards outside the baseline and the age's probes)
  lead            queue item 28's prototype go/no-go (item28-unit-control.md 6.17): lead.value (the Balanced script with
                  and without its lead habit vs tier VII, paired seeds), the lead_spam, lead_kite, lead_charger and
                  lead_saver rows (with the saver's Final Bell share and medians), value.lead (tier VII leading vs not),
                  the tier VII mirror's first-mover with leading on, the class triangle duels with the loser led, and B3
                  (a headless Full War with both sides leading)
                  --mode smoke|full --matches N (per row and format) --formats short,standard --tier 7 --level 7 --seed 1
                  --rows value,spam,kite,charger,saver,attention,valuelead,mirror,duels,bench
  ablation        G5's ablation: a proxy against tier VII on paired seeds, on the drop's content, the live content's
                  rules, each drop-changed card of either plan reverted, the links off and the AI's drop-1 rules off;
                  each entry's share of the drop's gain
                  --signatures n (required) --proxy cover_ball --format short --matches N (per entry, 100)

Common flags: --out <dir> (default reports/), --no-gate (exit 0 even when a target fails),
--workers N (default: cores - 1), --lead (balance, exploits, strength, lbs, match: every match allows leading for
both sides and the bots lead, queue item 28's prototype; the reports say so), --patch file.json (balance, exploits: a JSON content override deep-merged
over the compiled content, for data-only experiments), --signatures n (balance, exploits, strength, forts, lbs,
match: play signature drop n's content, DESIGN A18.17.13; workers inherit it through AGEBORN_SIGNATURES; the
reports name the drop and content hash and go to reports/sig<n>/ unless --out), --mint (the same commands: play
the Mint content, queue item 42, on top of the drop; workers inherit it through AGEBORN_MINT; forts then also
measures the mint kind; the reports name the Mint and go to <dir>/mint/ unless --out), --merge15 (item 15's merged
Future on top of the drop; AGEBORN_MERGE15), --shogun (item 15's phase 3: the Samurai Age on the merged tables, drop 2
or later; AGEBORN_SHOGUN; the reports go to <dir>/sig<n>-shogun/). Unknown flags are refused.`;

/** Flags every command takes. */
const COMMON_FLAGS = ['out', 'gate', 'workers', 'merge15', 'shogun', 'upgrades', 'upgrades-bot', 'upgrades-pace'];

/** The flags of each command; anything else is a typo and must not silently start a default run. */
export const COMMAND_FLAGS: Record<string, readonly string[]> = {
  balance: ['mode', 'matches', 'mirror', 'cards', 'card-format', 'formats', 'tier', 'level', 'seed', 'bound', 'scenarios', 'patch', 'deck', 'signatures', 'live-rows', 'variant', 'lead', 'today-self', 'mint'],
  exploits: ['mode', 'matches', 'proxies', 'formats', 'tier', 'level', 'seed', 'a18', 'power-rows', 'lane', 'lane-matches', 'patch', 'signatures', 'variant', 'lead', 'mint'],
  strength: ['mode', 'matches', 'pairs', 'tiers', 'proxies', 'formats', 'general', 'level', 'seed', 'patch', 'signatures', 'lead', 'mint', 'ai-rules'],
  skill: ['mode', 'rows', 'matches', 'detect', 'robin', 'formats', 'level', 'floor-level', 'floor-level2', 'floor', 'ai-rules', 'levers', 'sk7-tiers', 'seed', 'patch', 'signatures'],
  arms: ['mode', 'rows', 'matches', 'detect', 'formats', 'level', 'floor-level', 'floor-level2', 'floor', 'levers', 'sk7-tiers', 'seed', 'a-name', 'b-name', 'a-rules', 'b-rules', 'a-patch', 'b-patch', 'wp-seeds', 'wp-regions'],
  punish: ['mode', 'parts', 'ai-rules', 'floor-ablation', 'trace', 'trace-tiers', 'matches', 'ab', 'level', 'floor-level', 'format', 'seed', 'patch', 'signatures'],
  rating: ['mode', 'matches', 'pairs', 'levels', 'offsets', 'formats', 'tier', 'general', 'pair-tiers', 'pair-level', 'level-points', 'players', 'battles', 'strength', 'seed', 'ai-rules', 'lift-cost', 'patch'],
  forts: ['mode', 'rows', 'kinds', 'formats', 'matches', 'matches-full', 'card-matches', 'card-ages', 'tier', 'level', 'seed', 'raw', 'patch', 'signatures', 'mint', 'variant'],
  economy: ['days', 'seed', 'seeds', 'matches-per-day', 'formats', 'plan-days'],
  drops: ['mode', 'openings', 'streams', 'seed'],
  'replay-verify': [],
  csv: ['dir', 'raw', 'dry-run'],
  lbs: ['mode', 'mirror', 'matches', 'proxies', 'format', 'tier', 'level', 'seed', 'patch', 'signatures', 'lead', 'mint'],
  match: ['format', 'seed', 'level', 'p0', 'p1', 'replay', 'signatures', 'lead', 'mint'],
  gates: ['signatures', 'scenarios', 'seeds', 'from', 'patch'],
  formations: ['signatures', 'mode', 'pairs', 'formations', 'ages', 'tier', 'level', 'seed', 'breakers', 'breaker-seeds', 'forced', 'patch'],
  cutbait: ['signatures', 'matches', 'seed', 'level'],
  sigrows: ['signatures', 'mode', 'tiers', 'regions', 'short-seeds', 'level-seeds', 'mirror', 'formats', 'wp-regions', 'wp-levels', 'wp-seeds', 'wp-ids', 'variant', 'level', 'seed', 'patch'],
  bench: ['signatures', 'runs', 'rounds', 'seed', 'in-process'],
  mintbench: ['runs', 'rounds', 'seed', 'mint'],
  duels: ['signatures', 'pairs', 'patch'],
  ablation: ['signatures', 'proxy', 'format', 'matches', 'tier', 'level', 'seed'],
  kinds: ['signatures', 'ages', 'seeds', 'patch'],
  probes: ['signatures', 'cards-for', 'patch'],
  lead: ['mode', 'matches', 'formats', 'tier', 'level', 'seed', 'rows'],
};

/** `--formats short,full`: validated format ids, or the default. */
function formatList(v: string[], fallback: FormatId[]): FormatId[] {
  if (v.length === 0) return fallback;
  const formats = patchedGameContent().formats;
  for (const f of v) if (!Object.hasOwn(formats, f)) throw new Error(`unknown format "${f}" (${Object.keys(formats).join(', ')})`);
  return v as FormatId[];
}

function checkFlags(command: string, a: Args): void {
  const allowed = COMMAND_FLAGS[command];
  if (!allowed) return;
  const unknown = Object.keys(a.flags).filter((f) => !allowed.includes(f) && !COMMON_FLAGS.includes(f));
  if (unknown.length > 0) throw new Error(`${command}: unknown flag ${unknown.map((f) => `--${f}`).join(', ')} (known: ${[...allowed, ...COMMON_FLAGS].map((f) => `--${f}`).join(' ')})`);
}

/** `--floor` (skill): the floor the floor rows' bots play. */
function floorMode(m: string): FloorMode {
  if (!(FLOOR_MODES as readonly string[]).includes(m)) throw new Error(`--floor must be one of ${FLOOR_MODES.join(', ')}, got "${m}"`);
  return m as FloorMode;
}

function mode(a: Args): BalanceMode {
  const m = str(a, 'mode', 'smoke');
  if (m !== 'smoke' && m !== 'full') throw new Error(`--mode must be smoke or full, got "${m}"`);
  return m;
}

/** `--live-rows` (balance): G1's live row beside each card's drop row (signature drop runs only). */
function liveRowsFlag(a: Args): boolean {
  if (!bool(a, 'live-rows', false)) return false;
  if (!isDropRun()) throw new Error('--live-rows needs --signatures n (a signature drop above the live one)');
  return true;
}

/** `--variant <id>`: a content variant every job plays (a diagnosis; signature drop runs only). */
function variantFlag(a: Args): string | undefined {
  const v = str(a, 'variant', '');
  if (v === '') return undefined;
  if (!isDropRun()) throw new Error('--variant needs --signatures n (a signature drop above the live one)');
  if (!isVariantId(v)) throw new Error(`--variant: unknown content variant "${v}"`);
  return v;
}

/** The reports folder: `--out`, else `reports/` (a signature drop run: `reports/sig<n>/`). */
function outDir(a: Args): string {
  return str(a, 'out', upgradesReportDir(mintReportDir(dropReportDir(REPORTS_DIR, signatureDrop()))));
}

/**
 * Writes the report and returns the exit code. A signature drop run's report names its drop and content hash
 * (DESIGN A18.17.14: every report names its drop); a live run's report is written as it always was.
 */
function finish(report: Report, sections: string[], a: Args): number {
  const dropped: Report = isDropRun() ? { ...report, title: dropTitle(report.title), params: { ...report.params, ...dropParams(patchedGameContent()) } } : report;
  // `--lead` (queue item 28's prototype): the report says every match allowed leading
  const led: Report = leadOn() && dropped.params['lead'] === undefined ? { ...dropped, title: `${dropped.title} (leading on)`, params: { ...dropped.params, lead: true } } : dropped;
  // `--mint` (queue item 42): the report names the Mint content and its hash.
  const minted: Report = isMintRun() ? { ...led, title: mintTitle(led.title), params: { ...led.params, mint: true, contentHash: patchedGameContent().hash } } : led;
  // Queue item 12 prototype: an upgrade-paths run names itself too, after the Mint (paths sit on top of it).
  const named: Report = upgradesOn() ? { ...minted, title: upgradesTitle(minted.title), params: { ...minted.params, ...upgradesParams(patchedGameContent()) } } : minted;
  const files = writeReport(named, sections, outDir(a));
  printChecks(named);
  console.log(`report: ${files.md}`);
  return exitCode(named.checks, bool(a, 'gate', true));
}

function parseSeat(spec: string): SeatSpec {
  const [kind, id, tier] = spec.split(':');
  if (kind === 'proxy' && id !== undefined && isProxyId(id)) return { kind: 'proxy', proxy: id };
  if (kind === 'bot') return { kind: 'bot', generalId: id ?? BALANCED_GENERAL, tier: Number(tier ?? 5) };
  throw new Error(`seat "${spec}": use bot:<general>:<tier> or proxy:<${Object.keys(STRATEGIES).join('|')}>`);
}

async function matchCommand(a: Args): Promise<number> {
  // The signature drop's content (`--signatures`), else the live content; `--patch` on top.
  const game = patchedGameContent();
  const format = str(a, 'format', 'full') as FormatId;
  const seed = int(a, 'seed', 1);
  const level = int(a, 'level', 7);
  const seats: [SeatSpec, SeatSpec] = [parseSeat(str(a, 'p0', `bot:${BALANCED_GENERAL}:5`)), parseSeat(str(a, 'p1', `bot:${BALANCED_GENERAL}:5`))];
  const bots = await loadBots();
  const planOf = (s: SeatSpec) => (s.kind === 'proxy' ? STRATEGIES[s.proxy].plan(game) : baselinePlan(game));
  const sim = createSim({
    seed,
    format,
    content: game,
    sides: [
      sideConfig(game, planOf(seats[0]), { level, label: seatLabel(seats[0]), isBot: seats[0].kind === 'bot' }),
      sideConfig(game, planOf(seats[1]), { level, label: seatLabel(seats[1]), isBot: seats[1].kind === 'bot' }),
    ],
    ...leadPart(),
  });
  const ctl = (side: Side) => {
    const s = seats[side];
    return s.kind === 'proxy' ? createProxy(s.proxy as ProxyId, game, side, seed, format) : bots.create(game, { generalId: s.generalId, tier: s.tier, side, seed, format });
  };
  const match = new HeadlessMatch(sim, [
    { side: 0, controller: ctl(0) },
    { side: 1, controller: ctl(1) },
  ]);
  const tally = new MatchTally(game);
  const started = performance.now();
  const outcome = match.run({ maxTicks: matchTickCap(game, format), onEvents: (ev) => tally.push(ev) });
  const m = tally.summary({ seed, format, outcome, ticks: sim.state.tick, hash: sim.hash() });
  console.log(`${seatLabel(seats[0])} vs ${seatLabel(seats[1])}, ${format}, seed ${seed}, bots from ${bots.source}${bots.reason ? ` (${bots.reason})` : ''}${isDropRun() ? `; signatures drop ${signatureDrop()}, content ${game.hash}` : ''}`);
  console.log(`result: ${m.winner === null ? 'draw' : `side ${m.winner} wins`} by ${m.reason} at ${fmtClock(m.ticks / 20)}; base HP ${m.baseHpBp.map((b) => `${b / 100}%`).join(' / ')}; hash ${m.hash}`);
  m.sides.forEach((s, i) => {
    const kills = Object.entries(s.kills)
      .filter(([, n]) => n > 0)
      .map(([k, n]) => `${k} ${n}`)
      .join(', ');
    console.log(
      `side ${i}: evolves ${s.evolveTicks.map((t) => fmtClock(t / 20)).join(' ') || '-'}; kills ${kills || '-'}; lost ${s.lost}; research ${s.research.join(' ') || '-'} (${Math.round(s.researchGold)} of ${Math.round(s.goldEarned)} gold); rejected ${Object.values(s.rejected).reduce((x, y) => x + y, 0)}`,
    );
  });
  console.log(`${(performance.now() - started).toFixed(0)} ms`);
  const file = str(a, 'replay', '');
  if (file !== '' && outcome) {
    writeFileSync(file, `${JSON.stringify(buildReplay(sim))}\n`);
    console.log(`replay: ${file}`);
  }
  return 0;
}

export async function main(argv: readonly string[]): Promise<number> {
  const [command, ...rest] = argv;
  const a = parseArgs(rest);
  if (command !== undefined) checkFlags(command, a);
  const workers = int(a, 'workers', defaultWorkers());
  // `--patch <file>`: a JSON content override for data-only experiments (B12, A16.4); workers inherit it.
  const patch = str(a, 'patch', '');
  if (patch !== '') process.env[PATCH_ENV] = path.resolve(patch);
  // `--signatures <n>`: signature drop n's content (DESIGN A18.17.13); workers inherit it through the environment.
  if (a.flags['signatures'] !== undefined) setSignatureDrop(parseDrop(String(a.flags['signatures'])));
  // `--merge15`: item 15's merge of the Future and Cosmic ages on top of the drop (`contentFor({ merge15: true })`);
  // workers inherit it through the environment.
  if (bool(a, 'merge15', false)) setMerge15(true);
  // `--shogun`: item 15's phase 3, the Samurai Age on the merged tables (`contentFor({ shogun: true })`, drop 2 or later);
  // workers inherit it through the environment.
  if (bool(a, 'shogun', false)) setShogun(true);
  // `--mint`: the Mint content (queue item 42, behind LIVE_MINT); workers inherit it through the environment.
  if (bool(a, 'mint', false)) setMint(true);
  // `--lead` (queue item 28's prototype): every match allows leading; workers inherit it through the environment.
  if (bool(a, 'lead', false)) setLead(true);
  // `--upgrades 1`: War Council III and the turret paths (queue item 12 prototype); workers inherit it too.
  if (a.flags['upgrades'] !== undefined) setUpgrades(parseUpgrades(String(a.flags['upgrades'])));
  // the overlay's age tables describe today's ten ages, not item 15's merged ones
  if (upgradesOn() && merge15Run()) throw new Error('--upgrades 1 does not run with --merge15');
  if (a.flags['upgrades-bot'] !== undefined) {
    if (!upgradesOn()) throw new Error('--upgrades-bot needs --upgrades 1');
    setUpgradesBot(parseUpgradesBot(String(a.flags['upgrades-bot'])));
  }
  // `--upgrades-pace fullWar|none`: a pace step of the overlay (UPGRADE_PACE_STEPS); workers inherit the env.
  if (a.flags['upgrades-pace'] !== undefined) {
    if (!upgradesOn()) throw new Error('--upgrades-pace needs --upgrades 1');
    setUpgradesPace(parseUpgradesPace(String(a.flags['upgrades-pace']), '--upgrades-pace'));
  }
  switch (command) {
    case 'lead': {
      const d = leadDefaults(mode(a));
      const rows = list(a, 'rows');
      const report = await runLead({
        ...d,
        matches: int(a, 'matches', d.matches),
        formats: formatList(list(a, 'formats'), d.formats),
        tier: int(a, 'tier', d.tier),
        level: int(a, 'level', d.level),
        seed: int(a, 'seed', d.seed),
        ...(rows.length > 0 ? { rows: rows as LeadRow[] } : {}),
        workers,
        onProgress: progressPrinter('lead'),
      });
      return finish(report, leadSections(report), a);
    }
    case 'balance': {
      const d = balanceDefaults(mode(a));
      const cards = list(a, 'cards');
      const matches = int(a, 'matches', d.pairsPerCard * 2);
      const variant = variantFlag(a);
      const report = await runBalance({
        ...d,
        pairsPerCard: Math.max(1, Math.ceil(matches / 2)),
        mirrorMatches: int(a, 'mirror', d.mirrorMatches),
        mirrorFormats: formatList(list(a, 'formats'), d.mirrorFormats),
        cards: cards.length > 0 ? cards : null,
        ...(str(a, 'card-format', '') !== '' ? { cardFormat: str(a, 'card-format', '') } : {}),
        tier: int(a, 'tier', d.tier),
        level: int(a, 'level', d.level),
        seed: int(a, 'seed', d.seed),
        bound: int(a, 'bound', d.bound),
        mirror: bool(a, 'mirror', true) && int(a, 'mirror', d.mirrorMatches) > 0,
        scenarios: bool(a, 'scenarios', true),
        deck: Math.max(5, Math.min(7, int(a, 'deck', 5))),
        ...(liveRowsFlag(a) ? { liveRows: true } : {}),
        ...(variant ? { variant } : {}),
        // G1's self probe: a baseline card as today's card in its own slot (PLAN-2 8.1 item 3)
        ...(bool(a, 'today-self', false) ? { todaySelf: true } : {}),
        workers,
        onProgress: progressPrinter('balance'),
      }, patchedGameContent());
      // A drop run's report names the window its card rows played in (G1 gates the one-age window).
      if (isDropRun() && str(a, 'card-format', '') !== '') report.params['cardFormat'] = str(a, 'card-format', '');
      if (liveRowsFlag(a)) report.params['liveRows'] = true;
      writeCardsCsv(report, outDir(a));
      return finish(report, balanceSections(report), a);
    }
    case 'exploits': {
      // A signature drop run adds its drops' exploit proxies (A18.17.14 G5) to the default list.
      const d = exploitDefaults(mode(a), signatureDrop());
      const proxies = list(a, 'proxies');
      for (const p of proxies) if (!isProxyId(p)) throw new Error(`unknown proxy "${p}" (${Object.keys(STRATEGIES).join(', ')})`);
      const report = await runExploits({
        ...d,
        matchesPerProxy: int(a, 'matches', d.matchesPerProxy),
        proxies: proxies.length > 0 ? (proxies as ProxyId[]) : d.proxies,
        formats: formatList(list(a, 'formats'), d.formats),
        tier: int(a, 'tier', d.tier),
        level: int(a, 'level', d.level),
        seed: int(a, 'seed', d.seed),
        a18Rows: bool(a, 'a18', true),
        powerRows: bool(a, 'power-rows', true),
        laneRows: bool(a, 'lane', true),
        laneMatches: int(a, 'lane-matches', d.laneMatches ?? 40),
        ...(variantFlag(a) ? { variant: variantFlag(a) } : {}),
        workers,
        onProgress: progressPrinter('exploits'),
      }, patchedGameContent());
      return finish(report, exploitSections(report), a);
    }
    case 'strength': {
      const d = strengthDefaults(mode(a));
      const proxies = list(a, 'proxies');
      for (const p of proxies) if (!isProxyId(p)) throw new Error(`unknown proxy "${p}" (${Object.keys(STRATEGIES).join(', ')})`);
      const tiers = list(a, 'tiers').map(Number);
      for (const t of tiers) if (!Number.isFinite(t) || t < 0 || t > 10) throw new Error(`--tiers: "${t}" is not a tier 0-10`);
      const report = await runStrength({
        ...d,
        matchesPerCell: int(a, 'matches', d.matchesPerCell),
        matchesPerPair: int(a, 'pairs', d.matchesPerPair),
        tiers: tiers.length > 0 ? tiers : d.tiers,
        proxies: proxies.length > 0 ? (proxies as ProxyId[]) : d.proxies,
        formats: formatList(list(a, 'formats'), d.formats),
        generalId: str(a, 'general', d.generalId),
        level: int(a, 'level', d.level),
        seed: int(a, 'seed', d.seed),
        botRules: list(a, 'ai-rules'),
        workers,
        onProgress: progressPrinter('strength'),
      }, patchedGameContent());
      return finish(report, strengthSections(report), a);
    }
    case 'rating': {
      const d = ratingDefaults(mode(a));
      const nums = (key: string, fallback: number[]): number[] => {
        const v = list(a, key).map(Number);
        for (const x of v) if (!Number.isInteger(x)) throw new Error(`--${key}: "${x}" is not a whole number`);
        return v.length > 0 ? v : fallback;
      };
      const lp = int(a, 'level-points', -1);
      const report = await runRating({
        ...d,
        matchesPerCell: int(a, 'matches', d.matchesPerCell),
        matchesPerPair: int(a, 'pairs', d.matchesPerPair),
        levels: nums('levels', d.levels),
        offsets: nums('offsets', d.offsets),
        formats: formatList(list(a, 'formats'), d.formats),
        tier: int(a, 'tier', d.tier),
        generalId: str(a, 'general', d.generalId),
        pairTiers: nums('pair-tiers', d.pairTiers),
        pairLevel: int(a, 'pair-level', d.pairLevel),
        levelPoints: lp >= 0 ? lp : d.levelPoints,
        modelPlayers: int(a, 'players', d.modelPlayers),
        modelBattles: int(a, 'battles', d.modelBattles),
        modelStrength: int(a, 'strength', d.modelStrength),
        botRules: list(a, 'ai-rules'),
        liftCost: int(a, 'lift-cost', d.liftCost),
        seed: int(a, 'seed', d.seed),
        workers,
        onProgress: progressPrinter('rating'),
      }, patchedGameContent());
      return finish(report, ratingSections(report), a);
    }
    case 'skill': {
      const d = skillDefaults(mode(a));
      const rows = list(a, 'rows');
      for (const r of rows) if (!(SKILL_ROWS as readonly string[]).includes(r)) throw new Error(`unknown skill row "${r}" (${SKILL_ROWS.join(', ')})`);
      const report = await runSkill({
        ...d,
        rows: rows.length > 0 ? (rows as SkillRow[]) : null,
        guardMatches: int(a, 'matches', d.guardMatches),
        detectMatches: int(a, 'detect', d.detectMatches),
        robinMatches: int(a, 'robin', d.robinMatches),
        formats: formatList(list(a, 'formats'), d.formats),
        level: int(a, 'level', d.level),
        floorLevel: int(a, 'floor-level', d.floorLevel),
        floorLevel2: int(a, 'floor-level2', d.floorLevel2),
        floor: floorMode(str(a, 'floor', d.floor)),
        botRules: list(a, 'ai-rules'),
        levers: list(a, 'levers').length > 0 ? list(a, 'levers') : null,
        sk7Tiers: list(a, 'sk7-tiers').length > 0 ? list(a, 'sk7-tiers').map(Number) : null,
        seed: int(a, 'seed', d.seed),
        workers,
        onProgress: progressPrinter('skill'),
      }, patchedGameContent());
      return finish(report, skillSections(report), a);
    }
    case 'arms': {
      const d = skillDefaults(mode(a));
      const rows = list(a, 'rows');
      const wpSeeds = int(a, 'wp-seeds', 0);
      if (rows.length === 0 && wpSeeds <= 0) throw new Error('arms needs --rows (the SK cells both arms play) or --wp-seeds (the War Path role rows)');
      for (const r of rows) if (!(SKILL_ROWS as readonly string[]).includes(r)) throw new Error(`unknown skill row "${r}" (${SKILL_ROWS.join(', ')})`);
      const patchOf = (key: string): string | null => (str(a, key, '') === '' ? null : str(a, key, ''));
      const report = await runArms({
        board: {
          ...d,
          rows: rows as SkillRow[],
          guardMatches: int(a, 'matches', d.guardMatches),
          detectMatches: int(a, 'detect', d.detectMatches),
          formats: formatList(list(a, 'formats'), d.formats),
          level: int(a, 'level', d.level),
          floorLevel: int(a, 'floor-level', d.floorLevel),
          floorLevel2: int(a, 'floor-level2', d.floorLevel2),
          floor: floorMode(str(a, 'floor', d.floor)),
          levers: list(a, 'levers').length > 0 ? list(a, 'levers') : null,
          sk7Tiers: list(a, 'sk7-tiers').length > 0 ? list(a, 'sk7-tiers').map(Number) : null,
          seed: int(a, 'seed', d.seed),
        },
        arms: [
          { name: str(a, 'a-name', 'A'), rules: list(a, 'a-rules'), patch: patchOf('a-patch') },
          { name: str(a, 'b-name', 'B'), rules: list(a, 'b-rules'), patch: patchOf('b-patch') },
        ],
        warPath: wpSeeds > 0 ? { seeds: wpSeeds, regions: list(a, 'wp-regions').length > 0 ? (list(a, 'wp-regions') as AgeId[]) : null } : null,
        workers,
        onProgress: progressPrinter('arms'),
      });
      return finish(report, armsSections(report), a);
    }
    case 'punish': {
      const d = punishDefaults(mode(a));
      const parts = list(a, 'parts');
      for (const p of parts) if (!(PUNISH_PARTS as readonly string[]).includes(p)) throw new Error(`unknown punish part "${p}" (${PUNISH_PARTS.join(', ')})`);
      const rules = list(a, 'ai-rules');
      const fmt = formatList(list(a, 'format'), [d.format]);
      const report = await runPunish({
        ...d,
        parts: parts.length > 0 ? (parts as PunishPart[]) : d.parts,
        rules: rules.length > 0 ? rules : d.rules,
        floorAblation: bool(a, 'floor-ablation', false),
        traceMatches: int(a, 'trace', d.traceMatches),
        ...(list(a, 'trace-tiers').length > 0 ? { traceTiers: list(a, 'trace-tiers').map(Number) } : {}),
        guardMatches: int(a, 'matches', d.guardMatches),
        abMatches: int(a, 'ab', d.abMatches),
        level: int(a, 'level', d.level),
        floorLevel: int(a, 'floor-level', d.floorLevel),
        format: fmt[0] ?? d.format,
        seed: int(a, 'seed', d.seed),
        workers,
        onProgress: progressPrinter('punish'),
      }, patchedGameContent());
      return finish(report, punishSections(report), a);
    }
    case 'forts': {
      const d = fortsDefaults(mode(a));
      const rows = list(a, 'rows');
      for (const r of rows) if (!(FORT_ROW_GROUPS as readonly string[]).includes(r)) throw new Error(`unknown fort row group "${r}" (${FORT_ROW_GROUPS.join(', ')})`);
      const kinds = list(a, 'kinds');
      const allowed = fortKindsFor(isMintRun());
      for (const k of kinds) if (!(allowed as readonly string[]).includes(k)) throw new Error(`unknown fort kind "${k}" (${allowed.join(', ')}${isMintRun() ? '' : '; mint needs --mint'})`);
      const raw = str(a, 'raw', '');
      // a diagnosis run: every job plays a content variant (with --signatures)
      const fortVariant = variantFlag(a);
      const report = await runForts({
        ...d,
        groups: rows.length > 0 ? (rows as FortRowGroup[]) : d.groups,
        kinds: kinds.length > 0 ? (kinds as typeof d.kinds) : allowed,
        formats: formatList(list(a, 'formats'), [...d.formats]),
        matches: int(a, 'matches', d.matches),
        matchesFull: int(a, 'matches-full', d.matchesFull),
        cardMatches: int(a, 'card-matches', d.cardMatches),
        ...(list(a, 'card-ages').length > 0 ? { cardAges: list(a, 'card-ages') } : {}),
        tier: int(a, 'tier', d.tier),
        level: int(a, 'level', d.level),
        seed: int(a, 'seed', d.seed),
        workers,
        ...(raw !== '' ? { raw: path.resolve(raw) } : {}),
        ...(fortVariant ? { variant: fortVariant } : {}),
        onProgress: progressPrinter('forts'),
      }, patchedGameContent());
      return finish(report, fortsSections(report), a);
    }
    case 'economy': {
      const d = economyDefaults();
      const fm = str(a, 'formats', '');
      const formats = fm === 'mixed' ? MIXED_FORMATS : fm === '' ? d.formats : (fm.split(',').map((x) => x.trim()).filter((x) => x !== '') as FormatId[]);
      // `--merge15` (item 15): the Age Capsule spread over seven ages (5.10) on the merged content
      const report = await runEconomy({ ...d, days: int(a, 'days', d.days), seed: int(a, 'seed', d.seed), seeds: int(a, 'seeds', d.seeds), matchesPerDay: int(a, 'matches-per-day', d.matchesPerDay), formats, planDays: int(a, 'plan-days', d.planDays) }, ...(merge15Run() ? [patchedGameContent()] : []));
      return finish(report, economySections(report), a);
    }
    case 'drops': {
      const d = dropsDefaults(mode(a));
      const report = await runDrops({ ...d, openings: int(a, 'openings', d.openings), streams: int(a, 'streams', d.streams), seed: int(a, 'seed', d.seed) }, content, progressPrinter('drops'));
      return finish(report, dropsSections(report), a);
    }
    case 'replay-verify': {
      if (a.positional.length === 0) throw new Error('replay-verify needs at least one replay file or folder');
      const report = runReplayVerify(a.positional);
      return finish(report, replaySections(report), a);
    }
    case 'csv': {
      const sub = a.positional[0];
      if (sub !== 'export' && sub !== 'import') throw new Error('csv needs "export" or "import"');
      const opts = {
        ...(typeof a.flags['dir'] === 'string' ? { csvDir: a.flags['dir'] } : {}),
        ...(typeof a.flags['raw'] === 'string' ? { rawDir: a.flags['raw'] } : {}),
        dryRun: bool(a, 'dry-run', false),
      };
      const report = runCsv(sub, opts);
      return finish(report, csvSections(report), a);
    }
    case 'lbs': {
      const d = lbsDefaults(mode(a));
      const proxies = list(a, 'proxies');
      for (const p of proxies) if (!isProxyId(p)) throw new Error(`unknown proxy "${p}" (${Object.keys(STRATEGIES).join(', ')})`);
      const format = formatList([str(a, 'format', d.format)], [d.format])[0] ?? d.format;
      const report = await runLbs({
        ...d,
        format,
        mirrorMatches: int(a, 'mirror', d.mirrorMatches),
        proxyMatches: int(a, 'matches', d.proxyMatches),
        proxies: proxies.length > 0 ? (proxies as ProxyId[]) : d.proxies,
        tier: int(a, 'tier', d.tier),
        level: int(a, 'level', d.level),
        seed: int(a, 'seed', d.seed),
        workers,
        onProgress: progressPrinter('lbs'),
      }, patchedGameContent());
      return finish(report, lbsSections(report), a);
    }
    case 'match':
      return matchCommand(a);
    case 'formations': {
      if (!isDropRun()) throw new Error('formations needs --signatures n (a signature drop above the live one)');
      const d = formationsDefaults(mode(a));
      const kinds = list(a, 'formations');
      const ages = list(a, 'ages');
      const game = patchedGameContent();
      for (const age of ages) if (!Object.hasOwn(game.ages, age)) throw new Error(`unknown age "${age}"`);
      const report = await runFormations(
        {
          ...d,
          pairsPerCard: int(a, 'pairs', d.pairsPerCard),
          kinds: kinds.length > 0 ? (kinds as typeof d.kinds & string[]) : null,
          ages: ages.length > 0 ? (ages as typeof d.ages & string[]) : null,
          tier: int(a, 'tier', d.tier),
          level: int(a, 'level', d.level),
          seed: int(a, 'seed', d.seed),
          breakers: bool(a, 'breakers', true),
          breakerSeeds: int(a, 'breaker-seeds', d.breakerSeeds),
          forced: bool(a, 'forced', d.forced),
          workers,
          onProgress: progressPrinter('formations'),
        },
        game,
      );
      return finish(report, formationsSections(report), a);
    }
    case 'sigrows': {
      if (!isDropRun()) throw new Error('sigrows needs --signatures n (a signature drop above the live one)');
      const d = rowsDefaults(mode(a));
      const tiers = list(a, 'tiers').map(Number);
      for (const t of tiers) if (!Number.isInteger(t) || t < 0 || t > 10) throw new Error(`--tiers: "${t}" is not a tier 0-10`);
      const regions = list(a, 'regions');
      const wpRegions = list(a, 'wp-regions');
      const wpIds = list(a, 'wp-ids');
      const rowsVariant = variantFlag(a);
      const report = await runRows(
        {
          ...d,
          tiers: tiers.length > 0 ? tiers : d.tiers,
          regions: regions.length > 0 ? (regions as typeof d.regions) : d.regions,
          shortSeeds: int(a, 'short-seeds', d.shortSeeds),
          levelSeeds: int(a, 'level-seeds', d.levelSeeds),
          mirrorMatches: int(a, 'mirror', d.mirrorMatches),
          mirrorFormats: formatList(list(a, 'formats'), d.mirrorFormats),
          wpRegions: wpRegions.length > 0 ? (wpRegions as typeof d.wpRegions) : d.wpRegions,
          wpLevels: int(a, 'wp-levels', d.wpLevels),
          wpSeeds: int(a, 'wp-seeds', d.wpSeeds),
          ...(wpIds.length > 0 ? { wpIds } : {}),
          ...(rowsVariant ? { variant: rowsVariant } : {}),
          level: int(a, 'level', d.level),
          seed: int(a, 'seed', d.seed),
          workers,
          onProgress: progressPrinter('sigrows'),
        },
        patchedGameContent(),
      );
      return finish(report, rowsSections(report), a);
    }
    case 'bench': {
      if (!isDropRun()) throw new Error('bench needs --signatures n (a signature drop above the live one)');
      const report = await runBench({ runs: int(a, 'runs', 3), rounds: int(a, 'rounds', 3), seed: int(a, 'seed', 1), isolate: !bool(a, 'in-process', false) }, referenceContent(signatureDrop()), patchedGameContent());
      return finish(report, benchSections(report), a);
    }
    case 'mintbench': {
      // Queue item 42 (design 5.5 go/no-go 8): B3 with Mints; a measurement, so nothing else on the machine.
      if (!isMintRun()) throw new Error('mintbench needs --mint');
      const report = await runMintBench({ runs: int(a, 'runs', 5), rounds: int(a, 'rounds', 3), seed: int(a, 'seed', 1) });
      return finish(report, mintBenchSections(report), a);
    }
    case 'ablation': {
      if (!isDropRun()) throw new Error('ablation needs --signatures n (a signature drop above the live one)');
      const d = ablationDefaults();
      const proxy = str(a, 'proxy', d.proxy);
      if (!isProxyId(proxy)) throw new Error(`unknown proxy "${proxy}"`);
      const format = formatList([str(a, 'format', d.format)], [d.format])[0] ?? d.format;
      const report = await runAblation(
        { ...d, proxy, format, matchesPerEntry: int(a, 'matches', d.matchesPerEntry), tier: int(a, 'tier', d.tier), level: int(a, 'level', d.level), seed: int(a, 'seed', d.seed), workers, onProgress: progressPrinter('ablation') },
        patchedGameContent(),
        referenceContent(signatureDrop()),
      );
      return finish(report, ablationSections(report), a);
    }
    case 'duels': {
      if (!isDropRun()) throw new Error('duels needs --signatures n (a signature drop above the live one)');
      const game = patchedGameContent();
      const pairs = list(a, 'pairs').map((p) => {
        const [x, y] = p.split(':');
        if (!x || !y || !game.units[x] || !game.units[y]) throw new Error(`--pairs: "${p}" is not a:b of two unit cards`);
        return { id: `duel.pair.${x}.${y}`, label: `${x} vs ${y}`, a: x, b: y, lo: 0, hi: 10000 };
      });
      // each duel beside its reference content's (drop n − 1, the live content for drop 1; PLAN-2 8.1 item 7)
      const refDrop = referenceDrop(signatureDrop());
      const report = runDuels(game, pairs.length > 0 ? pairs : defaultDuels(game), { name: refDrop <= LIVE_SIGNATURE_DROP ? 'live' : `drop ${refDrop}`, content: referenceContent(signatureDrop()) });
      return finish(report, duelsSections(report), a);
    }
    case 'kinds': {
      if (!isDropRun()) throw new Error('kinds needs --signatures n (a signature drop above the live one)');
      const game = patchedGameContent();
      const ages = list(a, 'ages');
      for (const age of ages) if (!Object.hasOwn(game.ages, age)) throw new Error(`unknown age "${age}"`);
      const report = runKinds({ ages: ages.length > 0 ? (ages as AgeId[]) : null, seeds: int(a, 'seeds', SCENARIO_SEEDS) }, game);
      return finish(report, kindsSections(report), a);
    }
    case 'probes': {
      if (!isDropRun()) throw new Error('probes needs --signatures n (a signature drop above the live one)');
      const drop = signatureDrop();
      const game = patchedGameContent();
      const changed = changedCards(referenceContent(drop), game);
      const plan = baselinePlan(game);
      const probes = baselineProbes(game, plan, changed, [...new Set(changed.map((c) => c.age))]);
      const forAge = str(a, 'cards-for', '');
      if (forAge !== '') {
        const own = changed.filter((c) => c.age === forAge && !(plan[c.age]?.units.includes(c.card) ?? false)).map((c) => c.card);
        const extra = probes.filter((p) => p.age === forAge && p.probe !== null).map((p) => p.probe as string);
        console.log([...own, ...extra].join(','));
        return 0;
      }
      console.log(`G1 baseline probes, signatures drop ${drop} (content ${game.hash}; reference drop ${drop - 1}):`);
      for (const p of probes) {
        console.log(`  ${p.age}: ${p.baseline} -> ${p.probe ?? '(none)'}: ${p.how}`);
        if (p.probe) console.log(`    npx tsx tools/sim-cli.ts balance --signatures ${drop} --card-format w1.${p.age} --cards ${p.probe} --no-mirror --no-scenarios --live-rows`);
      }
      if (probes.length === 0) console.log('  none: the drop changed no baseline card');
      return 0;
    }
    case 'cutbait': {
      if (!isDropRun()) throw new Error('cutbait needs --signatures n and --shogun (the Samurai Age)');
      const report = await runCutBaitRows(
        { matchesPerCell: int(a, 'matches', 200), seed: int(a, 'seed', 1), level: int(a, 'level', 7), workers, onProgress: progressPrinter('cutbait') },
        patchedGameContent(),
      );
      return finish(report, cutBaitSections(report), a);
    }
    case 'gates': {
      if (!isDropRun()) throw new Error('gates needs --signatures n (a signature drop above the live one)');
      const drop = signatureDrop();
      const report = runGates({
        drop,
        content: patchedGameContent(),
        live: referenceContent(drop),
        reportsDir: path.resolve(str(a, 'from', dropReportDir(REPORTS_DIR, drop))),
        scenarios: bool(a, 'scenarios', true),
        seeds: int(a, 'seeds', SCENARIO_SEEDS),
      });
      return finish(report, gatesSections(report), a);
    }
    case undefined:
    case 'help':
    case '--help':
      console.log(HELP);
      return 0;
    default:
      console.error(`unknown command "${command}"\n\n${HELP}`);
      return 2;
  }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (e: unknown) => {
      console.error(e instanceof Error ? e.message : e);
      process.exit(2);
    },
  );
}
