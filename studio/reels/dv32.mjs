// DV32 edit (developer dilemma; owner notes 2026-11-10 no subtitles, 2026-12-02 narrator Annika; question in the
// first 2-3 s, 23-25 s long per the 2026-12-12 learning). Narration: ElevenLabs Annika, eleven_v4, one take (work/dv32).
import { dilemmaEdit } from '../lib/dilemma.mjs';

export const edit = dilemmaEdit({"id": "dv32", "num": 32, "file": "dv32-mech-or-troopers", "music": "music.future", "hook": ["150 gold", "1 mech or", "2 gunners?"], "A": {"badge": "WALKER MECH", "short": "WALKER MECH", "result": ["It wins", "alone"], "left": 1, "won": true}, "B": {"badge": "2 PULSE TROOPERS", "short": "2 TROOPERS", "result": ["Both", "cut down"], "left": 0, "won": false}});
