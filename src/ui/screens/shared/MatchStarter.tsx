/**
 * Starts a match from any meta screen (A9 flow: Mode select, the Conquest board, Result "Next
 * battle"): checks that the active War Plan can play the request's format (A3 "Minimum to play"),
 * asks the app for the opponent (`prepareMatch`, A6.8) and shows VS. When the plan cannot play, a
 * dialog lists what is missing and opens the War Plan at the first problem age.
 */
import './shared.css';
import { formatNameKey } from '@/content/keys';
import type { FormatId, OpponentSpec, PlanIssue } from '@/contracts';
import type { ComponentChildren } from 'preact';
import { useRef, useState } from 'preact/hooks';
import { Button } from '../../components/Button';
import { ScrollIcon } from '../../components/icons';
import { Modal } from '../../components/Modal';
import type { MatchRequest } from '../../router';
import { useUi } from '../context';
import { blockers, planIssueText, requestFormat } from '../model/match';
import { activePlan } from '../model/plan';
import { boardCounts, boardRunsOpen } from '../board/model';

export interface MatchStarter {
  /** Starts `req`; false (and the dialog opens) when the War Plan cannot play it. */
  start(req: MatchRequest, o?: { resetToHome?: boolean }): boolean;
  /**
   * Checks the War Plan and picks the opponent without showing VS yet: Home's simulated online search
   * reveals the opponent first (owner decision 2026-10-07). Null (and the dialog opens) when blocked.
   */
  prepare(req: MatchRequest): OpponentSpec | null;
  /** Shows VS for a prepared match. */
  show(req: MatchRequest, opponent: OpponentSpec): void;
  /** The "War Plan not ready" dialog, or null. Render it once in the screen. */
  dialog: ComponentChildren;
  /** A leaderboard run is being dealt by the server: Play shows its loading state and further taps are ignored. */
  pending: boolean;
}

export function useMatchStarter(): MatchStarter {
  const { save, content, t, router, services, toasts } = useUi();
  const [blocked, setBlocked] = useState<{ format: FormatId; issues: PlanIssue[] } | null>(null);
  const [starting, setStarting] = useState(false);
  const [pending, setPending] = useState(false);
  // a ref, not the state: two taps in one frame both see the state from before the first
  const inFlight = useRef(false);

  // With the leaderboard on, a Daily leads Today's army (queue item 41): the player's War Plan is not checked
  // once its Field and Fort slots are open (before that the Daily plays as it does without the leaderboard)
  const boardDaily = (req: MatchRequest) => req.mode === 'daily' && !!services.board && boardRunsOpen(save.value);

  function prepare(req: MatchRequest): OpponentSpec | null {
    const format = boardDaily(req) ? null : requestFormat(req, content);
    if (format) {
      const issues = blockers(services.validatePlan(activePlan(save.value, content).plan, format));
      if (issues.length > 0) {
        setBlocked({ format, issues });
        return null;
      }
    }
    return services.prepareMatch(req);
  }

  function show(req: MatchRequest, opponent: OpponentSpec): void {
    router.go({ id: 'vs', request: req, opponent });
  }

  function start(req: MatchRequest, o?: { resetToHome?: boolean }): boolean {
    const board = services.board;
    // one start at a time while the server deals a run: the slot allows only two starts (design 4.1)
    if (inFlight.current) return true;
    if (board && req.mode === 'daily' && boardRunsOpen(save.value) && !req.board && boardCounts.value) {
      const difficulty = req.difficulty ?? 'veteran';
      if (board.chance(difficulty).kind === 'counts') {
        // A leaderboard run: the server deals it before VS (design 4.1); if it cannot, the run is practice
        inFlight.current = true;
        setPending(true);
        const slow = setTimeout(() => setStarting(true), 400);
        void board.startRun(difficulty).then((r) => {
          clearTimeout(slow);
          inFlight.current = false;
          setPending(false);
          setStarting(false);
          if (!r.ok && r.reason !== 'practice' && r.reason !== 'noStartsLeft') toasts.show(t('ui.board.startFailed'), { ms: 4000 });
          const next: MatchRequest = r.ok ? { ...req, board: r.ticket } : req;
          const opponent = prepare(next);
          if (!opponent) return;
          if (o?.resetToHome) router.reset({ id: 'home' });
          show(next, opponent);
        });
        return true;
      }
    }
    const opponent = prepare(req);
    if (!opponent) return false;
    if (o?.resetToHome) router.reset({ id: 'home' });
    show(req, opponent);
    return true;
  }

  const startingNote = starting ? (
    <div class="board-starting" role="status" data-testid="board-starting">
      <span class="board-starting__spin" aria-hidden="true" />
      {t('ui.board.starting')}
    </div>
  ) : null;

  const dialog = blocked ? (
    <Modal
      title={t('ui.warplan.blockedTitle')}
      tone="danger"
      size="sm"
      onClose={() => setBlocked(null)}
      testid="plan-blocked"
      footer={
        <Button
          kind="primary"
          icon={<ScrollIcon size={22} />}
          autofocus
          testid="plan-blocked-fix"
          onClick={() => {
            const age = blocked.issues[0]?.age;
            setBlocked(null);
            router.go({ id: 'warPlan', ...(age ? { age } : {}) });
          }}
        >
          {t('ui.warplan.blockedFix')}
        </Button>
      }
    >
      <p>{t('ui.warplan.blockedBody', { format: t(formatNameKey(blocked.format)) })}</p>
      <ul class="plan-blocked__list">
        {blocked.issues.map((i) => (
          <li key={`${i.age}-${i.code}`}>{planIssueText(i, t)}</li>
        ))}
      </ul>
    </Modal>
  ) : null;

  return { start, prepare, show, dialog: blocked ? dialog : startingNote, pending };
}
