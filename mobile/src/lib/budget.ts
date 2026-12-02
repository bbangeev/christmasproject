import type { AppData, Gift, Person } from "./types.ts";

/** Gifts that cost money: everything except plain ideas. */
const isCommitted = (g: Gift) => g.status !== "idea";

export function personSpent(person: Person): number {
  return round2(person.gifts.filter(isCommitted).reduce((sum, g) => sum + g.priceEur, 0));
}

export function personPlanned(person: Person): number {
  return round2(person.gifts.reduce((sum, g) => sum + g.priceEur, 0));
}

export function isPersonOverBudget(person: Person): boolean {
  return person.budgetEur !== undefined && personSpent(person) > person.budgetEur;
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
    peopleWithoutGift: data.people.filter((p) => !p.gifts.some(isCommitted)).length,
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
