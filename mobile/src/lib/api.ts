import Constants from "expo-constants";
import { Platform } from "react-native";
import { IS_PREVIEW, previewRequest } from "./preview";
import type { ClassMembership, ClassView, Likes, Person, Profile, Suggestion } from "./types";

/**
 * Where the local server runs. On a phone with Expo Go, "localhost" is the
 * phone itself, so we use the computer's address that Expo already knows.
 * Set EXPO_PUBLIC_API_URL in mobile/.env to override.
 */
export function apiBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  if (host && Platform.OS !== "web") return `http://${host}:3001`;
  return "http://localhost:3001";
}

export type SuggestResponse = { profile: Profile; suggestions: Suggestion[]; demo: boolean };

export type NearbyStore = {
  id: string;
  name: string;
  distanceM: number;
  address?: string;
  openingHours?: string;
  website?: string;
  directionsUrl: string;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (IS_PREVIEW) return (await previewRequest(path, init)) as T;
  let res: Response;
  try {
    res = await fetch(`${apiBaseUrl()}${path}`, init);
  } catch {
    throw new Error(
      `Няма връзка със сървъра (${apiBaseUrl()}). Проверете дали е стартиран (npm run dev в папка server) и дали телефонът е в същия Wi-Fi.`,
    );
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body.error ?? `Грешка ${res.status}`);
  }
  return body as T;
}

/** Checks that the server answers, and whether it has an API key. */
export function getHealth(): Promise<{ ok: boolean; demo: boolean }> {
  return request("/api/health");
}

export function getSuggestions(
  person: Person,
  options: { refine?: string; avoid?: string[] } = {},
): Promise<SuggestResponse> {
  const { name, age, gender, relationship, personality, hobbies, alreadyHas, description, budgetEur, groupSize } = person;
  return request<SuggestResponse>("/api/suggestions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      person: { name, age, gender, relationship, personality, hobbies, alreadyHas, description, budgetEur, groupSize },
      refine: options.refine,
      avoid: options.avoid,
      language: "bg",
    }),
  });
}

export async function getNearbyStores(lat: number, lon: number, type: string): Promise<NearbyStore[]> {
  const params = new URLSearchParams({ lat: String(lat), lon: String(lon), type });
  const { stores } = await request<{ stores: NearbyStore[] }>(`/api/stores?${params}`);
  return stores;
}

// ---- Class gift draw ("Таен Дядо Коледа") ----

function classHeaders(membership?: Pick<ClassMembership, "memberToken" | "adminToken">): Record<string, string> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (membership?.memberToken) headers["X-Token"] = membership.memberToken;
  if (membership?.adminToken) headers["X-Admin-Token"] = membership.adminToken;
  return headers;
}

export function createClass(input: {
  name: string;
  priceLimitEur: number;
  exchangeDate?: string;
  adminName?: string;
}): Promise<{ groupId: string; adminToken: string; memberToken?: string; group: ClassView }> {
  return request("/api/groups", { method: "POST", headers: classHeaders(), body: JSON.stringify(input) });
}

export function joinClass(code: string, name: string): Promise<{ groupId: string; memberToken: string; group: ClassView }> {
  return request("/api/groups/join", { method: "POST", headers: classHeaders(), body: JSON.stringify({ code, name }) });
}

export function getClass(m: ClassMembership): Promise<ClassView> {
  return request(`/api/groups/${m.groupId}`, { headers: classHeaders(m) });
}

export function updateClass(m: ClassMembership, changes: { priceLimitEur?: number; exchangeDate?: string }): Promise<ClassView> {
  return request(`/api/groups/${m.groupId}`, { method: "PUT", headers: classHeaders(m), body: JSON.stringify(changes) });
}

export function saveLikes(m: ClassMembership, likes: Likes): Promise<ClassView> {
  return request(`/api/groups/${m.groupId}/likes`, { method: "PUT", headers: classHeaders(m), body: JSON.stringify(likes) });
}

export function removeClassMember(m: ClassMembership, memberId: string): Promise<ClassView> {
  return request(`/api/groups/${m.groupId}/members/${memberId}`, { method: "DELETE", headers: classHeaders(m) });
}

export function classAction(m: ClassMembership, action: "draw" | "reset" | "reveal"): Promise<ClassView> {
  return request(`/api/groups/${m.groupId}/${action}`, { method: "POST", headers: classHeaders(m), body: "{}" });
}

export function getClassSuggestions(
  m: ClassMembership,
  options: { refine?: string; avoid?: string[] } = {},
): Promise<SuggestResponse> {
  return request(`/api/groups/${m.groupId}/suggestions`, {
    method: "POST",
    headers: classHeaders(m),
    body: JSON.stringify(options),
  });
}
