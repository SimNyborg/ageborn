/**
 * The Card Album (owner request 2026-09-30: "a page with a long scroll like a Pokedex, where you can
 * see which ones you have and which you do not have in each age"; ui-plan 4.3).
 *
 * - One long vertical scroll grouped by age. Each age has a sticky header with its glyph, name,
 *   completion ("12/17") and a bar that fills to gold when the age is complete.
 * - Every troop, turret and power card is a numbered tile (No. 1 is the first Stone troop; numbers
 *   never change with filters). Owned cards are in full colour with their level and copies; missing
 *   ones are dark silhouettes with a "?" and where to find them. Tap any tile for Card detail.
 * - A sticky bar on top: the total ("110/136 found", 81%), Have / Missing / All, a Filters sheet
 *   (rarity, class) and a strip of age chips that jump to an age and light up for the age in view.
 * - Smooth on phones: sections render lazily (`content-visibility`), chips scroll smoothly, and the
 *   jump honours Reduce motion.
 */
import { cardWarPathPlace } from '@/content/warPathChapters';
import { ageNameKey, rarityNameKey } from '@/content/keys';
import type { AgeId, Rarity } from '@/contracts';
import { UNIT_CLASSES, type CardClass } from '@/core/cardClass';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Button } from '../../components/Button';
import { CardTile } from '../../components/CardTile';
import { CLASS_NAME_KEY, ClassIcon } from '../../components/ClassIcon';
import { cardKeywords, kwName, parseKeywordKey } from '../../components/keyword';
import { KeywordBadge } from '../../components/KeywordChip';
import { Segmented } from '../../components/Controls';
import { AGE_COLOR, AgeGlyph, CheckIcon, FilterIcon, RarityGem, StarIcon } from '../../components/icons';
import { onGridKeyDown } from '../../components/keys';
import { Sheet } from '../../components/Modal';
import { reducedMotion } from '../../components/motion';
import { useUi } from '../context';
import { capsuleArenaFor } from '../model/armyAge';
import { cardTile } from '../model/cards';
import { activeDexFilters, DEX_FILTER, dexOf, type DexFilter, type DexOwn } from '../model/dex';
import { powerSourceText } from '../model/powerText';
import { browserEnv, sectionTop, startJump } from './albumJump';
import { stripScrollFor } from './chipStrip';
import { filterByKeyword, keywordChips, type KeywordPick } from './keywordFilter';

const RARITIES: readonly Rarity[] = ['common', 'rare', 'epic', 'legendary'];
const CLASSES: readonly CardClass[] = [...UNIT_CLASSES, 'turret', 'power'];

/** Each age section keeps its laid-out height as its size for when it is lazy again. The size is plain px, not
 *  `auto <h>px`: with `auto`, a section the engine drew before (under another filter) keeps that remembered size,
 *  which beats the fallback, so after a filter a lazy section can stand a tile row taller than it is. The jump lands
 *  on that layout, then the section draws in at its real height and, in an engine without scroll anchoring (WebKit),
 *  the target moves (fix-album round 6: Medieval 217 px off after Missing, at 1280x720). The pass's measure is the
 *  truth for the shown cards and width; a drawn section shows its real height regardless.
 *  All heights are read before any is written, so the whole album is laid out once, not once per section. */
function keepSizes(box: HTMLElement): void {
  const secs = Array.from(box.querySelectorAll<HTMLElement>('[data-dex-age]'));
  const heights = secs.map((sec) => sec.offsetHeight);
  secs.forEach((sec, i) => sec.style.setProperty('contain-intrinsic-size', `${heights[i]}px`));
}

/** Where a missing card comes from, in full (the album has room for it). */
function useSourceLine() {
  const { save, content, t } = useUi();
  return (id: string): string => {
    const p = content.powers[id];
    if (p) return powerSourceText(p, t, cardWarPathPlace(content, p));
    const age = content.units[id]?.age ?? content.turrets[id]?.age;
    const arena = age ? capsuleArenaFor(save.value, content, age) : null;
    return arena === null ? t('ui.dex.src.capsule') : t('ui.dex.src.capsuleArena', { n: arena });
  };
}

/**
 * `age`: open scrolled to that age (Army's age tab); `own`: open with that Have / Missing choice
 * (Army's Locked row opens on Missing).
 */
export function CardDex(p: { age?: AgeId | undefined; own?: DexOwn | undefined } = {}) {
  const { save, content, t, router, sound, locale } = useUi();
  const s = save.value;
  const [f, setF] = useState<DexFilter>(() => ({ ...DEX_FILTER, own: p.own ?? 'all' }));
  // A18.17.9: the keyword filter, only for content whose cards carry signatures (drop-1 content until the switch-on)
  const [kw, setKw] = useState<KeywordPick>('all');
  const families = keywordChips(content, CLASSES.map((c) => ({ cls: c, name: t(CLASS_NAME_KEY[c]) })), t, locale);
  const [sheet, setSheet] = useState(false);
  const [inView, setInView] = useState<AgeId>(p.age ?? content.order.ages[0] ?? 'stone');
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const chips = useRef<HTMLDivElement>(null);
  const dex = filterByKeyword(dexOf(s, content, f), content, kw);
  const pct = dex.total > 0 ? Math.round((dex.owned / dex.total) * 100) : 0;
  const source = useSourceLine();
  const count = activeDexFilters({ ...f, own: 'all' }) + (kw !== 'all' ? 1 : 0);

  // The sticky age headers sit under the sticky bar: where it ends is a CSS variable (it wraps on phones).
  useLayoutEffect(() => {
    const el = bar.current;
    const box = root.current;
    if (!el || !box || typeof ResizeObserver === 'undefined') return;
    const set = () => {
      // where a stuck age header starts: the stuck bar's top (its sticky offset) plus its height
      const top = parseFloat(getComputedStyle(el).top) || 0;
      box.style.setProperty('--dex-head-top', `${Math.round(top + el.offsetHeight)}px`);
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // The running age-chip jump, if any: its stop function (see `jump`).
  const cancelJump = useRef<(() => void) | null>(null);

  // The age chip of the section at the top lights up while scrolling (rAF-throttled, passive). While a chip jump runs,
  // the tapped chip stays lit: the jump's instant pre-jump lands in the age before the target and its glide crosses
  // into the target, and lighting each on the way slid the chip strip there and back under the finger (album-hang).
  useLayoutEffect(() => {
    const box = root.current;
    const scroller = box?.closest?.('.ui-screen__body') as HTMLElement | null;
    if (!box || !scroller || typeof requestAnimationFrame !== 'function') return;
    let raf = 0;
    const check = () => {
      raf = 0;
      if (cancelJump.current) return;
      const top = (bar.current?.getBoundingClientRect().bottom ?? 0) + 8;
      let cur: AgeId | null = null;
      for (const sec of Array.from(box.querySelectorAll<HTMLElement>('[data-dex-age]'))) {
        if (sec.getBoundingClientRect().top <= top + 4) cur = sec.dataset['dexAge'] as AgeId;
      }
      if (cur) setInView(cur);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    check();
    return () => {
      scroller.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [f]);

  // Keep the lit chip in view inside its strip: the strip moves only when the lit chip is out of view, and then centres
  // it. Centring it on every change slid every chip whenever the album crossed a section, the one about to be tapped
  // included (album-hang, chipStrip.ts).
  useLayoutEffect(() => {
    const strip = chips.current;
    const on = strip?.querySelector?.(`[data-dex-chip="${inView}"]`) as HTMLElement | null;
    if (!strip || !on || typeof strip.scrollTo !== 'function' || typeof on.getBoundingClientRect !== 'function') return;
    const s = strip.getBoundingClientRect();
    const c = on.getBoundingClientRect();
    const left = stripScrollFor(
      { left: s.left, right: s.right, scrollLeft: strip.scrollLeft, clientWidth: strip.clientWidth, scrollWidth: strip.scrollWidth },
      { left: c.left, right: c.right },
    );
    if (left !== null) strip.scrollTo({ left, behavior: reducedMotion(strip) ? 'auto' : 'smooth' });
  }, [inView]);

  // A jump measures first: the sections render lazily (`content-visibility`), and one never drawn counts as its
  // 420 px placeholder, so a jump right after opening landed sections early (taller sections above the target grew
  // as they rendered in). `is-measuring` lays every section out for real for one frame: the jump (albumJump) waits a
  // frame, then each section keeps its measured height as its fallback size and the pass goes, before the scroll
  // starts. The sections are lazy again at their real sizes (remembered by `contain-intrinsic-size: auto`, or the
  // fallback in an engine that does not remember them), so nothing changes size under the smooth scroll (WebKit
  // stopped 900 px early), and the jump follows the target after it settles and corrects the landing whenever it is
  // off. The pass is not held during the scroll: every layout a frame needs would lay out the whole album, which
  // starved CI's WebKit (fix-album round 3). Once measured, the sizes stay known, so only the first jump measures,
  // and again after a filter, a new card or a new width changes the sections (review N2, fix-album FIX 1).
  const measuredFor = useRef<string | null>(null);
  const shownKey = `${JSON.stringify(f)}|${kw}|${dex.owned}`;
  useEffect(
    () => () => {
      cancelJump.current?.();
      cancelJump.current = null;
    },
    [],
  );

  function jump(age: AgeId, instant = false) {
    const box = root.current;
    const sec = box?.querySelector?.(`[data-dex-age="${age}"]`) as HTMLElement | null;
    const scroller = box?.closest?.('.ui-screen__body') as HTMLElement | null;
    if (!box || !sec) return;
    setInView(age);
    cancelJump.current?.();
    cancelJump.current = null;
    const smooth = !instant && !reducedMotion(sec);
    if (!scroller || typeof scroller.scrollTo !== 'function' || typeof requestAnimationFrame !== 'function') {
      if (typeof sec.scrollIntoView === 'function') sec.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' });
      return;
    }
    const key = `${shownKey}|${box.clientWidth}`;
    const measure = measuredFor.current !== key;
    if (measure) {
      measuredFor.current = key;
      box.classList.add('is-measuring');
    }
    let kept = false;
    const stop = startJump({
      scroller,
      target: () => sectionTop(scroller, sec),
      smooth,
      wait: measure,
      measured: () => {
        keepSizes(box);
        kept = true;
        box.classList.remove('is-measuring');
      },
      hasScrollEnd: 'onscrollend' in scroller,
      env: browserEnv,
      release: () => {
        // cut off before its sizes were kept (a second tap in the same frame): the next jump measures again
        if (measure && !kept) measuredFor.current = null;
        box.classList.remove('is-measuring');
      },
      // dragging the chip strip sideways is not a hand on the album's scroll
      ignoreHand: (e) => e.target instanceof Element && e.target.closest('.dex-bar') !== null,
      onEnd: () => {
        if (cancelJump.current === stop) cancelJump.current = null;
      },
    });
    cancelJump.current = stop;
  }

  // Opened for an age (from Army): start at that age's section, instantly (the jump measures the lazy sections
  // above it and corrects once their real heights are in).
  useLayoutEffect(() => {
    const age = p.age;
    if (!age || age === content.order.ages[0]) return;
    jump(age, true);
  }, []);

  const shownAges = dex.ages.filter((a) => a.entries.length > 0);

  // The sections, made again only when what they show changes: the lit chip (`inView`) changes at every tap and for
  // every section a scroll passes, and re-making 272 tiles each time was a large part of a jump's cost on a slow
  // engine (fix-album round 3). Preact skips a subtree whose element is the same object as last time.
  const sections = useMemo(
    () => (
      <>
        {shownAges.map((a) => {
          const done = a.owned === a.total;
          const pctAge = a.total > 0 ? Math.round((a.owned / a.total) * 100) : 0;
          const arena = capsuleArenaFor(s, content, a.age);
          // one grid per album group (item 15's crews), else one for the age
          const grid = (entries: typeof a.entries) => (
            <div class="dex-grid" onKeyDown={onGridKeyDown}>
              {entries.map((e, i) => {
                const keywords = cardKeywords(content, e.id);
                const tile = { ...cardTile(s, content, e.id, t)!, keywords };
                return (
                  <div key={e.id} class={`dex-tile${e.owned ? '' : ' is-missing'}${tile.legendary ? ' has-crown' : ''}`} style={{ '--i': Math.min(i, 10) }} data-testid={`dex-${e.id}`} data-tile="">
                    <span class="dex-tile__no" data-tag="">
                      {t('ui.dex.number', { n: String(e.no).padStart(3, '0') })}
                    </span>
                    <CardTile
                      card={tile}
                      size="md"
                      grid
                      showCopies={e.owned}
                      testid={`card-${e.id}`}
                      label={e.owned ? undefined : `${t('ui.dex.number', { n: e.no })}: ${tile.name}. ${t('ui.dex.missing')}. ${source(e.id)}`}
                      onClick={() => {
                        sound?.('card_lift');
                        router.go({ id: 'cardDetail', card: e.id });
                      }}
                    />
                    {keywords?.family ? (
                      <span class="dex-tile__kw" data-tag="" data-testid={`dex-tilekw-${e.id}`}>
                        <KeywordBadge family={keywords.family} variant={keywords.variant} size={16} />
                        {t(kwName(keywords.family, keywords.variant))}
                      </span>
                    ) : null}
                    {e.owned ? null : (
                      <>
                        <span class="dex-tile__q" aria-hidden="true">
                          ?
                        </span>
                        <span class="dex-tile__src" data-tag="" data-testid={`dex-src-${e.id}`}>
                          {source(e.id)}
                        </span>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          );
          return (
            <section key={a.age} class={`dex-age${done ? ' is-done' : ''}`} data-dex-age={a.age} data-testid={`dex-age-${a.age}`} aria-labelledby={`dex-h-${a.age}`} style={{ '--age': AGE_COLOR[a.age].accent, '--age-main': AGE_COLOR[a.age].main }}>
              <header class="dex-age__head">
                <span class="ui-agechip dex-age__glyph" aria-hidden="true">
                  <AgeGlyph age={a.age} size={22} />
                </span>
                <span class="dex-age__titles">
                  <h3 id={`dex-h-${a.age}`} class="dex-age__name">
                    {t(ageNameKey(a.age))}
                  </h3>
                  {arena !== null && !done ? <small class="dex-age__note">{t('ui.dex.src.capsuleArena', { n: arena })}</small> : null}
                </span>
                <span class="dex-age__count" data-testid={`dex-count-${a.age}`}>
                  {done ? (
                    <span class="dex-age__done" data-tag="">
                      <StarIcon size={14} /> {t('ui.dex.complete')}
                    </span>
                  ) : null}
                  <b>{t('ui.dex.ageCount', { n: a.owned, max: a.total })}</b>
                </span>
                <span class="dex-meter dex-meter--age" aria-hidden="true">
                  <span style={{ width: `${pctAge}%` }} />
                </span>
              </header>
              {a.groups
                ? a.groups.map((g) => (
                    <div key={g.key} class="dex-crew" data-testid={`dex-crew-${g.key.split('.').pop()}`}>
                      <h4 class="dex-crew__name">
                        {t(g.key)}
                        <small>{g.entries.length}</small>
                      </h4>
                      {grid(g.entries)}
                    </div>
                  ))
                : grid(a.entries)}
            </section>
          );
        })}
      </>
    ),
    [s, content, t, locale, f, kw, sound, router],
  );


  return (
    <div class="dex" ref={root} data-testid="dex">
      <div class="dex-bar" ref={bar} data-testid="dex-bar">
        <div class="dex-bar__row">
          <div class="dex-total" data-testid="dex-total" aria-label={t('ui.dex.found', { n: dex.owned, max: dex.total })}>
            <span class="dex-total__text">
              <b>{t('ui.dex.found', { n: dex.owned, max: dex.total })}</b>
              <small>{t('ui.dex.percent', { pct })}</small>
            </span>
            <span class="dex-meter" aria-hidden="true">
              <span style={{ width: `${pct}%` }} />
            </span>
          </div>
          <Segmented<DexOwn>
            label={t('ui.dex.show')}
            value={f.own}
            size="sm"
            testid="dex-own"
            onChange={(own) => setF({ ...f, own })}
            options={[
              { value: 'all', label: t('ui.dex.all') },
              { value: 'owned', label: t('ui.dex.owned') },
              { value: 'missing', label: t('ui.dex.missingFilter') },
            ]}
          />
          <Button kind="secondary" size="s" icon={<FilterIcon size={18} />} testid="dex-filters" class={count ? 'is-on' : ''} onClick={() => setSheet(true)}>
            {count ? `${t('ui.dex.filters')} · ${count}` : t('ui.dex.filters')}
          </Button>
        </div>
        <div class="dex-chips" ref={chips} role="navigation" aria-label={t('ui.dex.jump')}>
          {dex.ages.map((a) => {
            const done = a.owned === a.total;
            return (
              <button
                key={a.age}
                type="button"
                class={`dex-chip${inView === a.age ? ' is-on' : ''}${done ? ' is-done' : ''}`}
                style={{ '--age': AGE_COLOR[a.age].accent }}
                data-dex-chip={a.age}
                data-testid={`dex-chip-${a.age}`}
                aria-label={`${t(ageNameKey(a.age))}: ${t('ui.dex.ageCount', { n: a.owned, max: a.total })}`}
                aria-current={inView === a.age ? 'true' : undefined}
                onClick={() => {
                  sound?.('ui_tab');
                  jump(a.age);
                }}
              >
                <span class="dex-chip__face">
                  <span class="dex-chip__glyph" aria-hidden="true">
                    <AgeGlyph age={a.age} size={18} />
                  </span>
                  <span class="dex-chip__count">
                    {done ? <CheckIcon size={12} /> : null}
                    {t('ui.dex.ageCount', { n: a.owned, max: a.total })}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {shownAges.length === 0 ? (
        <div class="dex-empty" data-testid="dex-empty">
          <p>{t('ui.dex.none')}</p>
          <Button
            kind="secondary"
            size="s"
            testid="dex-clear"
            onClick={() => {
              setF(DEX_FILTER);
              setKw('all');
            }}
          >
            {t('ui.dex.clear')}
          </Button>
        </div>
      ) : null}

      {sections}

      {sheet ? (
        <Sheet title={t('ui.dex.filters')} onClose={() => setSheet(false)} testid="dex-filter-sheet" icon={<FilterIcon size={22} />}>
          <div class="dex-filter">
            <h4 class="dex-filter__label">{t('ui.dex.rarity')}</h4>
            <Segmented<Rarity | 'all'>
              label={t('ui.dex.rarity')}
              value={f.rarity}
              size="sm"
              testid="dex-rarity"
              onChange={(rarity) => setF({ ...f, rarity })}
              options={[{ value: 'all', label: t('ui.dex.anyRarity') }, ...RARITIES.map((r) => ({ value: r, label: t(rarityNameKey(r)), icon: <RarityGem rarity={r} size={16} /> }))]}
            />
            <h4 class="dex-filter__label">{t('ui.dex.class')}</h4>
            <div class="dex-filter__classes" role="group" aria-label={t('ui.dex.class')}>
              <button type="button" class={`dex-fchip${f.cls === 'all' ? ' is-on' : ''}`} aria-pressed={f.cls === 'all'} onClick={() => {
                sound?.('ui_toggle');
                setF({ ...f, cls: 'all' });
              }} data-testid="dex-class-all">
                <span>{t('ui.dex.anyClass')}</span>
              </button>
              {CLASSES.map((c) => (
                <button key={c} type="button" class={`dex-fchip${f.cls === c ? ' is-on' : ''}`} aria-pressed={f.cls === c} onClick={() => {
                  sound?.('ui_toggle');
                  setF({ ...f, cls: f.cls === c ? 'all' : c });
                }} data-testid={`dex-class-${c}`}>
                  <ClassIcon id={c} size={20} />
                  <span>{t(CLASS_NAME_KEY[c])}</span>
                </button>
              ))}
            </div>
            {families.length > 0 ? (
              <>
                <h4 class="dex-filter__label">{t('ui.dex.keyword')}</h4>
                <div class="dex-filter__classes dex-filter__kws" role="group" aria-label={t('ui.dex.keyword')}>
                  <button
                    type="button"
                    class={`dex-fchip${kw === 'all' ? ' is-on' : ''}`}
                    aria-pressed={kw === 'all'}
                    onClick={() => {
                      sound?.('ui_toggle');
                      setKw('all');
                    }}
                    data-testid="dex-kw-all"
                  >
                    <span>{t('ui.dex.anyKeyword')}</span>
                  </button>
                  {families.map((k) => {
                    const chip = parseKeywordKey(k);
                    return (
                      <button
                        key={k}
                        type="button"
                        class={`dex-fchip${kw === k ? ' is-on' : ''}`}
                        aria-pressed={kw === k}
                        onClick={() => {
                          sound?.('ui_toggle');
                          setKw(kw === k ? 'all' : k);
                        }}
                        data-testid={`dex-kw-${k}`}
                      >
                        <KeywordBadge family={chip.family} variant={chip.variant} size={20} />
                        <span>{t(kwName(chip.family, chip.variant))}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : null}
            <div class="dex-filter__foot">
              <Button
                kind="tertiary"
                size="s"
                testid="dex-filter-clear"
                onClick={() => {
                  setF({ ...DEX_FILTER, own: f.own });
                  setKw('all');
                }}
              >
                {t('ui.dex.clear')}
              </Button>
            </div>
          </div>
        </Sheet>
      ) : null}
    </div>
  );
}
