// DV37 edit (developer dilemma; owner notes 2026-11-10 no subtitles, 2026-12-02 narrator Annika; question in the
// first 2-3 s, 23-25 s long per the 2026-12-12 learning). Narration: ElevenLabs Annika, eleven_v4, one take (work/dv37).
import { dilemmaEdit } from '../lib/dilemma.mjs';

export const edit = dilemmaEdit({"id": "dv37", "num": 37, "file": "dv37-jetpack-or-knights", "music": "music.future", "hook": ["200 gold", "a jetpack or", "4 knights?"], "A": {"badge": "JETPACK TROOPER", "short": "JETPACK", "result": ["Shot down", "0 left"], "left": 0, "won": false}, "B": {"badge": "4 PHOTON KNIGHTS", "short": "4 KNIGHTS", "result": ["They win", "3 left"], "left": 3, "won": true}});
