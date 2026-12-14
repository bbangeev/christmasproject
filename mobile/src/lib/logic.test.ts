/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { summarize, personSpent, personBudget, isPersonOverBudget, formatEur } from "./budget.ts";
import { demoIdeas } from "./demoIdeas.ts";
import { christmasCountdown } from "./countdown.ts";
import { onlineShopLinks, onlineMayArriveLate, priceCompareLink } from "./shops.ts";
import type { Person } from "./types.ts";

const person = (overrides: Partial<Person> = {}): Person => ({
  id: "1",
  name: "Мама",
  gifts: [],
  createdAt: 0,
  ...overrides,
});

test("ideas do not count as spent, bought gifts do", () => {
  const p = person({
    budgetEur: 30,
    gifts: [
      { id: "a", title: "Книга", priceEur: 20, status: "bought" },
      { id: "b", title: "Шал", priceEur: 25, status: "idea" },
    ],
  });
  assert.equal(personSpent(p), 20);
  assert.equal(isPersonOverBudget(p), false);
});

test("summary shows remaining budget and over-budget warning", () => {
  const s = summarize({
    totalBudgetEur: 50,
    people: [
      person({ gifts: [{ id: "a", title: "x", priceEur: 40.5, status: "wrapped" }] }),
      person({ id: "2", gifts: [{ id: "b", title: "y", priceEur: 19.5, status: "given" }] }),
      person({ id: "3" }),
    ],
  });
  assert.equal(s.spent, 60);
  assert.equal(s.remaining, -10);
  assert.equal(s.overBudget, true);
  assert.equal(s.peopleWithoutGift, 1);
});

test("countdown on 2 December shows 22 days", () => {
  const c = christmasCountdown(new Date(2026, 11, 2, 18, 0, 0));
  assert.equal(c.days, 22);
  assert.equal(c.isChristmas, false);
});

test("countdown is zero on Christmas Eve evening", () => {
  assert.equal(christmasCountdown(new Date(2026, 11, 24, 20, 0)).isChristmas, true);
});

test("shop links encode the search and fit the kind of gift", () => {
  const general = onlineShopLinks("настолна игра");
  assert.ok(general[0].url.startsWith("https://www.emag.bg/search/%D0"));
  const books = onlineShopLinks("Clean Code", "books").map((l) => l.name);
  assert.deepEqual(books, ["Сиела", "Хеликон", "Ozone"]);
  assert.ok(onlineShopLinks("клавиатура", "computer")[1].url.startsWith("https://www.technopolis.bg/bg/search/?query="));
  // Supplements go to a supplement shop first.
  assert.equal(onlineShopLinks("суроватъчен протеин", "sports")[0].name, "GymBeam");
  assert.ok(priceCompareLink("протеин").url.startsWith("https://www.pazaruvaj.com/CategorySearch.php?st=%D0"));
});

test("late delivery warning only close to Christmas", () => {
  assert.equal(onlineMayArriveLate(new Date(2026, 11, 10)), false);
  assert.equal(onlineMayArriveLate(new Date(2026, 11, 21)), true);
});

test("formatEur", () => {
  assert.equal(formatEur(20), "20 €");
  assert.equal(formatEur(19.5), "19.50 €");
});

test("parseNumber accepts commas and ignores empty or invalid text", async () => {
  const { parseNumber } = await import("./number.ts");
  assert.equal(parseNumber("12,50"), 12.5);
  assert.equal(parseNumber(" 30 "), 30);
  assert.equal(parseNumber(""), undefined);
  assert.equal(parseNumber("abc"), undefined);
});

test("a group counts each gift once per person against a per-person budget", () => {
  const p = person({
    name: "11Б клас",
    groupSize: 26,
    budgetEur: 20,
    gifts: [{ id: "a", title: "Шал", priceEur: 18, status: "bought" }],
  });
  assert.equal(personBudget(p), 520);
  assert.equal(personSpent(p), 468);
  assert.equal(isPersonOverBudget(p), false);
  const s = summarize({ people: [p, person({ id: "2" })] });
  assert.equal(s.spent, 468);
  assert.equal(s.peopleWithoutGift, 1);
});

test("demo ideas follow the interests in the description", () => {
  const { ideas, interests } = demoIdeas(
    { description: "Интересува се от програмиране и спорт, удачен подарък може би е някоя добавка." },
    "bg",
  );
  assert.deepEqual(interests, ["програмиране и компютри", "спорт и фитнес", "хранителни добавки"]);
  // The first three ideas cover the three interests, one each.
  assert.equal(ideas[0].storeType, "computer");
  assert.match(ideas[2].title, /протеин/i);
  assert.ok(ideas.every((i) => !/Термочаша|Настолна игра/.test(i.title)));
});

test("demo ideas respect the budget and fall back to general ideas", () => {
  const cheap = demoIdeas({ hobbies: "програмиране", budgetEur: 25 }, "bg");
  assert.ok(cheap.ideas.every((i) => i.estimatedPriceEur <= 25));
  assert.equal(demoIdeas({ description: "Не знам много за него" }, "bg").ideas.length, 3);
});
