/**
 * The turret path in the mount popover (queue item 12 prototype, behind `upgradePaths`; item 12 addendum A.6):
 * three Council pips for the turret's ranks, the next rank as one row with its price, and at rank III the two
 * branch buttons (Heavy Shot, Tar Shot). A spend takes two taps (A15 U14): the first selects and says "Tap again",
 * the second buys. A refused press shakes the row and says why on the row itself ("Need 75 gold", "Opens in the
 * Bronze Age", "Refitting"). Renders nothing on live content (the mount carries no path).
 */
import { createPortal } from 'preact/compat';
import { unitClass } from '@/core/cardClass';
import { CLASS_NAME_KEY } from '../components/ClassIcon';
import { useEffect, useState } from 'preact/hooks';
import type { CardId, CompiledContent } from '@/contracts';
import type { HudCtx } from './context';
import { CoinIcon } from './icons';
import { ageNameKey, rankBlockReason, turretPathView, turretRankIntent, type TurretPathView } from './paths';
import './paths.css';

const ROMAN = ['', 'I', 'II', 'III'];

/** Three pips, filled for the ranks owned: the same shape as on the tray cards and the turret's plate. */
export function CouncilPips(p: { ranks: number; size?: 'sm' | 'md'; label?: string }) {
  const pips = [];
  for (let i = 1; i <= 3; i++) pips.push(<i key={i} class={`council-pip${i <= p.ranks ? ' is-on' : ''}`} />);
  return (
    <span
      class={`council-pips is-${p.size ?? 'md'}`}
      role={p.label ? 'img' : undefined}
      aria-label={p.label}
      aria-hidden={p.label ? undefined : 'true'}
    >
      {pips}
    </span>
  );
}

function reasonText(c: HudCtx, v: TurretPathView): string | null {
  const r = rankBlockReason(v);
  if (!r) return null;
  if (r.key === 'paths.hud.opensIn' && v.next?.opensAt) return c.t(r.key, { age: c.t(ageNameKey(v.next.opensAt)) });
  return c.t(r.key, r.params);
}

/** Which button is armed for its confirming tap: the rank row, or a branch (0, 1). */
type Armed = 'row' | 0 | 1 | null;

export function TurretPath(p: { c: HudCtx; mount: number; onDone: () => void }) {
  const { c, mount } = p;
  const v = turretPathView(c.m, mount);
  const paths = c.config.content.turretPaths;
  const [armed, setArmed] = useState<Armed>(null);
  const [why, setWhy] = useState<{ n: number; text: string } | null>(null);
  useEffect(() => {
    setArmed(null);
    setWhy(null);
  }, [mount, v?.rank]);
  if (!v || !paths) return null;
  const { t } = c;

  const press = (which: Armed, branch?: 0 | 1): void => {
    if (v.state !== 'ready') {
      const text = reasonText(c, v);
      setArmed(null);
      setWhy((w) => (text ? { n: (w?.n ?? 0) + 1, text } : null));
      c.act({ k: 'deny', target: 'mounts' });
      return;
    }
    if (armed !== which) {
      c.audio?.play('ui_click');
      setArmed(which);
      setWhy(null);
      return;
    }
    c.act(turretRankIntent(c.m, c.side, mount, branch));
    p.onDone();
  };

  const rankName = (rank: number): string => {
    if (rank === 3) {
      const b = paths.branches[v.branch];
      return b ? t(b.nameKey) : '';
    }
    const k = paths.rankNameKeys[rank - 1];
    return k ? t(k) : '';
  };
  const price = v.next ? Math.ceil(v.next.price) : 0;
  const dim = v.state !== 'ready';
  const cost = (
    <span class={`turret-path-cost${v.state === 'poor' ? ' is-poor' : ''}`}>
      <CoinIcon size={13} />
      {price}
    </span>
  );

  let action = null;
  if (v.next && v.next.rank < 3) {
    const descKey = paths.rankDescKeys[v.next.rank - 1];
    action = (
      <button
        class={`turret-path-row${armed === 'row' ? ' is-armed' : ''}${dim ? ' is-dim' : ''}`}
        data-testid="hud-pop-rank"
        data-state={v.state}
        onClick={() => press('row')}
      >
        <span class="turret-path-roman">{ROMAN[v.next.rank]}</span>
        <span class="turret-path-text">
          <span class="turret-path-name">{rankName(v.next.rank)}</span>
          <span class="turret-path-desc">{armed === 'row' ? t('paths.hud.tapAgain', { n: price }) : descKey ? t(descKey) : ''}</span>
        </span>
        {cost}
      </button>
    );
  } else if (v.next) {
    action = (
      <div class="turret-path-fork" role="group" aria-label={t('paths.hud.chooseOne')}>
        {paths.branches.map((b, i) => {
          const branch = i as 0 | 1;
          return (
            <button
              key={b.id}
              class={`turret-path-branch is-${b.id}${armed === branch ? ' is-armed' : ''}${dim ? ' is-dim' : ''}`}
              data-testid={`hud-pop-branch-${i}`}
              data-state={v.state}
              onClick={() => press(branch, branch)}
            >
              <span class={`turret-path-badge is-${b.id}`} aria-hidden="true" />
              <span class="turret-path-name">{t(b.nameKey)}</span>
              <span class="turret-path-desc">{armed === branch ? t('paths.hud.tapAgain', { n: price }) : t(b.descKey)}</span>
              {cost}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div class="turret-path" data-testid="hud-pop-path" data-rank={v.rank}>
      <div class="turret-path-head">
        <CouncilPips ranks={v.rank} label={t('paths.hud.rankLabel', { n: v.rank })} />
        <span class="turret-path-now">{v.rank > 0 ? rankName(v.rank) : t('paths.hud.unranked')}</span>
      </div>
      {v.next?.rank === 3 ? <div class="turret-path-sub">{t('paths.hud.chooseOne')}</div> : null}
      {action}
      {why ? (
        <div key={why.n} class="turret-path-why" role="status" data-testid="hud-pop-rank-why">
          {why.text}
        </div>
      ) : null}
    </div>
  );
}

/** A tray card's Council pips: its class line's ranks this battle; nothing at rank 0 or on live content. */
export function CardPips(p: { c: HudCtx; card: { councilRank?: number }; cls: string }) {
  const n = p.card.councilRank ?? 0;
  // the first card also carries the one-time enemy rank hint (it needs a place in the tray, and this one is ours)
  const first = p.c.config?.content.turretPaths !== undefined && p.c.m?.me.cards.find((x) => x.card !== null) === p.card;
  return (
    <>
      {n > 0 ? (
        <span class="hud-card-pips" data-testid="hud-card-pips" data-rank={n}>
          <CouncilPips ranks={n} size={p.c.compact ? 'sm' : 'md'} label={p.c.t('paths.hud.cardRank', { cls: p.cls, n })} />
        </span>
      ) : null}
      {first ? <EnemyRankHint c={p.c} /> : null}
    </>
  );
}

/** The one-time enemy rank hint, remembered per player (as the Fort button's `ageborn.hud.fortHint`). */
export const ENEMY_RANK_HINT_STORAGE = 'ageborn.hud.enemyRankHint';
/** How long the hint stays. */
const ENEMY_RANK_HINT_MS = 4500;

function hintSeen(): boolean {
  try {
    return globalThis.localStorage?.getItem(ENEMY_RANK_HINT_STORAGE) === '1';
  } catch {
    return false;
  }
}

function markHintSeen(): void {
  try {
    globalThis.localStorage?.setItem(ENEMY_RANK_HINT_STORAGE, '1');
  } catch {
    // Storage blocked: the hint may show again next match.
  }
}

/**
 * The enemy line seen on the lane with the highest class rank (their research is public, A18.5.1): its rank (0-3) and
 * its class, as the tray cards name it (`paths.hud.cardRank`). `cls` is null at rank 0.
 */
export function foeLaneRank(
  content: CompiledContent,
  owned: readonly string[],
  scouted: readonly CardId[],
): { rank: number; cls: keyof typeof CLASS_NAME_KEY | null } {
  let best = 0;
  let cls: keyof typeof CLASS_NAME_KEY | null = null;
  for (const card of scouted) {
    const def = content.units[card];
    const role = def?.role;
    if (!def || !role || role === 'fort') continue;
    const group = content.research.classOfRole[role];
    for (const id of owned) {
      const pick = content.research.picks.find((q) => q.id === id);
      if (pick && pick.track === 'troops' && pick.group === group && pick.rank > best) {
        best = pick.rank;
        cls = unitClass(def);
      }
    }
  }
  return { rank: best, cls };
}

/** Another hint, moment or tutorial line on screen (the Stakes banner's own test, `Stakes.tsx`). */
function screenBusy(): boolean {
  const d = globalThis.document;
  if (!d) return false;
  return !!(
    d.querySelector('.hud-moment') ||
    d.querySelector('[data-testid="hud-council-done"]') ||
    d.querySelector('[data-testid="hud-power-hint"]') ||
    d.querySelector('[data-testid="hud-fort-hint"]') ||
    d.querySelector('[data-testid="tutorial-bubble"]') ||
    // the opponent's emote and quick-chat bubbles hang from the side panels under the top bar, where the hint shows
    d.querySelector('.hud-bubble')
  );
}

/**
 * The first time an enemy line shows a Council plate on the lane (an enemy troop of a ranked line is on the field),
 * one line says what the enemy pips are and names the line: "Enemy pips: their upgrades. Their Infantry is rank II"
 * (review r3 nit 2, worded in round 5). Once per player,
 * only while no other hint or tutorial line is on screen, and never in read-only or hint-free matches.
 */
function EnemyRankHint(p: { c: HudCtx }) {
  const { c } = p;
  const lane = foeLaneRank(c.config.content, c.m.foe.research?.owned ?? [], c.m.foe.scouted);
  const rank = lane.rank;
  const [shown, setShown] = useState<number>(0);
  const can = rank > 0 && c.hints !== false && !c.readOnly;
  useEffect(() => {
    if (!can || shown !== 0 || hintSeen()) return undefined;
    // wait for a quiet screen: checked twice a second, and it must stay quiet for one check more (a research card or
    // a moment that starts with the same grant shows first)
    let quiet = 0;
    const t = setInterval(() => {
      quiet = screenBusy() ? 0 : quiet + 1;
      if (quiet < 2 || hintSeen()) return;
      clearInterval(t);
      markHintSeen();
      setShown(rank);
    }, 500);
    return () => clearInterval(t);
  }, [can, rank, shown]);
  useEffect(() => {
    if (shown <= 0) return undefined;
    const t = setTimeout(() => setShown(-1), ENEMY_RANK_HINT_MS);
    return () => clearTimeout(t);
  }, [shown > 0]);
  if (shown <= 0) return null;
  const chip = (
    <div class="hud-enemy-rank-hint" data-testid="hud-enemy-rank-hint" role="status">
      {c.t('paths.hud.enemyRank', { cls: lane.cls ? c.t(CLASS_NAME_KEY[lane.cls]) : '', rank: ROMAN[shown] ?? String(shown) })}
    </div>
  );
  // the tray clips its cards, so the chip goes to the HUD's root, under the top bar (where the HUD's moments show)
  const root = globalThis.document?.querySelector('.hud');
  return root ? createPortal(chip, root) : chip;
}
