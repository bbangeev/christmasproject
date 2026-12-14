/**
 * Gift ideas used when there is no AI (demo mode on the server and the
 * offline web preview). They are picked by looking for interests in what the
 * gift giver wrote, so "programming and sport, maybe a supplement" gives
 * programming, sport and supplement ideas instead of the same fixed list.
 *
 * This file has no imports on purpose: the same file is copied to
 * mobile/src/lib/demoIdeas.ts (a test checks the two copies match).
 */

type Lang = "bg" | "en";
type Text = { bg: string; en: string };

export type DemoIdea = {
  title: string;
  reason: string;
  estimatedPriceEur: number;
  category: "experience" | "practical" | "personal" | "handmade" | "fun";
  storeType: string;
  searchQuery: string;
};

type CatalogueIdea = {
  title: Text;
  price: number;
  category: DemoIdea["category"];
  storeType: string;
  search: Text;
};

type Topic = {
  /** Word beginnings to look for. A stem ending in "$" must match the whole word. */
  stems: string[];
  label: Text;
  ideas: CatalogueIdea[];
};

const t = (bg: string, en: string): Text => ({ bg, en });
const idea = (title: Text, price: number, category: DemoIdea["category"], storeType: string, search: Text): CatalogueIdea => ({
  title,
  price,
  category,
  storeType,
  search,
});

export const TOPICS: Topic[] = [
  {
    stems: ["програм", "кодир", "код$", "софтуер", "компютр", "компютър", "it$", "ит$", "разработ", "javascript", "python", "java$", "programm", "coding", "coder", "developer", "software", "computer", "pc$"],
    label: t("програмиране и компютри", "programming and computers"),
    ideas: [
      idea(t("Механична клавиатура", "Mechanical keyboard"), 70, "practical", "computer", t("механична клавиатура", "mechanical keyboard")),
      idea(t("Книга „Clean Code“ или друга книга за програмиране", "\"Clean Code\" or another programming book"), 35, "personal", "books", t("книга програмиране", "programming book")),
      idea(t("Голяма подложка за мишка и бюро", "Large desk mouse pad"), 20, "practical", "computer", t("голяма подложка за мишка", "large desk mat")),
      idea(t("Комплект Arduino или Raspberry Pi за проекти", "Arduino or Raspberry Pi starter kit"), 60, "fun", "electronics", t("arduino стартов комплект", "arduino starter kit")),
    ],
  },
  {
    stems: ["добавк", "протеин", "креатин", "витамин", "хранителн", "supplement", "protein", "creatine", "vitamin"],
    label: t("хранителни добавки", "supplements"),
    ideas: [
      idea(t("Суроватъчен протеин (вкус по избор)", "Whey protein (flavour of their choice)"), 40, "practical", "sports", t("суроватъчен протеин", "whey protein")),
      idea(t("Креатин монохидрат", "Creatine monohydrate"), 25, "practical", "sports", t("креатин монохидрат", "creatine monohydrate")),
      idea(t("Шейкър с отделение за добавки", "Shaker bottle with supplement compartment"), 12, "practical", "sports", t("шейкър за протеин", "protein shaker")),
    ],
  },
  {
    stems: ["спорт", "фитнес", "зала", "залата", "тренир", "тренировк", "трениров", "мускул", "sport", "fitness", "gym", "workout", "training"],
    label: t("спорт и фитнес", "sport and fitness"),
    ideas: [
      idea(t("Смарт гривна за тренировки", "Fitness tracker band"), 50, "practical", "electronics", t("смарт гривна", "fitness tracker")),
      idea(t("Спортен сак", "Sports duffel bag"), 35, "practical", "sports", t("спортен сак", "gym bag")),
      idea(t("Комплект ластици за тренировка", "Resistance band set"), 20, "practical", "sports", t("ластици за тренировка", "resistance bands")),
      idea(t("Месечна карта за фитнес или ваучер за тренировка", "Gym membership or training voucher"), 45, "experience", "sports", t("ваучер фитнес", "gym voucher")),
    ],
  },
  {
    stems: ["футбол", "football", "soccer"],
    label: t("футбол", "football"),
    ideas: [
      idea(t("Фланелка на любимия му отбор", "Shirt of their favourite team"), 60, "personal", "sports", t("футболна фланелка", "football shirt")),
      idea(t("Качествена футболна топка", "Quality football"), 30, "fun", "sports", t("футболна топка", "football")),
    ],
  },
  {
    stems: ["бяга", "бягане", "маратон", "running", "runner", "marathon"],
    label: t("бягане", "running"),
    ideas: [
      idea(t("Колан за телефон за бягане", "Running phone belt"), 15, "practical", "sports", t("колан за бягане", "running belt")),
      idea(t("Такса за участие в състезание по бягане", "Entry to a running race"), 25, "experience", "sports", t("състезание бягане", "running race entry")),
    ],
  },
  {
    stems: ["колоезд", "колело", "велосипед", "байк", "cycling", "bike", "bicycle"],
    label: t("колоездене", "cycling"),
    ideas: [
      idea(t("Комплект светлини за велосипед", "Bike light set"), 25, "practical", "bicycle", t("светлини за велосипед", "bike lights")),
      idea(t("Велосипедни ръкавици", "Cycling gloves"), 20, "practical", "bicycle", t("ръкавици за колело", "cycling gloves")),
    ],
  },
  {
    stems: ["планин", "поход", "туриз", "къмпинг", "палатк", "природа", "hiking", "camping", "mountain", "outdoor"],
    label: t("планина и походи", "hiking and the outdoors"),
    ideas: [
      idea(t("Челник (фенер за глава)", "Head torch"), 25, "practical", "outdoor", t("челник", "head torch")),
      idea(t("Термос от неръждаема стомана", "Stainless steel flask"), 25, "practical", "outdoor", t("термос", "thermos flask")),
    ],
  },
  {
    stems: ["йога", "медитац", "yoga", "meditat"],
    label: t("йога", "yoga"),
    ideas: [idea(t("Нескъсваща се постелка за йога", "Non-slip yoga mat"), 30, "practical", "sports", t("постелка за йога", "yoga mat"))],
  },
  {
    stems: ["плува", "басейн", "swim"],
    label: t("плуване", "swimming"),
    ideas: [idea(t("Плувни очила с антифог", "Anti-fog swim goggles"), 20, "practical", "sports", t("очила за плуване", "swim goggles"))],
  },
  {
    stems: ["игри$", "гейм", "геймър", "playstation", "xbox", "nintendo", "конзол", "gaming", "gamer", "videogame", "steam"],
    label: t("видеоигри", "video games"),
    ideas: [
      idea(t("Геймърски слушалки с микрофон", "Gaming headset"), 50, "fun", "video_games", t("геймърски слушалки", "gaming headset")),
      idea(t("Ваучер за Steam / PlayStation Store", "Steam / PlayStation Store gift card"), 30, "fun", "video_games", t("ваучер steam", "steam gift card")),
    ],
  },
  {
    stems: ["настолн", "шах", "пъзел", "boardgame", "chess", "puzzle"],
    label: t("настолни игри", "board games"),
    ideas: [idea(t("Стратегическа настолна игра", "Strategy board game"), 40, "fun", "games", t("стратегическа настолна игра", "strategy board game"))],
  },
  {
    stems: ["чете", "четен", "книг", "роман", "литератур", "read", "book", "novel"],
    label: t("четене", "reading"),
    ideas: [
      idea(t("Електронен четец", "E-reader"), 110, "practical", "electronics", t("електронен четец", "e-reader")),
      idea(t("Книга от любимия му жанр с лично посвещение", "A book in their favourite genre with a written dedication"), 20, "personal", "books", t("книга подарък", "gift book")),
    ],
  },
  {
    stems: ["музик", "китар", "пиан", "барабан", "пеене", "песни", "music", "guitar", "piano", "drum", "sing"],
    label: t("музика", "music"),
    ideas: [
      idea(t("Безжични слушалки", "Wireless headphones"), 60, "practical", "electronics", t("безжични слушалки", "wireless headphones")),
      idea(t("Билет за концерт", "Concert ticket"), 40, "experience", "music", t("билет концерт", "concert ticket")),
    ],
  },
  {
    stems: ["готв", "кулинар", "печене", "сладкиш", "кухн", "cook", "baking", "chef", "kitchen"],
    label: t("готвене", "cooking"),
    ideas: [
      idea(t("Курс по готвене", "Cooking class"), 50, "experience", "kitchen", t("курс по готвене", "cooking class")),
      idea(t("Качествен готварски нож", "Quality chef's knife"), 45, "practical", "kitchen", t("готварски нож", "chef knife")),
    ],
  },
  {
    stems: ["риболов", "рибар", "въдиц", "fishing", "angling"],
    label: t("риболов", "fishing"),
    ideas: [idea(t("Водоустойчива кутия за риболовни принадлежности", "Waterproof tackle box"), 30, "practical", "fishing", t("кутия за риболов", "tackle box"))],
  },
  {
    stems: ["пътув", "пътешеств", "travel", "trip"],
    label: t("пътуване", "travel"),
    ideas: [
      idea(t("Скреч карта на света", "Scratch-off world map"), 20, "personal", "gift", t("скреч карта на света", "scratch world map")),
      idea(t("Органайзер за багаж", "Packing cubes"), 20, "practical", "department_store", t("органайзер за куфар", "packing cubes")),
    ],
  },
  {
    stems: ["снима", "фото", "камер", "photo", "camera"],
    label: t("фотография", "photography"),
    ideas: [idea(t("Фотокнига с ваши общи снимки", "Photo book of your shared pictures"), 30, "personal", "photo", t("фотокнига", "photo book"))],
  },
  {
    stems: ["рису", "живопис", "изкуств", "скицир", "draw", "paint", "art$", "sketch"],
    label: t("рисуване", "drawing and art"),
    ideas: [idea(t("Комплект скицник и качествени моливи", "Sketchbook and quality pencil set"), 30, "personal", "art", t("скицник и моливи", "sketchbook pencil set"))],
  },
  {
    stems: ["градин", "цвет", "растен", "garden", "plant", "flower"],
    label: t("градинарство", "gardening"),
    ideas: [idea(t("Комплект градински инструменти", "Garden tool set"), 30, "practical", "garden_centre", t("градински инструменти", "garden tool set"))],
  },
  {
    stems: ["кафе", "coffee", "espresso"],
    label: t("кафе", "coffee"),
    ideas: [idea(t("Кафе на зърна от местна печена", "Specialty coffee beans from a local roaster"), 18, "personal", "coffee", t("кафе на зърна", "coffee beans"))],
  },
  {
    stems: ["чай$", "чайове", "tea$"],
    label: t("чай", "tea"),
    ideas: [idea(t("Подаръчен комплект чайове", "Tea gift set"), 20, "personal", "tea", t("комплект чай", "tea gift set"))],
  },
  {
    stems: ["филм", "кино", "сериал", "movie", "film", "cinema", "series"],
    label: t("филми", "films"),
    ideas: [idea(t("Ваучер за кино за двама", "Cinema voucher for two"), 20, "experience", "gift", t("ваучер кино", "cinema voucher"))],
  },
  {
    stems: ["мода", "дрехи", "облича", "стил", "fashion", "clothes", "style"],
    label: t("мода", "fashion"),
    ideas: [idea(t("Качествен шал или ръкавици", "Quality scarf or gloves"), 30, "practical", "clothes", t("вълнен шал", "wool scarf"))],
  },
  {
    stems: ["грим", "козмет", "парфюм", "грижа", "makeup", "cosmetic", "perfume", "skincare"],
    label: t("козметика", "beauty"),
    ideas: [idea(t("Комплект за грижа за кожата", "Skincare gift set"), 35, "personal", "cosmetics", t("комплект козметика", "skincare gift set"))],
  },
  {
    stems: ["куче", "кучет", "котк", "коте", "животн", "dog", "cat$", "cats", "pet"],
    label: t("домашни любимци", "pets"),
    ideas: [idea(t("Портрет на домашния любимец", "Custom portrait of their pet"), 35, "personal", "art", t("портрет на домашен любимец", "pet portrait"))],
  },
  {
    stems: ["наук", "космос", "астроном", "звезд", "science", "space", "astronom"],
    label: t("наука и космос", "science and space"),
    ideas: [idea(t("Телескоп за начинаещи", "Beginner telescope"), 90, "fun", "electronics", t("телескоп за начинаещи", "beginner telescope"))],
  },
  {
    stems: ["кол$", "коли$", "автомоб", "шофир", "car$", "cars"],
    label: t("коли", "cars"),
    ideas: [idea(t("Комплект за почистване на кола", "Car care kit"), 30, "practical", "department_store", t("комплект за почистване на кола", "car cleaning kit"))],
  },
  {
    stems: ["майстор", "инструмент", "ремонт", "diy", "tools", "woodwork"],
    label: t("майсторене", "DIY"),
    ideas: [idea(t("Мултитул", "Multi-tool"), 35, "practical", "department_store", t("мултитул", "multitool"))],
  },
  {
    stems: ["танц", "dance", "dancing"],
    label: t("танци", "dancing"),
    ideas: [idea(t("Пробни уроци по танци", "Trial dance lessons"), 30, "experience", "gift", t("уроци по танци", "dance lessons"))],
  },
];

const GENERIC: CatalogueIdea[] = [
  idea(t("Ваучер за преживяване", "Experience voucher"), 0.9, "experience", "gift", t("ваучер за преживяване", "experience voucher")),
  idea(t("Термочаша с лично послание", "Personalised travel mug"), 0.3, "personal", "houseware", t("термочаша с надпис", "personalised travel mug")),
  idea(t("Настолна игра за компания", "Party board game"), 0.6, "fun", "games", t("настолна игра", "board game")),
];

function words(text: string): string[] {
  return text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}

function matches(stem: string, word: string): boolean {
  return stem.endsWith("$") ? word === stem.slice(0, -1) : word.startsWith(stem);
}

/** Topics found in the text, in the order they are first mentioned. */
export function findTopics(text: string): Topic[] {
  const list = words(text);
  const found: { topic: Topic; at: number }[] = [];
  for (const topic of TOPICS) {
    const at = list.findIndex((w) => topic.stems.some((s) => matches(s, w)));
    if (at >= 0) found.push({ topic, at });
  }
  return found.sort((a, b) => a.at - b.at).map((f) => f.topic);
}

export function demoIdeas(
  person: { hobbies?: string; description?: string; alreadyHas?: string; budgetEur?: number },
  language: Lang,
  avoid: string[] = [],
): { ideas: DemoIdea[]; interests: string[] } {
  const topics = findTopics(`${person.hobbies ?? ""} ${person.description ?? ""}`);
  const budget = person.budgetEur;
  const skip = new Set(avoid.map((a) => a.toLowerCase()));
  const fits = (i: CatalogueIdea) => (budget === undefined || i.price <= budget) && !skip.has(i.title[language].toLowerCase());

  // Take ideas round-robin so every mentioned interest gets one before any gets a second.
  const ideas: DemoIdea[] = [];
  const queues = topics.map((topic) => ({ topic, left: topic.ideas.filter(fits) }));
  while (ideas.length < 8 && queues.some((q) => q.left.length)) {
    for (const q of queues) {
      const next = q.left.shift();
      if (!next || ideas.length >= 8) continue;
      ideas.push({
        title: next.title[language],
        reason:
          language === "bg"
            ? `Споменахте, че се интересува от ${q.topic.label.bg}.`
            : `You mentioned they are into ${q.topic.label.en}.`,
        estimatedPriceEur: next.price,
        category: next.category,
        storeType: next.storeType,
        searchQuery: next.search[language],
      });
    }
  }

  // Top up with general ideas (priced from the budget) when little was found.
  const base = budget ?? 50;
  for (const g of GENERIC) {
    if (ideas.length >= 4 || skip.has(g.title[language].toLowerCase())) break;
    ideas.push({
      title: g.title[language],
      reason: language === "bg" ? "Общ подарък, който пасва на повечето хора." : "A general gift that suits most people.",
      estimatedPriceEur: Math.max(5, Math.round(base * g.price)),
      category: g.category,
      storeType: g.storeType,
      searchQuery: g.search[language],
    });
  }

  return { ideas, interests: topics.map((tp) => tp.label[language]) };
}
