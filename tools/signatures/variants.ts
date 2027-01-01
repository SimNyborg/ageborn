/**
 * Content variants for the signature gates (DESIGN A18.17.14 G2 and G6): a named, deterministic transform of the
 * content the tools play, so one run can play a formation on and off on paired seeds (G6), or a scenario can switch
 * a drop-2 rule on (the Square). A match job names its variant (`MatchJob.variant`); every worker builds the same
 * variant from the same base content, so results do not depend on the worker count.
 *
 * Variants:
 * - `links.off`: every formation off (`economy.formation.links` removed).
 * - `links.off.<kind>`: one formation off (its entry removed: `shieldWall`, `phalanx`, `wedge`, `pack`, `firingLine`,
 *   `square`).
 * - `testudo.off`: the testudo off: every card with the `testudo` ability fights as plain infantry (the ability is
 *   removed; item 45 5.6's `formation.off` row).
 * - `cover.off.<card>`: `<card>` without its Cover (the ability removed, and its `cover` role, so it forms no Shield
 *   Wall either): the value of a card's cover, which G2 judges a breaker of Cover by (A18.17.14's readings).
 * - `cover.off`: every card without its Cover, as above (a diagnosis of what Cover adds to a proxy, G5).
 * - `revert.<card>[+<card>...]`: each `<card>` (and its summon) back to the reference content's rules: drop changes
 *   undone one card at a time (G5's ablation; several at once for a diagnosis, the 2026-12-25 camp bisection).
 * - `holdback.<card>[+<card>...]`: the drop's raider hold-back (A18.17.12, `HELD_BACK` in `drop1.ts` and `drop2.ts`):
 *   each named raider keeps the reference content's rules (no `raider` ability, today's HP and text) under the drop's
 *   Raider chip (its `signature`), as the content builds a held-back raider. The counter matrix stays the drop's (a
 *   release with the hold-back regenerates it). F2's cloud round 2 measures drop 2's two late raiders this way.
 * - `live`: the reference content's tables under the drop's name (G5's ablation, G1's live rows: every drop change
 *   undone at once). The reference is the content just below the base's drop (`referenceContent`): the live content
 *   for drop 1, drop 1's content for drop 2 (PLAN-2 6.7; the live content once drop 1 is switched on).
 * - `<kind>.off` and `<kind>.off.<card>` (drop 2's kinds, A18.17.17): one kind switched off for every card, or for
 *   one card, its field removed: `burn` (the `burn` statuses of every `onHit`), `focus` (`AttackDef.focus`),
 *   `backstep`, `tunnel`, `overrun`, `rampage`, `draw` (the ability; `draw` is item 15's First Cut, the
 *   Samurai Age's control arm of 4.10), `spotting` (`economy.spotting`, every card: no
 *   `.<card>` form) and `marks` (the `mark` statuses of every `onHit`: the Spotting marker, the Sunder flares). G2's
 *   drop-2 scenarios read a kind's value with it on and off on paired seeds.
 * - `wpbot.<level><±n>[+<level><±n>...]`: a War Path level's bot card level moved by n (at least 1), e.g.
 *   `wpbot.wp.bronze.l03-1`: R2F's lever (PLAN 10.9), read before CONTENT's `warPathLevels` patch carries it. It
 *   moves only the meta table; the War Path rows read the bot levels from the content they play (`rows.ts`).
 * - `today.<card>`: the content plus today's `<card>` as a twin card, `<card>_today` (the reference content's rules
 *   under its own id, with the drop's counter rows of `<card>`): a baseline card's G1 probe plays the baseline deck
 *   with the twin in the card's slot against the drop's baseline (PLAN-2 8.1 item 3, the Carbineer, 2026-12-25).
 * - `line.<card>`: `<card>` gets the `line` formation role and the Firing Line and the Square are switched on: with
 *   the content's own numbers where it has them (drop 2), else with the A18.17.5 starting values (drop 1, where they
 *   are off; the G2 Square scenario).
 *
 * The variant's hash names it (`<hash>~<variant>`), so a variant run never passes for the content itself.
 */
import type { AbilityDef, AttackDef, CardId, CompiledContent, FormationKind, FormationLinkRules, StatusKind, UnitDef } from '../../src/contracts';
import { mergePatch } from '../lib/patch';
import { dropOfContent, referenceContent, signatureDrop } from '../lib/signatures';

/** The twin id of today's `card` in a `today.<card>` variant. */
export function todayTwin(card: CardId): CardId {
  return `${card}_today` as CardId;
}

/** The link formations a variant can switch off. */
export const LINK_FORMATIONS: readonly Exclude<FormationKind, 'testudo'>[] = ['shieldWall', 'phalanx', 'wedge', 'pack', 'firingLine', 'square'];

/** The Firing Line and the Square with the A18.17.5 starting values (both off in drop 1's content). */
export const LINE_LINKS: Pick<Required<FormationLinkRules>, 'firingLine' | 'square'> = {
  firingLine: { min: 2, damageBp: 2000, kneelBp: 2000 },
  square: { min: 2, triggerLu: 160, holdMs: 2000, vsChargeBp: 5000, fireRateBp: 5000, speedBp: 5000 },
};

/** Drop 2's kinds a variant can switch off (`<kind>.off[.<card>]`). */
export const OFF_KINDS = ['burn', 'focus', 'backstep', 'tunnel', 'overrun', 'rampage', 'spotting', 'marks', 'draw'] as const;
export type OffKind = (typeof OFF_KINDS)[number];

/** The ability kinds among {@link OFF_KINDS} (removed from `abilities`). */
const OFF_ABILITIES: ReadonlySet<string> = new Set<AbilityDef['kind']>(['backstep', 'tunnel', 'overrun', 'rampage', 'draw']);

/** `a` without the `onHit` statuses of `kind` (the field dropped when none is left). */
function withoutStatus(a: AttackDef, kind: StatusKind): AttackDef {
  if (!a.onHit?.some((s) => s.kind === kind)) return a;
  const rest = a.onHit.filter((s) => s.kind !== kind);
  const out = { ...a, onHit: rest };
  if (rest.length === 0) delete (out as Partial<AttackDef>).onHit;
  return out;
}

/** `u` with drop-2 kind `kind` switched off (the same object when it has none). */
export function kindOff(u: UnitDef, kind: Exclude<OffKind, 'spotting'>): UnitDef {
  if (OFF_ABILITIES.has(kind)) return u.abilities.some((a) => a.kind === kind) ? { ...u, abilities: u.abilities.filter((a) => a.kind !== kind) } : u;
  if (kind === 'focus') {
    if (!u.attacks.some((a) => a.focus !== undefined)) return u;
    return {
      ...u,
      attacks: u.attacks.map((a) => {
        if (a.focus === undefined) return a;
        const out = { ...a };
        delete out.focus;
        return out;
      }),
    };
  }
  const status: StatusKind = kind === 'burn' ? 'burn' : 'mark';
  return u.attacks.some((a) => a.onHit?.some((s) => s.kind === status)) ? { ...u, attacks: u.attacks.map((a) => withoutStatus(a, status)) } : u;
}

/**
 * The reference content of `base` (its drop's, see the module doc): the drop is read from the content's hash, else
 * from the run's `--signatures` (a patched or test content).
 */
function referenceOf(base: CompiledContent): CompiledContent {
  return referenceContent(dropOfContent(base) ?? signatureDrop());
}

const cache = new WeakMap<CompiledContent, Map<string, CompiledContent>>();

/** `wpbot.<level><±n>`, one or more joined by `+`. */
const WPBOT = /^wpbot\.wp\.[a-z]+\.l\d+[+-]\d+(?:\+wp\.[a-z]+\.l\d+[+-]\d+)*$/;

/** Whether `id` names a variant this module builds. */
export function isVariantId(id: string): boolean {
  if (id === 'links.off' || id === 'testudo.off' || id === 'cover.off' || id === 'live') return true;
  const k = /^([a-z]+)\.off(?:\.([a-z0-9_]+))?$/.exec(id);
  if (k && (OFF_KINDS as readonly string[]).includes(k[1] as string)) return k[1] !== 'spotting' || k[2] === undefined;
  const m = /^links\.off\.(\w+)$/.exec(id);
  if (m) return (LINK_FORMATIONS as readonly string[]).includes(m[1] as string);
  if (/^(?:holdback|revert)\.[a-z0-9_]+(?:\+[a-z0-9_]+)*$/.test(id)) return true;
  if (WPBOT.test(id)) return true;
  return /^(?:line|cover\.off|revert|today)\.[a-z0-9_]+$/.test(id);
}

/**
 * `base` with its formation table replaced (`undefined` removes it). An off formation is an absent key, as the
 * content schema has it (optional entries): a `null` entry crashes readers that test `!== undefined` (the AI's
 * formation check since SIG-AI's drop-1 work).
 */
function withLinks(base: CompiledContent, links: FormationLinkRules | undefined): CompiledContent {
  // content without a formation table has no links to switch
  if (!base.economy.formation) return base;
  const formation = { ...base.economy.formation };
  if (links === undefined) delete formation.links;
  else formation.links = links;
  return { ...base, economy: { ...base.economy, formation } };
}

function build(base: CompiledContent, id: string): CompiledContent {
  const links = base.economy.formation?.links;
  if (id === 'links.off') return withLinks(base, undefined);
  const off = /^links\.off\.(\w+)$/.exec(id);
  if (off) {
    if (!links) return base;
    const rest: FormationLinkRules = { ...links };
    delete rest[off[1] as Exclude<FormationKind, 'testudo'>];
    return withLinks(base, rest);
  }
  if (id === 'testudo.off') {
    const units: Record<CardId, unknown> = {};
    for (const u of Object.values(base.units)) {
      if (u.abilities.some((a) => a.kind === 'testudo')) units[u.id] = { abilities: u.abilities.filter((a) => a.kind !== 'testudo') };
    }
    return mergePatch(base, { units });
  }
  if (id === 'live') return referenceOf(base);
  if (WPBOT.test(id)) {
    const wp = (base as unknown as { warPath?: { levels: Record<string, { botLevel: number }> } }).warPath;
    if (!wp) throw new Error(`variant ${id}: the content has no War Path`);
    const levels = { ...wp.levels };
    for (const part of id.slice('wpbot.'.length).split(/\+(?=wp\.)/)) {
      const m = /^(wp\.[a-z]+\.l\d+)([+-]\d+)$/.exec(part) as RegExpExecArray;
      const lid = m[1] as string;
      const was = levels[lid];
      if (!was) throw new Error(`variant ${id}: no War Path level "${lid}"`);
      levels[lid] = { ...was, botLevel: Math.max(1, was.botLevel + Number(m[2])) };
    }
    return { ...base, warPath: { ...wp, levels } } as unknown as CompiledContent;
  }
  const revert = /^revert\.([a-z0-9_+]+)$/.exec(id);
  if (revert) {
    const ref = referenceOf(base);
    const units = { ...base.units };
    for (const card of (revert[1] as string).split('+') as CardId[]) {
      const was = ref.units[card];
      if (!was || !base.units[card]) throw new Error(`variant ${id}: "${card}" is not a unit of both contents`);
      units[card] = was;
      // a summoner's changed summon goes back with it
      for (const a of was.abilities) if (a.kind === 'summon' && ref.units[a.card]) units[a.card] = ref.units[a.card] as (typeof units)[CardId];
    }
    return { ...base, units };
  }
  const held = /^holdback\.([a-z0-9_+]+)$/.exec(id);
  if (held) {
    const ref = referenceOf(base);
    const units = { ...base.units };
    for (const card of (held[1] as string).split('+') as CardId[]) {
      const was = ref.units[card];
      const now = base.units[card];
      if (!was || !now) throw new Error(`variant ${id}: "${card}" is not a unit of both contents`);
      if (now.signature?.family !== 'raider') throw new Error(`variant ${id}: "${card}" is not one of the drop's raiders`);
      // the Raider chip and the card's weak list (`weakVs`, compiled from the matrix, which stays the drop's) are the
      // drop's, as the content's HELD_BACK builds them
      units[card] = { ...was, signature: now.signature, weakVs: now.weakVs };
    }
    return { ...base, units };
  }
  const today = /^today\.([a-z0-9_]+)$/.exec(id);
  if (today) {
    const ref = referenceOf(base);
    const card = today[1] as CardId;
    const was = ref.units[card];
    if (!was || !base.units[card]) throw new Error(`variant ${id}: "${card}" is not a unit of both contents`);
    const twin = todayTwin(card);
    const units = { ...base.units, [twin]: { ...was, id: twin } };
    // the bots read the twin as they read the drop's card (its counter rows), so only its rules differ
    const counters: Record<CardId, Record<CardId, number>> = {};
    for (const [a, row] of Object.entries(base.counters)) counters[a] = row[card] !== undefined ? { ...row, [twin]: row[card] as number } : row;
    if (base.counters[card]) counters[twin] = { ...base.counters[card] };
    return { ...base, units, counters };
  }
  const kind = /^([a-z]+)\.off(?:\.([a-z0-9_]+))?$/.exec(id);
  if (kind && (OFF_KINDS as readonly string[]).includes(kind[1] as string)) {
    const k = kind[1] as OffKind;
    if (k === 'spotting') {
      const economy = { ...base.economy };
      delete economy.spotting;
      return { ...base, economy };
    }
    const one = kind[2] as CardId | undefined;
    if (one !== undefined && !base.units[one]) throw new Error(`variant ${id}: unknown unit "${one}"`);
    const units = { ...base.units };
    for (const u of Object.values(base.units)) if (one === undefined || u.id === one) units[u.id] = kindOff(u, k);
    return { ...base, units };
  }
  const coverOff = /^cover\.off(?:\.([a-z0-9_]+))?$/.exec(id);
  if (coverOff) {
    const one = coverOff[1] as CardId | undefined;
    if (one !== undefined && !base.units[one]) throw new Error(`variant ${id}: unknown unit "${one}"`);
    const units = { ...base.units };
    for (const u of Object.values(base.units)) {
      if ((one !== undefined && u.id !== one) || !u.abilities.some((a) => a.kind === 'cover')) continue;
      const bare = { ...u, abilities: u.abilities.filter((a) => a.kind !== 'cover') };
      if (bare.formation === 'cover') delete bare.formation;
      units[u.id] = bare;
    }
    return { ...base, units };
  }
  const line = /^line\.([a-z0-9_]+)$/.exec(id);
  if (line) {
    const card = line[1] as CardId;
    if (!base.units[card]) throw new Error(`variant ${id}: unknown unit "${card}"`);
    const linkLu = links?.linkLu ?? 48;
    // the content's own Firing Line and Square when it has them (drop 2, or a --patch of it); the starting values only
    // where it has none (drop 1): until 2026-12-25 the starting values replaced the content's, so a tuned Square
    // never reached the G2 scenarios (PLAN-2 8.1 item 6)
    const firingLine = links?.firingLine ?? LINE_LINKS.firingLine;
    const square = links?.square ?? LINE_LINKS.square;
    return mergePatch(base, { units: { [card]: { formation: 'line' } }, economy: { formation: { links: { linkLu, firingLine, square } } } });
  }
  throw new Error(`unknown content variant "${id}"`);
}

/** The content `base` with variant `id` applied (cached per base object and id; `''` is `base` itself). */
export function contentVariant(base: CompiledContent, id: string): CompiledContent {
  if (id === '') return base;
  if (!isVariantId(id)) throw new Error(`unknown content variant "${id}"`);
  let byId = cache.get(base);
  if (!byId) {
    byId = new Map();
    cache.set(base, byId);
  }
  const hit = byId.get(id);
  if (hit) return hit;
  const c = Object.freeze({ ...build(base, id), hash: `${base.hash}~${id}` });
  byId.set(id, c);
  return c;
}
