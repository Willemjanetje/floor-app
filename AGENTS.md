# AI Interior

Expo SDK 57 app. Screens live in `src/app`. Dutch interface. Demo products only (Demo Woonhuis). No real shop checkout.

## Project status (for agents)

- **MVP path works:** photo → pick floor/rug → AI floor preview → before/after slider.
- **Fase 3 accounts:** Supabase email login. Favorites, compare list, and rooms sync per user. Room photos go to the private `room-photos` bucket. Share links are read-only via `get_shared_room`. Filters and the AI consent choice stay on the device. Without `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`, the app stays local. Never put the Supabase `service_role` key in the app or in Git. SQL: `supabase/migrations/001_fase3.sql`.
- **Shop stays demo.** Official retailer, live prices, recommendations: later phase. No website scraping.
- **Real AI is wired.** OpenAI image edit runs on the computer, not in the phone app. Key: `OPENAI_API_KEY` in `.env` only (gitignored). Never `EXPO_PUBLIC_` for secrets.
- **Remote work:** `npm start` uses `expo start --tunnel`. Preview API must use the same tunnel host as Expo (`Constants.expoConfig.hostUri` / web origin), not `127.0.0.1` and not a home LAN IP. Route: `src/app/api/preview+api.ts`. `app.json` web output is `server` (required for API routes).
- **Consent:** first real preview asks before the room photo leaves the device. Choice stored in app state. Privacy copy must stay accurate.
- **Floor-only edits:** prompt + `input_fidelity=high` + size matching the photo. Do not redesign the room; only change the floor surface.
- **Preview takes ~1 minute.** Do not use short timeouts (~30s) on the OpenAI call path; they fail as a generic Dutch error.
- **Local helper:** `server/` and `npm run preview-server` still exist; preferred path when tunnelling is the Expo API route so the phone can reach it.
- **Fase 4 later:** walls/furniture/etc. (shown as Binnenkort). Real shop comes before that, and is not part of Fase 3.

## What Willem-Jan has learned

- Node.js starts the app. Git can store versions of the code later.
- After installing Node.js, fully close and reopen Cursor so the terminal finds `npm`.
- PowerShell may block `npm` scripts; allowing RemoteSigned for CurrentUser fixes that.
- A screen is a file in `src/app`.
- The floors in this version are demo products, and the app says so.
- The OpenAI key stays in `.env` on the computer. The phone app never receives it, including on iOS, because an installed app file can be unpacked.
- When working remotely, the floor preview uses the same Expo tunnel as the app. It does not use the home wifi address.
- A real floor preview can take about a minute; waiting too short looks like “voorbeeld mislukt”.
- Only the floor should change in the AI image; the rest of the room photo should stay the same.
- An account is optional and lives in Supabase. The public anon key may be in the app; the secret service key must not. Saved rooms and their photos then live in that account, not only on the phone.
- The shop button on the AI preview belongs to the floor the user picked. Only a real https link opens a shop page. A demo product still shows that there is no real shop yet.
