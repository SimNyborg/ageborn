/**
 * The founder welcome (queue item 35, design item35 6.4.1): once, on Home, after Customize has unlocked (so the
 * onboarding script is untouched). A limestone card rises over Home; a hand presses onto the wall and leaves its
 * stencil; then the thanks, the date the player qualified by, what the wall gives, and one button, Play, which closes
 * the card and starts nothing (Home's Battle is the next step). The close cross, Escape and back do the same. The
 * card never comes back (`closeFounderWelcome`).
 *
 * It counts as a blocking overlay while it is up, so Home's Battle loses its pulse and its ceremonies wait (U1, U13).
 */
import { createPortal } from 'preact/compat';
import { useEffect, useRef } from 'preact/hooks';
import { Button } from '../../components/Button';
import { CloseIcon } from '../../components/icons';
import { usePortalHost, useKit } from '../../components/kit';
import { trapTab } from '../../components/keys';
import { useBlockingOverlay } from '../../components/overlay';
import { pushBackHandler } from '../../history';
import { useUi } from '../context';
import { founderCloseDate } from '../model/founder';
import { FounderWall } from './FounderWall';

export function FounderWelcome(p: { onClose: () => void }) {
  const { content, t } = useUi();
  const kit = useKit();
  // Mounts once, straight into the UI root, even in the app's first render (release review D7)
  const host = usePortalHost();
  const ready = host !== undefined;
  const card = useRef<HTMLDivElement>(null);
  const onClose = useRef(p.onClose);
  onClose.current = p.onClose;
  useBlockingOverlay(true);

  useEffect(() => {
    if (!ready) return undefined;
    const before = typeof document !== 'undefined' ? (document.activeElement as HTMLElement | null) : null;
    card.current?.querySelector<HTMLElement>('[data-testid="founder-welcome-play"]')?.focus();
    const off = pushBackHandler(() => {
      onClose.current();
      return true;
    });
    return () => {
      off();
      if (before && typeof before.focus === 'function') before.focus();
    };
  }, [ready]);

  const total = content.founder.hands.length;
  const layer = (
    <div
      class="fd-welcome"
      data-testid="founder-welcome"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          e.preventDefault();
          onClose.current();
        } else if (card.current) trapTab(e, card.current);
      }}
    >
      <div ref={card} class="fd-card" role="dialog" aria-modal="true" aria-labelledby="fd-welcome-title" tabIndex={-1}>
        <button type="button" class="ui-modal__close fd-card__close" aria-label={t('founder.welcome.close')} onClick={() => onClose.current()} data-testid="founder-welcome-close">
          <CloseIcon size={22} />
        </button>
        {/* the mark: one hand pressed onto the stone, then the thanks; the wall waits empty for its wins */}
        <div class="fd-card__head">
          <div class="fd-card__wall fd-card__mark">
            <FounderWall hands={1} total={1} press={0} size="mark" />
          </div>
          <h2 class="fd-card__title" id="fd-welcome-title">
            {t('founder.welcome.title')}
          </h2>
          <p class="fd-card__body">{t('founder.welcome.body', { date: founderCloseDate(content, kit.locale) })}</p>
        </div>
        <div class="fd-card__foot">
          <div class="fd-card__wall">
            <FounderWall hands={0} total={total} size="welcome" label={t('founder.profile.wallLabel', { n: 0, total })} />
          </div>
          <p class="fd-card__small">{t('founder.welcome.wall')}</p>
          <div class="fd-card__act">
            <Button kind="primary" size="lg" primary testid="founder-welcome-play" onClick={() => onClose.current()}>
              {t('founder.welcome.play')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
  // Over the tab bar too, like every modal (the same portal layer)
  if (!ready) return null;
  return host ? createPortal(layer, host) : layer;
}
