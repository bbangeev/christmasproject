/**
 * Online preview mode (EXPO_PUBLIC_PREVIEW=1): the web build that is shared as a
 * link has no local server, so the gift ideas come from these sample answers
 * (the same ones the server gives in demo mode). Class Secret Santa needs the
 * real server, because all phones must share one draw.
 */
export const IS_PREVIEW = process.env.EXPO_PUBLIC_PREVIEW === "1";

type Body = { person?: { name?: string; age?: number; hobbies?: string; budgetEur?: number } };

function sampleSuggestions(body: Body) {
  const person = body.person ?? {};
  const budget = person.budgetEur ?? 50;
  const price = (fraction: number) => Math.max(5, Math.round(budget * fraction));
  return {
    demo: true,
    profile: {
      summary: `Примерен профил за ${person.name ?? "този човек"}. В онлайн прегледа идеите са примерни; със сървъра и API ключ са истински.`,
      ageGroup: person.age !== undefined ? String(person.age) : "неизвестна",
      traits: ["любознателен", "общителен"],
      interests: person.hobbies ? person.hobbies.split(/[,;]/).map((s) => s.trim()).filter(Boolean) : [],
      dislikes: [],
      giftStyle: "практични подаръци с лично отношение",
    },
    suggestions: [
      { title: "Настолна игра за компания", reason: "Подходяща за празничните вечери с приятели.", estimatedPriceEur: price(0.6), category: "fun", storeType: "games", searchQuery: "настолна игра" },
      { title: "Книга по интересите му", reason: "Лесно се избира според хобито.", estimatedPriceEur: price(0.4), category: "personal", storeType: "books", searchQuery: "книга подарък" },
      { title: "Ваучер за преживяване", reason: "Спомен вместо поредна вещ.", estimatedPriceEur: price(0.9), category: "experience", storeType: "gift", searchQuery: "ваучер за преживяване" },
      { title: "Термочаша с име", reason: "Практичен подарък с лично послание.", estimatedPriceEur: price(0.3), category: "practical", storeType: "houseware", searchQuery: "термочаша с надпис" },
    ],
  };
}

export async function previewRequest(path: string, init?: RequestInit): Promise<unknown> {
  await new Promise((r) => setTimeout(r, path.startsWith("/api/suggestions") ? 1500 : 200));
  if (path === "/api/health") return { ok: true, demo: true };
  if (path.startsWith("/api/suggestions")) return sampleSuggestions(JSON.parse(String(init?.body ?? "{}")));
  if (path.startsWith("/api/stores")) return { stores: [] };
  throw new Error("Това е онлайн преглед без сървър. Тайният Дядо Коледа работи, когато стартирате приложението със сървъра (виж README).");
}
