/**
 * Simulation events (DESIGN B15 `events.ts`).
 *
 * `sim.step()` returns the events of that tick. The render event mapper (DESIGN B6) turns them into
 * clips, feel and sound; `sim/stats.ts` reduces them to `MatchStats` (DESIGN B3 Match stats).
 * Views must never need anything beyond events and read-only state to animate (DESIGN B5: the sim owns timing).
 */
import type { AbilityDef, DiveShape, FormationKind, PowerSlot, StatusKind } from './content';
import type { Command, LeadDir, StanceMode } from './commands';
import type { AgeId, CardId, DmgType, EmoteId, Side, VisualId } from './ids';
import type { TestudoPhase, TunnelPhase } from './sim';

/** What dealt the killing blow; decides bounty rules (DESIGN A2.3, A2.4). */
export type KillerKind = 'unit' | 'turret' | 'power' | 'lastStand' | 'ability' | 'decay';

/**
 * What stopped a shot (DESIGN A18.17.4): a Cover troop's own shield, the Shield Wall, a kneeling Firing
 * Line front, or the Legion's closed shell.
 */
export type GlanceKind = 'cover' | 'shieldWall' | 'kneel' | 'testudo';

type EventBody =
  /** `from`: the camp that sent a levy (A16.14.3). */
  | { e: 'unitSpawned'; id: number; side: Side; card: CardId; x: number; summoned: boolean; level: number; from?: number; summoner?: number }
  /**
   * The view time-scales the attack clip so `impactAt` lands after `windupTicks` (DESIGN B5). Signatures
   * (A18.17.3): `charge` marks a Momentum charge hit (the heavy impact), `shove` a shove swing (the heavier
   * attack variant); both are absent otherwise. Drop 2 (A18.17.17): `focus` is a Focus attack's step count on this
   * swing (1 on the first hit on a target), absent on attacks without focus. `draw` (the Samurai Age, item 15): the swing
   * is a First Cut.
   */
  | { e: 'attackStarted'; id: number; targetId: number; windupTicks: number; attackIndex: number; charge?: true; shove?: true; focus?: number; strike?: true; draw?: true }
  /** `spotted` (signatures drop 2, A18.17.17): a Spotting shot at a marked enemy beyond the shooter's own range. */
  | { e: 'projectileFired'; pid: number; from: number; targetId: number; toX: number; travelTicks: number; visualId: VisualId; spotted?: true }
  | {
      e: 'hit';
      targetId: number;
      sourceId: number;
      sourceCard: CardId;
      castId: number | null;
      sourceKind: KillerKind;
      damage: number;
      shieldAbsorbed: number;
      heavy: boolean;
      modBp: number;
      x: number;
      dmgType: DmgType;
      /** A Burn tick (signatures drop 2, A18.17.17): the damage of a burning status, credited to its source. */
      burn?: true;
      /** A First Cut landed (the Samurai Age, item 15); its spoil reports as Shove's `knockback { spoiled: true }`. */
      draw?: true;
    }
  | { e: 'healed'; id: number; amount: number }
  | { e: 'statusApplied'; id: number; kind: StatusKind; ms: number; frozen: boolean }
  /**
   * `spoiled` (F1, 2026-12-23): a shove's stagger cancelled the target's pending windup, so that swing or aim is lost
   * (the view's tell for Stagger). Absent on every other knock, and on a shove that caught no windup.
   */
  | { e: 'knockback'; id: number; fromX: number; toX: number; spoiled?: true }
  | { e: 'abilityUsed'; id: number; ability: AbilityDef['kind']; x: number }
  | {
      e: 'died';
      id: number;
      side: Side;
      card: CardId;
      killerId: number | null;
      killerCard: CardId | null;
      killerKind: KillerKind | null;
      killerSide: Side | null;
      bountyGold: number;
      bountyXp: number;
      x: number;
    }
  | { e: 'turretBuildStart' | 'turretBuilt' | 'turretSold' | 'turretReplaced'; side: Side; mount: number; card: CardId }
  | { e: 'turretFired'; side: Side; mount: number; targetId: number }
  /** Queue item 12 prototype: a turret reached `rank` on its path (`branch` 0 / 1 at rank III, −1 before). */
  | { e: 'turretRanked'; side: Side; mount: number; rank: number; branch: number; cost: number }
  /** Queue item 12 prototype, Miracle: a fallen unit stood up again at `hp` (centi). */
  | { e: 'revived'; id: number; hp: number }
  | { e: 'baseDamaged'; side: Side; sourceId: number | null; damage: number; hp: number; maxHp: number }
  | { e: 'goldEarned'; side: Side; amount: number; reason: 'bounty' | 'passive' | 'mint'; x?: number }
  | { e: 'xpEarned'; side: Side; amount: number; reason: 'passive' | 'kill' | 'loss' | 'base' }
  | { e: 'queueChanged'; side: Side }
  /** Queue conversion on evolve (DESIGN A2.4). */
  | { e: 'queueConverted'; side: Side; from: CardId; to: CardId }
  | { e: 'mountBought'; side: Side; mount: number }
  /** The base's economy level rose (an Economy research pick completed; A18.5.4 replaced the Treasury). */
  | { e: 'treasuryUp'; side: Side; level: number }
  /** War Council (A18.5.1): `pick` is the pick id; public to both sides. */
  | { e: 'researchStarted'; side: Side; pick: string; cost: number; endTick: number }
  | { e: 'researchDone'; side: Side; pick: string }
  | { e: 'researchCancelled'; side: Side; pick: string; refund: number }
  /** Ascension start and end (DESIGN A2.4). */
  | { e: 'ascendStart' | 'ageUp'; side: Side; age: AgeId }
  /** A slot with an equipped power finished reloading (A2.9.3). */
  | { e: 'powerReady'; side: Side; slot: PowerSlot }
  /**
   * A cast was accepted and paid (A2.9.7); the telegraph, visible to both sides, lasts `telegraphMs`.
   * `x` and the zone width `zone` are in milli-lu, like every sim position (B3); `cost` is the whole gold
   * paid (the effective cost); `targetId` is a strike's locked unit, −1 otherwise.
   */
  | {
      e: 'powerTelegraph';
      side: Side;
      slot: PowerSlot;
      power: CardId;
      castId: number;
      x: number;
      zone: number;
      cost: number;
      targetId: number;
      telegraphMs: number;
    }
  | { e: 'powerImpact'; side: Side; power: CardId; castId: number; x: number; index: number }
  /** Suppress (A2.9.7): `side`'s mount starts no turret attack until `untilTick`. */
  | { e: 'turretSilenced'; side: Side; mount: number; untilTick: number }
  /**
   * Forts (DESIGN A16.14). `fortPlaced`: a scaffold (or an unarmed trap) went up on own pad `pad`; `x` in
   * milli-lu, `cost` whole gold. `fortBuilt`: the scaffold completed. `fortDecayed`: it crumbled away;
   * `creditedTo` is the enemy side paid the bounty (an enemy hit it in the last 3 s), absent otherwise.
   * A destroyed fort emits `died` like a unit. `towerSilenced`: Suppress jammed a field tower.
   */
  | { e: 'fortPlaced'; side: Side; id: number; card: CardId; pad: number; x: number; cost: number }
  | { e: 'fortBuilt'; id: number }
  | { e: 'fortDecayed'; id: number; creditedTo?: Side }
  /** A Mint paid its last payout and closed (queue item 42): removed with no bounty; `died` follows. */
  | { e: 'fortEmptied'; id: number }
  | { e: 'trapArmed'; id: number }
  | { e: 'trapTriggered'; id: number; charge: number; x: number }
  | { e: 'trapExpired'; id: number }
  | { e: 'towerSilenced'; side: Side; id: number; untilTick: number }
  /** Stance or Hold flag change (A18.4.2); `holdP` is the flag's own-side p in lu. */
  | { e: 'stanceChanged'; side: Side; stance: StanceMode; holdP: number }
  /** Last Stand lifecycle (DESIGN A2.11). */
  | { e: 'lastStandArmed' | 'lastStandCharge' | 'lastStandFire'; side: Side }
  | { e: 'phaseChanged'; phase: 'regulation' | 'overdrive' | 'siege' }
  /**
   * Last Base Standing (A2.10.1): a Siege step began (`step` 1 = Siege I, the same tick as the Siege
   * `phaseChanged`; 4 = Crumble). `crumbled`: the Crumble rope took `amount` (centi-HP) from a base.
   */
  | { e: 'escalated'; step: number }
  | { e: 'crumbled'; side: Side; amount: number }
  | { e: 'emote'; side: Side; emote: EmoteId }
  /**
   * Signatures and formations (DESIGN A18.17; tells for the view, the AI and stats).
   * `charged`: a Momentum troop's run-up filled and it charges (`on` true), or its charge ended (`on` false:
   * the charge hit landed or the run-up emptied).
   * `formed` / `unformed`: a link formation (or a testudo group) formed or broke up; `ids` its members, front first.
   * `glanced`: a shield stopped part of a shot (`by` the covering troop's id, `id` the covered target).
   * `raidPast`: a raider ran past an enemy shooter or support (`pastId`), once per pass.
   * `plundered`: a raider's hit on the base moved `gold` (whole) from side `from` to the raider's side.
   * `testudo`: a legionary's shell changed phase (item 45).
   */
  | { e: 'charged'; id: number; on: boolean }
  | { e: 'formed' | 'unformed'; side: Side; kind: FormationKind; ids: number[] }
  | { e: 'glanced'; id: number; by: number; sourceId: number; kind: GlanceKind; x: number }
  | { e: 'raidPast'; id: number; pastId: number; x: number }
  | { e: 'plundered'; id: number; from: Side; gold: number }
  | { e: 'testudo'; id: number; phase: TestudoPhase }
  /**
   * Signatures drop 2 (DESIGN A18.17.17): a Backstep hop (`fromX` to `toX`, over the ability's `hopMs`); a tunneler's
   * phase change; a troop trampled by an Overrun troop (`by`); a Rampage stack gained (`stacks` after it).
   */
  | { e: 'backstep'; id: number; fromX: number; toX: number }
  | { e: 'tunnel'; id: number; phase: TunnelPhase }
  | { e: 'trampled'; id: number; by: number }
  | { e: 'rampage'; id: number; stacks: number }
  /**
   * Signatures drop 3 (DESIGN A18.17.18). `fuse`: a charge on carrier `id` planted by `by` was stuck (`stuck`), blew
   * (`blast`) or fizzled (`dud`) at `x` (milli-lu); `blastTick` is its blast tick. `dive`: diver `id` locked a point
   * (`telegraph`), landed (`strike`) or was spoiled (`spoiled`) at the locked `x` (milli-lu), with its shape, its half
   * width in lu and its landing tick. `hardlight`: a hardlight Cover troop was switched off by the EMP troop `by` until
   * `untilTick` (`on` false), or came on again (`on` true, no `by` or `untilTick`). `primed`: a primed card's cycle
   * became ready (`on` true) or was spent (`on` false). Events are not hashed.
   */
  | { e: 'fuse'; id: number; by: number; phase: 'stuck' | 'blast' | 'dud'; x: number; blastTick: number }
  | { e: 'dive'; id: number; phase: 'telegraph' | 'strike' | 'spoiled'; shape: DiveShape; x: number; halfLu: number; impactTick: number }
  | { e: 'hardlight'; id: number; on: boolean; by?: number; untilTick?: number }
  | { e: 'primed'; id: number; on: boolean }
  /**
   * The First Cut (the Samurai Age, `item15-samurai-age.md` 4.2): a melee hit by `by` (or a stun, `by` its source)
   * spent troop `id`'s ready or pending cut; a spent troop began its sheathe; the sheathe ended and it is ready.
   */
  | { e: 'drawCaught'; id: number; by: number }
  | { e: 'drawSheathe'; id: number }
  | { e: 'drawReady'; id: number }
  /**
   * Lead a troop (queue item 28 prototype): a lead began (`prevId` the troop it switched from, 0 = none), ended, the
   * walk direction changed, Strike was armed, and a strike swing landed on `targetId` (after its `hit`).
   */
  | { e: 'leadStarted'; side: Side; id: number; prevId: number }
  | { e: 'leadEnded'; side: Side; id: number; reason: 'rejoin' | 'ring' | 'died' | 'switch' }
  | { e: 'leadMoved'; side: Side; id: number; dir: LeadDir }
  | { e: 'strikeArmed'; side: Side; id: number }
  | { e: 'struck'; side: Side; id: number; targetId: number; x: number }
  /** `slot` is set for rejected `power` commands (A2.9.7 deny reasons). */
  | { e: 'commandRejected'; side: Side; t: Command['t']; reason: string; slot?: PowerSlot }
  | { e: 'matchEnded'; result: MatchOutcome };

/** One simulation event, stamped with the tick it happened on. */
export type SimEvent = EventBody & { tick: number };

/**
 * How a match ended (DESIGN A2.10). `winner` null = draw (both bases on one tick, or a Final Bell gap
 * ≤ 50 bp). Retreat counts as a loss.
 */
export interface MatchOutcome {
  winner: Side | null;
  /** `objective`: a War Path victory rule was met (A18.7.3: held out, or took the marked tower). */
  reason: 'baseDestroyed' | 'bothDestroyed' | 'finalBell' | 'retreat' | 'objective';
  tick: number;
  baseHpBp: [number, number];
}
