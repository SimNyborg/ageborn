/**
 * The founder screens behind the founder switch (queue item 35; R4 follow-up D14). The screens, their model and the
 * founder looks ship in a pack of their own (`pack.ts`) that the app loads with a dynamic import before the first
 * screen when the switch is on ({@link loadFounderUi}); with the switch off it is never downloaded.
 *
 * The screens read the founder model through the wrappers here: once the pack is loaded each one is the model's own
 * function (`model/founder.ts`), and before that each gives the model's answer for a switch that is off (nothing to
 * show). {@link isFounderTitle} needs no switch and stays as it is.
 */
import type { Content } from '@/content/types';
import type { FounderSave, SaveDoc } from '@/contracts';
import type { FounderUi } from './pack';

let ui: FounderUi | null = null;

/** The founder screens' pack once loaded, else null (the switch is off, or the app has not loaded it yet). */
export function founderUi(): FounderUi | null {
  return ui;
}

/** Installs the pack: its components and model, and the founder looks in the avatar art. */
export function installFounderUi(p: FounderUi): void {
  if (ui === p) return;
  ui = p;
  p.installArt();
}

/** Loads the pack (a dynamic import, once). */
export async function loadFounderUi(): Promise<void> {
  if (ui) return;
  const m = await import('./pack');
  installFounderUi(m.FOUNDER_UI);
}

/** True when a content needs the founder screens: its founder switch is on (`'open'` or `'closed'`). */
export function founderUiNeeded(content: Pick<Content, 'founder'>): boolean {
  // fake contents (tests, `?content=fake`) carry no founder table
  return content.founder !== undefined && content.founder.phase !== 'off';
}

/** `model/founder.ts` `founderShown`. */
export function founderShown(content: Content): boolean {
  return ui ? ui.model.founderShown(content) : false;
}

/** `model/founder.ts` `founderOf`. */
export function founderOf(s: Pick<SaveDoc, 'founder'>, content: Content): FounderSave | null {
  return ui ? ui.model.founderOf(s, content) : null;
}

/** `model/founder.ts` `founderCloseDate` (empty while nothing shows). */
export function founderCloseDate(content: Content, locale: string): string {
  return ui ? ui.model.founderCloseDate(content, locale) : '';
}

/** `model/founder.ts` `founderWelcomeDue`. */
export function founderWelcomeDue(s: SaveDoc, content: Content, customizeOpen: boolean): boolean {
  return ui ? ui.model.founderWelcomeDue(s, content, customizeOpen) : false;
}

/** `model/founder.ts` `wornFrame`: without the pack, a Codex or service frame, else `'none'`. */
export function wornFrame(s: Pick<SaveDoc, 'profile' | 'founder'>, content: Content): string {
  if (ui) return ui.model.wornFrame(s, content);
  const id = s.profile.frame;
  return content.cosmetics.frames.some((f) => f.id === id) ? id : 'none';
}

/** `model/founder.ts` `founderSpecial`. */
export function founderSpecial(s: Pick<SaveDoc, 'founder' | 'cosmetics'>, content: Content): { banner: string | null; frame: string | null; title: string | null } {
  return ui ? ui.model.founderSpecial(s, content) : { banner: null, frame: null, title: null };
}

/** True when this title id is the Founder title (its ribbon has its own look, `ochre`); `model/founder.ts` has the same. */
export function isFounderTitle(content: Content, id: string): boolean {
  return id === content.founder.title.id;
}
