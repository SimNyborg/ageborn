// DV29 edit (developer dilemma; owner notes 2026-11-10 no subtitles, 2026-12-02 narrator Annika; question in the
// first 2-3 s, 23-25 s long per the 2026-12-12 learning). Narration: ElevenLabs Annika, eleven_v4, one take (work/dv29).
import { dilemmaEdit } from '../lib/dilemma.mjs';

export const edit = dilemmaEdit({"id": "dv29", "num": 29, "file": "dv29-tank-or-legion", "music": "music.cosmic", "hook": ["150 gold", "a hover tank or", "3 soldiers?"], "A": {"badge": "HOVER TANK", "short": "HOVER TANK", "result": ["Melted by", "antimatter"], "left": 0, "won": false}, "B": {"badge": "3 LEGIONNAIRES", "short": "3 LEGIONNAIRES", "result": ["They win", "3 left"], "left": 3, "won": true}});
