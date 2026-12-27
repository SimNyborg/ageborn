/**
 * Back handling for the browser and Android back gesture (docs/ui-plan.md 2.2, U7).
 *
 * - `backHandlers`: a stack of "close me" handlers. Sheets, info panels and other things that are
 *   not router entries register while open, so Esc-like backs close the topmost one first.
 * - `bindHistory`: keeps one trap entry in `window.history`, armed on the player's first tap, click
 *   or key (below). Every browser back (the button, the Android gesture, an iOS edge swipe) then pops
 *   the trap; the binding runs one app back (the top back handler, else `onBack`, typically the
 *   router: close, go back, or pause in battle) and re-arms the trap. At the Home root `onBack`
 *   returns false: the first back shows "Press back again to leave" (`onLeaveWarning`, 2 s) and
 *   re-arms; only a second back within 2 s leaves.
 *
 * **Armed on the first gesture, not at load** (ALBUM-FU, 2026-12-27). Until the player's first gesture no
 * trap entry exists, and a back leaves as on any page. The trap is pushed on the first input event that gives the
 * page a user activation (HTML's activation triggering input events: `pointerup` of a touch or pen, `touchend`,
 * `keydown` but Esc; a mouse's `pointerup` follows its activating `pointerdown`), in the capture phase, so the
 * browsers keep the entry:
 * - Chrome's back button skips every same-document entry of a page that pushed one without a user activation,
 *   until the page gets one (Chromium `docs/history_manipulation_intervention.md`). A trap pushed at load did not
 *   catch a back made before any tap there either.
 * - WebKit flags an entry pushed with no user interaction (none being handled, none in the last 10 s) for good, and
 *   its back button and swipe skip flagged entries (`HistoryController::pushState`, `WebBackForwardList.cpp`), so in
 *   Safari a trap pushed at load could let the first back leave the page. A touch's `pointerdown` and `touchstart`
 *   come before its activation, so they could push too early.
 * - CI's WebKit (Playwright's WPE build) aborts its content process on the second reload of a page whose current
 *   entry came from `pushState` (`docs/reports/cloud-album-crash.md`): with the trap pushed at load, a test that
 *   reloaded twice crashed.
 * A page that already stands on a trap entry (a reload after a gesture, or a binding made again) is armed at once
 * and pushes nothing, so entries never stack. A trap re-armed after a back with no tap since counts as pushed
 * without an activation in both engines (Chrome stops honouring the earlier one after a back, crbug.com/1248529;
 * WebKit after 10 s), so two backs in a row with no tap between may leave from a sub-screen: a browser limit.
 *
 * `history`, its events and time are injected, so the logic is unit-tested without a browser.
 */

export type BackHandler = () => void;

const handlers: BackHandler[] = [];

/** Registers a handler (topmost first); returns its removal. */
export function pushBackHandler(fn: BackHandler): () => void {
  handlers.push(fn);
  return () => {
    const i = handlers.lastIndexOf(fn);
    if (i >= 0) handlers.splice(i, 1);
  };
}

/** Runs the topmost back handler; false when there is none. */
export function runBackHandler(): boolean {
  const fn = handlers[handlers.length - 1];
  if (!fn) return false;
  fn();
  return true;
}

/** Test hook. */
export function clearBackHandlers(): void {
  handlers.length = 0;
}

/**
 * The input events that arm the trap: the first of them that gives the page a user activation (HTML's activation
 * triggering input events; a mouse's `pointerup` comes right after its activating `pointerdown`).
 */
export const ARM_EVENTS = ['pointerup', 'touchend', 'keydown'] as const;
export type ArmEvent = (typeof ARM_EVENTS)[number];

/** Capture phase, so a handler that stops the event cannot hide the gesture; passive, so a touch never waits on it. */
const ARM_LISTEN: AddEventListenerOptions = { capture: true, passive: true };

/** Esc gives no user activation (HTML), and here it is a back of its own: it does not arm the trap. */
const activates = (e: Event | undefined): boolean => !(e && e.type === 'keydown' && (e as KeyboardEvent).key === 'Escape');

/** The window pieces the binding needs. */
export interface HistoryHost {
  history: Pick<History, 'pushState' | 'replaceState' | 'back' | 'state'>;
  addEventListener(type: 'popstate' | ArmEvent, fn: (e?: Event) => void, options?: AddEventListenerOptions): void;
  removeEventListener(type: 'popstate' | ArmEvent, fn: (e?: Event) => void, options?: EventListenerOptions): void;
}

export interface HistoryBindingOptions {
  host: HistoryHost;
  /** One app back (router back, pause in battle). Returns false at the root (Home). */
  onBack: () => boolean;
  /** Shows "Press back again to leave" (the toast). */
  onLeaveWarning: () => void;
  /** The leave window after the warning (2 s). */
  leaveWindowMs?: number;
  now?: () => number;
}

const TRAP = { agebornTrap: true };
/** The toast text key for the first back at the root (2.2). */
export const LEAVE_AGAIN_KEY = 'ui.nav.leaveAgain';
export const LEAVE_WINDOW_MS = 2000;

/** Binds the back trap (armed on the first gesture); returns the unbind. */
export function bindHistory(o: HistoryBindingOptions): () => void {
  const now = o.now ?? (() => (typeof performance !== 'undefined' ? performance.now() : 0));
  const windowMs = o.leaveWindowMs ?? LEAVE_WINDOW_MS;
  let warnedAt = -Infinity;
  let leaving = false;
  const isTrap = (s: unknown) => !!s && typeof s === 'object' && (s as { agebornTrap?: boolean }).agebornTrap === true;
  // already on a trap entry (a reload after a gesture, a binding made again): armed, nothing to push or wait for
  let armed = isTrap(o.host.history.state);
  const arm = () => o.host.history.pushState(TRAP, '');
  const stopWaiting = () => {
    for (const type of ARM_EVENTS) o.host.removeEventListener(type, onGesture, ARM_LISTEN);
  };
  function onGesture(e?: Event): void {
    if (!activates(e)) return;
    stopWaiting();
    if (armed) return;
    armed = true;
    // the current entry may be an old trap already (a forward step onto one): one trap, never two
    if (!isTrap(o.host.history.state)) arm();
  }
  const onPop = () => {
    // before the first gesture there is no trap: this back (or forward) is not ours
    if (!armed || leaving) return;
    if (runBackHandler() || o.onBack()) {
      arm();
      return;
    }
    const t = now();
    if (t - warnedAt <= windowMs) {
      // Second back within the window: really leave.
      leaving = true;
      o.host.history.back();
      return;
    }
    warnedAt = t;
    o.onLeaveWarning();
    arm();
  };
  if (!armed) for (const type of ARM_EVENTS) o.host.addEventListener(type, onGesture, ARM_LISTEN);
  o.host.addEventListener('popstate', onPop);
  return () => {
    stopWaiting();
    o.host.removeEventListener('popstate', onPop);
  };
}
