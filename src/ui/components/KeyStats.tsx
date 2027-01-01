/**
 * The numbers that decide, large (item 55, T-U7; ai-tells UI-9 and GD-4): a row of up to three figures, each with its
 * icon, value and label, and `More` for everything else, closed until asked for. Used by the card detail (per class:
 * `keyStatIds` in `screens/model/cards.ts`) and the Profile.
 *
 * - A figure may carry the next level's gain (`delta`, green) and tick when an upgrade lands (`tick`, MR-39).
 * - A text figure shrinks to fit its tile (`--chars`), so a long record such as "910-480-32" is never cut.
 * - `More` is a disclosure: one button (44 px tall, its chevron turns) that opens its body in place; the body fades and
 *   slides in (transform and opacity only); Reduce motion keeps the fade.
 */
import './keyStats.css';
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { ChevronIcon } from './icons';

export interface KeyStat {
  id: string;
  icon: ComponentChildren;
  value: ComponentChildren;
  label: string;
  /** The next level's gain, already formatted ("+12"), or null. */
  delta?: string | null;
  /** The figure ticks (an upgrade just landed on it). */
  tick?: boolean;
  testid?: string;
}

export function KeyStats(p: { items: readonly KeyStat[]; label?: string; testid?: string; class?: string }) {
  return (
    <div class={`ui-keystats${p.class ? ` ${p.class}` : ''}`} role="group" aria-label={p.label} data-testid={p.testid} style={{ '--n': p.items.length }}>
      {p.items.map((s, i) => (
        <div
          key={s.id}
          class={`ui-keystat${s.tick ? ' is-tick' : ''}${s.delta ? ' has-delta' : ''}`}
          data-testid={s.testid}
          data-stat={s.id}
          style={{ '--i': i }}
        >
          <span class="ui-keystat__icon" aria-hidden="true">
            {s.icon}
          </span>
          <span class="ui-keystat__value ui-num" style={typeof s.value === 'string' || typeof s.value === 'number' ? { '--chars': String(s.value).length } : undefined}>
            {s.value}
            {s.delta ? <span class="ui-keystat__delta">{s.delta}</span> : null}
          </span>
          <span class="ui-keystat__label">{s.label}</span>
        </div>
      ))}
    </div>
  );
}

let moreSeq = 0;

/** "More": the rest, closed until asked for. `label` / `lessLabel` are the button's words ("More stats", "Less"). */
export function More(p: { label: string; lessLabel: string; children: ComponentChildren; testid?: string; class?: string }) {
  const [open, setOpen] = useState(false);
  const [id] = useState(() => `ui-more-${++moreSeq}`);
  return (
    <div class={`ui-more${open ? ' is-open' : ''}${p.class ? ` ${p.class}` : ''}`} data-testid={p.testid}>
      <button
        type="button"
        class="ui-more__toggle"
        aria-expanded={open}
        aria-controls={id}
        data-testid={p.testid ? `${p.testid}-toggle` : undefined}
        onClick={() => setOpen((v) => !v)}
      >
        <span>{open ? p.lessLabel : p.label}</span>
        <span class="ui-more__chevron" aria-hidden="true">
          <ChevronIcon size={18} />
        </span>
      </button>
      {open ? (
        <div id={id} class="ui-more__body">
          {p.children}
        </div>
      ) : null}
    </div>
  );
}
