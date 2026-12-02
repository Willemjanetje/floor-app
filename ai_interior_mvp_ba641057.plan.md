---
name: AI Interior MVP
overview: "De projectmap is nog leeg. Eerst installeren we de benodigde programma’s, daarna bouwen we de eerste werkende versie van de app: foto van een kamer, demo-vloeren, filters, een nep-AI-voorbeeld, voor/na, favorieten en vergelijken. Echte AI en echte winkels komen pas in een latere fase, omdat die accounts en geld kunnen kosten."
todos:
  - id: install-tools
    content: Installeer Node.js en Git, controleer de versies, kies de Expo-versie die in gratis Expo Go opent.
    status: completed
  - id: create-app
    content: Maak de Expo TypeScript-app in deze map en de mappenstructuur, met strict TypeScript, .gitignore en .env.example.
    status: completed
  - id: navigation-home
    content: Bouw tabs en het Home-scherm met de vier acties en de korte uitleg.
    status: completed
  - id: photo-room
    content: Bouw foto maken/kiezen, foutmeldingen bij geweigerde toegang, en het ruimtescherm met Vloer, Vloerkleed en Binnenkort.
    status: completed
  - id: catalog
    content: Bouw het Product-model, demo-catalogus, kaarten, gecombineerde filters, zoeken en productdetail.
    status: completed
  - id: preview-compare
    content: Bouw mock-visualisatie, voor/na-schuif, lokale favorieten, vergelijken en lokaal opgeslagen ruimtes.
    status: completed
  - id: quality
    content: Fout- en laadschermen, privacytekst, automatische tests, lint, en de handmatige checklist van de 12 acceptatiepunten.
    status: completed
  - id: docs
    content: "Schrijf README.md en LEARNING.md: demo versus later echt, en hoe je de app start."
    status: completed
isProject: false
---

# AI Interior — eerste versie

Je stappenplan klopt. We voeren het niet in één keer uit. De eerste bouwrondes is alleen de werkende basis (jouw stappen 1 t/m 18 en de MVP uit stap 41). De app praat dan met **demo-producten** (verzonnen voorbeeldvloeren, duidelijk als demo) en een **nep-voorbeeld** van de AI. Echte winkels en echte AI blijven voorbereid in de code, maar worden niet aangesloten tot jij dat later expliciet vraagt.

## Wat er nu op de computer staat

- De map `ai-interior-app` is leeg. Er is nog geen app.
- **Node.js** (het programma dat deze app laat draaien) en **Git** (een manier om versies van de code te bewaren) staan nog niet geïnstalleerd. Die installeren we eerst via Windows, voordat de app wordt aangemaakt.
- Je keurt die installatie goed door dit plan goed te keuren.

## Technische keuzes (vastgezet, geen extra vragen)

- **Expo + React Native + TypeScript + Expo Router.** Een telefoon-app voor Android en iPhone, geschreven in een getypeerde versie van JavaScript. Expo Router betekent: elk scherm is een bestand in de map `app/`.
- Bij de start controleren we welke Expo-versie gratis opent in **Expo Go** (de gratis test-app op je telefoon). We kiezen de nieuwste versie die daarbij past, en installeren alleen packages die bij die versie horen (`npx expo install`). TypeScript staat op strict.
- **Nederlands** in de app. Code en bestandsnamen in het Engels.
- Favorieten en ruimtes alleen **op de telefoon** (lokale opslag). Geen accounts en geen cloud in deze ronde.
- Eén intern productmodel. De demo-winkel is een verwisselbare adapter, zodat later een echte winkel dezelfde vorm kan vullen.
- De AI-aanroep zit achter één functie, `generateFloorPreview`. De eerste vulling is een mock: wachttekst, daarna een demo-resultaat. Geen API-sleutel in de app.
- Toekomstige onderdelen (muur, bank, meubels, gordijnen, licht) zijn zichtbaar als **Binnenkort** en doen nog niets.
- Geen scraping van websites. Geen nep-checkout. De knop "Bekijk bij winkel" opent bij demo-producten een duidelijke uitleg dat er nog geen echte winkel is, geen verzonnen betaalpagina.

Wat we in deze ronde **niet** bouwen (stap 19 t/m 26, fasen 2 t/m 4): backend, database, echte AI, echte retailer-API, accounts, delen, muren en meubels. Die blijven in dit plan staan als latere fasen. Als een latere fase een betaalde dienst of een geheime sleutel nodig heeft, stoppen we en schrijven we op wat jij moet aanleveren.

```mermaid
flowchart LR
  home[Home] --> photo[Foto]
  photo --> editor[Ruimte]
  editor --> catalog[Catalogus]
  catalog --> detail[Product]
  detail --> preview[Mock visualisatie]
  preview --> compare[Vergelijken]
  catalog --> favorites[Favorieten]
```

## Mappen

Na het aanmaken van de Expo-app komen deze mappen erbij, naast de standaard Expo-bestanden:

- `app/` — schermen en navigatie
- `components/` — kaarten, knoppen, filter, voor/na-schuif
- `features/` — catalogus, favorieten, ruimte, visualisatie
- `services/` — productdata, mock-AI, retailer-adapter
- `lib/` — filters, zoeken, normalisatie (puur, testbaar)
- `hooks/` — favorieten en de huidige ruimte
- `types/` — `Product`, `Room`, `InteriorCategory`
- `constants/` — demo-producten en teksten
- `assets/` — voorbeeldfoto’s

## Schermen in de eerste versie

Tabs: **Home**, **Ontdek**, **Favorieten**, **Profiel**.

- **Home:** "Geef je ruimte een nieuwe look." Acties: Nieuwe ruimte, Foto kiezen, Foto maken, Mijn favorieten. Korte uitleg eronder.
- **Foto:** camera of galerij, voorbeeld, opnieuw, doorgaan. Alleen de permissie die nodig is. Als de camera wordt geweigerd: een gewone Nederlandse melding, geen technische fouttekst.
- **Ruimte:** foto groot. Keuze Vloer of Vloerkleed. Overige onderdelen: Binnenkort.
- **Ontdek:** kaarten met grote foto, naam, prijs, winkel, korte eigenschappen, "Bekijk in mijn kamer" en een hartje. Zoekveld en filters die je kunt combineren (categorie, kleur, stijl, patroon, min/max prijs).
- **Product:** grote foto, specificaties, "Bekijk in mijn kamer", favoriet, "Bekijk bij winkel".
- **Resultaat:** "Je nieuwe vloer wordt voorbereid...", daarna demo-beeld. Origineel, nieuwe vloer, voor/na-schuif, opslaan, favoriet, andere vloer, vergelijken.
- **Vergelijken:** dezelfde kamer met meerdere gekozen vloeren, plus naam, prijs, winkel, materiaal, stijl en kleur. Tikken opent het product.
- **Profiel:** Mijn ruimtes (lokaal opgeslagen kamers), favorieten, instellingen, privacy, over de app. Privacytekst zegt eerlijk: in deze versie blijft de foto op het toestel; er gaat nog niets naar een externe AI.

Fouten en laden: geen internet, geweigerde camera/galerij, ontbrekende foto, time-out. Skeletons bij de catalogus. Nooit een stack trace naar de gebruiker.

## Demo-data

Genoeg fictieve vloeren en kleden om elke filter te kunnen proberen. Winkelnaam bijvoorbeeld "Demo Woonhuis". Velden zoals in jouw stap 8 en 20, inclusief `updatedAt`. In de app staat zichtbaar dat dit demodata is.

## Controle na elke bouwfase

TypeScript, imports, navigatie, lint, tests, en de app starten. Pas daarna het volgende scherm.

Tests (automatisch) voor: filteren, zoeken, favorieten-logica, productnormalisatie, de mock-visualisatie. Daarnaast een korte handmatige checklist voor de 12 acceptatiepunten uit stap 47.

De app is een telefoon-app. Schermen zonder camera controleren we in de browserversie van Expo. Camera en galerij moeten op een echte telefoon met Expo Go. Dat laatste kan ik niet volledig vanaf deze computer bevestigen; dat zetten we in de checklist.

## Documentatie

- `README.md` in gewoon Nederlands: wat de app is, hoe je hem start, mappen, wat demo is en wat later echt wordt.
- `.env.example` zonder echte sleutels, en `.gitignore` die `.env` buitensluit.
- `LEARNING.md` met een korte zin over wat er in deze ronde nieuw was (installeren, Expo, schermen).

## Latere fasen (niet in deze bouwrondes)

- **Fase 2:** backend, echte AI achter dezelfde adapter, één officiële retailer, cache, prijzen, aanbevelingen die alleen echte catalogusproducten noemen.
- **Fase 3:** accounts, cloud, ruimtes delen.
- **Fase 4:** muren, meubels, banken, gordijnen, licht.
