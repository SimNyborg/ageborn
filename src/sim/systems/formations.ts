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
 * every tick (the Square's end timer and the grace aside), so it adds no other hashed state; `formed` / `unformed`
 * tell the view and the AI what changed.
 *
 * The grace (F1, `links.graceMs`): a member that stops qualifying keeps its formation, bonus and glyph until
 * `graceUntil` (its last qualifying tick plus the grace), unless it qualifies for a formation again first; a member
 * that dies, is stunned or leaps leaves at once. A troop in its grace is still a member for `formed` / `unformed`, so
 * a formation that blinks for less than the grace emits nothing. The grace fields are the formations' second hashed
 * state, present on a member and through its grace (content with `links.graceMs` only).
 *
 * It also lists each side's troops holding a shield up this tick (`ctx.coverers`: Cover troops that are not
 * stunned, with their own or their wall's reach and share, and kneeling Firing Line fronts), which
 * `signatures.shieldOver` scans per impact. The whole pass is skipped for content without signatures
 * (`rules.sigActive`).
 *
 * Speed (gate G9, A18.17.14): the pass runs every tick, so it allocates nothing in the usual case. It reads each
 * file in order from the spatial index (built just before it in step 6) instead of sorting, reuses its entries and
 * lists, skips a formation kind whose troops are too few in the file (and a side where none can form), and leaves
 * `ctx.forms` as it is when no membership changed.
 */
import type { Side } from '@/contracts';
import { isLeaping } from '../damage';
import { emit } from '../events';
import { centreDist, edgeDist } from '../geometry';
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
  ROLE_NONE,
  ROLE_REACH,
  ROLE_SHOVE,
  type LinkRules,
} from '../sigRules';
import type { Ctx, UnitRt } from '../state';
import { isLed } from '../leadRules';
import { hardlightOn, shieldDown } from './hardlight';
import { alive, unitRules } from '../units';

interface Entry {
  u: UnitRt;
  role: number;
  /** A formation member (alive, not stunned; leaping units are not in the file). */
  member: boolean;
  /** Momentum: a charge in progress (Wedge; `signatures.chargeLive`); read on chargers only. */
  charging: boolean;
  /** Attack 0 had a target in range or a windup last tick (Firing Line); read on line troops only. */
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

/**
 * Scratch reused by every pass: each side's file, the entries, the Square's threats and the link flags. A pass
 * rewrites what it reads before reading it and keeps nothing for the next pass, so sims that step in turn never see
 * each other's data.
 */
const FILES: [Entry[], Entry[]] = [[], []];
const POOL: Entry[] = [];
const THREATS: [UnitRt[], UnitRt[]] = [[], []];
const LINKED: boolean[] = [];
/** The file's troops per role (`ROLE_*` index). */
const ROLES: number[] = [0, 0, 0, 0, 0, 0, 0];

export function formationSystem(ctx: Ctx): void {
  if (!ctx.rules.sigActive) return;
  const links = ctx.econ.links;
  // The Square's threats per side: its charging or leaping troops (only when the Square is on).
  const threats = THREATS;
  threats[0].length = 0;
  threats[1].length = 0;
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
    // A grace ends when it runs out, and at once for a troop that died, is stunned or leaps (F1).
    // A hardlight trooper the EMP switched off leaves as a stunned one does (`shieldDown`, signatures drop 3, A18.17.18).
    if (u.graceUntil !== undefined && (u.graceUntil < ctx.tick || !alive(u) || u.air || isLeaping(u) || shieldDown(ctx, u))) {
      u.graceUntil = undefined;
      u.graceForm = undefined;
    }
    if (!alive(u) || u.fort) continue;
    if (u.coverOffUntil !== undefined) hardlightOn(ctx, u);
    const leaping = isLeaping(u);
    if (square && (leaping || chargeLive(ctx, u))) threats[u.side].push(u);
    if (u.air || leaping) continue;
    // Cover (A18.17.3): a troop that is not stunned holds its shield up for its side.
    const cover = unitRules(ctx, u).sig?.cover;
    if (cover && !shieldDown(ctx, u)) {
      u.coverBehind = cover.behind;
      u.coverBp = cover.bp;
      u.coverStops = cover.stops;
      cov[u.side].push(u);
    }
  }
  if (!links) return;
  const groups: Group[] = [];
  let used = 0;
  for (const side of [0, 1] as const) {
    // The ground file, front first (p descending, then id), read from the spatial index (x ascending, then id):
    // side 1 walks it forward; side 0 walks it back, keeping id order within a block of units level with each other.
    const file = FILES[side];
    file.length = 0;
    const roles = ROLES.fill(0);
    const list = ctx.spatial.bySide[side];
    let i = side === 0 ? list.length - 1 : 0;
    while (side === 0 ? i >= 0 : i < list.length) {
      let lo = i;
      const hi = i;
      if (side === 0) {
        const x = (list[i] as UnitRt).x;
        while (lo > 0 && (list[lo - 1] as UnitRt).x === x) lo -= 1;
        i = lo - 1;
      } else {
        i += 1;
      }
      for (let k = lo; k <= hi; k += 1) {
        const u = list[k] as UnitRt;
        // Lead a troop (queue item 28): a led troop is no formation member and bridges no link.
        if (u.fort || u.air || isLeaping(u) || isLed(ctx, u)) continue;
        const sig = unitRules(ctx, u).sig;
        let e = POOL[used];
        if (e === undefined) {
          e = { u, role: 0, member: false, charging: false, shooting: false };
          POOL.push(e);
        }
        used += 1;
        const role = sig ? sig.role : ROLE_NONE;
        e.u = u;
        e.role = role;
        e.member = !shieldDown(ctx, u);
        e.charging = role === ROLE_CHARGER && chargeLive(ctx, u);
        e.shooting = role === ROLE_LINE && u.lastEngagedTick >= ctx.tick - 1;
        roles[role] = (roles[role] ?? 0) + 1;
        file.push(e);
      }
    }
    passSide(ctx, links, side, file, roles, groups, threats[side === 0 ? 1 : 0]);
    if (links.graceTicks > 0) graceSide(ctx, links, side, file, groups);
  }
  events(ctx, groups);
}

/**
 * The grace (F1): every member that qualified this tick restarts its grace; every other troop of the file whose grace
 * runs keeps the formation it last qualified for, with that formation's bonus (the kneel of a Firing Line's front
 * aside, which needs the line itself), and joins the pass's groups on its own, so `events` sees it stay.
 */
function graceSide(ctx: Ctx, links: LinkRules, side: Side, file: readonly Entry[], groups: Group[]): void {
  const until = ctx.tick + links.graceTicks;
  for (const e of file) {
    const u = e.u;
    if (u.form !== FORM_NONE) {
      u.graceForm = u.form;
      u.graceUntil = until;
      continue;
    }
    if (!e.member || u.graceUntil === undefined || u.graceForm === undefined) continue;
    const kind = u.graceForm;
    if (kind === FORM_SQUARE) {
      // The Square ends with its own timer (`holdTicks` after the last threat); the grace keeps it only meanwhile.
      if (!links.square || (u.squareUntil ?? -1) < ctx.tick) continue;
    } else if (kind === FORM_WALL) {
      const wall = links.shieldWall;
      if (!wall || u.coverBp === 0) continue;
      u.coverBehind = wall.behind;
      u.coverBp = wall.bp;
    } else if (kind === FORM_PHALANX) {
      if (!links.phalanx) continue;
      u.formDamageBp = links.phalanx.damageBp;
    } else if (kind === FORM_LINE) {
      if (!links.firingLine) continue;
      u.formDamageBp = links.firingLine.damageBp;
    } else if (kind === FORM_WEDGE) {
      if (!links.wedge) continue;
    } else if (kind === FORM_PACK) {
      if (!links.pack) continue;
      u.formSpeedBp = links.pack.speedBp;
      u.formAttackSpeedBp = links.pack.attackSpeedBp;
    } else {
      continue;
    }
    u.form = kind;
    groups.push(group(side, kind, [e], [e]));
  }
}

/** `linked[i]`: entries i and i + 1 are linked (both members, centres within the link distance). */
function linkFlags(file: readonly Entry[], link: number): boolean[] {
  const out = LINKED;
  out.length = 0;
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
    let j = i;
    while (j + 1 < file.length && linked[j] === true) {
      const n = file[j + 1] as Entry;
      if (n.u.form !== FORM_NONE || !ok(n) || (oneCard && n.u.card !== e.u.card)) break;
      j += 1;
    }
    if (j + 1 - i >= min) take(file.slice(i, j + 1));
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

/**
 * The formations of one side's file, in priority order. A kind whose troops are too few in the file is skipped (each
 * kind takes troops of its own roles only, and every minimum is at least two), and so is the whole side when no kind
 * can form; skipping changes nothing.
 */
function passSide(ctx: Ctx, links: LinkRules, side: Side, file: Entry[], roles: readonly number[], groups: Group[], threats: readonly UnitRt[]): void {
  const line = roles[ROLE_LINE] ?? 0;
  const cover = roles[ROLE_COVER] ?? 0;
  const sq = links.square && line >= links.square.min ? links.square : null;
  const wall = links.shieldWall && cover >= links.shieldWall.min ? links.shieldWall : null;
  const ph = links.phalanx && (roles[ROLE_REACH] ?? 0) > 0 && cover + (roles[ROLE_SHOVE] ?? 0) > 0 ? links.phalanx : null;
  const fl = links.firingLine && line >= links.firingLine.min ? links.firingLine : null;
  const wedge = links.wedge && (roles[ROLE_CHARGER] ?? 0) >= links.wedge.min ? links.wedge : null;
  const pack = links.pack && (roles[ROLE_BEAST] ?? 0) >= links.pack.min ? links.pack : null;
  if (!sq && !wall && !ph && !fl && !wedge && !pack) return;
  const linked = linkFlags(file, links.link);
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
  if (wedge) {
    runs(file, linked, wedge.min, (e) => e.role === ROLE_CHARGER && e.charging, (run) => {
      for (const e of run) e.u.form = FORM_WEDGE;
      groups.push(group(side, FORM_WEDGE, run, run));
    });
  }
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
  // Most passes change nothing: every member keeps its formation and nobody left one (a troop is in one group at most).
  let kept = 0;
  let changed = false;
  for (const g of groups) {
    for (const id of g.members) {
      if (prev.get(id) === g.side * 16 + g.kind) kept += 1;
      else changed = true;
    }
  }
  if (!changed && kept === prev.size) return;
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
