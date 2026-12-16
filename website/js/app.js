/*
 * The website: every screen of the gift app, drawn with plain HTML strings.
 * Pages use the address after "#" (for example #/person/abc), so the browser's
 * Back button works and nothing needs a web server.
 */
(function () {
  "use strict";

  var data = Core.load();
  /** Things that only matter while the page is open (loading flags, errors, nearby stores). */
  var ui = { loading: {}, error: {}, demo: {}, stores: {}, storesLoading: {}, storesError: {}, form: null, secret: null };

  function commit() {
    Core.save(data);
    render();
  }

  // ---------- Small helpers ----------

  function esc(v) {
    return String(v === undefined || v === null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  var ICONS = {
    chevron: '<path d="M9 6l6 6-6 6"/>',
    back: '<path d="M15 6l-6 6 6 6"/>',
    open: '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    bookmark: '<path d="M6 4h12v16l-6-4-6 4z"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    gift: '<rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9"/><path d="M12 8v13"/><path d="M12 8S10.5 3 8 4s0 4 4 4zm0 0s1.5-5 4-4 0 4-4 4z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    shuffle: '<path d="M16 3h5v5"/><path d="M4 20L21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/>',
  };
  function icon(name, cls) {
    return '<svg class="icon ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[name] + "</svg>";
  }

  /** Bulgarian embroidery (шевица): a row of cross-stitch diamonds, as in the app. */
  function embroidery(count, size, color, accent) {
    var MOTIF = ["...X...", "..X.X..", ".X.X.X.", "X.XXX.X", ".X.X.X.", "..X.X..", "...X..."];
    var SPACER = ["...", ".X.", "X.X", ".X.", "..."];
    var unit = 7 + 2 + 3 + 2; // motif, gap, spacer, gap
    var w = count * unit - 7;
    var rects = "";
    for (var i = 0; i < count; i++) {
      var ox = i * unit;
      MOTIF.forEach(function (row, y) {
        for (var x = 0; x < row.length; x++) {
          if (row[x] !== "X") continue;
          var fill = accent && x === 3 && y === 3 ? accent : color;
          rects += '<rect x="' + (ox + x) + '" y="' + y + '" width="1" height="1" fill="' + fill + '"/>';
        }
      });
      if (i < count - 1) {
        SPACER.forEach(function (row, y) {
          for (var x = 0; x < row.length; x++) {
            if (row[x] === "X") rects += '<rect x="' + (ox + 9 + x) + '" y="' + (y + 1) + '" width="1" height="1" fill="' + color + '"/>';
          }
        });
      }
    }
    return (
      '<svg class="embroidery" aria-hidden="true" viewBox="0 0 ' + w + ' 7" width="' + w * size + '" height="' + 7 * size +
      '" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges">' + rects + "</svg>"
    );
  }

  function card(inner, cls) {
    return '<section class="card ' + (cls || "") + '">' + inner + "</section>";
  }
  function button(label, action, opts) {
    opts = opts || {};
    var attrs = ' data-action="' + action + '"';
    if (opts.arg !== undefined) attrs += ' data-arg="' + esc(opts.arg) + '"';
    if (opts.arg2 !== undefined) attrs += ' data-arg2="' + esc(opts.arg2) + '"';
    if (opts.disabled) attrs += " disabled";
    return (
      '<button type="' + (opts.submit ? "submit" : "button") + '" class="btn ' + (opts.variant || "primary") + '"' + attrs + ">" +
      (opts.busy ? '<span class="spinner"></span>' : opts.icon ? icon(opts.icon) : "") +
      "<span>" + esc(label) + "</span></button>"
    );
  }
  function chip(label, action, opts) {
    opts = opts || {};
    return (
      '<button type="button" class="chip' + (opts.active ? " active" : "") + '" data-action="' + action + '"' +
      (opts.arg !== undefined ? ' data-arg="' + esc(opts.arg) + '"' : "") +
      (opts.disabled ? " disabled" : "") + ">" + esc(label) + "</button>"
    );
  }
  function field(label, name, opts) {
    opts = opts || {};
    var value = esc(opts.value);
    var input = opts.multiline
      ? '<textarea name="' + name + '" id="f-' + name + '" rows="5" placeholder="' + esc(opts.placeholder) + '">' + value + "</textarea>"
      : '<input name="' + name + '" id="f-' + name + '" value="' + value + '" placeholder="' + esc(opts.placeholder) + '"' +
        (opts.inputmode ? ' inputmode="' + opts.inputmode + '"' : "") + (opts.type ? ' type="' + opts.type + '"' : "") + ' autocomplete="off">';
    return '<label class="field"><span class="label">' + esc(label) + "</span>" + input + "</label>";
  }
  function errorBox(message, retryAction, arg) {
    return (
      '<div class="error-box" role="alert"><p>' + esc(message) + "</p>" +
      (retryAction ? button("Опитай пак", retryAction, { variant: "secondary", arg: arg }) : "") + "</div>"
    );
  }
  function notice(text) {
    return '<div class="notice">' + text + "</div>";
  }
  function empty(title, text) {
    return '<div class="empty">' + icon("gift", "empty-icon") + "<h3>" + esc(title) + "</h3><p>" + esc(text) + "</p></div>";
  }
  function thinking(text) {
    return '<div class="thinking"><span class="spinner dark"></span><span>' + esc(text || "Мислим за подаръци…") + "</span></div>";
  }
  function giftCount(n) {
    return n === 0 ? "още няма подаръци" : n === 1 ? "1 подарък" : n + " подаръка";
  }

  var DEMO_NOTICE =
    "Това са примерни идеи от готов списък, подбрани по думите в описанието. За истински AI идеи добавете API ключ в <a href=\"#/settings\">Настройки</a>.";

  /** "във Варна", "в София": Bulgarian uses "във" before в and ф. */
  function inCity(name) {
    return (/^[вфВФ]/.test(name) ? "във " : "в ") + name;
  }

  /** "2026-12-20" -> "20 декември 2026". Older free-text dates are shown as typed. */
  function formatDate(value) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
    if (!m) return value || "";
    var months = ["януари", "февруари", "март", "април", "май", "юни", "юли", "август", "септември", "октомври", "ноември", "декември"];
    return Number(m[3]) + " " + months[Number(m[2]) - 1] + " " + m[1] + " г.";
  }

  function todayIso() {
    var d = new Date();
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  // ---------- Routing ----------

  function route() {
    var parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
    return parts;
  }
  function go(path) {
    location.hash = path;
  }

  var root = document.getElementById("app");
  var titleEl = document.getElementById("page-title");
  var backEl = document.getElementById("back");

  function render() {
    var r = route();
    var page;
    if (r[0] === "new") page = newPersonPage();
    else if (r[0] === "person" && r[1]) page = personPage(r[1]);
    else if (r[0] === "settings") page = settingsPage();
    else if (r[0] === "ideas") page = browsePage(r[1], r[2]);
    else if (r[0] === "class" && r[1] === "new") page = newClassPage();
    else if (r[0] === "class" && r[1]) page = classPage(r[1]);
    else if (r[0] === "class") page = classesPage();
    else page = homePage();

    titleEl.textContent = page.title;
    document.title = page.title === "Коледни подаръци" ? page.title : page.title + " · Коледни подаръци";
    backEl.hidden = !page.back;
    backEl.setAttribute("href", page.back || "#/");
    // Keep what the person typed when the page redraws (e.g. after voice input).
    var focusedId = document.activeElement && document.activeElement.id;
    document.body.classList.toggle("wide", r[0] === "ideas");
    root.innerHTML = page.html;
    if (focusedId) {
      var again = document.getElementById(focusedId);
      if (again && again.focus) again.focus();
    }
    if (page.after) page.after();
  }

  // ---------- Home ----------

  function homePage() {
    var c = Core.christmasCountdown();
    var s = Core.summarize(data);
    var html = "";

    html +=
      '<div class="hero">' + embroidery(8, 3, "#E7C068", "#E04A55") + '<div class="hero-inner">' +
      '<p class="hero-label">' + (c.isChristmas ? "Днес е Бъдни вечер" : c.days === 1 ? "До Бъдни вечер остава" : "До Бъдни вечер остават") + "</p>" +
      (c.isChristmas
        ? '<p class="merry">Весела Коледа!</p>'
        : '<div class="count"><span class="days">' + c.days + '</span><span><span class="unit">' + (c.days === 1 ? "ден" : "дни") +
          '</span><span class="rest">' + c.hours + " ч " + c.minutes + " мин</span></span></div>") +
      "</div>" + embroidery(8, 3, "#E7C068", "#E04A55") + "</div>";

    html += card(
      '<div class="row"><h2>Бюджет</h2><a href="#/settings" class="link">Промени</a></div>' +
        "<p>Похарчени: " + Core.formatEur(s.spent) + (s.budget !== undefined ? " от " + Core.formatEur(s.budget) : "") + "</p>" +
        '<p class="small">Планирани (с идеите): ' + Core.formatEur(s.planned) + "</p>" +
        (s.remaining !== undefined
          ? '<p class="' + (s.overBudget ? "warn" : "ok") + ' strong">' +
            (s.overBudget ? "Над бюджета с " + Core.formatEur(-s.remaining) : "Остават " + Core.formatEur(s.remaining)) + "</p>"
          : "") +
        (s.peopleWithoutGift > 0 ? '<p class="small">Още без купен подарък: ' + s.peopleWithoutGift + "</p>" : ""),
    );

    html += card(
      '<a class="row card-link" href="#/ideas/40"><h2>Идеи по бюджет</h2>' + icon("chevron", "muted") + "</a>" +
        '<p class="small">Не знаете какво да подарите? Изберете сума и интереси и вижте готови идеи с няколко български магазина за всяка.</p>' +
        '<div class="wrap">' + [10, 20, 40, 60].map(function (b) { return chip("до " + b + " €", "goto", { arg: "#/ideas/" + b }); }).join("") + "</div>",
      "festive",
    );

    html += card(
      '<a class="row card-link" href="#/class"><h2>Таен Дядо Коледа в класа</h2>' + icon("chevron", "muted") + "</a>" +
        '<p class="small">' +
        (data.classes.length
          ? "Вашите класове: " + esc(data.classes.map(function (k) { return k.name; }).join(", "))
          : "Създайте клас, въведете имената, натиснете „Тегли“ и всеки поглежда сам на кого подарява. Всичко става на този компютър.") +
        "</p>" +
        '<div class="wrap">' + chip("Създай клас", "goto", { arg: "#/class/new" }) + "</div>",
      "accent",
    );

    html += '<h2 class="section">Хора</h2>';
    if (!data.people.length) {
      html += empty("Още няма никого в списъка", "Добавете първия човек, на когото искате да подарите нещо. Опишете го и ще получите идеи за подаръци.");
    }
    data.people.forEach(function (p) {
      var meta = [
        Core.headcount(p) > 1 ? "група от " + Core.headcount(p) + " души" + (p.budgetEur !== undefined ? ", по " + Core.formatEur(p.budgetEur) : "") : "",
        p.relationship || "",
        p.age !== undefined ? p.age + " г." : "",
      ].filter(Boolean).join(" · ") || "—";
      html +=
        '<a class="card person-row" href="#/person/' + encodeURIComponent(p.id) + '"><div class="row"><h3>' + esc(p.name) + "</h3>" +
        '<span class="small' + (Core.isPersonOverBudget(p) ? " warn" : "") + '">' + Core.formatEur(Core.personSpent(p)) +
        (p.budgetEur !== undefined ? " / " + Core.formatEur(Core.personBudget(p)) : "") + "</span></div>" +
        '<p class="small">' + esc(meta) + " · " + giftCount(p.gifts.length) + "</p></a>";
    });
    html += button("Добави човек или група", "goto", { arg: "#/new", icon: "plus" });

    return { title: "Коледни подаръци", html: html };
  }

  // ---------- New person ----------

  function blankForm() {
    return { isGroup: false, personality: {}, values: {} };
  }

  function newPersonPage() {
    if (!ui.form) ui.form = blankForm();
    var f = ui.form;
    var v = f.values;
    var html = '<form id="person-form" novalidate>';

    html += card(
      '<div class="wrap">' + chip("Един човек", "form-group", { arg: "0", active: !f.isGroup }) +
        chip("Група (напр. клас)", "form-group", { arg: "1", active: f.isGroup }) + "</div>" +
        field(f.isGroup ? "Име на групата *" : "Име *", "name", { value: v.name, placeholder: f.isGroup ? "напр. 11Б клас" : "напр. Татко" }) +
        (f.isGroup ? field("Колко души? *", "groupSize", { value: v.groupSize, inputmode: "numeric", placeholder: "напр. 26" }) : "") +
        field(f.isGroup ? "Възраст (приблизително)" : "Възраст", "age", { value: v.age, inputmode: "numeric", placeholder: f.isGroup ? "напр. 17" : "напр. 62" }) +
        field("Какъв ви е?", "relationship", { value: v.relationship, placeholder: f.isGroup ? "моят клас, колегите…" : "баща, приятелка, колега…" }) +
        field(f.isGroup ? "Бюджет на човек (€)" : "Бюджет за този човек (€)", "budget", { value: v.budget, inputmode: "decimal", placeholder: "напр. 20" }) +
        (f.isGroup
          ? '<p class="small">Всеки в групата получава еднакъв подарък в рамките на този бюджет. Искате всеки да тегли име и да подарява тайно? <a href="#/class/new" class="link">Създайте клас за Таен Дядо Коледа</a>.</p>'
          : ""),
    );

    html += '<h2 class="section">Характер</h2>';
    html += card(
      Core.PERSONALITY_SLIDERS.map(function (s) {
        var cur = f.personality[s.key];
        var dots = [1, 2, 3, 4, 5].map(function (n) {
          return '<button type="button" class="dot' + (cur === n ? " active" : "") + '" data-action="form-scale" data-arg="' + s.key +
            '" data-arg2="' + n + '" aria-label="' + esc(s.left + " – " + s.right + ": " + n) + '" aria-pressed="' + (cur === n) + '"></button>';
        }).join("");
        return '<div class="scale"><span>' + esc(s.left) + '</span><div class="dots">' + dots + "</div><span>" + esc(s.right) + "</span></div>";
      }).join(""),
    );

    html += '<h2 class="section">Интереси</h2>';
    html += card(
      field("Хобита и интереси", "hobbies", { value: v.hobbies, placeholder: "риболов, стари филми, готвене…" }) +
        field("Какво вече има / не харесва", "alreadyHas", { value: v.alreadyHas, placeholder: "има всички книги на…, мрази дрънкулки" }),
    );

    html += '<h2 class="section">Или го опишете със свои думи</h2>';
    html += card(
      voiceButton("description") +
        field("Описание", "description", {
          value: v.description,
          multiline: true,
          placeholder: "Татко е на 62, обича риболова и старите български филми, не обича излишни вещи…",
        }) +
        '<p class="small">Всичко се пази само в този браузър. Описанието се изпраща към AI само ако сте добавили API ключ.</p>',
    );

    if (f.error) html += errorBox(f.error);
    html += button("Запази и покажи идеи", "save-person", { submit: true });
    html += "</form>";

    return {
      title: "Нов човек",
      back: "#/",
      html: html,
      after: function () {
        var form = document.getElementById("person-form");
        form.addEventListener("input", function (e) {
          if (e.target.name) f.values[e.target.name] = e.target.value;
        });
        form.addEventListener("submit", function (e) {
          e.preventDefault();
          savePerson();
        });
      },
    };
  }

  function savePerson() {
    var f = ui.form;
    var v = f.values;
    var name = (v.name || "").trim();
    var fail = function (msg) { f.error = msg; render(); };
    if (!name) return fail("Въведете поне име.");
    var age = Core.parseNumber(v.age);
    if ((v.age || "").trim() && (age === undefined || age < 0 || age > 120)) return fail("Възрастта трябва да е число между 0 и 120.");
    var budget = Core.parseNumber(v.budget);
    if ((v.budget || "").trim() && (budget === undefined || budget <= 0)) return fail("Бюджетът трябва да е положително число.");
    var size = Core.parseNumber(v.groupSize);
    if (f.isGroup && (size === undefined || !Number.isInteger(size) || size < 2 || size > 500)) return fail("Въведете колко души има в групата (поне 2).");

    var person = {
      id: Core.newId(),
      name: name,
      age: age,
      relationship: (v.relationship || "").trim() || undefined,
      budgetEur: budget,
      groupSize: f.isGroup ? size : undefined,
      hobbies: (v.hobbies || "").trim() || undefined,
      alreadyHas: (v.alreadyHas || "").trim() || undefined,
      description: (v.description || "").trim() || undefined,
      personality: f.personality,
      gifts: [],
      createdAt: Date.now(),
    };
    data.people.push(person);
    Core.save(data);
    ui.form = null;
    go("#/person/" + encodeURIComponent(person.id));
    loadIdeas(person.id);
  }

  // ---------- Voice input (Web Speech API, Bulgarian) ----------

  var Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  var listening = null;

  function voiceButton(fieldName) {
    if (!Recognition) return "";
    var on = listening && listening.field === fieldName;
    return (
      '<button type="button" class="btn secondary voice' + (on ? " on" : "") + '" data-action="voice" data-arg="' + fieldName + '">' +
      icon("mic") + "<span>" + (on ? "Слушам… натиснете, за да спрете" : "Кажете го с глас") + "</span></button>"
    );
  }

  function toggleVoice(fieldName) {
    if (listening) {
      listening.rec.stop();
      return;
    }
    var rec = new Recognition();
    rec.lang = "bg-BG";
    rec.continuous = true;
    rec.interimResults = false;
    var start = (ui.form.values[fieldName] || "").trim();
    var heard = "";
    rec.onresult = function (e) {
      for (var i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) heard += (heard ? " " : "") + e.results[i][0].transcript.trim();
      }
      ui.form.values[fieldName] = (start ? start + " " : "") + heard;
      render();
    };
    rec.onerror = function (e) {
      if (e.error === "not-allowed") ui.form.error = "Браузърът не позволи микрофона. Разрешете го от иконката до адреса.";
    };
    rec.onend = function () {
      listening = null;
      render();
    };
    listening = { field: fieldName, rec: rec };
    rec.start();
    render();
  }

  // ---------- Person ----------

  function findPerson(id) {
    return data.people.filter(function (p) { return p.id === id; })[0];
  }

  async function loadIdeas(id, refine) {
    var p = findPerson(id);
    if (!p) return;
    ui.loading[id] = true;
    ui.error[id] = null;
    ui.lastRefine = refine;
    render();
    try {
      var avoid = refine && p.suggestions ? p.suggestions.map(function (s) { return s.title; }) : undefined;
      var result = await AI.suggest(p, { refine: refine, avoid: avoid });
      p.profile = result.profile;
      p.suggestions = result.suggestions;
      ui.demo[id] = result.demo;
      Core.save(data);
    } catch (e) {
      ui.error[id] = e && e.message ? e.message : "Неуспешно зареждане на идеи.";
    } finally {
      ui.loading[id] = false;
      render();
    }
  }

  function suggestionCard(s, key, saveAction, saved, ownerId, extra, compact) {
    var stores = ui.stores[key];
    var shops = Core.shopsFor(s.searchQuery, s.storeType);
    var compare = Core.priceCompareLink(s.searchQuery);
    var google = Core.googleShoppingLink(s.searchQuery);
    var shopRow = function (l, highlight) {
      return '<a class="shop' + (highlight ? " highlight" : "") + '" href="' + esc(l.url) + '" target="_blank" rel="noopener noreferrer"><span><strong>' +
        esc(l.name) + '</strong><span class="small">' + esc(l.note) + "</span></span>" + icon("open", "muted") + "</a>";
    };
    var storesHtml;
    if (!stores) {
      storesHtml = button(AI.city(data.city).id === "here" ? "Магазини наблизо" : "Магазини " + inCity(AI.city(data.city).name), "stores", { variant: "secondary", arg: key, arg2: s.storeType, busy: ui.storesLoading[key], disabled: ui.storesLoading[key] });
    } else if (!stores.length) {
      storesHtml = '<p class="small">Няма намерени подходящи магазини ' + (AI.city(data.city).id === "here" ? "в радиус 3 км" : esc(inCity(AI.city(data.city).name))) + ". Опитайте онлайн магазините отгоре.</p>";
    } else {
      var here = AI.city(data.city).id === "here";
      storesHtml = '<p class="label">' + (here ? "Магазини наблизо" : "Магазини " + esc(inCity(AI.city(data.city).name))) + "</p>" + stores.slice(0, 6).map(function (st) {
        return '<div class="store"><p>' + esc(st.name) + " · " + (st.distanceM < 1000 ? st.distanceM + " м" : (st.distanceM / 1000).toFixed(1) + " км") + (here ? "" : " от центъра") + "</p>" +
          (st.address || st.openingHours ? '<p class="small">' + esc([st.address, st.openingHours].filter(Boolean).join(" · ")) + "</p>" : "") +
          '<a class="link" href="' + esc(st.directionsUrl) + '" target="_blank" rel="noopener noreferrer">Упътване</a></div>';
      }).join("");
    }
    return card(
      '<div class="row top"><h3>' + esc(s.title) + '</h3><span class="price">около ' + Core.formatEur(s.estimatedPriceEur) + "</span></div>" +
        '<p class="small">' + esc(Core.CATEGORY_LABEL[s.category] || s.category) + "</p>" +
        "<p>" + esc(s.reason) + "</p>" +
        (compact
          ? '<details class="more-shops where"><summary>Къде да го купя · ' + (shops.main.length + shops.backup.length + 2) + " места</summary>"
          : '<p class="label gap">Къде да го купя онлайн</p>') +
        shops.main.map(function (l) { return shopRow(l, false); }).join("") + shopRow(compare, true) +
        (compact ? "" : '<details class="more-shops"><summary>Още ' + (shops.backup.length + 1) + " места, ако го няма</summary>") +
        shops.backup.map(function (l) { return shopRow(l, false); }).join("") + shopRow(google, false) + "</details>" +
        (Core.onlineMayArriveLate() ? '<p class="small warn">Поръчка онлайн може да не пристигне до Коледа. Вижте магазините наблизо.</p>' : "") +
        storesHtml +
        (ui.storesError[key] ? errorBox(ui.storesError[key]) : "") +
        (saveAction
          ? button(saved ? "Запазен в списъка" : "Запази в списъка", saveAction, { icon: saved ? "check" : "bookmark", arg: ownerId, arg2: key, disabled: saved })
          : "") +
        (extra || ""),
    );
  }

  // ---------- Gift ideas by budget ----------

  var BUDGETS = [10, 20, 30, 40, 60, 100];

  function browsePage(budgetText, topicText) {
    var budget = Core.parseNumber(budgetText) || 40;
    var topic = topicText === undefined ? -1 : Number(topicText);
    var topics = Catalogue.GROUPS;
    var html = "";
    html += card(
      "<h2>Идеи за подарък по бюджет</h2>" +
        '<p class="small">Изберете колко искате да дадете и от какво се интересува човекът. Всяка идея има няколко български магазина, за да има къде другаде да погледнете, ако някъде я няма.</p>' +
        '<p class="label gap">До колко евро</p><div class="wrap">' +
        BUDGETS.map(function (b) { return chip("до " + b + " €", "goto", { arg: "#/ideas/" + b + (topic >= 0 ? "/" + topic : ""), active: b === budget }); }).join("") +
        "</div>" +
        '<form id="custom-budget" class="custom-budget"><label for="f-custom">Своя сума</label>' +
        '<input id="f-custom" inputmode="decimal" autocomplete="off" placeholder="напр. 25" value="' + (BUDGETS.indexOf(budget) < 0 ? esc(budget) : "") + '">' +
        '<span class="muted">€</span>' + button("Покажи", "noop", { variant: "secondary", submit: true }) + "</form>" +
        '<p class="label gap">Вид подарък</p><div class="wrap">' +
        chip("Всички", "goto", { arg: "#/ideas/" + budget, active: topic < 0 }) +
        topics.map(function (t, i) { return chip(t.label, "goto", { arg: "#/ideas/" + budget + "/" + i, active: i === topic }); }).join("") +
        "</div>",
      "festive",
    );

    var list = [];
    topics.forEach(function (t, ti) {
      if (topic >= 0 && ti !== topic) return;
      t.ideas.forEach(function (idea, ii) {
        if (idea.price > budget) return;
        list.push({
          key: "browse:" + ti + ":" + ii,
          s: {
            title: idea.title,
            reason: idea.note,
            estimatedPriceEur: idea.price,
            category: idea.category,
            storeType: idea.storeType,
            searchQuery: idea.search,
          },
        });
      });
    });
    list.sort(function (a, b) { return b.s.estimatedPriceEur - a.s.estimatedPriceEur; });

    html += '<h2 class="section">' + list.length + (list.length === 1 ? " идея" : " идеи") + " до " + Core.formatEur(budget) + "</h2>";
    if (!list.length) html += empty("Няма идеи в този бюджет", "Изберете по-голям бюджет или „Всички“.");
    html += '<div class="grid">';
    list.forEach(function (item) {
      var extra = data.people.length
        ? '<label class="save-to"><span class="label">Запази за</span><select data-save-to="' + esc(item.key) + '"><option value="">изберете човек…</option>' +
          data.people.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.name) + "</option>"; }).join("") + "</select></label>"
        : "";
      html += suggestionCard(item.s, item.key, null, false, null, extra, true);
    });
    html += "</div>";
    html += notice("Това е готов списък. За идеи точно за определен човек го <a href=\"#/new\">добавете в „Хора“</a> и опишете какво обича.");

    return {
      title: "Идеи по бюджет",
      back: "#/",
      html: html,
      after: function () {
        document.getElementById("custom-budget").addEventListener("submit", function (e) {
          e.preventDefault();
          var n = Core.parseNumber(document.getElementById("f-custom").value);
          if (n === undefined || n < 1 || n > 10000) return flash("Въведете сума в евро, напр. 25.");
          go("#/ideas/" + Math.round(n * 100) / 100 + (topic >= 0 ? "/" + topic : ""));
        });
        root.querySelectorAll("select[data-save-to]").forEach(function (sel) {
          sel.addEventListener("change", function () {
            var p = findPerson(sel.value);
            if (!p) return;
            var item = list.filter(function (x) { return x.key === sel.getAttribute("data-save-to"); })[0];
            if (!p.gifts.some(function (g) { return g.title === item.s.title; })) {
              p.gifts.push({ id: Core.newId(), title: item.s.title, priceEur: item.s.estimatedPriceEur, status: "idea", storeType: item.s.storeType, searchQuery: item.s.searchQuery });
              Core.save(data);
            }
            flash("„" + item.s.title + "“ е в списъка на " + p.name + ".");
            sel.value = "";
          });
        });
      },
    };
  }

  function personPage(id) {
    var p = findPerson(id);
    if (!p) {
      return { title: "Не е намерен", back: "#/", html: empty("Този човек не е намерен", "Може да е бил изтрит.") + button("Към началото", "goto", { arg: "#/" }) };
    }
    var n = Core.headcount(p);
    var loading = ui.loading[id];
    var html = "";

    html += card(
      "<p>Похарчени: " + Core.formatEur(Core.personSpent(p)) + (p.budgetEur !== undefined ? " от " + Core.formatEur(Core.personBudget(p)) : "") + "</p>" +
        (n > 1 ? '<p class="small">Група от ' + n + " души" + (p.budgetEur !== undefined ? ", по " + Core.formatEur(p.budgetEur) + " на човек" : "") + ". Цената на всеки подарък се брои за всички.</p>" : "") +
        '<p class="small">Планирани (с идеите): ' + Core.formatEur(Core.personPlanned(p)) + "</p>" +
        (Core.isPersonOverBudget(p) ? '<p class="warn strong">Над бюджета!</p>' : ""),
    );

    html += '<h2 class="section">Списък с подаръци</h2>';
    if (!p.gifts.length) html += empty("Списъкът е празен", "Натиснете „Запази в списъка“ при идея, която ви харесва.");
    p.gifts.forEach(function (g) {
      html += card(
        '<div class="row top"><h3>' + esc(g.title) + "</h3><span>" + Core.formatEur(g.priceEur) + (n > 1 ? " × " + n : "") + "</span></div>" +
          '<div class="row">' +
          chip(Core.STATUS_LABEL[g.status] + " → " + Core.STATUS_LABEL[Core.NEXT_STATUS[g.status]], "gift-status", { arg: g.id, active: g.status !== "idea" }) +
          '<button type="button" class="text-btn warn" data-action="gift-remove" data-arg="' + esc(g.id) + '">Махни</button></div>',
      );
    });

    if (p.profile) {
      var pr = p.profile;
      html += '<h2 class="section">Профил</h2>';
      html += card(
        "<p>" + esc(pr.summary) + "</p>" +
          (pr.traits.length ? '<p class="small">Черти: ' + esc(pr.traits.join(", ")) + "</p>" : "") +
          (pr.interests.length ? '<p class="small">Интереси: ' + esc(pr.interests.join(", ")) + "</p>" : "") +
          (pr.dislikes.length ? '<p class="small">Не харесва: ' + esc(pr.dislikes.join(", ")) + "</p>" : "") +
          '<p class="small">Стил на подаръка: ' + esc(pr.giftStyle) + "</p>",
      );
    }

    html += '<h2 class="section">Идеи за подаръци</h2>';
    if (ui.demo[id] || (p.suggestions && !AI.hasKey())) html += notice(DEMO_NOTICE);
    if (ui.error[id] && !loading) html += errorBox(ui.error[id], "ideas-retry", id);
    if (loading) html += thinking();
    if (!p.suggestions && !loading && !ui.error[id]) html += button("Покажи идеи", "ideas", { arg: id });
    if (p.suggestions && !p.suggestions.length && !loading) html += empty("Няма идеи този път", "Опитайте „Нови идеи“ или добавете още информация за човека.");
    if (!loading && p.suggestions) {
      p.suggestions.forEach(function (s, i) {
        var saved = p.gifts.some(function (g) { return g.title === s.title; });
        html += suggestionCard(s, id + ":" + i, "save-gift", saved, id);
      });
    }
    if (p.suggestions) {
      html += '<p class="label gap">Искате други идеи?</p><div class="wrap">' +
        Core.REFINE_OPTIONS.map(function (o) { return chip(o.label, "refine", { arg: o.value, disabled: loading }); }).join("") + "</div>";
      html += button("Нови идеи", "refine", { variant: "secondary", arg: "Suggest different ideas.", disabled: loading });
    }
    html += '<div class="spacer"></div>' + button("Изтрий човека", "person-remove", { variant: "danger", arg: id });

    return { title: p.name, back: "#/", html: html };
  }

  // ---------- Settings ----------

  function settingsPage() {
    var key = AI.getKey();
    var html = "";
    html += '<form id="settings-form">';
    html += card(
      "<h2>Общ бюджет</h2>" +
        field("Колко искате да похарчите общо (€)", "total", { value: data.totalBudgetEur, inputmode: "decimal", placeholder: "напр. 300" }) +
        button("Запази бюджета", "save-budget", { variant: "secondary" }),
    );
    html += card(
      "<h2>AI идеи</h2>" +
        '<p class="small">Без ключ сайтът показва примерни идеи от готов списък. С ключ от Anthropic идеите се пишат от Claude за всеки човек. Ключът стои само в този браузър и се праща единствено до api.anthropic.com.</p>' +
        '<p class="small">Ключ се взима от <a class="link" href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener noreferrer">console.anthropic.com</a> (започва със sk-ant-).</p>' +
        field("API ключ", "apikey", { value: key, placeholder: "sk-ant-…", type: "password" }) +
        '<div class="wrap">' + button("Запази ключа", "save-key", { variant: "secondary" }) +
        (key ? button("Махни ключа", "remove-key", { variant: "danger" }) : "") + "</div>" +
        '<p class="small strong ' + (key ? "ok" : "") + '">' + (key ? "Истински AI идеи са включени." : "Сега: примерни идеи (демо).") + "</p>",
    );
    html += "</form>";
    html += card(
      "<h2>Град за магазините</h2>" +
        '<p class="small">Бутонът „Магазини в…“ търси истински магазини в избрания град, без да пита за местоположение.</p>' +
        '<select id="city-select" aria-label="Град">' +
        AI.CITIES.map(function (c) {
          return '<option value="' + c.id + '"' + (AI.city(data.city).id === c.id ? " selected" : "") + ">" + esc(c.name) + "</option>";
        }).join("") + "</select>",
    );
    html += card(
      "<h2>Сняг</h2>" +
        '<label class="toggle"><input type="checkbox" id="snow-toggle"' + (data.snowOff ? "" : " checked") + "> Падащ сняг</label>",
    );
    html += card(
      "<h2>Данни</h2>" +
        '<p class="small">Всичко е записано в този браузър на този компютър. Свалете копие, за да го пренесете на друг компютър.</p>' +
        '<div class="wrap">' + button("Свали копие", "export", { variant: "secondary" }) +
        '<label class="btn secondary file-btn"><input type="file" id="import-file" accept="application/json,.json" hidden><span>Зареди копие</span></label></div>' +
        '<div class="spacer"></div>' + button("Изтрий всичко", "reset", { variant: "danger" }),
    );
    return {
      title: "Настройки",
      back: "#/",
      html: html,
      after: function () {
        document.getElementById("settings-form").addEventListener("submit", function (e) { e.preventDefault(); });
        document.getElementById("snow-toggle").addEventListener("change", function (e) {
          data.snowOff = !e.target.checked;
          Snow.set(!data.snowOff);
          commit();
        });
        document.getElementById("import-file").addEventListener("change", importFile);
        document.getElementById("city-select").addEventListener("change", function (e) {
          data.city = e.target.value;
          ui.stores = {};
          commit();
          flash(AI.city(data.city).id === "here" ? "Магазините ще се търсят около вас." : "Магазините ще се търсят " + inCity(AI.city(data.city).name) + ".");
        });
      },
    };
  }

  function importFile(e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    file.text().then(function (text) {
      try {
        var loaded = JSON.parse(text);
        if (!loaded || !Array.isArray(loaded.people)) throw new Error("bad");
        if (!confirm("Да заменим ли сегашните данни с тези от файла?")) return;
        loaded.classes = loaded.classes || [];
        data = loaded;
        commit();
        flash("Копието е заредено.");
      } catch (err) {
        flash("Файлът не е копие от този сайт.");
      }
    });
  }

  function flash(text) {
    var el = document.getElementById("toast");
    el.textContent = text;
    el.hidden = false;
    clearTimeout(flash.t);
    flash.t = setTimeout(function () { el.hidden = true; }, 2600);
  }

  // ---------- Class Secret Santa (one computer) ----------

  function findClass(id) {
    return data.classes.filter(function (c) { return c.id === id; })[0];
  }
  function member(k, id) {
    return k.members.filter(function (m) { return m.id === id; })[0];
  }

  function classesPage() {
    var html = "";
    html += card(
      "<h2>Как работи</h2>" +
        '<ol class="steps"><li>Създайте клас, задайте лимит за подаръка и въведете имената.</li>' +
        "<li>По желание всеки попълва кратка карта „Какво харесвам“.</li>" +
        "<li>Натиснете „Тегли“. Всеки идва до компютъра, натиска името си и вижда само на кого подарява, с идеи до лимита.</li>" +
        "<li>На размяната натиснете „Покажи всички двойки“.</li></ol>",
    );
    if (!data.classes.length) html += empty("Още няма класове", "Създайте първия клас.");
    data.classes.forEach(function (k) {
      html += '<a class="card person-row" href="#/class/' + encodeURIComponent(k.id) + '"><div class="row"><h3>' + esc(k.name) + "</h3>" + icon("chevron", "muted") + "</div>" +
        '<p class="small">' + k.members.length + " ученици · до " + Core.formatEur(k.priceLimitEur) + " · " +
        (k.revealedAt ? "разкрито" : k.drawnAt ? "изтеглено" : "чака теглене") + "</p></a>";
    });
    html += button("Създай клас", "goto", { arg: "#/class/new", icon: "plus" });
    return { title: "Таен Дядо Коледа", back: "#/", html: html };
  }

  function newClassPage() {
    var f = ui.classForm || (ui.classForm = { values: {} });
    var v = f.values;
    var html = '<form id="class-form" novalidate>';
    html += card(
      field("Име на класа *", "name", { value: v.name, placeholder: "напр. 11Б клас" }) +
        field("Лимит за подаръка (€) *", "limit", { value: v.limit, inputmode: "decimal", placeholder: "напр. 15" }) +
        '<label class="field"><span class="label">Дата на размяната</span><input type="date" name="date" id="f-date" min="' + todayIso() + '" value="' + esc(v.date) + '"></label>' +
        "",
    );
    html += '<h2 class="section">Участници</h2>';
    html += card(
      nameRowsHtml((f.names && f.names.length ? f.names : ["", "", ""]).map(function (n) { return { name: n }; })) +
        '<p class="small">Напишете име и натиснете Enter, за да минете на следващото. Можете да поставите и цял списък наведнъж (копиран от Excel или от чата на класа). Нужни са поне ' +
        Core.MIN_MEMBERS + " души.</p>",
    );
    if (f.error) html += errorBox(f.error);
    html += button("Създай класа", "save-class", { submit: true }) + "</form>";
    return {
      title: "Нов клас",
      back: "#/class",
      html: html,
      after: function () {
        var form = document.getElementById("class-form");
        form.addEventListener("input", function (e) { if (e.target.name) v[e.target.name] = e.target.value; });
        form.addEventListener("submit", function (e) { e.preventDefault(); saveClass(); });
        setupNameRows(document.getElementById("name-rows"), function () {
          f.names = readNameRows(document.getElementById("name-rows")).map(function (r) { return r.name; });
        });
      },
    };
  }

  // ---------- Name rows: one box per person, like a sign-up list ----------

  function nameRowHtml(row, index) {
    var extra = "";
    if (row.id && row.withCard) {
      extra = '<button type="button" class="text-btn row-card" data-action="likes-edit" data-arg="' + esc(row.id) + '">' +
        (row.hasLikes ? icon("check") + "Карта" : "Карта") + "</button>";
    }
    return (
      '<div class="name-row" data-id="' + esc(row.id || "") + '"><span class="num">' + (index + 1) + "</span>" +
      '<input class="name-input" id="nr-' + index + '" value="' + esc(row.name) + '" placeholder="Име и инициал, напр. Мария И." autocomplete="off" aria-label="Участник ' + (index + 1) + '">' +
      extra +
      '<button type="button" class="row-remove" aria-label="Махни участника"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'
    );
  }

  function nameRowsHtml(rows) {
    // Always end with one empty row to type the next name in.
    if (!rows.length || rows[rows.length - 1].name) rows = rows.concat([{ name: "" }]);
    return (
      '<div class="name-rows" id="name-rows">' + rows.map(nameRowHtml).join("") + "</div>" +
      '<div class="row name-rows-foot"><button type="button" class="text-btn" id="add-row">+ Добави участник</button><span class="small" id="name-count"></span></div>'
    );
  }

  function readNameRows(container) {
    return Array.prototype.map.call(container.querySelectorAll(".name-row"), function (el) {
      return { el: el, id: el.getAttribute("data-id") || "", name: el.querySelector(".name-input").value.trim() };
    }).filter(function (r) { return r.name; });
  }

  function duplicateName(names) {
    var seen = {};
    for (var i = 0; i < names.length; i++) {
      var key = names[i].toLocaleLowerCase();
      if (seen[key]) return names[i];
      seen[key] = true;
    }
    return null;
  }

  /** Makes the name list behave like a sign-up sheet. `onChange` runs after every edit. */
  function setupNameRows(container, onChange) {
    var count = document.getElementById("name-count");

    function refresh() {
      var rows = container.querySelectorAll(".name-row");
      var seen = {};
      var filled = 0;
      var dup = false;
      Array.prototype.forEach.call(rows, function (el, i) {
        el.querySelector(".num").textContent = i + 1;
        var input = el.querySelector(".name-input");
        input.id = "nr-" + i;
        input.setAttribute("aria-label", "Участник " + (i + 1));
        var key = input.value.trim().toLocaleLowerCase();
        el.classList.toggle("dup", Boolean(key && seen[key]));
        if (key && seen[key]) dup = true;
        if (key) { seen[key] = true; filled++; }
      });
      count.textContent = dup
        ? "Едно име е написано два пъти"
        : filled + (filled === 1 ? " участник" : " участници") + (filled < Core.MIN_MEMBERS ? " · нужни са поне " + Core.MIN_MEMBERS : "");
      count.classList.toggle("warn", dup);
    }

    function addRow(after, name) {
      var holder = document.createElement("div");
      holder.innerHTML = nameRowHtml({ name: name || "" }, 0);
      var row = holder.firstChild;
      if (after && after.nextSibling) container.insertBefore(row, after.nextSibling);
      else container.appendChild(row);
      return row;
    }

    function ensureEmptyLast() {
      var last = container.lastElementChild;
      if (!last || last.querySelector(".name-input").value.trim()) addRow(null);
    }

    function changed() {
      ensureEmptyLast();
      refresh();
      onChange();
    }

    container.addEventListener("input", function () { changed(); });

    container.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" || !e.target.classList.contains("name-input")) return;
      e.preventDefault();
      var row = e.target.closest(".name-row");
      if (!e.target.value.trim()) return;
      var next = row.nextElementSibling || addRow(row);
      changed();
      next.querySelector(".name-input").focus();
    });

    container.addEventListener("paste", function (e) {
      if (!e.target.classList.contains("name-input")) return;
      var text = (e.clipboardData || window.clipboardData).getData("text");
      var names = text.split(/\r?\n|\t|,|;/).map(function (n) { return n.trim(); }).filter(Boolean);
      if (names.length < 2) return;
      e.preventDefault();
      var row = e.target.closest(".name-row");
      var input = e.target;
      if (input.value.trim()) {
        row = addRow(row, names.shift());
      } else {
        input.value = names.shift();
      }
      names.forEach(function (n) { row = addRow(row, n); });
      changed();
      var last = container.lastElementChild.querySelector(".name-input");
      last.focus();
    });

    container.addEventListener("click", function (e) {
      var btn = e.target.closest(".row-remove");
      if (!btn) return;
      var row = btn.closest(".name-row");
      if (container.querySelectorAll(".name-row").length > 1) row.remove();
      else row.querySelector(".name-input").value = "";
      changed();
    });

    document.getElementById("add-row").addEventListener("click", function () {
      ensureEmptyLast();
      container.lastElementChild.querySelector(".name-input").focus();
    });

    refresh();
  }

  function saveClass() {
    var f = ui.classForm;
    var v = f.values;
    var fail = function (msg) { f.error = msg; render(); };
    var name = (v.name || "").trim();
    if (!name) return fail("Въведете име на класа.");
    var limit = Core.parseNumber(v.limit);
    if (limit === undefined || limit < 1 || limit > 1000) return fail("Лимитът трябва да е число между 1 и 1000 €.");
    var names = readNameRows(document.getElementById("name-rows")).map(function (r) { return r.name; });
    if (duplicateName(names)) return fail("Името „" + duplicateName(names) + "“ е написано два пъти. Добавете инициал на фамилията.");
    if (names.length < Core.MIN_MEMBERS) return fail("Въведете поне " + Core.MIN_MEMBERS + " имена.");
    var k = {
      id: Core.newId(),
      name: name,
      priceLimitEur: limit,
      exchangeDate: (v.date || "").trim() || undefined,
      members: names.map(function (n) { return { id: Core.newId(), name: n }; }),
      assignments: {},
      createdAt: Date.now(),
    };
    data.classes.push(k);
    ui.classForm = null;
    Core.save(data);
    go("#/class/" + encodeURIComponent(k.id));
  }

  function likesText(l) {
    if (!l) return "";
    return [
      l.age ? "Възраст: " + l.age : "",
      l.hobbies ? "Харесва: " + l.hobbies : "",
      l.wishes ? "Би искал(а): " + l.wishes : "",
      l.dislikes ? "Не иска: " + l.dislikes : "",
    ].filter(Boolean).map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("");
  }

  function exclusionsHtml(k) {
    var name = function (id) { var m = member(k, id); return m ? m.name : "?"; };
    var list = (k.exclusions || []).map(function (p, i) {
      return '<div class="member excl"><span><strong>' + esc(name(p[0])) + '</strong> и <strong>' + esc(name(p[1])) + "</strong>" +
        '<span class="small">няма да се изтеглят един друг</span></span>' +
        '<button type="button" class="text-btn warn" data-action="exclusion-remove" data-arg="' + i + '">Махни</button></div>';
    }).join("");
    var options = '<option value="">изберете…</option>' + k.members.map(function (m) {
      return '<option value="' + esc(m.id) + '">' + esc(m.name) + "</option>";
    }).join("");
    return (
      '<p class="small">По желание. Например брат и сестра или най-добри приятели, които и без това си подаряват.</p>' +
      list +
      '<div class="exclusion-add"><select id="ex-a" aria-label="Първи ученик">' + options + '</select><span class="muted">и</span>' +
      '<select id="ex-b" aria-label="Втори ученик">' + options + "</select>" +
      button("Добави", "exclusion-add", { variant: "secondary" }) + "</div>"
    );
  }

  function classPage(id) {
    var k = findClass(id);
    if (!k) return { title: "Не е намерен", back: "#/class", html: empty("Класът не е намерен", "Може да е бил изтрит.") };

    // A student is looking at their own match: show only that, full screen.
    if (ui.secret && ui.secret.classId === id) return secretPage(k);

    var drawn = Boolean(k.drawnAt);
    var html = "";
    html += card(
      '<div class="row"><h2>' + esc(k.name) + "</h2></div>" +
        "<p>Лимит за подаръка: <strong>" + Core.formatEur(k.priceLimitEur) + "</strong>" + (k.exchangeDate ? " · размяна: " + esc(formatDate(k.exchangeDate)) : "") + "</p>" +
        (!k.revealedAt
          ? '<label class="date-edit"><span class="small">Дата на размяната</span><input type="date" id="class-date" min="' + todayIso() + '" value="' + esc(/^\d{4}-\d{2}-\d{2}$/.test(k.exchangeDate || "") ? k.exchangeDate : "") + '"></label>'
          : "") +
        '<p class="small">' + k.members.length + " ученици · " + (k.revealedAt ? "двойките са разкрити" : drawn ? "тегленето е направено" : "още не е теглено") + "</p>",
    );

    if (!drawn) {
      html += '<h2 class="section">Ученици</h2>';
      if (ui.editLikes && ui.editLikes.classId === id) {
        html += likesForm(k, member(k, ui.editLikes.memberId));
      }
      html += card(
        nameRowsHtml(k.members.map(function (m) { return { id: m.id, name: m.name, withCard: true, hasLikes: Boolean(m.likes) }; })) +
          '<p class="small">С бутона „Карта“ записвате какво харесва ученикът. Който го изтегли, ще види това заедно с идеи за подарък до лимита.</p>',
      );
      html += '<h2 class="section">Кой не може да тегли кого</h2>';
      html += card('<div id="exclusions">' + exclusionsHtml(k) + "</div>");
      if (ui.classError) html += errorBox(ui.classError);
      html += button("Тегли", "draw", { arg: id, icon: "shuffle", disabled: k.members.length < Core.MIN_MEMBERS });
      if (k.members.length < Core.MIN_MEMBERS) html += '<p class="small center">Нужни са поне ' + Core.MIN_MEMBERS + " ученици.</p>";
    } else {
      html += '<h2 class="section">Кой на кого подарява</h2>';
      if (!k.revealedAt) {
        html += notice("Всеки идва до компютъра сам, натиска името си и вижда само на кого подарява. После натиска „Скрий“ за следващия.");
        html += '<div class="names">' + k.members.map(function (m) {
          var seen = k.seen && k.seen[m.id];
          return '<button type="button" class="name-btn' + (seen ? " seen" : "") + '" data-action="secret-open" data-arg="' + esc(m.id) + '">' +
            (seen ? icon("check") : icon("eye")) + "<span>" + esc(m.name) + "</span></button>";
        }).join("") + "</div>";
        var seenCount = k.members.filter(function (m) { return k.seen && k.seen[m.id]; }).length;
        html += '<p class="small center">Видели: ' + seenCount + " от " + k.members.length + "</p>";
        html += button("Покажи всички двойки (на размяната)", "reveal", { variant: "secondary", arg: id });
      } else {
        html += card(
          k.members.map(function (m) {
            var to = member(k, k.assignments[m.id]);
            return '<div class="pair"><strong>' + esc(m.name) + '</strong><span class="muted">подарява на</span><strong>' + esc(to ? to.name : "?") + "</strong></div>";
          }).join(""),
        );
      }
      html += button("Тегли наново", "redraw", { variant: "secondary", arg: id });
    }
    html += '<div class="spacer"></div>' + button("Изтрий класа", "class-remove", { variant: "danger", arg: id });

    return {
      title: k.name,
      back: "#/class",
      html: html,
      after: function () {
        var dateEl = document.getElementById("class-date");
        if (dateEl) {
          dateEl.addEventListener("change", function () {
            k.exchangeDate = dateEl.value || undefined;
            commit();
          });
        }
        var rowsEl = document.getElementById("name-rows");
        if (rowsEl) {
          setupNameRows(rowsEl, function () {
            // Keep the class in the same order as the boxes; new names become new students.
            var byId = {};
            k.members.forEach(function (m) { byId[m.id] = m; });
            k.members = readNameRows(rowsEl).map(function (r) {
              var m = r.id && byId[r.id];
              if (m) {
                m.name = r.name;
                return m;
              }
              m = { id: Core.newId(), name: r.name };
              r.el.setAttribute("data-id", m.id);
              var holder = document.createElement("div");
              holder.innerHTML = '<button type="button" class="text-btn row-card" data-action="likes-edit" data-arg="' + esc(m.id) + '">Карта</button>';
              r.el.insertBefore(holder.firstChild, r.el.querySelector(".row-remove"));
              return m;
            });
            var ids = {};
            k.members.forEach(function (m) { ids[m.id] = true; });
            k.exclusions = (k.exclusions || []).filter(function (p) { return ids[p[0]] && ids[p[1]]; });
            Core.save(data);
            document.getElementById("exclusions").innerHTML = exclusionsHtml(k);
            var drawBtn = root.querySelector('[data-action="draw"]');
            if (drawBtn) drawBtn.disabled = k.members.length < Core.MIN_MEMBERS;
          });
        }
        var lf = document.getElementById("likes-form");
        if (lf) {
          lf.addEventListener("submit", function (e) {
            e.preventDefault();
            var m = member(k, ui.editLikes.memberId);
            var el = lf.elements;
            var age = Core.parseNumber(el.age.value);
            var likes = {
              age: age !== undefined && age >= 3 && age <= 120 ? Math.round(age) : undefined,
              hobbies: el.hobbies.value.trim() || undefined,
              wishes: el.wishes.value.trim() || undefined,
              dislikes: el.dislikes.value.trim() || undefined,
            };
            m.likes = likes.age || likes.hobbies || likes.wishes || likes.dislikes ? likes : undefined;
            ui.editLikes = null;
            commit();
          });
        }
      },
    };
  }

  function likesForm(k, m) {
    var l = (m && m.likes) || {};
    return card(
      '<form id="likes-form"><h3>Какво харесва ' + esc(m.name) + "</h3>" +
        field("Възраст", "age", { value: l.age, inputmode: "numeric", placeholder: "напр. 16" }) +
        field("Хобита и интереси", "hobbies", { value: l.hobbies, placeholder: "футбол, рисуване, аниме…" }) +
        field("Какво би искал(а)", "wishes", { value: l.wishes, placeholder: "нещо за стаята, сладко…" }) +
        field("Какво не иска", "dislikes", { value: l.dislikes, placeholder: "парфюми, чаши…" }) +
        '<div class="wrap">' + button("Запази картата", "noop", { submit: true }) + button("Откажи", "likes-cancel", { variant: "secondary" }) + "</div></form>",
      "accent",
    );
  }

  /** What one student sees: only their own match, with gift ideas within the limit. */
  function secretPage(k) {
    var me = member(k, ui.secret.memberId);
    if (!ui.secret.confirmed) {
      return {
        title: k.name,
        html:
          card(
            '<h2 class="center">Само ' + esc(me.name) + " ли гледа екрана?</h2>" +
              '<p class="center small">Следващият екран е таен. Другите да не гледат.</p>' +
              button("Да, аз съм " + me.name, "secret-confirm") + button("Назад", "secret-close", { variant: "secondary" }),
            "secret",
          ),
      };
    }
    var to = member(k, k.assignments[me.id]);
    var key = "class:" + k.id + ":" + me.id;
    var ideas = ui.secret.ideas;
    var html = card(
      '<p class="center hero-label">' + esc(me.name) + ", ти подаряваш на</p>" +
        '<p class="center match">' + esc(to.name) + "</p>" +
        '<p class="center small">До ' + Core.formatEur(k.priceLimitEur) + (k.exchangeDate ? " · размяна: " + esc(formatDate(k.exchangeDate)) : "") + "</p>" +
        (to.likes ? '<div class="likes">' + likesText(to.likes) + "</div>" : '<p class="center small">' + esc(to.name) + " не е попълнил(а) карта „Какво харесвам“.</p>"),
      "secret",
    );
    if (ui.secret.error) html += errorBox(ui.secret.error, "secret-ideas");
    if (ui.secret.loading) html += thinking();
    else if (!ideas) html += button("Идеи за подарък до " + Core.formatEur(k.priceLimitEur), "secret-ideas", { variant: "secondary" });
    else {
      if (ui.secret.demo) html += notice(DEMO_NOTICE);
      ideas.forEach(function (s, i) { html += suggestionCard(s, key + ":" + i); });
    }
    html += button("Скрий – готов(а) съм", "secret-close", { icon: "check" });
    return { title: "Таен Дядо Коледа", html: html };
  }

  async function secretIdeas() {
    var k = findClass(ui.secret.classId);
    var to = member(k, k.assignments[ui.secret.memberId]);
    var l = to.likes || {};
    ui.secret.loading = true;
    ui.secret.error = null;
    render();
    try {
      var result = await AI.suggest(
        {
          name: to.name,
          age: l.age,
          relationship: "съученик от класа (Таен Дядо Коледа)",
          hobbies: l.hobbies,
          description: l.wishes ? "Какво би искал(а): " + l.wishes : undefined,
          alreadyHas: l.dislikes,
          budgetEur: k.priceLimitEur,
        },
        {},
      );
      if (!ui.secret) return;
      ui.secret.ideas = result.suggestions.filter(function (s) { return s.estimatedPriceEur <= k.priceLimitEur; });
      ui.secret.demo = result.demo;
    } catch (e) {
      if (ui.secret) ui.secret.error = e && e.message ? e.message : "Неуспешно зареждане на идеи.";
    } finally {
      if (ui.secret) ui.secret.loading = false;
      render();
    }
  }

  // ---------- Clicks ----------

  var actions = {
    goto: function (arg) { go(arg); },
    noop: function () {},
    "form-group": function (arg) { ui.form.isGroup = arg === "1"; render(); },
    "form-scale": function (key, n) {
      var cur = ui.form.personality[key];
      ui.form.personality[key] = cur === Number(n) ? undefined : Number(n);
      render();
    },
    voice: function (arg) { toggleVoice(arg); },
    ideas: function (id) { loadIdeas(id); },
    "ideas-retry": function (id) { loadIdeas(id, ui.lastRefine); },
    refine: function (value) { loadIdeas(route()[1], value); },
    "save-gift": function (personId, key) {
      var p = findPerson(personId);
      var s = p.suggestions[Number(key.split(":").pop())];
      p.gifts.push({ id: Core.newId(), title: s.title, priceEur: s.estimatedPriceEur, status: "idea", reason: s.reason, storeType: s.storeType, searchQuery: s.searchQuery });
      commit();
    },
    "gift-status": function (giftId) {
      var p = findPerson(route()[1]);
      p.gifts.forEach(function (g) { if (g.id === giftId) g.status = Core.NEXT_STATUS[g.status]; });
      commit();
    },
    "gift-remove": function (giftId) {
      var p = findPerson(route()[1]);
      var g = p.gifts.filter(function (x) { return x.id === giftId; })[0];
      if (!confirm("Да махнем ли „" + g.title + "“ от списъка?")) return;
      p.gifts = p.gifts.filter(function (x) { return x.id !== giftId; });
      commit();
    },
    "person-remove": function (id) {
      var p = findPerson(id);
      if (!confirm("Да изтрием ли " + p.name + " и всички подаръци за него/нея?")) return;
      data.people = data.people.filter(function (x) { return x.id !== id; });
      Core.save(data);
      go("#/");
    },
    stores: async function (key, storeType) {
      ui.storesLoading[key] = true;
      ui.storesError[key] = null;
      render();
      try {
        ui.stores[key] = await AI.nearbyStores(storeType, data.city);
      } catch (e) {
        ui.storesError[key] = e.message;
      } finally {
        ui.storesLoading[key] = false;
        render();
      }
    },
    "save-budget": function () {
      var input = document.getElementById("f-total");
      var t = input.value.trim();
      var n = Core.parseNumber(t);
      if (t && (n === undefined || n < 0)) return flash("Бюджетът трябва да е положително число.");
      data.totalBudgetEur = t ? n : undefined;
      commit();
      flash("Бюджетът е запазен.");
    },
    "save-key": function () {
      var k = document.getElementById("f-apikey").value.trim();
      if (k && !/^sk-ant-/.test(k)) return flash("Ключът трябва да започва със sk-ant-.");
      AI.setKey(k);
      render();
      flash(k ? "Ключът е запазен." : "Ключът е махнат.");
    },
    "remove-key": function () { AI.setKey(""); render(); flash("Ключът е махнат."); },
    export: function () {
      var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "koledni-podaraci-" + new Date().toISOString().slice(0, 10) + ".json";
      document.body.appendChild(a);
      a.click();
      a.remove();
    },
    reset: function () {
      if (!confirm("Да изтрием ли всички хора, подаръци и класове от този браузър?")) return;
      data = { people: [], classes: [] };
      commit();
      flash("Всичко е изтрито.");
    },
    "save-class": function () {},
    "likes-edit": function (memberId) { ui.editLikes = { classId: route()[1], memberId: memberId }; render(); window.scrollTo(0, 0); },
    "likes-cancel": function () { ui.editLikes = null; render(); },
    "exclusion-add": function () {
      var k = findClass(route()[1]);
      var a = document.getElementById("ex-a").value;
      var b = document.getElementById("ex-b").value;
      if (!a || !b) return flash("Изберете двама ученици.");
      if (a === b) return flash("Изберете двама различни ученици.");
      k.exclusions = k.exclusions || [];
      var exists = k.exclusions.some(function (p) { return (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a); });
      if (!exists) k.exclusions.push([a, b]);
      commit();
    },
    "exclusion-remove": function (i) {
      var k = findClass(route()[1]);
      k.exclusions.splice(Number(i), 1);
      commit();
    },
    "member-remove": function (memberId) {
      var k = findClass(route()[1]);
      k.members = k.members.filter(function (m) { return m.id !== memberId; });
      commit();
    },
    draw: function (id) {
      var k = findClass(id);
      if (k.members.length < Core.MIN_MEMBERS) return;
      var dup = duplicateName(k.members.map(function (m) { return m.name; }));
      ui.classError = null;
      if (dup) {
        ui.classError = "Името „" + dup + "“ е написано два пъти. Добавете инициал на фамилията.";
        return render();
      }
      try {
        k.assignments = Core.drawPairs(k.members.map(function (m) { return m.id; }), undefined, k.exclusions);
      } catch (e) {
        ui.classError = e.message;
        return render();
      }
      k.drawnAt = Date.now();
      k.seen = {};
      k.revealedAt = undefined;
      ui.editLikes = null;
      commit();
    },
    redraw: function (id) {
      if (!confirm("Тегленето ще започне отначало и всички ще трябва да погледнат пак. Продължаваме ли?")) return;
      var k = findClass(id);
      k.assignments = {};
      k.drawnAt = undefined;
      k.revealedAt = undefined;
      k.seen = {};
      commit();
    },
    reveal: function (id) {
      if (!confirm("Всички двойки ще се покажат на екрана. Сега ли е размяната?")) return;
      findClass(id).revealedAt = Date.now();
      commit();
    },
    "class-remove": function (id) {
      var k = findClass(id);
      if (!confirm("Да изтрием ли клас „" + k.name + "“?")) return;
      data.classes = data.classes.filter(function (c) { return c.id !== id; });
      Core.save(data);
      go("#/class");
    },
    "secret-open": function (memberId) { ui.secret = { classId: route()[1], memberId: memberId }; render(); window.scrollTo(0, 0); },
    "secret-confirm": function () {
      ui.secret.confirmed = true;
      var k = findClass(ui.secret.classId);
      k.seen = k.seen || {};
      k.seen[ui.secret.memberId] = true;
      commit();
    },
    "secret-ideas": function () { secretIdeas(); },
    "secret-close": function () {
      if (ui.secret) {
        Object.keys(ui.stores).forEach(function (key) { if (key.indexOf("class:") === 0) delete ui.stores[key]; });
      }
      ui.secret = null;
      render();
      window.scrollTo(0, 0);
    },
  };

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-action]");
    if (!el || el.disabled) return;
    var fn = actions[el.getAttribute("data-action")];
    if (!fn) return;
    if (el.type !== "submit") e.preventDefault();
    fn(el.getAttribute("data-arg"), el.getAttribute("data-arg2"));
  });

  window.addEventListener("hashchange", function () {
    // Leaving a class page always hides a student's secret screen.
    if (ui.secret && route()[1] !== ui.secret.classId) ui.secret = null;
    if (route()[0] !== "new" && listening) listening.rec.stop();
    render();
    window.scrollTo(0, 0);
  });

  // Keep the countdown fresh.
  setInterval(function () { if (!route()[0]) render(); }, 30000);

  Snow.set(!data.snowOff);
  render();
})();
