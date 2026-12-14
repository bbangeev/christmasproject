import type { SuggestRequest, SuggestResult } from "./schema.js";
import { STORE_TYPES } from "./schema.js";
import { demoIdeas } from "./demoIdeas.js";

type StoreType = (typeof STORE_TYPES)[number];
const isStoreType = (s: string): s is StoreType => (STORE_TYPES as readonly string[]).includes(s);

/**
 * Answer used when no API key is set, so the app can be built and shown
 * without spending money. The ideas are picked from a small catalogue by
 * matching the interests the gift giver wrote (see demoIdeas.ts).
 */
export function mockSuggestions(req: SuggestRequest): SuggestResult {
  const bg = req.language !== "en";
  const { ideas, interests } = demoIdeas(req.person, bg ? "bg" : "en", req.avoid);
  const hobbies = req.person.hobbies ? req.person.hobbies.split(/[,;]/).map((s) => s.trim()).filter(Boolean) : [];

  return {
    profile: {
      summary: bg
        ? `Демо профил за ${req.person.name}: идеите са подбрани от готов списък според думите в описанието. Добавете API ключ в server/.env за истински AI предложения.`
        : `Demo profile for ${req.person.name}: ideas are picked from a fixed list by the words in the description. Add an API key in server/.env for real AI suggestions.`,
      ageGroup: req.person.age !== undefined ? String(req.person.age) : bg ? "неизвестна" : "unknown",
      traits: [],
      interests: [...new Set([...interests, ...hobbies])],
      dislikes: [],
      giftStyle: bg ? "практични подаръци по интересите" : "practical gifts that match their interests",
    },
    suggestions: ideas.map((i) => ({ ...i, storeType: isStoreType(i.storeType) ? i.storeType : "gift" })),
  };
}
