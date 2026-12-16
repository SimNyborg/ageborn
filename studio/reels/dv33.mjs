// DV33 edit (developer dilemma; owner notes 2026-11-10 no subtitles, 2026-12-02 narrator Annika; question in the
// first 2-3 s, 23-25 s long per the 2026-12-12 learning). Narration: ElevenLabs Annika, eleven_v4, one take (work/dv33).
import { dilemmaEdit } from '../lib/dilemma.mjs';

export const edit = dilemmaEdit({"id": "dv33", "num": 33, "file": "dv33-chariot-or-hoplites", "music": "music.bronze", "hook": ["150 gold", "a chariot or", "3 hoplites?"], "A": {"badge": "WAR CHARIOT", "short": "CHARIOT", "result": ["It wins", "just"], "left": 1, "won": true}, "B": {"badge": "3 HOPLITES", "short": "3 HOPLITES", "result": ["They win", "3 left"], "left": 3, "won": true}});
