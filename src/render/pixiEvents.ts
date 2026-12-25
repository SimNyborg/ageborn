/**
 * Pixi event hygiene (MEM follow-up, 2026-12-25): Pixi's event system keeps DOM references after a dispatch, and
 * through them screens the UI has already taken down.
 *
 * Every Pixi app listens to `pointermove` on the whole document. Its event system copies the DOM event's
 * `srcElement` (the element under the pointer) onto its root event and onto each federated event it hands out, and
 * after a dispatch it returns those events to a pool (`EventBoundary.eventPool`) with every field still set. So the
 * last element under the pointer, and with it a Home or Customize screen the player had left (its images included),
 * stayed in memory until that app next reused the pooled event: in a heap snapshot after Customize, 407 of 1,000
 * sampled paths to the detached screens ran through the pool. The game takes no input through Pixi's events, nothing
 * reads these fields after a dispatch, and Pixi sets each of them again when it hands an event out, so clearing them
 * changes no behaviour.
 *
 * `keepEventsClean(renderer)`: a freed event drops its DOM event, element and display-object references, and the
 * root pointer and wheel events drop their DOM event and element once each dispatch is over (clearing the DOM event
 * and target alone freed nothing: `srcElement` is the field that holds the screens). Calling it again does nothing;
 * a renderer without an event system is left alone.
 */

/** The fields of a federated event that can point at DOM nodes or display objects. */
interface EventRefs {
  srcElement?: unknown;
  nativeEvent?: unknown;
  originalEvent?: unknown;
  target?: unknown;
  currentTarget?: unknown;
  relatedTarget?: unknown;
  path?: unknown;
}

/** The parts of Pixi's `EventSystem` and `EventBoundary` used here (Pixi 8, read by shape). */
interface BoundaryLike {
  mapEvent(e: EventRefs): void;
  freeEvent(e: EventRefs): void;
  eventPool?: Map<unknown, EventRefs[]>;
  /** Set once `keepEventsClean` has wrapped this boundary. */
  __agebornClean?: true;
}

interface EventsLike {
  rootBoundary?: BoundaryLike;
  _rootPointerEvent?: EventRefs;
  _rootWheelEvent?: EventRefs;
}

/** Drops a freed event's references (Pixi sets each of them again when it allocates the event). */
export function clearFreedEvent(e: EventRefs): void {
  e.srcElement = null;
  e.nativeEvent = null;
  e.originalEvent = null;
  e.target = null;
  e.currentTarget = null;
  e.relatedTarget = null;
  e.path = null;
}

/** Drops a root event's DOM event and element after a dispatch (the next DOM event sets both again). */
function clearRootEvent(e: EventRefs | undefined): void {
  if (!e) return;
  e.srcElement = null;
  e.nativeEvent = null;
}

/**
 * Makes a Pixi renderer's event system let go of the DOM events, elements and display objects of finished
 * dispatches. True when it did (or had already), false for a renderer without an event system.
 */
export function keepEventsClean(renderer: unknown): boolean {
  const events = (renderer as { events?: EventsLike } | null | undefined)?.events;
  const boundary = events?.rootBoundary;
  if (!events || !boundary || typeof boundary.mapEvent !== 'function' || typeof boundary.freeEvent !== 'function') return false;
  if (boundary.__agebornClean) return true;
  boundary.__agebornClean = true;
  const free = boundary.freeEvent.bind(boundary);
  boundary.freeEvent = (e) => {
    free(e);
    clearFreedEvent(e);
  };
  // the event system maps only its root pointer and wheel events here, one DOM event (or touch point) at a time
  const map = boundary.mapEvent.bind(boundary);
  boundary.mapEvent = (e) => {
    try {
      map(e);
    } finally {
      clearRootEvent(e);
    }
  };
  // what dispatches before this call left behind
  clearRootEvent(events._rootPointerEvent);
  clearRootEvent(events._rootWheelEvent);
  for (const list of boundary.eventPool?.values() ?? []) for (const e of list) clearFreedEvent(e);
  return true;
}
