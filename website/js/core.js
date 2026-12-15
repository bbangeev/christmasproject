/*
 * Data, money maths, shops and the class draw for the website version.
 * Ported from the mobile app (mobile/src/lib). Plain JavaScript with no
 * modules on purpose, so index.html works when opened straight from disk.
 */
var Core = (function () {
  "use strict";

  // ---------- Saving in the browser ----------

  var STORAGE_KEY = "christmas-gifts-web/v1";

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var data = JSON.parse(raw);
        data.people = data.people || [];
        data.classes = data.classes || [];
        return data;
      }
    } catch (e) {
      console.warn("Could not read saved data", e);
    }
    return { people: [], classes: [] };
  }

  function save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn("Could not save data", e);
    }
  }

  function newId() {
    return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }

  // ---------- Labels ----------

  var STATUS_LABEL = { idea: "Идея", bought: "Купен", wrapped: "Опакован", given: "Подарен" };
  var NEXT_STATUS = { idea: "bought", bought: "wrapped", wrapped: "given", given: "idea" };
  var CATEGORY_LABEL = {
    experience: "Преживяване",
    practical: "Практичен",
    personal: "Личен",
    handmade: "Ръчна изработка",
    fun: "Забавен",
  };
  var REFINE_OPTIONS = [
    { label: "По-евтини", value: "Suggest cheaper ideas." },
    { label: "По-лични", value: "Make the ideas more personal and sentimental." },
    { label: "Преживявания", value: "Focus on experiences rather than objects." },
    { label: "Изненадай ме", value: "Suggest more unusual, surprising ideas." },
  ];
  var PERSONALITY_SLIDERS = [
    { key: "introvertExtrovert", left: "Интроверт", right: "Екстроверт" },
    { key: "practicalSentimental", left: "Практичен", right: "Сантиментален" },
    { key: "homebodyAdventurous", left: "Домошар", right: "Авантюрист" },
  ];

  // ---------- Money ----------

  function round2(n) {
    return Math.round(n * 100) / 100;
  }
  function isCommitted(g) {
    return g.status !== "idea";
  }
  function headcount(p) {
    return p.groupSize !== undefined && p.groupSize > 1 ? Math.floor(p.groupSize) : 1;
  }
  function personSpent(p) {
    return round2(p.gifts.filter(isCommitted).reduce(function (s, g) { return s + g.priceEur; }, 0) * headcount(p));
  }
  function personPlanned(p) {
    return round2(p.gifts.reduce(function (s, g) { return s + g.priceEur; }, 0) * headcount(p));
  }
  function personBudget(p) {
    return p.budgetEur === undefined ? undefined : round2(p.budgetEur * headcount(p));
  }
  function isPersonOverBudget(p) {
    var b = personBudget(p);
    return b !== undefined && personSpent(p) > b;
  }
  function summarize(data) {
    var spent = round2(data.people.reduce(function (s, p) { return s + personSpent(p); }, 0));
    var planned = round2(data.people.reduce(function (s, p) { return s + personPlanned(p); }, 0));
    var budget = data.totalBudgetEur;
    return {
      spent: spent,
      planned: planned,
      budget: budget,
      remaining: budget === undefined ? undefined : round2(budget - spent),
      overBudget: budget !== undefined && spent > budget,
      peopleWithoutGift: data.people
        .filter(function (p) { return !p.gifts.some(isCommitted); })
        .reduce(function (n, p) { return n + headcount(p); }, 0),
    };
  }
  function formatEur(v) {
    return v.toFixed(v % 1 === 0 ? 0 : 2) + " €";
  }
  /** Reads "12", "12,50" or "12.5"; undefined for empty or invalid text. */
  function parseNumber(text) {
    var t = String(text || "").trim().replace(",", ".");
    if (!t) return undefined;
    var n = Number(t);
    return Number.isFinite(n) ? n : undefined;
  }

  // ---------- Countdown ----------

  /** Time left until Christmas Eve evening (24 December, 18:00 local time). */
  function christmasCountdown(now) {
    now = now || new Date();
    var year = now.getFullYear();
    var target = new Date(year, 11, 24, 18, 0, 0);
    var end = new Date(year, 11, 26, 0, 0, 0);
    if (now >= target && now < end) return { days: 0, hours: 0, minutes: 0, isChristmas: true };
    if (now >= end) target = new Date(year + 1, 11, 24, 18, 0, 0);
    var total = Math.floor((target.getTime() - now.getTime()) / 60000);
    return {
      days: Math.floor(total / (60 * 24)),
      hours: Math.floor((total % (60 * 24)) / 60),
      minutes: total % 60,
      isChristmas: false,
    };
  }

  // ---------- Shops ----------

  function enc(q) {
    return encodeURIComponent(String(q).trim());
  }
  function onSite(domain, q) {
    return "https://www.google.com/search?q=" + enc("site:" + domain + " " + q);
  }

  /**
   * Large, established Bulgarian shops with their own delivery and returns.
   * eMAG, Technopolis and Ozone open their own search page; for the others the
   * link is a Google search limited to the shop's site, which lands on real
   * product pages and keeps working when a shop changes its search address.
   */
  function own(base) {
    return function (q) { return base + enc(q); };
  }
  function site(domain) {
    return function (q) { return onSite(domain, q); };
  }
  var SHOPS = {
    emag: { name: "eMAG", note: "най-големият онлайн магазин в България", url: own("https://www.emag.bg/search/") },
    ozone: { name: "Ozone", note: "книги, игри, играчки, гейминг", url: site("ozone.bg") },
    technopolis: { name: "Технополис", note: "техника, магазини в цялата страна", url: own("https://www.technopolis.bg/bg/search/?query=") },
    technomarket: { name: "Техномаркет", note: "техника, магазини в цялата страна", url: site("technomarket.bg") },
    zora: { name: "Зора", note: "техника и електроника", url: site("zora.bg") },
    ardes: { name: "Ardes", note: "компютри и периферия", url: site("ardes.bg") },
    plesio: { name: "Plesio", note: "компютри и аксесоари", url: site("plesio.bg") },
    ciela: { name: "Сиела", note: "книжарници в цялата страна", url: site("ciela.com") },
    helikon: { name: "Хеликон", note: "книжарници в цялата страна", url: site("helikon.bg") },
    orange: { name: "Orange Center", note: "книги, канцелария, подаръци", url: site("orangecenter.bg") },
    hippoland: { name: "Hippoland", note: "играчки и настолни игри", url: site("hippoland.net") },
    jumbo: { name: "Jumbo", note: "играчки, дом и украса", url: site("jumbo.bg") },
    decathlon: { name: "Decathlon", note: "спорт и туризъм, лесно връщане", url: site("decathlon.bg") },
    sportdepot: { name: "Sport Depot", note: "спортни дрехи и обувки", url: site("sportdepot.bg") },
    sportvision: { name: "Sport Vision", note: "маратонки и спортни дрехи", url: site("sportvision.bg") },
    gymbeam: { name: "GymBeam", note: "протеини и добавки, проверени марки", url: site("gymbeam.bg") },
    notino: { name: "Notino", note: "козметика и парфюми, оригинални продукти", url: site("notino.bg") },
    lilly: { name: "Лили Дрогерие", note: "козметика, магазини в цялата страна", url: site("lillydrogerie.bg") },
    fashiondays: { name: "Fashion Days", note: "дрехи и обувки, връщане до 30 дни", url: site("fashiondays.bg") },
    answear: { name: "Answear", note: "дрехи, обувки и аксесоари", url: site("answear.bg") },
    ikea: { name: "IKEA", note: "за дома и кухнята", url: site("ikea.bg") },
    jysk: { name: "JYSK", note: "за дома, текстил, уют", url: site("jysk.bg") },
    praktiker: { name: "Praktiker", note: "инструменти, градина, дом", url: site("praktiker.bg") },
    bricolage: { name: "Mr. Bricolage", note: "инструменти и майсторене", url: site("mr-bricolage.bg") },
    olx: { name: "OLX", note: "обяви, често по-евтино (проверете продавача)", url: site("olx.bg") },
  };

  /** Shops for each kind of gift, best first. The first three are shown, the rest are backups. */
  var BY_STORE_TYPE = {
    electronics: ["technopolis", "emag", "technomarket", "zora", "ozone"],
    computer: ["ardes", "plesio", "technopolis", "emag", "technomarket"],
    mobile_phone: ["technopolis", "emag", "technomarket", "zora"],
    video_games: ["ozone", "technopolis", "emag", "technomarket"],
    photo: ["technopolis", "emag", "technomarket", "zora"],
    books: ["ciela", "helikon", "ozone", "orange", "emag"],
    toys: ["hippoland", "ozone", "jumbo", "emag"],
    games: ["ozone", "hippoland", "jumbo", "orange", "emag"],
    sports: ["decathlon", "sportdepot", "sportvision", "emag"],
    outdoor: ["decathlon", "sportdepot", "emag"],
    bicycle: ["decathlon", "emag", "sportdepot"],
    fishing: ["decathlon", "emag", "praktiker"],
    clothes: ["fashiondays", "answear", "sportdepot", "emag"],
    shoes: ["fashiondays", "sportvision", "answear", "sportdepot"],
    jewelry: ["answear", "fashiondays", "emag"],
    cosmetics: ["notino", "lilly", "emag"],
    perfumery: ["notino", "lilly", "emag"],
    kitchen: ["ikea", "jysk", "emag", "technopolis"],
    houseware: ["ikea", "jysk", "jumbo", "emag"],
    garden_centre: ["praktiker", "bricolage", "ikea", "emag"],
    department_store: ["emag", "praktiker", "bricolage", "jumbo"],
    music: ["ozone", "emag", "orange"],
    musical_instrument: ["emag", "ozone"],
    art: ["ozone", "orange", "jumbo", "emag"],
    craft: ["ozone", "orange", "jumbo", "emag"],
    gift: ["emag", "ozone", "orange", "jumbo"],
    pet: ["emag", "jumbo"],
  };

  var SUPPLEMENT = /протеин|креатин|добавк|витамин|protein|creatine|supplement|vitamin/i;

  /**
   * Trusted shops for this kind of gift: `main` (up to three) and `backup`
   * (more shops, plus second-hand listings), so there is always another place
   * to look when one is sold out.
   */
  function shopsFor(searchQuery, storeType) {
    var keys = (storeType && BY_STORE_TYPE[storeType]) || ["emag", "ozone", "jumbo"];
    if (SUPPLEMENT.test(searchQuery)) keys = ["gymbeam"].concat(keys.filter(function (k) { return k !== "gymbeam"; }));
    keys = keys.concat(["emag", "ozone", "olx"]);
    var seen = {};
    var list = keys
      .filter(function (k) { if (seen[k]) return false; seen[k] = true; return true; })
      .map(function (k) { return { name: SHOPS[k].name, note: SHOPS[k].note, url: SHOPS[k].url(searchQuery) }; });
    return { main: list.slice(0, 3), backup: list.slice(3) };
  }

  function onlineShopLinks(searchQuery, storeType) {
    return shopsFor(searchQuery, storeType).main;
  }

  /** Google Shopping limited to Bulgaria: every shop that lists the product. */
  function googleShoppingLink(searchQuery) {
    return {
      name: "Google Пазаруване",
      note: "всички магазини в България, които го продават",
      url: "https://www.google.com/search?tbm=shop&gl=bg&hl=bg&q=" + enc(searchQuery),
    };
  }

  /** Pazaruvaj.com: the same product in many shops, cheapest first, with price-drop alerts. */
  function priceCompareLink(searchQuery) {
    return {
      name: "Сравни цените в Pazaruvaj",
      note: "цените в много магазини наведнъж и известие при намаление",
      url: "https://www.pazaruvaj.com/CategorySearch.php?st=" + enc(searchQuery),
    };
  }

  /** Online delivery in Bulgaria usually takes 1–3 working days. */
  function onlineMayArriveLate(now) {
    now = now || new Date();
    return now.getMonth() === 11 && now.getDate() >= 20 && now.getDate() <= 24;
  }

  // ---------- Class draw ("Таен Дядо Коледа") ----------

  var MIN_MEMBERS = 3;

  function randomInt(n) {
    if (window.crypto && window.crypto.getRandomValues) {
      var buf = new Uint32Array(1);
      // Rejection sampling so every number is equally likely.
      var limit = Math.floor(0x100000000 / n) * n;
      do { window.crypto.getRandomValues(buf); } while (buf[0] >= limit);
      return buf[0] % n;
    }
    return Math.floor(Math.random() * n);
  }

  /** Fisher–Yates shuffle. */
  function shuffle(items, random) {
    random = random || randomInt;
    var result = items.slice();
    for (var i = result.length - 1; i > 0; i--) {
      var j = random(i + 1);
      var tmp = result[i];
      result[i] = result[j];
      result[j] = tmp;
    }
    return result;
  }

  /**
   * Shuffle everyone into a circle; each person gives to the next one.
   * Nobody gets themselves and everyone gives and gets exactly one gift.
   */
  function drawPairs(ids, random, exclusions) {
    if (ids.length < 2) throw new Error("Нужни са поне 2 души за теглене.");
    // Pairs that must not draw each other (e.g. brother and sister), in both directions.
    var banned = {};
    (exclusions || []).forEach(function (pair) {
      banned[pair[0] + ">" + pair[1]] = true;
      banned[pair[1] + ">" + pair[0]] = true;
    });
    var allowed = function (giver, recipient) { return giver !== recipient && !banned[giver + ">" + recipient]; };

    // First try the circle a number of times: it also avoids two people simply swapping gifts.
    for (var attempt = 0; attempt < 2000; attempt++) {
      var circle = shuffle(ids, random);
      var ok = circle.every(function (giver, i) { return allowed(giver, circle[(i + 1) % circle.length]); });
      if (ok) {
        var pairs = {};
        circle.forEach(function (giver, i) { pairs[giver] = circle[(i + 1) % circle.length]; });
        return pairs;
      }
      if (!exclusions || !exclusions.length) break;
    }

    // With many exclusions a single circle may not exist: find any fair matching instead.
    var givers = shuffle(ids, random);
    var result = {};
    var taken = {};
    function place(i) {
      if (i === givers.length) return true;
      var options = shuffle(ids, random);
      for (var j = 0; j < options.length; j++) {
        var r = options[j];
        if (taken[r] || !allowed(givers[i], r)) continue;
        taken[r] = true;
        result[givers[i]] = r;
        if (place(i + 1)) return true;
        taken[r] = false;
      }
      return false;
    }
    if (!place(0)) throw new Error("С тези изключения тегленето е невъзможно. Махнете някое изключение и опитайте пак.");
    return result;
  }

  return {
    load: load,
    save: save,
    newId: newId,
    STATUS_LABEL: STATUS_LABEL,
    NEXT_STATUS: NEXT_STATUS,
    CATEGORY_LABEL: CATEGORY_LABEL,
    REFINE_OPTIONS: REFINE_OPTIONS,
    PERSONALITY_SLIDERS: PERSONALITY_SLIDERS,
    headcount: headcount,
    personSpent: personSpent,
    personPlanned: personPlanned,
    personBudget: personBudget,
    isPersonOverBudget: isPersonOverBudget,
    summarize: summarize,
    formatEur: formatEur,
    parseNumber: parseNumber,
    christmasCountdown: christmasCountdown,
    onlineShopLinks: onlineShopLinks,
    shopsFor: shopsFor,
    googleShoppingLink: googleShoppingLink,
    priceCompareLink: priceCompareLink,
    onlineMayArriveLate: onlineMayArriveLate,
    MIN_MEMBERS: MIN_MEMBERS,
    drawPairs: drawPairs,
  };
})();
