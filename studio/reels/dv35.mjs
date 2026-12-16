// DV35 edit (developer dilemma; owner notes 2026-11-10 no subtitles, 2026-12-02 narrator Annika; question in the
// first 2-3 s, 23-25 s long per the 2026-12-12 learning). Narration: ElevenLabs Annika, eleven_v4, one take (work/dv35).
import { dilemmaEdit } from '../lib/dilemma.mjs';

export const edit = dilemmaEdit({"id": "dv35", "num": 35, "file": "dv35-gunners-or-golem", "music": "music.industrial", "hook": ["150 gold", "2 gunners or", "1 golem?"], "A": {"badge": "2 CARBINEERS", "short": "2 CARBINEERS", "result": ["Both", "fall"], "left": 0, "won": false}, "B": {"badge": "STEAM GOLEM", "short": "STEAM GOLEM", "result": ["It wins", "alone"], "left": 1, "won": true}});
