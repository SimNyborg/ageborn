/**
 * B3 step 6, the formation pass (DESIGN A18.17.5, queue item 52), beside the aura recompute.
 *
 * Per side, the ground file (alive ground units outside forts and leaps, by p descending, then id) links
 * neighbours whose centres are at most `links.linkLu` apart when both are members (not stunned). A troop
 * belongs to one formation at most, the first it qualifies for in the priority order (`sigRules` `FORM_*`):
 * - Square: `min`+ consecutive linked `line` troops of one card with an enemy charging or leaping troop within
 *   `trigger` (edge to edge) of a member, and for `holdTicks` after the last such tick (each member's
 *   `squareUntil`, the one hashed formation state): Brace, more damage against chargers and leapers, slower
 *   attacks and pace (`combat.ts`, `damage.ts`, `impacts.ts`, `movement.ts`).
 * - Shield Wall: `min`+ consecutive linked `cover` troops; their shield reaches the wall's distance and share.
 * - Phalanx: a `reach` troop linked directly behind a `cover` or `shove` troop (which may sit in a wall):
 *   +damage on the spear.
 * - Firing Line: `min`+ consecutive linked `line` troops of one card, all shooting (attack 0 had a target in range
 *   or a windup last tick): +damage; the front member kneels (a shield over itself only, every damage type).
 * - Wedge: `min`+ consecutive linked `charger` troops, all charging (a charge swing still pending counts: the
 *   charge has not landed). A charge swing started in a wedge is a wedge swing (`combat.ts`).
 * - Pack: `min`+ consecutive linked `beast` troops: +move and attack speed.
 * The bonus never grows with the formation's size. Everything here is derived from positions and hashed state
 * every tick (the Square's end timer aside), so it adds no other hashed state; `formed` / `unformed` tell the view
 * and the AI what changed.
 *
 * It also lists each side's troops holding a shield up this tick (`ctx.coverers`: Cover troops that are not
 * stunned, with their own or their wall's reach and share, and kneeling Firing Line fronts), which
 * `signatures.shieldOver` scans per impact. The whole pass is skipped for content without signatures
 * (`rules.sigActive`).
 */
import type { Side } from '@/contracts';
import { isLeaping, isStunned } from '../damage';
import { emit } from '../events';
import { centreDist, edgeDist, pOf } from '../geometry';
import { chargeLive } from '../signatures';
import {
  ALL_DMG,
  FORM_KINDS,
  FORM_LINE,
  FORM_NONE,
  FORM_PACK,
  FORM_PHALANX,
  FORM_SQUARE,
  FORM_WALL,
  FORM_WEDGE,
  ROLE_BEAST,
  ROLE_CHARGER,
  ROLE_COVER,
  ROLE_LINE,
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
  /** Attack 0 had a target in range or a windup last tick (Firing Line). */
  shooting: boolean;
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
  // The Square's threats per side: its charging or leaping troops (only when the Square is on).
  const threats: [UnitRt[], UnitRt[]] = [[], []];
  const square = links?.square ?? null;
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
    if (!alive(u) || u.fort) continue;
    const leaping = isLeaping(u);
    const charging = chargeLive(ctx, u);
    if (square && (leaping || charging)) threats[u.side].push(u);
    if (u.air || leaping) continue;
    const sig = unitRules(ctx, u).sig;
    const member = !isStunned(u);
    // Cover (A18.17.3): a troop that is not stunned holds its shield up for its side.
    if (sig?.cover && member) {
      u.coverBehind = sig.cover.behind;
      u.coverBp = sig.cover.bp;
      u.coverStops = sig.cover.stops;
      cov[u.side].push(u);
    }
    files[u.side].push({
      u,
      p: pOf(u.x, u.side),
      role: sig ? sig.role : 0,
      member,
      charging,
      shooting: u.lastEngagedTick >= ctx.tick - 1,
    });
  }
  if (!links) return;
  const groups: Group[] = [];
  for (const side of [0, 1] as const) {
    const file = files[side];
    if (file.length < 2) continue;
    file.sort((a, b) => b.p - a.p || a.u.id - b.u.id);
    passSide(ctx, links, side, file, groups, threats[side === 0 ? 1 : 0]);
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
 * calls `take` with each run's entries, front first. With `oneCard`, a run also breaks where the card changes
 * (the Firing Line and the Square are troops of one card).
 */
function runs(file: readonly Entry[], linked: readonly boolean[], min: number, ok: (e: Entry) => boolean, take: (run: Entry[]) => void, oneCard = false): void {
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
      if (n.u.form !== FORM_NONE || !ok(n) || (oneCard && n.u.card !== e.u.card)) break;
      run.push(n);
      j += 1;
    }
    if (run.length >= min) take(run);
    i = j + 1;
  }
}

/** Does an enemy charger or leaper stand within `trigger` (edge to edge) of a member of this run? O(run × threats). */
function threatened(ctx: Ctx, run: readonly Entry[], threats: readonly UnitRt[], trigger: number): boolean {
  for (const t of threats) {
    const th = unitRules(ctx, t).half;
    for (const e of run) if (edgeDist(e.u.x, unitRules(ctx, e.u).half, t.x, th) <= trigger) return true;
  }
  return false;
}

function passSide(ctx: Ctx, links: LinkRules, side: Side, file: Entry[], groups: Group[], threats: readonly UnitRt[]): void {
  const linked = linkFlags(file, links.link);
  const sq = links.square;
  if (sq) {
    runs(
      file,
      linked,
      sq.min,
      (e) => e.role === ROLE_LINE,
      (run) => {
        // A threat (re)starts each member's end timer; the run is a Square while any member's timer runs.
        if (threats.length > 0 && threatened(ctx, run, threats, sq.trigger)) for (const e of run) e.u.squareUntil = ctx.tick + sq.holdTicks;
        if (!run.some((e) => (e.u.squareUntil ?? -1) >= ctx.tick)) return;
        for (const e of run) e.u.form = FORM_SQUARE;
        groups.push(group(side, FORM_SQUARE, run, run));
      },
      true,
    );
  }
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
  const fl = links.firingLine;
  if (fl) {
    runs(
      file,
      linked,
      fl.min,
      (e) => e.role === ROLE_LINE && e.shooting,
      (run) => {
        for (const e of run) {
          e.u.form = FORM_LINE;
          e.u.formDamageBp = fl.damageBp;
        }
        // The front member kneels: a shield over itself only, against straight shots of every type (A18.17.5).
        const front = (run[0] as Entry).u;
        front.coverBehind = -1;
        front.coverBp = fl.kneelBp;
        front.coverStops = ALL_DMG;
        ctx.coverers[side].push(front);
        groups.push(group(side, FORM_LINE, run, run));
      },
      true,
    );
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
