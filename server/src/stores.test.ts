import { test } from "node:test";
import assert from "node:assert/strict";
import { distanceMeters, isStoreType } from "./stores.js";
import { mockSuggestions } from "./mock.js";
import { SuggestResult } from "./schema.js";

test("distanceMeters: Sofia to Plovdiv is about 130 km", () => {
  const d = distanceMeters(42.6977, 23.3219, 42.1354, 24.7453);
  assert.ok(d > 125000 && d < 135000, `got ${d}`);
});

test("isStoreType accepts known types only", () => {
  assert.equal(isStoreType("books"), true);
  assert.equal(isStoreType("weapons"), false);
});

test("demo suggestions match the AI result schema", () => {
  const result = mockSuggestions({ person: { name: "Мама", budgetEur: 40 }, language: "bg" });
  assert.equal(SuggestResult.safeParse(result).success, true);
});
