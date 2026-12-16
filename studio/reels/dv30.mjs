// DV30 edit (developer dilemma; owner notes 2026-11-10 no subtitles, 2026-12-02 narrator Annika; question in the
// first 2-3 s, 23-25 s long per the 2026-12-12 learning). Narration: ElevenLabs Annika, eleven_v4, one take (work/dv30).
import { dilemmaEdit } from '../lib/dilemma.mjs';

export const edit = dilemmaEdit({"id": "dv30", "num": 30, "file": "dv30-knight-or-archers", "music": "music.medieval", "hook": ["150 gold", "1 knight or", "2 archers?"], "A": {"badge": "1 KNIGHT", "short": "KNIGHT", "result": ["He wins", "alone"], "left": 1, "won": true}, "B": {"badge": "2 LONGBOWMEN", "short": "2 LONGBOWMEN", "result": ["Both", "overrun"], "left": 0, "won": false}});
