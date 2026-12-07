import { test } from "node:test";
import assert from "node:assert/strict";
import { DrawError, GroupStore, drawPairs, makeCode, shuffle } from "./classDraw.js";
import { recipientRequest } from "./classRoutes.js";
import { mockSuggestions } from "./mock.js";

const ids = (n: number) => Array.from({ length: n }, (_, i) => `m${i}`);

test("drawPairs: nobody draws themselves and everyone gets exactly one gift", () => {
  for (let n = 2; n <= 30; n++) {
    for (let round = 0; round < 20; round++) {
      const pairs = drawPairs(ids(n));
      const givers = Object.keys(pairs);
      const recipients = Object.values(pairs);
      assert.equal(givers.length, n);
      assert.equal(new Set(recipients).size, n, "every person receives once");
      for (const g of givers) assert.notEqual(pairs[g], g, "nobody gets themselves");
    }
  }
});

test("drawPairs: with 3+ people it is one circle, so nobody just swaps gifts", () => {
  const pairs = drawPairs(ids(8));
  let current = "m0";
  const seen = new Set<string>();
  while (!seen.has(current)) {
    seen.add(current);
    current = pairs[current];
  }
  assert.equal(seen.size, 8);
});

test("shuffle keeps every item", () => {
  assert.deepEqual(shuffle(ids(10)).sort(), ids(10).sort());
});

test("makeCode has 6 easy-to-read characters", () => {
  const code = makeCode();
  assert.match(code, /^[A-HJKMNP-Z2-9]{6}$/);
});

test("GroupStore: full flow create → join → likes → draw → reveal", () => {
  const store = new GroupStore();
  const { group, member: admin } = store.create({ name: "10 Б", priceLimitEur: 20, adminName: "Г-жа Иванова" });
  assert.ok(admin);
  const ana = store.join({ code: group.code.toLowerCase(), name: "Ана" }).member;
  const boris = store.join({ code: group.code, name: "Борис" }).member;

  assert.throws(() => store.join({ code: group.code, name: "ана" }), DrawError, "duplicate name");
  assert.throws(() => store.draw(group, ana.token), DrawError, "only the admin draws");

  store.setLikes(group, boris.token, { hobbies: "футбол", wishes: "нещо за отбора" });

  let view = store.view(group, ana.token);
  assert.equal(view.drawn, false);
  assert.equal(view.myRecipient, undefined);
  assert.equal(view.members.find((m) => m.name === "Борис")?.hasLikes, true);

  store.draw(group, group.adminToken);
  assert.throws(() => store.join({ code: group.code, name: "Късен" }), DrawError, "no joining after the draw");

  view = store.view(group, ana.token);
  assert.ok(view.myRecipient && view.myRecipient.id !== ana.id);
  assert.equal(view.myGiver, undefined, "giver stays secret before the reveal");
  assert.equal(view.pairs, undefined);
  assert.equal(JSON.stringify(view).includes(boris.token), false, "other tokens never leak");

  store.reveal(group, group.adminToken);
  view = store.view(group, ana.token);
  assert.ok(view.myGiver);
  assert.equal(view.pairs?.length, 3);
});

test("GroupStore: a stranger without a token sees nothing", () => {
  const store = new GroupStore();
  const { group } = store.create({ name: "7 А", priceLimitEur: 15 });
  assert.throws(() => store.view(group, undefined), DrawError);
  assert.throws(() => store.view(group, "wrong"), DrawError);
});

test("GroupStore: at least 3 people are needed for a draw", () => {
  const store = new GroupStore();
  const { group } = store.create({ name: "7 А", priceLimitEur: 15, adminName: "Иво" });
  store.join({ code: group.code, name: "Мария" });
  assert.throws(() => store.draw(group, group.adminToken), DrawError);
});

test("class suggestions use the price limit as the budget", () => {
  const store = new GroupStore();
  const { group, member } = store.create({ name: "8 В", priceLimitEur: 25, adminName: "Петя" });
  assert.ok(member);
  member.likes = { hobbies: "рисуване", wishes: "скицник" };
  const req = recipientRequest(group, member, {});
  assert.equal(req.person.budgetEur, 25);
  assert.match(req.refine ?? "", /at most 25 EUR/);
  assert.ok(mockSuggestions(req).suggestions.every((s) => s.estimatedPriceEur <= 25));
});
