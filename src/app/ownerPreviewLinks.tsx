/**
 * The owner preview's links (docs/decisions.md, "Owner preview"): with `?dev=1` the preview build's dev page list opens
 * with one row per switch the owner can try (the signature drops, item 15's merge and Samurai Age, the Mint, the upgrade paths, the
 * ranks and Ranked with ranks, lead a troop, the stakes, the match story, the level marks and the rest), each with one line on what it shows, in three groups, sized for a
 * thumb. Loaded only by
 * the dev page list (`src/dev/router.tsx`) in the preview build.
 */
import { useState } from 'preact/hooks';
import { i18n } from '@/i18n';
import { reseedInstalled } from './ownerPreviewStorage';
import { addPreviewStrings } from './ownerPreviewStrings';
import './ownerPreviewLinks.css';

/** One link: its i18n key (`preview.links.<key>` and `<key>Line`) and where it goes, relative to the preview. */
export interface PreviewLink {
  key: string;
  href: string;
}

/** The links in groups (`preview.links.<group>`), in the order the owner meets them. */
export const PREVIEW_GROUPS: readonly { group: string; links: readonly PreviewLink[] }[] = [
  {
    group: 'groupContent',
    links: [
      { key: 'sig1', href: '?dev=1&sig=1' },
      { key: 'sig2', href: '?dev=1&sig=2' },
      { key: 'sig3', href: '?dev=1&sig=3' },
      { key: 'merge', href: '?dev=1&merge=1' },
      { key: 'mergeSig', href: '?dev=1&sig=3&merge=1' },
      { key: 'shogun', href: '?dev=1&shogun=1' },
      { key: 'sigfx', href: '?dev=1#sigfx' },
    ],
  },
  {
    group: 'groupFeatures',
    links: [
      { key: 'mint', href: '?dev=1&mint=1' },
      { key: 'paths', href: '?dev=1&sig=1&paths=1' },
      { key: 'allIn', href: '?dev=1&sig=2&mint=1&paths=1' },
      { key: 'ranked', href: '?dev=1&ranks=1&game=1' },
      { key: 'ranks', href: '?dev=1#ranks' },
      { key: 'ranksScreens', href: '?dev=1&ranks=1#screens' },
      { key: 'lead', href: '?dev=1&lead=1&game=1' },
      { key: 'stakes', href: '?dev=1&stakes=1&game=1' },
      { key: 'story', href: '?dev=1&story=1&stakes=1&game=1' },
      { key: 'marks', href: '?dev=1&marks=1&game=1' },
      { key: 'sound', href: '?dev=1&sound=eleven&game=1' },
      { key: 'founder', href: '?dev=1&founder=1#screens' },
    ],
  },
  {
    group: 'groupSave',
    links: [
      { key: 'plain', href: './' },
      { key: 'live', href: '../' },
    ],
  },
];

/** Every link, in order. */
export const PREVIEW_LINKS: readonly PreviewLink[] = PREVIEW_GROUPS.flatMap((g) => g.links);

function Reseed() {
  const [step, setStep] = useState<'idle' | 'confirm' | 'done'>('idle');
  const label = step === 'confirm' ? i18n.t('preview.links.reseedConfirm') : step === 'done' ? i18n.t('preview.links.reseedDone') : i18n.t('preview.links.reseed');
  return (
    <button
      type="button"
      class={`opl-row opl-reseed${step === 'confirm' ? ' is-confirm' : ''}`}
      data-testid="preview-reseed"
      disabled={step === 'done'}
      onClick={() => {
        if (step === 'idle') return setStep('confirm');
        if (step !== 'confirm') return;
        reseedInstalled();
        setStep('done');
        setTimeout(() => window.location.assign('./'), 600);
      }}
    >
      <span class="opl-name">{label}</span>
      <span class="opl-line">{i18n.t('preview.links.reseedLine')}</span>
    </button>
  );
}

/** The preview's section at the top of the dev page list. */
addPreviewStrings();

export default function OwnerPreviewLinks() {
  const t = (k: string) => i18n.t(`preview.links.${k}`);
  return (
    <section class="opl" data-testid="preview-links">
      <h1 class="opl-title">{t('title')}</h1>
      <p class="opl-intro">{t('intro')}</p>
      {PREVIEW_GROUPS.map((g, i) => (
        <div key={g.group} class="opl-group">
          <h2 class="opl-group-title">{t(g.group)}</h2>
          <ul class="opl-list">
            {g.links.map((l) => (
              <li key={l.key}>
                <a class="opl-row" href={l.href} data-preview-link={l.key}>
                  <span class="opl-name">{t(l.key)}</span>
                  <span class="opl-line">{t(`${l.key}Line`)}</span>
                </a>
              </li>
            ))}
            {i === PREVIEW_GROUPS.length - 1 ? (
              <li>
                <Reseed />
              </li>
            ) : null}
          </ul>
        </div>
      ))}
      <h2 class="opl-sub">{t('devPages')}</h2>
    </section>
  );
}
