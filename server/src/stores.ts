import { STORE_TYPES } from "./schema.js";

export type Store = {
  id: string;
  name: string;
  lat: number;
  lon: number;
  distanceM: number;
  address?: string;
  openingHours?: string;
  website?: string;
  directionsUrl: string;
};

const OVERPASS_URL = "https://overpass-api.de/api/interpreter";

/** Straight-line distance in metres between two points. */
export function distanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}

export function isStoreType(value: string): value is (typeof STORE_TYPES)[number] {
  return (STORE_TYPES as readonly string[]).includes(value);
}

type OverpassElement = {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

/**
 * Finds real shops of one type near a point, using free OpenStreetMap data
 * (no API key needed). Department stores and malls are always included
 * because they sell most gift types.
 */
export async function findNearbyStores(lat: number, lon: number, storeType: string, radiusM = 3000): Promise<Store[]> {
  const types = Array.from(new Set([storeType, "department_store", "mall"])).join("|");
  const query = `[out:json][timeout:20];
nwr["shop"~"^(${types})$"]["name"](around:${radiusM},${lat},${lon});
out center tags 40;`;

  const res = await fetch(OVERPASS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "christmas-gift-app-school-project" },
    body: new URLSearchParams({ data: query }),
  });
  if (!res.ok) {
    throw new Error(`OpenStreetMap lookup failed (${res.status})`);
  }
  const data = (await res.json()) as { elements: OverpassElement[] };

  const stores: Store[] = [];
  for (const el of data.elements) {
    const pLat = el.lat ?? el.center?.lat;
    const pLon = el.lon ?? el.center?.lon;
    const tags = el.tags ?? {};
    if (pLat === undefined || pLon === undefined || !tags.name) continue;
    const street = [tags["addr:street"], tags["addr:housenumber"]].filter(Boolean).join(" ");
    stores.push({
      id: `${el.type}/${el.id}`,
      name: tags.name,
      lat: pLat,
      lon: pLon,
      distanceM: distanceMeters(lat, lon, pLat, pLon),
      address: street || undefined,
      openingHours: tags.opening_hours,
      website: tags.website ?? tags["contact:website"],
      directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${pLat},${pLon}`,
    });
  }
  // Closest first.
  return stores.sort((a, b) => a.distanceM - b.distanceM).slice(0, 15);
}
