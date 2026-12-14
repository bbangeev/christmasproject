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
  /** Budget for one gift. For a group it is per person. */
  budgetEur?: number;
  /**
   * Set when this entry is a group of people who all get the same kind of
   * gift, e.g. a class of 26 with 20 € each. Gift prices are per person.
   */
  groupSize?: number;
  profile?: Profile;
  /** Last ideas from the AI, kept so they survive closing the app. */
  suggestions?: Suggestion[];
  gifts: Gift[];
  createdAt: number;
  /** Set when this person is my Secret Santa match in a class draw. */
  classGroupId?: string;
};

/** A class gift draw ("Таен Дядо Коледа") I created or joined. */
export type ClassMembership = {
  groupId: string;
  name: string;
  /** Proves to the server that I am this participant. */
  memberToken?: string;
  /** Only on the administrator's phone. */
  adminToken?: string;
  joinedAt: number;
};

/** The "what I like" card a student fills in for whoever draws them. */
export type Likes = {
  age?: number;
  hobbies?: string;
  wishes?: string;
  dislikes?: string;
};

/** What the server shows me about a class group. */
export type ClassView = {
  id: string;
  code: string;
  name: string;
  priceLimitEur: number;
  exchangeDate?: string;
  isAdmin: boolean;
  members: { id: string; name: string; hasLikes: boolean }[];
  drawn: boolean;
  revealed: boolean;
  me?: { id: string; name: string; likes?: Likes };
  myRecipient?: { id: string; name: string; likes?: Likes };
  myGiver?: { id: string; name: string };
  pairs?: { giver: string; recipient: string }[];
};

export type AppData = {
  totalBudgetEur?: number;
  /** Falling snow on every screen. Off only when the user turns it off. */
  snowOff?: boolean;
  people: Person[];
  classes?: ClassMembership[];
};
