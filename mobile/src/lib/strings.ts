import type { GiftCategory, GiftStatus } from "./types";

/** All Bulgarian UI labels that are reused in several places. */
export const STATUS_LABEL: Record<GiftStatus, string> = {
  idea: "Идея",
  bought: "Купен",
  wrapped: "Опакован",
  given: "Подарен",
};

export const CATEGORY_LABEL: Record<GiftCategory, string> = {
  experience: "Преживяване",
  practical: "Практичен",
  personal: "Личен",
  handmade: "Ръчна изработка",
  fun: "Забавен",
};

export const REFINE_OPTIONS = [
  { label: "По-евтини", value: "Suggest cheaper ideas." },
  { label: "По-лични", value: "Make the ideas more personal and sentimental." },
  { label: "Преживявания", value: "Focus on experiences rather than objects." },
  { label: "Изненадай ме", value: "Suggest more unusual, surprising ideas." },
];

export const PERSONALITY_SLIDERS = [
  { key: "introvertExtrovert", left: "Интроверт", right: "Екстроверт" },
  { key: "practicalSentimental", left: "Практичен", right: "Сантиментален" },
  { key: "homebodyAdventurous", left: "Домошар", right: "Авантюрист" },
] as const;
