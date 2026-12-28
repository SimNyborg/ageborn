/**
 * Tabs (WAI-ARIA tabs pattern with a roving tab index: arrows, Home and End move between tabs and
 * select them) and the age picker built on it (War Plan age tabs, collection filter).
 *
 * A strip wider than its box scrolls sideways (item 55 audit 2, ui-6): the selected tab always scrolls fully into
 * view (on open and on every change), and an edge fade marks each side that has more tabs, so no label is cut
 * without a sign that the strip goes on, and a vertical mouse wheel scrolls it sideways ({@link useStripFade}).
 */
import { ageNameKey } from '@/content/keys';
import type { AgeId } from '@/contracts';
import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { AGE_COLOR, AgeGlyph } from './icons';
import { rovingNextIndex } from './keys';
import { useKit } from './kit';
import { reducedMotion } from './motion';

export interface TabItem<V extends string> {
  value: V;
  label: string;
  icon?: ComponentChildren;
  /** Small marker, for example a warning dot or a count. */
  badge?: ComponentChildren;
  disabled?: boolean;
  testid?: string;
}

export function Tabs<V extends string>(p: {
  label: string;
  items: readonly TabItem<V>[];
  value: V;
  onChange: (v: V) => void;
  variant?: 'pill' | 'folder' | 'age';
  testid?: string;
  /** id prefix for aria-controls; the panel should use `${idPrefix}-panel`. */
  idPrefix?: string;
  /** Only the selected tab shows its label; the others show their icon (label stays for screen readers). */
  compact?: boolean;
}) {
  const kit = useKit();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const enabled = p.items.map((it, i) => (it.disabled ? -1 : i)).filter((i) => i >= 0);
  // MR-11: the underline slides in from the side of the previous tab.
  const index = p.items.findIndex((it) => it.value === p.value);
  const prev = useRef(index);
  const from = useRef<'left' | 'right' | null>(null);
  if (prev.current !== index) {
    from.current = prev.current < 0 ? null : prev.current < index ? 'left' : 'right';
    prev.current = index;
  }
  const { strip, fade } = useStripFade<HTMLDivElement>(index, () => refs.current[index] ?? null, p.items.length);
  const change = (v: V) => {
    if (v !== p.value) kit.sound?.('ui_tab');
    p.onChange(v);
  };
  function onKey(e: KeyboardEvent, i: number) {
    const pos = Math.max(0, enabled.indexOf(i));
    const next = rovingNextIndex(e.key, pos, enabled.length, 'horizontal');
    if (next === null) return;
    e.preventDefault();
    const target = enabled[next]!;
    change(p.items[target]!.value);
    refs.current[target]?.focus();
  }
  return (
    <div
      ref={strip}
      class={`ui-tabs ui-tabs--${p.variant ?? 'pill'}`}
      role="tablist"
      aria-label={p.label}
      data-testid={p.testid}
      data-fade-start={fade.start ? '' : undefined}
      data-fade-end={fade.end ? '' : undefined}
    >
      {p.items.map((it, i) => {
        const on = it.value === p.value;
        return (
          <button
            key={it.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={p.idPrefix ? `${p.idPrefix}-tab-${it.value}` : undefined}
            aria-controls={p.idPrefix ? `${p.idPrefix}-panel` : undefined}
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            disabled={it.disabled}
            class={`ui-tab${on ? ' is-on' : ''}`}
            title={p.compact && !on ? it.label : undefined}
            data-testid={it.testid}
            data-from={on && from.current ? from.current : undefined}
            onClick={() => change(it.value)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {it.icon ? <span class="ui-tab__icon">{it.icon}</span> : null}
            <span class={`ui-tab__label${p.compact && !on ? ' ui-sr' : ''}`} data-clip-check="">{it.label}</span>
            {it.badge !== undefined && it.badge !== null && it.badge !== false ? <span class="ui-tab__badge">{it.badge}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

/**
 * The behaviour of a sideways tab strip (item 55 audit 2, ui-6; item 61 request i61-p6-edgefade), shared by
 * {@link Tabs} and custom strips such as General's part tabs:
 *
 * - `fade` says which sides have more tabs, for the strip's `data-fade-start` / `data-fade-end` (the 40 px mask in
 *   theme.css); it follows the scroll position and the strip's size;
 * - a vertical mouse wheel over a strip that overflows scrolls it sideways (a desktop mouse can reach the far end);
 * - the selected tab (`pick`, called whenever `selected` changes) scrolls fully into view inside the strip only,
 *   never the page, 44 px clear of the fade: instantly the first time and under reduced motion, smoothly after.
 *
 * `resizeKey` re-measures the fades when the tabs themselves change (for example their number).
 */
export function useStripFade<E extends HTMLElement>(selected: unknown, pick: (box: E) => HTMLElement | null, resizeKey?: unknown) {
  const strip = useRef<E>(null);
  const [fade, setFade] = useState<{ start: boolean; end: boolean }>({ start: false, end: false });
  const first = useRef(true);
  useLayoutEffect(() => {
    const box = strip.current;
    const tab = box ? pick(box) : null;
    const instant = first.current;
    first.current = false;
    if (!box || !tab || box.scrollWidth <= box.clientWidth + 1) return;
    const pad = 44;
    // The strip is normally the tabs' offsetParent (position: relative), so offsetLeft is already strip-relative and
    // untouched by an entrance scale (REVIEW round 1, FIX 1). The rects are the fallback.
    const left =
      tab.offsetParent === box ? tab.offsetLeft : tab.getBoundingClientRect().left - box.getBoundingClientRect().left + box.scrollLeft;
    const right = left + tab.offsetWidth;
    let to = box.scrollLeft;
    if (left - pad < box.scrollLeft) to = left - pad;
    else if (right + pad > box.scrollLeft + box.clientWidth) to = right + pad - box.clientWidth;
    to = Math.max(0, Math.min(box.scrollWidth - box.clientWidth, to));
    if (Math.abs(to - box.scrollLeft) < 1) return;
    if (instant || reducedMotion(box) || typeof box.scrollTo !== 'function') box.scrollLeft = to;
    else box.scrollTo({ left: to, behavior: 'smooth' });
  }, [selected]);
  useLayoutEffect(() => {
    const box = strip.current;
    if (!box) return;
    const update = () => {
      const max = box.scrollWidth - box.clientWidth;
      const start = max > 1 && box.scrollLeft > 1;
      const end = max > 1 && box.scrollLeft < max - 1;
      setFade((f) => (f.start === start && f.end === end ? f : { start, end }));
    };
    const wheel = (e: WheelEvent) => {
      const max = box.scrollWidth - box.clientWidth;
      if (max <= 1 || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const to = Math.max(0, Math.min(max, box.scrollLeft + e.deltaY));
      if (to === box.scrollLeft) return;
      e.preventDefault();
      box.scrollLeft = to;
    };
    update();
    box.addEventListener('scroll', update, { passive: true });
    box.addEventListener('wheel', wheel, { passive: false });
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(update) : null;
    ro?.observe(box);
    return () => {
      box.removeEventListener('scroll', update);
      box.removeEventListener('wheel', wheel);
      ro?.disconnect();
    };
  }, [resizeKey]);
  return { strip, fade };
}

/** Picks one of the given ages (A3: the War Plan has one loadout per age). */
export function AgePicker(p: {
  ages: readonly AgeId[];
  value: AgeId;
  onChange: (a: AgeId) => void;
  /** Ages with advisor warnings get a marker. */
  warn?: ReadonlySet<AgeId>;
  testid?: string;
  idPrefix?: string;
  compact?: boolean;
}) {
  const { t } = useKit();
  return (
    <Tabs
      label={t('ui.age.picker')}
      compact={p.compact ?? true}
      variant="age"
      value={p.value}
      onChange={p.onChange}
      testid={p.testid ?? 'age-picker'}
      idPrefix={p.idPrefix}
      items={p.ages.map((a) => ({
        value: a,
        label: t(ageNameKey(a)),
        icon: (
          <span class="ui-agechip" style={{ '--age': AGE_COLOR[a].accent }}>
            <AgeGlyph age={a} size={26} />
          </span>
        ),
        badge: p.warn?.has(a) ? <i class="ui-warndot" aria-label={t('ui.warplan.hasWarnings')} /> : undefined,
        testid: `age-tab-${a}`,
      }))}
    />
  );
}
