/**
 * B3 step 6, the formation pass (DESIGN A18.17.5, queue item 52), beside the aura recompute.
 *
 * Per side, the ground file (alive ground units outside forts and leaps, by p descending, then id) links
 * neighbours whose centres are at most `links.linkLu` apart when both are members (not stunned). A troop
 * belongs to one formation at most, the first it qualifies for in the priority order (`sigRules` `FORM_*`):
 * - Shield Wall: `min`+ consecutive linked `cover` troops; their shield reaches the wall's distance and share.
 * - Phalanx: a `reach` troop linked directly behind a `cover` or `shove` troop (which may sit in a wall):
 *   +damage on the spear.
 * - Wedge: `min`+ consecutive linked `charger` troops, all charging (a charge swing still pending counts: the
 *   charge has not landed). A charge swing started in a wedge is a wedge swing (`combat.ts`).
 * - Pack: `min`+ consecutive linked `beast` troops: +move and attack speed.
 * The bonus never grows with the formation's size. Everything here is derived from positions and hashed state
 * every tick, so it adds no hashed state; `formed` / `unformed` tell the view and the AI what changed.
 *
 * It also lists each side's troops holding a shield up this tick (`ctx.coverers`: Cover troops that are not
 * stunned, with their own or their wall's reach and share), which `signatures.shieldOver` scans per impact.
 * The whole pass is skipped for content without signatures (`rules.sigActive`).
 */
import type { Side } from '@/contracts';
import { isLeaping, isStunned } from '../damage';
import { emit } from '../events';
import { centreDist, pOf } from '../geometry';
import { chargeLive } from '../signatures';
import {
  FORM_KINDS,
  FORM_NONE,
  FORM_PACK,
  FORM_PHALANX,
  FORM_WALL,
  FORM_WEDGE,
  ROLE_BEAST,
  ROLE_CHARGER,
  ROLE_COVER,
  ROLE_REACH,
  ROLE_SHOVE,
  type LinkRules,
} from '../sigRules';
import type { Ctx, UnitRt } from '../state';
import { alive, unitRules } from '../units';

interface Entry {
  u: UnitRt;
  p: number;
  role: number;
  /** A formation member (alive, not stunned; leaping units are not in the file). */
  member: boolean;
  /** Momentum: a charge in progress (Wedge; `signatures.chargeLive`). */
  charging: boolean;
}

/** One group that formed this tick: its kind and ids, front first (a Phalanx lists its front shield first). */
interface Group {
  side: Side;
  kind: number;
  ids: number[];
  /** The ids that are members of `kind` (the Phalanx's front shield is not). */
  members: number[];
}

export function formationSystem(ctx: Ctx): void {
  if (!ctx.rules.sigActive) return;
  const links = ctx.econ.links;
  const files: [Entry[], Entry[]] = [[], []];
  const cov = ctx.coverers;
  cov[0].length = 0;
  cov[1].length = 0;
  for (const u of ctx.s.units) {
    u.form = FORM_NONE;
    u.formDamageBp = 0;
    u.formSpeedBp = 0;
    u.formAttackSpeedBp = 0;
    u.coverBehind = 0;
    u.coverBp = 0;
    u.coverStops = 0;
    if (!alive(u) || u.fort || u.air || isLeaping(u)) continue;
    const sig = unitRules(ctx, u).sig;
    const member = !isStunned(u);
    // Cover (A18.17.3): a troop that is not stunned holds its shield up for its side.
    if (sig?.cover && member) {
      u.coverBehind = sig.cover.behind;
      u.coverBp = sig.cover.bp;
      u.coverStops = sig.cover.stops;
      cov[u.side].push(u);
    }
    files[u.side].push({ u, p: pOf(u.x, u.side), role: sig ? sig.role : 0, member, charging: chargeLive(ctx, u) });
  }
  if (!links) return;
  const groups: Group[] = [];
  for (const side of [0, 1] as const) {
    const file = files[side];
    if (file.length < 2) continue;
    file.sort((a, b) => b.p - a.p || a.u.id - b.u.id);
    passSide(ctx, links, side, file, groups);
  }
  events(ctx, groups);
}

/** `linked[i]`: entries i and i + 1 are linked (both members, centres within the link distance). */
function linkFlags(file: readonly Entry[], link: number): boolean[] {
  const out: boolean[] = [];
  for (let i = 0; i + 1 < file.length; i += 1) {
    const a = file[i] as Entry;
    const b = file[i + 1] as Entry;
    out.push(a.member && b.member && centreDist(a.u.x, b.u.x) <= link);
  }
  return out;
}

/**
 * Runs of consecutive linked members that pass `ok` (and are not in a formation yet), at least `min` long;
 * calls `take` with each run's entries, front first.
 */
function runs(file: readonly Entry[], linked: readonly boolean[], min: number, ok: (e: Entry) => boolean, take: (run: Entry[]) => void): void {
  let i = 0;
  while (i < file.length) {
    const e = file[i] as Entry;
    if (!e.member || e.u.form !== FORM_NONE || !ok(e)) {
      i += 1;
      continue;
    }
    const run: Entry[] = [e];
    let j = i;
    while (j + 1 < file.length && linked[j] === true) {
      const n = file[j + 1] as Entry;
      if (n.u.form !== FORM_NONE || !ok(n)) break;
      run.push(n);
      j += 1;
    }
    if (run.length >= min) take(run);
    i = j + 1;
  }
}

function passSide(ctx: Ctx, links: LinkRules, side: Side, file: Entry[], groups: Group[]): void {
  const linked = linkFlags(file, links.link);
  const wall = links.shieldWall;
  if (wall) {
    runs(file, linked, wall.min, (e) => e.role === ROLE_COVER, (run) => {
      for (const e of run) {
        e.u.form = FORM_WALL;
        // The wall's reach and share replace the troop's own (A18.17.5: 100 lu and 35% against 60 lu and 25%).
        e.u.coverBehind = wall.behind;
        e.u.coverBp = wall.bp;
      }
      groups.push(group(side, FORM_WALL, run, run));
    });
  }
  const ph = links.phalanx;
  if (ph) {
    for (let i = 1; i < file.length; i += 1) {
      const e = file[i] as Entry;
      const front = file[i - 1] as Entry;
      if (e.role !== ROLE_REACH || e.u.form !== FORM_NONE || linked[i - 1] !== true) continue;
      if (front.role !== ROLE_COVER && front.role !== ROLE_SHOVE) continue;
      e.u.form = FORM_PHALANX;
      e.u.formDamageBp = ph.damageBp;
      groups.push(group(side, FORM_PHALANX, [front, e], [e]));
    }
  }
  const wedge = links.wedge;
  if (wedge) {
    runs(file, linked, wedge.min, (e) => e.role === ROLE_CHARGER && e.charging, (run) => {
      for (const e of run) e.u.form = FORM_WEDGE;
      groups.push(group(side, FORM_WEDGE, run, run));
    });
  }
  const pack = links.pack;
  if (pack) {
    runs(file, linked, pack.min, (e) => e.role === ROLE_BEAST, (run) => {
      for (const e of run) {
        e.u.form = FORM_PACK;
        e.u.formSpeedBp = pack.speedBp;
        e.u.formAttackSpeedBp = pack.attackSpeedBp;
      }
      groups.push(group(side, FORM_PACK, run, run));
    });
  }
}

function group(side: Side, kind: number, shown: readonly Entry[], members: readonly Entry[]): Group {
  return { side, kind, ids: shown.map((e) => e.u.id), members: members.map((e) => e.u.id) };
}

/**
 * `formed` for each group with a member that was not in that formation at the last pass; `unformed` for the
 * units that left a formation (or died in one), grouped by side and kind, ids ascending. The last pass's
 * memberships live in `ctx.forms` (id → side × 16 + kind), never hashed.
 */
function events(ctx: Ctx, groups: readonly Group[]): void {
  const prev = ctx.forms;
  const now = new Map<number, number>();
  for (const g of groups) {
    let fresh = false;
    for (const id of g.members) {
      now.set(id, g.side * 16 + g.kind);
      if (prev.get(id) !== g.side * 16 + g.kind) fresh = true;
    }
    const kind = FORM_KINDS[g.kind];
    if (fresh && kind) emit(ctx, { e: 'formed', side: g.side, kind, ids: g.ids });
  }
  if (prev.size > 0) {
    const left = new Map<number, number[]>();
    for (const [id, v] of prev) {
      if (now.get(id) === v) continue;
      const list = left.get(v);
      if (list) list.push(id);
      else left.set(v, [id]);
    }
    for (const v of [...left.keys()].sort((a, b) => a - b)) {
      const kind = FORM_KINDS[v % 16];
      const ids = (left.get(v) as number[]).sort((a, b) => a - b);
      if (kind) emit(ctx, { e: 'unformed', side: v >= 16 ? 1 : 0, kind, ids });
    }
  }
  ctx.forms = now;
}
