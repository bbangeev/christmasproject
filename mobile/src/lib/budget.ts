import type { AppData, Gift, Person } from "./types.ts";

/** Gifts that cost money: everything except plain ideas. */
const isCommitted = (g: Gift) => g.status !== "idea";

/** How many people an entry stands for: 1, or the size of a group (e.g. a class). */
export function headcount(person: Pick<Person, "groupSize">): number {
  return person.groupSize !== undefined && person.groupSize > 1 ? Math.floor(person.groupSize) : 1;
}

/** Money spent on this entry. For a group, each gift is bought once per person. */
export function personSpent(person: Person): number {
  return round2(person.gifts.filter(isCommitted).reduce((sum, g) => sum + g.priceEur, 0) * headcount(person));
}

export function personPlanned(person: Person): number {
  return round2(person.gifts.reduce((sum, g) => sum + g.priceEur, 0) * headcount(person));
}

/** Total budget for this entry: the per-person budget times the group size. */
export function personBudget(person: Person): number | undefined {
  return person.budgetEur === undefined ? undefined : round2(person.budgetEur * headcount(person));
}

export function isPersonOverBudget(person: Person): boolean {
  const budget = personBudget(person);
  return budget !== undefined && personSpent(person) > budget;
}

export type BudgetSummary = {
  spent: number;
  planned: number;
  budget?: number;
  remaining?: number;
  overBudget: boolean;
  peopleWithoutGift: number;
};

export function summarize(data: AppData): BudgetSummary {
  const spent = round2(data.people.reduce((sum, p) => sum + personSpent(p), 0));
  const planned = round2(data.people.reduce((sum, p) => sum + personPlanned(p), 0));
  const budget = data.totalBudgetEur;
  return {
    spent,
    planned,
    budget,
    remaining: budget === undefined ? undefined : round2(budget - spent),
    overBudget: budget !== undefined && spent > budget,
    peopleWithoutGift: data.people.filter((p) => !p.gifts.some(isCommitted)).reduce((n, p) => n + headcount(p), 0),
  };
}

export const NEXT_STATUS: Record<Gift["status"], Gift["status"]> = {
  idea: "bought",
  bought: "wrapped",
  wrapped: "given",
  given: "idea",
};

export function formatEur(value: number): string {
  return `${value.toFixed(value % 1 === 0 ? 0 : 2)} €`;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
