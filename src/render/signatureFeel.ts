/**
 * Signature tells on the lane (DESIGN A18.17, queue items 51 and 52, drop 1; track SIG-VIEW, `docs/signatures/view-1.md`).
 *
 * - **One-shot tells** (a charge hit, a glance, a clink, shards, a shove, a war cry, a raid, plunder, a lock) are feel
 *   rules (`sig.*` in `feel.config.json`) the event mapper plays from the sim's events.
 * - **Persistent tells** are state: `SignatureState` keeps what the drop-1 events say is going on (who charges, who
 *   aims at whom until when, which formations stand, each legionary's shell phase, raiders ducking past shooters), fed
 *   by the event mapper; `SignatureOverlay` draws it every frame for the battle view (the charge trail, the sight line,
 *   the state pips, the formation bands and glyphs, the stance and charge poses, the raider's weave).
 *
 * Presentation only (B5): the sim owns every timing, nothing here changes a number, and the drawn offsets (the weave)
 * never move the sim x (the minimap, camera and power zones keep it). Live content never produces a drop-1 event or
 * carries a drop-1 field (the release switch, A18.17.13), so on live content all of this stays empty.
 *
 * Drop 2 (A18.17.17, `docs/signatures/PLAN-2.md` 6.4, track VIEW-2) adds the same two kinds of tell: one-shots (a burn
 * tick, Focus's heat, a backstep's push-off, a tunneler digging in and breaking out, a trample, a Rampage stack, a
 * spotted shot's flare) and state the overlay draws (the flames on a burning troop, a tunneler's mound, trail and the
 * surfacing cracks, a trampled troop tumbling aside, a raging troop's growth and pips, a spotted shot's dotted arc).
 *
 * Drop 3 (A18.17.18, `docs/signatures/PLAN-3.md` 6.6, track VIEW-3) again adds one-shots (a fuse's blast or dud, the
 * bomber's hand, a dive's bomb, stitch or spoil, a hardlight wall's flicker-out and boot-up, the EMP's arc, the hardlight
 * and sand glances) and state (the charges stuck on a hull and their burning cords, a dive's shadow or strip and the
 * plane wheeling down to its point, each hardlight wall up or switched off, the primed glints).
 *
 * The option codes below mirror `src/visuals/effects/signatureRecipes.ts` (render may not import visuals). Drop 3's
 * `sand` and `hardlight` codes are the glance's only (`fx.sand_glance`, `fx.hardlight_glance`); they never reach the
 * drop-1 recipes that read `mat`.
 */
import type { ArtProvider, DiveShape, EffectView, FormationKind, FormationRole, Side, StatusApply, TestudoPhase, TunnelPhase, UnitDef, UnitView } from '@/contracts';
import { Graphics, type Container } from 'pixi.js';
import { formationRows, shellLayout, type ShellRole } from './depth';
import { HARDLIGHT_SCREEN_FRAMES, type ScreenFrame } from './hardlightScreens';
import { facingOf, gateX } from './layout';
import { PRIMED_ANCHORS_ART } from './primedAnchors.gen';

// ---------------------------------------------------------------------------------------------
// Option codes (mirrored from src/visuals/effects/signatureRecipes.ts)

/** `mat` of the glance, clink and shatter effects. */
export const SIG_MAT_CODE = { hide: 0, wood: 1, bronze: 2, metal: 3, stone: 4, sand: 5, hardlight: 6 } as const;
export type SigMat = keyof typeof SIG_MAT_CODE;
/** `shot` of a glance: what flips off the shield. */
export const SIG_SHOT_CODE = { arrow: 0, javelin: 1, stone: 2, other: 3 } as const;
export type SigShot = keyof typeof SIG_SHOT_CODE;
/** `variant` of `fx.war_cry_ring`. */
export const WAR_CRY_CODE = { shield: 0, speed: 1, damage: 2 } as const;
/** `kind` of `fx.formation_glyph` by formation (A18.17.5: shield, spears, musket, arrowhead, paw; square, shell). */
/** The height of a tunneler's mound over the ground (lu, `fx.tunnel_mound` at its size): the burrowed pip rides on it. */
const MOUND_TOP_LU = 16;

export const FORMATION_GLYPH_CODE: Readonly<Record<FormationKind, number>> = { shieldWall: 0, phalanx: 1, firingLine: 2, wedge: 3, pack: 4, square: 5, testudo: 6 };
/** `kind` of `fx.state_icon`. */
export const STATE_ICON_CODE = { charging: 0, aiming: 1, raid: 2, burning: 3, burrowed: 4, raging: 5 } as const;
export type SigStateIcon = keyof typeof STATE_ICON_CODE;

// ---------------------------------------------------------------------------------------------
// Tuning (`feel.config.json` `tuning.signatures`)

export interface SignatureTuning {
  /** The shield's material by card (a glance's tick and chips, a shatter's shards); else by age. */
  shieldMats: Readonly<Record<string, SigMat>>;
  /** A Hardened troop's hide or plate by card (a clink's tuft or sparks); else hide. */
  hardMats: Readonly<Record<string, SigMat>>;
  /** Projectile visuals that bounce off a shield as stones (arrows and javelins come from `combat.stuck`). */
  stoneShots: readonly string[];
  /** The attack variant a card's shove swing plays (the heavier one); else the view's last variant. */
  shoveVariant: Readonly<Record<string, string>>;
  /** The set pose of a Reach card in a Phalanx (`spear_set`, `pike_set`); else `spear_set`. */
  setPose: Readonly<Record<string, string>>;
  /** The stance a Cover troop holds while it stands (A18.17.3: `shield_lock` while it covers). */
  coverPose: string;
  /** The charge trail is re-emitted this often (game ms) while a troop charges; each emission lasts this long. */
  trailEveryMs: number;
  /** The raider's duck-and-weave (A18.17.3): its length (ms, 200) and how far it slips sideways in depth (lu). */
  weave: { ms: number; lu: number };
  /** On-screen size (CSS px) of a state pip and of a formation glyph. */
  iconPx: number;
  glyphPx: number;
  /** One cover arc per covering troop per this long (a volley would light it up for good). */
  arcGapMs: number;
  /** One glance effect per covering troop per this long (the sound has its own gap). */
  glanceGapMs: number;
  /** Lean of the walk while charging, when the view has no `charge` clip (degrees, forward). */
  chargeLeanDeg: number;
  /** The Legion's lock ripples along the shell: each member this much later than the one in front (ms, at most 120). */
  lockRippleMs: number;
  /**
   * A formation's lock dust and clack wait this long after the stance starts (ms): the lock-in poses open with a dip
   * (80 ms in every shield lock, spear set and square, 90 ms in the kneel) and slam on their second step.
   */
  formedSlamMs: number;
  /**
   * A closed legionary's scutum shudders under a glance (`glance_<role>`, 130 ms, the shield alone; item 45 4.1), at
   * most once per `gapMs` per legionary (a volley would make it tremble). Off: the glance effect alone.
   */
  glanceShudder: { on: boolean; gapMs: number };
  /**
   * A formation's band and glyph show once it has stood `afterMs` (a charge's Wedge can form for a few ticks between
   * two charges: its glyph would blink), and stay `lingerMs` after it ends, for the same troops forming it again (game
   * ms).
   */
  formationShow: { afterMs: number; lingerMs: number };
  /** F1 (review 9b): a crier's attack sounds stay silent this long after its War Cry (a tune is its attack note). */
  warCryMuteMs: number;
  /** F1 (review 9): a blow Hardened cuts flashes the hide or plates this grey, this long (game ms). */
  hardenedFlash: { color: number; ms: number };
  /** A War Cry's allies flash once in this colour and length. */
  warCryFlash: { color: number; ms: number };
  /** The War Cry sound by the crier's age (a horn, a tune, a fanfare; A18.17.10). */
  warCrySounds: Readonly<Record<string, string>>;
  /**
   * F1-AUDIO (A13, review 9b): a side's War Cries sound at most once per `warCryGapMs` (several criers on one side
   * would otherwise cry every 3-4 s), and the enemy's play `warCryEnemyDb` softer (the ring still shows each cry).
   */
  warCryGapMs: number;
  warCryEnemyDb: number;
  /** F1-AUDIO: the sound of a small blow on a Hardened troop, in place of its hit sound (not a material layer). */
  clinkSound: string;
  /** AUDIO-2: the clink by the Hardened troop's hide or plates (`hardMats`: a ball pings off plate); else `clinkSound`. */
  clinkSounds: Readonly<Record<string, string>>;
  /**
   * Drop 2 (A18.17.17): a trampled troop tumbles aside (`ms`, how far in depth `lu`, a tilt `tiltDeg`; view only); a
   * raging troop grows `rampageGrowBp` per stack and pops `rampagePopBp` for `rampagePopMs` on a new one; a tunneler
   * leaves a furrow every `tunnelTrailEveryMs`, and sinks over `digFallbackMs` when its view has no `burrow` clip; a
   * spotted shot's dotted arc fades `spotFadeMs` after the shot lands.
   */
  drop2: { tumbleMs: number; tumbleLu: number; tumbleTiltDeg: number; rampageGrowBp: number; rampagePopBp: number; rampagePopMs: number; tunnelTrailEveryMs: number; spotFadeMs: number };
  /**
   * Drop 3 (A18.17.18): `hardlightPanel` draws a hardlight Cover troop's wall while it is up (the art draws only its
   * emitter; off if ART-3 draws the wall in the sheet); `primedPx` is the primed glint's size on screen (CSS px, at
   * least about 6 px at 844 x 390); a diver with no `dive` clip pitches down to `diveTiltDeg` and its drawn x eases
   * over its point across the last `diveDrawShare` of the telegraph, back over `diveReturnMs` after the strike (view
   * only: the sim x, the minimap and the camera keep the plane where the sim has it). `sandCovers`: the Cover cards
   * whose glance is sand (it needs the drop-3 Cover on the card, so the live Sandbag Carrier glances as before).
   */
  drop3: { hardlightPanel: boolean; primedPx: number; diveTiltDeg: number; diveDrawShare: number; diveReturnMs: number; sandCovers: string[] };
}

export const SIGNATURE_DEFAULTS: SignatureTuning = {
  shieldMats: {},
  hardMats: {},
  stoneShots: ['proj.rock', 'proj.boulder', 'proj.snowball', 'proj.discus'],
  shoveVariant: {},
  setPose: {},
  coverPose: 'shield_lock',
  trailEveryMs: 240,
  weave: { ms: 200, lu: 14 },
  iconPx: 13,
  glyphPx: 20,
  arcGapMs: 650,
  glanceGapMs: 70,
  chargeLeanDeg: 7,
  lockRippleMs: 40,
  formedSlamMs: 80,
  glanceShudder: { on: true, gapMs: 260 },
  formationShow: { afterMs: 250, lingerMs: 500 },
  warCryMuteMs: 600,
  hardenedFlash: { color: 0x9aa1a8, ms: 120 },
  warCryFlash: { color: 0xfff1d0, ms: 130 },
  warCrySounds: {},
  warCryGapMs: 4000,
  warCryEnemyDb: -3,
  clinkSound: 'armour_clink',
  clinkSounds: {},
  drop2: { tumbleMs: 340, tumbleLu: 16, tumbleTiltDeg: 16, rampageGrowBp: 400, rampagePopBp: 1200, rampagePopMs: 320, tunnelTrailEveryMs: 170, spotFadeMs: 260 },
  drop3: { hardlightPanel: false, primedPx: 14, diveTiltDeg: 26, diveDrawShare: 0.6, diveReturnMs: 420, sandCovers: ['sandbag_carrier'] },
};

/** The default shield material by age, for a card the table does not name. */
const AGE_SHIELD: Readonly<Record<string, SigMat>> = { stone: 'hide', bronze: 'bronze', medieval: 'wood' };

// ---------------------------------------------------------------------------------------------
// Content readers: the gates of the release switch (only the drop-1 overlay carries these fields)

type Ability<K extends UnitDef['abilities'][number]['kind']> = Extract<UnitDef['abilities'][number], { kind: K }>;

export function abilityOf<K extends UnitDef['abilities'][number]['kind']>(def: UnitDef | undefined, kind: K): Ability<K> | undefined {
  // a plain loop: the overlay asks for every unit every frame (no closure per call)
  if (!def) return undefined;
  for (const a of def.abilities) if (a.kind === kind) return a as Ability<K>;
  return undefined;
}

/** A War Cry crier (A18.17.3): a drop-1 signature, or a periodic aura that gives statuses. Live content has neither. */
export function isWarCry(def: UnitDef | undefined): boolean {
  if (!def) return false;
  if (def.signature?.family === 'warCry') return true;
  const a = abilityOf(def, 'periodicShieldAura');
  return a !== undefined && (a.statuses?.length ?? 0) > 0;
}

/** The ring variant of a War Cry by its boons: damage, else speed, else the shield. */
export function warCryVariant(statuses: readonly StatusApply[] | undefined): number {
  const kinds = new Set((statuses ?? []).map((s) => s.kind));
  if (kinds.has('damageBuff')) return WAR_CRY_CODE.damage;
  if (kinds.has('speedBuff') || kinds.has('attackSpeedBuff')) return WAR_CRY_CODE.speed;
  return WAR_CRY_CODE.shield;
}

/** A card's shield material (the table, else its age's: hide in Stone, bronze in Bronze, wood in Medieval, metal later). */
export function shieldMatOf(def: UnitDef | undefined, t: SignatureTuning): number {
  const m = def ? (t.shieldMats[def.id] ?? AGE_SHIELD[def.age] ?? 'metal') : 'wood';
  // drop 3's glance-only materials read as their nearest drop-1 one where a shatter or a clink asks (`glanceMatOf`)
  return m === 'sand' ? SIG_MAT_CODE.hide : m === 'hardlight' ? SIG_MAT_CODE.metal : SIG_MAT_CODE[m];
}

/**
 * Drop 3: what a glance hits. A hardlight Cover (its data's `cover.hardlight`) is light whatever its age, a Sandbag
 * (a Cover troop named in `drop3.sandCovers`, or `shieldMats`: sand) is sand; every other shield is `shieldMatOf`'s.
 * Both need the drop-3 data (a Cover ability on the card), so live and drops 1 and 2 glance as before.
 */
export function glanceMatOf(def: UnitDef | undefined, t: SignatureTuning): number {
  if (abilityOf(def, 'cover')?.hardlight === true) return SIG_MAT_CODE.hardlight;
  if (def && abilityOf(def, 'cover') && (t.shieldMats[def.id] === 'sand' || t.drop3.sandCovers.includes(def.id))) return SIG_MAT_CODE.sand;
  return shieldMatOf(def, t);
}

/** What flips off a shield: an arrow or bolt, a javelin, a stone, or another shot. */
export function shotCodeOf(visualId: string | null | undefined, arrows: readonly string[], javelins: readonly string[], t: SignatureTuning): number {
  if (!visualId) return SIG_SHOT_CODE.other;
  if (arrows.includes(visualId)) return SIG_SHOT_CODE.arrow;
  if (javelins.includes(visualId)) return SIG_SHOT_CODE.javelin;
  if (t.stoneShots.includes(visualId)) return SIG_SHOT_CODE.stone;
  return SIG_SHOT_CODE.other;
}

// ---------------------------------------------------------------------------------------------
// The state the persistent tells draw from

/** A formation the view shows (A18.17.5): one band and one glyph over its members, front first. */
export interface SigFormation {
  key: number;
  side: Side;
  kind: FormationKind;
  ids: number[];
  tick: number;
}

/** An aimed shot winding up (A18.17.3): the sight line runs from `tick` to `impactTick`. */
export interface SigAim {
  targetId: number;
  tick: number;
  impactTick: number;
}

/** A swing whose landing is a signature beat: the charge hit or the shove (matched to its `hit` by source and tick). */
export interface SigSwing {
  targetId: number;
  impactTick: number;
  charge: boolean;
  shove: boolean;
  /** Lead a troop (queue item 28 prototype): the strike swing (it plays the shove's heavy variant and hits hard). */
  strike?: boolean;
  /** The shove's knockback (lu), for its furrows. */
  knockback: number;
}

/** A spotted shot in flight (A18.17.17, Spotting): its dotted arc runs from the shooter to the target, view only. */
export interface SigSpot {
  from: number;
  targetId: number;
  side: Side;
  /** Where the shot lands (lu), when the target is gone. */
  toX: number;
  tick: number;
  travelTicks: number;
}

/** Drop 3, Fuse: a charge stuck on a carrier by planter `by`, blowing at `blastTick` (the tick it stuck: `tick`). */
export interface SigFuse {
  by: number;
  blastTick: number;
  tick: number;
  /** The blast's radius (lu, the planter's `fuse.radius`), read when it stuck: the planter may be gone by the blast. */
  radius: number;
}

/** Drop 3, Dive: a diver's locked point (`x` lu), its shape and half width, the lock and landing ticks, its side. */
export interface SigDive {
  x: number;
  shape: DiveShape;
  halfLu: number;
  tick: number;
  impactTick: number;
  side: Side;
}

/** How far past its impact tick a swing still claims its hit (a hit-stop never delays the sim; one tick of slack). */
const SWING_SLACK_TICKS = 1;
/**
 * The same troops forming a formation again within this many ticks of its end do not lock again (500 ms: the band and
 * glyph linger as long, F1).
 */
export const RELOCK_TICKS = 10;

export class SignatureState {
  /** Momentum troops charging now (A18.17.3), with the tick the charge began. */
  readonly charging = new Map<number, number>();
  /** Aimed shots winding up, by shooter. */
  readonly aims = new Map<number, SigAim>();
  /** Formations standing now, by key. */
  readonly formations = new Map<number, SigFormation>();
  /** Each legionary's shell phase while it is not open (A18.17.6), with the tick the phase began. */
  readonly testudo = new Map<number, { phase: TestudoPhase; tick: number }>();
  /** Raiders ducking past a shooter: the tick the pass began and the shooter. */
  readonly weaves = new Map<number, { tick: number; pastId: number }>();
  /** Units knocked back by a shove this batch (their knockback is drawn as a slide). */
  readonly shoved = new Set<number>();
  /** How far a Shield Wall covers behind its members (lu): the content's `links.shieldWall.behindLu` (the mapper's). */
  wallLu = 100;
  /** Shooters whose aim a stun or a knockback spoiled since the view last looked (it breaks their reticles). */
  readonly spoiled = new Set<number>();
  /** Legionaries whose own shield took a glance since the view last looked (their scutum shudders), with the tick. */
  readonly shellGlanced = new Map<number, number>();
  private readonly swings = new Map<number, SigSwing>();
  private readonly memberOf = new Map<number, SigFormation>();
  /** Formations that ended lately (the same troops forming again within a moment do not lock again). */
  private ended: { side: Side; kind: FormationKind; ids: readonly number[]; tick: number }[] = [];
  private indexed = -1;
  private nextKey = 1;
  /** Bumped on every change of formations or charging (the overlay refreshes poses then). */
  version = 0;

  // Drop 2 (A18.17.17): only drop-2 events fill these

  /** Burning troops (Burn) and the tick their burn runs out (re-applying keeps the later expiry, A2.7). */
  readonly burning = new Map<number, number>();
  /** Tunnelers in their phases (Tunnel), with the tick the phase began; `up` stays a moment for the breakout. */
  readonly tunnels = new Map<number, { phase: TunnelPhase; tick: number }>();
  /** Troops an Overrun troop ran over: they tumble aside (view only), with the tick and the trampler. */
  readonly tumbles = new Map<number, { tick: number; by: number }>();
  /** Rampage stacks by troop, with the tick of the last stack gained. */
  readonly rampage = new Map<number, { stacks: number; tick: number }>();
  /** Spotted shots in flight (Spotting). */
  readonly spots: SigSpot[] = [];
  /** Troops that backstepped since the view last looked (a `hop_back` clip when the view has one). */
  readonly hops = new Set<number>();
  /** Overrun troops that ran over a troop since the view last looked (a `board_hop` clip when the view has one). */
  readonly kicks = new Set<number>();

  // Drop 3 (A18.17.18): only drop-3 events fill these

  /** Fuse charges stuck on each carrier (several planters can stick one each), earliest blast first. */
  readonly fuses = new Map<number, SigFuse[]>();
  /** Planters whose hand lights or sets off a charge this batch (the `detonate` clip, or a spark on the hand). */
  readonly hands = new Set<number>();
  /** Divers in their telegraph, by diver. */
  readonly dives = new Map<number, SigDive>();
  /** Hardlight Cover troops the EMP switched off: until when, by whom, since when. */
  readonly coverOff = new Map<number, { untilTick: number; by: number; tick: number }>();
  /** Primed cards whose cycle is ready now (the glint). */
  readonly primed = new Set<number>();

  /** A charge sticks on `id` (a repeat of the same charge is ignored). */
  fuseStuck(id: number, f: SigFuse): void {
    const list = this.fuses.get(id) ?? [];
    if (list.some((g) => g.by === f.by && g.blastTick === f.blastTick)) return;
    list.push(f);
    list.sort((a, b) => a.blastTick - b.blastTick || a.by - b.by);
    this.fuses.set(id, list);
  }

  /** A charge on `id` blew or fizzled: it leaves (the one of that planter and blast tick, else the earliest). */
  fuseEnded(id: number, by: number, blastTick: number): SigFuse | undefined {
    const list = this.fuses.get(id);
    if (!list) return undefined;
    let i = list.findIndex((f) => f.by === by && f.blastTick === blastTick);
    if (i < 0) i = 0;
    const [gone] = list.splice(i, 1);
    if (list.length === 0) this.fuses.delete(id);
    return gone;
  }

  dive(id: number, d: SigDive): void {
    this.dives.set(id, d);
  }

  hardlight(id: number, on: boolean, by: number, untilTick: number, tick: number): void {
    if (on) this.coverOff.delete(id);
    else this.coverOff.set(id, { untilTick, by, tick });
  }

  setPrimed(id: number, on: boolean): void {
    if (on) this.primed.add(id);
    else this.primed.delete(id);
  }

  /** A burn lands or is renewed until `untilTick`. */
  burn(id: number, untilTick: number): void {
    const had = this.burning.get(id);
    if (had === undefined || untilTick > had) this.burning.set(id, untilTick);
  }

  tunnel(id: number, phase: TunnelPhase, tick: number): void {
    this.tunnels.set(id, { phase, tick });
  }

  trampled(id: number, by: number, tick: number): void {
    this.tumbles.set(id, { tick, by });
    this.kicks.add(by);
  }

  rampaged(id: number, stacks: number, tick: number): void {
    this.rampage.set(id, { stacks, tick });
  }

  spotted(s: SigSpot): void {
    if (this.spots.length >= 64) this.spots.shift();
    this.spots.push(s);
  }

  backstep(id: number): void {
    this.hops.add(id);
  }

  charged(id: number, on: boolean, tick: number): void {
    if (on) this.charging.set(id, tick);
    else this.charging.delete(id);
    this.version++;
  }

  swing(id: number, s: SigSwing): void {
    this.swings.set(id, s);
  }

  /** The signature swing `id` has under way, if any (the view plays a shove swing's heavier variant). */
  swingOf(id: number): SigSwing | undefined {
    return this.swings.get(id);
  }

  /** The signature swing of `sourceId` this hit lands (and forgets it), or null. */
  takeSwing(sourceId: number, targetId: number, tick: number): SigSwing | null {
    const s = this.swings.get(sourceId);
    if (!s) return null;
    if (tick < s.impactTick - SWING_SLACK_TICKS) return null;
    this.swings.delete(sourceId);
    if (tick > s.impactTick + SWING_SLACK_TICKS || (s.targetId > 0 && targetId !== s.targetId)) return null;
    return s;
  }

  aim(id: number, a: SigAim): void {
    this.aims.set(id, a);
  }

  /**
   * An aim ends: its shot left, or (`spoiled`) a stun or knockback spoiled it (A18.17.3; the view breaks its reticle).
   * Returns whether one was running.
   */
  endAim(id: number, spoiled = false): boolean {
    const had = this.aims.delete(id);
    if (had && spoiled) this.spoiled.add(id);
    return had;
  }

  /**
   * A formation forms (`formed`). One that forms again with a changed membership (a troop joined it, or two groups
   * merged) keeps the key of the one it overlaps, so its band and glyph stay on screen; `fresh` is false then, and also
   * when the same troops formed it until a moment ago ({@link RELOCK_TICKS}): only a fresh formation locks (the
   * mapper's dust and clack). A list of one that overlaps a formation ends it, as `unformed` would: SIM M3 names a
   * shell by the legionaries still shut, so as a squad opens one by one the last one is named alone, and his squad's
   * glyph and band must not hop onto him. (A legionary who shuts alone, the last of his squad, still forms his shell.)
   */
  formed(side: Side, kind: FormationKind, ids: readonly number[], tick: number): { f: SigFormation; fresh: boolean } {
    let keep: SigFormation | null = null;
    for (const f of this.formations.values()) {
      if (f.side !== side || f.kind !== kind || !f.ids.some((x) => ids.includes(x))) continue;
      if (keep) this.formations.delete(f.key);
      else keep = f;
    }
    this.version++;
    if (keep && ids.length < 2) {
      this.formations.delete(keep.key);
      if (this.ended.length < 64) this.ended.push({ side, kind, ids: keep.ids, tick });
      return { f: keep, fresh: false };
    }
    if (keep) {
      keep.ids = [...ids];
      return { f: keep, fresh: false };
    }
    this.ended = this.ended.filter((e) => tick - e.tick <= RELOCK_TICKS);
    const again = this.ended.some((e) => e.side === side && e.kind === kind && e.ids.some((x) => ids.includes(x)));
    const f: SigFormation = { key: this.nextKey++, side, kind, ids: [...ids], tick };
    this.formations.set(f.key, f);
    return { f, fresh: !again };
  }

  /**
   * Troops left a formation (`unformed` lists only those that left, A18.17.5): they leave its list, and a formation
   * left with fewer than two troops ends (a formation the sim dissolves lists all its members; a Phalanx's front
   * shield, listed in `formed` though it is not a member, is then the one left over).
   */
  unformed(side: Side, kind: FormationKind, ids: readonly number[], tick = 0): SigFormation[] {
    const gone: SigFormation[] = [];
    let changed = false;
    for (const f of this.formations.values()) {
      if (f.side !== side || f.kind !== kind) continue;
      const left = f.ids.filter((x) => !ids.includes(x));
      if (left.length === f.ids.length) continue;
      changed = true;
      const had = f.ids;
      f.ids = left;
      if (left.length < 2) {
        this.formations.delete(f.key);
        gone.push(f);
        if (this.ended.length < 64) this.ended.push({ side, kind, ids: had, tick });
      }
    }
    if (changed) this.version++;
    return gone;
  }

  /** The formation a unit stands in now, or null (an index rebuilt on a change: the view asks for every unit a frame). */
  formationOf(id: number): SigFormation | null {
    if (this.indexed !== this.version) {
      this.indexed = this.version;
      this.memberOf.clear();
      for (const f of this.formations.values()) for (const m of f.ids) this.memberOf.set(m, f);
    }
    return this.memberOf.get(id) ?? null;
  }

  shell(id: number, phase: TestudoPhase, tick: number): void {
    if (phase === 'open') this.testudo.delete(id);
    else this.testudo.set(id, { phase, tick });
    this.version++;
  }

  raidPast(id: number, pastId: number, tick: number): void {
    this.weaves.set(id, { tick, pastId });
  }

  /** A shot glanced off a legionary's shield in its shell (`glanced` with kind `testudo`, `by` the shield's holder). */
  shellGlance(by: number, tick: number): void {
    this.shellGlanced.set(by, tick);
  }

  /** A unit is gone: it leaves every state (a formation that falls under two members stays until the sim breaks it). */
  died(id: number): void {
    this.charging.delete(id);
    this.aims.delete(id);
    this.swings.delete(id);
    this.testudo.delete(id);
    this.weaves.delete(id);
    this.shellGlanced.delete(id);
    this.burning.delete(id);
    this.tunnels.delete(id);
    this.tumbles.delete(id);
    this.rampage.delete(id);
    this.hops.delete(id);
    this.kicks.delete(id);
    // drop 3: a carrier that falls takes its charges with it; a fallen diver's mark goes with the sim's `spoiled`
    this.fuses.delete(id);
    this.hands.delete(id);
    this.dives.delete(id);
    this.coverOff.delete(id);
    this.primed.delete(id);
    for (let i = this.spots.length - 1; i >= 0; i--) if (this.spots[i]?.from === id) this.spots.splice(i, 1);
    for (const f of this.formations.values()) {
      const i = f.ids.indexOf(id);
      if (i < 0) continue;
      f.ids.splice(i, 1);
      if (f.ids.length === 0) this.formations.delete(f.key);
    }
    this.version++;
  }

}

// ---------------------------------------------------------------------------------------------
// The overlay: what the battle view draws from the state every frame

/** What the overlay needs to know about a unit the battle view draws. */
export interface SigUnit {
  readonly id: number;
  readonly side: Side;
  readonly def: UnitDef | undefined;
  /** The interpolated sim x (lu): the staging works from it. */
  readonly x: number;
  /** The drawn x and depth row (world lu). */
  readonly drawX: number;
  readonly y: number;
  readonly sizeLu: number;
  readonly air: boolean;
  readonly dying: boolean;
  readonly view: UnitView;
}

/** The battle view's side of the overlay. */
export interface SignatureHost {
  unit(id: number): SigUnit | undefined;
  units(): Iterable<SigUnit>;
  readonly art: Pick<ArtProvider, 'createEffect'>;
  /** The ground layer (bands, under the units' discs), the bars layer (glyphs and pips) and the effects layer (lines). */
  readonly layers: { ground: Container; bars: Container; vfx: Container };
  /** Camera px per lu. */
  scale(): number;
  /** Whether a world x is in or near the view (A17.7: nothing is drawn far off screen). */
  near(x: number): boolean;
  motion(): { lite: boolean; reduce: boolean };
  teamColor(side: Side): number;
  /** The sim tick and the interpolation alpha of this frame. */
  tick(): number;
  alpha(): number;
  /** The top of the unit's health bar (world y). */
  barTop(u: SigUnit): number;
  /** The bar's width (lu). */
  barWidth(u: SigUnit): number;
  /** Emits an effect through the particle pool (its cap and priorities), following the unit. */
  emitOn(effectId: string, unitId: number, part: 'feet' | 'hit' | 'head', opts: Record<string, number>, priority: number): void;
}

/** Duck-typed view hooks (the atlas view's, items 51/52; absent on older views and stand-ins). */
interface PoseView {
  setPoses?(o: { stand: string | null; move: string | null }): void;
  hasPose?(name: string): boolean;
  aimNow?(attackIndex?: number): { x: number; y: number } | null;
}

interface Pip {
  fx: EffectView;
  kind: SigStateIcon;
  leaving: boolean;
  /** A raging pip's stacks (drop 2): a new stack remakes it with one more dot. */
  stacks: number;
}

interface Shown {
  band: EffectView;
  glyph: EffectView;
  leaving: boolean;
  /** The formation it shows: its side, kind and troops (a lingering one is taken over by the same troops forming again). */
  side: Side;
  kind: FormationKind;
  ids: readonly number[];
  /** The game ms its formation ended (it lingers), or null while it stands. */
  endedAt: number | null;
  /** Where it was drawn this frame: its members' extent and its front member's x (lu), and whether it is in view. */
  lo: number;
  hi: number;
  front: number;
  on: boolean;
}

/** Where a shot at a base aims (lu above the ground; the battle view's `BASE_AIM_Y_LU`). */
const BASE_AIM_Y = -44;
/** The sight line's strokes (CSS px): a dark shadow, the team colour and a white core; dash and gap of the core. */
const AIM_SHADOW_PX = 3.4;
const AIM_TEAM_PX = 1.9;
const AIM_CORE_PX = 1.0;
const AIM_DASH_PX = 7;
const AIM_GAP_PX = 5;
/** The core's dashes march toward the target at this many CSS px per second. */
const AIM_MARCH_PX_S = 60;
/** A glyph floats this far (CSS px) above its front member's bar. */
const GLYPH_LIFT_PX = 15;
/** The aim reticle's locked radius on screen (CSS px; its recipe locks at 7 lu): it reads on a phone as on a desktop. */
const RETICLE_PX = 13;
/**
 * Two formations of one kind and side whose bands come this close (lu) read as one line (a Shield Bearer and a Hoplite,
 * each with its Phalangite behind, are two Phalanxes to the sim): only the frontmost shows its glyph.
 */
const LINE_GAP_LU = 30;
/** F1: a troop whose first attack reaches this far is a shooter a shield covers (the A2.7 ranks' line, lu). */
const RANKS_LINE_LU = 100;
/** F1: a Cover zone shows once a shooter has stood in it this long, and lingers this long after (game ms). */
const ZONE_AFTER_MS = 200;
const ZONE_LINGER_MS = 400;
/** Ticks a charge's pip waits: the sim forms a Wedge in the tick after its troops begin to charge (then no pip shows). */
const CHARGE_PIP_SETTLE_TICKS = 2;

export class SignatureOverlay {
  private readonly aimG = new Graphics();
  private readonly pips = new Map<number, Pip>();
  /**
   * Troops whose charge ran in a shown Wedge: the Wedge marked that charge, so no pip of their own comes for the rest
   * of it (the Wedge breaks at its first hit, while the rider behind still charges a few ticks: a pip then would blink).
   */
  private readonly wedgeCharges = new Set<number>();
  /**
   * F1 (review 9, item 1): the Cover zones on the ground, by the covering front's unit id: shown while a friendly
   * shooter stands in it (`since`, `seen`: the game ms it began to and last did, for the show delay and the linger).
   */
  private readonly zones = new Map<number, { fx: EffectView | null; since: number; seen: number; length: number }>();
  private readonly shown = new Map<number, Shown>();
  private readonly leaving: EffectView[] = [];
  /** The poses last sent to each view (`stand|move`), so a view is told only on a change. */
  private readonly poseSent = new Map<number, { stand: string | null; move: string | null }>();
  /** The game ms each charging unit last re-emitted its trail. */
  private readonly trailAt = new Map<number, number>();
  /** The charge lean each view without a `charge` clip shows now (degrees, eased). */
  private readonly lean = new Map<number, number>();
  /** Each legionary's gather into its shell: the eased weight (0..1) and the full offset (lu). */
  private readonly gathers = new Map<number, { k: number; lu: number; row: number }>();
  /** Each legionary's role in its shell, this frame. */
  private readonly roles = new Map<number, ShellRole>();
  /**
   * Each testudo group's row, by formation key, taken from its front member's row when the shell first stages and
   * held while the formation stands. The staging's rows are sticky and the shell moves its members a half row either
   * side of the group's row, so reading the front's row anew each frame fed the shell's own move back in: the targets
   * cycled through five rows and a closed shell bobbed about 5 px (the motion review, polish-fix 5).
   */
  private readonly shellRows = new Map<number, number>();
  /**
   * Each legionary's last role in a shell: the sim names a shell only while it closes or stands closed (SIM M3), so
   * by the break its formation is gone; the break plays the role it held.
   */
  private readonly lastRoles = new Map<number, ShellRole>();
  /** The shell phase each legionary's view last showed (its lock and break play on a change). */
  private readonly shellShown = new Map<number, TestudoPhase>();
  /** The game ms each legionary's scutum last shuddered under a glance. */
  private readonly shudderAt = new Map<number, number>();
  private readonly duelIds = new Set<number>();
  /** The reticle closing on each aiming shooter's target (it follows the target; a spoiled aim breaks it). */
  private readonly reticles = new Map<number, { fx: EffectView; aimTick: number; targetId: number; side: Side; ended: boolean; gone: boolean }>();
  private clockMs = 0;
  /** When each Overrun troop last kicked (`clockMs`): one `board_hop` per pass. */
  private readonly kickedAt = new Map<number, number>();
  private marchPx = 0;
  // Drop 2 (A18.17.17)
  private readonly spotG = new Graphics();
  /** The flames on each burning troop (a loop the overlay ends when its burn runs out). */
  private readonly burns = new Map<number, EffectView>();
  /** A tunneler's mound while it travels under, and the cracks at its surfacing point for the telegraph. */
  private readonly mounds = new Map<number, EffectView>();
  private readonly cracks = new Map<number, EffectView>();
  /** The furrows a tunneler leaves (each settles by itself), and when each tunneler left its last. */
  private readonly furrows: EffectView[] = [];
  private readonly furrowAt = new Map<number, number>();
  /** The phase beat each tunneler last played (`phase@tick`), so a clip plays once per phase. */
  private readonly tunnelBeat = new Map<number, string>();
  /** Units whose root the drop-2 tells transform (a sink, a rise, a growth, a tilt): put back once they end. */
  private readonly posed = new Set<number>();
  private readonly tilted = new Set<number>();
  // Drop 3 (A18.17.18)
  /** The charges drawn on hulls, by `carrier:planter:blastTick`. */
  private readonly charges = new Map<string, { fx: EffectView; carrier: number; dir: 1 | -1 }>();
  /** Each dive's shadow or strip on the ground, by diver. */
  private readonly marks = new Map<number, EffectView>();
  /** Each diver's pitch (degrees) and drawn shift over its point (lu), eased; the clip beat it last played. */
  private readonly pitch = new Map<number, { deg: number; shift: number; toward: number }>();
  private readonly diveBeat = new Map<number, number>();
  /** Each hardlight Cover troop's wall while it is up, and its dead emitter while it is switched off. */
  private readonly walls = new Map<number, EffectView>();
  private readonly dead = new Map<number, EffectView>();
  /** The switch-off each hardlight troop last showed (its tick), so the flicker-out and the arc play once per switch. */
  private readonly offShown = new Map<number, number>();
  /** The primed glints, by unit. */
  private readonly glints = new Map<number, EffectView>();
  /** Each switched-off held screen: its dead glass on the face as drawn, its emitter and the frame it shows. */
  private readonly screens = new Map<number, DeadScreen>();
  /** Each held screen's boot-up while it plays (it rides the screen). */
  private readonly boots = new Map<number, EffectView>();

  constructor(
    private readonly host: SignatureHost,
    private readonly state: SignatureState,
    private tuning: SignatureTuning,
  ) {
    this.aimG.label = 'sigAimLines';
    this.aimG.eventMode = 'none';
    host.layers.vfx.addChildAt(this.aimG, 0);
    this.spotG.label = 'sigSpotArcs';
    this.spotG.eventMode = 'none';
    host.layers.vfx.addChildAt(this.spotG, 0);
  }

  setTuning(t: SignatureTuning): void {
    this.tuning = t;
  }

  /** One frame: `gameDt` in game ms (0 while paused or frozen). */
  update(gameDt: number): void {
    this.clockMs += gameDt;
    const { reduce } = this.host.motion();
    if (!reduce) this.marchPx = (this.marchPx + (AIM_MARCH_PX_S * gameDt) / 1000) % (AIM_DASH_PX + AIM_GAP_PX);
    this.updateCoverZones(gameDt);
    this.updateTrails();
    this.updatePoses(gameDt);
    // formations first: a charger's pip gives way to the Wedge glyph shown this frame
    this.updateFormations(gameDt);
    this.updatePips(gameDt);
    this.updateReticles(gameDt);
    this.drawAims();
    // drop 2: after the pips (a burrowed troop's pip reads the cull's visibility before the tunnel hides its body)
    this.updateBurns(gameDt);
    this.updateTunnels(gameDt);
    this.updateRampage();
    this.updateHops();
    this.updateKicks();
    this.drawSpots();
    // drop 3
    this.updateFuses(gameDt);
    this.updateDives(gameDt);
    this.updateHardlight(gameDt);
    this.updatePrimed(gameDt);
    for (let i = this.leaving.length - 1; i >= 0; i--) {
      const fx = this.leaving[i] as EffectView;
      fx.update(gameDt);
      if (fx.done) {
        fx.destroy();
        this.leaving.splice(i, 1);
      }
    }
  }

  /** The raider's duck-and-weave now (A18.17.3): a depth offset (lu) and a crouch (0..1) at game ms `nowMs`. */
  weaveOf(u: SigUnit, tick: number, alpha: number): { dy: number; duck: number } | null {
    const w = this.state.weaves.get(u.id);
    if (!w) return this.tumbleOf(u, tick, alpha);
    const ms = this.tuning.weave.ms;
    const t = (tick - w.tick + alpha) * 50;
    if (t >= ms) {
      this.state.weaves.delete(u.id);
      return null;
    }
    if (t < 0) return null;
    const k = Math.sin((t / ms) * Math.PI);
    // slip to the side away from the shooter's row (in front of it when they share one)
    const past = this.host.unit(w.pastId);
    const away = past && past.y > u.y + 0.5 ? -1 : 1;
    const lu = this.tuning.weave.lu * (this.host.motion().reduce ? 0.5 : 1);
    return { dy: away * lu * k, duck: k };
  }

  /**
   * A trampled troop tumbles aside (Overrun, A18.17.17; view only): it is shoved out of the path in depth, crouches and
   * tilts along the trampler's run, and rights itself, over `drop2.tumbleMs`. Reduce motion: half the slip, no tilt.
   */
  private tumbleOf(u: SigUnit, tick: number, alpha: number): { dy: number; duck: number } | null {
    const tm = this.state.tumbles.get(u.id);
    if (!tm) {
      if (this.tilted.delete(u.id)) u.view.root.rotation = 0;
      return null;
    }
    const d2 = this.tuning.drop2;
    const t = (tick - tm.tick + alpha) * 50;
    if (t >= d2.tumbleMs || t < 0 || u.dying) {
      if (t >= d2.tumbleMs || u.dying) this.state.tumbles.delete(u.id);
      if (this.tilted.delete(u.id)) u.view.root.rotation = 0;
      return null;
    }
    const v = t / d2.tumbleMs;
    // a quick shove out (the first third), then the slower recovery
    const k = v < 0.3 ? Math.sin((v / 0.3) * (Math.PI / 2)) : Math.cos(((v - 0.3) / 0.7) * (Math.PI / 2));
    const by = this.host.unit(tm.by);
    const away = by && by.y > u.y + 0.5 ? -1 : 1;
    const reduce = this.host.motion().reduce;
    if (!reduce) {
      const run = by ? facingOf(by.side) : -facingOf(u.side);
      u.view.root.rotation = (run * d2.tumbleTiltDeg * k * Math.PI) / 180;
      this.tilted.add(u.id);
    }
    return { dy: away * d2.tumbleLu * k * (reduce ? 0.5 : 1), duck: k };
  }

  /** Is this unit charging now (the view leans or swaps its walk)? */
  charging(id: number): boolean {
    return this.state.charging.has(id);
  }

  /**
   * The formations' staging, after the contact staging each frame (A18.17.5, item 45 4.1; view only): linked members in
   * neighbouring depth rows, a testudo group in its two rows with each legionary's role, and the gather of the closed
   * legionaries toward their group's centre (eased in over the lock's `closeMs`, out over the break's `openMs`).
   * `rows` are the staging's target rows (changed in place); a unit in a `duels` pair keeps its row.
   */
  stage(rows: Map<number, number>, duels: readonly { a: number; b: number }[], gameDt: number): void {
    if (this.state.formations.size === 0 && this.gathers.size === 0) {
      this.roles.clear();
      this.shellRows.clear();
      return;
    }
    for (const key of this.shellRows.keys()) if (!this.state.formations.has(key)) this.shellRows.delete(key);
    this.duelIds.clear();
    for (const d of duels) {
      this.duelIds.add(d.a);
      this.duelIds.add(d.b);
    }
    const pinned = (id: number): boolean => this.duelIds.has(id);
    this.roles.clear();
    for (const f of this.state.formations.values()) {
      if (f.kind !== 'testudo') {
        formationRows(rows, f.ids, pinned);
        continue;
      }
      const members = f.ids.map((id) => this.host.unit(id)).filter((u): u is SigUnit => u !== undefined && !u.dying && rows.has(u.id));
      const front = members[0];
      if (!front) continue;
      let groupRow = this.shellRows.get(f.key);
      if (groupRow === undefined) {
        groupRow = rows.get(front.id) ?? 0;
        this.shellRows.set(f.key, groupRow);
      }
      const places = shellLayout(
        members.map((m) => m.id),
        members.map((m) => m.x),
        groupRow,
        facingOf(f.side),
      );
      for (const p of places) {
        if (!pinned(p.id)) rows.set(p.id, p.row);
        this.roles.set(p.id, p.role);
        this.lastRoles.set(p.id, p.role);
        const g = this.gathers.get(p.id);
        if (g) {
          g.lu = p.gather;
          g.row = p.row;
        } else this.gathers.set(p.id, { k: 0, lu: p.gather, row: p.row });
      }
    }
    for (const [id, g] of this.gathers) {
      const u = this.host.unit(id);
      // a falling legionary stays where it fell (its body does not slide back out of the shell)
      if (u?.dying) continue;
      const phase = this.state.testudo.get(id)?.phase;
      const shut = phase === 'closing' || phase === 'closed';
      // a squad opens one by one, and the shell ends with the first (SIM M3 names the last one alone, no formation):
      // a legionary still shut keeps its place in the shell, its row and its role until it opens itself
      const held = shut && !this.roles.has(id) && this.lastRoles.has(id);
      if (held && !pinned(id) && rows.has(id)) rows.set(id, g.row);
      const shell = shut && (this.roles.has(id) || held);
      const t = abilityOf(u?.def, 'testudo');
      g.k = shell ? Math.min(1, g.k + gameDt / Math.max(1, t?.closeMs ?? 400)) : Math.max(0, g.k - gameDt / Math.max(1, t?.openMs ?? 300));
      if ((g.k === 0 && !shell) || !u) this.gathers.delete(id);
    }
  }

  /** The gather of a legionary into its shell this frame (lu, on the drawn x only; 0 for everyone else). */
  gatherOf(id: number): number {
    // drop 3: a diver's drawn shift over its point (no unit is both a legionary and a diver)
    const p = this.pitch.size > 0 ? this.pitch.get(id) : undefined;
    if (p) return p.shift;
    const g = this.gathers.get(id);
    if (!g) return 0;
    return g.lu * g.k * g.k * (3 - 2 * g.k);
  }

  /** A legionary's role in its shell this frame (front, side or roof), or undefined outside a testudo group. */
  roleOf(id: number): ShellRole | undefined {
    return this.roles.get(id);
  }

  destroy(): void {
    this.aimG.destroy();
    this.spotG.destroy();
    for (const fx of this.burns.values()) fx.destroy();
    for (const fx of this.mounds.values()) fx.destroy();
    for (const fx of this.cracks.values()) fx.destroy();
    for (const fx of this.furrows) fx.destroy();
    this.burns.clear();
    this.mounds.clear();
    this.cracks.clear();
    this.furrows.length = 0;
    for (const c of this.charges.values()) c.fx.destroy();
    for (const m of [this.marks, this.walls, this.dead, this.glints]) {
      for (const fx of m.values()) fx.destroy();
      m.clear();
    }
    this.charges.clear();
    for (const d of this.screens.values()) dropScreen(d);
    this.screens.clear();
    for (const fx of this.boots.values()) fx.destroy();
    this.boots.clear();
    this.pitch.clear();
    this.diveBeat.clear();
    this.offShown.clear();
    for (const p of this.pips.values()) p.fx.destroy();
    for (const s of this.shown.values()) {
      s.band.destroy();
      s.glyph.destroy();
    }
    for (const fx of this.leaving) fx.destroy();
    for (const r of this.reticles.values()) r.fx.destroy();
    for (const z of this.zones.values()) z.fx?.destroy();
    this.zones.clear();
    this.reticles.clear();
    this.pips.clear();
    this.wedgeCharges.clear();
    this.shown.clear();
    this.leaving.length = 0;
  }

  // -- the charge trail: re-emitted through the pool while a troop charges, so its dust settles by itself after

  private updateTrails(): void {
    const every = this.tuning.trailEveryMs;
    // Reduce motion draws no trail (the pip and the lean or the charge clip carry the tell): nothing to emit
    const reduce = this.host.motion().reduce;
    for (const [id] of this.state.charging) {
      if (reduce) break;
      const u = this.host.unit(id);
      if (!u || u.dying || !this.host.near(u.drawX)) continue;
      const last = this.trailAt.get(id);
      if (last !== undefined && this.clockMs - last < every) continue;
      this.trailAt.set(id, this.clockMs);
      const size = u.def?.size === 'huge' || u.def?.group === 'legendary' ? 2 : u.def?.group === 'heavy' || u.def?.size === 'large' ? 1 : 0;
      this.host.emitOn('fx.momentum_trail', id, 'feet', { dir: facingOf(u.side), size, durationMs: every + 30 }, 1);
    }
    for (const id of this.trailAt.keys()) if (!this.state.charging.has(id)) this.trailAt.delete(id);
  }

  // -- poses: the Cover stance, the Phalanx's set spears, the charge (or the walk with a lean)

  private updatePoses(gameDt: number): void {
    const t = this.tuning;
    for (const u of this.host.units()) {
      if (u.dying) continue;
      const v = u.view as UnitView & PoseView;
      let stand: string | null = null;
      let move: string | null = null;
      const role: FormationRole | undefined = u.def?.formation;
      // the sim names the members (`formed`): the formation is read for every unit (an index, not a scan)
      const f = this.state.formations.size > 0 ? this.state.formationOf(u.id) : null;
      // drop 3: a hardlight wall the EMP switched off holds nothing up
      if (abilityOf(u.def, 'cover') && !this.state.coverOff.has(u.id)) stand = t.coverPose;
      if (f && role === 'reach' && f.kind === 'phalanx') stand = t.setPose[u.def?.id ?? ''] ?? 'spear_set';
      if (f && (role === 'cover' || role === 'shove') && (f.kind === 'phalanx' || f.kind === 'shieldWall')) stand = t.coverPose;
      // the Firing Line's front member kneels to fire; the Square levels its bayonets (A18.17.5; on in drop 2)
      if (f && f.kind === 'firingLine' && f.ids[0] === u.id) stand = 'kneel_fire';
      if (f && f.kind === 'square') stand = 'square';
      const charging = this.state.charging.has(u.id);
      if (charging) move = 'charge';
      // the Legion's shell (item 45 4.1): each closed legionary holds its role's shield and shuffles under it (one
      // still shut after its shell ended holds the role it had, until it opens)
      const phase = this.state.testudo.get(u.id)?.phase ?? 'open';
      const shellRole = this.roles.get(u.id) ?? (phase === 'closing' || phase === 'closed' ? this.lastRoles.get(u.id) : undefined);
      if (shellRole && (phase === 'closing' || phase === 'closed') && v.hasPose?.(`hold_${shellRole}`) === true) {
        stand = `hold_${shellRole}`;
        move = v.hasPose(`walk_${shellRole}`) ? `walk_${shellRole}` : null;
      }
      // told only on a change (a view never asked keeps playing exactly as before)
      const sent = this.poseSent.get(u.id);
      if (sent ? sent.stand !== stand || sent.move !== move : stand !== null || move !== null) {
        v.setPoses?.({ stand, move });
        this.poseSent.set(u.id, { stand, move });
      }
      this.shellBeat(u, v, shellRole, phase);
      this.shellShudder(u, v, shellRole, phase);
      // the fallback (A18.17.10): the walk with a lean while charging, when the view has no `charge` clip (a pose like
      // the clip it stands in for, so it stays with Reduce motion, where it and the pip carry the tell without the trail)
      const cur = this.lean.get(u.id) ?? 0;
      if (!charging && cur === 0) continue;
      const hasCharge = typeof v.hasPose === 'function' && v.hasPose('charge');
      const want = charging && !hasCharge ? t.chargeLeanDeg : 0;
      if (want === 0 && cur === 0) continue;
      const step = (gameDt / 150) * t.chargeLeanDeg;
      const next = cur < want ? Math.min(want, cur + step) : Math.max(want, cur - step);
      if (next === 0) this.lean.delete(u.id);
      else this.lean.set(u.id, next);
      // a shear about the feet: the body leans into the run while the feet stay planted
      u.view.root.skew.x = next === 0 ? 0 : (-facingOf(u.side) * next * Math.PI) / 180;
    }
    for (const id of this.poseSent.keys()) if (!this.host.unit(id)) this.poseSent.delete(id);
    for (const id of this.lean.keys()) if (!this.host.unit(id)) this.lean.delete(id);
    for (const id of this.shellShown.keys()) if (!this.host.unit(id)) this.shellShown.delete(id);
    for (const id of this.lastRoles.keys()) if (!this.host.unit(id)) this.lastRoles.delete(id);
    for (const id of this.shudderAt.keys()) if (!this.host.unit(id)) this.shudderAt.delete(id);
    this.state.shellGlanced.clear();
  }

  /**
   * A closed legionary's scutum shudders under a glance (`glance_<role>`: the shield alone, knocked back with a small
   * rebound, no body flinch; item 45 4.1), when its view has the clip. Only while closed: the lock's one-shot has played
   * by then, and a closed legionary starts no attack (A18.17.6), so the shudder never cuts a swing. Not with Reduce
   * motion (a shake); one per legionary per `gapMs`.
   */
  private shellShudder(u: SigUnit, v: UnitView & PoseView, role: ShellRole | undefined, phase: TestudoPhase): void {
    const sh = this.tuning.glanceShudder;
    if (!sh.on || !role || phase !== 'closed' || !this.state.shellGlanced.has(u.id) || this.host.motion().reduce) return;
    const last = this.shudderAt.get(u.id);
    if (last !== undefined && this.clockMs - last < sh.gapMs) return;
    const clip = `glance_${role}`;
    if (v.hasPose?.(clip) !== true || !this.host.near(u.drawX)) return;
    this.shudderAt.set(u.id, this.clockMs);
    u.view.play(clip);
  }

  /**
   * A legionary's lock and break (item 45 4.1) as one-shots over its pose on a phase change, when its view has them
   * (`lock_<role>` 0.4 s, `break_<role>` 0.3 s); with Reduce motion the pose's cross-fade alone (no slam, no swing).
   */
  private shellBeat(u: SigUnit, v: UnitView & PoseView, role: ShellRole | undefined, phase: TestudoPhase): void {
    const last = this.shellShown.get(u.id) ?? 'open';
    if (last === phase) return;
    if (phase === 'open') this.shellShown.delete(u.id);
    else this.shellShown.set(u.id, phase);
    // the role it holds, or held until its shell ended a moment ago (the break)
    const r = role ?? this.lastRoles.get(u.id);
    if (phase === 'open') this.lastRoles.delete(u.id);
    if (!r || this.host.motion().reduce) return;
    const opened = phase === 'opening' || (phase === 'open' && (last === 'closed' || last === 'closing'));
    const clip = phase === 'closing' ? `lock_${r}` : opened ? `break_${r}` : null;
    if (clip && v.hasPose?.(clip) === true) u.view.play(clip);
  }

  // -- state pips: aiming, charging, or a raider's glyph on its HP pip (one per unit, A18.17.1)

  private pipKindOf(u: SigUnit): SigStateIcon | null {
    // one state icon per unit, by A18.17.1's priority: burrowed, aiming, charging, burning, raging (then the raid glyph)
    const tn = this.state.tunnels.get(u.id);
    if (tn && tn.phase !== 'up') return 'burrowed';
    if (this.state.aims.has(u.id)) return 'aiming';
    const since = this.state.charging.get(u.id);
    if (since !== undefined) {
      // a troop charging in a Wedge carries no pip of its own: the Wedge's arrowhead says they all charge, and three
      // arrows over two troops read as clutter (real battles, view-1.md task 5). Nothing blinks on the way: the pip
      // waits out the tick in which the sim forms the Wedge, and while the Wedge waits to show; a pip that already
      // shows stays through a Wedge that never shows; a charge the Wedge marked gets no pip after it.
      if (this.inShownWedge(u.id)) {
        this.wedgeCharges.add(u.id);
        return null;
      }
      if (this.wedgeCharges.has(u.id)) return null;
      if (this.pips.get(u.id)?.kind === 'charging') return 'charging';
      if (this.host.tick() - since < CHARGE_PIP_SETTLE_TICKS || this.inFormedWedge(u.id)) return null;
      return 'charging';
    }
    if (this.state.burning.has(u.id)) return 'burning';
    if ((this.state.rampage.get(u.id)?.stacks ?? 0) > 0) return 'raging';
    if (abilityOf(u.def, 'raider')) return 'raid';
    return null;
  }

  /** Is this troop in a Wedge whose band and glyph show now, or linger after it ended? */
  private inShownWedge(id: number): boolean {
    for (const s of this.shown.values()) if (s.kind === 'wedge' && s.ids.includes(id)) return true;
    return false;
  }

  /** Is this troop in a Wedge the sim has formed (shown or still waiting to show)? */
  private inFormedWedge(id: number): boolean {
    for (const f of this.state.formations.values()) if (f.kind === 'wedge' && f.ids.includes(id)) return true;
    return false;
  }

  private updatePips(gameDt: number): void {
    const scale = Math.max(0.0001, this.host.scale());
    const k = this.tuning.iconPx / 17.2 / scale;
    const reduce = this.host.motion().reduce;
    // a charge that ended (or a troop that died) frees its mark
    for (const id of this.wedgeCharges) if (!this.state.charging.has(id)) this.wedgeCharges.delete(id);
    const seen = new Set<number>();
    for (const u of this.host.units()) {
      if (u.dying || u.air) continue;
      const kind = this.pipKindOf(u);
      if (!kind || !this.host.near(u.drawX)) continue;
      seen.add(u.id);
      let p = this.pips.get(u.id);
      const stacks = kind === 'raging' ? (this.state.rampage.get(u.id)?.stacks ?? 0) : 0;
      if (p && (p.kind !== kind || p.leaving || p.stacks !== stacks)) {
        // a new Rampage stack swaps the pip at once (its glyph stays; the new dot pops in)
        this.retire(p.fx, p.kind === kind);
        this.pips.delete(u.id);
        p = undefined;
      }
      if (!p) {
        const o = { kind: STATE_ICON_CODE[kind], side: u.side, dir: facingOf(u.side), ...(stacks > 0 ? { stacks } : {}), ...(reduce ? { reduce: 1 } : {}) };
        const fx = this.host.art.createEffect('fx.state_icon', o);
        this.host.layers.bars.addChild(fx.root);
        fx.playAt({ x: 0, y: 0 }, o);
        p = { fx, kind, leaving: false, stacks };
        this.pips.set(u.id, p);
      }
      // on the left end of the bar (the HP pip), a little below its top; a burrowed tunneler's rides over its mound
      // (the body it would sit on is hidden underground)
      const w = this.host.barWidth(u);
      const under = kind === 'burrowed' && this.underground(u.id);
      if (under) p.fx.root.position.set(u.drawX, u.y - MOUND_TOP_LU - 9 / scale);
      else p.fx.root.position.set(u.drawX - w / 2 - 5 / scale, this.host.barTop(u) + 2.5 / scale);
      p.fx.root.scale.set(k);
      p.fx.root.visible = under || u.view.root.visible;
      p.fx.update(gameDt);
    }
    for (const [id, p] of this.pips) {
      if (seen.has(id)) continue;
      this.pips.delete(id);
      this.retire(p.fx, this.host.unit(id) === undefined);
    }
  }

  // -- formations: one band under the members and one glyph over the front member (A18.17.5)

  private updateFormations(gameDt: number): void {
    const show = this.tuning.formationShow;
    const tick = this.host.tick();
    for (const f of this.state.formations.values()) {
      const members = f.ids.map((id) => this.host.unit(id)).filter((u): u is SigUnit => u !== undefined && !u.dying);
      // a band and glyph still lingering over these troops takes the formation over (no pop out and in)
      let s = this.shown.get(f.key) ?? this.adopt(f);
      // a testudo group shows its shell's glyph and band only while it closes or stands closed (item 45 4.1)
      const shut = f.kind !== 'testudo' || members.some((m) => this.closedShell(m.id));
      if (members.length === 0 || !shut) {
        if (s) {
          this.shown.delete(f.key);
          this.retire(s.band);
          this.retire(s.glyph);
        }
        continue;
      }
      // a new formation shows once it has stood a moment (a testudo group formed long before its shell closes), and
      // only when it is in or near the view
      // (a shell is named only while it closes or stands closed, SIM M3: it shows at its lock, with no delay)
      if (!s && ((f.kind !== 'testudo' && (tick - f.tick) * 50 < show.afterMs) || !members.some((m) => this.host.near(m.drawX)))) continue;
      if (!s) s = this.showFormation(f);
      s.ids = f.ids;
      s.endedAt = null;
      this.placeFormation(s, members, f.kind, gameDt);
    }
    for (const [key, s] of this.shown) {
      if (this.state.formations.has(key)) continue;
      // ended: it lingers a moment over whatever is left of its troops, then exits
      s.endedAt ??= this.clockMs;
      const members = s.ids.map((id) => this.host.unit(id)).filter((u): u is SigUnit => u !== undefined && !u.dying);
      // (a shell's glyph goes with its break: no linger)
      if (s.kind !== 'testudo' && this.clockMs - s.endedAt < show.lingerMs && members.length > 0) {
        this.placeFormation(s, members, s.kind, gameDt);
        continue;
      }
      this.shown.delete(key);
      this.retire(s.band);
      this.retire(s.glyph);
    }
    // one glyph for a line of one kind: a formation with another of its side and kind just ahead of it keeps its band
    // and hides its glyph
    for (const s of this.shown.values()) {
      if (!s.on || s.kind === 'testudo') continue;
      const dir = facingOf(s.side);
      for (const o of this.shown.values()) {
        if (o === s || !o.on || o.side !== s.side || o.kind !== s.kind || (o.front - s.front) * dir <= 0) continue;
        if (o.lo - LINE_GAP_LU > s.hi || s.lo - LINE_GAP_LU > o.hi) continue;
        s.glyph.root.visible = false;
        break;
      }
    }
  }

  /** A lingering band and glyph of the same side and kind over any of these troops, moved to this formation's key. */
  private adopt(f: SigFormation): Shown | undefined {
    for (const [key, s] of this.shown) {
      if (s.endedAt === null || s.side !== f.side || s.kind !== f.kind || !s.ids.some((id) => f.ids.includes(id))) continue;
      this.shown.delete(key);
      this.shown.set(f.key, s);
      return s;
    }
    return undefined;
  }

  private showFormation(f: SigFormation): Shown {
    const reduce = this.host.motion().reduce;
    const o = { side: f.side, kind: FORMATION_GLYPH_CODE[f.kind], dir: facingOf(f.side), ...(reduce ? { reduce: 1 } : {}) };
    const band = this.host.art.createEffect('fx.formation_band', o);
    const glyph = this.host.art.createEffect('fx.formation_glyph', o);
    this.host.layers.ground.addChildAt(band.root, 0);
    this.host.layers.bars.addChild(glyph.root);
    band.playAt({ x: 0, y: 0 }, o);
    glyph.playAt({ x: 0, y: 0 }, o);
    const s: Shown = { band, glyph, leaving: false, side: f.side, kind: f.kind, ids: f.ids, endedAt: null, lo: 0, hi: 0, front: 0, on: false };
    this.shown.set(f.key, s);
    return s;
  }

  /** One band under the members and one glyph over the front member (a shell's over its middle), at a constant size. */
  private placeFormation(s: Shown, members: readonly SigUnit[], kind: FormationKind, gameDt: number): void {
    const scale = Math.max(0.0001, this.host.scale());
    let lo = Infinity;
    let hi = -Infinity;
    let ySum = 0;
    for (const m of members) {
      lo = Math.min(lo, m.drawX - m.sizeLu * 0.6);
      hi = Math.max(hi, m.drawX + m.sizeLu * 0.6);
      ySum += m.y;
    }
    const mid = (lo + hi) / 2;
    const on = this.host.near(mid);
    s.band.root.visible = on;
    s.glyph.root.visible = on;
    s.on = on;
    s.lo = lo;
    s.hi = hi;
    s.front = (members[0] as SigUnit).drawX;
    if (!on) return;
    // the band lies on the ground under the members' rows (its sprite is 100 lu long)
    s.band.root.position.set(mid, ySum / members.length + 1.5);
    s.band.root.scale.set(Math.max(0.5, (hi - lo) / 100), 1);
    s.band.update(gameDt);
    const front = members[0] as SigUnit;
    s.glyph.root.position.set(kind === 'testudo' ? mid : front.drawX, this.host.barTop(front) - GLYPH_LIFT_PX / scale);
    s.glyph.root.scale.set(this.tuning.glyphPx / 17.2 / scale);
    s.glyph.update(gameDt);
  }

  private closedShell(id: number): boolean {
    const p = this.state.testudo.get(id)?.phase;
    return p === 'closing' || p === 'closed';
  }

  /** Plays an effect's exit (`out: 1`) and lets it finish; `now` drops it at once (its unit is gone). */
  private retire(fx: EffectView, now = false): void {
    if (now) {
      fx.destroy();
      return;
    }
    const at = { x: fx.root.x, y: fx.root.y };
    const sx = fx.root.scale.x;
    const sy = fx.root.scale.y;
    fx.playAt(at, { out: 1 });
    fx.root.scale.set(sx, sy);
    this.leaving.push(fx);
  }

  // -- F1 (review 9, item 1): the Cover zone on the ground behind a shield, while a friendly shooter stands in it

  /**
   * A lone Cover troop covers `behindLu` (60) behind its centre, a Shield Wall `wallLu` (100) behind each member
   * (A18.17.3-5): while a friendly ground shooter (a first attack reaching the ranks' line, 100 lu) stands with its
   * centre in that reach, a faint team-coloured zone lies on the ground from the shield back over it, so "my archers
   * behind the wall take less" can be seen. One zone per covering front (a wall's frontmost member, else the troop),
   * kept by that troop's id, so a lone shield's zone grows into its wall's. It shows once the shooter has stood in it
   * `ZONE_AFTER_MS`, lingers `ZONE_LINGER_MS` after (a shooter stepping in and out does not blink it), and only near
   * the view. A sprite on the ground: the same in Lite and with Reduce motion (which keeps only its fade).
   */
  private updateCoverZones(gameDt: number): void {
    const fronts = new Map<number, { front: SigUnit; side: Side; lo: number; hi: number; reach: number }>();
    const inWall = new Set<number>();
    // the Shield Walls the overlay shows (or keeps a moment after they end): one zone from the front member back
    for (const s of this.shown.values()) {
      if (s.kind !== 'shieldWall') continue;
      const members = s.ids.map((id) => this.host.unit(id)).filter((u): u is SigUnit => u !== undefined && !u.dying && !u.air);
      if (members.length === 0) continue;
      const dir = facingOf(s.side);
      let front = members[0] as SigUnit;
      let back = front;
      for (const m of members) {
        inWall.add(m.id);
        if ((m.x - front.x) * dir > 0) front = m;
        if ((m.x - back.x) * dir < 0) back = m;
      }
      fronts.set(front.id, { front, side: s.side, lo: back.x * dir - this.state.wallLu, hi: front.x * dir, reach: this.state.wallLu });
    }
    const shooters: SigUnit[] = [];
    for (const u of this.host.units()) {
      if (u.dying || u.air) continue;
      if ((u.def?.attacks[0]?.range ?? 0) >= RANKS_LINE_LU) shooters.push(u);
      const cover = abilityOf(u.def, 'cover');
      if (!cover || inWall.has(u.id) || this.state.coverOff.has(u.id)) continue;
      const dir = facingOf(u.side);
      fronts.set(u.id, { front: u, side: u.side, lo: u.x * dir - cover.behindLu, hi: u.x * dir, reach: cover.behindLu });
    }
    const now = this.clockMs;
    for (const [id, f] of fronts) {
      const dir = facingOf(f.side);
      const covered = shooters.some((u) => u.side === f.side && u.id !== f.front.id && u.x * dir <= f.hi && u.x * dir >= f.lo);
      const z = this.zones.get(id);
      if (!covered) continue;
      if (z) z.seen = now;
      else this.zones.set(id, { fx: null, since: now, seen: now, length: f.reach });
    }
    for (const [id, z] of this.zones) {
      const f = fronts.get(id);
      if (!f || now - z.seen > ZONE_LINGER_MS) {
        this.zones.delete(id);
        if (z.fx) this.retire(z.fx, this.host.unit(id) === undefined);
        continue;
      }
      if (!z.fx && (now - z.since < ZONE_AFTER_MS || !this.host.near(f.front.drawX))) continue;
      const dir = facingOf(f.side);
      // the covered span: from the front shield back over its reach (a wall's: from its front member to its rear one's)
      const span = f.hi - f.lo;
      if (!z.fx) {
        const reduce = this.host.motion().reduce;
        const fx = this.host.art.createEffect('fx.cover_zone', { side: f.side, ...(reduce ? { reduce: 1 } : {}) });
        this.host.layers.ground.addChild(fx.root);
        fx.playAt({ x: 0, y: 0 }, { side: f.side, ...(reduce ? { reduce: 1 } : {}) });
        z.fx = fx;
        z.length = span;
      }
      // the zone's length eases to the span (a lone shield's 60 lu growing into its wall's 100), over about 200 ms
      z.length += (span - z.length) * Math.min(1, gameDt / 70);
      // the part runs from x 0 (the shield) back to x -100; on the shield's row
      z.fx.root.position.set(f.front.drawX, f.front.y + 1);
      z.fx.root.scale.set((dir * z.length) / 100, 1);
      z.fx.root.visible = this.host.near(f.front.drawX);
      z.fx.update(gameDt);
    }
  }

  // -- the reticle of an aimed shot: it closes on the target over the wind-up and locks as the shot leaves; a stun or
  //    a knockback that spoils the aim breaks it at once (A18.17.3)

  private updateReticles(gameDt: number): void {
    const tick = this.host.tick();
    const alpha = this.host.alpha();
    const reduce = this.host.motion().reduce;
    for (const [id, a] of this.state.aims) {
      // one reticle per aim (it stays, locked or not, until its aim ends; the next aim gets a new one)
      const had = this.reticles.get(id);
      if (had && had.aimTick === a.tick) continue;
      if (had) {
        if (!had.gone) had.fx.destroy();
        this.reticles.delete(id);
      }
      const u = this.host.unit(id);
      const at = u && !u.dying ? this.aimPoint(a.targetId, u.side) : null;
      if (!u || !at) continue;
      // the whole wind-up from its start (a reticle made a frame late closes in what is left of it)
      const ms = Math.max(200, (a.impactTick - tick - alpha) * 50);
      const o = { side: u.side, durationMs: ms, ...(reduce ? { reduce: 1 } : {}) };
      const fx = this.host.art.createEffect('fx.aim_line', o);
      this.host.layers.vfx.addChild(fx.root);
      fx.playAt(at, o);
      this.reticles.set(id, { fx, aimTick: a.tick, targetId: a.targetId, side: u.side, ended: false, gone: false });
    }
    for (const [id, r] of this.reticles) {
      if (r.gone) {
        if (r.ended || this.state.aims.get(id)?.tick !== r.aimTick) this.reticles.delete(id);
        continue;
      }
      if (!r.ended && this.state.aims.get(id)?.tick !== r.aimTick) {
        r.ended = true;
        if (this.state.spoiled.has(id)) {
          // spoiled: the brackets spring apart and fade (`out: 1`)
          const at = { x: r.fx.root.x, y: r.fx.root.y };
          r.fx.playAt(at, { side: r.side, out: 1, ...(reduce ? { reduce: 1 } : {}) });
          r.fx.root.position.set(at.x, at.y);
        }
      }
      const at = this.aimPoint(r.targetId, r.side);
      r.fx.root.scale.set(RETICLE_PX / 7 / Math.max(0.0001, this.host.scale()));
      if (at) r.fx.root.position.set(at.x, at.y);
      else if (!r.ended) {
        // the target is gone: the reticle goes with it (and is not made again for this aim)
        r.fx.destroy();
        r.gone = true;
        continue;
      }
      r.fx.root.visible = this.host.near(r.fx.root.x);
      r.fx.update(gameDt);
      if (r.fx.done) {
        r.fx.destroy();
        r.gone = true;
        if (r.ended) this.reticles.delete(id);
      }
    }
    this.state.spoiled.clear();
  }

  // -- the sight line of an aimed shot, from the weapon to the target, for the whole wind-up (A18.17.3)

  private drawAims(): void {
    const g = this.aimG;
    g.clear();
    if (this.state.aims.size === 0) return;
    const scale = Math.max(0.0001, this.host.scale());
    const px = 1 / scale;
    const tick = this.host.tick();
    const alpha = this.host.alpha();
    for (const [id, a] of this.state.aims) {
      const u = this.host.unit(id);
      if (!u || u.dying) {
        this.state.endAim(id);
        continue;
      }
      const span = Math.max(1, a.impactTick - a.tick);
      const prog = Math.min(1, Math.max(0, (tick - a.tick + alpha) / span));
      if (tick + alpha >= a.impactTick + 1) {
        this.state.endAim(id);
        continue;
      }
      const from = this.muzzle(u);
      const to = this.aimPoint(a.targetId, u.side);
      if (!to || (!this.host.near(from.x) && !this.host.near(to.x))) continue;
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const len = Math.hypot(dx, dy);
      if (len < 4) continue;
      const ux = dx / len;
      const uy = dy / len;
      // the line firms up over the aim: faint at the start, full just before the shot
      const k = 0.45 + 0.55 * prog;
      const team = this.host.teamColor(u.side);
      g.moveTo(from.x, from.y).lineTo(to.x, to.y).stroke({ width: AIM_SHADOW_PX * px, color: 0x14101c, alpha: 0.32 * k, cap: 'round' });
      g.moveTo(from.x, from.y).lineTo(to.x, to.y).stroke({ width: AIM_TEAM_PX * px, color: team, alpha: 0.8 * k, cap: 'round' });
      // the white core in dashes marching toward the target
      const dash = AIM_DASH_PX * px;
      const gap = AIM_GAP_PX * px;
      let d = (this.marchPx * px) % (dash + gap) - gap;
      while (d < len) {
        const a0 = Math.max(0, d);
        const a1 = Math.min(len, d + dash);
        if (a1 > a0) g.moveTo(from.x + ux * a0, from.y + uy * a0).lineTo(from.x + ux * a1, from.y + uy * a1);
        d += dash + gap;
      }
      g.stroke({ width: AIM_CORE_PX * px, color: 0xffffff, alpha: 0.9 * k, cap: 'round' });
    }
  }

  private muzzle(u: SigUnit): { x: number; y: number } {
    const v = u.view as UnitView & PoseView;
    const now = v.aimNow?.(0);
    if (now) return { x: u.view.root.x + now.x, y: u.view.root.y + now.y };
    const m = u.view.anchors.muzzle;
    return { x: u.drawX + m.x * facingOf(u.side), y: u.y + m.y };
  }

  private aimPoint(targetId: number, side: Side): { x: number; y: number } | null {
    if (targetId > 0) {
      const t = this.host.unit(targetId);
      if (!t || t.dying) return null;
      const c = t.view.anchors.hitCenter;
      return { x: t.drawX + c.x * facingOf(t.side), y: t.y + c.y };
    }
    return targetId === -1 ? { x: gateX(side === 0 ? 1 : 0), y: BASE_AIM_Y } : null;
  }

  // -- drop 2 (A18.17.17): Burn's flames, the tunneler's mound, trail and cracks, the Rampage's growth, the backstep's
  //    clip and the spotted shot's dotted arc. Only drop-2 events fill the state they read.

  /** The motion flags as effect options. */
  private motionOpts(): Record<string, number> {
    const { lite, reduce } = this.host.motion();
    return { ...(lite ? { lite: 1 } : {}), ...(reduce ? { reduce: 1 } : {}) };
  }

  /** Makes an overlay effect on a layer and plays it at the origin (the overlay places its root every frame). */
  /** An effect played at `at` from its start (a player's world motes measure the root's moves from there). */
  private make(effectId: string, layer: Container, o: Record<string, number>, at: { x: number; y: number }): EffectView {
    const opts = { ...o, ...this.motionOpts() };
    const fx = this.host.art.createEffect(effectId, opts);
    layer.addChild(fx.root);
    fx.playAt(at, opts);
    return fx;
  }

  /** Burn: flames lick over each burning troop for as long as it burns (renewals extend it), then die down. */
  private updateBurns(gameDt: number): void {
    const tick = this.host.tick();
    for (const [id, until] of this.state.burning) {
      const u = this.host.unit(id);
      if (!u || u.dying || tick >= until) {
        this.state.burning.delete(id);
        continue;
      }
      let fx = this.burns.get(id);
      if (!fx) {
        fx = this.make('fx.burn', this.host.layers.vfx, { size: sizeCodeOf(u.def), heightLu: bodyHeightLu(u), durationMs: 600_000 }, { x: u.drawX, y: u.y });
        this.burns.set(id, fx);
      }
      fx.root.position.set(u.drawX, u.y);
      fx.root.visible = u.view.root.visible && !this.underground(id);
      fx.update(gameDt);
    }
    for (const [id, fx] of this.burns) {
      if (this.state.burning.has(id)) continue;
      this.burns.delete(id);
      const u = this.host.unit(id);
      // a burn that ran out dies down; a troop that fell takes its flames with it
      this.retire(fx, !u || u.dying);
    }
  }

  private underground(id: number): boolean {
    return this.state.tunnels.get(id)?.phase === 'under';
  }

  /**
   * Tunnel (A18.17.17): digging, the `burrow` clip (or a sink into the ground); under, the body hides and its mound
   * rolls along the lane leaving a furrow; surfacing, the `surface` clip (or a rise out of the ground) over the cracks
   * at the gate for the whole telegraph; up, the breakout (the mapper's burst). Each tunneler's pip says burrowed.
   */
  private updateTunnels(gameDt: number): void {
    const tick = this.host.tick();
    const alpha = this.host.alpha();
    const reduce = this.host.motion().reduce;
    const d2 = this.tuning.drop2;
    for (const [id, tn] of this.state.tunnels) {
      const u = this.host.unit(id);
      if (!u || u.dying || (tn.phase === 'up' && tick - tn.tick > 6)) {
        this.state.tunnels.delete(id);
        continue;
      }
      const v = u.view as UnitView & PoseView;
      const beat = `${tn.phase}@${tn.tick}`;
      const fresh = this.tunnelBeat.get(id) !== beat;
      if (fresh) this.tunnelBeat.set(id, beat);
      const ms = Math.max(0, (tick - tn.tick + alpha) * 50);
      const ab = abilityOf(u.def, 'tunnel');
      const root = u.view.root;
      if (tn.phase === 'digging') {
        if (v.hasPose?.('burrow') === true) {
          if (fresh) u.view.play('burrow');
        } else {
          // the fallback: it crouches and sinks into its dirt (squashed down, fading at the end)
          const k = Math.min(1, ms / Math.max(1, ab?.digMs ?? 1000));
          root.scale.set(1 + 0.12 * k, 1 - 0.7 * k * k);
          root.alpha = k < 0.7 ? 1 : Math.max(0, 1 - (k - 0.7) / 0.3);
          this.posed.add(id);
        }
      } else if (tn.phase === 'under') {
        root.visible = false;
        let m = this.mounds.get(id);
        if (!m) {
          m = this.make('fx.tunnel_mound', this.host.layers.ground, { dir: facingOf(u.side) }, { x: u.drawX, y: u.y });
          this.mounds.set(id, m);
        }
        m.root.position.set(u.drawX, u.y);
        m.root.visible = this.host.near(u.drawX);
        m.update(gameDt);
        const last = this.furrowAt.get(id);
        if (!reduce && (last === undefined || this.clockMs - last >= d2.tunnelTrailEveryMs) && this.host.near(u.drawX)) {
          this.furrowAt.set(id, this.clockMs);
          const f = this.make('fx.tunnel_trail', this.host.layers.ground, { dir: facingOf(u.side), durationMs: 1800 }, { x: u.drawX, y: u.y });
          this.furrows.push(f);
        }
      } else if (tn.phase === 'surfacing') {
        if (fresh) {
          if (v.hasPose?.('surface') === true) u.view.play('surface');
          const tele = Math.max(200, (ab?.telegraphMs ?? 1500) - ms);
          const c = this.make('fx.surface_crack', this.host.layers.ground, { durationMs: tele, side: u.side }, { x: u.drawX, y: u.y });
          this.cracks.get(id)?.destroy();
          this.cracks.set(id, c);
        }
        if (v.hasPose?.('surface') !== true) {
          // the fallback: it pushes up out of the ground, a stretch and a settle (Reduce motion: no overshoot)
          const k = Math.min(1, ms / 420);
          const rise = reduce ? k : easeOutBackR(k);
          root.scale.set(1 - 0.1 * (1 - k), 0.25 + 0.75 * rise);
          root.alpha = Math.min(1, 0.2 + k * 1.6);
          this.posed.add(id);
        }
      }
      // the mound goes with the tunneler's going up (a stun or death above ground keeps none)
      if (tn.phase !== 'under') {
        const m = this.mounds.get(id);
        if (m) {
          this.mounds.delete(id);
          this.retire(m);
        }
        if (tn.phase !== 'digging' && tn.phase !== 'surfacing' && this.posed.delete(id)) {
          root.scale.set(1, 1);
          root.alpha = 1;
        }
      }
    }
    // a tunneler that left the state: its mound and posing go; cracks and furrows play out by themselves
    for (const [id, m] of this.mounds) {
      if (this.state.tunnels.get(id)?.phase === 'under') continue;
      this.mounds.delete(id);
      this.retire(m, this.host.unit(id) === undefined);
    }
    for (const id of this.posed) {
      if (this.state.tunnels.has(id)) continue;
      this.posed.delete(id);
      const u = this.host.unit(id);
      if (u && !this.state.rampage.has(id)) {
        u.view.root.scale.set(1, 1);
        u.view.root.alpha = 1;
      }
    }
    for (const [id, c] of this.cracks) {
      const u = this.host.unit(id);
      if (!u || u.dying) {
        // the tunneler fell during the telegraph: its cracks close at once
        c.destroy();
        this.cracks.delete(id);
        continue;
      }
      c.root.position.set(u.drawX, u.y);
      c.root.visible = this.host.near(u.drawX);
      c.update(gameDt);
      if (c.done) {
        c.destroy();
        this.cracks.delete(id);
      }
    }
    for (let i = this.furrows.length - 1; i >= 0; i--) {
      const f = this.furrows[i] as EffectView;
      f.update(gameDt);
      if (f.done) {
        f.destroy();
        this.furrows.splice(i, 1);
      }
    }
    for (const id of this.furrowAt.keys()) if (!this.state.tunnels.has(id)) this.furrowAt.delete(id);
    for (const id of this.tunnelBeat.keys()) if (!this.state.tunnels.has(id)) this.tunnelBeat.delete(id);
  }

  /** Rampage: a raging troop grows a little per stack, and pops on a new one (the pip shows the stacks, the mapper roars). */
  private updateRampage(): void {
    if (this.state.rampage.size === 0) return;
    const d2 = this.tuning.drop2;
    const tick = this.host.tick();
    const alpha = this.host.alpha();
    const reduce = this.host.motion().reduce;
    for (const [id, r] of this.state.rampage) {
      const u = this.host.unit(id);
      if (!u || u.dying) continue;
      const t = (tick - r.tick + alpha) * 50;
      const pop = !reduce && t >= 0 && t < d2.rampagePopMs ? Math.sin((t / d2.rampagePopMs) * Math.PI) * (1 - t / d2.rampagePopMs) : 0;
      const k = 1 + (d2.rampageGrowBp * r.stacks + d2.rampagePopBp * pop) / 10000;
      u.view.root.scale.set(k, k);
      this.posed.add(id);
    }
  }

  /**
   * Overrun: a view with a `board_hop` clip (the Board Bandit's hop and kick, ART-3) plays it on the trampler, once per
   * pass: a pass over a packed group tramples several troops within a few ticks, and a restart on each would stutter
   * the board, so a kick within `KICK_GAP_MS` of the last one is skipped.
   */
  private updateKicks(): void {
    if (this.state.kicks.size === 0) return;
    for (const [id, at] of this.kickedAt) if (this.clockMs - at >= KICK_GAP_MS) this.kickedAt.delete(id);
    for (const id of this.state.kicks) {
      const u = this.host.unit(id);
      const v = u?.view as (UnitView & PoseView) | undefined;
      const last = this.kickedAt.get(id);
      if (!u || u.dying || v?.hasPose?.('board_hop') !== true || (last !== undefined && this.clockMs - last < KICK_GAP_MS)) continue;
      u.view.play('board_hop');
      this.kickedAt.set(id, this.clockMs);
    }
    this.state.kicks.clear();
  }

  /** Backstep: a view with a `hop_back` clip plays it over the hop (the hop itself is the mapper's `unitLeap`). */
  private updateHops(): void {
    if (this.state.hops.size === 0) return;
    for (const id of this.state.hops) {
      const u = this.host.unit(id);
      const v = u?.view as (UnitView & PoseView) | undefined;
      if (u && !u.dying && v?.hasPose?.('hop_back') === true) u.view.play('hop_back');
    }
    this.state.hops.clear();
  }

  /**
   * Spotting: a spotted shot (fired past the gun's own range at a marked enemy) draws a dotted arc from the gun to its
   * target while it flies, fading as it lands: the flare's light showed the gun where to aim.
   */
  private drawSpots(): void {
    const g = this.spotG;
    g.clear();
    const spots = this.state.spots;
    if (spots.length === 0) return;
    const d2 = this.tuning.drop2;
    const scale = Math.max(0.0001, this.host.scale());
    const px = 1 / scale;
    const tick = this.host.tick();
    const alpha = this.host.alpha();
    const { lite, reduce } = this.host.motion();
    for (let i = spots.length - 1; i >= 0; i--) {
      const s = spots[i] as SigSpot;
      const t = (tick - s.tick + alpha) * 50;
      const travel = Math.max(1, s.travelTicks) * 50;
      if (t > travel + d2.spotFadeMs) {
        spots.splice(i, 1);
        continue;
      }
      const u = this.host.unit(s.from);
      const from = u && !u.dying ? this.muzzle(u) : null;
      const to = this.aimPoint(s.targetId, s.side) ?? { x: s.toX, y: -30 };
      if (!from || (!this.host.near(from.x) && !this.host.near(to.x))) continue;
      const dist = Math.abs(to.x - from.x);
      const lift = Math.max(30, Math.min(150, dist * 0.32));
      const cx = (from.x + to.x) / 2;
      const cy = Math.min(from.y, to.y) - lift;
      const fade = t <= travel ? Math.min(1, t / 80) : Math.max(0, 1 - (t - travel) / d2.spotFadeMs);
      // dots every 9 CSS px along the arc (Lite: every 14), marching toward the target (not with Reduce motion)
      const gapPx = (lite ? 14 : 9) * px;
      const len = dist + lift * 1.2;
      const n = Math.max(4, Math.floor(len / gapPx));
      const march = reduce ? 0 : ((this.clockMs / 1000) * 3) % 1;
      const team = this.host.teamColor(s.side);
      const head = Math.min(1, t / travel);
      for (let j = 0; j < n; j++) {
        const q = (j + march) / n;
        if (q > 1) continue;
        const x = (1 - q) * (1 - q) * from.x + 2 * (1 - q) * q * cx + q * q * to.x;
        const y = (1 - q) * (1 - q) * from.y + 2 * (1 - q) * q * cy + q * q * to.y;
        // the dots the shot has passed burn brighter
        const a = (q <= head ? 0.9 : 0.5) * fade;
        g.circle(x, y, 1.9 * px).fill({ color: team, alpha: a });
        g.circle(x, y, 0.9 * px).fill({ color: 0xffffff, alpha: a });
      }
    }
  }

  // -- drop 3 (A18.17.18): the charges on the hulls, the dives' marks and the plane wheeling down, the hardlight walls,
  //    the primed glints. Only drop-3 events fill the state they read; a hardlight wall needs drop-3 content.

  /** Fuse: each charge sits on its carrier's hull, its cord burning down to the sim's blast tick. */
  private updateFuses(gameDt: number): void {
    if (this.state.hands.size > 0) {
      for (const id of this.state.hands) {
        const u = this.host.unit(id);
        if (!u || u.dying) continue;
        const v = u.view as UnitView & PoseView;
        if (v.hasPose?.('detonate') === true) u.view.play('detonate');
        else if (this.host.near(u.drawX)) this.leaving.push(this.make('fx.fuse_hand', this.host.layers.vfx, { dir: facingOf(u.side) }, this.muzzle(u)));
      }
      this.state.hands.clear();
    }
    if (this.state.fuses.size === 0 && this.charges.size === 0) return;
    const tick = this.host.tick();
    const alpha = this.host.alpha();
    const seen = new Set<string>();
    for (const [carrier, list] of this.state.fuses) {
      const u = this.host.unit(carrier);
      if (!u || u.dying) continue;
      // on the hull as drawn (a carrier that falls back for long turns for home, and its charges with it)
      const dir = drawnFacingOf(u);
      const hc = u.view.anchors.hitCenter;
      // up to three charges show on one hull (a fourth waits for one of them to go)
      for (let i = 0; i < Math.min(3, list.length); i++) {
        const f = list[i] as SigFuse;
        const key = `${carrier}:${f.by}:${f.blastTick}`;
        seen.add(key);
        let c = this.charges.get(key);
        const [ox, oy] = CHARGE_SLOTS[i] ?? [0, 0];
        const at = { x: u.drawX + (hc.x + ox) * dir, y: u.y + hc.y + oy };
        if (!c) {
          const left = Math.max(50, (f.blastTick - tick - alpha) * 50);
          const fuse = this.fuseOf(f.by);
          const total = Math.max(left, fuse?.delayMs ?? left);
          c = { fx: this.make('fx.fuse_charge', this.host.layers.vfx, { durationMs: left, totalMs: total, dir, size: sizeCodeOf(u.def) }, at), carrier, dir };
          this.charges.set(key, c);
        }
        c.fx.root.position.set(at.x, at.y);
        // made facing one way: mirrored while its hull faces the other
        c.fx.root.scale.x = dir === c.dir ? 1 : -1;
        c.fx.root.visible = u.view.root.visible && this.host.near(u.drawX);
        c.fx.update(gameDt);
      }
    }
    // a charge that blew or fizzled goes at once (the mapper's blast or dud plays in its place)
    for (const [key, c] of this.charges) {
      if (seen.has(key)) continue;
      c.fx.destroy();
      this.charges.delete(key);
    }
  }

  /** The planter's fuse (its attack with `fuse`), for the cord's full length. */
  private fuseOf(by: number): { delayMs: number } | undefined {
    const p = this.host.unit(by)?.def;
    for (const a of p?.attacks ?? []) if (a.fuse) return a.fuse;
    return undefined;
  }

  /**
   * Dive: the shadow (bomb) or the dotted strip (strafe) on the ground at the locked point for the telegraph, and the
   * plane wheeling down to it: its `dive` clip, or (the fallback) its drawn x easing over the point while it pitches
   * nose down, so plane, shadow and bomb meet at one point. It levels out and slides back after.
   */
  private updateDives(gameDt: number): void {
    if (this.state.dives.size === 0 && this.marks.size === 0 && this.pitch.size === 0) return;
    const tick = this.host.tick();
    const alpha = this.host.alpha();
    const d3 = this.tuning.drop3;
    const reduce = this.host.motion().reduce;
    for (const [id, d] of this.state.dives) {
      const u = this.host.unit(id);
      const left = Math.max(0, (d.impactTick - tick - alpha) * 50);
      let m = this.marks.get(id);
      if (!m) {
        const ab = abilityOf(u?.def, 'dive');
        const total = Math.max(left, ab?.telegraphMs ?? (d.impactTick - d.tick) * 50);
        m = this.make(d.shape === 'strafe' ? 'fx.strafe_line' : 'fx.dive_shadow', this.host.layers.ground, { durationMs: Math.max(50, left), totalMs: total, halfLu: d.halfLu, dir: facingOf(d.side) }, { x: d.x, y: 0 });
        this.marks.set(id, m);
      }
      m.root.visible = this.host.near(d.x);
      m.update(gameDt);
      if (!u || u.dying) continue;
      const v = u.view as UnitView & PoseView;
      if (this.diveBeat.get(id) !== d.tick) {
        this.diveBeat.set(id, d.tick);
        // the clip's drop (its impact step) lands on the sim's strike tick: the telegraph is the sim's, never the clip's
        if (v.hasPose?.('dive') === true && !reduce) u.view.play('dive', { impactAtMs: Math.max(50, left) });
      }
      const span = Math.max(1, (d.impactTick - d.tick) * 50);
      // 0 until the last `diveDrawShare` of the telegraph, then eases to 1 at the drop
      const q = Math.max(0, Math.min(1, 1 - left / (span * d3.diveDrawShare)));
      const k = q * q * (3 - 2 * q);
      const p = this.pitch.get(id) ?? { deg: 0, shift: 0, toward: 0 };
      // the shift is measured from where the sim has the plane now (it keeps flying its own path)
      p.toward = d.x - u.x;
      p.shift = p.toward * k;
      p.deg = v.hasPose?.('dive') === true ? 0 : d3.diveTiltDeg * (reduce ? 0.45 : 1) * k;
      this.pitch.set(id, p);
      u.view.root.rotation = (facingOf(u.side) * p.deg * Math.PI) / 180;
    }
    for (const [id, m] of this.marks) {
      if (this.state.dives.has(id)) continue;
      // the strike or the spoil plays from the mapper in its place
      m.destroy();
      this.marks.delete(id);
    }
    // a diver out of its dive levels out and slides back to where the sim has it
    for (const [id, p] of this.pitch) {
      if (this.state.dives.has(id)) continue;
      const u = this.host.unit(id);
      const step = gameDt / Math.max(1, d3.diveReturnMs);
      p.deg = Math.max(0, p.deg - d3.diveTiltDeg * step);
      p.shift = Math.abs(p.shift) <= Math.abs(p.toward) * step + 0.01 ? 0 : p.shift - Math.sign(p.shift) * Math.abs(p.toward) * step;
      if (u) u.view.root.rotation = (facingOf(u.side) * p.deg * Math.PI) / 180;
      if (!u || (p.deg === 0 && p.shift === 0)) {
        this.pitch.delete(id);
        this.diveBeat.delete(id);
      }
    }
  }

  /**
   * The hardlight Cover (A18.17.18): its wall stands in front of it while it is up (drawn by the view: the art has only
   * the emitter). The EMP's switch: a violet arc from the Saboteur strikes it, the wall flickers out, and while it is
   * off its dead emitter sputters; when it comes back on it boots up and builds again. The view places these (it
   * knows where the wall stands); the mapper plays their sounds.
   *
   * Where the art holds the wall as a screen (`HARDLIGHT_SCREEN_FRAMES`), the off look sits on the screen as drawn on
   * every frame from the switch-off to the boot-up, whatever the troop does (REVIEW-D3V 4): the atlas view's frame on
   * screen (its `extentLu`) picks the measured frame, the dead glass is drawn as that frame's face (a blade or an arm
   * in front stays in front) and rides the body through its frame lock, lunge, lean, squash and pop, and the facing it
   * is drawn with: a trooper that falls back for longer than 0.7 s turns for home, and its face with it (narrowing
   * through the turn, REVIEW-D3V round 4). The emitter's sparks spit from the screen's foot. It is drawn just above the
   * troop in its depth row, so a troop in front covers it.
   */
  private updateHardlight(gameDt: number): void {
    const on = this.tuning.drop3.hardlightPanel;
    const seen = new Set<number>();
    for (const u of this.host.units()) {
      if (u.dying || abilityOf(u.def, 'cover')?.hardlight !== true) continue;
      seen.add(u.id);
      const offAt = this.state.coverOff.get(u.id);
      const off = offAt !== undefined;
      const dir = facingOf(u.side);
      const visible = u.view.root.visible && this.host.near(u.drawX);
      const h = bodyHeightLu(u);
      // where the troop holds its wall in the art (a screen), its switch-off and dead glass sit on the screen as drawn;
      // where the view draws the wall (or the card has no measured screen), on the wall's foot in front of it
      const held = on ? undefined : heldScreen(u, this.screens.get(u.id)?.frame);
      const at = held ? { x: held.x, y: held.y } : { x: u.drawX + dir * (u.sizeLu * 0.5 + 3), y: u.y };
      const shape: Record<string, number> = held ? { screenW: Math.round(held.w), screenH: Math.round(held.h), dir: held.dir } : { heightLu: h, dir };
      const shown = this.offShown.get(u.id);
      if (offAt && shown !== offAt.tick) {
        this.offShown.set(u.id, offAt.tick);
        if (visible) {
          const flick = this.make('fx.hardlight_off', this.host.layers.vfx, shape, at);
          if (held) {
            // on a held screen the flicker-out rides the screen, like the dead glass after it
            const d = this.screenOf(u, held);
            d.flick?.destroy();
            (u.view.root.parent ?? this.host.layers.vfx).addChild(flick.root);
            placeOnFace(flick, held);
            d.flick = flick;
          } else this.leaving.push(flick);
          const emp = this.host.unit(offAt.by);
          if (emp && !emp.dying) {
            const from = { x: emp.drawX + emp.view.anchors.hitCenter.x * facingOf(emp.side), y: emp.y + emp.view.anchors.hitCenter.y };
            const to = held ? at : { x: at.x, y: at.y - h * 0.45 };
            this.leaving.push(this.make('fx.emp_switch', this.host.layers.vfx, { dx: to.x - from.x, dy: to.y - from.y }, from));
          }
        }
      } else if (!off && shown !== undefined) {
        this.offShown.delete(u.id);
        if (visible) {
          const boot = this.make('fx.hardlight_on', this.host.layers.vfx, shape, at);
          if (held) {
            // on a held screen the boot-up rides the screen as drawn (back from its swing, through a turn)
            placeOnFace(boot, held);
            this.boots.get(u.id)?.destroy();
            this.boots.set(u.id, boot);
          } else this.leaving.push(boot);
        }
      }
      const boot = this.boots.get(u.id);
      if (boot && held) {
        placeOnFace(boot, held);
        boot.root.visible = visible;
        boot.update(gameDt);
        if (boot.done) {
          boot.destroy();
          this.boots.delete(u.id);
        }
      }
      const wall = this.walls.get(u.id);
      if (on && !off) {
        const fx = wall ?? this.make('fx.hardlight_panel', this.host.layers.vfx, { heightLu: h, dir }, at);
        if (!wall) this.walls.set(u.id, fx);
        fx.root.position.set(at.x, at.y);
        fx.root.visible = visible;
        fx.update(gameDt);
      } else if (wall) {
        // switched off: the wall goes at once (the mapper's flicker-out stands in for it)
        wall.destroy();
        this.walls.delete(u.id);
      }
      if (off && held) {
        // the dead screen follows the face through the whole switch-off (the troop still moves, flinches and fights)
        const d = this.screenOf(u, held);
        d.t += gameDt;
        placeScreen(d, held, u, visible);
        d.glass.update(gameDt);
        d.emit.update(gameDt);
        if (d.flick) {
          d.flick.update(gameDt);
          if (d.flick.done) {
            d.flick.destroy();
            d.flick = null;
          }
        }
      } else {
        const d = this.screens.get(u.id);
        if (d) {
          // back on: the boot-up's flash takes over the glass at once; the emitter's last sparks die down
          this.screens.delete(u.id);
          this.retire(d.emit);
          dropScreen(d, false);
        }
      }
      const dd = this.dead.get(u.id);
      if (off && !held) {
        const fx = dd ?? this.make('fx.hardlight_dead', this.host.layers.vfx, shape, at);
        if (!dd) this.dead.set(u.id, fx);
        fx.root.position.set(at.x, at.y);
        fx.root.visible = visible;
        fx.update(gameDt);
      } else if (dd) {
        this.dead.delete(u.id);
        this.retire(dd);
      }
    }
    for (const [id, fx] of this.walls) {
      if (seen.has(id)) continue;
      this.walls.delete(id);
      this.retire(fx, this.host.unit(id) === undefined);
    }
    for (const [id, fx] of this.dead) {
      if (seen.has(id)) continue;
      this.dead.delete(id);
      fx.destroy();
    }
    for (const [id, d] of this.screens) {
      if (seen.has(id)) continue;
      this.screens.delete(id);
      dropScreen(d);
    }
    for (const [id, fx] of this.boots) {
      if (seen.has(id)) continue;
      this.boots.delete(id);
      fx.destroy();
    }
    for (const id of this.offShown.keys()) if (!seen.has(id)) this.offShown.delete(id);
  }

  /** The switched-off screen of a troop: made on its first frame off, in the troop's depth row (a troop in front covers it). */
  private screenOf(u: SigUnit, held: HeldScreen): DeadScreen {
    const had = this.screens.get(u.id);
    if (had) return had;
    const row = u.view.root.parent ?? this.host.layers.vfx;
    // each wall fails to boot on its own beat
    const phase = (u.id * 389) % 1100;
    // the glass is the face of this frame (`placeScreen` plays it again on each new frame); the emitter is made at the
    // glass's nominal size and scaled to each frame's face
    const glass = this.make('fx.hardlight_dead', row, { part: 1, ...screenOpts(held.frame, 0, phase) }, { x: held.ox, y: held.oy });
    const emit = this.make('fx.hardlight_dead', row, { screenW: SCREEN_NOMINAL_W, screenH: SCREEN_NOMINAL_H, dir: held.dir, part: 2 }, { x: held.x, y: held.y });
    const d: DeadScreen = { glass, emit, flick: null, frame: null, drawn: held.frame, t: 0, phase };
    this.screens.set(u.id, d);
    return d;
  }

  /**
   * Primed (A18.17.18): one shared glint at the card's anchor while its cycle is ready, kept at `primedPx` on screen.
   * The anchors are ART-3's, measured on the rigs (`PRIMED_ANCHORS`).
   */
  private updatePrimed(gameDt: number): void {
    if (this.state.primed.size === 0 && this.glints.size === 0) return;
    const scale = Math.max(0.0001, this.host.scale());
    const k = this.tuning.drop3.primedPx / 24 / scale;
    for (const id of this.state.primed) {
      const u = this.host.unit(id);
      if (!u || u.dying) continue;
      const at = primedAnchor(u);
      let fx = this.glints.get(id);
      if (!fx) {
        fx = this.make('fx.primed', this.host.layers.bars, { seed: id % 97 }, at);
        this.glints.set(id, fx);
      }
      fx.root.position.set(at.x, at.y);
      fx.root.scale.set(k, k);
      fx.root.visible = u.view.root.visible && this.host.near(u.drawX);
      fx.update(gameDt);
    }
    for (const [id, fx] of this.glints) {
      if (this.state.primed.has(id)) continue;
      this.glints.delete(id);
      const u = this.host.unit(id);
      this.retire(fx, !u || u.dying);
    }
  }

  /** The glints the overlay shows now (tests: they agree with the observation's `primed`). */
  primedShown(): number[] {
    return [...this.glints.keys()].sort((a, b) => a - b);
  }
}

/** The Board Bandit's `board_hop` is 590 ms (ART-3): a trample within this long of its last kick is the same pass. */
const KICK_GAP_MS = 600;

/** Where a second and third charge sit on a hull beside the first (lu, facing +x; the first sits at the hit centre). */
const CHARGE_SLOTS: readonly (readonly [number, number])[] = [
  [0, 0],
  [-14, -8],
  [13, 8],
];

/**
 * The primed glint's anchor per card (A18.17.18: one anchor per primed card), measured on each card's rig by ART-3
 * (`art/blender/primed_anchors.py`): from the view's hit centre, as shares of the body height (x along its drawn
 * facing, y up). The bomb under the Dive Bomber's belly, the Strafer's nose guns, the EMP Saboteur's backpack coil,
 * the Clock Titan's halo hub (the Grandfather Clock skin's too), the orb the Sky Hermit holds out.
 */
export const PRIMED_ANCHORS: Readonly<Record<string, readonly [x: number, y: number]>> = PRIMED_ANCHORS_ART;

/** The dead screen's emitter is made at this size (lu) and scaled to each frame's face. */
const SCREEN_NOMINAL_W = 20;
const SCREEN_NOMINAL_H = 32;
/**
 * How far (lu) the frame on screen may draw from a measured frame and still be that frame: the 1x sheet's trims round to
 * 0.41 lu and the nearest other drawing of the screen is 0.81 lu away (`test/hardlightScreens.test.ts`).
 */
export const SCREEN_MATCH_LU = 0.6;

/** A switched-off held screen: its glass (the face of the frame on screen), its emitter, its flicker-out. */
interface DeadScreen {
  glass: EffectView;
  emit: EffectView;
  flick: EffectView | null;
  /** The measured frame it last showed (kept while the view shows a frame it cannot match, as in a cross-dissolve). */
  frame: ScreenFrame | null;
  /** The frame whose face the glass draws now. */
  drawn: ScreenFrame;
  /** Game ms since the switch-off (a glass played again for a new frame goes on from here) and its failed boot's beat. */
  t: number;
  phase: number;
}

/** The held screen on the lane now. */
interface HeldScreen {
  frame: ScreenFrame;
  /** The facing the view draws the body with (mirrored while a long retreat walks home): the face is on this side. */
  dir: 1 | -1;
  /** The body's origin on the lane (world lu) and its turn (radians): the frame's own space. */
  ox: number;
  oy: number;
  rot: number;
  /** The frame's own space's scale per lu (x signed: the drawn facing; the turn's narrowing, squash, pop and weave). */
  gx: number;
  gy: number;
  /** The face's centre (world lu), its turn (radians) and its size (lu, before the body's scale). */
  x: number;
  y: number;
  r: number;
  w: number;
  h: number;
}

/** The atlas view's hooks the held screen reads (duck-typed: absent on stand-ins and the procedural views). */
interface ScreenView {
  extentLu?(): { front: number; back: number; top: number } | null;
  /** The body's transform in the root (`docs/requests/d3-view-atlas-body-xform.md`): x scale signed by the drawn facing. */
  bodyXformNow?(): { x: number; y: number; rotation: number; sx: number; sy: number } | null;
  aimNow?(attackIndex?: number): { x: number; y: number; deg: number; drawnDeg: number } | null;
  muzzleNow?(attackIndex?: number): { x: number; y: number } | null;
}

/**
 * The measured frame whose drawn extent (front, back, top; lu) matches the view's frame on screen: the nearest within
 * `SCREEN_MATCH_LU`, else none.
 */
export function screenFrameOf(card: string, ext: { front: number; back: number; top: number } | null | undefined): ScreenFrame | undefined {
  const frames = HARDLIGHT_SCREEN_FRAMES[card];
  if (!frames || !ext) return undefined;
  let best: ScreenFrame | undefined;
  let bestD = Infinity;
  for (const f of frames) {
    const d = Math.max(Math.abs(f.e[0] - ext.front), Math.abs(f.e[1] - ext.back), Math.abs(f.e[2] - ext.top));
    if (d < bestD) {
      bestD = d;
      best = f;
    }
  }
  return bestD <= SCREEN_MATCH_LU ? best : undefined;
}

/**
 * Where the view draws the body in its root (lu, y down), how far it is turned (radians) and its scale per lu, x signed
 * by the facing it is drawn with. The atlas view gives its body's transform (`bodyXformNow`): its frame lock, lunge
 * compensation, reaction push, lean and hop, its squash and pop, and its facing, which a retreat longer than 0.7 s turns
 * for home, narrowing through the 140 ms turn (REVIEW-D3V round 4, item 4). A view without that hook faces its side and
 * reports the muzzle as drawn through the body (`aimNow`); less the muzzle's own place (the manifest's: a hardlight
 * Cover's sheets carry no muzzle of their own, which `test/hardlightScreens.test.ts` checks) that leaves the body's
 * offset. None on views with neither.
 */
function bodyNow(u: SigUnit): { x: number; y: number; r: number; sx: number; sy: number } {
  const v = u.view as UnitView & ScreenView;
  const xf = v.bodyXformNow?.();
  if (xf && xf.sx !== 0 && Number.isFinite(xf.x) && Number.isFinite(xf.y) && Number.isFinite(xf.rotation) && Number.isFinite(xf.sx) && Number.isFinite(xf.sy)) {
    return { x: xf.x, y: xf.y, r: xf.rotation, sx: xf.sx, sy: xf.sy };
  }
  const dir = facingOf(u.side);
  const a = v.aimNow?.(0);
  if (!a || !Number.isFinite(a.x) || !Number.isFinite(a.y)) return { x: 0, y: 0, r: 0, sx: dir, sy: 1 };
  const m = v.muzzleNow?.(0) ?? u.view.anchors.muzzle;
  const r = (dir * (a.drawnDeg - a.deg) * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  const mx = m.x * dir;
  return { x: a.x - (mx * c - m.y * s), y: a.y - (mx * s + m.y * c), r, sx: dir, sy: 1 };
}

/**
 * The held screen on the lane now, or none for a card without a measured screen: the frame on screen (the last one
 * matched, or the first, while the view shows none it can match), the body's place, turn and scale (its drawn facing
 * in x), and the face's.
 */
function heldScreen(u: SigUnit, last: ScreenFrame | null | undefined): HeldScreen | undefined {
  const frames = HARDLIGHT_SCREEN_FRAMES[u.def?.id ?? ''];
  if (!frames || frames.length === 0) return undefined;
  const frame = screenFrameOf(u.def?.id ?? '', (u.view as UnitView & ScreenView).extentLu?.()) ?? last ?? (frames[0] as ScreenFrame);
  const root = u.view.root;
  const b = bodyNow(u);
  const dir = b.sx < 0 ? -1 : 1;
  const rc = Math.cos(root.rotation);
  const rs = Math.sin(root.rotation);
  const bx = b.x * root.scale.x;
  const by = b.y * root.scale.y;
  const ox = root.x + bx * rc - by * rs;
  const oy = root.y + bx * rs + by * rc;
  const rot = root.rotation + b.r;
  // the root's weave scale and the body's (drawn facing, turn, squash, pop) on the frame's own space
  const gx = root.scale.x * b.sx;
  const gy = root.scale.y * b.sy;
  const [fx, fy, w, h, lean] = frame.r;
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  const lx = gx * fx;
  const ly = -gy * fy;
  return { frame, dir, ox, oy, rot, gx, gy, x: ox + lx * c - ly * s, y: oy + lx * s + ly * c, r: rot + (dir * lean * Math.PI) / 180, w, h };
}

/**
 * The options of a dead glass on a frame's face (`fx.hardlight_dead` `part: 1`): its polygons as numbered points (the
 * effect options are numbers), the face's rect and lean, the time since the switch-off and the failed boot's beat.
 */
function screenOpts(f: ScreenFrame, t0: number, phase: number): Record<string, number> {
  const o: Record<string, number> = { pn: f.p.length, rx: f.r[0], ry: f.r[1], rw: f.r[2], rh: f.r[3], rl: f.r[4], t0, phase };
  let k = 0;
  f.p.forEach((p, i) => {
    o[`pc${i}`] = p.length / 2;
    for (const v of p) o[`p${k++}`] = v;
  });
  return o;
}

/** Puts a dead screen on its face this frame: the glass (played again on a new frame's face) and its emitter. */
function placeScreen(d: DeadScreen, held: HeldScreen, u: SigUnit, visible: boolean): void {
  d.frame = held.frame;
  if (d.drawn !== held.frame) {
    d.drawn = held.frame;
    d.glass.playAt({ x: held.ox, y: held.oy }, screenOpts(held.frame, d.t, d.phase));
  }
  // the face's polygons are x along the facing and y up from the feet: on the body's feet, turned, scaled and facing
  // with it as drawn (a trooper turned for home has its face on the home side; the turn narrows it and flips it at its
  // middle, with the body)
  d.glass.root.position.set(held.ox, held.oy);
  d.glass.root.rotation = held.rot;
  d.glass.root.scale.set(held.gx, held.gy);
  // the emitter's glow and its spit sit on the face's foot, as wide as the face; the flicker-out rides the face
  // (it was made at the face's own size)
  for (const fx of [d.emit, d.flick]) {
    if (!fx) continue;
    placeOnFace(fx, held);
  }
  d.emit.root.scale.set((held.w / SCREEN_NOMINAL_W) * Math.abs(held.gx), (held.h / SCREEN_NOMINAL_H) * Math.abs(held.gy));
  for (const fx of [d.glass, d.emit, d.flick]) {
    if (!fx) continue;
    fx.root.visible = visible;
    // just above the troop in its depth row (`depthZ` steps are whole numbers)
    fx.root.zIndex = u.view.root.zIndex + (fx === d.glass ? 0.5 : 0.6);
  }
}

/**
 * Puts an effect made at a face's own size (the flicker-out, the boot-up, the emitter before its own size) on the face
 * as drawn now: its centre, its turn, and the body's scale (the turn's narrowing, squash, pop and weave; the face recipes
 * are symmetric, so the drawn facing needs no mirror).
 */
function placeOnFace(fx: EffectView, held: HeldScreen): void {
  fx.root.position.set(held.x, held.y);
  fx.root.rotation = held.r;
  fx.root.scale.set(Math.abs(held.gx), Math.abs(held.gy));
}

/** Drops a dead screen at once (its unit is gone, or its boot-up flash covers the glass and `emit` is retiring). */
function dropScreen(d: DeadScreen, emit = true): void {
  d.flick?.destroy();
  d.glass.destroy();
  if (emit) d.emit.destroy();
}

/**
 * The facing a unit is drawn with: the atlas view's body's (`bodyXformNow`; mirrored while a retreat longer than 0.7 s
 * walks home, flipping at the middle of its turn), else its side's.
 */
function drawnFacingOf(u: SigUnit): 1 | -1 {
  const sx = (u.view as UnitView & ScreenView).bodyXformNow?.()?.sx;
  return sx === undefined || sx === 0 || !Number.isFinite(sx) ? facingOf(u.side) : sx < 0 ? -1 : 1;
}

function primedAnchor(u: SigUnit): { x: number; y: number } {
  // on the body as drawn (a Saboteur that falls back for long keeps its glint on its backpack coil)
  const dir = drawnFacingOf(u);
  const hc = u.view.anchors.hitCenter;
  const h = bodyHeightLu(u);
  const [ax, ay] = PRIMED_ANCHORS[u.def?.id ?? ''] ?? [0, 0.6];
  return { x: u.drawX + (hc.x + ax * h) * dir, y: u.y + hc.y - ay * h };
}

/** A body class code for the effects (small, medium, large), as the charge trail picks it. */
function sizeCodeOf(def: UnitDef | undefined): number {
  return def?.size === 'huge' || def?.group === 'legendary' ? 2 : def?.group === 'heavy' || def?.size === 'large' ? 1 : 0;
}

/** How tall a unit is drawn (lu), from its head anchor. */
function bodyHeightLu(u: SigUnit): number {
  const h = Math.abs(u.view.anchors.head.y);
  return h > 10 ? h : 62;
}

function easeOutBackR(u: number, s = 1.70158): number {
  const x = u - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
}
