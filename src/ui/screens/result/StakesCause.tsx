/**
 * The defeat's real cause on the Result (queue item 58 change 2, "honest reasons"): one line that says what decided
 * the match, with the rule's own sign (the Siege rope, the Last Stand horn), shown in place of the loss tip when the
 * stakes switch found a cause (`app/defeatCause.ts`). A fact, not advice: no button, no "Tip:".
 */
import { HornIcon } from '../../hud/icons';
import './stakesCause.css';

export type StakesCauseKind = 'rope' | 'lastStand';

/** The cause a Result tip key names, or null for every other tip. */
export function stakesCauseKind(key: string | null | undefined): StakesCauseKind | null {
  if (key === 'stakes.result.rope') return 'rope';
  if (key === 'stakes.result.lastStand') return 'lastStand';
  return null;
}

/** The Siege rope: two pegs and a twisted rope between them, in the A11 icon style (ink outline, flat fills). */
export function RopeIcon(p: { size?: number }) {
  const s = p.size ?? 24;
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M4 13c3-4 5 3 8-1s5 3 8-1" fill="none" stroke="#1b1330" stroke-width="4.4" stroke-linecap="round" />
      <path d="M4 13c3-4 5 3 8-1s5 3 8-1" fill="none" stroke="#d8c28e" stroke-width="2.4" stroke-linecap="round" />
      <path d="M5.6 12.4c1.4-1.2 2.4-.2 3.4.6" fill="none" stroke="#f6ecd2" stroke-width="1" stroke-linecap="round" />
      <rect x="2" y="7.5" width="3.4" height="11" rx="1.2" fill="#8a7350" stroke="#1b1330" stroke-width="1.4" />
      <rect x="18.6" y="7.5" width="3.4" height="11" rx="1.2" fill="#8a7350" stroke="#1b1330" stroke-width="1.4" />
    </svg>
  );
}

export function StakesCause(p: { kind: StakesCauseKind; text: string; testid?: string }) {
  return (
    <div class={`stakes-cause is-${p.kind}`} data-testid={p.testid ?? 'result-tip'} data-cause={p.kind} role="note">
      <span class="stakes-cause__icon" aria-hidden="true">
        {p.kind === 'rope' ? <RopeIcon size={22} /> : <HornIcon size={22} />}
      </span>
      <span class="stakes-cause__text">{p.text}</span>
    </div>
  );
}
