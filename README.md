# 🎄 Коледни подаръци (Christmas gift helper)

A school project, due **18 December 2026**. A mobile app that helps you choose Christmas gifts:

1. You describe a person (age, personality, hobbies, budget) with a quick questionnaire or in your own words.
2. AI (Claude) builds a short profile of them and suggests 6–8 gift ideas, each with a reason and a price in euro.
3. For every idea you get links to online shops and a list of real stores near you.
4. You save the ideas you like, track them (idea → bought → wrapped → given) and stay within budget.
5. **Class Secret Santa ("Таен Дядо Коледа"):** a teacher or student creates a class group with a price limit, everyone joins with a code, the app draws who gives a present to whom, and suggests gifts for your match within the limit.

The app UI is in Bulgarian. Everything runs locally on your computer and phone; nothing is published to an app store.

## How it is built

```
christmasproject/
├── mobile/   Expo (React Native) app, TypeScript. Runs in Expo Go, an emulator or the browser.
│   └── src/
│       ├── app/          Screens (Expo Router: every file is a screen)
│       │   ├── index.tsx        Home: countdown, budget, list of people
│       │   ├── person/new.tsx   Describe a person (questionnaire + free text)
│       │   ├── person/[id].tsx  Profile, gift ideas, gift list for one person
│       │   └── settings.tsx     Total budget, reset data
│       ├── components/   UI pieces (buttons, cards, SuggestionCard with shops)
│       └── lib/          Logic: data store, API calls, budget maths, countdown, shop links
└── server/   Small local Node.js server, TypeScript
    └── src/
        ├── index.ts      HTTP routes: /api/suggestions, /api/stores, /api/health
        ├── classDraw.ts  Class groups, join codes and the random draw (saved in server/data/groups.json)
        ├── classRoutes.ts HTTP routes for the class draw: /api/groups/...
        ├── ai.ts         Calls Claude and returns the profile + ideas as structured JSON
        ├── stores.ts     Finds nearby shops with OpenStreetMap (free, no key)
        ├── mock.ts       Sample ideas used when no API key is set (demo mode)
        └── schema.ts     Shapes of the request and the AI answer
```

Why a server? The Claude API key must not be inside the app, where anyone could copy it. The server keeps it in a `.env` file that is never committed to GitHub.

People, profiles, gifts and budgets are saved on the phone (AsyncStorage). The only thing stored on the server is the class Secret Santa groups, because every student's phone must see the same draw. They are kept in `server/data/groups.json` (not committed), so they survive a server restart. Delete that file to start over.

## Class Secret Santa

Everyone in a class gives one present to a randomly drawn classmate, without that person knowing who it is from.

1. **Administrator** (teacher or a student): Home → "Таен Дядо Коледа в класа" → "Създай клас". Enter the class name, the price limit (e.g. 20 €), the exchange day, and whether you take part yourself. You get a 6-letter code to write on the board.
2. **Students:** "Влез с код", type the code and their name, then fill in a short "Какво харесвам" card (hobbies, what they'd like, what they don't want). Only the person who draws them sees it.
3. **Draw:** when everyone is in (at least 3 people), the administrator presses "Изтегли сега". Each student now sees only their own match. The draw puts everyone in one random circle, so nobody gets themselves and no two people just swap.
4. **Gift ideas:** each student presses "Покажи идеи за подарък". The AI uses their match's card and keeps every idea within the class price limit. Saved ideas go to the normal gift list, so statuses and budget work as usual.
5. **Reveal:** on the exchange day the administrator presses "Разкрий" and everyone sees who their Secret Santa was and the full list.

The administrator can also change the limit, remove someone who joined by mistake (before the draw), or start the draw over.

**For the demo:** all phones must be on the same Wi-Fi as the computer that runs the server. To try it alone, open the app in the browser (`w`) in a normal window and two private windows: each window counts as a different student.

## Run it

You need [Node.js](https://nodejs.org) 20 or newer and the free **Expo Go** app on your phone (or just a browser).

**1. Start the server** (terminal 1):

```bash
cd server
npm install
cp .env.example .env      # on Windows: copy .env.example .env
# open .env and paste your key after ANTHROPIC_API_KEY=  (or leave it empty for demo mode)
npm run dev
```

You should see `Gift server running on http://localhost:3001`. Without a key it says it runs in demo mode: the app works, but always shows the same sample ideas.

**2. Start the app** (terminal 2):

```bash
cd mobile
npm install
npx expo start
```

- **Phone:** scan the QR code with Expo Go (Android) or the Camera app (iPhone). Phone and computer must be on the same Wi-Fi. The app finds the server automatically.
- **Browser:** press `w`.
- If the phone can't reach the server, create `mobile/.env` with `EXPO_PUBLIC_API_URL=http://<your-computer-IP>:3001` and restart Expo.

**Getting an API key:** sign up at [platform.claude.com](https://platform.claude.com), add a few euros of credit, and create a key under API keys. One suggestion request costs roughly a few cents.

## Checks

```bash
cd server && npm run typecheck && npm test
cd mobile && npm run typecheck && npm test
```

## Status

**Done (base version, 2 December):**

- [x] Project setup: Expo app with navigation, festive theme, local server
- [x] Home screen with Christmas countdown, budget summary and list of people
- [x] "New person" form: name, age, relationship, budget, 3 personality scales, hobbies, what they already have, free-text description
- [x] AI profile + gift ideas through the server (with demo mode when there is no key)
- [x] "Refine" buttons: cheaper, more personal, experiences, surprise me, new ideas
- [x] Online shop search links (eMAG, Amazon.de, Google Shopping) for each idea
- [x] Nearby stores from OpenStreetMap using the phone's location, with directions
- [x] Gift list per person with statuses, total and per-person budgets, over-budget warnings
- [x] Data saved on the phone
- [x] Unit tests for budget maths, countdown, shop links and store distance
- [x] Class Secret Santa (7 December): class groups with a join code and price limit, random draw, "what I like" cards, gift ideas within the limit, reveal screen, tests for the draw

## Future tasks

Pick these up in order; each one is small. Suggested dates keep you on track for 18 December.

**Must do (by ~10 Dec)**

- [ ] Get an Anthropic API key, put it in `server/.env`, and test real suggestions with 3–4 different people. Adjust the prompt in `server/src/ai.ts` if ideas feel generic.
- [ ] Test on your own phone with Expo Go, including "Магазини наблизо" (needs location permission).
- [ ] Edit a person: there is no edit screen yet. Reuse the form in `person/new.tsx` for `person/[id]/edit.tsx`.
- [ ] Edit a saved gift's price (e.g. the real price after buying). Today the AI estimate is kept.
- [ ] Delete confirmations use `Alert`, which does nothing in the browser. Use `window.confirm` on web or a small custom dialog.

**Should do (by ~14 Dec)**

- [ ] Show the AI profile in a way the user can correct (edit traits/interests, then regenerate ideas).
- [ ] Let the user pick a city instead of live location for nearby stores.
- [ ] Better loading state while the AI thinks (it can take 10–30 seconds), e.g. a festive animation.
- [ ] App icon and splash screen (`mobile/assets`, `mobile/app.json`).
- [ ] A "To do" view: all gifts not yet bought or wrapped, across all people.

**Nice to have (if there is time)**

- [ ] Snow animation on the home screen.
- [ ] English language option (texts are in `src/lib/strings.ts` and the screens).
- [ ] Share a person's gift list as text (Viber/WhatsApp) with React Native `Share`.

**For the presentation (by 17 Dec)**

- [ ] Prepare 2–3 example people with interesting descriptions for a live demo.
- [ ] Rehearse the class Secret Santa with 3–4 phones (or browser windows) on the same Wi-Fi.
- [ ] Screenshots or a short screen recording as a backup in case Wi-Fi fails (demo mode works without an API key).
- [ ] A slide explaining the architecture: app → local server → Claude API / OpenStreetMap, and why the key stays on the server.

## Privacy

The description of a person is sent to the AI only when you ask for ideas, and the server doesn't store it. Your location is sent only to look up nearby shops. For the class Secret Santa, the server keeps names, "what I like" cards and the draw; each phone gets a secret token, so a student can only see their own match until the reveal. Everything else stays on your phone.
