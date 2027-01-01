/**
 * The owner preview's "Preview" tag (docs/decisions.md, "Owner preview"): a small paper bookmark on the left edge,
 * over every screen of the preview build, so a phone screenshot or a quick glance never mixes the preview up with the
 * live game. It takes no taps (the game's own controls under it keep working) and carries the full sentence for
 * screen readers. Loaded only by `main.tsx` in the preview build.
 */
import { i18n } from '@/i18n';
import { addPreviewStrings } from './ownerPreviewStrings';
import './ownerPreviewTag.css';

/** Adds the tag to the page once; returns it. */
export function mountPreviewTag(doc: Document): HTMLElement {
  const old = doc.querySelector<HTMLElement>('[data-preview-tag]');
  if (old) return old;
  addPreviewStrings();
  const tag = doc.createElement('div');
  tag.className = 'preview-tag';
  tag.dataset.previewTag = '';
  tag.setAttribute('role', 'note');
  tag.setAttribute('aria-label', i18n.t('preview.tagLabel'));
  const text = doc.createElement('span');
  text.className = 'preview-tag__text';
  text.textContent = i18n.t('preview.tag');
  text.setAttribute('aria-hidden', 'true');
  tag.append(text);
  doc.body.append(tag);
  return tag;
}
