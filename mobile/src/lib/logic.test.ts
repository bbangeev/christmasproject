/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { summarize, personSpent, isPersonOverBudget, formatEur } from "./budget.ts";
import { christmasCountdown } from "./countdown.ts";
import { onlineShopLinks, onlineMayArriveLate } from "./shops.ts";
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

test("shop links encode the search", () => {
  const links = onlineShopLinks("настолна игра");
  assert.ok(links[0].url.startsWith("https://www.emag.bg/search/%D0"));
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
