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
import { TICK_MS } from '@/core';
import { Graphics, type Container } from 'pixi.js';
import { formationRows, shellLayout, type ShellRole } from './depth';
import type { ScreenFrame } from './hardlightScreens';
import { facingOf, gateX } from './layout';
import { PRIMED_ANCHORS_ART } from './primedAnchors.gen';
import type { Drop3Feel, Drop3Overlay } from './signatureFeel3';

// ---------------------------------------------------------------------------------------------
// Drop 3's view (A18.17.18): its tells on the lane and the held screens' frames are in `signatureFeel3.ts`, a chunk of
// their own that the app loads with `loadDrop3Feel` when its content carries drop 3 (R5 review, POLISH-PERF), so a
// build whose drop is below 3 never downloads them. An overlay made before it is loaded shows no drop-3 tells, which
// only drop-3 content could ask for. What `signatureFeel3.ts` takes from this module is the list it imports.

let feel3: Drop3Feel | null = null;

/** Installs drop 3's view (`loadDrop3Feel` does it; tests install it up front). */
export function installDrop3Feel(m: Drop3Feel): void {
  feel3 = m;
}

/** Whether drop 3's view is loaded. */
export function drop3FeelLoaded(): boolean {
  return feel3 !== null;
}

/** Loads drop 3's view (a chunk of its own): the app calls it when its content carries drop 3. */
export async function loadDrop3Feel(): Promise<void> {
  if (feel3) return;
  const m = await import('./signatureFeel3');
  installDrop3Feel(m.DROP3_FEEL);
}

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
/** A rig's ride is over once it is this share of both sizes away from every troop it ran down (feet to feet). */
const RIDE_CLEAR = 1.1;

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
   * raging troop grows `rampageGrowBp` per stack and on a new one squashes and stretches with an amplitude of
   * `rampagePopBp` over `rampagePopMs`; a tunneler leaves a furrow every `tunnelTrailEveryMs`, sinks over
   * `digFallbackMs` when its view has no `burrow` clip, and is drawn `surfacePushLu` towards the lane while it surfaces
   * (back on its sim x once it fights, and over the warning's last `surfaceReturnMs`); a backstep squad stands in an
   * echelon, `backstepEchelonPct` of its depth offset in x, at most `backstepSpreadLu`; a spotted shot's dotted arc
   * fades `spotFadeMs` after the shot lands.
   */
  drop2: {
    tumbleMs: number;
    tumbleLu: number;
    tumbleTiltDeg: number;
    rampageGrowBp: number;
    rampagePopBp: number;
    rampagePopMs: number;
    tunnelTrailEveryMs: number;
    spotFadeMs: number;
    /**
     * DROP2-FIX (art review S2-3): a tunneler comes up this far in front of the gate it surfaces at, toward the lane
     * (drawn x only; it eases back to its sim x when a troop fights it and when it breaks out), and its cracks are
     * drawn there, clear of the base's art and the fort mount's button.
     */
    surfacePushLu: number;
    surfaceReturnMs: number;
    /**
     * DROP2-FIX (S3-1): a Backstep squad stands in echelon: each skirmisher is drawn this share (%) of its depth from
     * the squad's middle row ahead (front rows) or behind (back rows) along the lane, at most `backstepSpreadLu`
     * either way (drawn x only).
     */
    backstepEchelonPct: number;
    backstepSpreadLu: number;
  };
  /**
   * Drop 3 (A18.17.18): `hardlightPanel` draws a hardlight Cover troop's wall while it is up (the art draws only its
   * emitter; off if ART-3 draws the wall in the sheet); `primedPx` is the primed glint's size on screen (CSS px, at
   * least about 6 px at 844 x 390); a diver with no `dive` clip pitches down to `diveTiltDeg` and its drawn x eases
   * over its point across the last `diveDrawShare` of the telegraph, back over `diveReturnMs` after the strike (view
   * only: the sim x, the minimap and the camera keep the plane where the sim has it). `sandCovers`: the Cover cards
   * whose glance is sand (it needs the drop-3 Cover on the card, so the live Sandbag Carrier glances as before).
   * `overrunRigs`: what the drop-3 Overrun troops run a troop over with (the Mammoth's feet are drop 2's); for at
   * least `rideMs` from each pass, and until it is clear of the body (`rideMaxMs` at most), such a troop is drawn over
   * the ones it runs down, and they go down behind it.
   */
  drop3: { hardlightPanel: boolean; primedPx: number; diveTiltDeg: number; diveDrawShare: number; diveReturnMs: number; sandCovers: string[]; overrunRigs: Record<string, 'blade' | 'board'>; rideMs: number; rideMaxMs: number };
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
  drop2: { tumbleMs: 340, tumbleLu: 16, tumbleTiltDeg: 16, rampageGrowBp: 400, rampagePopBp: 1650, rampagePopMs: 360, tunnelTrailEveryMs: 170, spotFadeMs: 260, surfacePushLu: 48, surfaceReturnMs: 300, backstepEchelonPct: 75, backstepSpreadLu: 18 },
  drop3: { hardlightPanel: false, primedPx: 14, diveTiltDeg: 26, diveDrawShare: 0.6, diveReturnMs: 420, sandCovers: ['sandbag_carrier'], overrunRigs: { bulldozer: 'blade', void_skimmer: 'board' }, rideMs: 420, rideMaxMs: 2400 },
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

/**
 * The one-shot pose clips a card's signature plays on a sim event (drop 2's Backstep `hop_back`, drop 3's Dive `dive`
 * or `strafe`, Fuse `detonate`, Overrun `board_hop`). Drop-only pose sheets load on a pose's first use, and these clips
 * start on an instant event, so the view asks for them when it first sees the unit: the sheet is in by the first event.
 */
export function signatureClips(def: UnitDef | undefined): string[] {
  if (!def) return [];
  const out: string[] = [];
  const dive = abilityOf(def, 'dive');
  if (dive) out.push(dive.shape === 'strafe' ? 'strafe' : 'dive');
  if (abilityOf(def, 'backstep')) out.push('hop_back');
  if (abilityOf(def, 'overrun')) out.push('board_hop');
  if (def.attacks.some((a) => a.fuse !== undefined)) out.push('detonate');
  return out;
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
  /** Overrun troops, with the tick of their last trample and whom it ran down (drop 3 draws its rigs over whom they run down). */
  readonly rides = new Map<number, { tick: number; over: Set<number> }>();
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
  /** The pulse (the Sky Hermit's): each marked troop's tint, until this tick. */
  readonly pulsed = new Map<number, number>();
  /** Carriers whose deck drones fired this batch (the overlay plays the next drone's shot). */
  readonly deckShots = new Set<number>();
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

  /** `rig`: a drop-3 machine ran it down; its ride remembers every troop it drove over (the view holds it in front). */
  trampled(id: number, by: number, tick: number, rig = false): void {
    this.tumbles.set(id, { tick, by });
    if (rig) this.rides.set(by, { tick, over: (this.rides.get(by)?.over ?? new Set<number>()).add(id) });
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
    this.rides.delete(id);
    this.rampage.delete(id);
    this.hops.delete(id);
    this.kicks.delete(id);
    // drop 3: a carrier that falls takes its charges with it; a fallen diver's mark goes with the sim's `spoiled`
    this.fuses.delete(id);
    this.hands.delete(id);
    this.pulsed.delete(id);
    this.deckShots.delete(id);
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
  /** A troop's view that is not in the sim (drop 3's deck drones). */
  extra?(visualId: string, side: Side): UnitView;
  /** Emits an effect through the particle pool (its cap and priorities), following the unit. */
  emitOn(effectId: string, unitId: number, part: 'feet' | 'hit' | 'head', opts: Record<string, number>, priority: number): void;
}

/** Duck-typed view hooks (the atlas view's, items 51/52; absent on older views and stand-ins). */
export interface PoseView {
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
  /** DROP2-TELLS: a plate Shield Wall, whose tell is its second shield locked on the front one (over the bodies). */
  plate?: boolean;
}

/**
 * DROP2-TELLS round 3: where the Iron Mantlet's shield is on its bearer (lu from the feet, facing +x, from its sheet's
 * idle frame): the middle of the plate ahead of the body, and the top of the plate; the second plate sits on it with
 * its bottom edge overlapping this much, like a roof tile.
 */
const MANTLET_SHIELD_MID_LU = 15;
const MANTLET_SHIELD_TOP_LU = -30.5;
const MANTLET_PLATE_OVERLAP_LU = 4;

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
  /** Units whose signature pose clips the view has asked for (`signatureClips`: warmed when first seen). */
  private readonly warmed = new Set<number>();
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
  /** DROP2-FIX: each surfacing tunneler's drawn shift toward the lane now (lu, signed), and where its cracks stand. */
  private readonly surfaceShift = new Map<number, number>();
  private readonly crackAt = new Map<number, number>();
  /** DROP2-FIX: each Backstep skirmisher's drawn spread along the lane (lu), and the scratch the staging reuses. */
  private readonly spreads = new Map<number, { lu: number }>();
  private readonly spreadGroups = new Map<string, SigUnit[]>();
  private readonly spreadSeen = new Set<number>();
  /** DROP2-FIX: backsteps in the air (game ms they began, hop length): a landing puff when each lands. */
  private readonly landings = new Map<number, { at: number; ms: number }>();
  /** Units whose root the drop-2 tells transform (a sink, a rise, a growth, a tilt): put back once they end. */
  private readonly posed = new Set<number>();
  private readonly tilted = new Set<number>();
  /** Drop 3's tells (A18.17.18; `signatureFeel3.ts`), made when its view is loaded (`loadDrop3Feel`). */
  private readonly d3: Drop3Overlay | null;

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
    this.d3 = feel3
      ? feel3.overlay({
          host,
          state,
          tuning: () => this.tuning,
          leaving: this.leaving,
          make: (effectId, layer, o, at) => this.make(effectId, layer, o, at),
          retire: (fx, now) => this.retire(fx, now),
          muzzle: (u) => this.muzzle(u),
        })
      : null;
  }

  /** Whether the dev warning below has been given (once per overlay). */
  private warned3 = false;

  /**
   * Dev builds only: drop-3 events reached an overlay made before drop 3's view was loaded, so its tells draw nothing;
   * say so once (whoever shows drop-3 content must call `loadDrop3Feel` or the app's `loadDrop3View` first; R5 review,
   * nit 3).
   */
  private warnUnloaded3(): void {
    if (!import.meta.env.DEV || this.warned3) return;
    const s = this.state;
    if (s.fuses.size === 0 && s.hands.size === 0 && s.dives.size === 0 && s.coverOff.size === 0 && s.primed.size === 0) return;
    this.warned3 = true;
    console.warn("[signatures] drop-3 events reached an overlay made before drop 3's view was loaded (loadDrop3Feel): its tells draw nothing");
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
    if (this.d3) this.d3.update(gameDt);
    else this.warnUnloaded3();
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
    // a drop-3 rig passes in front (`ridesOver`), so whom it runs down always goes away from the viewer
    const away = by && (by.y > u.y + 0.5 || this.rigOf(by)) ? -1 : 1;
    const reduce = this.host.motion().reduce;
    if (!reduce) {
      const run = by ? facingOf(by.side) : -facingOf(u.side);
      u.view.root.rotation = (run * d2.tumbleTiltDeg * k * Math.PI) / 180;
      this.tilted.add(u.id);
    }
    return { dy: away * d2.tumbleLu * k * (reduce ? 0.5 : 1), duck: k };
  }

  /** What a drop-3 Overrun troop runs troops over with (undefined: no Overrun, or the Mammoth's feet). */
  private rigOf(u: SigUnit): 'blade' | 'board' | undefined {
    const rig = u.def ? this.tuning.drop3.overrunRigs[u.def.id] : undefined;
    return rig && abilityOf(u.def, 'overrun') ? rig : undefined;
  }

  /** Is this drop-3 Overrun troop running a troop down now (the view draws it in front of everyone it passes)? */
  ridesOver(u: SigUnit): boolean {
    const r = this.state.rides.get(u.id);
    if (!r) return false;
    if (this.rigOf(u) === undefined) return false;
    const d3 = this.tuning.drop3;
    const ms = (this.host.tick() - r.tick + this.host.alpha()) * 50;
    if (ms < d3.rideMs) return true;
    // a slow blade is still driving over its victims: it stays in front until it is clear of every one of them
    if (ms < d3.rideMaxMs) {
      for (const id of r.over) {
        const v = this.host.unit(id);
        if (v && !v.dying && Math.abs(u.x - v.x) < (u.sizeLu + v.sizeLu) * RIDE_CLEAR) return true;
      }
    }
    this.state.rides.delete(u.id);
    return false;
  }

  /** Is this unit charging now (the view leans or swaps its walk)? */
  charging(id: number): boolean {
    return this.state.charging.has(id);
  }

  /**
   * The formations' staging, after the contact staging each frame (A18.17.5, item 45 4.1; view only): linked members in
   * neighbouring depth rows, a testudo group in its two rows with each legionary's role, and the gather of the closed
   * legionaries toward their group's centre (eased in over the lock's `closeMs`, out over the break's `openMs`).
   * `rows` are the staging's target rows (changed in place); a unit in a `duels` pair keeps its row. `engaged` is the
   * staging's engaged set (mutual duels and one-sided melee alike, attacker and target both).
   */
  stage(rows: Map<number, number>, duels: readonly { a: number; b: number }[], gameDt: number, engaged?: ReadonlySet<number>): void {
    this.stageSurfacing(duels, gameDt, engaged);
    this.stageSpreads(gameDt);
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

  /**
   * Is a formation glyph of `side` drawn this frame within `lu` of world x `x` (its members' drawn extent)? A lingering
   * one counts until it has gone. For the Hold flag's pill (docs/requests/drop2fix-hud-tells.md 3).
   */
  formationNear(x: number, side: Side, lu: number): boolean {
    for (const s of this.shown.values()) {
      if (s.side !== side || !s.on || s.leaving) continue;
      if (x >= s.lo - lu && x <= s.hi + lu) return true;
    }
    return false;
  }

  /** Drop 3: where a carrier's deck drone fires from, or null for any other troop. */
  deckMuzzle(id: number): { x: number; y: number } | null {
    return this.d3?.deckMuzzle(id) ?? null;
  }

  /** The gather of a legionary into its shell this frame (lu, on the drawn x only; 0 for everyone else). */
  gatherOf(id: number): number {
    // drop 3: a diver's drawn shift over its point (no unit is both a legionary and a diver)
    const shift = this.d3?.shiftOf(id);
    if (shift !== undefined) return shift;
    // drop 2 (DROP2-FIX): a surfacing tunneler comes up in front of the gate; a Backstep squad stands spread out
    const up = this.surfaceShift.get(id) ?? 0;
    const g = this.gathers.get(id);
    if (!g) return up + this.spreadOf(id);
    return up + g.lu * g.k * g.k * (3 - 2 * g.k);
  }

  /** DROP2-FIX (S3-1): a Backstep skirmisher's drawn spread along the lane now (lu); 0 for everyone else. */
  private spreadOf(id: number): number {
    return this.spreads.get(id)?.lu ?? 0;
  }

  /**
   * DROP2-FIX (art review S3-1): the skirmishers of a Backstep squad (Voltigeurs) walk and hop as one, so the depth
   * rows alone draw them as one upright column. The squad stands in echelon instead: each is drawn ahead of or behind
   * the squad's middle by its depth (front rows ahead), so the three read as three figures in a slanted line and their
   * hop reads as three hops. A squad is three troops of one card and side in id order (spawned together); a place
   * that changes is eased into. Drawn x only; cards without Backstep never get one, so live content never moves.
   */
  private stageSpreads(gameDt: number): void {
    const d2 = this.tuning.drop2;
    if (d2.backstepSpreadLu === 0 && this.spreads.size === 0) return;
    const groups = this.spreadGroups;
    for (const g of groups.values()) g.length = 0;
    for (const u of this.host.units()) {
      if (u.dying || u.air || abilityOf(u.def, 'backstep') === undefined) continue;
      const key = `${u.side}|${u.def?.id ?? ''}`;
      let g = groups.get(key);
      if (!g) {
        g = [];
        groups.set(key, g);
      }
      g.push(u);
    }
    const k = 1 - Math.exp(-Math.max(0, gameDt) / 120);
    const seen = this.spreadSeen;
    seen.clear();
    const cap = d2.backstepSpreadLu;
    for (const g of groups.values()) {
      g.sort((a, b) => a.id - b.id);
      for (let i = 0; i < g.length; i += 3) {
        const n = Math.min(3, g.length - i);
        let mid = 0;
        for (let j = i; j < i + n; j++) mid += (g[j] as SigUnit).y;
        mid /= n;
        for (let j = i; j < i + n; j++) {
          const u = g[j] as SigUnit;
          seen.add(u.id);
          const to = Math.max(-cap, Math.min(cap, ((u.y - mid) * d2.backstepEchelonPct) / 100)) * facingOf(u.side);
          const cur = this.spreads.get(u.id);
          if (!cur) this.spreads.set(u.id, { lu: to });
          else cur.lu += (to - cur.lu) * k;
        }
      }
    }
    for (const id of this.spreads.keys()) if (!seen.has(id)) this.spreads.delete(id);
  }

  /**
   * DROP2-FIX (art review S2-3): a surfacing tunneler is drawn `surfacePushLu` in front of the gate it comes up at
   * (toward the lane), so it and its cracks stand clear of the base's art and the fort mount's button for the whole
   * warning. Any melee on it (review round 1, F1: a surfacing tunneler does not swing, so a troop hitting it is a
   * one-sided fight, in the staging's `engaged` set but never in a duel) pulls it back to its sim x, so a blow never
   * lands on air. Over the warning's last `surfaceReturnMs` it eases home too, so it bursts out where it fights (N6).
   * View only: the sim x, the minimap and the power zones keep it.
   */
  private stageSurfacing(duels: readonly { a: number; b: number }[], gameDt: number, engaged?: ReadonlySet<number>): void {
    if (this.state.tunnels.size === 0 && this.surfaceShift.size === 0) return;
    const push = this.tuning.drop2.surfacePushLu;
    const k = 1 - Math.exp(-Math.max(0, gameDt) / 70);
    const fought = (id: number): boolean => engaged?.has(id) === true || duels.some((d) => d.a === id || d.b === id);
    const tick = this.host.tick();
    const back = Math.max(1, this.tuning.drop2.surfaceReturnMs);
    for (const [id, tn] of this.state.tunnels) {
      if (tn.phase !== 'surfacing') continue;
      const u = this.host.unit(id);
      if (!u || u.dying) continue;
      const left = (abilityOf(u.def, 'tunnel')?.telegraphMs ?? 1500) - (tick - tn.tick) * TICK_MS;
      const share = Math.max(0, Math.min(1, left / back));
      const to = fought(id) ? 0 : -facingOf(u.side) * push * share;
      const cur = this.surfaceShift.get(id);
      // it comes up already there (no glide on the first frame of the warning)
      this.surfaceShift.set(id, cur === undefined ? to : cur + (to - cur) * k);
    }
    for (const [id, cur] of this.surfaceShift) {
      const u = this.host.unit(id);
      if (!u) {
        this.surfaceShift.delete(id);
        continue;
      }
      if (this.state.tunnels.get(id)?.phase === 'surfacing' && !u.dying) continue;
      const next = cur * (1 - k);
      if (Math.abs(next) < 0.2) this.surfaceShift.delete(id);
      else this.surfaceShift.set(id, next);
    }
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
    this.crackAt.clear();
    this.surfaceShift.clear();
    this.landings.clear();
    this.spreads.clear();
    this.furrows.length = 0;
    this.d3?.destroy();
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
      if (!this.warmed.has(u.id)) {
        this.warmed.add(u.id);
        for (const clip of signatureClips(u.def)) v.hasPose?.(clip);
      }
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
    for (const id of this.warmed) if (!this.host.unit(id)) this.warmed.delete(id);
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
      // (a plate wall's second shield falls at once: its fall is the tell)
      if (s.kind !== 'testudo' && !s.plate && this.clockMs - s.endedAt < show.lingerMs && members.length > 0) {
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
    // DROP2-TELLS (drop-2 play review S3-3): a Shield Wall whose shields are all plate (the Iron Mantlet's) shows its
    // second shield locked on top of the front one in place of the ground band (a player sees only the front shield of
    // two Mantlets one behind the other), so the shield stands twice as high; over the bodies
    // (named plate in the feel config's shield table, as the Iron Mantlet is; an age's default metal or a hardlight or sand
    // Cover keeps the band and glyph every other wall has)
    const plate = f.kind === 'shieldWall' && f.ids.length > 0 && f.ids.every((id) => { const d = this.host.unit(id)?.def; return d !== undefined && this.tuning.shieldMats[d.id] === 'metal' && glanceMatOf(d, this.tuning) === SIG_MAT_CODE.metal; });
    const band = this.host.art.createEffect('fx.formation_band', plate ? { ...o, plate: 1 } : o);
    const glyph = this.host.art.createEffect('fx.formation_glyph', o);
    if (plate) this.host.layers.vfx.addChild(band.root);
    else this.host.layers.ground.addChildAt(band.root, 0);
    this.host.layers.bars.addChild(glyph.root);
    band.playAt({ x: 0, y: 0 }, o);
    glyph.playAt({ x: 0, y: 0 }, o);
    const s: Shown = { band, glyph, leaving: false, side: f.side, kind: f.kind, ids: f.ids, endedAt: null, lo: 0, hi: 0, front: 0, on: false, ...(plate ? { plate: true } : {}) };
    this.shown.set(f.key, s);
    return s;
  }

  /**
   * DROP2-TELLS round 3: a plate Shield Wall's second shield on the frontmost bearer's shield, facing with it and
   * following its drawn body (walk bob, hops, hit shoves). With one bearer left it keeps its last place.
   */
  private placePlate(s: Shown, members: readonly SigUnit[]): void {
    if (members.length < 2) return;
    const dir = facingOf(s.side);
    let lead = members[0] as SigUnit;
    for (const m of members) if ((m.drawX - lead.drawX) * dir > 0) lead = m;
    const r = lead.view.root;
    const sx = Math.abs(r.scale.x || 1);
    const sy = Math.abs(r.scale.y || 1);
    s.band.root.position.set(r.x + dir * MANTLET_SHIELD_MID_LU * sx, r.y + (MANTLET_SHIELD_TOP_LU + MANTLET_PLATE_OVERLAP_LU) * sy);
    s.band.root.rotation = 0;
    s.band.root.scale.set(dir * sx, sy);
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
    if (s.plate) this.placePlate(s, members);
    else s.band.root.scale.set(Math.max(0.5, (hi - lo) / 100), 1);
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
          // DROP2-FIX (S2-3): the cracks open where it comes up, in front of the gate (`surfacePushLu`), and follow its shift
          const at = u.x - facingOf(u.side) * this.tuning.drop2.surfacePushLu;
          const c = this.make('fx.surface_crack', this.host.layers.ground, { durationMs: tele, side: u.side }, { x: at, y: u.y });
          this.cracks.get(id)?.destroy();
          this.cracks.set(id, c);
          this.crackAt.set(id, at);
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
        this.crackAt.delete(id);
        continue;
      }
      // the cracks stay under the tunneler as it is drawn: home once it fights or the warning ends (round 1, F1, N6)
      const sh = this.surfaceShift.get(id);
      const cx = sh !== undefined ? u.x + sh : (this.crackAt.get(id) ?? u.drawX);
      c.root.position.set(cx, u.y);
      c.root.visible = this.host.near(cx);
      c.update(gameDt);
      if (c.done) {
        c.destroy();
        this.cracks.delete(id);
        this.crackAt.delete(id);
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
      // DROP2-FIX (art review S3-3: the 4% growth alone did not read): a squash-and-stretch pulse on each new stack,
      // up to about 110% tall and a little narrower, then a smaller squash, then it settles at its grown size
      const w = t / d2.rampagePopMs;
      const pop = !reduce && w >= 0 && w < 1 ? Math.sin(w * Math.PI * 2) * (1 - w) * (1 - w) : 0;
      const k = 1 + (d2.rampageGrowBp * r.stacks) / 10000;
      const a = d2.rampagePopBp / 10000;
      u.view.root.scale.set(k * (1 - 0.5 * a * pop), k * (1 + a * pop));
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

  /**
   * Backstep: a view with a `hop_back` clip plays it over the hop (the hop itself is the mapper's `unitLeap`). DROP2-FIX
   * (art review S3-1): where it lands, a puff of the age's darker ochre dust (`fx.backstep_dust` with `land`), so the
   * landing reads on a pale road.
   */
  private updateHops(): void {
    for (const [id, l] of this.landings) {
      if (this.clockMs - l.at < l.ms) continue;
      this.landings.delete(id);
      const u = this.host.unit(id);
      if (!u || u.dying || !this.host.near(u.drawX)) continue;
      this.leaving.push(this.make('fx.backstep_dust', this.host.layers.ground, { dir: facingOf(u.side), size: sizeCodeOf(u.def), land: 1 }, { x: u.drawX, y: u.y }));
      // signature-polish (review N10): the puff over the bodies, so the squad's front rank no longer hides it
      this.leaving.push(this.make('fx.backstep_dust', this.host.layers.vfx, { dir: facingOf(u.side), size: sizeCodeOf(u.def), land: 1, puff: 1 }, { x: u.drawX, y: u.y }));
    }
    if (this.state.hops.size === 0) return;
    for (const id of this.state.hops) {
      const u = this.host.unit(id);
      const v = u?.view as (UnitView & PoseView) | undefined;
      if (u && !u.dying && v?.hasPose?.('hop_back') === true) u.view.play('hop_back');
      if (u && !u.dying) this.landings.set(id, { at: this.clockMs, ms: abilityOf(u.def, 'backstep')?.hopMs ?? 300 });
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


  /** The glints the overlay shows now (tests: they agree with the observation's `primed`). */
  primedShown(): number[] {
    return this.d3?.primedShown() ?? [];
  }
}

/** The Board Bandit's `board_hop` is 590 ms (ART-3): a trample within this long of its last kick is the same pass. */
const KICK_GAP_MS = 600;

/**
 * The primed glint's anchor per card (A18.17.18: one anchor per primed card), measured on each card's rig by ART-3
 * (`art/blender/primed_anchors.py`): from the view's hit centre, as shares of the body height (x along its drawn
 * facing, y up). The bomb under the Dive Bomber's belly, the Strafer's nose guns, the EMP Saboteur's backpack coil,
 * the Clock Titan's halo hub (the Grandfather Clock skin's too), the orb the Sky Hermit holds out.
 */
export const PRIMED_ANCHORS: Readonly<Record<string, readonly [x: number, y: number]>> = PRIMED_ANCHORS_ART;

/**
 * How far (lu) the frame on screen may draw from a measured frame and still be that frame: the 1x sheet's trims round to
 * 0.41 lu and the nearest other drawing of the screen is 0.81 lu away (`test/hardlightScreens.test.ts`).
 */
export const SCREEN_MATCH_LU = 0.6;

/**
 * The measured frame whose drawn extent (front, back, top; lu) matches the view's frame on screen: the nearest within
 * `SCREEN_MATCH_LU`, else none. The frames load with drop 3's view (`loadDrop3Feel`): none before.
 */
export function screenFrameOf(card: string, ext: { front: number; back: number; top: number } | null | undefined): ScreenFrame | undefined {
  return feel3?.screenFrameOf(card, ext);
}

/** A body class code for the effects (small, medium, large), as the charge trail picks it. */
export function sizeCodeOf(def: UnitDef | undefined): number {
  return def?.size === 'huge' || def?.group === 'legendary' ? 2 : def?.group === 'heavy' || def?.size === 'large' ? 1 : 0;
}

/** How tall a unit is drawn (lu), from its head anchor. */
export function bodyHeightLu(u: SigUnit): number {
  const h = Math.abs(u.view.anchors.head.y);
  return h > 10 ? h : 62;
}

function easeOutBackR(u: number, s = 1.70158): number {
  const x = u - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
}
