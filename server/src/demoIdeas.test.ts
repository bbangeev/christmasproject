import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mockSuggestions } from "./mock.js";

test("the app's copy of demoIdeas.ts matches the server's", () => {
  const server = readFileSync(new URL("./demoIdeas.ts", import.meta.url), "utf8");
  const app = readFileSync(new URL("../../mobile/src/lib/demoIdeas.ts", import.meta.url), "utf8");
  assert.equal(app, server, "Copy server/src/demoIdeas.ts to mobile/src/lib/demoIdeas.ts");
});

test("demo mode picks ideas from the description instead of a fixed list", () => {
  const result = mockSuggestions({
    person: { name: "Иван", description: "Интересува се от програмиране и спорт. Удачен подарък може би е някоя добавка." },
    language: "bg",
  });
  assert.deepEqual(result.profile.interests, ["програмиране и компютри", "спорт и фитнес", "хранителни добавки"]);
  assert.ok(result.suggestions.some((s) => /протеин|креатин/i.test(s.title)));
  assert.ok(result.suggestions.some((s) => s.storeType === "computer"));
});
