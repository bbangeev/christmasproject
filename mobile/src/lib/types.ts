export type Personality = {
  /** 1 = introvert, 5 = extrovert */
  introvertExtrovert?: number;
  /** 1 = practical, 5 = sentimental */
  practicalSentimental?: number;
  /** 1 = homebody, 5 = adventurous */
  homebodyAdventurous?: number;
};

export type Profile = {
  summary: string;
  ageGroup: string;
  traits: string[];
  interests: string[];
  dislikes: string[];
  giftStyle: string;
};

export type GiftCategory = "experience" | "practical" | "personal" | "handmade" | "fun";

export type Suggestion = {
  title: string;
  reason: string;
  estimatedPriceEur: number;
  category: GiftCategory;
  storeType: string;
  searchQuery: string;
};

export type GiftStatus = "idea" | "bought" | "wrapped" | "given";

export type Gift = {
  id: string;
  title: string;
  priceEur: number;
  status: GiftStatus;
  reason?: string;
  storeType?: string;
  searchQuery?: string;
};

export type Person = {
  id: string;
  name: string;
  age?: number;
  gender?: string;
  relationship?: string;
  personality?: Personality;
  hobbies?: string;
  alreadyHas?: string;
  /** Free-text description in the user's own words. */
  description?: string;
  budgetEur?: number;
  profile?: Profile;
  /** Last ideas from the AI, kept so they survive closing the app. */
  suggestions?: Suggestion[];
  gifts: Gift[];
  createdAt: number;
};

export type AppData = {
  totalBudgetEur?: number;
  people: Person[];
};
