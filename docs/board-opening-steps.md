# Sådan åbner du leaderboardet

Leaderboardet til Daily Challenge er bygget og testet, men slået fra. Det kører på en gratis Cloudflare-konto, som du
selv opretter. Her står alt, hvad du skal gøre. Hver linje er én handling: ét klik, én kopiering eller én indsætning.
Resten klarer Claude.

**Det vigtigste først**

- Det koster ingenting. Cloudflares gratis plan kræver intet betalingskort og sender aldrig en regning. Bliver en
  grænse nået, lukker leaderboardet bare til næste dag.
- Du laver én nøgle (et "token") i del 1. Den må kun sættes ind ét sted: GitHubs hemmelige felter. Giv den aldrig til
  nogen, heller ikke til Claude i en chat, og skriv den aldrig i en fil, en besked eller en mail.
- Serveren har også sin egen hemmelige nøgle. Den laver Claudes udrulning selv første gang, og den lægges direkte ind
  hos Cloudflare. Ingen ser den, og ingen skal skrive den.
- Spillet virker altid, også hvis leaderboardet er lukket eller Cloudflare er nede.

Knapnavnene her er slået op i Cloudflares og GitHubs egne vejledninger 2. januar 2027. Siderne kan ændre sig. Står du
fast, så skriv til Claude, hvad du ser på skærmen, men aldrig selve nøglen.

## Del 1: Cloudflare-kontoen (cirka 15 minutter)

### Trin 1. Opret kontoen

1. Gå til https://dash.cloudflare.com/sign-up.
2. Skriv din e-mail i feltet til e-mail.
3. Skriv en ny adgangskode i feltet til adgangskode.
4. Klik på knappen, der opretter kontoen ("Sign up").
5. Åbn mailen fra Cloudflare i din indbakke.
6. Klik på linket i mailen for at bekræfte adressen.
7. Bliver du spurgt om en plan, så vælg "Free". Tilføj ikke et betalingskort. Beder en side om et kort, så stop og skriv
   til Claude.

Nu ser du Cloudflares forside for din konto (kaldet "dashboard").

### Trin 2. Tjek adressen

1. Klik på "Workers & Pages" i menuen til venstre.
2. Find "Your subdomain". Der står et navn, som ender på `.workers.dev`.
3. Står der dit eget navn i det, så klik på "Change" ved siden af.
4. Skriv et neutralt navn, fx `ageborn`.
5. Klik på knappen, der gemmer navnet.
6. Skriv navnet ned (uden `.workers.dev`). Du skal bruge det i trin 5.

Står der allerede et neutralt navn, så spring punkt 3-5 over og skriv bare navnet ned.

### Trin 3. Lav nøglen

1. Klik på personikonet øverst til højre.
2. Klik på "My Profile".
3. Klik på "API Tokens".
4. Klik på "Create Token".
5. Find skabelonen "Edit Cloudflare Workers" og klik på "Use template" ud for den.
6. Under "Account Resources": klik på listen.
7. Vælg din egen konto.
8. Lad alt andet stå, som det er.
9. Klik på knappen nederst, der går videre til oversigten ("Continue to summary"). Viser siden allerede en oversigt, så
   spring dette punkt over.
10. Klik på "Create Token".

    Nu ser du nøglen. Den vises kun denne ene gang.
11. Klik på "Copy" ved nøglen.
12. Lad fanebladet med Cloudflare stå åbent. Du skal bruge det igen i trin 5.

Ser siden anderledes ud, kan Cloudflare have flyttet nøglerne til kontoens egen side: "Manage Account", "API Tokens",
og under "Permission policies" vælger man "Custom" og "Edit Cloudflare Workers". Skriv til Claude, hvis du er i tvivl.

### Trin 4. Læg nøglen i GitHub

1. Åbn et nyt faneblad og gå til https://github.com/SimNyborg/ageborn.
2. Klik på "Settings" øverst på siden.
3. Klik på "Secrets and variables" i menuen til venstre.
4. Klik på "Actions" lige under.
5. Tjek, at fanen "Secrets" er valgt.
6. Klik på "New repository secret".
7. Skriv `CLOUDFLARE_API_TOKEN` i feltet "Name".
8. Klik i feltet "Secret".
9. Sæt nøglen ind (Ctrl+V, eller Cmd+V på Mac).
10. Klik på "Add secret".

    Nu ser du `CLOUDFLARE_API_TOKEN` i listen. Selve nøglen vises aldrig igen, og det er meningen.

Nu har du to faneblade åbne: Cloudflare og GitHub. Lad begge stå.

### Trin 5. Find dit konto-id og læg det i GitHub

1. Gå til fanebladet med Cloudflare.
2. Klik på "Workers & Pages" i menuen til venstre.
3. Find afsnittet "Account Details".
4. Klik på kopier-ikonet ved "Account ID". (Du kan også skrive "Copy account ID" i søgefeltet øverst og vælge det.)
5. Gå til fanebladet med GitHub.
6. Klik på "New repository secret".
7. Skriv `CLOUDFLARE_ACCOUNT_ID` i feltet "Name".
8. Klik i feltet "Secret".
9. Sæt id'et ind.
10. Klik på "Add secret".

    Nu ser du to hemmeligheder i listen: `CLOUDFLARE_API_TOKEN` og `CLOUDFLARE_ACCOUNT_ID`.
11. Luk fanebladet med Cloudflare. Nøglen står ikke længere nogen steder på skærmen.

### Trin 6. Sig til Claude

1. Skriv til Claude: "Cloudflare er klar. Adressen hedder" og navnet fra trin 2. Skriv ikke nøglen.

Claude udruller så serveren med leaderboardet slået fra og tjekker, at den svarer. Det kræver intet af dig, medmindre
Claude skriver, at du selv skal starte udrulningen. Så gør du sådan:

1. Gå til fanebladet med GitHub (eller åbn https://github.com/SimNyborg/ageborn).
2. Klik på "Actions" øverst på siden.
3. Klik på "Deploy the leaderboard" i listen til venstre.
4. Klik på "Run workflow" til højre.
5. Vælg tilstanden i listen "mode": `off` første gang, `open` når du åbner i trin 9, `off` når du lukker.
6. Klik på den grønne knap "Run workflow".

   Nu ser du en ny linje øverst i listen. Efter et par minutter får den et grønt flueben.
7. Tjek som i trin 8.

## Del 2: Inden leaderboardet åbner for spillerne

### Trin 7. En mailadresse til spillet

1. Lav en ny, gratis mailadresse kun til spillet, fx hos Gmail eller Outlook.
2. Skriv adressen til Claude.

Den står i privatlivsteksten som kontakt for spørgsmål og sletning, så din egen adresse forbliver privat. En
mailadresse er ikke en nøgle, så den må gerne stå i chatten.

### Trin 8. Tjek, at serveren svarer

Gør dette, når Claude har sagt, at serveren er ude.

1. Åbn et nyt faneblad.
2. Skriv adressen `https://ageborn-board.NAVN.workers.dev/v1/status`, hvor NAVN er navnet fra trin 2.
3. Tryk Enter.

Nu ser du en kort tekst, der begynder med `{"ok":true`. Et sted i teksten står `"mode":"off"`, så længe leaderboardet
er lukket.

### Trin 9. Giv lov til at åbne

1. Skriv til Claude: "Åbn leaderboardet."

Claude udruller serveren med leaderboardet åbent og tænder det i spillet. Næste version af spillet viser det. Beder
Claude dig starte udrulningen selv, så følg punkterne under trin 6 og vælg `open`.

## Del 3: Prøv det selv (cirka 20 minutter)

Du skal bruge en pc og en telefon. Leaderboardet viser sig først, når både Field- og Fort-pladsen er åbne (War Path
Bronze 4 eller 400 trofæer). Har kun pc'en så langt et spil, så flyt det til telefonen først, som her.

### Trin 10. Flyt dit spil til telefonen (spring over, hvis begge allerede er så langt)

Gør dette, før du tilmelder dig leaderboardet. Det erstatter telefonens eget spil med pc'ens. Er spillet helt nyt på
telefonen, så spil den første kamp der, før du går i gang: først derefter viser spillet tandhjulet.

1. Åbn spillet på pc'en.
2. Klik på tandhjulet øverst til højre.
3. Find afsnittet "Save".
4. Klik på "Copy save code".
5. Klik på "Copy".
6. Send koden til dig selv, fx i en mail eller en note, du kan åbne på telefonen.
7. Åbn koden på telefonen.
8. Kopiér koden på telefonen.
9. Åbn spillet på telefonen.
10. Tryk på tandhjulet øverst til højre.
11. Tryk på "Import save".
12. Sæt koden ind i feltet.
13. Tryk på "Import save".

    Nu ser du "Save imported", og telefonen har samme fremskridt som pc'en.

### Trin 11. Tilmeld dig på pc'en

1. Åbn spillet på pc'en.
2. Klik på "Progress" i bunden.
3. Klik på kortet "Leaderboard".
4. Klik på "Join the leaderboard".
5. Vælg dit fødselsår med knapperne.
6. Klik på "Next".
7. Klik på "Join".

   Nu ser du dit kaldenavn. Klik på "Done".

### Trin 12. Tilmeld dig på telefonen

1. Gør det samme som i trin 11 på telefonen. Vælg gerne et andet kaldenavn med pilene, før du trykker "Join".

### Trin 13. Spil og find din plads

1. Klik på "Battle" i bunden af skærmen på pc'en.
2. Klik på knappen med spillets tilstand, til venstre for den store "Battle"-knap.

   Nu ser du listen over tilstande.
3. Klik på "Daily".
4. Tjek, at kontakten "Counts for the leaderboard" på Daily-kortet er slået til (grøn). Er den grå, så klik på den.
5. Klik på den store "Battle"-knap og spil kampen færdig.
6. Klik på "Progress" i bunden.
7. Klik på kortet "Leaderboard".

   Nu ser du din plads på dagens board.
8. Gør det samme på telefonen.

### Trin 14. Prøv at forlade leaderboardet

1. Klik på tandhjulet på pc'en.
2. Find afsnittet "Leaderboard".
3. Klik på "Leave the leaderboard".
4. Klik på "Leave" for at bekræfte.
5. Åbn "Progress" og "Leaderboard" på telefonen.

   Nu er pc'ens kaldenavn væk fra boardet.
6. Skriv til Claude, hvad du så, også hvis noget så mærkeligt ud.

## Sådan lukker du leaderboardet igen

Spillet kører videre uden leaderboardet. Det er altid sikkert at lukke det.

### Den nemme måde

1. Skriv til Claude: "Luk leaderboardet."

Claude udruller med `off` (alt stopper) eller `readonly` (boardene kan læses, men ingen nye løb tæller). Kan Claude
ikke starte udrulningen, så følg punkterne under trin 6 og vælg `off`.

### Selv, hvis det haster

1. Gå til https://dash.cloudflare.com.
2. Klik på "Workers & Pages".
3. Klik på `ageborn-board`.
4. Klik på "Settings".
5. Klik på "Variables and Secrets".
6. Find `BOARD_MODE` og klik på redigér-knappen ved den.
7. Skriv `off` (alt stopper) eller `readonly` (kun læsning).
8. Klik på "Deploy".

   Nu virker det med det samme.
9. Åbn adressen fra trin 8. Nu står der `"mode":"off"` eller `"mode":"readonly"`.
10. Skriv til Claude, at du har lukket det.

Næste gang Claude udruller, sætter udrulningen selv den tilstand, den blev startet med, og standarden er `off`. Dit
nødstop bliver altså ikke slået fra ved en fejl: leaderboardet åbner kun igen, når nogen med vilje vælger `open`.

### Hvis nøglen er sluppet ud

Fx hvis du kom til at sende den i en besked.

1. Gå til https://dash.cloudflare.com.
2. Klik på personikonet øverst til højre.
3. Klik på "My Profile".
4. Klik på "API Tokens".
5. Find nøglen i listen og klik på menuen ved den.
6. Vælg "Delete".
7. Bekræft, at nøglen skal slettes.

   Nu er den gamle nøgle død. Den virker ikke længere for nogen.
8. Lav en ny nøgle som i trin 3, punkt 4-11.
9. Åbn et nyt faneblad og gå til GitHub som i trin 4, punkt 1-5.
10. Klik på blyanten ved `CLOUDFLARE_API_TOKEN`.
11. Sæt den nye nøgle ind.
12. Klik på knappen, der gemmer ("Update secret").
13. Luk fanebladet med Cloudflare.
14. Sig til Claude, at det er gjort.

## Hvem gør hvad

| Du | Claude |
|---|---|
| Opretter Cloudflare-kontoen og nøglen (trin 1-3) | Udruller serveren med leaderboardet slået fra |
| Lægger nøglen og konto-id'et i GitHub (trin 4-5) | Laver serverens egen nøgle, uden at nogen ser den |
| Laver spillets mailadresse (trin 7) | Skriver adressen ind i privatlivsteksten |
| Tjekker, at serveren svarer (trin 8) | Holder serveren på den gratis plan |
| Giver lov til at åbne (trin 9) | Tænder leaderboardet i spillet og på serveren |
| Prøver det på pc og telefon (trin 10-14) | Retter det, du finder |
| Kan lukke det selv, hvis det haster | Lukker det, når du beder om det |
