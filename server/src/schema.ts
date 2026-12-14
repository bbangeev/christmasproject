import { z } from "zod";

/** What the app sends about a person. Every field except name is optional. */
export const PersonInput = z.object({
  name: z.string().min(1).max(80),
  age: z.number().int().min(0).max(120).optional(),
  gender: z.string().max(40).optional(),
  relationship: z.string().max(80).optional(),
  /** Personality sliders from the questionnaire, each from 1 to 5. */
  personality: z
    .object({
      introvertExtrovert: z.number().min(1).max(5).optional(),
      practicalSentimental: z.number().min(1).max(5).optional(),
      homebodyAdventurous: z.number().min(1).max(5).optional(),
    })
    .optional(),
  hobbies: z.string().max(500).optional(),
  alreadyHas: z.string().max(500).optional(),
  description: z.string().max(4000).optional(),
  /** Budget for one gift; for a group it is per person. */
  budgetEur: z.number().min(0).max(100000).optional(),
  /** Set when the entry is a group (e.g. a class) where everyone gets the same kind of gift. */
  groupSize: z.number().int().min(2).max(500).optional(),
});
export type PersonInput = z.infer<typeof PersonInput>;

export const SuggestRequest = z.object({
  person: PersonInput,
  /** Optional extra instruction, e.g. "cheaper" or "more personal". */
  refine: z.string().max(300).optional(),
  /** Titles already shown, so the AI suggests something new. */
  avoid: z.array(z.string().max(200)).max(50).optional(),
  /** Language for the answer: "bg" or "en". */
  language: z.enum(["bg", "en"]).default("bg"),
});
export type SuggestRequest = z.infer<typeof SuggestRequest>;

/**
 * OpenStreetMap shop types the AI may pick from, so the app can look up
 * real nearby stores of that kind.
 */
export const STORE_TYPES = [
  "books",
  "toys",
  "sports",
  "outdoor",
  "electronics",
  "computer",
  "mobile_phone",
  "clothes",
  "shoes",
  "jewelry",
  "cosmetics",
  "perfumery",
  "gift",
  "art",
  "craft",
  "music",
  "musical_instrument",
  "games",
  "video_games",
  "photo",
  "garden_centre",
  "houseware",
  "kitchen",
  "pet",
  "bicycle",
  "fishing",
  "chocolate",
  "confectionery",
  "wine",
  "tea",
  "coffee",
  "department_store",
  "mall",
] as const;

/** What the AI must return: the extracted profile plus gift ideas. */
export const SuggestResult = z.object({
  profile: z.object({
    summary: z.string(),
    ageGroup: z.string(),
    traits: z.array(z.string()),
    interests: z.array(z.string()),
    dislikes: z.array(z.string()),
    giftStyle: z.string(),
  }),
  suggestions: z.array(
    z.object({
      title: z.string(),
      reason: z.string(),
      estimatedPriceEur: z.number(),
      category: z.enum(["experience", "practical", "personal", "handmade", "fun"]),
      storeType: z.enum(STORE_TYPES),
      searchQuery: z.string(),
    }),
  ),
});
export type SuggestResult = z.infer<typeof SuggestResult>;
