/**
 * The Card Album (owner request 2026-09-30: "a page with a long scroll like a Pokedex, where you can
 * see which ones you have and which you do not have in each age"; ui-plan 4.3).
 *
 * - One long vertical scroll grouped by age. Each age has a sticky header with its glyph, name,
 *   completion ("12/17") and a bar that fills to gold when the age is complete.
 * - Every troop, turret and power card is a numbered tile (No. 1 is the first Stone troop; numbers
 *   never change with filters). Owned cards are in full colour with their level and copies; missing
 *   ones are dark silhouettes with a "?" and where to find them. Tap any tile for Card detail.
 * - A sticky bar on top (item 61, finding 17): the total ("110/136 found", 81%), one age picker that names
 *   the age in view ("Stone Age · 20/34 ▾") and opens a list of every age with its count (a choice glides
 *   there), and Filters (All / Have / Missing, rarity, class).
 * - Smooth on phones: sections render lazily (`content-visibility`) and the jump honours Reduce motion.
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
import { AGE_COLOR, AgeGlyph, CaretIcon, CheckIcon, FilterIcon, RarityGem, StarIcon } from '../../components/icons';
import { onGridKeyDown } from '../../components/keys';
import { Sheet } from '../../components/Modal';
import { reducedMotion } from '../../components/motion';
import { useUi } from '../context';
import { capsuleArenaFor } from '../model/armyAge';
import { cardTile } from '../model/cards';
import { activeDexFilters, DEX_FILTER, dexOf, type DexFilter, type DexOwn } from '../model/dex';
import { powerSourceText } from '../model/powerText';
import { browserEnv, sectionTop, startJump } from './albumJump';
import { filterByKeyword, keywordChips, type KeywordPick } from './keywordFilter';
import type { AlbumPlace } from './albumPlace';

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
export function CardDex(p: { age?: AgeId | undefined; own?: DexOwn | undefined; place?: AlbumPlace } = {}) {
  const { save, content, t, router, sound, locale } = useUi();
  const s = save.value;
  // an album left for a Card detail comes back with its filters (`place`, R6 battle review finding 1)
  const place = p.place;
  const [f, setF] = useState<DexFilter>(() => place?.filter ?? { ...DEX_FILTER, own: p.own ?? 'all' });
  // A18.17.9: the keyword filter, only for content whose cards carry signatures (drop-1 content until the switch-on)
  const [kw, setKw] = useState<KeywordPick>(place?.kw ?? 'all');
  useEffect(() => {
    if (!place) return;
    place.filter = f;
    place.kw = kw;
  }, [f, kw]);
  const families = keywordChips(content, CLASSES.map((c) => ({ cls: c, name: t(CLASS_NAME_KEY[c]) })), t, locale);
  const [sheet, setSheet] = useState(false);
  /** The age list (the picker's sheet) is open. */
  const [ages, setAges] = useState(false);
  /** The age picked in the list: the glide starts once the list has closed and focus is back on the picker. */
  const picked = useRef<AgeId | null>(null);
  const agesClose = useRef<(() => void) | null>(null);
  const [inView, setInView] = useState<AgeId>(p.age ?? content.order.ages[0] ?? 'stone');
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const dex = filterByKeyword(dexOf(s, content, f), content, kw);
  const pct = dex.total > 0 ? Math.round((dex.owned / dex.total) * 100) : 0;
  const source = useSourceLine();
  // Have / Missing lives in the Filters sheet now (item 61), so it counts on the Filters button too
  const count = activeDexFilters(f) + (kw !== 'all' ? 1 : 0);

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
  /** The place was restored (or there was none): from then on scrolling records it. */
  const restored = useRef(false);

  // The age picker names the section at the top while scrolling (rAF-throttled, passive). While a jump runs, it keeps
  // the chosen age: the jump's instant pre-jump lands in the age before the target and its glide crosses into the
  // target, and naming each on the way would flicker (album-hang).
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
      let curSec: HTMLElement | null = null;
      for (const sec of Array.from(box.querySelectorAll<HTMLElement>('[data-dex-age]'))) {
        if (sec.getBoundingClientRect().top <= top + 4) {
          cur = sec.dataset['dexAge'] as AgeId;
          curSec = sec;
        }
      }
      if (cur) setInView(cur);
      // remember the place for a return from a Card detail: the section at the top and how far into it
      if (place && restored.current) {
        if (cur && curSec) place.at = { age: cur, offset: Math.round(scroller.scrollTop - sectionTop(scroller, curSec)) };
        else delete place.at;
      }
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

  // The age list has closed (after its exit motion, focus back on the picker): glide to the age picked in it. Started
  // earlier, the focus coming back mid-glide stopped the smooth scroll and the landing check had to finish it instantly.
  useEffect(() => {
    if (ages || !picked.current) return;
    const age = picked.current;
    picked.current = null;
    jump(age);
  }, [ages]);

  function jump(age: AgeId, instant = false, offset = 0) {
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
      target: () => sectionTop(scroller, sec) + offset,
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
      // a tap in the sticky bar (the picker) is not a hand on the album's scroll
      ignoreHand: (e) => e.target instanceof Element && e.target.closest('.dex-bar') !== null,
      onEnd: () => {
        if (cancelJump.current === stop) cancelJump.current = null;
      },
    });
    cancelJump.current = stop;
  }

  // Opened for an age (from Army): start at that age's section, instantly (the jump measures the lazy sections
  // above it and corrects once their real heights are in).
  // Back from a Card detail: the album's own place instead, the section and the distance into it (the same jump).
  useLayoutEffect(() => {
    const at = place?.at;
    restored.current = true;
    if (at) {
      jump(at.age, true, at.offset);
      return;
    }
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
          {(() => {
            const cur = dex.ages.find((a) => a.age === inView) ?? dex.ages[0];
            if (!cur) return null;
            const label = t('ui.dex.agePick', { age: t(ageNameKey(cur.age)), n: cur.owned, max: cur.total });
            return (
              <span class="dex-agepick" data-dex-in-view={cur.age} data-testid="dex-agepick-wrap" style={{ '--age': AGE_COLOR[cur.age].accent }}>
                <Button
                  kind="secondary"
                  size="s"
                  icon={
                    <span class="dex-agepick__glyph" key={cur.age}>
                      <AgeGlyph age={cur.age} size={18} />
                    </span>
                  }
                  label={`${t('ui.dex.jump')}: ${label}`}
                  testid="dex-agepick"
                  onClick={() => setAges(true)}
                >
                  <span class="dex-agepick__row">
                    <span class="dex-agepick__text" key={cur.age}>
                      {label}
                    </span>
                    <CaretIcon size={16} />
                  </span>
                </Button>
              </span>
            );
          })()}
          <Button kind="secondary" size="s" icon={<FilterIcon size={18} />} testid="dex-filters" class={count ? 'is-on' : ''} onClick={() => setSheet(true)}>
            {count ? `${t('ui.dex.filters')} · ${count}` : t('ui.dex.filters')}
          </Button>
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

      {ages ? (
        <Sheet title={t('ui.dex.jump')} closeRef={agesClose} onClose={() => setAges(false)} testid="dex-age-sheet">
          <ul class="dex-agelist" role="list">
            {dex.ages.map((a) => {
              const done = a.owned === a.total;
              const on = a.age === inView;
              const empty = a.entries.length === 0;
              return (
                <li key={a.age}>
                  <button
                    type="button"
                    class={`dex-ageopt${on ? ' is-on' : ''}${done ? ' is-done' : ''}`}
                    style={{ '--age': AGE_COLOR[a.age].accent }}
                    data-testid={`dex-age-opt-${a.age}`}
                    aria-current={on ? 'true' : undefined}
                    disabled={empty}
                    onClick={() => {
                      sound?.('ui_tab');
                      picked.current = a.age;
                      agesClose.current?.();
                    }}
                  >
                    <span class="ui-agechip dex-ageopt__glyph" aria-hidden="true">
                      <AgeGlyph age={a.age} size={22} />
                    </span>
                    <span class="dex-ageopt__name">{t(ageNameKey(a.age))}</span>
                    <span class="dex-meter dex-ageopt__meter" aria-hidden="true">
                      <span style={{ width: `${a.total > 0 ? Math.round((a.owned / a.total) * 100) : 0}%` }} />
                    </span>
                    <span class="dex-ageopt__count">
                      {done ? <CheckIcon size={14} /> : null}
                      {t('ui.dex.ageCount', { n: a.owned, max: a.total })}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Sheet>
      ) : null}

      {sheet ? (
        <Sheet title={t('ui.dex.filters')} onClose={() => setSheet(false)} testid="dex-filter-sheet" icon={<FilterIcon size={22} />}>
          <div class="dex-filter">
            <h4 class="dex-filter__label">{t('ui.dex.show')}</h4>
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
                  setF(DEX_FILTER);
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
