# Wat Willem-Jan heeft geleerd

- Node.js is het programma op de computer dat deze app kan starten. Git bewaart latere versies van de code.
- Na het installeren van Node.js: Cursor helemaal sluiten en opnieuw openen, anders vindt de terminal `npm` niet.
- PowerShell kan `npm` blokkeren. Dat mag je voor jouw Windows-account toestaan (RemoteSigned).
- Expo is de manier waarop deze telefoon-app voor Android en iPhone wordt gemaakt.
- Een scherm in de app is een bestand in de map `src/app`.
- De vloeren in deze eerste versie zijn demoproducten. Dat staat ook in de app, zodat het niet lijkt alsof je bij een echte winkel koopt.
- De OpenAI-sleutel blijft in `.env` op de computer. De telefoon-app krijgt die sleutel niet, ook niet op een iPhone: iemand kan een app-bestand openmaken en een meegebakken sleutel eruit halen.
- Als je op afstand werkt, gebruikt de app dezelfde internetverbinding voor het vloervoorbeeld als voor het laden van de app. Het adres van je wifi thuis is dan niet nodig.
- Een echt vloervoorbeeld kan ongeveer een minuut duren. Als de app te vroeg stopt, lijkt het alsof het voorbeeld mislukt.
- In het AI-beeld mag alleen de vloer veranderen. De rest van de kamerfoto blijft hetzelfde.
- Een account is vrijwillig en staat in Supabase (een online plek voor accounts en bestanden). De publieke sleutel mag in de app. De geheime service-sleutel niet. Opgeslagen ruimtes en hun foto’s staan dan in dat account, niet alleen op de telefoon.
- De knop “Bekijk bij winkel” bij het AI-beeld hoort bij de vloer die je zelf koos. Alleen een echte https-link opent een winkelpagina. Bij een demoproduct blijft de melding dat er nog geen echte winkel is.
