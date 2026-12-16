/*
 * Gift ideas and nearby stores for the website version.
 *
 * With an Anthropic API key (Settings page) the browser asks Claude directly.
 * Without one it uses demo ideas picked from a fixed list by the interests in
 * the description (demo-ideas.js, the same list the server uses).
 * Nearby stores come straight from OpenStreetMap, no key needed.
 */
var AI = (function () {
  "use strict";

  var MODEL = "claude-opus-5-5";
  var API_URL = "https://api.anthropic.com/v1/messages";
  var KEY_STORAGE = "christmas-gifts-web/api-key";

  var STORE_TYPES = [
    "books", "toys", "sports", "outdoor", "electronics", "computer", "mobile_phone", "clothes", "shoes",
    "jewelry", "cosmetics", "perfumery", "gift", "art", "craft", "music", "musical_instrument", "games",
    "video_games", "photo", "garden_centre", "houseware", "kitchen", "pet", "bicycle", "fishing",
    "chocolate", "confectionery", "wine", "tea", "coffee", "department_store", "mall",
  ];

  function getKey() {
    try { return localStorage.getItem(KEY_STORAGE) || ""; } catch (e) { return ""; }
  }
  function setKey(key) {
    try {
      if (key) localStorage.setItem(KEY_STORAGE, key.trim());
      else localStorage.removeItem(KEY_STORAGE);
    } catch (e) { /* private mode */ }
  }
  function hasKey() {
    return Boolean(getKey());
  }

  var SYSTEM_PROMPT = [
    "You help people choose Christmas gifts for someone they know.",
    "",
    "You get a description of one person: a questionnaire, free text written by the gift giver, or both.",
    "The free text is the most important part: the gift giver knows this person, so every interest, habit and gift hint they wrote must shape the ideas.",
    "",
    "First build a short profile of that person: age group, personality traits, interests, dislikes and the kind of gift that suits them.",
    'List in "interests" every interest the gift giver mentioned, in their words.',
    "Then suggest 6 to 8 gift ideas that fit the profile.",
    "",
    "Guidelines:",
    "- Ground every idea in something the gift giver actually wrote. Do not fall back on generic gifts (board games, mugs, candles, vouchers) unless the text gives a reason for them.",
    "- Cover each interest the gift giver mentioned with at least one idea before adding a second idea for any interest.",
    '- If the gift giver names or hints at a gift ("maybe a supplement", "he needs new headphones"), include that idea or a concrete version of it among the first ideas.',
    '- Each idea must be concrete enough to buy (e.g. "Whey protein, 1 kg", "Mechanical keyboard", not "something for sport").',
    "- The reason must name the specific detail from the description that the idea comes from.",
    "- Stay within the budget if one is given; mix price levels below it.",
    "- Avoid things the person already has or dislikes.",
    "- estimatedPriceEur is a realistic price in euro in Bulgaria.",
    "- storeType is the kind of physical shop where it is usually sold.",
    "- searchQuery is a short product search phrase for online shops, in the answer language.",
    "- Only work from what the gift giver wrote; do not guess sensitive details such as health, religion or politics. Products the gift giver asked for, such as sports supplements, are fine.",
  ].join("\n");

  var str = { type: "string" };
  var strList = { type: "array", items: str };
  var RESULT_SCHEMA = {
    type: "object",
    additionalProperties: false,
    required: ["profile", "suggestions"],
    properties: {
      profile: {
        type: "object",
        additionalProperties: false,
        required: ["summary", "ageGroup", "traits", "interests", "dislikes", "giftStyle"],
        properties: { summary: str, ageGroup: str, traits: strList, interests: strList, dislikes: strList, giftStyle: str },
      },
      suggestions: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["title", "reason", "estimatedPriceEur", "category", "storeType", "searchQuery"],
          properties: {
            title: str,
            reason: str,
            estimatedPriceEur: { type: "number" },
            category: { type: "string", enum: ["experience", "practical", "personal", "handmade", "fun"] },
            storeType: { type: "string", enum: STORE_TYPES },
            searchQuery: str,
          },
        },
      },
    },
  };

  function describePerson(p, options) {
    var lines = ["Name: " + p.name];
    if (p.description) lines.push("In the gift giver's own words (most important):\n" + p.description);
    if (p.age !== undefined) lines.push("Age: " + p.age);
    if (p.relationship) lines.push("Relationship to the gift giver: " + p.relationship);
    var s = p.personality || {};
    if (s.introvertExtrovert) lines.push("Introvert (1) to extrovert (5): " + s.introvertExtrovert);
    if (s.practicalSentimental) lines.push("Practical (1) to sentimental (5): " + s.practicalSentimental);
    if (s.homebodyAdventurous) lines.push("Homebody (1) to adventurous (5): " + s.homebodyAdventurous);
    if (p.hobbies) lines.push("Hobbies and interests: " + p.hobbies);
    if (p.alreadyHas) lines.push("Already has / does not want: " + p.alreadyHas);
    if (p.groupSize) {
      lines.push(
        "This is a group of " + p.groupSize + " people (for example a school class), not one person. " +
          "Everyone in it gets the same gift, so suggest ideas that suit the whole group, are easy to buy " +
          p.groupSize + " of, and keep the price per person.",
      );
    }
    if (p.budgetEur !== undefined) lines.push("Budget: up to " + p.budgetEur + " EUR" + (p.groupSize ? " per person" : ""));

    var text = "<person>\n" + lines.join("\n") + "\n</person>";
    if (options.avoid && options.avoid.length) text += "\n\nAlready suggested, do not repeat: " + options.avoid.join("; ");
    if (options.refine) text += "\n\nThe gift giver asks for changes: " + options.refine;
    text += "\n\nWrite every text field in Bulgarian.";
    return text;
  }

  async function askClaude(person, options) {
    var res;
    try {
      res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": getKey(),
          "anthropic-version": "2023-06-01",
          // If the main model declines, the API retries on a suitable fallback model.
          "anthropic-beta": "server-side-fallback-2026-07-01",
          // The key is typed in by the person running the site on their own computer.
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: 16000,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: describePerson(person, options) }],
          output_config: { effort: "medium", format: { type: "json_schema", schema: RESULT_SCHEMA } },
          fallbacks: "default",
        }),
      });
    } catch (e) {
      throw new Error("Няма връзка с AI. Проверете интернета и опитайте пак.");
    }
    var body = await res.json().catch(function () { return {}; });
    if (!res.ok) {
      if (res.status === 401) throw new Error("API ключът не е приет. Проверете го в Настройки.");
      if (res.status === 429) throw new Error("Твърде много заявки. Изчакайте минута и опитайте пак.");
      var msg = body && body.error && body.error.message;
      throw new Error("Грешка от AI (" + res.status + ")" + (msg ? ": " + msg : "."));
    }
    if (body.stop_reason === "refusal") throw new Error("AI отказа тази заявка. Опитайте да промените описанието.");
    var textBlock = (body.content || []).filter(function (b) { return b.type === "text"; }).pop();
    if (!textBlock) throw new Error("Отговорът на AI не може да се прочете (" + body.stop_reason + ").");
    var parsed = JSON.parse(textBlock.text);
    return { profile: parsed.profile, suggestions: parsed.suggestions, demo: false };
  }

  function demoSuggestions(person, options) {
    var result = DemoIdeas.demoIdeas(person, "bg", options.avoid || []);
    var hobbies = person.hobbies ? person.hobbies.split(/[,;]/).map(function (s) { return s.trim(); }).filter(Boolean) : [];
    var interests = result.interests.concat(hobbies).filter(function (v, i, a) { return a.indexOf(v) === i; });
    return {
      profile: {
        summary: "Демо профил за " + person.name + ": идеите са подбрани от готов списък според думите в описанието. Добавете API ключ в Настройки за истински AI предложения.",
        ageGroup: person.age !== undefined ? String(person.age) : "неизвестна",
        traits: [],
        interests: interests,
        dislikes: [],
        giftStyle: "практични подаръци по интересите",
      },
      suggestions: result.ideas.map(function (i) {
        return Object.assign({}, i, { storeType: STORE_TYPES.indexOf(i.storeType) >= 0 ? i.storeType : "gift" });
      }),
      demo: true,
    };
  }

  /** Profile + 6–8 gift ideas. `options`: { refine, avoid }. */
  async function suggest(person, options) {
    options = options || {};
    if (!hasKey()) {
      // A short pause so the "thinking" state is visible, like a real request.
      await new Promise(function (r) { setTimeout(r, 600); });
      return demoSuggestions(person, options);
    }
    return askClaude(person, options);
  }

  // ---------- Nearby stores (OpenStreetMap) ----------

  function distanceMeters(lat1, lon1, lat2, lon2) {
    var R = 6371000;
    var toRad = function (d) { return (d * Math.PI) / 180; };
    var dLat = toRad(lat2 - lat1);
    var dLon = toRad(lon2 - lon1);
    var a = Math.pow(Math.sin(dLat / 2), 2) + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.pow(Math.sin(dLon / 2), 2);
    return Math.round(2 * R * Math.asin(Math.sqrt(a)));
  }

  function currentPosition() {
    return new Promise(function (resolve, reject) {
      if (!navigator.geolocation) return reject(new Error("Браузърът не поддържа местоположение. Изберете град в Настройки или използвайте онлайн магазините."));
      navigator.geolocation.getCurrentPosition(
        function (pos) { resolve(pos.coords); },
        function (err) {
          reject(new Error(err.code === 1
            ? "Няма разрешение за местоположение. Разрешете го от иконката до адреса в браузъра или използвайте онлайн магазините."
            : "Местоположението не може да се определи. Опитайте пак или използвайте онлайн магазините."));
        },
        { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 },
      );
    });
  }

  /** Cities to look for stores in, by their centre. Varna is the default. */
  var CITIES = [
    { id: "varna", name: "Варна", latitude: 43.2141, longitude: 27.9147 },
    { id: "sofia", name: "София", latitude: 42.6977, longitude: 23.3219 },
    { id: "plovdiv", name: "Пловдив", latitude: 42.1354, longitude: 24.7453 },
    { id: "burgas", name: "Бургас", latitude: 42.5048, longitude: 27.4626 },
    { id: "ruse", name: "Русе", latitude: 43.8356, longitude: 25.9657 },
    { id: "stara-zagora", name: "Стара Загора", latitude: 42.4258, longitude: 25.6345 },
    { id: "here", name: "Моето местоположение" },
  ];
  function city(id) {
    return CITIES.filter(function (c) { return c.id === id; })[0] || CITIES[0];
  }

  /**
   * Real shops of one type, closest first: within 6 km of the city centre
   * (Varna unless changed in Settings), or within 3 km of "my location".
   */
  async function nearbyStores(storeType, cityId) {
    var place = city(cityId);
    var c = place.id === "here" ? await currentPosition() : place;
    var radius = place.id === "here" ? 3000 : 6000;
    var types = [storeType, "department_store", "mall"].filter(function (v, i, a) { return a.indexOf(v) === i; }).join("|");
    var query = "[out:json][timeout:20];\nnwr[\"shop\"~\"^(" + types + ")$\"][\"name\"](around:" + radius + "," + c.latitude + "," + c.longitude + ");\nout center tags 40;";
    var res;
    try {
      res = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ data: query }),
      });
    } catch (e) {
      throw new Error("Не успяхме да заредим магазините. Проверете интернета.");
    }
    if (!res.ok) throw new Error("Не успяхме да заредим магазините. Опитайте пак след малко.");
    var data = await res.json();
    var stores = [];
    (data.elements || []).forEach(function (el) {
      var lat = el.lat !== undefined ? el.lat : el.center && el.center.lat;
      var lon = el.lon !== undefined ? el.lon : el.center && el.center.lon;
      var tags = el.tags || {};
      if (lat === undefined || lon === undefined || !tags.name) return;
      var street = [tags["addr:street"], tags["addr:housenumber"]].filter(Boolean).join(" ");
      stores.push({
        id: el.type + "/" + el.id,
        name: tags.name,
        distanceM: distanceMeters(c.latitude, c.longitude, lat, lon),
        address: street || undefined,
        openingHours: tags.opening_hours,
        directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=" + lat + "," + lon,
      });
    });
    return stores.sort(function (a, b) { return a.distanceM - b.distanceM; }).slice(0, 15);
  }

  return { suggest: suggest, nearbyStores: nearbyStores, CITIES: CITIES, city: city, getKey: getKey, setKey: setKey, hasKey: hasKey };
})();
