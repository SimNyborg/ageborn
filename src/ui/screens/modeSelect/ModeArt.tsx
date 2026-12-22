/**
 * Each Choose-a-battle card's picture, drawn from the game's own art (item 55, T-U5; ai-tells UI-6 and UI-10): the
 * opponent's General for Quick Battle, your base and the foe's across the lane for the Ladder, the next General with
 * their stronghold for Conquest, three Generals to choose from for Skirmish, and the capsule that the day's first win
 * banks for the Daily Challenge (Amber once it is won).
 *
 * Every card stands on the same neutral stage (a dusk sky over a strip of lane, `modeSelect.css`), so no card has a
 * colour of its own: colour comes from the art (blue bases and banners are you, the foe's colour is them) and from the
 * gold of the selected card. The pictures follow what the card's pickers set: a new difficulty brings its General, a
 * new length the bases of the war's last age.
 */
import type { AgeId } from '@/contracts';
import type { ComponentChildren } from 'preact';
import { GeneralPortrait } from '../../components/Avatar';
import { BaseLook } from '../../components/cosmeticArt';
import { AmberIcon, CapsuleIcon } from '../../components/icons';
import { StonePedestal } from '../capsules/Pedestal';

/** The stage every card's picture stands on; `key` re-runs the picture's entrance when what it shows changes. */
export function ModeStage(p: { children: ComponentChildren }) {
  return (
    <span class="mode-stage" aria-hidden="true">
      {p.children}
    </span>
  );
}

/** The Ladder: your base and the foe's, facing each other across the lane. */
export function BasesArt(p: { age: AgeId }) {
  return (
    <span class="mode-art mode-art--bases" key={p.age}>
      <span class="mode-art__base mode-art__base--me">
        <BaseLook age={p.age} skin={null} animate={false} />
      </span>
      <span class="mode-art__base mode-art__base--foe">
        <BaseLook age={p.age} skin={null} animate={false} side={1} />
      </span>
    </span>
  );
}

/** Quick Battle: the General this difficulty sends. */
export function GeneralArt(p: { id: string }) {
  return (
    <span class="mode-art mode-art--general" key={p.id}>
      <span class="mode-art__medal">
        <GeneralPortrait generalId={p.id} size={160} crop="bust" />
      </span>
    </span>
  );
}

/** Conquest: the next General on the board, in front of the stronghold they hold. */
export function ConquestArt(p: { general: string; age: AgeId }) {
  return (
    <span class="mode-art mode-art--conquest" key={p.general}>
      <span class="mode-art__base mode-art__base--foe">
        <BaseLook age={p.age} skin={null} animate={false} side={1} />
      </span>
      <span class="mode-art__medal">
        <GeneralPortrait generalId={p.general} size={160} crop="bust" />
      </span>
    </span>
  );
}

/** Skirmish: any General you like; three of them side by side, the middle one in front. */
export function SkirmishArt(p: { ids: readonly string[] }) {
  return (
    <span class="mode-art mode-art--skirmish">
      {p.ids.map((id, i) => (
        <span key={id} class={`mode-art__medal mode-art__medal--${i}`}>
          <GeneralPortrait generalId={id} size={120} crop="bust" />
        </span>
      ))}
    </span>
  );
}

/** The Daily Challenge: the Age Capsule the day's first win banks, over its pedestal; Amber once today is won. */
export function DailyArt(p: { won: boolean }) {
  return (
    <span class="mode-art mode-art--daily" key={p.won ? 'won' : 'bank'}>
      <StonePedestal class="mode-art__pedestal" />
      <span class="mode-art__prize">{p.won ? <AmberIcon size={96} /> : <CapsuleIcon tier="silver" size={96} />}</span>
    </span>
  );
}
