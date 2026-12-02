# AI Interior

Een telefoon-app waarmee je een foto van een kamer maakt en demovloeren in die kamer bekijkt.

Dit is de eerste versie. De vloeren komen van een verzonnen winkel, **Demo Woonhuis**. Het voorbeeld van een nieuwe vloer is een demonstratie, geen echte AI. Er is nog geen echte winkel gekoppeld en je kunt hier niets kopen.

## Wat je nodig hebt

- Node.js (het programma dat de app start)
- De gratis app **Expo Go** op je telefoon, versie voor SDK 57
- Dezelfde computer en telefoon op wifi

## Starten

Open een terminal in deze map en typ:

```bash
npm start
```

Daarna:

- Op je telefoon: open Expo Go en scan de QR-code.
- Op de computer: druk op `w` om de app in de browser te openen. De camera werkt daar niet. Gebruik dan de knop **Gebruik een voorbeeldfoto**.

Andere opdrachten:

```bash
npm test
npm run typecheck
npm run lint
npm run preview-server
```

`npm run preview-server` start het programma op je computer dat een echt vloervoorbeeld kan maken. Dat programma leest de OpenAI-sleutel uit `.env`. De telefoon-app krijgt die sleutel niet. Zonder `.env` en zonder `EXPO_PUBLIC_API_URL` blijft het voorbeeld een demokleur, en blijft de foto op het toestel.

## Mappen

De schermen staan in `src/app`. Elk bestand is een scherm.

- `src/components` — knoppen, kaarten en de voor/na-schuif
- `src/features` — favorieten, ruimtes en filters die op het toestel bewaard blijven
- `src/services` — de demowinkel en het vloervoorbeeld
- `server` — het programma op je computer dat de OpenAI-sleutel leest
- `src/lib` — zoeken, filters en het omzetten van productgegevens
- `src/types` — de vorm van een product en een ruimte
- `src/constants` — de demoproducten
- `assets` — iconen en de voorbeeldfoto

## Wat demo is en wat later echt wordt

Nu:

- demoproducten van Demo Woonhuis, geen echte winkel
- een demovoorbeeld (een kleur over de foto) zolang er geen AI-programma is ingesteld
- een echt AI-voorbeeld, alleen nadat jij daarvoor kiest, via het programma op deze computer
- favorieten en ruimtes op het toestel, of in je Supabase-account als je bent ingelogd
- een deel-link voor één ruimte, alleen om te bekijken

De OpenAI-sleutel staat in `.env` op deze computer. Een naam die met `EXPO_PUBLIC_` begint, komt in de app terecht. Gebruik die naam alleen voor het adres `EXPO_PUBLIC_API_URL` en voor de publieke Supabase-waarden (`EXPO_PUBLIC_SUPABASE_URL` en `EXPO_PUBLIC_SUPABASE_ANON_KEY`). Nooit voor de OpenAI-sleutel en nooit voor de geheime Supabase service-sleutel.

## Account en cloud (Supabase)

1. Maak een gratis project op [supabase.com](https://supabase.com).
2. Zet in `.env` de Project URL en de anon public key. Niet de service_role key.
3. Open in Supabase de SQL-editor en plak het bestand `supabase/migrations/001_fase3.sql`. Voer het uit.
4. Onder Authentication → Providers → Email kun je “Confirm email” uitzetten als je meteen wilt inloggen zonder e-mail.
5. Herstart `npm start`.

Zonder die twee regels in `.env` blijft alles op het toestel. De app crasht daar niet van.

Later, pas als jij dat vraagt:

- één officiële winkel, daarna meer winkels
- muren, meubels, banken, gordijnen en licht

`.env.example` laat zien welke instellingen nodig zijn. Er staan geen echte sleutels in.

## Handmatig controleren

1. De app opent op Home.
2. Je kiest een foto, of de voorbeeldfoto.
3. Je kiest Vloer.
4. Je ziet demovloeren.
5. Zoeken op "visgraat" laat visgraatvloeren zien.
6. Een filter, bijvoorbeeld kleur Grijs, verkleint de lijst.
7. Een product opent met prijs, winkel en uitleg dat het demo is.
8. "Bekijk in mijn kamer" toont eerst "Je nieuwe vloer wordt voorbereid..." en daarna een voorbeeld. Zonder AI-adres is dat een demokleur. Mét adres vraagt de app eerst of de foto weg mag.
9. Je schuift tussen origineel en nieuwe vloer.
10. Het hartje bewaart een favoriet.
11. Vergelijken zet meerdere vloeren naast elkaar.
12. De app blijft bruikbaar als je een filter wist of een scherm terug gaat.
13. Zonder Supabase-regels in `.env` opent Profiel en zegt dat cloud nog niet is ingesteld.
14. Met Supabase: account maken, inloggen, uitloggen. Een favoriet en een ruimte komen terug na opnieuw inloggen.
15. De knop Deel maakt een link. Die link toont de ruimte en laat niets wijzigen.
16. Zonder internet blijven de laatst geladen favorieten en ruimtes op het toestel bruikbaar.
