/**
 * The turret path in the mount popover and the Council pips (queue item 12 prototype, behind `upgradePaths`;
 * `docs/design-history/item12-upgrade-paths.md` A.6). Pure helpers: the HUD model carries each mount's path
 * (`HudTurretPath`) and each tray card's class rank (`HudCard.councilRank`); both are absent on live content, so
 * nothing here shows in the live game.
 */
import type { AgeId, Command, HudModel, HudTurretPath, Side } from '@/contracts';
import type { DenyReason, HudIntent } from './model';

/** Why a rank cannot be bought now, if the HUD can tell (the sim has the last word). */
export type RankBlock = 'ready' | 'poor' | 'locked' | 'refit' | 'max';

export interface TurretPathView {
  rank: number;
  branch: number;
  next: HudTurretPath['next'];
  state: RankBlock;
  /** Gold missing for the next rank (0 when affordable). */
  short: number;
}

/** The path of my turret on `mount`, or null (live content, an empty mount, a turret building or selling). */
export function turretPathView(m: HudModel, mount: number): TurretPathView | null {
  const mm = m.mounts[mount];
  const p = mm?.path;
  if (!mm || !p || mm.state !== 'active') return null;
  const next = p.next;
  let state: RankBlock;
  let short = 0;
  if (!next) state = 'max';
  else if (p.refitting) state = 'refit';
  else if (!next.open) state = 'locked';
  else if (m.me.gold < next.price) {
    state = 'poor';
    short = Math.ceil(next.price - m.me.gold);
  } else state = 'ready';
  return { rank: p.rank, branch: p.branch, next, state, short };
}

/** The reason a rank press is refused, for the popover's own line. */
export function rankBlockReason(v: TurretPathView): DenyReason | null {
  switch (v.state) {
    case 'poor':
      return { key: 'hud.deny.gold', params: { n: v.short } };
    case 'locked':
      return v.next?.opensAt ? { key: 'paths.hud.opensIn', params: { age: v.next.opensAt } } : { key: 'paths.hud.notThisWar' };
    case 'refit':
      return { key: 'paths.hud.refitting' };
    default:
      return null;
  }
}

/** The second tap on a rank row or a branch button: the command, or a deny with its reason. */
export function turretRankIntent(m: HudModel, side: Side, mount: number, branch?: 0 | 1): HudIntent {
  const v = turretPathView(m, mount);
  if (!v || v.state !== 'ready' || !v.next) {
    const reason = v ? rankBlockReason(v) : null;
    return reason ? { k: 'deny', target: 'mounts', reason } : { k: 'deny', target: 'mounts' };
  }
  if (v.next.rank === 3 && branch === undefined) return { k: 'deny', target: 'mounts' };
  const cmd: Command = {
    t: 'turretRank',
    side,
    mount: mount as 0 | 1 | 2 | 3,
    ...(v.next.rank === 3 && branch !== undefined ? { branch } : {}),
  };
  return { k: 'command', cmd, target: 'mounts' };
}

/** A turret rank the sim refused, in words (null: not a turret path reason). */
export function pathDenyReason(reason: string): DenyReason | null {
  switch (reason) {
    case 'turretBusy':
      return { key: 'paths.hud.refitting' };
    case 'rankLocked':
      return { key: 'paths.hud.notYet' };
    case 'rankMax':
      return { key: 'paths.hud.maxed' };
    default:
      return null;
  }
}

/** The age name key of an `opensAt` age. */
export function ageNameKey(age: AgeId): string {
  return `age.${age}.name`;
}
