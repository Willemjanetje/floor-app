---
name: Fase 2 AI-voorbeeld
overview: Fase 2 wordt in deze ronde alleen het echte vloervoorbeeld met AI, terwijl de winkel een demo blijft. De OpenAI-sleutel staat in een .env op jouw computer en wordt gelezen door een klein lokaal programma, niet door de telefoon-app.
todos:
  - id: key-gate
    content: "Documenteer de sleutelregel en .env.example: OPENAI_API_KEY alleen voor het computerprogramma, EXPO_PUBLIC_API_URL alleen als adres."
    status: completed
  - id: types-switch
    content: PreviewResult uitbreiden en de visualisatie-service laten kiezen tussen mock en computer-adapter.
    status: completed
  - id: local-server
    content: Lokaal serverprogramma dat de sleutel leest en de kamerfoto naar OpenAI-afbeeldingsbewerking stuurt.
    status: completed
  - id: app-adapter
    content: App-adapter plus Nederlandse fouten, zonder sleutel in de telefoon-app.
    status: completed
  - id: consent-privacy
    content: Toestemming voor de eerste verzending en privacytekst die klopt met het nieuwe gedrag.
    status: completed
  - id: before-after
    content: Voor/na-schuif toont het AI-beeld; demo-tint en winkel-uitleg blijven voor demoproducten.
    status: completed
  - id: verify-docs
    content: Tests, handmatige checklist, README en LEARNING bijwerken.
    status: completed
isProject: false
---

# Fase 2: echt AI-vloervoorbeeld, winkel blijft demo

## Doel

Na deze fase kan de app een kamerfoto en een gekozen demovloer naar een AI sturen en een echt beeld terugzetten in de bestaande voor/na-schuif. De winkel, prijzen en productlijst blijven **Demo Woonhuis**. Er komt geen echte winkelkoppeling.

Uit het masterplan ([masterplan.md](masterplan.md)) schuiven we daarom door naar een latere ronde: officiële retailer, live prijzen, cache van winkeldata, en aanbevelingen. Die horen bij een echte productfeed. Die is er nu niet, en websites uitlezen doen we niet.

## Correctie over de sleutel

Een iOS-app is een bestand dat op de telefoon komt. Iemand kan dat bestand openmaken en teksten eruit halen, ook een sleutel die in de app is meegebakken. Dat de app gesloten aanvoelt, beschermt de sleutel niet.

Een `.env` op jouw computer is wel de juiste plek, op één voorwaarde: alleen een programma op die computer leest `OPENAI_API_KEY`. De telefoon praat met dat programma en krijgt alleen het afbeelding-resultaat terug. De regel in [.env.example](.env.example) blijft: geen echte sleutel in de telefoon-app. Een naam die met `EXPO_PUBLIC_` begint, komt wél in de app terecht. Die gebruiken we alleen voor het adres van jouw computer (`EXPO_PUBLIC_API_URL`), nooit voor de OpenAI-sleutel.

`.env` staat al in [.gitignore](.gitignore), dus Git bewaart het bestand niet.

## Aannames

- De AI is de **OpenAI afbeeldingen-bewerking** (een bestaande foto aanpassen), niet een plaatje vanaf nul. Alleen dan blijft het dezelfde kamer in de voor/na-schuif.
- Het kleine programma draait op jouw computer, naast `npm start`. Geen betaalde host in deze ronde. Staat de computer uit, dan werkt de echte AI niet; het demovoorbeeld blijft als vangnet.
- Jij maakt een OpenAI-account, zet betaling aan, en plakt de sleutel zelf in `.env`. Elke preview kost geld op dat account.
- Zonder sleutel bouwen we de stroom wel af, maar de app blijft het demovoorbeeld tonen en zegt dat eerlijk.

```mermaid
flowchart LR
  phone[Telefoon-app] -->|"foto plus product, geen sleutel"| localServer[Programma op jouw computer]
  localServer -->|"sleutel alleen hier"| openai[OpenAI]
  openai --> localServer
  localServer --> phone
```

## Wat de app nu al doet en wat moet veranderen

- [src/services/visualization/visualization-service.ts](src/services/visualization/visualization-service.ts) roept altijd `generateFloorPreview` aan. Nu zit daar alleen de mock-adapter achter. Daar komt een tweede adapter naast, die jouw computer aanroept.
- [src/components/before-after.tsx](src/components/before-after.tsx) legt nu een kleur over de foto (`tint`). Een echt resultaat is een nieuwe afbeelding. De schuif moet die afbeelding tonen, en bij een demo nog de kleur.
- [src/types/room.ts](src/types/room.ts) zegt dat elk resultaat `isDemo: true` is. Dat wordt een gewone ja/nee, plus een optionele beeld-URL.
- [src/app/privacy.tsx](src/app/privacy.tsx) belooft dat de foto op het toestel blijft. Dat wordt onwaar zodra we naar OpenAI sturen. De tekst moet dat vóór de eerste verzending zeggen. Het productscherm houdt de bestaande melding: je kunt hier niets kopen.

## Stappen

### 1. Wat jij aanlevert voordat de echte aanroep mag

- Actie: OpenAI-account, betaling aan, API-sleutel. Sleutel alleen in `.env` op deze computer, als `OPENAI_API_KEY`. Nooit in de chat plakken en nooit in een bestand dat Git bewaart.
- Middelen: OpenAI-account, een paar euro tegoed.
- Resultaat: een `.env` die alleen jij hebt. Tot die sleutel er is, blijft de app op het demovoorbeeld.

### 2. Typen en de keuze mock of echt

- Actie: `PreviewResult` uitbreiden met `isDemo: boolean` en een optionele `previewImageUri`. De mock-adapter blijft `isDemo: true` en een tint. De service kiest de computer-adapter alleen als `EXPO_PUBLIC_API_URL` is ingevuld; anders de mock.
- Bestanden: [src/types/room.ts](src/types/room.ts), [src/services/visualization/mock-adapter.ts](src/services/visualization/mock-adapter.ts), [src/services/visualization/visualization-service.ts](src/services/visualization/visualization-service.ts).
- Resultaat: bestaande tests voor de mock blijven slagen. Zonder adres gedraagt de app zich als nu.

### 3. Klein programma op jouw computer

- Actie: map `server/` met één programma dat `.env` leest, luistert op een poort op het lokale netwerk, en één pad heeft: preview. Het weigert te starten als de sleutel ontbreekt, logt de sleutel nooit, en stuurt de foto plus een vaste Nederlandse opdracht naar OpenAI: vervang alleen de vloer, laat muren en meubels gelijk, verzin geen productnaam of prijs.
- Middelen: Node.js (staat al), OpenAI-sleutel uit stap 1.
- Resultaat: een aanroep vanaf de computer geeft een afbeelding terug, of een duidelijke fout (geen sleutel, time-out, geweigerd door OpenAI).

### 4. De app praat met dat programma

- Actie: nieuwe adapter die de kamerfoto en het gekozen product-id naar `EXPO_PUBLIC_API_URL` stuurt en het antwoord omzet naar `PreviewResult` met `isDemo: false`. Time-out en “geen internet” worden de bestaande Nederlandse fouten in [src/lib/app-error.ts](src/lib/app-error.ts). Geen technische fouttekst op het scherm.
- Resultaat: het preview-scherm kan een echt beeld ontvangen via dezelfde functie `generateFloorPreview`.

### 5. Toestemming en privacytekst vóór de foto weggaat

- Actie: de eerste keer dat iemand een echt voorbeeld vraagt, een korte Nederlandse uitleg: de foto gaat naar jouw computer en daarna naar OpenAI, alleen om de vloer te tonen. Knoppen: doorgaan, of demovoorbeeld houden. [src/app/privacy.tsx](src/app/privacy.tsx) dezelfde feiten laten vertellen. Zonder “doorgaan” verlaat de foto het toestel niet.
- Resultaat: de belofte op het privacyscherm klopt weer met het gedrag.

### 6. Voor/na toont het echte beeld

- Actie: [src/components/before-after.tsx](src/components/before-after.tsx) en [src/app/preview/[productId].tsx](src/app/preview/[productId].tsx) aanpassen. Tijdens het wachten blijft de tekst “Je nieuwe vloer wordt voorbereid...”. Daarna: origineel links, AI-beeld rechts. Bij een demo blijft de kleurlaag en de zin dat er nog geen echte AI is. Bij een echt beeld: een zin dat dit een AI-voorbeeld is van de gekozen demovloer, geen foto uit een winkel, en dat muren en meubels kunnen afwijken.
- De knop “Bekijk bij winkel” blijft de huidige uitleg dat er geen echte winkel is.
- Resultaat: de bestaande route foto, vloer, voorbeeld, schuif, favoriet, vergelijken werkt met een echt beeld. Vergelijken blijft op productgegevens; daar komt nog geen tweede AI-foto bij.

### 7. Controle

- Automatisch: mock blijft werken; zonder API-adres wordt de mock gekozen; het serverprogramma weigert zonder sleutel; een nep-antwoord van de server wordt een `PreviewResult` met `isDemo: false`.
- Handmatig in de browser: demopad zonder sleutel, foutpad, en na jouw sleutel één echte preview via `http://localhost`.
- Op de telefoon: het adres moet het wifi-adres van de computer zijn, niet `localhost`. Camera en die netwerkstap kan ik niet volledig vanaf deze computer bevestigen; die komt op de checklist.
- Daarna [README.md](README.md) en [LEARNING.md](LEARNING.md) bijwerken: demo-winkel versus echte AI, hoe je het programma op de computer start, en dat de sleutel niet in de app staat.
