/**
 * Conquest folds into the War Path (DESIGN A6.10, A18.7.10; owner decision D5, moved to now on 2026-12-25; item 55,
 * audit 2, design-8). Pure rules shared by the meta and the UI; the switch is `CONQUEST_FOLD_LIVE`.
 *
 * - **The Conqueror levels.** Each of the nine Conquest Generals has one node on the War Path: the region boss they
 *   are, or, for a General who is no boss (Baroness Ledger), their first Lieutenant node. These nine levels carry the
 *   Conquest track from now on.
 * - **Carried stars.** Each General's Conquest stars move to that node as carried stars (their count, 1-3). They are
 *   not a clear: the node stays locked or current until the player beats it, and its first-clear rewards (a boss's
 *   capsule, its Epic, its Amber) still wait. On the node the player's own stars and the carried ones show as the
 *   larger of the two.
 * - **The milestones** (9, 18 and 27 stars: a Jade, a Jade, an Aeon and the title Conqueror) become chests on the
 *   Conqueror track: the stars on the nine levels, own or carried, count; a milestone Conquest already paid
 *   (`conquest.milestonesClaimed`) never pays twice. Nothing earned is lost (A15.1).
 * - **The board data** (`generals.conquest`) stays as data: the board order names the nine Generals, the milestones
 *   their chests.
 */
import type { SaveDoc } from '@/contracts';
import type { Content, GeneralId } from './types';

/**
 * The switch. On: the Conquest card leaves Mode select, the Modes panel and Home, the board pays nothing, Arena 3's
 * gate names its bigger capsules instead of "Conquest opens", and the Conqueror track runs on the War Path.
 */
export const CONQUEST_FOLD_LIVE: boolean = true;

export interface ConquerorLevel {
  general: GeneralId;
  /** The War Path level id of the General's node. */
  level: string;
}

type FoldContent = Pick<Content, 'generals' | 'warPath'>;

const nodesCache = new WeakMap<object, readonly ConquerorLevel[]>();

/** The nine Conqueror levels in Conquest board order: each General's boss node, else its first Lieutenant node. */
export function conquerorLevels(t: FoldContent): readonly ConquerorLevel[] {
  const hit = nodesCache.get(t.warPath);
  if (hit) return hit;
  const levels = t.warPath.order.map((id) => t.warPath.levels[id]).filter((l) => l !== undefined && !l.side);
  const out: ConquerorLevel[] = [];
  for (const b of t.generals.conquest.board) {
    const node = levels.find((l) => l!.role === 'boss' && l!.general === b.general) ?? levels.find((l) => l!.role === 'lieutenant' && l!.general === b.general);
    if (node) out.push({ general: b.general, level: node.id });
  }
  nodesCache.set(t.warPath, out);
  return out;
}

/** True when the level is one of the nine Conqueror levels. */
export function isConquerorLevel(t: FoldContent, levelId: string): boolean {
  return conquerorLevels(t).some((x) => x.level === levelId);
}

type FoldSave = Pick<SaveDoc, 'conquest'> & { warPath?: Pick<SaveDoc['warPath'], 'stars' | 'carried'> };

/**
 * Carried Conquest stars per Conqueror level: the save step's `warPath.carried` once it has run, else the same
 * numbers read from `conquest.stars` (the count of a General's stars).
 */
export function carriedStars(s: FoldSave, t: FoldContent): Readonly<Record<string, number>> {
  if (s.warPath?.carried) return s.warPath.carried;
  const out: Record<string, number> = {};
  for (const x of conquerorLevels(t)) {
    const n = (s.conquest.stars[x.general] ?? []).filter(Boolean).length;
    if (n > 0) out[x.level] = Math.min(3, n);
  }
  return out;
}

/** The stars a Conqueror level shows and counts: the player's own or the carried ones, whichever is more. */
export function conquerorStars(s: FoldSave, t: FoldContent, levelId: string): number {
  return Math.max(s.warPath?.stars[levelId] ?? 0, carriedStars(s, t)[levelId] ?? 0);
}

export interface ConquerorMilestone {
  stars: number;
  capsule: Content['generals']['conquest']['milestones'][number]['capsule'];
  title: string | null;
  reached: boolean;
  claimed: boolean;
}

export interface ConquerorTrack {
  /** Stars on the nine levels, own or carried. */
  stars: number;
  max: number;
  milestones: ConquerorMilestone[];
  /**
   * The first milestone not paid yet, or null once all are. A chest reached and not paid yet is still "next" (the
   * first tick or War Path result pays it), so the sheet never skips a chest the player has not had.
   */
  next: ConquerorMilestone | null;
}

/** The Conqueror track: the stars on the nine levels and the milestone chests. */
export function conquerorTrack(s: FoldSave, t: FoldContent): ConquerorTrack {
  const levels = conquerorLevels(t);
  const stars = levels.reduce((n, x) => n + conquerorStars(s, t, x.level), 0);
  const claimed = new Set(s.conquest.milestonesClaimed);
  const milestones = t.generals.conquest.milestones.map((m) => ({ ...m, reached: stars >= m.stars, claimed: claimed.has(m.stars) }));
  return { stars, max: levels.length * 3, milestones, next: milestones.find((m) => !m.claimed) ?? null };
}
