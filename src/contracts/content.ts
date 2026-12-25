/**
 * Content definitions: units, turrets, powers, ages, formats, economy, skins
 * and the compiled content bundle (DESIGN B15 `content.ts`, B4, A5).
 *
 * Content is data: balance changes touch numbers, not rules (CLAUDE.md, DESIGN B4).
 * Tables live in `src/content/raw` (WP0) and are compiled by `src/content/compile.ts` (WP1).
 */
import type {
  AgeId,
  CardId,
  DmgType,
  EffectId,
  FormatId,
  FormatKind,
  MusicCueId,
  Rarity,
  RoleGroup,
  Role,
  SkinId,
  SkinRarity,
  SoundId,
  Tag,
  VisualId,
} from './ids';

/**
 * One damage modifier. The first mod in an attack's ordered list whose tag the target has
 * applies; otherwise ×1.0 (DESIGN A2.6).
 */
export interface DamageMod {
  vs: Tag;
  /** Multiplier in basis points (10,000 = ×1.0). */
  bp: number;
}

/** Target priority classes (DESIGN A2.7 Targeting). Default is `front`. */
export type TargetPriority = 'front' | 'armored' | 'backline' | 'air' | 'densest';

/**
 * Status effect kinds (DESIGN A2.7 Status effects). `slow` lowers move speed only; `snare` lowers move
 * speed and attack speed × (1 − s) (A2.9.6, power controls); both apply after the A18.2 caps.
 */
/**
 * `burn` (signatures drop 2, DESIGN A18.17.17): applied from an attack's `onHit`, the troop burns for `durationMs`,
 * taking the triggering hit's damage × `magnitudeBp` / 10,000 per second on the heal and regen pulse grid, credited
 * to the source; while it burns, heals and regen on it are scaled by `economy.burn.healBp`.
 */
export type StatusKind = 'stun' | 'slow' | 'snare' | 'mark' | 'shield' | 'regen' | 'damageBuff' | 'speedBuff' | 'attackSpeedBuff' | 'burn';

/**
 * A status to apply. Reapplying sets magnitude and expiry to the max of old and new (DESIGN A2.7).
 * `amount` carries shield pools and regen totals; `frozen` marks Time Stop stuns (visual flag only).
 */
export interface StatusApply {
  kind: StatusKind;
  magnitudeBp: number;
  durationMs: number;
  amount?: number;
  frozen?: boolean;
}

/**
 * One attack of a unit or turret (DESIGN A2.7 Attack cycle, A2.6 area rules, A5 tables, A14.2).
 *
 * - `windupPct` defaults: 40 melee, 50 ranged, 0 turret (A2.7).
 * - Every attack states `hitsGround` and `hitsAir` explicitly; melee never hits air (A2.6).
 * - Area counts (pierce, cleave, chain, maxTargets) include the primary target (A2.6).
 * - `maxTargets` defaults to `economy.areaMaxTargets` for area attacks (A2.6).
 * - `vsBaseDamage` replaces `damage` against bases (A2.7, Battering Ram).
 */
export interface AttackDef {
  damage: number;
  intervalMs: number;
  /** Default 40 melee / 50 ranged / 0 turret (DESIGN A2.7). */
  windupPct?: number;
  range: number;
  minRange?: number;
  hitsGround: boolean;
  hitsAir: boolean;
  /** Travelling projectile, or an instant effect that impacts on the next tick (DESIGN A2.7 Projectiles). */
  projectile?: { speed: number; arc?: boolean; visualId: VisualId } | { instant: true; effectId: EffectId };
  dmgType: DmgType;
  sfx: SoundId;
  splashRadius?: number;
  /** Counts include the primary target (DESIGN A2.6). */
  pierce?: { count: number; length: number };
  cleave?: { count: number; reach: number };
  chain?: { count: number; hop: number };
  line?: { fromGate: number };
  gateZone?: { radius: number };
  followBehind?: number;
  volley?: number;
  scatter?: number;
  /** Area default: `economy.areaMaxTargets` (DESIGN A2.6). */
  maxTargets?: number;
  mods?: DamageMod[];
  vsBaseDamage?: number;
  priority?: TargetPriority;
  onHit?: StatusApply[];
  drag?: { distance: number };
  pull?: { radius: number; fractionBp: number };
  /**
   * Shove (signatures, DESIGN A18.17.3): every `every`-th swing of this attack is a shove (the count runs per
   * unit and attack, over swings started, and restarts after each shove swing). A shove swing that lands
   * staggers its primary target: it cancels the target's pending windup (it spoils an aim, a charge and a heavy
   * swing) and pushes it back up to `knockback` lu, never out of the shover's reach (resist by size, Brace and air
   * as A2.7); `knockback` 0 is a stagger only (drop 1's shoves). Absent = no shove.
   */
  shove?: { every: number; knockback: number };
  /**
   * Shatter (A18.17.3): before its damage, each hit strips the target's temporary shield and innate shield
   * pool, and the hit ignores Cover, the Shield Wall, Hardened, Mail and the testudo.
   */
  shatter?: boolean;
  /** Aimed Shot (A18.17.3): a view flag only (the sight line and aim hold during the windup); the aim time is `windupPct`. */
  aim?: boolean;
  /**
   * A siege weapon's shot that passes every shield (A18.17.4, the coverage rule): Cover, the Shield Wall,
   * a kneeling front and the testudo never stop it, whatever its damage type (the Scorpion's bolt).
   */
  coverPass?: boolean;
  /**
   * Focus (signatures drop 2, A18.17.17): the n-th consecutive hit of this attack on the same target deals
   * × (1 + `stepBp` × (n − 1) / 10,000), at most × `maxBp` / 10,000; a new target, a stun, any knockback or stagger,
   * or `resetMs` without a hit resets it. The bonus rides the first-hit path (`bonusBp`, outside the +35% damage
   * cap, A2.7) and Brace does not cancel it. Absent = no focus.
   */
  focus?: { stepBp: number; maxBp: number; resetMs: number };
  /**
   * Fuse (signatures drop 3, A18.17.18): a landed swing deals `nowBp` of its hit at once and sticks a charge to its
   * primary (a troop or a fort; against the base the whole hit lands at once). The charge rides its carrier and blows
   * `delayMs` later for the swing's hit × `blastBp` / 10,000 through the whole pipeline, as a point splash of `radius`
   * lu under the area rule (never covered, skipping the leap filter). With `needsPlanter` it is a dud if, on the blast
   * tick, the planter is dead, stunned or inside the zone of an enemy power whose telegraph is running and that can hit
   * it (judged at the cast). Absent = no fuse.
   */
  fuse?: { delayMs: number; nowBp: number; blastBp: number; radius: number; needsPlanter: boolean };
  /**
   * The volley row (signatures drop 3, A18.17.18; with `volley`): the first shell lands on the aim point and each next
   * one `volleyStepLu` further from the shooter, each its own splash, no RNG. The schema refuses `scatter` beside it.
   */
  volleyStepLu?: number;
}

/**
 * A troop's role in the formations that form by themselves (DESIGN A18.17.5, queue item 52): `cover` joins
 * a Shield Wall and fronts a Phalanx, `shove` fronts a Phalanx, `reach` is a Phalanx's spear, `charger` a
 * Wedge, `beast` a Pack, `line` a Firing Line and a Square.
 */
export type FormationRole = 'cover' | 'shove' | 'reach' | 'charger' | 'beast' | 'line';

/**
 * The formations (A18.17.5), in priority order: a troop belongs to at most one, the first it qualifies for.
 * `testudo` is the Legion's own shell (its ability, not a link rule); the others form from linked neighbours.
 */
export type FormationKind = 'testudo' | 'square' | 'shieldWall' | 'phalanx' | 'firingLine' | 'wedge' | 'pack';

/**
 * Unit abilities and traits (DESIGN A2.7, A5.2-A5.6; the signature kinds `cover`, `hardened`, `raider` and
 * `testudo` and the Momentum and War Cry fields: A18.17).
 */
export type AbilityDef =
  /**
   * First hit of each engagement (after ≥ 2 s idle); negative knockback pulls (DESIGN A2.7, A5.4 Corsair).
   *
   * Momentum (A18.17.3): with `runUpLu` the bonus is a charge instead. The unit builds a run-up while it
   * walks forward freely; once it has walked `runUpLu` lu it charges (it moves `chargeSpeedBp` faster, after
   * the A18.2 caps like a forced march) and its next hit is the bonus hit (`multBp`, `knockback`). The
   * run-up empties when the unit attacks, stands still for 0.25 s, is slowed, snared, stunned or knocked
   * back. A braced target ignores the bonus and the knockback (as today). `idleResetMs` is then unused.
   */
  | { kind: 'firstHitBonus'; multBp: number; knockback: number; idleResetMs: number; runUpLu?: number; chargeSpeedBp?: number }
  /**
   * Auras never stack; the strongest applies (DESIGN A2.7). An ally aura gives `damageBuff`,
   * `attackSpeedBuff` or `speedBuff` (Bronze wave: the Aulos Piper) to allies in `radius`. A Dread aura
   * (`foe: true`, Bronze wave M4) gives `slow` or `mark` to enemy ground units in `radius` (air, forts and
   * the source excluded). Recomputed every tick: the effect ends when the unit leaves the radius.
   */
  | { kind: 'aura'; radius: number; status: StatusApply; foe?: boolean }
  /** Heal pulses on a shared 10-tick grid; a unit takes only its largest heal per pulse (DESIGN A2.7 Heal). */
  /**
   * Heal tags (signatures drop 3, A18.17.18): with `tags` the healer picks only damaged allies that carry one of them;
   * absent = every ally.
   */
  | { kind: 'heal'; hpPerSec: number; radius: number; targets: number; pulseMs: number; tags?: Tag[] }
  | { kind: 'pounce'; searchRange: number; cooldownMs: number; leapMs: number; firstBiteBp: number }
  | { kind: 'riders'; count: number; attack: AttackDef; onDeathSpawn: CardId }
  | { kind: 'onDeathExplode'; damage: number; radius: number }
  /**
   * A periodic boon to allies within `radius` (at most `maxTargets`): a shield of `shield` (0 = none) for
   * `durationMs`. War Cry (A18.17.3): `statuses` adds timed boons (speed, damage) with the same timing; each
   * applies like any status (the larger of old and new) inside the A18.2 caps.
   */
  | { kind: 'periodicShieldAura'; everyMs: number; radius: number; maxTargets: number; shield: number; durationMs: number; statuses?: StatusApply[] }
  | { kind: 'callStrike'; everyMs: number; searchRange: number; delayMs: number; damage: number; radius: number; sideLockoutMs: number }
  /**
   * EMP. `hardlightOffMs` (signatures drop 3, A18.17.18): each pulse also switches every enemy hardlight Cover troop
   * within `radius` (not underground) off until that much later (a later end replaces an earlier one, never shortens
   * it). Order inside a pulse: strip shields, switch hardlight, stun mechs. Absent = no switch.
   */
  | { kind: 'emp'; everyMs: number; triggerRadius: number; radius: number; stunMs: number; hardlightOffMs?: number }
  /**
   * Every `everyMs` while an enemy is within `radius`, stuns every enemy there (air included) for
   * `freezeMs` (Legendaries `legendaryFreezeMs`). `frozen` (default true) is the stun's visual flag only:
   * true draws the Time Stop clock, false a roar or daze (dizzy stars, X0 M5).
   *
   * The pulse status (signatures drop 3, A18.17.18): with `statuses` the pulse applies them to every enemy in `radius`
   * (air included, Legendaries at full) and stuns nobody; the schema then requires `freezeMs` and `legendaryFreezeMs`
   * 0, and they compile to no stun.
   */
  | { kind: 'timeStop'; everyMs: number; radius: number; freezeMs: number; legendaryFreezeMs: number; frozen?: boolean; statuses?: StatusApply[] }
  /**
   * Frenzy (X0 M2): while HP ≤ `belowHpBp` of max HP, the unit has a self damage and attack speed bonus
   * (inside the A18.2 caps). Healing above the line removes it. No state beyond HP.
   */
  | { kind: 'frenzy'; belowHpBp: number; damageBp: number; attackSpeedBp: number }
  /**
   * Summoner (X0 M3): the camp levy rules on a moving unit. A hidden `summon` card appears at the
   * summoner's position, first `firstMs` after spawn, then every `everyMs` while fewer than `maxAlive`
   * of its summons live. Summons use no pop, pay no bounty, always march and rank last in power caps.
   * Summoning pauses while stunned and stops at death; live summons stay.
   */
  | { kind: 'summon'; card: CardId; firstMs: number; everyMs: number; maxAlive: number }
  | { kind: 'innateShield'; amount: number; regenPerSec: number; delayMs: number }
  /** Shield Wall: less damage from attacks with range ≥ `minSourceRange` (DESIGN A5.3 Footman). */
  | { kind: 'resist'; minSourceRange: number; bp: number }
  /** Immune to knockback and to first-hit bonuses (DESIGN A2.7). */
  | { kind: 'brace' }
  /** Targets the base; attacks units only while blocked (DESIGN A5.3 Battering Ram). */
  | { kind: 'siegeOnly' }
  /** Never stops, ignores Hold, drops bombs within ±dropWindow (DESIGN A2.7 Air units). */
  | { kind: 'bomber'; dropWindow: number }
  /** Stays `behindFront` lu behind the frontmost non-follower; alone, at most p = soloMaxP (DESIGN A2.7). */
  | { kind: 'followSupport'; behindFront: number; soloMaxP: number }
  /**
   * Cover (A18.17.3): the troop's shield covers itself and its side's ground troops up to `behindLu` behind
   * it (toward its own gate): they take `bp` less from straight shots it stops (the coverage rule,
   * A18.17.4: a source range ≥ 100 lu, a damage type in `stops`, a shot from ahead, a single, pierce or chain
   * hit, not an arc and not `coverPass`; never splash, blasts, call-ins, powers or Last Stand). Applied at
   * pipeline step 4 inside the −35% floor; the largest of Cover, the Shield Wall, the other resists and
   * guard auras applies, never their sum.
   *
   * `hardlight` (signatures drop 3, A18.17.18): an enemy EMP with `hardlightOffMs` switches this Cover off for that
   * long (`UnitState.coverOffUntil`): it holds no shield up and has no `cover` role meanwhile.
   */
  | { kind: 'cover'; behindLu: number; bp: number; stops: DmgType[]; hardlight?: true }
  /**
   * Hardened (A18.17.3): every hit the troop takes is `perHit` weaker (whole HP at level 1, scaled by level
   * like damage), never below 1 HP and never past the −35% floor (the Mail rule). Shatter ignores it.
   */
  | { kind: 'hardened'; perHit: number }
  /**
   * Raider (A18.17.3): enemy ranked troops (a first attack reaching ≥ 100 lu, the A2.7 ranks' line) and
   * support followers never block it, and it never targets them; only enemy melee troops, forts and the
   * base stop it, and it fights only what stops it. `plunderGold`: each of its hits on the enemy base also
   * moves this much whole gold from the enemy to its side (never below zero).
   */
  | { kind: 'raider'; plunderGold?: number }
  /**
   * The Legion's testudo (A18.17.6, queue item 45): when a shot its shields stop (the coverage rule with a
   * roof: arcs and splash up to `maxSplashLu` count too) is aimed at a linked member (another of the card
   * within `linkLu`), the squad closes (`closeMs`, half pace, not yet covered), then stays closed: covered
   * shots deal `bp` less (outside the −35% floor, the one exception: nothing else stacks on it), pace
   * ×`paceBp`, no attack starts. It opens (`openMs`, standing) when an enemy ground unit comes within
   * `openLu` (edge), something is in reach, no covered shot was aimed at the group for `quietMs`, it is
   * alone, or its side falls back; a stun, knockback, drag or pull drops it open at once. No closing for
   * `relockMs` after it opens.
   */
  | {
      kind: 'testudo';
      bp: number;
      stops: DmgType[];
      maxSplashLu: number;
      paceBp: number;
      linkLu: number;
      openLu: number;
      closeMs: number;
      openMs: number;
      quietMs: number;
      relockMs: number;
    }
  /**
   * Backstep (signatures drop 2, A18.17.17): when an enemy melee troop (a first attack shorter than
   * `economy.formation.meleeRangeLu`) comes within `triggerLu` (edge to edge) and the troop has no pending windup,
   * it hops back `hopLu` over `hopMs` on the leap machinery (untargetable by melee during the hop), never past its
   * own gate, at most once per `everyMs`. Each squad member hops on its own.
   */
  | { kind: 'backstep'; triggerLu: number; hopLu: number; hopMs: number; everyMs: number }
  /**
   * Tunnel (signatures drop 2, A18.17.17; the item 8 prototype): a troop spawned while its side's stance is Charge
   * digs in for `digMs` (hittable, cannot act), travels underground at its speed (untargetable by troops, turrets
   * and forts, not blocked, ignored by traps; powers hit it at `powerBp`), surfaces `surfaceLu` in front of the
   * enemy gate with a `telegraphMs` telegraph (hittable, cannot act), then works as its siege rules say. It never
   * burrows twice; spawned on another stance it walks.
   */
  | { kind: 'tunnel'; digMs: number; surfaceLu: number; telegraphMs: number; powerBp: number }
  /**
   * Overrun (signatures drop 2, A18.17.17): enemies up to `maxSize` without Brace do not block the troop (beside
   * the Raider's exception); it keeps walking while it fights, and each enemy it passes takes `trampleBp` of its
   * attack damage once per `everyMs` and loses its windup. Larger or braced enemies, forts and the base stop it.
   */
  | { kind: 'overrun'; maxSize: 'small' | 'medium' | 'large'; trampleBp: number; everyMs: number }
  /**
   * Rampage (signatures drop 2, A18.17.17): each kill by the troop adds a stack, at most `maxStacks`: `perKillBp`
   * more damage (inside the +35% cap) and `targetsPerStack` more targets for its cleave. The kill count is the
   * troop's `kills` (shared later with item 12's Veterans).
   */
  | { kind: 'rampage'; perKillBp: number; maxStacks: number; targetsPerStack: number }
  /**
   * Dive (signatures drop 3, A18.17.18): ready at spawn. On ticks where `tick % 5 === 0` a ready, unstunned diver looks
   * for a point among standing enemy ground troops whose centre lies within `searchLu` of its own: the troop with the
   * most standing troops within `halfLu` (centre to centre, itself included; ties: nearer the diver, then lower id).
   * With at least `minTargets` and its side's lockout over, it locks the point's x (`UnitState.diveAt`), starts its
   * cooldown (`everyMs`) and the side lockout (`sideLockoutMs`), flies to the point over `telegraphMs` and lands there:
   * `damage` × its level as a `bomb` (a splash of radius `halfLu`) or a `strafe` (every troop from x − `halfLu` to
   * x + `halfLu` at full), at most `maxTargets`, from above (it passes every shield). Spoiled if the diver is dead,
   * stunned or under an air-hitting enemy power's running telegraph on the landing tick. `escortLu`: outside a dive it
   * flies at most this far ahead of its side's front-most ground troop.
   */
  | {
      kind: 'dive';
      everyMs: number;
      searchLu: number;
      minTargets: number;
      telegraphMs: number;
      shape: DiveShape;
      halfLu: number;
      damage: number;
      dmgType: DmgType;
      maxTargets: number;
      sideLockoutMs: number;
      escortLu?: number;
    }
  /**
   * The First Cut (the Samurai Age, `item15-samurai-age.md` 4.2): a ready troop's first swing of a fresh engagement on
   * an enemy troop is a cut (windup `drawMs`, × `multBp` / 10,000 on the first-hit path, then it spoils the target's
   * pending windup); a melee hit or a stun on a ready troop spends it; a spent troop sheathes over `sheatheMs` once
   * `readyMs` has passed and no enemy ground troop is within `clearLu` (edge to edge). State: `UnitState.draw`.
   */
  | { kind: 'draw'; readyMs: number; sheatheMs: number; multBp: number; drawMs: number; clearLu: number };

/** A dive's shape (A18.17.18): a splash on the point (`bomb`) or a line through it (`strafe`). */
export type DiveShape = 'bomb' | 'strafe';

/** A unit card (DESIGN A5.1-A5.6). Level scaling applies to HP, damage, heals and shields only (A5.1). */
export interface UnitDef {
  id: CardId;
  kind: 'unit';
  age: AgeId;
  rarity: Rarity;
  role: Role;
  group: RoleGroup;
  cost: number;
  trainMs: number;
  pop: number;
  hp: number;
  speed: number;
  /** Collision widths: small 24, medium 32, large 48, huge 80 lu (DESIGN A2.7). */
  size: 'small' | 'medium' | 'large' | 'huge';
  tags: Tag[];
  /** Only index 0 stops movement (DESIGN A2.7). */
  attacks: AttackDef[];
  abilities: AbilityDef[];
  visualId: VisualId;
  sfx: { spawn: SoundId; die: SoundId };
  nameKey: string;
  descKey: string;
  /** Derived from the counter matrix (DESIGN B4). */
  strongVs: CardId[];
  weakVs: CardId[];
  /** Hidden, non-collectable cards such as the Training Dummy (DESIGN A5.6). */
  hidden?: boolean;
  /**
   * A fort's hidden twin (A16.14.8): the compiler turns every wall, tower and camp `FortDef` into a hidden
   * unit with the same id (`role` and `group` `fort`, speed 0), so every `content.units[card]` lookup
   * resolves. The sim runs the fort rules on units whose card carries this.
   */
  fort?: { kind: Exclude<FortKind, 'trap'> };
  /**
   * A camp's Levy (A16.14.3): a hidden summon cloned from its age's Infantry Common with 40% HP and damage,
   * cost 0 (no pop, no bounty, no power auto-aim value). Always marches; ranks last in every power cap.
   */
  levy?: boolean;
  /** The value AI threat estimates use when `cost` is 0 (a levy: 16% of the Infantry cost). */
  aiValue?: number;
  /**
   * A summoner's hidden summon card (X0 M3): cost 0, hidden, with an `aiValue`. The sim treats it like a
   * levy (no pop, no bounty, always marches, ranks last in every power cap).
   */
  summon?: boolean;
  /**
   * Squad (X0 M1): one train command spawns `count` members on the same tick. Stats are per member; the
   * card's cost and pop are the group's, split evenly (each member pop ÷ count, bounty on cost ÷ count).
   * A squad of 4 (A18.17.6: the Legion, an Epic) needs cost and pop divisible by 4.
   */
  squad?: { count: 2 | 3 | 4 };
  /**
   * The troop's formation role (A18.17.5, queue item 52): formations form by themselves from linked
   * neighbours (`economy.formation.links`). Absent = never a member of a link formation.
   */
  formation?: FormationRole;
  /**
   * The card's signature as players learn it (A18.17.1, A18.17.9): the keyword chip, the "Strong:" and
   * "Weak:" lines and the named counters. Presentation and gates only (stripped from the content hash); the
   * sim never reads it. Absent on content that predates signatures, so screens show no chip or lines.
   */
  signature?: SignatureDef;
  /**
   * A starter card (X0): part of every player's starter kit for its age (the three original Commons and
   * the Anti-heavy Rare). Later Commons are capsule cards with discovery and copies.
   */
  starter?: boolean;
  /**
   * Release gate (default true): false keeps the card in the content (sim, tests, dev tools) but hides it
   * from players and bots everywhere until its art and sounds ship (docs/decisions.md, release gate).
   * The content wave that owns the card flips it to true (or deletes the line) when the art lands.
   */
  released?: boolean;
}

/**
 * The mechanic families (DESIGN A18.17.2): a family is a rule the sim runs; a card's signature is its family
 * with its numbers. Each family has one keyword chip (`kw.<family>.name` and `kw.<family>.rule`) and glyph.
 */
export type SignatureFamily =
  | 'momentum'
  | 'cover'
  | 'hardened'
  | 'shatter'
  | 'shove'
  | 'aimedShot'
  | 'raider'
  | 'warCry'
  | 'siegeRange'
  | 'firingLine'
  | 'testudo'
  | 'burn'
  | 'focus'
  | 'backstep'
  | 'tunnel'
  | 'overrun'
  | 'rampage'
  | 'spotting'
  | 'fuse'
  | 'dive'
  | 'leap'
  | 'ricochet'
  | 'pierce'
  | 'cleave'
  | 'cone'
  | 'lob'
  | 'longRange'
  | 'volley'
  | 'reach'
  | 'snag'
  | 'sunder'
  | 'hook'
  | 'barrier'
  | 'frenzy'
  | 'aura'
  | 'dread'
  | 'heal'
  | 'summon'
  | 'callIn'
  | 'daze'
  | 'emp'
  | 'riders'
  | 'deathBlast'
  | 'squad'
  | 'siege'
  | 'flying'
  /** The First Cut (the Samurai Age, `item15-samurai-age.md` 4.2). */
  | 'draw';

/** A card's signature (A18.17.1): presentation and gates only. String keys follow `card.<id>.strong` and `card.<id>.weak`. */
export interface SignatureDef {
  family: SignatureFamily;
  /** The "Strong:" line (one sentence, i18n). */
  strongKey: string;
  /** The "Weak:" line naming its counter (one sentence, i18n). */
  weakKey: string;
  /** The named counters of the "Weak:" line, same-age card ids (gate G2 checks each against this card). */
  counters: CardId[];
  /**
   * The signature's variant (signatures drop 3, A18.17.18): two cards of one age may share a family only when each
   * carries a different variant; the chip then reads `kw.<family>.<variant>.name` and the integrity test counts the
   * family plus its variant as one signature. Drop 3: Heal `repair` and `mend`, Summon `decoys` and `brood`, Flying
   * `carpet`. Absent = the plain family.
   */
  variant?: string;
  /**
   * Primed (signatures drop 3, A18.17.18): the card's signature cycle waits for enemies to come close, so the sim emits
   * `primed` when it flips between ready and spent and the observation carries `units[].primed` (one helper over the
   * existing timers), and the view shows the shared glint. Absent = not primed.
   */
  primed?: true;
}

/**
 * The fort kinds (DESIGN A16.14.1): the four live kinds, and the Mint (queue item 42, behind the `LIVE_MINT`
 * switch: only the Mint content, `@/content/mint`, holds Mint cards).
 */
export type FortKind = 'wall' | 'tower' | 'camp' | 'trap' | 'mint';

/** The four live fort kinds (every age's roster shape names these; the Mint is counted apart). */
export type BaseFortKind = Exclude<FortKind, 'mint'>;

/**
 * A Mint's payout (queue item 42, `docs/design-history/item42-gold-building.md` addendum A3): from its completion,
 * `goldPerPayout` whole gold every `everyMs`, `payouts` times, then it closes (no bounty). Flat across ages and
 * phases (never doubled in Overdrive, nothing in Siege, no research). A destroyed Mint pays the fort gold bounty
 * and `bountyXpBp` of its cost in XP (0).
 */
export interface MintDef {
  goldPerPayout: number;
  everyMs: number;
  payouts: number;
  bountyXpBp: number;
}

/**
 * How a fort is owned (A16.14.6): `starter` (the 8 walls, granted when the Fort slot unlocks), `unlock`
 * (the Stone Camp, Trap and Tower, granted with the walls), `warPath` (a Bronze-to-Cosmic L4, L6 or L8 first
 * clear, with a Trophy Road fort-set fallback). Never in capsules.
 */
export type FortSource = 'starter' | 'unlock' | 'warPath';

/**
 * A Fort card (DESIGN A16.14): a stationary card placed on a pad. Walls, towers and camps also exist as a
 * hidden twin in `CompiledContent.units` (same id); traps live in `SimState.traps`. HP, damage and trap
 * damage are L1 values, scaled by the placing loadout's multiplier (no card levels, no copies, no Dust).
 */
export interface FortDef {
  id: CardId;
  kind: 'fort';
  age: AgeId;
  rarity: Exclude<Rarity, 'legendary'>;
  fortKind: FortKind;
  source: FortSource;
  /** The Trophy Road node of its fort set (the fallback of a War Path fort, A16.14.6). */
  road?: number;
  /** The War Path level (4, 6 or 8, in the fort's own region) whose first clear grants it. */
  warPathLevel?: number;
  /** X0: the region's side node (`wp.<age>.s1` or `s2`) whose first clear grants it. */
  warPathSide?: 1 | 2;
  /** X0: the region's War Path star milestone (stars earned in the region) that grants it. */
  warPathStars?: number;
  /** Whole gold, flat across ages (Wall 125, Bunker 175, Trap 75, Camp and Tower 150). */
  cost: number;
  /** Pop used while alive, scaffolds included (6; a Trap 3). */
  pop: number;
  /** Max HP at L1 (0 for traps, which cannot be targeted). */
  hp: number;
  /** Collision size: towers medium, walls and camps large, traps none. */
  size: 'medium' | 'large' | null;
  /** Pads the card may use: `home` (walls, towers, traps) or `any` (camps). */
  pads: 'home' | 'any';
  /** A tower's one attack (the age's Ranged Common × 1.5 damage, range clamped by pad). */
  attack?: AttackDef;
  /** A camp: its levy card, first spawn after completion, then every `everyMs` while fewer than `maxAlive` of its levies live. */
  camp?: { spawn: CardId; everyMs: number; firstMs: number; maxAlive: number };
  /**
   * A trap: fires on an enemy ground unit whose centre comes within `triggerLu` (1 s between charges);
   * each charge hits the nearest such unit plus its area (at most `maxTargets`, secondaries 50%).
   */
  trap?: {
    charges: number;
    triggerLu: number;
    betweenMs: number;
    armMs: number;
    lifeMs: number;
    damage: number;
    radius: number;
    maxTargets: number;
    statuses: StatusApply[];
  };
  /** Sandbag Bunker: own ground units within `behindLu` behind it take `rangedTakenBp` less from attacks with range ≥ 100. */
  cover?: { behindLu: number; rangedTakenBp: number };
  /** Hardlight Barrier: `bpPerSec` of max HP per second after `delayMs` without damage, until its decay starts. */
  regen?: { bpPerSec: number; delayMs: number };
  /** A Mint (queue item 42): its payout. Present exactly on `fortKind: 'mint'`. */
  mint?: MintDef;
  visualId: VisualId;
  sfx: { place: SoundId; complete: SoundId; die: SoundId };
  nameKey: string;
  descKey: string;
  /** Per-age class hints (A16.14.1 kind rows). */
  strongVs: CardId[];
  weakVs: CardId[];
  /**
   * Release gate (default true): false keeps the card in the content (sim, tests, dev tools) but hides it
   * from players and bots everywhere until its art and sounds ship (docs/decisions.md, release gate).
   * The content wave that owns the card flips it to true (or deletes the line) when the art lands.
   */
  released?: boolean;
}

/**
 * The fort rules (DESIGN A16.14.2, spec section 13), in table units. Positions are own-frame p (lu from
 * the own gate). Optional in `EconomyRules` so content that predates forts still compiles (no forts).
 */
export interface FortEconomyRules {
  /** Pads, own-frame p in lu: the first `homePads` are Home pads (inside turret cover), the rest Field pads. */
  pads: number[];
  homePads: number;
  /** A pad is illegal while an enemy ground unit's centre is within this many lu. */
  padClearLu: number;
  /** A Field pad needs the own front at rank `fieldFrontRank` at p ≥ pad + this. */
  fieldBehindLu: number;
  fieldFrontRank: number;
  /** At most this many forts alive per side (scaffolds and traps count), camps and towers separately. */
  maxAlive: number;
  maxCamps: number;
  maxTowers: number;
  /** The shared slot recharge after each placement, and the first ready time (ms from match start). */
  rechargeMs: number;
  firstReadyMs: number;
  /** A new fort is a scaffold for this long at `scaffoldHpBp` of its max HP. */
  scaffoldMs: number;
  scaffoldHpBp: number;
  /** Safe pads (AI and Key D): the nearest enemy needs scaffold time + this to arrive. */
  safeMarginMs: number;
  /** Decay: from this long after completion, `decayBpPerSec` of max HP per second; in Siege `siegeDecayBp` (×2 = 2%/s). */
  decayStartMs: number;
  decayBpPerSec: number;
  siegeDecayBp: number;
  /** A decaying fort counts as destroyed by an enemy that hit it within this long. */
  decayCreditMs: number;
  /** Damage taken ×2 in Siege; ×0.5 from other attacks with compiled range ≥ `rangedMinLu`; ×2 structure mod. */
  siegeTakenBp: number;
  rangedTakenBp: number;
  rangedMinLu: number;
  structureBp: number;
  /** Bounty paid for a destroyed fort, bp of its cost (the unit rates). */
  bountyGoldBp: number;
  bountyXpBp: number;
  /** A tower's far reach never passes this own-frame p (= `turretRangeHardCapLu`). */
  towerReachMaxP: number;
  /** Contact rule: up to `contactMax` blocked enemies within `contactLu` behind the blocked front may attack a fort. */
  contactLu: number;
  contactMax: number;
  /** Kind stats from the age baselines (A16.14.3): HP bp of the Heavy Common, tower damage bp of the Ranged Common. */
  wallHpBp: number;
  towerHpBp: number;
  campHpBp: number;
  towerDamageBp: number;
  /** Levies: HP and damage bp of the Infantry Common; `aiValueBp` of its cost. */
  levyHpBp: number;
  levyDamageBp: number;
  levyAiValueBp: number;
}

/** A turret card. No Legendary turrets in v1 (DESIGN A2.8). Turrets are invulnerable and never target bases. */
export interface TurretDef {
  id: CardId;
  kind: 'turret';
  age: AgeId;
  rarity: Exclude<Rarity, 'legendary'>;
  cost: number;
  attack: AttackDef;
  visualId: VisualId;
  nameKey: string;
  descKey: string;
  /** A starter turret (X0): the two original Common turrets of each age. */
  starter?: boolean;
  /**
   * Release gate (default true): false keeps the card in the content (sim, tests, dev tools) but hides it
   * from players and bots everywhere until its art and sounds ship (docs/decisions.md, release gate).
   * The content wave that owns the card flips it to true (or deletes the line) when the art lands.
   */
  released?: boolean;
}

/**
 * Age Power effects (DESIGN A2.9, A5.7). Powers hit units only, never bases, turrets or forts. Every
 * damaging or controlling effect is bounded by `PowerDef.maxTargets` and the screen (A2.9.5).
 */
export type PowerEffect =
  /**
   * Impact i lands at telegraphEnd + floor(i × durationTicks / count) (DESIGN A2.9.6 Barrage sequencing).
   * `hitsGround` defaults to true; false = air only (Flak).
   */
  | {
      kind: 'barrage';
      count: number;
      durationMs: number;
      zone: number;
      damage: number;
      radius: number;
      jitter: number;
      hitsAir: boolean;
      hitsGround?: boolean;
      pattern: 'even' | 'line';
    }
  | { kind: 'sweep'; zone: number; durationMs: number; damage: number; width: number; hitsAir: boolean }
  | {
      kind: 'stampede';
      runners: number;
      spacingMs: number;
      distance: number;
      speed: number;
      damage: number;
      knockback: number;
      maxHitsPerEnemy: number;
    }
  /** Own units: at most `maxTargets` (8) of the caster's frontmost units (A2.9.5). */
  | { kind: 'buffAll'; statuses: StatusApply[]; maxTargets: number }
  | { kind: 'cloud'; width: number; durationMs: number; enemyMissBp: number; allyDamageBp: number }
  | { kind: 'paradrop'; card: CardId; count: number; beyondFront: number; fallbackP: number }
  /**
   * A ground field (A2.9.7): pulse k lands at telegraphEnd + 10k ticks, max(1, durationMs ÷ 500) pulses.
   * Each pulse hits the eligible enemies whose centre is within zone / 2 of the cast centre: damage,
   * then statuses; the first pulse also pulls `pullBp` of the distance to the centre. Hits ground
   * units always and air units when `hitsAir`.
   */
  | { kind: 'field'; zone: number; durationMs: number; hitsAir: boolean; statuses?: StatusApply[]; damagePerPulse?: number; pullBp?: number }
  /** A homing strike on one locked target (A2.9.7): shot i lands at telegraphEnd + i × interval. */
  | { kind: 'strike'; shots: number; intervalMs: number; damage: number; hitsAir: boolean }
  /** Every enemy mount starts no turret attack for `durationMs` (A2.9.7). No damage. */
  | { kind: 'suppress'; durationMs: number };

/** The two typed power slots of an age loadout (DESIGN A2.9.1); index 0 is Home, 1 Field in per-slot arrays. */
export type PowerSlot = 'home' | 'field';

/**
 * Where a power may act (DESIGN A2.9.4): `home` your half, `front` near your army, `anywhere` the whole
 * lane (strikes and drops only), `army` your own units (no aim).
 */
export type PowerReach = 'home' | 'front' | 'anywhere' | 'army' | 'lane';

/** Power families (DESIGN A5.7 role template); each has its own budget (A2.9.6). */
export type PowerFamily =
  | 'bombard'
  | 'sweep'
  | 'snare'
  | 'pull'
  | 'stun'
  | 'flak'
  | 'charge'
  | 'frontBarrage'
  | 'strike'
  | 'suppress'
  | 'rally'
  | 'ward'
  | 'mend'
  | 'cloud'
  | 'drop'
  /** Whole-lane powers (A2.9.4 `lane`, A5.7 H7): a volley (damage) or a signal (damage and a light status). */
  | 'volley'
  | 'signal';

/** Power rarity marks the source and the specialisation, never raw power (A3 sidegrades). */
export type PowerRarity = 'common' | 'rare' | 'epic';

/** How a power is owned (DESIGN A2.9.8): the starter kit, a Trophy Road node, or a War Path first clear. */
export type PowerSource = 'starter' | 'road' | 'warPath';

/** An Age Power (DESIGN A2.9, A5.7). */
export interface PowerDef {
  id: CardId;
  kind: 'power';
  age: AgeId;
  /** The loadout slot this power fits (A2.9.1). */
  slot: PowerSlot;
  reach: PowerReach;
  family: PowerFamily;
  rarity: PowerRarity;
  source: PowerSource;
  /**
   * Trophy Road node that grants it: the node of a Road power, the fallback node of a War Path power
   * (A2.9.8). Absent for starters.
   */
  road?: number;
  /** War Path level (in the power's own region, `age`) whose first clear grants it (A2.9.8). */
  warPathLevel?: number;
  /** X0: the region's side node (`wp.<age>.s1` or `s2`) whose first clear grants it (instead of a level). */
  warPathSide?: 1 | 2;
  /** Whole gold per cast, flat across ages (A2.9.2). */
  cost: number;
  /** Reload after a cast, ms (A2.9.3). */
  reloadMs: number;
  /** Telegraph visible to both sides, ms: 0.5-2.0 s by family (A2.9.6). */
  telegraphMs: number;
  /**
   * The cap (A2.9.5): the most distinct enemy units one cast affects (1-6) for damaging and controlling
   * effects; the most own units for buffs (8) and the cloud's ally bonus (8). Required for barrage,
   * sweep, stampede, field and buffAll.
   */
  maxTargets?: number;
  /** AI value weight of controls and buffs, bp of the affected card cost (A2.9.9). */
  aiValueBp?: number;
  effect: PowerEffect;
  visualId: VisualId;
  sfx: SoundId;
  nameKey: string;
  descKey: string;
  /**
   * Release gate (default true): false keeps the card in the content (sim, tests, dev tools) but hides it
   * from players and bots everywhere until its art and sounds ship (docs/decisions.md, release gate).
   * The content wave that owns the card flips it to true (or deletes the line) when the art lands.
   */
  released?: boolean;
}

/** An age (DESIGN A2.2, A2.4). Base max HP = k × P, the same k in every age (8,000 since the MVP balance pass). `xpToNext` is null in the last age. */
export interface AgeDef {
  id: AgeId;
  index: number;
  /** Age power scale P in bp (DESIGN A2.2). */
  pBp: number;
  baseHp: number;
  xpToNext: number | null;
  paletteId: string;
  baseVisualId: VisualId;
  backdropVisualId: VisualId;
  musicCue: MusicCueId;
}

/**
 * A match format: a window of consecutive ages with its clocks (DESIGN A2.10, A18.3.4). Null timers
 * mean "none" (Tutorial). `xpToNextOverride` holds the thresholds by position in the window (A18.3.2).
 */
export interface FormatDef {
  id: FormatId;
  /** The family (rewards, labels): tutorial, short (3 ages), standard (5), full (7) or a shorter window. */
  kind?: FormatKind;
  ages: AgeId[];
  overdriveMs: number | null;
  siegeMs: number | null;
  finalBellMs: number | null;
  /** Retreat opens this long after the start (A2.10: 0 since 2026-10-07, open at once); null = no Retreat (tutorial). */
  retreatAfterMs: number | null;
  /** XP to leave each position of the window (A18.3.2: 700, 1,250, 1,350, ...; tutorial 610 / 580 / 390 / 900). */
  xpToNextOverride?: number[];
  /**
   * Last Base Standing (A2.10.1): the Siege steps of a war with no Final Bell, in time order. The first
   * entry is Siege I and starts at `siegeMs`; `finalBellMs` is then null. In a format with steps the
   * symmetric Siege decay is off, and base and turret damage in Siege read the current step's values.
   * A step with `crumbleBpPerSec` > 0 runs the Crumble rope. Short, Medium and Long War carry steps too
   * (the Siege rope, A2.10.2): the first is at `siegeMs` and their Final Bell stays. Absent in every
   * other timed window.
   */
  escalation?: EscalationStep[];
  /**
   * The latest end of a format with escalation (A2.10.1): by this time a base has fallen, whatever the
   * players do (derived from the steps by a content test; the online relay caps a room at this + 2 min).
   */
  endByMs?: number;
}

/** One Siege step of Last Base Standing (A2.10.1). Multipliers in bp (10,000 = ×1). */
export interface EscalationStep {
  atMs: number;
  /** Base damage from attacks in this step (Siege I 20,000 = ×2, as `economy.siege.baseDamageBp`). */
  baseDamageBp: number;
  /** Turret and field tower damage in this step (Siege I 5,000 = ×0.5). */
  turretDamageBp: number;
  /** The Crumble rope: bp of base max HP per second on the side whose half holds the fight (0 = none). */
  crumbleBpPerSec: number;
}

/**
 * Ranks (DESIGN A2.7, owner request 2026-10-07: ranged units keep a little behind the melee, long range
 * further back, never so far that they stop contributing). A ground unit whose first attack reaches less
 * than `meleeRangeLu` is melee and forms the front; a ranged one (first attack ≥ `meleeRangeLu`, not air,
 * not a support follower, not a levy, not an armored vehicle without a minimum range) keeps its place
 * behind its side's frontmost melee unit and never advances past it; a Long range unit also closes up to it
 * between shots. Shares in bp, distances in lu.
 */
export interface FormationRules {
  /** First-attack range below which a ground unit is melee and forms the front (100: the A2.7 "range ≥ 100" line). */
  meleeRangeLu: number;
  /** A ranged unit's place behind the melee front, as a share of its first attack's range (bp). */
  rangedGapBp: number;
  /** The same for a unit whose first attack has a minimum range (the Long range trait, artillery): further back (bp). */
  longGapBp: number;
  /** Per-unit variation of the place, ± this share of it, fixed by the unit's id (bp), so lines never look drilled. */
  jitterBp: number;
  /**
   * A ranked unit with a target in range that stands more than this behind its place steps up between
   * shots (lu; 0 = never): `rangedCloseUpLu` for ranged units, `longCloseUpLu` for a first attack with a
   * minimum range.
   */
  rangedCloseUpLu: number;
  longCloseUpLu: number;
  /**
   * Formations by link (DESIGN A18.17.5, queue item 52). Absent = no link formation forms (content that
   * predates signatures plays as before); an absent formation entry is switched off (drop 1 builds the
   * Firing Line and the Square and switches them on in drop 2).
   */
  links?: FormationLinkRules;
}

/**
 * The formation pass (A18.17.5): once per side per tick (B3 step 6), over the side's ground file sorted by
 * progress, two troops are linked when they are neighbours in the file and their centres are at most
 * `linkLu` apart (alive, not stunned, not leaping). A troop belongs to at most one formation (priority as
 * {@link FormationKind}); the bonus never grows with size. Every bonus stays inside the A18.2 caps.
 * Distances in lu, shares in bp, times in ms.
 */
export interface FormationLinkRules {
  /** Two neighbours in the file are linked when their centres are at most this far apart (48). */
  linkLu: number;
  /** Shield Wall: `min`+ linked Cover troops; their cover reaches `behindLu` and stops `bp` (2, 100 lu, 3,500). */
  shieldWall?: { min: number; behindLu: number; bp: number };
  /** Phalanx: a Reach troop linked directly behind a Cover or Shove troop deals `damageBp` more (2,500). */
  phalanx?: { damageBp: number };
  /**
   * Wedge: `min`+ linked Momentum troops, all charging: a charge hit also hits the enemy directly behind its
   * target for `behindBp` of the hit (5,000) and knocks back `extraKnockbackLu` further (20).
   */
  wedge?: { min: number; behindBp: number; extraKnockbackLu: number };
  /** Pack: `min`+ linked beasts move and attack `speedBp` and `attackSpeedBp` faster (3, 1,500, 1,500). */
  pack?: { min: number; speedBp: number; attackSpeedBp: number };
  /**
   * Firing Line: `min`+ linked troops of one `line` card, shooting: `damageBp` more (2,000); its front member
   * kneels and takes `kneelBp` less from straight shots (2,000, the coverage rule with no damage-type limit).
   */
  firingLine?: { min: number; damageBp: number; kneelBp: number };
  /**
   * Square: a Firing Line (or `min`+ linked `line` troops of one card) with an enemy charging or leaping troop
   * within `triggerLu`: Brace, and `vsChargeBp` more against charging or leaping troops (5,000), but attack
   * intervals ×`fireRateBp` slower and pace ×`speedBp` (5,000 each); it ends `holdMs` after the last threat.
   */
  square?: { min: number; triggerLu: number; holdMs: number; vsChargeBp: number; fireRateBp: number; speedBp: number };
  /**
   * The grace (F1, 2026-12-23): a member whose link condition fails keeps its formation, bonus and glyph for
   * `graceMs` after the last tick it qualified, and leaves (`unformed`) only if it has not qualified again by then; a
   * member that dies, is stunned or leaps leaves at once. Absent = 0, a formation ends the tick it breaks.
   */
  graceMs?: number;
}

/**
 * All in-battle economy and rule constants (DESIGN A2.3 gold, A2.4 XP, A2.7 combat, A2.8 turrets,
 * A2.9 powers, A2.10 phases, A2.11 Last Stand). Percentages are bp; see B3 for integer units.
 */
export interface EconomyRules {
  startGold: number;
  passiveGoldPerSec: number;
  passiveXpPerSec: number;
  mountCosts: number[];
  bountyGoldBp: number;
  bountyXpBp: number;
  powerKillGoldBp: number;
  powerKillXpBp: number;
  ownLossXpBp: number;
  underdogBp: number;
  baseDamageXpPerPct: number;
  xpCapBp: number;
  popCap: number;
  popByGroup: Record<RoleGroup, number>;
  queueMax: number;
  legendaryLimit: number;
  sellRefundBp: number;
  /** Range cap on a turret card, lu from the own gate (A2.8: 480). */
  turretRangeCap: number;
  /** Hard cap on turret range with research, relics and modifiers, lu from the own gate (A18.2: 560). */
  turretRangeHardCapLu: number;
  turretBuildMs: number;
  turretSellMs: number;
  ascendMs: number;
  evolveHealBp: number;
  vanguardCount: number;
  /** Each power slot's progress at an evolve becomes min(progress, this) (A2.9.3: 7,500). */
  powerCarryCapBp: number;
  overchargeXp: number;
  overchargeBp: number;
  /** `powerBp` scales power reload in Overdrive and Siege (A2.9.3: 10,000, no bonus; a lever). */
  overdrive: { baseGoldBp: number; xpBp: number; powerBp: number };
  /** Age Power rules and data levers (DESIGN A2.9.3-A2.9.6). */
  power: PowerEconomyRules;
  /** The Fort class (DESIGN A16.14); absent in content that predates forts (no fort can be placed). */
  fort?: FortEconomyRules;
  /**
   * Siege (A2.10). `moveSpeedBp` is the forced march (A17.3: unit movement ×1.2 while in Siege);
   * `gateCrowdLu` the siege crowd (A16.4 step 2): in Siege a unit may stand level with the ally ahead of it
   * once that ally is within this distance of the enemy gate, so an army at the gate hits the base with
   * every unit instead of queuing in single file (0 = off).
   */
  siege: {
    turretDamageBp: number;
    baseDamageBp: number;
    decayBpPerSec: number;
    moveSpeedBp: number;
    gateCrowdLu: number;
    /**
     * The Crumble rope's dead band (A2.10.1: 40 lu): when the two fronts are within this distance both
     * sides crumble; otherwise only the side behind. Absent in content that predates Last Base Standing.
     */
    ropeDeadBandLu?: number;
  };
  /**
   * The falling gate (A16.4 stall fix, A17 step 1): in Overdrive and Siege, a unit killed by an enemy
   * unit, turret or ability within `lu` of its own gate costs its base `hpBp` of the unit's max HP (as
   * base damage from the killer: Siege's base damage applies and the killer earns base-damage XP).
   * Spawn-camping a beaten side ends the match instead of feeding it bounties. Missing or `lu` 0 = off.
   */
  gateFall?: { lu: number; hpBp: number };
  /**
   * The open gate (A16.4 stall fix, A17 step 1): while a side has no living ground unit within
   * `clearLu` of its own gate, attackers close up at that gate as in the siege crowd
   * (`siege.gateCrowdLu`) in every phase, so an unopposed army hits the base with every unit.
   * Missing or 0 = off.
   */
  openGateLu?: number;
  /** Burn (signatures drop 2, A18.17.17): heals and regen on a burning troop are scaled by `healBp` (5,000). */
  burn?: { healBp: number };
  /**
   * Spotting (signatures drop 2, A18.17.17): a troop whose first attack has a `minRange` (Long range and siege
   * range) may target and fire at an enemy carrying one of the `marks` statuses up to `extraLu` beyond its range.
   * Absent = no spotting.
   */
  spotting?: { extraLu: number; marks: StatusKind[] };
  /**
   * Ranks (A2.7 formation, SIM_VERSION 8.0.0): ranged units keep their place behind the melee front.
   * Missing = off (content that predates it plays as before).
   */
  formation?: FormationRules;
  /** Unit walking speed multiplier applied once at compile time (A17.2: 12,500 = ×1.25). */
  marchSpeedBp: number;
  /** Units per side that may fight side by side at the front before the single file starts (A2.7; A16.4 L4: 3). */
  frontWidth: number;
  lastStand: { thresholdBp: number; autoBp: number; radius: number; damagePerP: number; knockback: number; chargeMs: number };
  spawnP: number;
  holdLine: number;
  holdRetreatSpeedBp: number;
  leash: number;
  spacingBp: number;
  retargetMs: number;
  retargetCloserLu: number;
  rangedSelfDefenseLu: number;
  /**
   * Engagement freshness (A18.4.2): a unit is fresh after this long with no target in range; a fresh
   * unit's next hit is the first hit of an engagement (4,000 from A18; 2,000 before, "without attacking").
   */
  firstHitIdleMs: number;
  /** A stance change is accepted at most once per this long (A18.4.2: 0 since 2026-10-07, no cooldown; 3,000 before). */
  stanceCooldownMs: number;
  /** The Hold flag (A18.4.2): default p, allowed range [min, max] in lu, snap step, flag move cooldown. */
  holdFlag: { minP: number; maxP: number; snapLu: number; moveCooldownMs: number };
  /** Fall back (A18.4.2): units with no target walk back to this p (lu) and hold there. */
  fallbackP: number;
  /**
   * Hard stacking caps (A18.2 rule 4), all sources summed in bp: damage dealt, damage taken (a floor:
   * no unit takes less than 100% − `takenBp` of a hit), max HP, attack speed, move speed, unit range (lu).
   */
  statCaps: { damageBp: number; takenBp: number; hpBp: number; attackSpeedBp: number; speedBp: number; rangeLu: number };
  sizes: Record<'small' | 'medium' | 'large' | 'huge', number>;
  knockbackResistBp: Record<'small' | 'medium' | 'large' | 'huge', number>;
  areaSecondaryBp: number;
  areaMaxTargets: number;
  healLegendaryBp: number;
  legendaryPowerDamageBp: number;
  /** The lane clamp of every power aim, p in lu (A2.1: [150, 1,850]). */
  powerZoneClamp: [number, number];
  emoteCooldownMs: number;
  drawGapBp: number;
  levelStepBp: number;
  maxLevel: number;
}

/** Age Power rules and data levers (DESIGN A2.9.3-A2.9.6, A2.9.12 levers). Positions in lu. */
export interface PowerEconomyRules {
  /** Every slot's progress at match start, bp (2,500). */
  startBp: number;
  /** Reload of an empty slot, which still accrues and carries (40,000 ms). */
  emptyReloadMs: number;
  /** The Home line: Home powers touch only enemies with own-frame p ≤ this (1,000, inclusive). */
  homeLineP: number;
  /** Front reach beyond the front F (150). */
  frontReachLu: number;
  /** F never counts below this for Front reach (480, the turret cover edge). */
  frontFloorP: number;
  /** F is the p of the `frontRank`-th frontmost trained ground unit (1; lever 2). */
  frontRank: number;
  /** A manual strike picks among eligible enemies within this of the aim (80). */
  strikePickLu: number;
  /** Epics take this share of strike damage (5,000). */
  strikeEpicBp: number;
  /** Legendaries take this share of a power's stun, snare, slow and mark duration and pull distance (5,000). */
  legendaryControlBp: number;
  /** Optional shared lockout after a cast, ms (0 = off; a lever). */
  lockMs: number;
}

/** Roles with a Troops class (every role but the fort twins, A16.14.5). */
export type ResearchRole = Exclude<Role, 'fort'>;

/** The four War Council tracks (DESIGN A18.5). */
export type ResearchTrack = 'troops' | 'defences' | 'economy' | 'command';

/**
 * A Troops research line (DESIGN A18.5.2): bought per class; Epics and Legendaries count in their base
 * role's class (`ResearchRules.classOfRole`). Air and Underground lines join with their classes (A18.9).
 */
export type ResearchClass = 'infantry' | 'ranged' | 'heavy' | 'antiArmor' | 'support';

/**
 * What a research pick does (DESIGN A18.5.2-A18.5.5). Unit effects apply to own units of the pick's
 * class spawned after it completes, never to units already on the lane (A18.2 rule 2); turret, economy
 * and command effects apply at once. All sums are clamped to `economy.statCaps` (A18.2 rule 4).
 */
export type ResearchEffect =
  /** A unit stat in bp: damage dealt, max HP, move speed, attack speed, or heals and shields given. */
  | { kind: 'unitStat'; stat: 'damage' | 'hp' | 'speed' | 'attackSpeed' | 'heal'; bp: number }
  /** Unit attack range (ranged attacks only), lu. */
  | { kind: 'unitRange'; lu: number }
  /** Extra damage against targets with any of these tags (Hunters: armored). */
  | { kind: 'damageVs'; tags: Tag[]; bp: number }
  /** Mail: each hit taken −N flat, N = `ofInfantryDamageBp` of the unit's age's Infantry Common L1 damage; a hit never drops below 1. */
  | { kind: 'mail'; ofInfantryDamageBp: number }
  /** Less damage taken from attacks with range ≥ `minSourceRange` lu (Shield Wall, as the `resist` ability). */
  | { kind: 'resist'; minSourceRange: number; bp: number }
  /** Less damage taken from units of a class (Plating, Skirmish: Infantry). */
  | { kind: 'takenFrom'; from: ResearchClass; bp: number }
  /** First hit of each engagement (A18.4.2 freshness): +bp damage and knockback (lu); `whileHolding` only in Hold. */
  | { kind: 'firstHit'; bp: number; knockback: number; whileHolding?: boolean }
  /** An aura on allies within `radius` lu (never stacking with itself): attack speed or less damage taken; `behindOnly` = allies behind the source. */
  | { kind: 'aura'; radius: number; stat: 'attackSpeed' | 'guard'; bp: number; behindOnly?: boolean }
  /** Own turrets, at once: range (lu, hard cap `turretRangeHardCapLu`), attack speed or damage (bp). */
  | { kind: 'turret'; stat: 'range' | 'attackSpeed' | 'damage'; value: number }
  /** Modernise price × `priceBp` and build time `buildMs` (Engineers). */
  | { kind: 'modernise'; priceBp: number; buildMs: number }
  /** Fort scaffolds complete in `ms` instead of `economy.fort.scaffoldMs` (Engineers, A16.14.5). */
  | { kind: 'fortScaffold'; ms: number }
  /** Economy income, milli-gold per second; never doubled by Overdrive (A18.5.4). */
  | { kind: 'income'; milliGoldPerSec: number }
  /** Kill bounty: `addBp` to the bounty rate, or ×(1 + `bonusBp`) for kills made in your own half (p ≤ L / 2). */
  | { kind: 'bounty'; addBp: number; bonusBp: number; ownHalfOnly: boolean }
  /** Age Power reload rate +bp (Signal Fires; rate bonuses add, A2.9.3). */
  | { kind: 'powerReload'; bp: number }
  /** Age Power price −bp (Quartermasters, v1.1; cost modifiers multiply, A2.9.2). */
  | { kind: 'powerCost'; bp: number }
  /**
   * War Horns: while Charging, own ground units +`chargeSpeedBp` speed; while Holding with the flag at
   * p ≤ `flagMaxP`, own units within `nearLu` of the flag deal +`holdDamageBp` damage.
   */
  | { kind: 'warHorns'; chargeSpeedBp: number; holdDamageBp: number; flagMaxP: number; nearLu: number }
  | UpgradePathEffect;

/**
 * War Council III effect kinds (queue item 12, `docs/design-history/item12-upgrade-paths.md` addendum A.4). Only the
 * `upgradePaths` overlay (`src/content/upgradePaths.ts`, off in the live game) uses them; the sim acts on each only
 * when a pick carries it, so content without them plays as before.
 */
export type UpgradePathEffect =
  /** A second tag bonus kept apart from `damageVs` (Tank Killers: mech, beside Hunters' armored). */
  | { kind: 'damageVs2'; tags: Tag[]; bp: number }
  /** Veterans: +`perKillBp` damage per kill of the unit's own attacks, up to `maxStacks` (inside the cap). */
  | { kind: 'veteran'; perKillBp: number; maxStacks: number }
  /** Phalanx: the unit braces (A2.7 Brace: full knockback resist, ignores first-hit bonuses). */
  | { kind: 'brace' }
  /** Juggernaut: knockback never moves the unit. */
  | { kind: 'kbImmune' }
  /** Fire Arrows: each hit of a ranged attack burns for `durationMs` at `magnitudeBp` of the hit per second. */
  | { kind: 'burn'; magnitudeBp: number; durationMs: number }
  /** Pierce: a ranged hit also hits the nearest enemy within `radius` lu behind its target for `bp` of it. */
  | { kind: 'pierce'; radius: number; bp: number }
  /** Breaker: +bp damage to bases and forts. */
  | { kind: 'vsStructures'; bp: number }
  /** Miracle: once per age per side, the first own unit to fall within `radius` lu of a carrier stands up at `hpBp`. */
  | { kind: 'revive'; radius: number; hpBp: number }
  /** Banners: the radius of research auras (War Drums, Rally, Bulwark) +bp. */
  | { kind: 'auraRadius'; bp: number }
  /** Thick and Keep Walls: base max HP +bp (current HP raised by the same amount; kept through evolves). */
  | { kind: 'baseHp'; bp: number }
  /** Sally Port: trained units spawn `spawnLu` further forward; the Hold flag's near end becomes `holdMinLu`. */
  | { kind: 'sallyPort'; spawnLu: number; holdMinLu: number }
  /** Bastion: while the base is at or below `belowBp`, units trained deal +`damageBp` (fixed at spawn). */
  | { kind: 'spawnBuffBelow'; belowBp: number; damageBp: number }
  /** Guildhall: the training queue holds `delta` units more (negative: fewer). */
  | { kind: 'queue'; delta: number }
  /** Levy: units of this rarity cost −bp; with an `income` effect of its own for the upkeep. */
  | { kind: 'unitCost'; rarity: Rarity; bp: number }
  /** Passive income change, milli-gold per second; may be negative (Levy's upkeep). Never Overdrive-doubled. */
  | { kind: 'upkeep'; milliGoldPerSec: number }
  /** Standing Orders: stuns, snares, slows and marks of the side's powers last +bp longer. */
  | { kind: 'powerControl'; bp: number }
  /** Master Gunners: the side's power damage +bp. */
  | { kind: 'powerDamage'; bp: number }
  /** Last Stand Drill: Last Stand arms at `thresholdBp` base HP and hits +`damageBp`. */
  | { kind: 'lastStandDrill'; thresholdBp: number; damageBp: number };

/**
 * One branch of a turret path's rank III (item 12 prototype): Heavy Shot appends a type mod against `tags`
 * (outside the damage cap, after the attack's own mods); Tar Shot snares on every hit.
 */
export interface TurretBranchDef {
  /** Stable id, e.g. `heavy_shot`. */
  id: string;
  vsTags?: Tag[];
  vsModBp?: number;
  /** Snare on hit (move and attack speed), bp and ms; Legendaries keep `legendaryBp` of the duration. */
  snare?: { bp: number; durationMs: number; legendaryBp: number };
  nameKey: string;
  descKey: string;
  visualId?: VisualId;
}

/**
 * The turret path (queue item 12, addendum A.4): every turret on a mount ranks I-III, bought instantly with a refit
 * pause; rank III is a choice of two branches. Ranks open on the War Council's window table.
 */
export interface TurretPathRules {
  /** Gold per rank, index 0 = rank I. */
  cost: number[];
  /** The refit after a rank: no firing, ms. */
  refitMs: number;
  /** Rank I Reinforced: turret damage +bp (inside the cap). */
  damageBp: number;
  /** Rank II Drilled Crew: fire rate +bp (inside the cap). */
  attackSpeedBp: number;
  /** Rank III: pick one. */
  branches: [TurretBranchDef, TurretBranchDef];
  /** Sell refunds this share of what the ranks cost. */
  sellRefundBp: number;
  rankNameKeys: [string, string];
  rankDescKeys: [string, string];
  /**
   * Bot options for the owner's gate 2 choice (addendum A.7, phase 4): read only by the AI, never by the sim. Absent
   * in the prototype's default overlay, so the bots play as phase 2 built them.
   */
  bot?: TurretPathBotOptions;
}

/** The two gate 2 proposals (addendum A.7), each a number the AI reads; both off when absent. */
export interface TurretPathBotOptions {
  /**
   * (a) Rank in calm moments: with no enemy on the bot's half, a turret rank scores this, × f_spare of the gold left
   * after the bot's saving goal (A7.2), whatever the turret weight says.
   */
  calmRankBp?: number;
  /** (b) The tier's gap between research starts (A18.5.8 `researchGapTicks`) is this share of the table's, bp. */
  researchGapBp?: number;
}

/** How the AI reads a pick (A18.5.8 tiers II-IV pick by hint; higher tiers score counters). */
export type ResearchAiHint = 'opener' | 'vsSwarm' | 'vsHeavy' | 'vsRanged' | 'defend' | 'push' | 'busy' | 'quiet' | 'power';

/** One research pick: 1 of 2 at a rank of a track (and class line for Troops) (DESIGN A18.5). */
export interface ResearchPickDef {
  /** Stable id, e.g. `economy.granary`, `troops.infantry.mail`. */
  id: string;
  track: ResearchTrack;
  /** The class line for Troops; null for the other tracks. */
  group: ResearchClass | null;
  rank: 1 | 2 | 3;
  /** 0 = pick A, 1 = pick B; the two picks of a rank exclude each other. */
  pick: 0 | 1;
  effects: ResearchEffect[];
  aiHint: ResearchAiHint;
  /**
   * Badge art (A18.5.7; per-age looks later through the manifest). Optional until WP4 draws the
   * Council badges (docs/requests/wp4-council-badges.md): Troops picks use their class icon, the
   * others have none yet and the HUD shows the track's own mark.
   */
  visualId?: VisualId;
  nameKey: string;
  descKey: string;
}

/** The War Council tables (DESIGN A18.5.1): picks, prices, times and the rules around them. */
export interface ResearchRules {
  picks: ResearchPickDef[];
  /** Gold per rank (index 0 = rank I) per track. */
  cost: Record<ResearchTrack, number[]>;
  /** Research time per rank, ms (10 / 14 / 18 s). */
  timeMs: number[];
  /** Cancel refunds this share of the price paid (75%). */
  cancelRefundBp: number;
  /** −20% for a side behind in age position or 20+ points of base HP when it starts research. */
  underdog: { discountBp: number; baseGapBp: number };
  /**
   * Window position (0-based) at which each rank unlocks, by window length (key: length as a string);
   * a missing rank never unlocks in that window (A18.5.1 table). Lengths without a row use the longest
   * row not longer than them.
   */
  unlockAt: Record<string, number[]>;
  /**
   * The Troops class of each card role (Epics and Legendaries count in their base role's class). Fort twins
   * (`fort`) have no class: no research of any track touches forts or towers (A16.14.5).
   */
  classOfRole: Record<ResearchRole, ResearchClass>;
}

/** A skin (DESIGN A5.8). Target is a card or a base (`base.<age>`); visual lives in the manifest (B5). */
export interface SkinDef {
  id: SkinId;
  target: CardId | `base.${AgeId}`;
  rarity: SkinRarity;
  visualId: VisualId;
  inCratePool: boolean;
  craftable: boolean;
  sfxOverrides?: Record<string, SoundId>;
  nameKey: string;
  /** Release gate (default true), as on cards; a skin of an unreleased card is unreleased too. */
  released?: boolean;
}

/** Durations precompiled to 50 ms ticks: `max(1, round(ms / 50))` (DESIGN B3, B4 Compilation). */
export interface CompiledTicks {
  ascend: number;
  turretBuild: number;
  turretSell: number;
  stanceCooldown: number;
  retarget: number;
  healPulse: number;
  firstHitIdle: number;
  lastStandCharge: number;
}

/**
 * The frozen, compiled content bundle (DESIGN B4 Compilation). `hash` is FNV-1a over canonical JSON
 * and is stamped into every replay (B3).
 *
 * The meta tables (`rarities`, `capsules`, `arenas`, ...) are `unknown` here; their concrete types live
 * in `src/content/*.ts` (WP1), because `contracts` may not import `content` (DESIGN B2).
 */
export interface CompiledContent {
  hash: string;
  ages: Record<AgeId, AgeDef>;
  formats: Record<FormatId, FormatDef>;
  economy: EconomyRules;
  units: Record<CardId, UnitDef>;
  turrets: Record<CardId, TurretDef>;
  powers: Record<CardId, PowerDef>;
  /**
   * Fort cards (DESIGN A16.14): walls, towers, camps and traps. Walls, towers and camps also have a hidden
   * twin in `units` under the same id. Content that predates forts has an empty record.
   */
  forts: Record<CardId, FortDef>;
  skins: Record<SkinId, SkinDef>;
  /** The War Council (DESIGN A18.5). */
  research: ResearchRules;
  /** Turret paths (queue item 12 prototype): only in the `upgradePaths` overlay; absent = no turret ranks. */
  turretPaths?: TurretPathRules;
  rarities: unknown;
  capsules: unknown;
  arenas: unknown;
  trophyRoad: unknown;
  generals: unknown;
  names: unknown;
  quests: unknown;
  dailyModifiers: unknown;
  /** Concrete types in content/*.ts. */
  cosmetics: unknown;
  /** Counter matrix M[a][b] (DESIGN B4 Counter matrix). */
  counters: Record<CardId, Record<CardId, number>>;
  ticks: CompiledTicks;
}
