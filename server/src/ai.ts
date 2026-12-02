import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { SuggestResult, type SuggestRequest } from "./schema.js";
import { mockSuggestions } from "./mock.js";

const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";

export class RefusedError extends Error {}

const SYSTEM_PROMPT = `You help people choose Christmas gifts for someone they know.

You get a description of one person: a questionnaire, free text written by the gift giver, or both.
First build a short profile of that person: age group, personality traits, interests, dislikes and the kind of gift that suits them.
Then suggest 6 to 8 gift ideas that fit the profile.

Guidelines:
- Each idea must be concrete enough to buy (e.g. "Waterproof fishing tackle box", not "something for fishing").
- Give a one-sentence reason that links the idea to something specific about the person.
- Stay within the budget if one is given; mix price levels below it.
- Mix categories: at least one experience and one personal idea when it fits.
- Avoid things the person already has or dislikes.
- estimatedPriceEur is a realistic price in euro in Bulgaria.
- storeType is the kind of physical shop where it is usually sold.
- searchQuery is a short product search phrase for online shops, in the answer language.
- Only work from what the gift giver wrote; do not guess sensitive details such as health, religion or politics.`;

function describePerson(req: SuggestRequest): string {
  const p = req.person;
  const lines: string[] = [`Name: ${p.name}`];
  if (p.age !== undefined) lines.push(`Age: ${p.age}`);
  if (p.gender) lines.push(`Gender: ${p.gender}`);
  if (p.relationship) lines.push(`Relationship to the gift giver: ${p.relationship}`);
  const s = p.personality;
  if (s) {
    if (s.introvertExtrovert) lines.push(`Introvert (1) to extrovert (5): ${s.introvertExtrovert}`);
    if (s.practicalSentimental) lines.push(`Practical (1) to sentimental (5): ${s.practicalSentimental}`);
    if (s.homebodyAdventurous) lines.push(`Homebody (1) to adventurous (5): ${s.homebodyAdventurous}`);
  }
  if (p.hobbies) lines.push(`Hobbies and interests: ${p.hobbies}`);
  if (p.alreadyHas) lines.push(`Already has / does not want: ${p.alreadyHas}`);
  if (p.budgetEur !== undefined) lines.push(`Budget: up to ${p.budgetEur} EUR`);
  if (p.description) lines.push(`In the gift giver's own words:\n${p.description}`);

  let text = `<person>\n${lines.join("\n")}\n</person>`;
  if (req.avoid?.length) {
    text += `\n\nAlready suggested, do not repeat: ${req.avoid.join("; ")}`;
  }
  if (req.refine) {
    text += `\n\nThe gift giver asks for changes: ${req.refine}`;
  }
  const language = req.language === "en" ? "English" : "Bulgarian";
  text += `\n\nWrite every text field in ${language}.`;
  return text;
}

export function hasApiKey(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

let client: Anthropic | undefined;

export async function suggestGifts(req: SuggestRequest): Promise<SuggestResult & { demo: boolean }> {
  // Without a key the app still works, using sample data, so the UI can be built and demoed.
  if (!hasApiKey()) {
    return { ...mockSuggestions(req), demo: true };
  }

  client ??= new Anthropic();
  const response = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: describePerson(req) }],
    output_config: {
      effort: "medium",
      format: betaZodOutputFormat(SuggestResult),
    },
    // If the main model declines, the API retries on a suitable fallback model.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
  });

  if (response.stop_reason === "refusal") {
    throw new RefusedError("The AI declined this request. Try rewording the description.");
  }
  if (!response.parsed_output) {
    throw new Error(`The AI answer could not be read (stop reason: ${response.stop_reason}).`);
  }
  return { ...response.parsed_output, demo: false };
}
