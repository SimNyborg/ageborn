/**
 * Pause (A9 #6, ui-plan 4.7 and UA-21), an overlay above the battle: the one Pause card (`PauseCard`, item 61 finding
 * 12): "Enemy cards seen" from match 3 (A3), then Resume (gold, the primary, 56 tall on phones) bottom-right, Settings
 * beside it, and one way to leave at the far left: Retreat in every offline match outside training (a loss with no
 * rewards, A2.10, A6.3; open from the start since 2026-10-07), Leave battle in a training match (no result). Escape
 * resumes.
 */
import './pause.css';
import type { CardId } from '@/contracts';
import { formatClock } from '../../components/format';
import type { RouteOf } from '../../router';
import { useUi } from '../context';
import { cardTile } from '../model/cards';
import { PauseCard, type PauseLeave } from './PauseCard';

/** "Enemy cards seen" shows on Pause from this match (the HUD's foe block shows it from the same match, item 61). */
export const PAUSE_SEEN_FROM_MATCH = 3;

/** Which leave a pause offers: Leave battle in training, Retreat where the format has one, else none. */
export function pauseLeave(info: Pick<RouteOf<'pause'>['info'], 'mode' | 'retreatAfterMs'>): PauseLeave {
  if (info.mode === 'tutorial') return 'training';
  return info.retreatAfterMs !== null ? 'retreat' : null;
}

export function PauseScreen(p: { route: RouteOf<'pause'> }) {
  const { t, router, services, save, content } = useUi();
  const info = p.route.info;
  const resume = () => {
    router.back();
    services.resume();
  };
  const leave = pauseLeave(info);
  const showSeen = (info.matchNumber ?? PAUSE_SEEN_FROM_MATCH) >= PAUSE_SEEN_FROM_MATCH;
  const tiles = showSeen
    ? info.scouted
        .map((id: CardId) => cardTile(save.value, content, id, t))
        .filter((c): c is NonNullable<typeof c> => c !== null)
        .map((c) => ({ ...c, owned: true, upgradeReady: false, isNew: false, foil: 'none' as const, skin: null }))
    : null;
  return (
    <section class="ui-screen pause" data-screen="pause" data-overlay="" aria-labelledby="pause-title">
      <PauseCard
        t={t}
        title={info.running ? t('ui.board.running') : t('ui.pause.title')}
        // a leaderboard run keeps running under the menu (queue item 41): its clock would be stale
        clock={info.running ? null : t('ui.pause.clock', { time: formatClock(info.clockMs) })}
        seen={tiles}
        leave={leave}
        resumeLabel={info.running ? t('ui.board.back') : t('ui.pause.resume')}
        {...(info.running ? { retreatBody: t('ui.board.retreatBody') } : {})}
        onResume={resume}
        onSettings={() => router.go({ id: 'settings' }, { overlay: true })}
        onLeave={() => {
          router.back();
          // Leave battle: no result, back Home (the service kept its Skirmish name; item 61 asks to rename it)
          if (leave === 'training') services.quitSkirmish();
          else services.retreat();
        }}
      />
    </section>
  );
}
