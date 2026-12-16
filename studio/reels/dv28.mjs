// DV28 edit (developer dilemma; owner notes 2026-11-10 no subtitles, 2026-12-02 narrator Annika; question in the
// first 2-3 s, 23-25 s long per the 2026-12-12 learning). Narration: ElevenLabs Annika, eleven_v4, one take (work/dv28).
import { dilemmaEdit } from '../lib/dilemma.mjs';

export const edit = dilemmaEdit({"id": "dv28", "num": 28, "file": "dv28-shooters-or-rider", "music": "music.gunpowder", "hook": ["150 gold", "2 shooters or", "1 rider?"], "A": {"badge": "2 FUSILIERS", "short": "2 FUSILIERS", "result": ["Both", "fall"], "left": 0, "won": false}, "B": {"badge": "1 CUIRASSIER", "short": "CUIRASSIER", "result": ["Wins on", "8% health"], "left": 1, "won": true}});
