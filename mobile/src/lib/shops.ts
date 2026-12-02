export type ShopLink = { name: string; url: string };

/**
 * Search links for online shops that deliver in Bulgaria. These open a search
 * page for the gift, so they never point to a product that does not exist.
 * Add or remove shops here.
 */
export function onlineShopLinks(searchQuery: string): ShopLink[] {
  const q = encodeURIComponent(searchQuery.trim());
  return [
    { name: "eMAG", url: `https://www.emag.bg/search/${q}` },
    { name: "Amazon.de", url: `https://www.amazon.de/s?k=${q}` },
    { name: "Google Shopping", url: `https://www.google.com/search?tbm=shop&q=${q}` },
  ];
}

/** Online delivery in Bulgaria usually takes 1–3 working days. */
export function onlineMayArriveLate(now: Date = new Date()): boolean {
  return now.getMonth() === 11 && now.getDate() >= 20 && now.getDate() <= 24;
}
