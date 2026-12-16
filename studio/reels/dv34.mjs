// DV34 edit (developer dilemma; owner notes 2026-11-10 no subtitles, 2026-12-02 narrator Annika; question in the
// first 2-3 s, 23-25 s long per the 2026-12-12 learning). Narration: ElevenLabs Annika, eleven_v4, one take (work/dv34).
import { dilemmaEdit } from '../lib/dilemma.mjs';

export const edit = dilemmaEdit({"id": "dv34", "num": 34, "file": "dv34-tankette-or-raiders", "music": "music.modern", "hook": ["150 gold", "a tank or", "3 soldiers?"], "A": {"badge": "TANKETTE", "short": "TANKETTE", "result": ["One bazooka", "0 left"], "left": 0, "won": false}, "B": {"badge": "3 TRENCH RAIDERS", "short": "3 RAIDERS", "result": ["They win", "2 left"], "left": 2, "won": true}});
