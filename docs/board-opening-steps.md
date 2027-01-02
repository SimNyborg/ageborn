# Sådan åbner du leaderboardet

Leaderboardet til Daily Challenge er bygget og testet, men det er slået fra. Det kører på en gratis Cloudflare-konto,
som du selv opretter. Her står alt, hvad du skal gøre, trin for trin. Resten klarer Claude.

**Det vigtigste først**

- Det koster ingenting. Cloudflares gratis plan kræver intet betalingskort og sender aldrig en regning. Bliver
  grænsen nået, lukker leaderboardet bare til næste dag.
- Giv aldrig en nøgle (et "token") til nogen, heller ikke til Claude i en chat. Du sætter den kun ind ét sted:
  GitHubs hemmelige felter (trin 4). Den må aldrig stå i en fil, en besked eller en mail.
- Spillet virker altid, også hvis leaderboardet er lukket eller Cloudflare er nede.

Knapperne hos Cloudflare og GitHub kan hedde lidt andet end her, hvis siderne er blevet ændret. Står du fast, så skriv
til Claude, hvad du ser på skærmen, men aldrig selve nøglen.

## Del 1: Cloudflare-kontoen (cirka 15 minutter)

**Trin 1. Opret kontoen**
1. Gå til https://dash.cloudflare.com/sign-up.
2. Skriv din e-mail og en adgangskode, og bekræft mailen, du får.
3. Vælg den gratis plan (Free). Tilføj ikke et betalingskort. Beder en side om et kort, så stop og skriv til Claude.

**Trin 2. Vælg en adresse**
1. Gå til "Workers & Pages" i menuen til venstre.
2. Cloudflare beder dig vælge et navn til din `workers.dev`-adresse. Vælg et neutralt navn, fx `ageborn`. Spillernes
   browsere kalder den adresse, så brug ikke dit eget navn.
3. Skriv navnet ned. Du skal bruge det i trin 5.

**Trin 3. Lav en nøgle og find dit konto-id**
1. Klik på personikonet øverst til højre og vælg "My Profile", derefter "API Tokens".
2. Klik "Create Token". Find skabelonen "Edit Cloudflare Workers" og klik "Use template".
3. Under "Account Resources" vælger du din egen konto. Lad resten stå.
4. Klik "Continue to summary" og derefter "Create Token".
5. Nu ser du nøglen én gang. Klik "Copy". Luk ikke siden, før trin 4 er gjort.
6. Åbn et nyt faneblad, gå til "Workers & Pages", og find "Account ID" i højre side. Kopiér den også. Konto-id'et er
   ikke hemmeligt, men det hører til samme sted.

**Trin 4. Læg nøglen og id'et i GitHub**
1. Gå til https://github.com/SimNyborg/ageborn og log ind.
2. Klik "Settings" (øverst på repo-siden), derefter "Secrets and variables" og "Actions".
3. Klik "New repository secret".
   - Name: `CLOUDFLARE_API_TOKEN`
   - Secret: indsæt nøglen fra trin 3.5
   - Klik "Add secret".
4. Klik "New repository secret" igen.
   - Name: `CLOUDFLARE_ACCOUNT_ID`
   - Secret: indsæt konto-id'et fra trin 3.6
   - Klik "Add secret".
5. Nu kan du lukke Cloudflare-siden med nøglen. GitHub viser den aldrig igen, og det er meningen.

**Trin 5. Sig til Claude**

Skriv til Claude: "Cloudflare er klar. Adressen hedder `<navnet fra trin 2>`." Skriv ikke nøglen.

Claude sætter så serveren op, lægger den ud med leaderboardet slået fra og kontrollerer, at den svarer. Det kræver
intet af dig.

## Del 2: Inden leaderboardet åbner for spillerne

**Trin 6. En mailadresse til spillet**

Lav en ny, gratis mailadresse kun til spillet (fx hos Gmail eller Outlook), og skriv adressen til Claude. Den står i
privatlivsteksten som kontakt for spørgsmål og sletning, så din egen adresse forbliver privat. En mailadresse er ikke
en nøgle, så den må gerne skrives i chatten.

**Trin 7. Tjek at serveren svarer**

Når Claude siger, at serveren er ude, så åbn denne adresse i din browser (sæt dit navn fra trin 2 ind):

`https://ageborn-board.<navnet fra trin 2>.workers.dev/v1/status`

Du skal se en kort tekst med `"ok":true`. Der står også `"mode":"off"`, indtil leaderboardet åbner.

**Trin 8. Giv lov til at åbne**

Skriv til Claude: "Åbn leaderboardet." Claude tænder det i spillet og på serveren. Næste version af spillet viser det.

## Del 3: Prøv det selv (cirka 20 minutter)

Brug en pc og en telefon.

1. Åbn spillet på begge. Du skal have Field- og Fort-pladsen åbne (War Path Bronze 4 eller 400 trofæer). Før det viser
   spillet ikke leaderboardet, og det er meningen.
2. Gå til Progress og åbn Leaderboard. Tryk "Join the leaderboard", og vælg et kaldenavn på hver enhed.
3. Spil én Daily på hver enhed, og find din plads på boardet bagefter.
4. Gå til Settings på den ene enhed og tryk "Leave the leaderboard". Tjek på den anden enhed, at kaldenavnet er væk
   fra boardet.
5. Skriv til Claude, hvad du så, også hvis noget så mærkeligt ud.

## Sådan lukker du leaderboardet igen

Spillet kører videre uden leaderboardet. Det er altid sikkert at lukke det.

**Den nemme måde:** Skriv til Claude: "Luk leaderboardet." Claude sætter det til `off` (alt stopper) eller `readonly`
(boardene kan læses, men ingen nye løb tæller).

**Selv, hvis det haster:**
1. Log ind på https://dash.cloudflare.com og gå til "Workers & Pages".
2. Klik på `ageborn-board`, derefter "Settings" og "Variables and Secrets".
3. Find `BOARD_MODE`, klik redigér, og skriv `off` (alt stopper) eller `readonly` (kun læsning).
4. Klik "Deploy" eller "Save". Det virker med det samme.
5. Tjek adressen fra trin 7: nu står der `"mode":"off"` eller `"mode":"readonly"`.
6. Skriv til Claude, at du har lukket det, så næste version af spillet ikke åbner det igen ved en fejl.

**Hvis en nøgle er sluppet ud** (fx hvis du kom til at sende den i en besked): gå til Cloudflare, "My Profile", "API
Tokens", find nøglen og klik "Revoke" (ophæv). Lav en ny som i trin 3, og læg den i GitHub som i trin 4 (vælg den
gamle `CLOUDFLARE_API_TOKEN` og klik "Update"). Sig til Claude, når det er gjort.

## Hvem gør hvad

| Du | Claude |
|---|---|
| Opretter Cloudflare-kontoen (trin 1-3) | Sætter serveren op og lægger den ud, slået fra |
| Lægger nøglen og id'et i GitHub (trin 4) | Kontrollerer, at serveren svarer og holder sig på den gratis plan |
| Laver spillets mailadresse (trin 6) | Skriver adressen ind i privatlivsteksten |
| Giver lov til at åbne (trin 8) | Tænder leaderboardet i spillet og på serveren |
| Prøver det på pc og telefon (del 3) | Retter det, du finder |
| Kan lukke det selv, hvis det haster | Lukker det, når du beder om det |
