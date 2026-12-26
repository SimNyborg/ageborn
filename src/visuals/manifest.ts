/**
 * The visual manifest (DESIGN B5, the swap contract): `visualId` → `VisualDef`.
 *
 * Gameplay data references only visual ids. Every id in A14.1 has an entry here, including skins
 * (`unit.bonker@pumpkin_head`). The v1 entries are generated from the procedural library; to move
 * one visual to sprite sheets or Spine, add a hand-written entry to `OVERRIDES` (kind 'atlas' or
 * 'spine', same anchors and pivots) and nothing else changes. Tiers can mix in one match.
 */
import type { ClipRef, TeamSpec, VisualDef } from '@/contracts/art';
import { AGES } from './ages';
import { ARENAS } from './backdrops/ground';
import { BACKDROP_THEMES } from './backdrops/themes';
import { turretClipSet, unitClipSet } from './clips';
import { FX_RECIPES } from './effects/recipes';
import { SIGNATURE_ICON_PUPPETS } from './effects/signatureRecipes';
import { getPart } from './parts/registry';
import { BASE_PUPPETS, ICON_SPRITES, PROJECTILE_SPRITES, TURRET_PUPPETS, UNIT_PUPPETS } from './library';
import { isTeamZone } from './palette';
import { buildFortOverrides, buildLevyOverrides, FORT_PUPPETS, LEVY_PUPPETS } from './forts';
import { SKIN_PUPPETS } from './skins';
import { CLIP_TIMING, WORLD } from './style';
import { WORLD_OVERRIDES } from './manifest.world';
import { UNIT_OVERRIDES } from './manifest.units';
import { MARKS_OVERRIDES } from './manifest.marks';
import type { PuppetDef } from './types';

export type VisualManifest = Readonly<Record<string, VisualDef>>;

/** Team zones a puppet actually uses (DESIGN B5: named part zones for the procedural tier). */
function teamSpec(p: PuppetDef): TeamSpec {
  const zones = new Set<string>();
  for (const s of p.slots) for (const l of getPart(s.part)?.layers ?? []) if (isTeamZone(l.zone)) zones.add(l.zone);
  return { kind: 'zones', zones: [...zones].sort() };
}

const ZERO_ANCHORS: VisualDef['anchors'] = { feet: { x: 0, y: 0 }, head: { x: 0, y: 0 }, muzzle: { x: 0, y: 0 }, hitCenter: { x: 0, y: 0 } };

function code(ref: string, durationMs: number, loop: boolean): ClipRef {
  return { kind: 'keyframes', ref: `code:${ref}`, durationMs, loop };
}

function unitDef(p: PuppetDef): VisualDef {
  const d: VisualDef = {
    kind: 'procedural',
    source: p.id,
    anchors: p.anchors,
    heightLu: p.heightLu,
    team: teamSpec(p),
    clips: unitClipSet(p.motion),
    events: { attack: { impactAt: p.impactAt } },
  };
  if (p.projectileVisualId) d.projectileVisualId = p.projectileVisualId;
  if (p.alpha !== undefined || (p.aura ?? null) !== null) d.filters = { ...(p.alpha !== undefined ? { alpha: p.alpha } : {}), ...(p.aura ? { glow: p.aura } : {}) };
  return d;
}

function turretDef(p: PuppetDef & { fireClip: string }): VisualDef {
  return {
    kind: 'procedural',
    source: p.id,
    anchors: p.anchors,
    heightLu: p.heightLu,
    team: teamSpec(p),
    clips: turretClipSet(p.fireClip),
    events: { attack: { impactAt: 0.1 } },
  };
}

function baseDef(p: PuppetDef): VisualDef {
  return {
    kind: 'procedural',
    source: p.id,
    anchors: p.anchors,
    heightLu: p.heightLu,
    team: teamSpec(p),
    clips: {
      idle: code('base.idle', 1000, true),
      hit: code('base.hit', 240, false),
      morph: code('base.morph', CLIP_TIMING.baseMorphMs, false),
      laststand: code('base.laststand', 1000, true),
      collapse: code('base.collapse', 1400, false),
    },
    events: { attack: { impactAt: 0 } },
  };
}

function spriteDef(source: string, heightLu: number, team: TeamSpec = { kind: 'zones', zones: [] }, clips: VisualDef['clips'] = {}): VisualDef {
  return { kind: 'procedural', source, anchors: ZERO_ANCHORS, heightLu, team, clips, events: { attack: { impactAt: 0 } } };
}

/**
 * Hand-written entries that replace generated ones (the swap point). Example of a later migration:
 *   'unit.bonker': { kind: 'atlas', source: 'units/bonker', ... }
 */
export const OVERRIDES: VisualManifest = {};

/**
 * Bases an age draws from another age's art (queue item 15, behind its switch): the merged Future's free Star Ark is
 * the Cosmic base, with its crumble stages, collapse kit and evolve morph, and the Cosmic's base skins move with their
 * items (`base.<age>@<id>` → the entry it copies).
 */
export const BASE_ALIASES: Readonly<Record<string, string>> = {
  'base.future@star_ark': 'base.cosmic',
  // the Cosmic's base skins, the Future's in the merged build (3.7)
  'base.future@nebula_ark': 'base.cosmic@nebula_ark',
  'base.future@asteroid_citadel': 'base.cosmic@asteroid_citadel',
  'base.future@solar_sail_ark': 'base.cosmic@solar_sail_ark',
};

function withBaseAliases(m: Record<string, VisualDef>): Record<string, VisualDef> {
  for (const [to, from] of Object.entries(BASE_ALIASES)) {
    const d = m[from];
    const own = m[to.slice(0, to.indexOf('@'))];
    // the art of the base it copies, at its own base's size and anchors (a skin keeps the base's clarity, A5.8)
    if (d && own) m[to] = { ...d, anchors: own.anchors, heightLu: own.heightLu, team: own.team };
  }
  return m;
}

/** The generated procedural entries alone (the fallback while a sheet loads, and `?art=procedural`). */
export function buildProceduralManifest(): Record<string, VisualDef> {
  const m: Record<string, VisualDef> = {};
  for (const p of UNIT_PUPPETS) m[p.id] = unitDef(p);
  for (const p of SKIN_PUPPETS) m[p.id] = p.kind === 'base' ? baseDef(p) : unitDef(p);
  for (const p of TURRET_PUPPETS) m[p.id] = turretDef(p);
  // A16.14.8: fort and levy placeholders (F3 replaces them with the fort rigs and levy puppets)
  for (const p of FORT_PUPPETS) m[p.id] = turretDef(p);
  for (const p of LEVY_PUPPETS) m[p.id] = unitDef(p);
  for (const a of AGES) {
    const b = BASE_PUPPETS[a];
    if (b) m[b.id] = baseDef(b);
    m[`backdrop.${a}`] = spriteDef(`backdrop.${a}`, -WORLD.skyTopLu);
    // Backdrop skins (A18.9.4): one entry per age and theme, like unit skins (`unit.<slug>@<skin>`)
    for (const id of Object.keys(BACKDROP_THEMES)) m[`backdrop.${a}@${id}`] = spriteDef(`backdrop.${a}@${id}`, -WORLD.skyTopLu);
  }
  for (const a of ARENAS) m[`ground.${a}`] = spriteDef(`ground.${a}`, WORLD.groundBottomLu);
  for (const p of PROJECTILE_SPRITES) m[p.id] = spriteDef(p.id, p.heightLu, { kind: 'zones', zones: ['team'] });
  for (const r of FX_RECIPES) m[r.id] = spriteDef(r.id, 20, { kind: 'zones', zones: r.sprites?.some((s) => s.tint === 'team') ? ['team'] : [] }, { play: code(r.id, r.durationMs, r.loops ?? false) });
  for (const p of ICON_SPRITES) m[p.id] = spriteDef(p.id, p.heightLu, teamSpec(p));
  // items 51/52 (tracks SIG-VIEW, VIEW-2): icon.formation.<glyph>, icon.state.<state> (charging, aiming; drop 2's burning,
  // burrowed and raging), icon.raid (the keyword glyphs
  // icon.kw.<family> are SVG data for the UI's chips, in core/keywordGlyphs.ts)
  for (const p of SIGNATURE_ICON_PUPPETS) m[p.id] = spriteDef(p.id, p.heightLu, teamSpec(p));
  return withBaseAliases(m);
}

export function buildManifest(): Record<string, VisualDef> {
  // A16.14.8: fort sheets, and levies drawn from their Infantry Common's sheet
  return withBaseAliases({ ...PROCEDURAL_MANIFEST, ...WORLD_OVERRIDES, ...UNIT_OVERRIDES, ...buildLevyOverrides(UNIT_OVERRIDES), ...buildFortOverrides(), ...MARKS_OVERRIDES, ...OVERRIDES });
}

/** Procedural entries only (see `buildProceduralManifest`). */
export const PROCEDURAL_MANIFEST: VisualManifest = buildProceduralManifest();

export const MANIFEST: VisualManifest = buildManifest();
