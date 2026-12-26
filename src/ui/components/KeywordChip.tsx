/**
 * The keyword chips of a card's signature (DESIGN A18.17.9, queue items 51 and 52):
 *
 * - **The keyword chip:** the family's glyph (`core/keywordGlyphs.ts`, drawn in the class-icon style: a cream glyph with
 *   an ink outline and gold accents) on a charcoal disc, and the family's name. It sits next to the class chip.
 * - **The formation chip:** "Forms: Shield Wall" on a card whose role joins a formation (A18.17.5).
 * - **Tap for the rule.** Both are buttons: a tap opens the one-line rule (`kw.<family>.rule`, `formation.<kind>.rule`)
 *   in a small popover anchored to the chip, with an arrow (ui-plan 3.6 "Popovers"); a tap anywhere, Escape or a
 *   scroll closes it. In a tip that takes no input (the card tip) they draw as plain labels (`still`).
 *
 * The screens show them only for cards whose content carries a `signature` or a formation role (`keyword.ts`), which
 * live content gets only at the switch-on (A18.17.13): nothing changes on screen before it.
 */
import './keywordChip.css';
import type { FormationKind, SignatureFamily } from '@/contracts';
import { KEYWORD_GLYPH_COLORS, keywordGlyph, type KeywordGlyphPart } from '@/core/keywordGlyphs';
import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { formationName, formationRule, kwName, kwRule, type CardKeywords } from './keyword';
import { PortalContext, useKit } from './kit';

const colorOf = (c: KeywordGlyphPart['fill'] | KeywordGlyphPart['strokeFill']): string =>
  c === 'glyph' ? KEYWORD_GLYPH_COLORS.glyph : c === 'accent' ? KEYWORD_GLYPH_COLORS.accent : c === 'ink' ? KEYWORD_GLYPH_COLORS.ink : 'none';

/** A family's glyph alone (its variant's where it has one; 24 × 24 view box), for a coloured disc or a plate. */
export function KeywordGlyph(p: { family: SignatureFamily; variant?: string | null | undefined; size?: number }) {
  const s = p.size ?? 20;
  return (
    <svg class="ui-kw-glyph" viewBox="0 0 24 24" width={s} height={s} aria-hidden="true" focusable="false">
      {keywordGlyph(p.family, p.variant).map((g, i) => (
        <path
          key={i}
          d={g.d}
          fill={colorOf(g.fill ?? 'none')}
          stroke={g.stroke ? (g.strokeFill ? colorOf(g.strokeFill) : KEYWORD_GLYPH_COLORS.ink) : undefined}
          stroke-width={g.stroke ? g.stroke / 10 : undefined}
          stroke-linecap="round"
          stroke-linejoin="round"
          transform={g.transform}
        />
      ))}
    </svg>
  );
}

/** Two shields side by side, linked: the mark of the formation chip (the lane draws each formation's own glyph). */
export function FormationMark(p: { size?: number }) {
  const s = p.size ?? 20;
  const ink = KEYWORD_GLYPH_COLORS.ink;
  return (
    <svg class="ui-kw-glyph" viewBox="0 0 24 24" width={s} height={s} aria-hidden="true" focusable="false">
      <path d="M2.6 6.2 8 4.4l5.4 1.8v6c0 3.6-2.4 5.8-5.4 7.2-3-1.4-5.4-3.6-5.4-7.2z" fill={KEYWORD_GLYPH_COLORS.glyph} stroke={ink} stroke-width="1.4" stroke-linejoin="round" />
      <path d="M10.6 6.2 16 4.4l5.4 1.8v6c0 3.6-2.4 5.8-5.4 7.2-3-1.4-5.4-3.6-5.4-7.2z" fill={KEYWORD_GLYPH_COLORS.glyph} stroke={ink} stroke-width="1.4" stroke-linejoin="round" />
      <path d="M16 7.4v8.8" fill="none" stroke={ink} stroke-width="1.1" stroke-linecap="round" />
      <path d="M8 7.4v8.8" fill="none" stroke={ink} stroke-width="1.1" stroke-linecap="round" />
      <path d="M5.4 21.4h13.2" fill="none" stroke={ink} stroke-width="3" stroke-linecap="round" />
      <path d="M5.4 21.4h13.2" fill="none" stroke={KEYWORD_GLYPH_COLORS.accent} stroke-width="1.4" stroke-linecap="round" />
    </svg>
  );
}

/** The keyword badge: a charcoal disc with an ink rim, a bone ring, a top highlight and the glyph (the class badge's twin). */
export function KeywordBadge(p: { family?: SignatureFamily; variant?: string | null | undefined; formation?: boolean; size?: number; class?: string }) {
  const s = p.size ?? 22;
  const inner = Math.round(s * 0.78);
  return (
    <span class={`ui-kw-badge ${p.class ?? ''}`} style={{ width: `${s}px`, height: `${s}px` }} aria-hidden="true">
      {p.family ? <KeywordGlyph family={p.family} variant={p.variant} size={inner} /> : <FormationMark size={inner} />}
    </span>
  );
}

/** Where the rule's popover sits: under the chip, or over it near the bottom edge; never off screen. */
interface PopoverAt {
  left: number;
  top: number;
  arrowX: number;
  below: boolean;
}

const POPOVER_W = 280;
const EDGE = 8;

/** The viewport (a desktop's outside a browser: tests render without a window). */
function viewport(): { w: number; h: number } {
  return typeof window !== 'undefined' ? { w: window.innerWidth, h: window.innerHeight } : { w: 1280, h: 720 };
}

function placePopover(chip: DOMRect, vw: number, vh: number): PopoverAt {
  const w = Math.min(POPOVER_W, vw - EDGE * 2);
  const cx = chip.left + chip.width / 2;
  const left = Math.max(EDGE, Math.min(vw - w - EDGE, cx - w / 2));
  // below unless the chip sits in the lower half and there is more room above
  const below = chip.bottom + 120 < vh || chip.top < vh / 2;
  return { left, top: below ? chip.bottom + 10 : chip.top - 10, arrowX: Math.max(14, Math.min(w - 14, cx - left)), below };
}

/** The rule popover of a chip (fixed to the viewport, above everything through the portal). */
function RulePopover(p: { id: string; anchor: HTMLElement; title: ComponentChildren; text: string; onClose: () => void; testid?: string }) {
  const portal = useContext(PortalContext);
  const [at, setAt] = useState<PopoverAt | null>(null);
  useLayoutEffect(() => {
    const place = (): void => setAt(placePopover(p.anchor.getBoundingClientRect(), viewport().w, viewport().h));
    place();
    const win = typeof window !== 'undefined' ? window : null;
    win?.addEventListener('resize', place);
    return () => win?.removeEventListener('resize', place);
  }, [p.anchor]);
  useEffect(() => {
    // a tap anywhere else, Escape or a scroll closes it (the chip's own tap toggles it)
    const down = (e: PointerEvent): void => {
      const target = e.target as Node | null;
      if (target && typeof p.anchor.contains === 'function' && p.anchor.contains(target)) return;
      p.onClose();
    };
    const key = (e: KeyboardEvent): void => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      p.onClose();
    };
    const scroll = (): void => p.onClose();
    const win = typeof window !== 'undefined' ? window : null;
    document.addEventListener('pointerdown', down, true);
    document.addEventListener('keydown', key, true);
    win?.addEventListener('scroll', scroll, true);
    return () => {
      document.removeEventListener('pointerdown', down, true);
      document.removeEventListener('keydown', key, true);
      win?.removeEventListener('scroll', scroll, true);
    };
  }, [p.anchor, p.onClose]);
  if (!at) return null;
  const style = at.below ? { left: `${at.left}px`, top: `${at.top}px`, '--kw-arrow-x': `${at.arrowX}px` } : { left: `${at.left}px`, bottom: `${viewport().h - at.top}px`, '--kw-arrow-x': `${at.arrowX}px` };
  const body = (
    <div id={p.id} class={`ui-kw-pop${at.below ? ' is-below' : ' is-above'}`} role="tooltip" data-testid={p.testid ?? 'kw-rule'} style={style}>
      <div class="ui-kw-pop__title">{p.title}</div>
      <p class="ui-kw-pop__text">{p.text}</p>
    </div>
  );
  return portal.current ? createPortal(body, portal.current) : body;
}

/** The small "i" that says a chip opens its rule. */
function InfoDot() {
  return (
    <svg class="ui-kw-chip__info" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
      <circle cx="8" cy="8" r="6.6" fill="none" stroke="currentColor" stroke-width="1.5" />
      <path d="M8 7.2v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
      <circle cx="8" cy="4.7" r="1.05" fill="currentColor" />
    </svg>
  );
}

type ChipSize = 'sm' | 'md';

/** One chip: a badge and a label; a button that opens its rule, or a plain label (`still`). */
function Chip(p: { kind: 'keyword' | 'formation'; badge: ComponentChildren; label: string; ruleTitle: string; rule: string; size?: ChipSize; still?: boolean; testid?: string; data?: string }) {
  const { t, sound } = useKit();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const id = `kw-rule-${useId().replace(/[^\w-]/g, '')}`;
  const size = p.size ?? 'md';
  const cls = `ui-kw-chip ui-kw-chip--${size} ui-kw-chip--${p.kind}`;
  if (p.still) {
    return (
      <span class={`${cls} is-still`} data-testid={p.testid} data-kw={p.data}>
        {p.badge}
        <span class="ui-kw-chip__label">{p.label}</span>
      </span>
    );
  }
  return (
    <>
      <button
        ref={ref}
        type="button"
        class={`${cls}${open ? ' is-open' : ''}`}
        data-testid={p.testid}
        data-kw={p.data}
        aria-expanded={open ? 'true' : 'false'}
        aria-describedby={open ? id : undefined}
        aria-label={t('ui.kw.chipAria', { name: p.label })}
        onClick={(e) => {
          e.stopPropagation();
          sound?.('ui_toggle');
          setOpen((o) => !o);
        }}
      >
        {p.badge}
        <span class="ui-kw-chip__label">{p.label}</span>
        <InfoDot />
      </button>
      {open && ref.current ? (
        <RulePopover
          id={id}
          anchor={ref.current}
          title={
            <>
              {p.badge}
              <b>{p.ruleTitle}</b>
            </>
          }
          text={p.rule}
          onClose={() => setOpen(false)}
          testid={p.testid ? `${p.testid}-rule` : undefined}
        />
      ) : null}
    </>
  );
}

/** The keyword chip of a signature family (A18.17.9), or of its variant (drop 3: Repair, Mend, Decoys, Brood). */
export function KeywordChip(p: { family: SignatureFamily; variant?: string | null | undefined; size?: ChipSize; still?: boolean; testid?: string }) {
  const { t } = useKit();
  const px = (p.size ?? 'md') === 'sm' ? 18 : 22;
  const v = p.variant ?? null;
  const name = t(kwName(p.family, v));
  return (
    <Chip
      kind="keyword"
      badge={<KeywordBadge family={p.family} variant={v} size={px} />}
      label={name}
      ruleTitle={name}
      rule={t(kwRule(p.family, v))}
      {...(p.size ? { size: p.size } : {})}
      {...(p.still ? { still: true } : {})}
      testid={p.testid ?? 'kw-chip'}
      data={v ? `${p.family}.${v}` : p.family}
    />
  );
}

/** The "Forms: Shield Wall" chip of a formation role (A18.17.5); its rule lists each formation's own line. */
export function FormationChip(p: { kinds: readonly FormationKind[]; size?: ChipSize; still?: boolean; testid?: string }) {
  const { t } = useKit();
  if (p.kinds.length === 0) return null;
  const px = (p.size ?? 'md') === 'sm' ? 18 : 22;
  const names = p.kinds.map((k) => t(formationName(k)));
  const label = t('ui.kw.forms', { names: names.join(t('ui.kw.formsJoin')) });
  return (
    <Chip
      kind="formation"
      badge={<KeywordBadge formation size={px} />}
      label={label}
      ruleTitle={label}
      rule={p.kinds.map((k) => t(formationRule(k))).join(' ')}
      {...(p.size ? { size: p.size } : {})}
      {...(p.still ? { still: true } : {})}
      testid={p.testid ?? 'kw-forms'}
      data={p.kinds.join(' ')}
    />
  );
}

/**
 * A card's keywords inline, inside a line of text: each a small badge and its name, no pill (the tray's tip puts them on
 * its class line, where a pill row would cost the tip a line or two at 844 × 340). Labels only, like a still chip.
 */
export function KeywordInline(p: { keywords: CardKeywords | null; testid?: string }) {
  const { t } = useKit();
  const k = p.keywords;
  if (!k) return null;
  const forms = k.formations.length > 0 ? t('ui.kw.forms', { names: k.formations.map((f) => t(formationName(f))).join(t('ui.kw.formsJoin')) }) : null;
  return (
    <span class="ui-kw-inline" data-testid={p.testid ?? 'kw-inline'}>
      {k.family ? (
        <span class="ui-kw-inline__item" data-kw={k.variant ? `${k.family}.${k.variant}` : k.family}>
          <KeywordBadge family={k.family} variant={k.variant} size={16} />
          <span class="ui-kw-inline__name">{t(kwName(k.family, k.variant))}</span>
        </span>
      ) : null}
      {forms ? (
        <span class="ui-kw-inline__item" data-kw={k.formations.join(' ')}>
          <KeywordBadge formation size={16} />
          <span class="ui-kw-inline__name">{forms}</span>
        </span>
      ) : null}
    </span>
  );
}

/** A card's keyword chips side by side (the card tip, the tray's tip): its family, then its formations. */
export function KeywordRow(p: { keywords: CardKeywords | null; size?: ChipSize; still?: boolean; testid?: string }) {
  const k = p.keywords;
  if (!k) return null;
  return (
    <span class="ui-kw-row" data-testid={p.testid ?? 'kw-row'}>
      {k.family ? <KeywordChip family={k.family} variant={k.variant} {...(p.size ? { size: p.size } : {})} {...(p.still ? { still: true } : {})} /> : null}
      <FormationChip kinds={k.formations} {...(p.size ? { size: p.size } : {})} {...(p.still ? { still: true } : {})} />
    </span>
  );
}
