import { demoIdeas } from "./demoIdeas";

/**
 * Online preview mode (EXPO_PUBLIC_PREVIEW=1): the web build that is shared as a
 * link has no local server, so the gift ideas come from these sample answers
 * (the same ones the server gives in demo mode). Class Secret Santa needs the
 * real server, because all phones must share one draw.
 */
export const IS_PREVIEW = process.env.EXPO_PUBLIC_PREVIEW === "1";

type Body = {
  person?: { name?: string; age?: number; hobbies?: string; description?: string; budgetEur?: number };
  avoid?: string[];
};

function sampleSuggestions(body: Body) {
  const person = body.person ?? {};
  const { ideas, interests } = demoIdeas(person, "bg", body.avoid);
  const hobbies = person.hobbies ? person.hobbies.split(/[,;]/).map((s) => s.trim()).filter(Boolean) : [];
  return {
    demo: true,
    profile: {
      summary: `Примерен профил за ${person.name ?? "този човек"}. В онлайн прегледа идеите се избират от готов списък по думите в описанието; със сървъра и API ключ са истински AI идеи.`,
      ageGroup: person.age !== undefined ? String(person.age) : "неизвестна",
      traits: [],
      interests: [...new Set([...interests, ...hobbies])],
      dislikes: [],
      giftStyle: "практични подаръци по интересите",
    },
    suggestions: ideas,
  };
}

export async function previewRequest(path: string, init?: RequestInit): Promise<unknown> {
  await new Promise((r) => setTimeout(r, path.startsWith("/api/suggestions") ? 1500 : 200));
  if (path === "/api/health") return { ok: true, demo: true };
  if (path.startsWith("/api/suggestions")) return sampleSuggestions(JSON.parse(String(init?.body ?? "{}")));
  if (path.startsWith("/api/stores")) return { stores: [] };
  throw new Error("Това е онлайн преглед без сървър. Тайният Дядо Коледа работи, когато стартирате приложението със сървъра (виж README).");
}
