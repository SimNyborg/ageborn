/**
 * Conquest, the mastery board (DESIGN A6.10).
 *
 * - Unlocks at Arena 3. Nine Generals in a fixed order; each opens after the previous one is beaten
 *   once. Full War against the General's personal War Plan at a fixed tier and level.
 * - Stars are one-time rewards per General: star 1 = a win (200 Amber); star 2 = a win with your base
 *   above 50% HP (100 Dust); star 3 = a win before 6:00 (an Age Capsule). One win can earn several.
 * - Milestones: 9 stars give a Jade Capsule, 18 a Jade Capsule, 27 an Aeon Capsule and the title
 *   Conqueror. `conquest.milestonesClaimed` holds the star thresholds paid.
 * - Conquest matches use no charges, change no trophies and do not move MMR.
 * - A result against a General that is not open yet (before Arena 3, or before the previous General
 *   is beaten) pays nothing: the board is the rule, not only the screen.
 * - **Folded into the War Path** (`CONQUEST_FOLD_LIVE`, A18.7.10, item 55 design-8): the board never opens, so a
 *   Conquest result pays nothing; the stars move to the Conqueror levels (`@/content/conquestFold`) and the
 *   milestones pay from there (`settleConquerorMilestones`: every War Path result and the first timer tick).
 *   The first tick also records the one-time Home notice that explains the fold and names a chest it paid
 *   (`settleFoldAtTick`, `SaveDoc.foldNotice`; release review F5).
 */
import type { AgeId, ConquestFoldNotice, MatchStats, RewardStep, SaveDoc } from '@/contracts';
import type { ConquestRules, Content, GeneralId } from '@/content';
import { CONQUEST_FOLD_LIVE, conquerorTrack, isConquerorLevel } from '@/content/conquestFold';
import { grantCapsuleAt } from './capsules/grant';
import { arenaOf } from './tables';
import { addCosmetics, conquestStarTotal, unlockTitles } from './titles';

export interface ConquestEntry {
  general: GeneralId;
  tier: number;
  level: number;
  stars: [boolean, boolean, boolean];
  open: boolean;
  beaten: boolean;
}

const NO_STARS: [boolean, boolean, boolean] = [false, false, false];

export function conquestUnlocked(s: SaveDoc, t: Content, folded: boolean = CONQUEST_FOLD_LIVE): boolean {
  return !folded && arenaOf(s, t).index >= t.generals.conquest.unlockArena;
}

/** The board with each General's stars and whether it is open (A6.10). */
export function conquestBoard(s: SaveDoc, t: Content, folded: boolean = CONQUEST_FOLD_LIVE): ConquestEntry[] {
  const unlocked = conquestUnlocked(s, t, folded);
  let prevBeaten = true;
  return t.generals.conquest.board.map((b) => {
    const stars = s.conquest.stars[b.general] ?? NO_STARS;
    const beaten = stars[0];
    const entry: ConquestEntry = { general: b.general, tier: b.tier, level: b.level, stars: [...stars], open: unlocked && prevBeaten, beaten };
    prevBeaten = beaten;
    return entry;
  });
}

/** Which of the three star conditions a result meets (A6.10). */
export function starsEarned(rules: ConquestRules, win: boolean, stats: MatchStats): [boolean, boolean, boolean] {
  const out: [boolean, boolean, boolean] = [false, false, false];
  if (!win) return out;
  for (const s of rules.stars) {
    const c = s.condition;
    const met = c.kind === 'win' ? true : c.kind === 'winBaseAbove' ? stats.ownBaseHpBpAtEnd > c.bp : stats.durationMs < c.ms;
    out[s.star - 1] = met;
  }
  return out;
}

/** Applies a Conquest result: new stars pay once, then any milestone reached. */
export function applyConquest(
  s: SaveDoc,
  t: Content,
  generalId: string,
  win: boolean,
  stats: MatchStats,
  now: number,
  age?: AgeId,
  folded: boolean = CONQUEST_FOLD_LIVE,
): { save: SaveDoc; steps: RewardStep[] } {
  const rules = t.generals.conquest;
  // Stars only count on the board as it stands: from Arena 3, each General after the previous one.
  if (!conquestBoard(s, t, folded).some((e) => e.general === generalId && e.open)) return { save: s, steps: [] };
  const had = s.conquest.stars[generalId] ?? NO_STARS;
  const got = starsEarned(rules, win, stats);
  const stars: [boolean, boolean, boolean] = [had[0] || got[0], had[1] || got[1], had[2] || got[2]];
  let save: SaveDoc = { ...s, conquest: { ...s.conquest, stars: { ...s.conquest.stars, [generalId]: stars } } };
  const steps: RewardStep[] = [];
  for (const def of rules.stars) {
    const i = def.star - 1;
    if (had[i] || !got[i]) continue;
    steps.push({ kind: 'star', generalId, star: def.star });
    const r = def.reward;
    if (r.kind === 'amber') {
      save = { ...save, currencies: { ...save.currencies, amber: save.currencies.amber + r.amount } };
      steps.push({ kind: 'amber', amount: r.amount });
    } else if (r.kind === 'dust') {
      save = { ...save, currencies: { ...save.currencies, dust: save.currencies.dust + r.amount } };
      steps.push({ kind: 'dust', amount: r.amount });
    } else {
      const g = grantCapsuleAt(save, 'age', t, now, age ? { age } : {});
      save = g.save;
      steps.push({ kind: 'capsule', capsuleId: g.capsule.id });
    }
  }
  const total = conquestStarTotal(save);
  for (const m of rules.milestones) {
    if (total < m.stars || save.conquest.milestonesClaimed.includes(m.stars)) continue;
    save = { ...save, conquest: { ...save.conquest, milestonesClaimed: [...save.conquest.milestonesClaimed, m.stars] } };
    const g = grantCapsuleAt(save, 'conquest', t, now, { tier: m.capsule });
    save = g.save;
    steps.push({ kind: 'capsule', capsuleId: g.capsule.id });
    if (m.title) save = addCosmetics(save, [m.title]);
  }
  return { save: unlockTitles(save, t).save, steps };
}

/**
 * The Conqueror track's milestones on the War Path (A18.7.10, item 55 design-8): once the stars on the nine
 * Conqueror levels (own or carried from Conquest) reach a milestone Conquest has not paid, it pays its capsule (a War
 * Path Capsule of the milestone's tier) and its title. `levelId` is the level just played: only a Conqueror level can
 * move the track. A no-op while the switch is off.
 */
export function applyConquerorMilestones(
  s: SaveDoc,
  t: Content,
  levelId: string,
  now: number,
  folded: boolean = CONQUEST_FOLD_LIVE,
): { save: SaveDoc; steps: RewardStep[] } {
  if (!isConquerorLevel(t, levelId)) return { save: s, steps: [] };
  return settleConquerorMilestones(s, t, now, folded);
}

/**
 * Pays every Conqueror milestone the track has reached and nobody has paid yet, whatever was played last (round 3
 * FIX 1). A save whose track already stood at or past a milestone on the day the fold went on never had that chest
 * paid (Conquest counted only Conquest stars), so the first timer tick settles it (`timers.ts`) and so does every War
 * Path result. `conquest.milestonesClaimed` stays the record, so a chest Conquest paid never pays twice. A no-op while
 * the switch is off; returns the same save when nothing is due.
 */
export function settleConquerorMilestones(
  s: SaveDoc,
  t: Content,
  now: number,
  folded: boolean = CONQUEST_FOLD_LIVE,
  sweep: boolean = true,
): { save: SaveDoc; steps: RewardStep[] } {
  if (!folded) return { save: s, steps: [] };
  const track = conquerorTrack(s, t);
  let save = s;
  const steps: RewardStep[] = [];
  for (const m of track.milestones) {
    if (!m.reached || save.conquest.milestonesClaimed.includes(m.stars)) continue;
    save = { ...save, conquest: { ...save.conquest, milestonesClaimed: [...save.conquest.milestonesClaimed, m.stars] } };
    const g = grantCapsuleAt(save, 'warPath', t, now, { tier: m.capsule });
    save = g.save;
    steps.push({ kind: 'capsule', capsuleId: g.capsule.id });
    if (m.title) save = addCosmetics(save, [m.title]);
  }
  return steps.length > 0 && sweep ? { save: unlockTitles(save, t).save, steps } : { save, steps };
}

/** True when the save earned at least one Conquest star before the fold (a paid milestone needs 9, so it is covered). */
export function heldConquestStars(s: Pick<SaveDoc, 'conquest'>): boolean {
  return Object.values(s.conquest.stars).some((row) => row.some(Boolean));
}

/**
 * The fold's timer step (release review F5): pays any Conqueror chest the track has reached and nobody has paid, as
 * {@link settleConquerorMilestones} does, and records what Home must tell the player in `foldNotice`, so nothing
 * arrives without a reason:
 *
 * - **The explanation**, once: a save that holds Conquest stars and has no `foldNotice` yet gets one with `explain`
 *   on. `foldNotice` stays on the save after it is closed, so the explanation never comes back.
 * - **The chests a tick paid** (the first tick after the fold, normally): each milestone with its capsule's id, and
 *   the titles those milestones gave. A chest a War Path result pays shows on that result instead.
 *
 * Other titles the save has earned are not swept here (no `unlockTitles`): they arrive on the next result's "new
 * titles" line, as they always have. A no-op while the switch is off; returns the same save when nothing changed.
 */
export function settleFoldAtTick(s: SaveDoc, t: Content, now: number, folded: boolean = CONQUEST_FOLD_LIVE): SaveDoc {
  if (!folded) return s;
  const r = settleConquerorMilestones(s, t, now, folded, false);
  const paid = r.save.conquest.milestonesClaimed.filter((m) => !s.conquest.milestonesClaimed.includes(m));
  const explain = s.foldNotice === undefined && heldConquestStars(s);
  if (!explain && paid.length === 0) return r.save;
  const ids = r.steps.flatMap((x) => (x.kind === 'capsule' ? [x.capsuleId] : []));
  const chests = paid.map((stars, i) => ({ stars, capsuleId: ids[i] ?? '' }));
  const owned = new Set(s.cosmetics.owned);
  const titles = t.cosmetics.titles.filter((d) => !owned.has(d.id) && r.save.cosmetics.owned.includes(d.id)).map((d) => d.id);
  const was = s.foldNotice;
  const foldNotice: ConquestFoldNotice = {
    due: true,
    explain: explain || (was?.due === true && was.explain),
    chests: [...(was?.due ? was.chests : []), ...chests],
    titles: [...(was?.due ? was.titles : []), ...titles],
  };
  return { ...r.save, foldNotice };
}

/** Home closed the fold notice: it is kept as a record (never explained again), with nothing left to show. */
export function closeFoldNotice(s: SaveDoc): SaveDoc {
  if (!s.foldNotice?.due) return s;
  return { ...s, foldNotice: { due: false, explain: false, chests: [], titles: [] } };
}
