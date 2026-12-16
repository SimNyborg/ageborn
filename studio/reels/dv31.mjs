// DV31 edit (developer dilemma; owner notes 2026-11-10 no subtitles, 2026-12-02 narrator Annika; question in the
// first 2-3 s, 23-25 s long per the 2026-12-12 learning). Narration: ElevenLabs Annika, eleven_v4, one take (work/dv31).
import { dilemmaEdit } from '../lib/dilemma.mjs';

export const edit = dilemmaEdit({"id": "dv31", "num": 31, "file": "dv31-bear-or-cavemen", "music": "music.stone", "hook": ["200 gold", "a cave bear or", "4 cavemen?"], "A": {"badge": "CAVE BEAR", "short": "CAVE BEAR", "result": ["Speared", "0 left"], "left": 0, "won": false}, "B": {"badge": "4 BONKERS", "short": "4 BONKERS", "result": ["They win", "2 left"], "left": 2, "won": true}});
