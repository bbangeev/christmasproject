// Generated from server/src/demoIdeas.ts (npx esbuild server/src/demoIdeas.ts --format=iife --global-name=DemoIdeas --target=es2019). Do not edit by hand.
"use strict";
var DemoIdeas = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
  var demoIdeas_exports = {};
  __export(demoIdeas_exports, {
    TOPICS: () => TOPICS,
    demoIdeas: () => demoIdeas,
    findTopics: () => findTopics
  });
  const t = (bg, en) => ({ bg, en });
  const idea = (title, price, category, storeType, search) => ({
    title,
    price,
    category,
    storeType,
    search
  });
  const TOPICS = [
    {
      stems: ["\u043F\u0440\u043E\u0433\u0440\u0430\u043C", "\u043A\u043E\u0434\u0438\u0440", "\u043A\u043E\u0434$", "\u0441\u043E\u0444\u0442\u0443\u0435\u0440", "\u043A\u043E\u043C\u043F\u044E\u0442\u0440", "\u043A\u043E\u043C\u043F\u044E\u0442\u044A\u0440", "it$", "\u0438\u0442$", "\u0440\u0430\u0437\u0440\u0430\u0431\u043E\u0442", "javascript", "python", "java$", "programm", "coding", "coder", "developer", "software", "computer", "pc$"],
      label: t("\u043F\u0440\u043E\u0433\u0440\u0430\u043C\u0438\u0440\u0430\u043D\u0435 \u0438 \u043A\u043E\u043C\u043F\u044E\u0442\u0440\u0438", "programming and computers"),
      ideas: [
        idea(t("\u041C\u0435\u0445\u0430\u043D\u0438\u0447\u043D\u0430 \u043A\u043B\u0430\u0432\u0438\u0430\u0442\u0443\u0440\u0430", "Mechanical keyboard"), 70, "practical", "computer", t("\u043C\u0435\u0445\u0430\u043D\u0438\u0447\u043D\u0430 \u043A\u043B\u0430\u0432\u0438\u0430\u0442\u0443\u0440\u0430", "mechanical keyboard")),
        idea(t("\u041A\u043D\u0438\u0433\u0430 \u201EClean Code\u201C \u0438\u043B\u0438 \u0434\u0440\u0443\u0433\u0430 \u043A\u043D\u0438\u0433\u0430 \u0437\u0430 \u043F\u0440\u043E\u0433\u0440\u0430\u043C\u0438\u0440\u0430\u043D\u0435", '"Clean Code" or another programming book'), 35, "personal", "books", t("\u043A\u043D\u0438\u0433\u0430 \u043F\u0440\u043E\u0433\u0440\u0430\u043C\u0438\u0440\u0430\u043D\u0435", "programming book")),
        idea(t("\u0413\u043E\u043B\u044F\u043C\u0430 \u043F\u043E\u0434\u043B\u043E\u0436\u043A\u0430 \u0437\u0430 \u043C\u0438\u0448\u043A\u0430 \u0438 \u0431\u044E\u0440\u043E", "Large desk mouse pad"), 20, "practical", "computer", t("\u0433\u043E\u043B\u044F\u043C\u0430 \u043F\u043E\u0434\u043B\u043E\u0436\u043A\u0430 \u0437\u0430 \u043C\u0438\u0448\u043A\u0430", "large desk mat")),
        idea(t("\u041A\u043E\u043C\u043F\u043B\u0435\u043A\u0442 Arduino \u0438\u043B\u0438 Raspberry Pi \u0437\u0430 \u043F\u0440\u043E\u0435\u043A\u0442\u0438", "Arduino or Raspberry Pi starter kit"), 60, "fun", "electronics", t("arduino \u0441\u0442\u0430\u0440\u0442\u043E\u0432 \u043A\u043E\u043C\u043F\u043B\u0435\u043A\u0442", "arduino starter kit"))
      ]
    },
    {
      stems: ["\u0434\u043E\u0431\u0430\u0432\u043A", "\u043F\u0440\u043E\u0442\u0435\u0438\u043D", "\u043A\u0440\u0435\u0430\u0442\u0438\u043D", "\u0432\u0438\u0442\u0430\u043C\u0438\u043D", "\u0445\u0440\u0430\u043D\u0438\u0442\u0435\u043B\u043D", "supplement", "protein", "creatine", "vitamin"],
      label: t("\u0445\u0440\u0430\u043D\u0438\u0442\u0435\u043B\u043D\u0438 \u0434\u043E\u0431\u0430\u0432\u043A\u0438", "supplements"),
      ideas: [
        idea(t("\u0421\u0443\u0440\u043E\u0432\u0430\u0442\u044A\u0447\u0435\u043D \u043F\u0440\u043E\u0442\u0435\u0438\u043D (\u0432\u043A\u0443\u0441 \u043F\u043E \u0438\u0437\u0431\u043E\u0440)", "Whey protein (flavour of their choice)"), 40, "practical", "sports", t("\u0441\u0443\u0440\u043E\u0432\u0430\u0442\u044A\u0447\u0435\u043D \u043F\u0440\u043E\u0442\u0435\u0438\u043D", "whey protein")),
        idea(t("\u041A\u0440\u0435\u0430\u0442\u0438\u043D \u043C\u043E\u043D\u043E\u0445\u0438\u0434\u0440\u0430\u0442", "Creatine monohydrate"), 25, "practical", "sports", t("\u043A\u0440\u0435\u0430\u0442\u0438\u043D \u043C\u043E\u043D\u043E\u0445\u0438\u0434\u0440\u0430\u0442", "creatine monohydrate")),
        idea(t("\u0428\u0435\u0439\u043A\u044A\u0440 \u0441 \u043E\u0442\u0434\u0435\u043B\u0435\u043D\u0438\u0435 \u0437\u0430 \u0434\u043E\u0431\u0430\u0432\u043A\u0438", "Shaker bottle with supplement compartment"), 12, "practical", "sports", t("\u0448\u0435\u0439\u043A\u044A\u0440 \u0437\u0430 \u043F\u0440\u043E\u0442\u0435\u0438\u043D", "protein shaker"))
      ]
    },
    {
      stems: ["\u0441\u043F\u043E\u0440\u0442", "\u0444\u0438\u0442\u043D\u0435\u0441", "\u0437\u0430\u043B\u0430", "\u0437\u0430\u043B\u0430\u0442\u0430", "\u0442\u0440\u0435\u043D\u0438\u0440", "\u0442\u0440\u0435\u043D\u0438\u0440\u043E\u0432\u043A", "\u0442\u0440\u0435\u043D\u0438\u0440\u043E\u0432", "\u043C\u0443\u0441\u043A\u0443\u043B", "sport", "fitness", "gym", "workout", "training"],
      label: t("\u0441\u043F\u043E\u0440\u0442 \u0438 \u0444\u0438\u0442\u043D\u0435\u0441", "sport and fitness"),
      ideas: [
        idea(t("\u0421\u043C\u0430\u0440\u0442 \u0433\u0440\u0438\u0432\u043D\u0430 \u0437\u0430 \u0442\u0440\u0435\u043D\u0438\u0440\u043E\u0432\u043A\u0438", "Fitness tracker band"), 50, "practical", "electronics", t("\u0441\u043C\u0430\u0440\u0442 \u0433\u0440\u0438\u0432\u043D\u0430", "fitness tracker")),
        idea(t("\u0421\u043F\u043E\u0440\u0442\u0435\u043D \u0441\u0430\u043A", "Sports duffel bag"), 35, "practical", "sports", t("\u0441\u043F\u043E\u0440\u0442\u0435\u043D \u0441\u0430\u043A", "gym bag")),
        idea(t("\u041A\u043E\u043C\u043F\u043B\u0435\u043A\u0442 \u043B\u0430\u0441\u0442\u0438\u0446\u0438 \u0437\u0430 \u0442\u0440\u0435\u043D\u0438\u0440\u043E\u0432\u043A\u0430", "Resistance band set"), 20, "practical", "sports", t("\u043B\u0430\u0441\u0442\u0438\u0446\u0438 \u0437\u0430 \u0442\u0440\u0435\u043D\u0438\u0440\u043E\u0432\u043A\u0430", "resistance bands")),
        idea(t("\u041C\u0435\u0441\u0435\u0447\u043D\u0430 \u043A\u0430\u0440\u0442\u0430 \u0437\u0430 \u0444\u0438\u0442\u043D\u0435\u0441 \u0438\u043B\u0438 \u0432\u0430\u0443\u0447\u0435\u0440 \u0437\u0430 \u0442\u0440\u0435\u043D\u0438\u0440\u043E\u0432\u043A\u0430", "Gym membership or training voucher"), 45, "experience", "sports", t("\u0432\u0430\u0443\u0447\u0435\u0440 \u0444\u0438\u0442\u043D\u0435\u0441", "gym voucher"))
      ]
    },
    {
      stems: ["\u0444\u0443\u0442\u0431\u043E\u043B", "football", "soccer"],
      label: t("\u0444\u0443\u0442\u0431\u043E\u043B", "football"),
      ideas: [
        idea(t("\u0424\u043B\u0430\u043D\u0435\u043B\u043A\u0430 \u043D\u0430 \u043B\u044E\u0431\u0438\u043C\u0438\u044F \u043C\u0443 \u043E\u0442\u0431\u043E\u0440", "Shirt of their favourite team"), 60, "personal", "sports", t("\u0444\u0443\u0442\u0431\u043E\u043B\u043D\u0430 \u0444\u043B\u0430\u043D\u0435\u043B\u043A\u0430", "football shirt")),
        idea(t("\u041A\u0430\u0447\u0435\u0441\u0442\u0432\u0435\u043D\u0430 \u0444\u0443\u0442\u0431\u043E\u043B\u043D\u0430 \u0442\u043E\u043F\u043A\u0430", "Quality football"), 30, "fun", "sports", t("\u0444\u0443\u0442\u0431\u043E\u043B\u043D\u0430 \u0442\u043E\u043F\u043A\u0430", "football"))
      ]
    },
    {
      stems: ["\u0431\u044F\u0433\u0430", "\u0431\u044F\u0433\u0430\u043D\u0435", "\u043C\u0430\u0440\u0430\u0442\u043E\u043D", "running", "runner", "marathon"],
      label: t("\u0431\u044F\u0433\u0430\u043D\u0435", "running"),
      ideas: [
        idea(t("\u041A\u043E\u043B\u0430\u043D \u0437\u0430 \u0442\u0435\u043B\u0435\u0444\u043E\u043D \u0437\u0430 \u0431\u044F\u0433\u0430\u043D\u0435", "Running phone belt"), 15, "practical", "sports", t("\u043A\u043E\u043B\u0430\u043D \u0437\u0430 \u0431\u044F\u0433\u0430\u043D\u0435", "running belt")),
        idea(t("\u0422\u0430\u043A\u0441\u0430 \u0437\u0430 \u0443\u0447\u0430\u0441\u0442\u0438\u0435 \u0432 \u0441\u044A\u0441\u0442\u0435\u0437\u0430\u043D\u0438\u0435 \u043F\u043E \u0431\u044F\u0433\u0430\u043D\u0435", "Entry to a running race"), 25, "experience", "sports", t("\u0441\u044A\u0441\u0442\u0435\u0437\u0430\u043D\u0438\u0435 \u0431\u044F\u0433\u0430\u043D\u0435", "running race entry"))
      ]
    },
    {
      stems: ["\u043A\u043E\u043B\u043E\u0435\u0437\u0434", "\u043A\u043E\u043B\u0435\u043B\u043E", "\u0432\u0435\u043B\u043E\u0441\u0438\u043F\u0435\u0434", "\u0431\u0430\u0439\u043A", "cycling", "bike", "bicycle"],
      label: t("\u043A\u043E\u043B\u043E\u0435\u0437\u0434\u0435\u043D\u0435", "cycling"),
      ideas: [
        idea(t("\u041A\u043E\u043C\u043F\u043B\u0435\u043A\u0442 \u0441\u0432\u0435\u0442\u043B\u0438\u043D\u0438 \u0437\u0430 \u0432\u0435\u043B\u043E\u0441\u0438\u043F\u0435\u0434", "Bike light set"), 25, "practical", "bicycle", t("\u0441\u0432\u0435\u0442\u043B\u0438\u043D\u0438 \u0437\u0430 \u0432\u0435\u043B\u043E\u0441\u0438\u043F\u0435\u0434", "bike lights")),
        idea(t("\u0412\u0435\u043B\u043E\u0441\u0438\u043F\u0435\u0434\u043D\u0438 \u0440\u044A\u043A\u0430\u0432\u0438\u0446\u0438", "Cycling gloves"), 20, "practical", "bicycle", t("\u0440\u044A\u043A\u0430\u0432\u0438\u0446\u0438 \u0437\u0430 \u043A\u043E\u043B\u0435\u043B\u043E", "cycling gloves"))
      ]
    },
    {
      stems: ["\u043F\u043B\u0430\u043D\u0438\u043D", "\u043F\u043E\u0445\u043E\u0434", "\u0442\u0443\u0440\u0438\u0437", "\u043A\u044A\u043C\u043F\u0438\u043D\u0433", "\u043F\u0430\u043B\u0430\u0442\u043A", "\u043F\u0440\u0438\u0440\u043E\u0434\u0430", "hiking", "camping", "mountain", "outdoor"],
      label: t("\u043F\u043B\u0430\u043D\u0438\u043D\u0430 \u0438 \u043F\u043E\u0445\u043E\u0434\u0438", "hiking and the outdoors"),
      ideas: [
        idea(t("\u0427\u0435\u043B\u043D\u0438\u043A (\u0444\u0435\u043D\u0435\u0440 \u0437\u0430 \u0433\u043B\u0430\u0432\u0430)", "Head torch"), 25, "practical", "outdoor", t("\u0447\u0435\u043B\u043D\u0438\u043A", "head torch")),
        idea(t("\u0422\u0435\u0440\u043C\u043E\u0441 \u043E\u0442 \u043D\u0435\u0440\u044A\u0436\u0434\u0430\u0435\u043C\u0430 \u0441\u0442\u043E\u043C\u0430\u043D\u0430", "Stainless steel flask"), 25, "practical", "outdoor", t("\u0442\u0435\u0440\u043C\u043E\u0441", "thermos flask"))
      ]
    },
    {
      stems: ["\u0439\u043E\u0433\u0430", "\u043C\u0435\u0434\u0438\u0442\u0430\u0446", "yoga", "meditat"],
      label: t("\u0439\u043E\u0433\u0430", "yoga"),
      ideas: [idea(t("\u041D\u0435\u0441\u043A\u044A\u0441\u0432\u0430\u0449\u0430 \u0441\u0435 \u043F\u043E\u0441\u0442\u0435\u043B\u043A\u0430 \u0437\u0430 \u0439\u043E\u0433\u0430", "Non-slip yoga mat"), 30, "practical", "sports", t("\u043F\u043E\u0441\u0442\u0435\u043B\u043A\u0430 \u0437\u0430 \u0439\u043E\u0433\u0430", "yoga mat"))]
    },
    {
      stems: ["\u043F\u043B\u0443\u0432\u0430", "\u0431\u0430\u0441\u0435\u0439\u043D", "swim"],
      label: t("\u043F\u043B\u0443\u0432\u0430\u043D\u0435", "swimming"),
      ideas: [idea(t("\u041F\u043B\u0443\u0432\u043D\u0438 \u043E\u0447\u0438\u043B\u0430 \u0441 \u0430\u043D\u0442\u0438\u0444\u043E\u0433", "Anti-fog swim goggles"), 20, "practical", "sports", t("\u043E\u0447\u0438\u043B\u0430 \u0437\u0430 \u043F\u043B\u0443\u0432\u0430\u043D\u0435", "swim goggles"))]
    },
    {
      stems: ["\u0438\u0433\u0440\u0438$", "\u0433\u0435\u0439\u043C", "\u0433\u0435\u0439\u043C\u044A\u0440", "playstation", "xbox", "nintendo", "\u043A\u043E\u043D\u0437\u043E\u043B", "gaming", "gamer", "videogame", "steam"],
      label: t("\u0432\u0438\u0434\u0435\u043E\u0438\u0433\u0440\u0438", "video games"),
      ideas: [
        idea(t("\u0413\u0435\u0439\u043C\u044A\u0440\u0441\u043A\u0438 \u0441\u043B\u0443\u0448\u0430\u043B\u043A\u0438 \u0441 \u043C\u0438\u043A\u0440\u043E\u0444\u043E\u043D", "Gaming headset"), 50, "fun", "video_games", t("\u0433\u0435\u0439\u043C\u044A\u0440\u0441\u043A\u0438 \u0441\u043B\u0443\u0448\u0430\u043B\u043A\u0438", "gaming headset")),
        idea(t("\u0412\u0430\u0443\u0447\u0435\u0440 \u0437\u0430 Steam / PlayStation Store", "Steam / PlayStation Store gift card"), 30, "fun", "video_games", t("\u0432\u0430\u0443\u0447\u0435\u0440 steam", "steam gift card"))
      ]
    },
    {
      stems: ["\u043D\u0430\u0441\u0442\u043E\u043B\u043D", "\u0448\u0430\u0445", "\u043F\u044A\u0437\u0435\u043B", "boardgame", "chess", "puzzle"],
      label: t("\u043D\u0430\u0441\u0442\u043E\u043B\u043D\u0438 \u0438\u0433\u0440\u0438", "board games"),
      ideas: [idea(t("\u0421\u0442\u0440\u0430\u0442\u0435\u0433\u0438\u0447\u0435\u0441\u043A\u0430 \u043D\u0430\u0441\u0442\u043E\u043B\u043D\u0430 \u0438\u0433\u0440\u0430", "Strategy board game"), 40, "fun", "games", t("\u0441\u0442\u0440\u0430\u0442\u0435\u0433\u0438\u0447\u0435\u0441\u043A\u0430 \u043D\u0430\u0441\u0442\u043E\u043B\u043D\u0430 \u0438\u0433\u0440\u0430", "strategy board game"))]
    },
    {
      stems: ["\u0447\u0435\u0442\u0435", "\u0447\u0435\u0442\u0435\u043D", "\u043A\u043D\u0438\u0433", "\u0440\u043E\u043C\u0430\u043D", "\u043B\u0438\u0442\u0435\u0440\u0430\u0442\u0443\u0440", "read", "book", "novel"],
      label: t("\u0447\u0435\u0442\u0435\u043D\u0435", "reading"),
      ideas: [
        idea(t("\u0415\u043B\u0435\u043A\u0442\u0440\u043E\u043D\u0435\u043D \u0447\u0435\u0442\u0435\u0446", "E-reader"), 110, "practical", "electronics", t("\u0435\u043B\u0435\u043A\u0442\u0440\u043E\u043D\u0435\u043D \u0447\u0435\u0442\u0435\u0446", "e-reader")),
        idea(t("\u041A\u043D\u0438\u0433\u0430 \u043E\u0442 \u043B\u044E\u0431\u0438\u043C\u0438\u044F \u043C\u0443 \u0436\u0430\u043D\u0440 \u0441 \u043B\u0438\u0447\u043D\u043E \u043F\u043E\u0441\u0432\u0435\u0449\u0435\u043D\u0438\u0435", "A book in their favourite genre with a written dedication"), 20, "personal", "books", t("\u043A\u043D\u0438\u0433\u0430 \u043F\u043E\u0434\u0430\u0440\u044A\u043A", "gift book"))
      ]
    },
    {
      stems: ["\u043C\u0443\u0437\u0438\u043A", "\u043A\u0438\u0442\u0430\u0440", "\u043F\u0438\u0430\u043D", "\u0431\u0430\u0440\u0430\u0431\u0430\u043D", "\u043F\u0435\u0435\u043D\u0435", "\u043F\u0435\u0441\u043D\u0438", "music", "guitar", "piano", "drum", "sing"],
      label: t("\u043C\u0443\u0437\u0438\u043A\u0430", "music"),
      ideas: [
        idea(t("\u0411\u0435\u0437\u0436\u0438\u0447\u043D\u0438 \u0441\u043B\u0443\u0448\u0430\u043B\u043A\u0438", "Wireless headphones"), 60, "practical", "electronics", t("\u0431\u0435\u0437\u0436\u0438\u0447\u043D\u0438 \u0441\u043B\u0443\u0448\u0430\u043B\u043A\u0438", "wireless headphones")),
        idea(t("\u0411\u0438\u043B\u0435\u0442 \u0437\u0430 \u043A\u043E\u043D\u0446\u0435\u0440\u0442", "Concert ticket"), 40, "experience", "music", t("\u0431\u0438\u043B\u0435\u0442 \u043A\u043E\u043D\u0446\u0435\u0440\u0442", "concert ticket"))
      ]
    },
    {
      stems: ["\u0433\u043E\u0442\u0432", "\u043A\u0443\u043B\u0438\u043D\u0430\u0440", "\u043F\u0435\u0447\u0435\u043D\u0435", "\u0441\u043B\u0430\u0434\u043A\u0438\u0448", "\u043A\u0443\u0445\u043D", "cook", "baking", "chef", "kitchen"],
      label: t("\u0433\u043E\u0442\u0432\u0435\u043D\u0435", "cooking"),
      ideas: [
        idea(t("\u041A\u0443\u0440\u0441 \u043F\u043E \u0433\u043E\u0442\u0432\u0435\u043D\u0435", "Cooking class"), 50, "experience", "kitchen", t("\u043A\u0443\u0440\u0441 \u043F\u043E \u0433\u043E\u0442\u0432\u0435\u043D\u0435", "cooking class")),
        idea(t("\u041A\u0430\u0447\u0435\u0441\u0442\u0432\u0435\u043D \u0433\u043E\u0442\u0432\u0430\u0440\u0441\u043A\u0438 \u043D\u043E\u0436", "Quality chef's knife"), 45, "practical", "kitchen", t("\u0433\u043E\u0442\u0432\u0430\u0440\u0441\u043A\u0438 \u043D\u043E\u0436", "chef knife"))
      ]
    },
    {
      stems: ["\u0440\u0438\u0431\u043E\u043B\u043E\u0432", "\u0440\u0438\u0431\u0430\u0440", "\u0432\u044A\u0434\u0438\u0446", "fishing", "angling"],
      label: t("\u0440\u0438\u0431\u043E\u043B\u043E\u0432", "fishing"),
      ideas: [idea(t("\u0412\u043E\u0434\u043E\u0443\u0441\u0442\u043E\u0439\u0447\u0438\u0432\u0430 \u043A\u0443\u0442\u0438\u044F \u0437\u0430 \u0440\u0438\u0431\u043E\u043B\u043E\u0432\u043D\u0438 \u043F\u0440\u0438\u043D\u0430\u0434\u043B\u0435\u0436\u043D\u043E\u0441\u0442\u0438", "Waterproof tackle box"), 30, "practical", "fishing", t("\u043A\u0443\u0442\u0438\u044F \u0437\u0430 \u0440\u0438\u0431\u043E\u043B\u043E\u0432", "tackle box"))]
    },
    {
      stems: ["\u043F\u044A\u0442\u0443\u0432", "\u043F\u044A\u0442\u0435\u0448\u0435\u0441\u0442\u0432", "travel", "trip"],
      label: t("\u043F\u044A\u0442\u0443\u0432\u0430\u043D\u0435", "travel"),
      ideas: [
        idea(t("\u0421\u043A\u0440\u0435\u0447 \u043A\u0430\u0440\u0442\u0430 \u043D\u0430 \u0441\u0432\u0435\u0442\u0430", "Scratch-off world map"), 20, "personal", "gift", t("\u0441\u043A\u0440\u0435\u0447 \u043A\u0430\u0440\u0442\u0430 \u043D\u0430 \u0441\u0432\u0435\u0442\u0430", "scratch world map")),
        idea(t("\u041E\u0440\u0433\u0430\u043D\u0430\u0439\u0437\u0435\u0440 \u0437\u0430 \u0431\u0430\u0433\u0430\u0436", "Packing cubes"), 20, "practical", "department_store", t("\u043E\u0440\u0433\u0430\u043D\u0430\u0439\u0437\u0435\u0440 \u0437\u0430 \u043A\u0443\u0444\u0430\u0440", "packing cubes"))
      ]
    },
    {
      stems: ["\u0441\u043D\u0438\u043C\u0430", "\u0444\u043E\u0442\u043E", "\u043A\u0430\u043C\u0435\u0440", "photo", "camera"],
      label: t("\u0444\u043E\u0442\u043E\u0433\u0440\u0430\u0444\u0438\u044F", "photography"),
      ideas: [idea(t("\u0424\u043E\u0442\u043E\u043A\u043D\u0438\u0433\u0430 \u0441 \u0432\u0430\u0448\u0438 \u043E\u0431\u0449\u0438 \u0441\u043D\u0438\u043C\u043A\u0438", "Photo book of your shared pictures"), 30, "personal", "photo", t("\u0444\u043E\u0442\u043E\u043A\u043D\u0438\u0433\u0430", "photo book"))]
    },
    {
      stems: ["\u0440\u0438\u0441\u0443", "\u0436\u0438\u0432\u043E\u043F\u0438\u0441", "\u0438\u0437\u043A\u0443\u0441\u0442\u0432", "\u0441\u043A\u0438\u0446\u0438\u0440", "draw", "paint", "art$", "sketch"],
      label: t("\u0440\u0438\u0441\u0443\u0432\u0430\u043D\u0435", "drawing and art"),
      ideas: [idea(t("\u041A\u043E\u043C\u043F\u043B\u0435\u043A\u0442 \u0441\u043A\u0438\u0446\u043D\u0438\u043A \u0438 \u043A\u0430\u0447\u0435\u0441\u0442\u0432\u0435\u043D\u0438 \u043C\u043E\u043B\u0438\u0432\u0438", "Sketchbook and quality pencil set"), 30, "personal", "art", t("\u0441\u043A\u0438\u0446\u043D\u0438\u043A \u0438 \u043C\u043E\u043B\u0438\u0432\u0438", "sketchbook pencil set"))]
    },
    {
      stems: ["\u0433\u0440\u0430\u0434\u0438\u043D", "\u0446\u0432\u0435\u0442", "\u0440\u0430\u0441\u0442\u0435\u043D", "garden", "plant", "flower"],
      label: t("\u0433\u0440\u0430\u0434\u0438\u043D\u0430\u0440\u0441\u0442\u0432\u043E", "gardening"),
      ideas: [idea(t("\u041A\u043E\u043C\u043F\u043B\u0435\u043A\u0442 \u0433\u0440\u0430\u0434\u0438\u043D\u0441\u043A\u0438 \u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442\u0438", "Garden tool set"), 30, "practical", "garden_centre", t("\u0433\u0440\u0430\u0434\u0438\u043D\u0441\u043A\u0438 \u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442\u0438", "garden tool set"))]
    },
    {
      stems: ["\u043A\u0430\u0444\u0435", "coffee", "espresso"],
      label: t("\u043A\u0430\u0444\u0435", "coffee"),
      ideas: [idea(t("\u041A\u0430\u0444\u0435 \u043D\u0430 \u0437\u044A\u0440\u043D\u0430 \u043E\u0442 \u043C\u0435\u0441\u0442\u043D\u0430 \u043F\u0435\u0447\u0435\u043D\u0430", "Specialty coffee beans from a local roaster"), 18, "personal", "coffee", t("\u043A\u0430\u0444\u0435 \u043D\u0430 \u0437\u044A\u0440\u043D\u0430", "coffee beans"))]
    },
    {
      stems: ["\u0447\u0430\u0439$", "\u0447\u0430\u0439\u043E\u0432\u0435", "tea$"],
      label: t("\u0447\u0430\u0439", "tea"),
      ideas: [idea(t("\u041F\u043E\u0434\u0430\u0440\u044A\u0447\u0435\u043D \u043A\u043E\u043C\u043F\u043B\u0435\u043A\u0442 \u0447\u0430\u0439\u043E\u0432\u0435", "Tea gift set"), 20, "personal", "tea", t("\u043A\u043E\u043C\u043F\u043B\u0435\u043A\u0442 \u0447\u0430\u0439", "tea gift set"))]
    },
    {
      stems: ["\u0444\u0438\u043B\u043C", "\u043A\u0438\u043D\u043E", "\u0441\u0435\u0440\u0438\u0430\u043B", "movie", "film", "cinema", "series"],
      label: t("\u0444\u0438\u043B\u043C\u0438", "films"),
      ideas: [idea(t("\u0412\u0430\u0443\u0447\u0435\u0440 \u0437\u0430 \u043A\u0438\u043D\u043E \u0437\u0430 \u0434\u0432\u0430\u043C\u0430", "Cinema voucher for two"), 20, "experience", "gift", t("\u0432\u0430\u0443\u0447\u0435\u0440 \u043A\u0438\u043D\u043E", "cinema voucher"))]
    },
    {
      stems: ["\u043C\u043E\u0434\u0430", "\u0434\u0440\u0435\u0445\u0438", "\u043E\u0431\u043B\u0438\u0447\u0430", "\u0441\u0442\u0438\u043B", "fashion", "clothes", "style"],
      label: t("\u043C\u043E\u0434\u0430", "fashion"),
      ideas: [idea(t("\u041A\u0430\u0447\u0435\u0441\u0442\u0432\u0435\u043D \u0448\u0430\u043B \u0438\u043B\u0438 \u0440\u044A\u043A\u0430\u0432\u0438\u0446\u0438", "Quality scarf or gloves"), 30, "practical", "clothes", t("\u0432\u044A\u043B\u043D\u0435\u043D \u0448\u0430\u043B", "wool scarf"))]
    },
    {
      stems: ["\u0433\u0440\u0438\u043C", "\u043A\u043E\u0437\u043C\u0435\u0442", "\u043F\u0430\u0440\u0444\u044E\u043C", "\u0433\u0440\u0438\u0436\u0430", "makeup", "cosmetic", "perfume", "skincare"],
      label: t("\u043A\u043E\u0437\u043C\u0435\u0442\u0438\u043A\u0430", "beauty"),
      ideas: [idea(t("\u041A\u043E\u043C\u043F\u043B\u0435\u043A\u0442 \u0437\u0430 \u0433\u0440\u0438\u0436\u0430 \u0437\u0430 \u043A\u043E\u0436\u0430\u0442\u0430", "Skincare gift set"), 35, "personal", "cosmetics", t("\u043A\u043E\u043C\u043F\u043B\u0435\u043A\u0442 \u043A\u043E\u0437\u043C\u0435\u0442\u0438\u043A\u0430", "skincare gift set"))]
    },
    {
      stems: ["\u043A\u0443\u0447\u0435", "\u043A\u0443\u0447\u0435\u0442", "\u043A\u043E\u0442\u043A", "\u043A\u043E\u0442\u0435", "\u0436\u0438\u0432\u043E\u0442\u043D", "dog", "cat$", "cats", "pet"],
      label: t("\u0434\u043E\u043C\u0430\u0448\u043D\u0438 \u043B\u044E\u0431\u0438\u043C\u0446\u0438", "pets"),
      ideas: [idea(t("\u041F\u043E\u0440\u0442\u0440\u0435\u0442 \u043D\u0430 \u0434\u043E\u043C\u0430\u0448\u043D\u0438\u044F \u043B\u044E\u0431\u0438\u043C\u0435\u0446", "Custom portrait of their pet"), 35, "personal", "art", t("\u043F\u043E\u0440\u0442\u0440\u0435\u0442 \u043D\u0430 \u0434\u043E\u043C\u0430\u0448\u0435\u043D \u043B\u044E\u0431\u0438\u043C\u0435\u0446", "pet portrait"))]
    },
    {
      stems: ["\u043D\u0430\u0443\u043A", "\u043A\u043E\u0441\u043C\u043E\u0441", "\u0430\u0441\u0442\u0440\u043E\u043D\u043E\u043C", "\u0437\u0432\u0435\u0437\u0434", "science", "space", "astronom"],
      label: t("\u043D\u0430\u0443\u043A\u0430 \u0438 \u043A\u043E\u0441\u043C\u043E\u0441", "science and space"),
      ideas: [idea(t("\u0422\u0435\u043B\u0435\u0441\u043A\u043E\u043F \u0437\u0430 \u043D\u0430\u0447\u0438\u043D\u0430\u0435\u0449\u0438", "Beginner telescope"), 90, "fun", "electronics", t("\u0442\u0435\u043B\u0435\u0441\u043A\u043E\u043F \u0437\u0430 \u043D\u0430\u0447\u0438\u043D\u0430\u0435\u0449\u0438", "beginner telescope"))]
    },
    {
      stems: ["\u043A\u043E\u043B$", "\u043A\u043E\u043B\u0438$", "\u0430\u0432\u0442\u043E\u043C\u043E\u0431", "\u0448\u043E\u0444\u0438\u0440", "car$", "cars"],
      label: t("\u043A\u043E\u043B\u0438", "cars"),
      ideas: [idea(t("\u041A\u043E\u043C\u043F\u043B\u0435\u043A\u0442 \u0437\u0430 \u043F\u043E\u0447\u0438\u0441\u0442\u0432\u0430\u043D\u0435 \u043D\u0430 \u043A\u043E\u043B\u0430", "Car care kit"), 30, "practical", "department_store", t("\u043A\u043E\u043C\u043F\u043B\u0435\u043A\u0442 \u0437\u0430 \u043F\u043E\u0447\u0438\u0441\u0442\u0432\u0430\u043D\u0435 \u043D\u0430 \u043A\u043E\u043B\u0430", "car cleaning kit"))]
    },
    {
      stems: ["\u043C\u0430\u0439\u0441\u0442\u043E\u0440", "\u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442", "\u0440\u0435\u043C\u043E\u043D\u0442", "diy", "tools", "woodwork"],
      label: t("\u043C\u0430\u0439\u0441\u0442\u043E\u0440\u0435\u043D\u0435", "DIY"),
      ideas: [idea(t("\u041C\u0443\u043B\u0442\u0438\u0442\u0443\u043B", "Multi-tool"), 35, "practical", "department_store", t("\u043C\u0443\u043B\u0442\u0438\u0442\u0443\u043B", "multitool"))]
    },
    {
      stems: ["\u0442\u0430\u043D\u0446", "dance", "dancing"],
      label: t("\u0442\u0430\u043D\u0446\u0438", "dancing"),
      ideas: [idea(t("\u041F\u0440\u043E\u0431\u043D\u0438 \u0443\u0440\u043E\u0446\u0438 \u043F\u043E \u0442\u0430\u043D\u0446\u0438", "Trial dance lessons"), 30, "experience", "gift", t("\u0443\u0440\u043E\u0446\u0438 \u043F\u043E \u0442\u0430\u043D\u0446\u0438", "dance lessons"))]
    }
  ];
  const GENERIC = [
    idea(t("\u0412\u0430\u0443\u0447\u0435\u0440 \u0437\u0430 \u043F\u0440\u0435\u0436\u0438\u0432\u044F\u0432\u0430\u043D\u0435", "Experience voucher"), 0.9, "experience", "gift", t("\u0432\u0430\u0443\u0447\u0435\u0440 \u0437\u0430 \u043F\u0440\u0435\u0436\u0438\u0432\u044F\u0432\u0430\u043D\u0435", "experience voucher")),
    idea(t("\u0422\u0435\u0440\u043C\u043E\u0447\u0430\u0448\u0430 \u0441 \u043B\u0438\u0447\u043D\u043E \u043F\u043E\u0441\u043B\u0430\u043D\u0438\u0435", "Personalised travel mug"), 0.3, "personal", "houseware", t("\u0442\u0435\u0440\u043C\u043E\u0447\u0430\u0448\u0430 \u0441 \u043D\u0430\u0434\u043F\u0438\u0441", "personalised travel mug")),
    idea(t("\u041D\u0430\u0441\u0442\u043E\u043B\u043D\u0430 \u0438\u0433\u0440\u0430 \u0437\u0430 \u043A\u043E\u043C\u043F\u0430\u043D\u0438\u044F", "Party board game"), 0.6, "fun", "games", t("\u043D\u0430\u0441\u0442\u043E\u043B\u043D\u0430 \u0438\u0433\u0440\u0430", "board game"))
  ];
  function words(text) {
    return text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  }
  function matches(stem, word) {
    return stem.endsWith("$") ? word === stem.slice(0, -1) : word.startsWith(stem);
  }
  function findTopics(text) {
    const list = words(text);
    const found = [];
    for (const topic of TOPICS) {
      const at = list.findIndex((w) => topic.stems.some((s) => matches(s, w)));
      if (at >= 0) found.push({ topic, at });
    }
    return found.sort((a, b) => a.at - b.at).map((f) => f.topic);
  }
  function demoIdeas(person, language, avoid = []) {
    var _a, _b;
    const topics = findTopics(`${(_a = person.hobbies) != null ? _a : ""} ${(_b = person.description) != null ? _b : ""}`);
    const budget = person.budgetEur;
    const skip = new Set(avoid.map((a) => a.toLowerCase()));
    const fits = (i) => (budget === void 0 || i.price <= budget) && !skip.has(i.title[language].toLowerCase());
    const ideas = [];
    const queues = topics.map((topic) => ({ topic, left: topic.ideas.filter(fits) }));
    while (ideas.length < 8 && queues.some((q) => q.left.length)) {
      for (const q of queues) {
        const next = q.left.shift();
        if (!next || ideas.length >= 8) continue;
        ideas.push({
          title: next.title[language],
          reason: language === "bg" ? `\u0421\u043F\u043E\u043C\u0435\u043D\u0430\u0445\u0442\u0435, \u0447\u0435 \u0441\u0435 \u0438\u043D\u0442\u0435\u0440\u0435\u0441\u0443\u0432\u0430 \u043E\u0442 ${q.topic.label.bg}.` : `You mentioned they are into ${q.topic.label.en}.`,
          estimatedPriceEur: next.price,
          category: next.category,
          storeType: next.storeType,
          searchQuery: next.search[language]
        });
      }
    }
    const base = budget != null ? budget : 50;
    for (const g of GENERIC) {
      if (ideas.length >= 4 || skip.has(g.title[language].toLowerCase())) break;
      ideas.push({
        title: g.title[language],
        reason: language === "bg" ? "\u041E\u0431\u0449 \u043F\u043E\u0434\u0430\u0440\u044A\u043A, \u043A\u043E\u0439\u0442\u043E \u043F\u0430\u0441\u0432\u0430 \u043D\u0430 \u043F\u043E\u0432\u0435\u0447\u0435\u0442\u043E \u0445\u043E\u0440\u0430." : "A general gift that suits most people.",
        estimatedPriceEur: Math.max(5, Math.round(base * g.price)),
        category: g.category,
        storeType: g.storeType,
        searchQuery: g.search[language]
      });
    }
    return { ideas, interests: topics.map((tp) => tp.label[language]) };
  }
  return __toCommonJS(demoIdeas_exports);
})();
