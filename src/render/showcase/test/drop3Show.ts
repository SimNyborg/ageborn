/**
 * Drop 3's content for the showcase's tests: the real overlay (`contentFor({ signatures: 3 })`), which carries the fields
 * of A18.17.18 the beats read (the Sticky Bomber's fuse, the divers' dives, the hardlight wall and the EMP's switch, the
 * Heal variants' tags, the Sky Hermit's pulse). It was a fixture written onto drop 2 until CONTENT-3 and C3b landed.
 * Test-only.
 */
import type { CompiledContent } from '@/contracts';
import { drop3UiContent } from '@/ui/components/test/drop3Fixture';

export function drop3ShowContent(): CompiledContent {
  return drop3UiContent();
}
