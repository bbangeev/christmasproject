import Constants from "expo-constants";
import { Platform } from "react-native";
import type { Person, Profile, Suggestion } from "./types";

/**
 * Where the local server runs. On a phone with Expo Go, "localhost" is the
 * phone itself, so we use the computer's address that Expo already knows.
 * Set EXPO_PUBLIC_API_URL in mobile/.env to override.
 */
function apiBaseUrl(): string {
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
  let res: Response;
  try {
    res = await fetch(`${apiBaseUrl()}${path}`, init);
  } catch {
    throw new Error("Няма връзка със сървъра. Стартиран ли е (npm run dev в папка server)?");
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body.error ?? `Грешка ${res.status}`);
  }
  return body as T;
}

export function getSuggestions(
  person: Person,
  options: { refine?: string; avoid?: string[] } = {},
): Promise<SuggestResponse> {
  const { name, age, gender, relationship, personality, hobbies, alreadyHas, description, budgetEur } = person;
  return request<SuggestResponse>("/api/suggestions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      person: { name, age, gender, relationship, personality, hobbies, alreadyHas, description, budgetEur },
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
