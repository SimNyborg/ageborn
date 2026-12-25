/**
 * Pixi event hygiene (`pixiEvents.ts`, MEM follow-up): Pixi's own event system on a node-side renderer stand-in, with
 * one interactive child, fed the DOM events a browser would send. Without the hygiene the pooled events and the root
 * event keep the DOM event and its element after the dispatch (what kept the Home and Customize screens alive);
 * with it every one of them lets go, while the handlers still see both during the dispatch.
 */
// Pixi's events extension (what a browser renderer loads): the interactive Container mixin
import 'pixi.js/events';
import { Container, EventSystem, Rectangle, type FederatedPointerEvent } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { keepEventsClean } from '../pixiEvents';

type Refs = { srcElement?: unknown; nativeEvent?: unknown; originalEvent?: unknown; target?: unknown; currentTarget?: unknown; relatedTarget?: unknown; path?: unknown };
type Internals = {
  domElement: unknown;
  rootBoundary: { eventPool: Map<unknown, Refs[]>; mapEvent(e: Refs): void; freeEvent(e: Refs): void };
  _rootPointerEvent: Refs;
  _onPointerDown(e: object): void;
  _onPointerMove(e: object): void;
  _onPointerUp(e: object): void;
};

/** An element the test can recognise (the screen the pointer was over), and the app's canvas. */
const screen = { tagName: 'DIV', id: 'left-screen' };
const canvas = { isConnected: false, width: 100, height: 100, style: {} };

/**
 * A DOM pointer event, as a browser without PointerEvent support would pass it on: the moves come from the document
 * (the element under the pointer: the screen), the press and release from the canvas.
 */
const domEvent = (type: string, x: number, y: number) => {
  const el = type === 'pointermove' ? screen : canvas;
  return { type, clientX: x, clientY: y, srcElement: el, target: el, button: 0, buttons: type === 'pointerup' ? 0 : 1, isTrusted: true, pointerId: 1, pointerType: 'mouse', cancelable: false, preventDefault: () => undefined };
};

/** Pixi's event system on a stand-in renderer whose last rendered scene is `root`, with one interactive child. */
function setup(): { events: Internals; seen: { type: string; src: unknown; native: unknown }[] } {
  const root = new Container();
  const child = new Container();
  child.eventMode = 'static';
  child.hitArea = new Rectangle(0, 0, 100, 100);
  root.addChild(child);
  const seen: { type: string; src: unknown; native: unknown }[] = [];
  const note = (e: FederatedPointerEvent): void => {
    seen.push({ type: e.type, src: (e as unknown as Refs).srcElement, native: e.nativeEvent });
  };
  child.on('pointerdown', note);
  child.on('pointermove', note);
  child.on('pointerup', note);
  child.on('pointertap', note);
  const events = new EventSystem({ lastObjectRendered: root } as never) as unknown as Internals;
  // a detached canvas (mapPositionToPoint reads its size; setCursor its style)
  events.domElement = canvas;
  return { events, seen };
}

function play(events: Internals): void {
  events._onPointerMove(domEvent('pointermove', 10, 10));
  events._onPointerDown(domEvent('pointerdown', 20, 20));
  events._onPointerMove(domEvent('pointermove', 25, 25));
  events._onPointerUp(domEvent('pointerup', 25, 25));
  // the pointer moves on, off the child, over the page
  events._onPointerMove(domEvent('pointermove', 150, 150));
}

const pooled = (events: Internals): Refs[] => [...events.rootBoundary.eventPool.values()].flat();

describe('keepEventsClean', () => {
  it("without it, Pixi's pooled events and root event keep the DOM event and its element after a dispatch", () => {
    const { events } = setup();
    play(events);
    expect(pooled(events).length).toBeGreaterThan(0);
    expect(pooled(events).some((e) => e.srcElement === screen)).toBe(true);
    expect(events._rootPointerEvent.srcElement).toBe(screen);
  });

  it('with it, every pooled event and the root event let go, and the handlers still see the DOM event during the dispatch', () => {
    const plain = setup();
    play(plain.events);
    const { events, seen } = setup();
    expect(keepEventsClean({ events })).toBe(true);
    play(events);
    // the child got the same events as without it (down, move, up, and the tap as a click), each with the element and DOM event
    expect(seen.map((s) => s.type)).toEqual(plain.seen.map((s) => s.type));
    expect(seen.map((s) => s.type)).toEqual(expect.arrayContaining(['pointerdown', 'pointerup', 'click']));
    expect(seen.some((s) => s.src === screen)).toBe(true);
    for (const s of seen) {
      expect(s.src).not.toBeNull();
      expect(s.native).toMatchObject({ srcElement: s.src });
    }
    const pool = pooled(events);
    expect(pool.length).toBeGreaterThan(0);
    for (const e of pool) {
      expect(e).toMatchObject({ srcElement: null, nativeEvent: null, originalEvent: null, target: null, currentTarget: null, relatedTarget: null, path: null });
    }
    expect(events._rootPointerEvent).toMatchObject({ srcElement: null, nativeEvent: null });
  });

  it('clears what dispatches before it left, wraps a boundary once, and leaves a renderer without events alone', () => {
    const { events, seen } = setup();
    play(events);
    expect(keepEventsClean({ events })).toBe(true);
    for (const e of pooled(events)) expect(e.srcElement).toBeNull();
    expect(events._rootPointerEvent.srcElement).toBeNull();
    const wrapped = events.rootBoundary.freeEvent;
    expect(keepEventsClean({ events })).toBe(true);
    expect(events.rootBoundary.freeEvent).toBe(wrapped);
    // the events still reach the child after the second call
    const before = seen.length;
    play(events);
    expect(seen.length).toBeGreaterThan(before);
    expect(keepEventsClean({})).toBe(false);
    expect(keepEventsClean(null)).toBe(false);
  });
});
