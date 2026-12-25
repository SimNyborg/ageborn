# Request from FIX55-UI to P4 COPY: the two redrawn hats' names

**Owner of the file:** P4 COPY (`src/i18n/avatar.en.json`), per item 55 audit 2, section 5.4 ("the hat names, with a
`decisions.md` line that the ids are historical (art-10)").

FIX55-UI redrew two starter hats in `src/ui/components/avatar/starter.ts` (art-10). The ids stay, because `look.ts`
LEGACY_MAP must equal `save/migrations/v12.ts`, but the names no longer fit the art:

| id | old name | what it now shows | suggested name |
|---|---|---|---|
| `hat_horned_helm` | Horned Helm | the Hoplite's open bronze helmet: cheek guards, verdigris rim, red horsehair crest trailing back | Hoplite Helm |
| `hat_tin_crown` | Tin Crown | an iron circlet edged in gold with two spikes and the Ageborn emblem (hourglass on a bronze shield) over the brow | General's Crown |

Suggested strings (replace the two `name` values; nothing else changes):

```json
"hat_horned_helm": { "name": "Hoplite Helm" },
"hat_tin_crown": { "name": "General's Crown" }
```

Capture: `docs/reports/fix55-ui/art10-hats.png`.
