/**
 * The founder screens' places in the always-loaded screens (R4 follow-up D14): each draws the pack's component once
 * the pack is loaded (`lazy.ts`), and nothing before that, as with the founder switch off.
 */
import type { ComponentProps } from 'preact';
import { founderUi } from './lazy';
import type { FounderUi } from './pack';

type Props<K extends 'FounderCard' | 'FounderSkinPick' | 'FounderWall' | 'FounderWelcome'> = ComponentProps<FounderUi[K]>;

/** Profile's Founder card (`FounderCard.tsx`). */
export function FounderCardSlot() {
  const fu = founderUi();
  return fu ? <fu.FounderCard /> : null;
}

/** Home's one-time welcome (`FounderWelcome.tsx`). */
export function FounderWelcomeSlot(p: Props<'FounderWelcome'>) {
  const fu = founderUi();
  return fu ? <fu.FounderWelcome {...p} /> : null;
}

/** The Founders' Wall (`FounderWall.tsx`). */
export function FounderWallSlot(p: Props<'FounderWall'>) {
  const fu = founderUi();
  return fu ? <fu.FounderWall {...p} /> : null;
}

/** The hand-3 skin pick (`FounderSkinPick.tsx`). */
export function FounderSkinPickSlot(p: Props<'FounderSkinPick'>) {
  const fu = founderUi();
  return fu ? <fu.FounderSkinPick {...p} /> : null;
}
