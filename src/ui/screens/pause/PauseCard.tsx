/**
 * The one Pause card (A9 #6, ui-plan 4.7; item 61 finding 12): the title and the clock, "Enemy cards seen" from match
 * 3, then the action bar: Resume (gold, the primary) bottom-right, Settings beside it, and one way to leave at the far
 * left, well away from Resume (UA-21):
 *
 * - **Retreat** (red, small) in every offline match outside training: it asks once more, "Counts as a loss. No
 *   rewards." (A15.6, owner 2026-10-03);
 * - **Leave battle** in the training matches (1-2): no result, the match is due again next time.
 *
 * Presentational: the meta flow's `PauseScreen` and the onboarding battle (`src/app/ui/BattleScreen.tsx`) both draw it,
 * so every pause looks and works the same. It sits in `pause.css`'s overlay (no scrim, the lane stays pannable, A17.4).
 */
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { Button } from '../../components/Button';
import { CardTile, type CardTileData } from '../../components/CardTile';
import './pause.css';
import { Empty, ActionBar } from '../../components/Layout';
import { EyeIcon, FlagIcon, GearIcon, HomeIcon, PlayIcon } from '../../components/icons';
import { Modal } from '../../components/Modal';

/** How a pause offers to leave the match. */
export type PauseLeave = 'retreat' | 'training' | null;

export interface PauseCardProps {
  t: (key: string, params?: Record<string, string | number>) => string;
  /** The heading ("Paused"; "The battle keeps running" for a leaderboard run). */
  title: string;
  /** The match clock line, or null (a leaderboard run keeps running, so its clock would be stale). */
  clock: string | null;
  /** The enemy cards seen so far, from match 3; null hides the row. */
  seen: readonly CardTileData[] | null;
  leave: PauseLeave;
  resumeLabel: string;
  onResume: () => void;
  /** Opens Settings over the battle; absent (a host without Settings) hides the button. */
  onSettings?: () => void;
  /** Retreat (after its confirmation) or Leave battle (after its confirmation). */
  onLeave: () => void;
  /** The Retreat confirmation's line when it differs (a counted leaderboard run says what it costs). */
  retreatBody?: string;
  /** Extra content under the card (tests, the gallery). */
  children?: ComponentChildren;
}

export function PauseCard(p: PauseCardProps) {
  const { t } = p;
  const [confirm, setConfirm] = useState(false);
  const training = p.leave === 'training';
  // the confirmation is the card's sibling, not its child: the card animates and clips (overflow: hidden), so a modal
  // inside it was cut to the card's box where no portal host lifts it out (the app's own battle screen; review FIX 1).
  // Beside the card it fills the pause layer, which covers the screen, with its scrim.
  return (
    <>
      <div class="pause__panel">
        <header class="pause__head">
          <h1 id="pause-title" class="pause__title">
            {p.title}
          </h1>
          {p.clock !== null ? <span class="pause__clock">{p.clock}</span> : null}
        </header>
        {p.seen ? (
          <div class="pause__body" data-scroll="">
            <div class="pause__scouted" data-testid="pause-scouted">
              <h2 class="pause__sub pause__sub--enemy">
                <EyeIcon size={22} /> {t('ui.pause.scouted', { n: p.seen.length })}
              </h2>
              {p.seen.length === 0 ? (
                <Empty>{t('ui.pause.scoutedNone')}</Empty>
              ) : (
                <div class="pause__cards">
                  {p.seen.map((c) => (
                    <CardTile key={c.id} card={c} size="xs" hideLevel enemy />
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}
        <ActionBar
          testid="pause-actions"
          tertiary={
            p.leave === 'retreat' ? (
              <Button kind="destructive" size="s" testid="pause-retreat" icon={<FlagIcon size={20} />} onClick={() => setConfirm(true)}>
                {t('ui.pause.retreat')}
              </Button>
            ) : training ? (
              <Button kind="secondary" size="s" testid="quit" icon={<HomeIcon size={20} />} onClick={() => setConfirm(true)}>
                {t('ui.pause.leaveTraining')}
              </Button>
            ) : null
          }
          secondary={
            p.onSettings ? (
              <Button kind="secondary" size="m" testid="pause-settings" icon={<GearIcon size={22} />} onClick={p.onSettings}>
                {t('ui.nav.settings')}
              </Button>
            ) : null
          }
          primary={
            <Button kind="primary" size="l" autofocus testid="pause-resume" icon={<PlayIcon size={26} />} onClick={p.onResume}>
              {p.resumeLabel}
            </Button>
          }
        />
        {p.children}
      </div>
        {confirm ? (
          <Modal
            title={training ? t('ui.pause.leaveTrainingTitle') : t('ui.pause.retreatTitle')}
            {...(training ? {} : { tone: 'danger' as const })}
            size="sm"
            onClose={() => setConfirm(false)}
            testid={training ? 'quit-confirm' : 'retreat-confirm'}
            footer={
              <>
                <Button kind="secondary" onClick={() => setConfirm(false)} autofocus>
                  {t('ui.common.cancel')}
                </Button>
                {/* leaving looks the same in both: never the gold primary (R7 screens review, finding 3) */}
                <Button
                  kind="destructive"
                  testid={training ? 'quit-yes' : 'retreat-yes'}
                  onClick={() => {
                    setConfirm(false);
                    p.onLeave();
                  }}
                >
                  {training ? t('ui.pause.leaveTraining') : t('ui.pause.retreat')}
                </Button>
              </>
            }
          >
            <p>{training ? t('ui.pause.leaveTrainingBody') : (p.retreatBody ?? t('ui.pause.retreatBody'))}</p>
          </Modal>
        ) : null}
    </>
  );
}
