/**
 * Prints the sound manifest's ids with their group and bus as JSON, for the audio build
 * (`tools/audio/build.py` packs one sprite sheet per group). Run with `npx tsx tools/audio/list-sounds.ts`.
 *
 * Ids whose files come from recorded takes (`src/audio/recorded.gen.ts`, `tools/audio/eleven/install_rec.py`) are
 * left out: the build has no design to render them from, and their sheets are not its to write.
 */
import { RECORDED_SFX_FILES } from '../../src/audio/recorded.gen';
import { SOUND_GROUPS, sounds } from '../../src/audio/sounds';

const out: Record<string, { group: string; bus: string }> = {};
for (const [id, def] of Object.entries(sounds)) if (!Object.hasOwn(RECORDED_SFX_FILES, id)) out[id] = { group: def.group, bus: def.bus };
process.stdout.write(JSON.stringify({ groups: SOUND_GROUPS, sounds: out }));
