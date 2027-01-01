/**
 * Queue item 35: the founder switch and its save version go live together. The founder version is registered in the
 * live chain exactly when `content.founder.phase` is not `'off'`; registering it while the switch is off (or turning
 * the switch on without it) fails here. With the switch on, the close date is set and the art is final.
 */
import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { SAVE_VERSIONS } from '@/save';
import { FOUNDER_SAVE_VERSION, founderVersion } from '@/save/migrations/founder';

describe('the founder switch and its save version', () => {
  const registered = SAVE_VERSIONS.some((x) => x.up === founderVersion.up || x.summary === founderVersion.summary);

  it('registers the founder save version exactly when the switch is on', () => {
    expect({ registered, phase: content.founder.phase }).toEqual(
      content.founder.phase === 'off' ? { registered: false, phase: 'off' } : { registered: true, phase: content.founder.phase },
    );
  });

  it('keeps the planned number one past the live chain while unregistered', () => {
    if (!registered) expect(FOUNDER_SAVE_VERSION).toBe(SAVE_VERSIONS.length + 1);
  });

  it('has a close date and no placeholder art once the switch is on', () => {
    if (content.founder.phase === 'off') return;
    expect(content.founder.closesAt).not.toBeNull();
    expect(content.founder.placeholderArt).toBe(false);
  });
});
