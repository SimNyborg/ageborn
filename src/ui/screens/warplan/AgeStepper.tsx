/**
 * Army's age stepper (item 61, finding 4; ui-plan 4.2): "‹ Stone Age ›" in place of a strip of age tabs. Switching
 * ages stays one tap, since it is the most frequent action while a player builds a loadout per age.
 *
 * - The name between the arrows says the age in words and, under it, how many of its slots an owned card could fill
 *   ("2 empty slots"), or its status when the advisor flags it.
 * - An arrow carries a small count when an age that way has empty slots it could fill.
 * - At the last reached age the next arrow names the next age, read-only: it shows a padlock, and a tap says how
 *   that age opens (U3). The ages come from content, so a new age needs no change here.
 * - Left and Right arrow keys step too, from anywhere in the stepper.
 */
import { ageNameKey } from '@/content/keys';
import type { AgeId } from '@/contracts';
import { IconButton } from '../../components/Button';
import { AGE_COLOR, AgeGlyph, ChevronIcon, LockIcon } from '../../components/icons';
import { useUi } from '../context';
import type { AgeStatus } from '../model/plan';

export interface AgeStepperProps {
  /** The reached ages, in content order. */
  ages: readonly AgeId[];
  value: AgeId;
  onChange: (a: AgeId) => void;
  /** The neighbours (`ageSteps`). */
  prev: AgeId | null;
  next: AgeId | null;
  /** The next age not reached yet, when `value` is the last reached one. */
  locked: AgeId | null;
  /** Empty slots an owned card could fill, per age (`fillableSlots`). */
  empty: (a: AgeId) => number;
  /** The line under the age's name ("2 empty slots", "Has advice") and its tone, or null for none. */
  note: { text: string; tone: 'ok' | 'open' | AgeStatus } | null;
}

export function AgeStepper(p: AgeStepperProps) {
  const { t } = useUi();
  const i = p.ages.indexOf(p.value);
  const before = p.ages.slice(0, Math.max(0, i)).reduce((n, a) => n + p.empty(a), 0);
  const after = p.ages.slice(i + 1).reduce((n, a) => n + p.empty(a), 0);
  const name = t(ageNameKey(p.value));
  const tone = p.note?.tone ?? 'ok';
  const step = (a: AgeId | null) => {
    if (a) p.onChange(a);
  };
  const lockedName = p.locked ? t(ageNameKey(p.locked)) : null;
  const nextLabel = p.next
    ? `${t('ui.army.ageNext')}: ${t(ageNameKey(p.next))}`
    : lockedName
      ? `${t('ui.army.ageNext')}: ${lockedName}. ${t('ui.army.ageLocked', { age: lockedName })}`
      : t('ui.army.ageNext');
  return (
    <div
      class={`army-step is-${tone}`}
      role="group"
      aria-label={t('ui.age.picker')}
      data-testid="age-stepper"
      data-age={p.value}
      onKeyDown={(e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        const to = e.key === 'ArrowLeft' ? p.prev : p.next;
        if (!to) return;
        e.preventDefault();
        step(to);
      }}
    >
      <IconButton
        icon={<ChevronIcon size={22} left />}
        label={p.prev ? `${t('ui.army.agePrev')}: ${t(ageNameKey(p.prev))}` : t('ui.army.agePrev')}
        disabled={!p.prev}
        badge={before > 0 ? before : null}
        class="army-step__arrow army-step__arrow--prev"
        testid="age-prev"
        onClick={() => step(p.prev)}
      />
      <span class="army-step__name" aria-live="polite" data-testid="age-name">
        <span class="ui-agechip army-agechip" style={{ '--age': AGE_COLOR[p.value].accent }} aria-hidden="true" key={p.value}>
          <AgeGlyph age={p.value} size={20} />
        </span>
        <span class="army-step__text">
          <b class="army-step__age" data-clip-check="">
            {name}
          </b>
          {p.note ? (
            <small class={`army-step__sub is-${tone}`} data-testid="age-sub" data-clip-check="" key={p.note.text}>
              {p.note.text}
            </small>
          ) : null}
        </span>
      </span>
      <IconButton
        icon={<ChevronIcon size={22} />}
        label={nextLabel}
        disabled={!p.next}
        reason={!p.next && lockedName ? t('ui.army.ageLocked', { age: lockedName }) : undefined}
        badge={p.next ? (after > 0 ? after : null) : lockedName ? <LockIcon size={11} /> : null}
        class={`army-step__arrow army-step__arrow--next${!p.next && lockedName ? ' is-locked' : ''}`}
        testid="age-next"
        onClick={() => step(p.next)}
      />
    </div>
  );
}
