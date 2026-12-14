export type ShopLink = { name: string; url: string; /** Why this shop: shown under the name. */ note: string };

/**
 * Where to buy online, chosen by the kind of gift. Only large, established
 * Bulgarian shops with their own delivery and returns (or a Bulgarian site of
 * an EU chain). Each link opens the shop's search for the gift, so it never
 * points to a product that was sold out or never existed.
 *
 * eMAG and Technopolis open their own search page directly. For the other
 * shops the link is a Google search limited to that shop's site, which lands
 * on their real product pages without depending on how their search URL
 * looks (those change often).
 */

const enc = (q: string) => encodeURIComponent(q.trim());
const onSite = (domain: string, q: string) => `https://www.google.com/search?q=${enc(`site:${domain} ${q}`)}`;

type Shop = { name: string; note: string; url: (q: string) => string };

const SHOPS = {
  emag: { name: "eMAG", note: "най-големият онлайн магазин в България", url: (q) => `https://www.emag.bg/search/${enc(q)}` },
  technopolis: { name: "Технополис", note: "техника, с магазини в цялата страна", url: (q) => `https://www.technopolis.bg/bg/search/?query=${enc(q)}` },
  ardes: { name: "Ardes", note: "компютри и периферия", url: (q) => onSite("ardes.bg", q) },
  ozone: { name: "Ozone", note: "книги, игри, играчки, гейминг", url: (q) => onSite("ozone.bg", q) },
  ciela: { name: "Сиела", note: "книжарници в цялата страна", url: (q) => onSite("ciela.com", q) },
  helikon: { name: "Хеликон", note: "книжарници в цялата страна", url: (q) => onSite("helikon.bg", q) },
  hippoland: { name: "Hippoland", note: "играчки и настолни игри", url: (q) => onSite("hippoland.net", q) },
  decathlon: { name: "Decathlon", note: "спорт и туризъм, лесно връщане", url: (q) => onSite("decathlon.bg", q) },
  sportdepot: { name: "Sport Depot", note: "спортни дрехи и обувки", url: (q) => onSite("sportdepot.bg", q) },
  gymbeam: { name: "GymBeam", note: "протеини и добавки, проверени марки", url: (q) => onSite("gymbeam.bg", q) },
  notino: { name: "Notino", note: "козметика и парфюми, оригинални продукти", url: (q) => onSite("notino.bg", q) },
  fashiondays: { name: "Fashion Days", note: "дрехи и обувки, връщане до 30 дни", url: (q) => onSite("fashiondays.bg", q) },
  ikea: { name: "IKEA", note: "за дома и кухнята", url: (q) => onSite("ikea.bg", q) },
} satisfies Record<string, Shop>;

type ShopKey = keyof typeof SHOPS;

const BY_STORE_TYPE: Partial<Record<string, ShopKey[]>> = {
  electronics: ["technopolis", "emag"],
  computer: ["ardes", "technopolis", "emag"],
  mobile_phone: ["technopolis", "emag"],
  video_games: ["ozone", "technopolis", "emag"],
  photo: ["technopolis", "emag"],
  books: ["ciela", "helikon", "ozone"],
  toys: ["hippoland", "ozone", "emag"],
  games: ["ozone", "hippoland", "emag"],
  sports: ["decathlon", "sportdepot", "emag"],
  outdoor: ["decathlon", "emag"],
  bicycle: ["decathlon", "emag"],
  fishing: ["decathlon", "emag"],
  clothes: ["fashiondays", "sportdepot", "emag"],
  shoes: ["fashiondays", "sportdepot"],
  cosmetics: ["notino", "emag"],
  perfumery: ["notino", "emag"],
  kitchen: ["ikea", "emag"],
  houseware: ["ikea", "emag"],
  music: ["ozone", "emag"],
  musical_instrument: ["emag"],
  art: ["ozone", "emag"],
  craft: ["ozone", "emag"],
};

const SUPPLEMENT = /протеин|креатин|добавк|витамин|protein|creatine|supplement|vitamin/i;

/** Up to three trusted shops for this kind of gift. */
export function onlineShopLinks(searchQuery: string, storeType?: string): ShopLink[] {
  let keys: ShopKey[] = (storeType && BY_STORE_TYPE[storeType]) || ["emag", "ozone"];
  if (SUPPLEMENT.test(searchQuery)) keys = ["gymbeam", ...keys.filter((k) => k !== "gymbeam")];
  return [...new Set(keys)].slice(0, 3).map((k) => ({ name: SHOPS[k].name, note: SHOPS[k].note, url: SHOPS[k].url(searchQuery) }));
}

/**
 * Pazaruvaj.com is the biggest price comparison site in Bulgaria: one search
 * shows the same product in many shops, cheapest first, and you can turn on an
 * e-mail alert when the price drops.
 */
export function priceCompareLink(searchQuery: string): ShopLink {
  return {
    name: "Сравни цените в Pazaruvaj",
    note: "цените в много магазини наведнъж и известие при намаление",
    url: `https://www.pazaruvaj.com/CategorySearch.php?st=${enc(searchQuery)}`,
  };
}

/** Online delivery in Bulgaria usually takes 1–3 working days. */
export function onlineMayArriveLate(now: Date = new Date()): boolean {
  return now.getMonth() === 11 && now.getDate() >= 20 && now.getDate() <= 24;
}
