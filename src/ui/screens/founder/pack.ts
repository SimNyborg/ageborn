/**
 * The founder screens' pack (queue item 35; R4 follow-up D14): every founder screen, the founder model and the founder
 * looks, in one chunk that `lazy.ts` loads with a dynamic import when the founder switch is on.
 */
import { installFounderArt } from '../../components/avatar/ProfileArt';
import { CAVE_WALL_CLOTH, CAVE_WALL_EMBLEM, CAVE_WALL_TRIM, FOUNDER_FRAME_COLORS, FOUNDER_FRAMES, stencil } from '../../components/avatar/founderArt';
import * as model from '../model/founder';
import { FounderCard } from './FounderCard';
import { FounderSkinPick } from './FounderSkinPick';
import { FounderWall } from './FounderWall';
import { FounderWelcome } from './FounderWelcome';

export const FOUNDER_UI = {
  model,
  FounderCard,
  FounderSkinPick,
  FounderWall,
  FounderWelcome,
  /** Puts the founder looks into the avatar art (`ProfileArt.installFounderArt`). */
  installArt(): void {
    installFounderArt({
      frames: FOUNDER_FRAMES,
      frameColors: FOUNDER_FRAME_COLORS,
      banners: { cave_wall: { cloth: CAVE_WALL_CLOTH, trim: CAVE_WALL_TRIM, emblem: CAVE_WALL_EMBLEM } },
      ribbonHand: stencil(12, 14.6, 7.4, -8, '#e7d6b0'),
    });
  },
};

export type FounderUi = typeof FOUNDER_UI;
