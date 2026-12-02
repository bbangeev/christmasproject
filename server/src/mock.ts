import type { SuggestRequest, SuggestResult } from "./schema.js";

/**
 * Sample answer used when no API key is set, so the app can be built and
 * shown without spending money. The ideas do not depend on the person.
 */
export function mockSuggestions(req: SuggestRequest): SuggestResult {
  const bg = req.language !== "en";
  const budget = req.person.budgetEur ?? 50;
  const price = (fraction: number) => Math.max(5, Math.round(budget * fraction));

  return {
    profile: {
      summary: bg
        ? `Демо профил за ${req.person.name}. Добавете API ключ в server/.env за истински предложения.`
        : `Demo profile for ${req.person.name}. Add an API key in server/.env for real suggestions.`,
      ageGroup: req.person.age !== undefined ? String(req.person.age) : bg ? "неизвестна" : "unknown",
      traits: bg ? ["любознателен", "общителен"] : ["curious", "sociable"],
      interests: req.person.hobbies ? req.person.hobbies.split(/[,;]/).map((s) => s.trim()).filter(Boolean) : [],
      dislikes: [],
      giftStyle: bg ? "практични подаръци с лично отношение" : "practical gifts with a personal touch",
    },
    suggestions: [
      {
        title: bg ? "Настолна игра за компания" : "Party board game",
        reason: bg ? "Подходяща за празничните вечери с приятели." : "Great for holiday evenings with friends.",
        estimatedPriceEur: price(0.6),
        category: "fun",
        storeType: "games",
        searchQuery: bg ? "настолна игра" : "board game",
      },
      {
        title: bg ? "Книга по интересите му" : "A book about their hobby",
        reason: bg ? "Лесно се избира според хобито." : "Easy to match to their hobby.",
        estimatedPriceEur: price(0.4),
        category: "personal",
        storeType: "books",
        searchQuery: bg ? "книга подарък" : "gift book",
      },
      {
        title: bg ? "Ваучер за преживяване" : "Experience voucher",
        reason: bg ? "Спомен вместо поредна вещ." : "A memory instead of another object.",
        estimatedPriceEur: price(0.9),
        category: "experience",
        storeType: "gift",
        searchQuery: bg ? "ваучер за преживяване" : "experience voucher",
      },
      {
        title: bg ? "Термочаша с име" : "Personalised travel mug",
        reason: bg ? "Практичен подарък с лично послание." : "Practical, with a personal message.",
        estimatedPriceEur: price(0.3),
        category: "practical",
        storeType: "houseware",
        searchQuery: bg ? "термочаша с надпис" : "personalised travel mug",
      },
    ],
  };
}
