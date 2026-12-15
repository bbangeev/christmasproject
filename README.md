# Коледни подаръци (Christmas gift helper)

A school project, due **18 December 2026**. A mobile app that helps you choose Christmas gifts:

1. You describe a person (age, personality, hobbies, budget) with a quick questionnaire or in your own words.
2. AI (Claude) builds a short profile of them and suggests 6–8 gift ideas, each with a reason and a price in euro.
3. For every idea you get links to online shops and a list of real stores near you.
4. You save the ideas you like, track them (idea → bought → wrapped → given) and stay within budget.
5. **Class Secret Santa ("Таен Дядо Коледа"):** a teacher or student creates a class group with a price limit, everyone joins with a code, the app draws who gives a present to whom, and suggests gifts for your match within the limit.

The app UI is in Bulgarian. Everything runs locally on your computer and phone; nothing is published to an app store.

## Easiest way: the website version

The [`website`](website/) folder has the same app as a plain web page. **Double-click `website/index.html`** and it opens in your browser, with no installing and no server. It also has "Ideas by budget", several backup Bulgarian shops for every idea, and a Secret Santa draw that runs on one computer. See [website/README.md](website/README.md).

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
        ├── mock.ts       Ideas used when no API key is set (demo mode)
        ├── demoIdeas.ts  Gift list for demo mode, picked by words in the description (copied to mobile/src/lib)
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

## Run it on any computer (step by step)

This guide assumes a fresh Windows or Mac computer with nothing installed. It takes about 15 minutes the first time. You will open **two terminal windows**: one for the server and one for the app. Both must stay open while you use the app.

> **Short version** for someone who has done it before: install Node.js LTS and Git, run
> `git clone https://github.com/bbangeev/christmasproject.git`, then in `server/` run `npm install`, copy `.env.example` to `.env`
> and run `npm run dev`; in a second terminal, in `mobile/` run `npm install` and `npx expo start`.

### Step 1. Install the tools (once per computer)

1. **Node.js** (runs the server and the app's dev tools). Go to [nodejs.org](https://nodejs.org), download the **LTS** version and install it with the default options. Version **22.13 or newer** is needed.
2. **Git** (downloads the project). Windows: [git-scm.com/downloads](https://git-scm.com/downloads), install with the default options. Mac: open Terminal and type `git --version`; if it is missing, macOS offers to install it.
3. **Expo Go** on your phone (optional, to use the app on a real phone): install it from the Google Play Store or the Apple App Store.

Check that it worked. Open a terminal (Windows: press Start, type **PowerShell**, open it. Mac: press Cmd+Space, type **Terminal**) and run:

```bash
node -v
git --version
```

You should see something like `v24.11.0` and `git version 2.x`. If you get "command not found" or "not recognized", close the terminal, open a new one, and try again (a fresh terminal picks up new installs). If it still fails, restart the computer.

### Step 2. Download the project

In the terminal, go to a folder where you want the project (for example your Desktop), then clone it. Type the commands one line at a time and press Enter after each:

```bash
cd Desktop
git clone https://github.com/bbangeev/christmasproject.git
cd christmasproject
```

The repository is public, so no sign-in is needed. (If you make it private later, Git opens a browser window the first time and asks you to sign in to GitHub.)

On Windows, if `cd Desktop` says the folder doesn't exist, your Desktop is inside OneDrive: use `cd OneDrive\Desktop`.

No Git? On the GitHub page press the green **Code** button → **Download ZIP**, unzip it, and open a terminal in that folder.

### Step 3. Start the server (terminal 1)

```bash
cd server
npm install
```

`npm install` downloads the libraries the server needs. It takes a minute and prints some warnings; that's fine as long as it doesn't end with `ERR!`.

Now create the settings file `.env` from the example:

```bash
# Mac / Linux:
cp .env.example .env
# Windows (PowerShell):
copy .env.example .env
```

**API key (optional).** Open `server/.env` in any text editor (Notepad, VS Code) and paste your key after `ANTHROPIC_API_KEY=`, with no spaces or quotes:

```
ANTHROPIC_API_KEY=sk-ant-api03-...
```

Without a key the app still works in **demo mode**: everything works, but gift ideas are not made by the AI. They are picked from a fixed list (`server/src/demoIdeas.ts`) by looking for words such as "програмиране", "спорт" or "добавка" in the description. Only the real AI reads the whole description, so for the demo add a key if you can. That's enough to show the app. To get a key: sign up at [platform.claude.com](https://platform.claude.com), add a few euros of credit under Billing, then create a key under **API keys**. One request costs a few cents. Never put the key on GitHub or send it in a chat; `.env` is already ignored by Git.

Start the server:

```bash
npm run dev
```

You should see:

```
Gift server running on http://localhost:3001
  From a phone on the same Wi-Fi: http://192.168.1.23:3001
No ANTHROPIC_API_KEY set: running in demo mode with sample suggestions.
```

Write down the `192.168…` address; you may need it in step 5. **Leave this terminal open.** On Windows a firewall window may pop up: tick **Private networks** and press **Allow**, otherwise phones can't reach the server.

### Step 4. Start the app (terminal 2)

Open a **second** terminal window, go to the project folder again, and run:

```bash
cd Desktop/christmasproject/mobile
npm install
npx expo start
```

After a moment you see a big QR code and a menu. **Leave this terminal open too.** Now choose how to open the app:

**A. In the browser (easiest, good for a quick test).** Press `w` in the terminal. The app opens at `http://localhost:8081`. Make the window narrow, or press F12 and turn on the phone view, so it looks like a phone.

**B. On your phone with Expo Go.**

1. Connect the phone to the **same Wi-Fi** as the computer.
2. Android: open Expo Go and tap **Scan QR code**. iPhone: open the normal Camera app and point it at the QR code, then tap the banner.
3. The first load takes 20–60 seconds. Then the app opens.

**C. On an Android emulator** (if Android Studio is installed): start a virtual device in Android Studio's Device Manager, then press `a` in the Expo terminal.

**D. On the iOS Simulator** (Mac only, needs Xcode from the App Store): press `i` in the Expo terminal.

### Step 5. Check that the app sees the server

In the app, open **Бюджет → Промени** (settings). Under **Връзка със сървъра** it should say **Свързано**. It also says whether you are in demo mode.

If it shows an error instead, see "If something goes wrong" below. The most common fix is to tell the app the server address by hand:

1. In the `mobile` folder create a file named `.env` with one line (use the `192.168…` address from step 3):
   ```
   EXPO_PUBLIC_API_URL=http://192.168.1.23:3001
   ```
2. Stop Expo with Ctrl+C and run `npx expo start` again.

### Next time

You don't repeat steps 1–2 or `npm install`. Just open two terminals:

```bash
# terminal 1
cd Desktop/christmasproject/server
npm run dev

# terminal 2
cd Desktop/christmasproject/mobile
npx expo start
```

To get the newest version of the code first: `git pull` in the `christmasproject` folder (then `npm install` again in both folders, in case libraries changed).

### If something goes wrong

| Problem | What to do |
|---|---|
| `node` or `npm` "is not recognized" / "command not found" | Install Node.js (step 1), then open a **new** terminal. |
| `npm install` fails with `EBADENGINE` or Expo says Node is too old | Install the current LTS from nodejs.org (22.13 or newer). |
| PowerShell says "running scripts is disabled on this system" | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, answer `Y`, and try again. |
| App says "Няма връзка със сървъра" | Is terminal 1 still running `npm run dev`? Is the phone on the same Wi-Fi? Did you allow Node through the Windows firewall? Try the `EXPO_PUBLIC_API_URL` fix in step 5. |
| Phone can't open the QR code / it loads forever | School and public Wi-Fi often block phones from talking to computers. Turn on your phone's **hotspot**, connect the computer to it, and run `npx expo start` again. |
| Expo Go says the project is "incompatible" / needs a different SDK | Update Expo Go from the store. If it still fails, use the browser (`w`) for the demo. |
| `Port 3001 is already in use` | The server is already running in another window. Close the old window, or set `PORT=3002` in `server/.env` and `EXPO_PUBLIC_API_URL=http://<IP>:3002` in `mobile/.env`. |
| Expo asks "Use port 8082 instead?" | Press `Y`. It just means 8081 is busy. |
| Ideas say "Демо режим" though you added a key | Check that `server/.env` (not `.env.example`) has the key, then stop the server (Ctrl+C) and run `npm run dev` again. |
| "API ключът в server/.env не е валиден" | The key was copied wrong or was deleted. Create a new one at platform.claude.com. |
| "Магазини наблизо" says there is no permission | Allow location for Expo Go in the phone's settings. In the browser, allow location when it asks. |
| Something strange after changing `.env` | Stop Expo with Ctrl+C and start it with `npx expo start -c` (clears the cache). |

## Web preview (one file, no server)

To show the app without starting the server, build a one-file web preview:

```bash
cd mobile
./scripts/build-web-preview.sh
```

It writes `mobile/web-preview/index.html`. Open it in any browser. The preview uses sample gift ideas (like demo mode), keeps data in that browser, and has falling snow on. Class Secret Santa needs the real server, so in the preview it shows a message instead. Snow can be turned off in Settings.

## Checks

```bash
cd server && npm run typecheck && npm test
cd mobile && npm run typecheck && npm test
```

## Status

**Done:**

- [x] Project setup: Expo app with navigation, festive theme, local server
- [x] Home screen with Christmas countdown, budget summary and list of people
- [x] "New person" form: name, age, relationship, budget, 3 personality scales, hobbies, what they already have, free-text description
- [x] AI profile + gift ideas through the server (with demo mode when there is no key)
- [x] "Refine" buttons: cheaper, more personal, experiences, surprise me, new ideas
- [x] Online shop links for each idea (trusted Bulgarian shops by kind of gift, see `mobile/src/lib/shops.ts`)
- [x] Nearby stores from OpenStreetMap using the phone's location, with directions
- [x] Gift list per person with statuses, total and per-person budgets, over-budget warnings
- [x] Data saved on the phone
- [x] Unit tests for budget maths, countdown, shop links and store distance
- [x] Class Secret Santa (7 December): class groups with a join code and price limit, random draw, "what I like" cards, gift ideas within the limit, reveal screen, tests for the draw
- [x] Voice, groups and better ideas (14 December): a "Диктувай" button for the description (Bulgarian speech-to-text; in the browser and in a native build, while in Expo Go the keyboard's microphone key does the same), "group" entries such as a class of 26 with 20 € each (gift prices count once per person), emoji replaced by line icons, a stricter AI prompt that ties every idea to the description, and demo mode that picks ideas from the description's interests
- [x] Bulgarian shops and new look (14 December): per idea, 2–3 trusted Bulgarian shops picked by the kind of gift (eMAG, Технополис, Ardes, Ozone, Сиела, Хеликон, Hippoland, Decathlon, Sport Depot, GymBeam, Notino, Fashion Days, IKEA) plus a Pazaruvaj.com price comparison link (prices in many shops, e-mail alert when the price drops); a quieter design with the Commissioner typeface and a Bulgarian embroidery (шевица) band; "Сподели кода" button and direct "Създай клас / Влез с код" buttons on the home screen
- [x] Polish (8 December): loading spinners and a "the AI is thinking" card, friendly empty states, error boxes with "try again", delete confirmations that also work in the browser, form checks, a server connection check in settings, Bulgarian server error messages, and a step-by-step setup guide

## Future tasks

Pick these up in order; each one is small. Suggested dates keep you on track for 18 December.

**Must do (by ~10 Dec)**

- [ ] Get an Anthropic API key, put it in `server/.env`, and test real suggestions with 3–4 different people. Adjust the prompt in `server/src/ai.ts` if ideas feel generic.
- [ ] Test on your own phone with Expo Go, including "Магазини наблизо" (needs location permission).
- [ ] Edit a person: there is no edit screen yet. Reuse the form in `person/new.tsx` for `person/[id]/edit.tsx`.
- [ ] Edit a saved gift's price (e.g. the real price after buying). Today the AI estimate is kept.

**Should do (by ~14 Dec)**

- [ ] Show the AI profile in a way the user can correct (edit traits/interests, then regenerate ideas).
- [ ] Let the user pick a city instead of live location for nearby stores.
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
