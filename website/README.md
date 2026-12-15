# Коледни подаръци: версия за браузър

A plain HTML, CSS and JavaScript version of the app. It needs no Node, no
npm install and no server.

## How to run it

1. Open the `website` folder.
2. Double-click `index.html`. It opens in your browser and works right away.

That's all. Chrome or Edge is best, because they also support voice input.

If you'd like a normal web address instead (for example, to open it on a phone
on the same Wi-Fi), run one of these inside the `website` folder and open the
address it prints:

```
npx serve .
# or
python -m http.server 8080
```

## What it can do

- **People and groups**: describe a person (questionnaire, free text, or voice),
  get a profile and gift ideas, save ideas to their list, and follow each gift
  from idea to bought, wrapped and given. There's a budget per person and an
  overall budget.
- **Ideas by budget** (`#/ideas/40`): about 50 ready ideas, filtered by price
  (up to 10 / 20 / 30 / 40 / 60 / 100 €, or any amount you type) and by kind.
- **Several Bulgarian shops for every idea**: three main shops for that kind of
  gift, Pazaruvaj for comparing prices, and, under "Още места", backup shops,
  OLX and Google Shopping for Bulgaria. That way, if one shop has sold out,
  there's somewhere else to look.
- **Stores in Varna** from OpenStreetMap, with no location prompt. Settings can switch to another big city or to "my location".
- **Class Secret Santa on one computer**: create a class with a price limit and
  type the names into the numbered boxes. Press Enter to go to the next box, or
  paste a whole list copied from Excel or the class chat. If you want, fill in
  each student's "what I like" card and choose who can't draw whom (for example
  siblings), then press "Тегли". Each student comes to the computer alone, clicks their own
  name and sees only who they give to, with gift ideas within the limit. At the
  exchange, "Покажи всички двойки" shows every pair.
- **Settings**: overall budget, snow on or off, an API key, and a backup copy of
  everything (download it or load it on another computer).

## AI ideas

Without a key, the site shows demo ideas picked from a fixed list by the words
in the description (the same list the server uses in demo mode).

For real AI ideas, paste an Anthropic API key (starting with `sk-ant-`) into
**Настройки**. The browser then asks Claude (`claude-opus-5-5`) directly. The key
stays in that browser on that computer and is sent only to `api.anthropic.com`.
It is meant for running the site on your own computer, so don't put a site with
your key in it online.

## Where the data is kept

Everything is kept in the browser's local storage on this computer, separately
for each browser. Clearing the browser's site data deletes it, so use
**Настройки → Свали копие** to keep a copy.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page and the order the scripts load in |
| `css/style.css` | The look: colours, cards, garland, countdown |
| `js/core.js` | Saving, budget maths, shop links, the Secret Santa draw |
| `js/ai.js` | Gift ideas (Claude or demo) and nearby stores |
| `js/catalogue.js` | The ready ideas for "Идеи по бюджет" |
| `js/demo-ideas.js` | Demo ideas, generated from `server/src/demoIdeas.ts` |
| `js/snow.js` | Falling snow |
| `js/app.js` | All the screens |

The scripts are plain files, not modules, so the page works when it's opened
straight from disk. After changing `server/src/demoIdeas.ts`, rebuild the copy
from the repository root:

```
npx esbuild server/src/demoIdeas.ts --format=iife --global-name=DemoIdeas --target=es2019 --outfile=website/js/demo-ideas.js
```
