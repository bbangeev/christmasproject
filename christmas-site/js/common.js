/* =====================================================================
   Коледно броене: общ код за всички страници
   ---------------------------------------------------------------------
   Тук е всичко, което се повтаря: горно меню, мобилно меню, футър с
   брояч, сняг, музика, иконки, запазване в localStorage, малки помощници.
   Кодът е на ES5 (var, function), за да върви и на стари версии на Chrome.
   Всяка страница има <body data-page="...">, по което се маркира менюто.
   ===================================================================== */
(function (window, document) {
  'use strict';

  var XM = {};

  /* ---------------------------------------------------------------
     Страници в менюто (един източник за горното меню, мобилното и футъра)
     --------------------------------------------------------------- */
  XM.pages = [
    { id: 'index', href: 'index.html', title: 'Начало', icon: 'home' },
    { id: 'advent', href: 'advent.html', title: 'Адвент календар', icon: 'calendar' },
    { id: 'letter', href: 'letter.html', title: 'Писмо', icon: 'letter' },
    { id: 'gifts', href: 'gifts.html', title: 'Подаръци', icon: 'gift' },
    { id: 'secret-santa', href: 'secret-santa.html', title: 'Таен Дядо Коледа', icon: 'hat' },
    { id: 'traditions', href: 'traditions.html', title: 'Традиции', icon: 'globe' },
    { id: 'recipes', href: 'recipes.html', title: 'Рецепти', icon: 'pot' },
    { id: 'games', href: 'games.html', title: 'Игри', icon: 'star' },
    { id: 'checklist', href: 'checklist.html', title: 'Подготовка', icon: 'checklist' }
  ];

  /* ---------------------------------------------------------------
     SVG иконки (рисувани, без емоджита). 24x24, с линии.
     --------------------------------------------------------------- */
  var P = {
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 14h2v2H8z"/>',
    letter: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    gift: '<rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M2 9h20v-3H2zM12 6v15"/><path d="M12 6C10 2 6 2 6.5 4.5S12 6 12 6zM12 6c2-4 6-4 5.5-1.5S12 6 12 6z"/>',
    hat: '<path d="M4 18c2-8 6-13 12-12 1.5.3 2.5 1.6 2.5 3"/><circle cx="19" cy="11" r="2"/><rect x="2" y="17" width="16" height="4" rx="2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    pot: '<path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M2 10h20M9 6c0-1 1-1 1-2M13 6c0-1 1-1 1-2"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    checklist: '<path d="M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17"/><path d="M11 6h9M11 12h9M11 18h9"/>',
    snow: '<path d="M12 2v20M4.2 6.5l15.6 9M4.2 17.5l15.6-9"/><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5M3 10l3.4 1L5.5 7.6M21 14l-3.4-1 .9 3.4M3 14l3.4-1-.9 3.4M21 10l-3.4 1 .9-3.4"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    heart: '<path d="M12 20s-7-4.4-9-9a4.8 4.8 0 0 1 9-3 4.8 4.8 0 0 1 9 3c-2 4.6-9 9-9 9z"/>',
    heartFill: '<path fill="currentColor" d="M12 20s-7-4.4-9-9a4.8 4.8 0 0 1 9-3 4.8 4.8 0 0 1 9 3c-2 4.6-9 9-9 9z"/>',
    shuffle: '<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
    print: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
    pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M3 3l18 18M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a10 10 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c.5-4 3.5-6 7-6s6.5 2 7 6"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.6.2 4.5 2 5 5"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
    chevronRight: '<path d="M9 5l7 7-7 7"/>',
    chevronLeft: '<path d="M15 5l-7 7 7 7"/>',
    chevronDown: '<path d="M5 9l7 7 7-7"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    tree: '<path d="M12 2l5 7h-3l5 7h-4l3 4H6l3-4H5l5-7H7z"/><path d="M12 20v2"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4c0 3 2 4 4 4M16 6h4c0 3-2 4-4 4M12 13v4M8 21h8M9 17h6v4H9z"/>',
    lightbulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    hand: '<path d="M7 12V5.5a1.5 1.5 0 0 1 3 0V11M10 10V4a1.5 1.5 0 0 1 3 0v6M13 10V5a1.5 1.5 0 0 1 3 0v6M16 11V8a1.5 1.5 0 0 1 3 0v6c0 4-3 7-7 7-3 0-4.5-1.4-6-4l-2.3-4a1.5 1.5 0 0 1 2.5-1.6L7 13"/>',
    quote: '<path d="M9 7H5v6h4v-2c0 2-1 4-3 5M19 7h-4v6h4v-2c0 2-1 4-3 5"/>',
    puzzle: '<path d="M4 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H4v-4a2 2 0 1 0 0-4z"/>',
    question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14M12 17.5v.5"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1.8 2 5.2 2 7 0M9 9.5v.5M15 9.5v.5"/>',
    send: '<path d="M21 3L3 11l7 3 3 7z"/><path d="M10 14l11-11"/>',
    archive: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9M10 13h4"/>',
    wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/><path d="M6 6l9-3 1 3"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    candle: '<path d="M9 10h6v11H9z"/><path d="M12 7c-1.5-1.2-1.5-2.6 0-4 1.5 1.4 1.5 2.8 0 4zM12 7v3"/>',
    wheat: '<path d="M12 22V8"/><path d="M12 8c-2-1-3-3-3-5 2 1 3 3 3 5zM12 8c2-1 3-3 3-5-2 1-3 3-3 5zM12 13c-2.5-.5-4-2.5-4.5-4.5 2.5.5 4 2 4.5 4.5zM12 13c2.5-.5 4-2.5 4.5-4.5-2.5.5-4 2-4.5 4.5zM12 18c-2.5-.5-4-2.5-4.5-4.5 2.5.5 4 2 4.5 4.5zM12 18c2.5-.5 4-2.5 4.5-4.5-2.5.5-4 2-4.5 4.5z"/>',
    bread: '<path d="M4 13c0-4 3.6-7 8-7s8 3 8 7v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M9 10l1 3M12 9v4M15 10l-1 3"/>',
    fire: '<path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-2 2-5 5-5 8 0 4 3 7 7 7z"/>',
    map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    play: '<path d="M7 4l13 8-13 8z"/>',
    pause: '<path d="M7 4h3v16H7zM14 4h3v16h-3z"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="1"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    leaf: '<path d="M5 20c0-9 6-15 15-15 0 9-6 15-15 15z"/><path d="M5 20l8-8"/>',
    cookie: '<path d="M12 3a9 9 0 1 0 9 9 3 3 0 0 1-3-3 3 3 0 0 1-3-3 3 3 0 0 1-3-3z"/><path d="M8 10v.5M9 15v.5M14 15v.5"/>',
    users2: '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2 19c.5-3 3-5 6-5s5.5 2 6 5M10 19c.5-3 3-5 6-5s5.5 2 6 5"/>',
    sleigh: '<path d="M3 15h14c2 0 3-1 3-3V8M3 15c0 2 1 3 3 3h13c1 0 2-1 2-2"/><path d="M5 15V9h7l2 6"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 8.5v.5M15.5 8.5v.5M12 12v.5M8.5 15.5v.5M15.5 15.5v.5"/>',
    medal: '<circle cx="12" cy="15" r="5"/><path d="M9 10L6 3h4l2 4 2-4h4l-3 7"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'
  };

  /** Връща SVG иконка като текст. cls е допълнителен клас. */
  XM.icon = function (name, cls) {
    var body = P[name] || P.star;
    return '<svg class="icon ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  };

  /** Логото: малка елха със звезда. */
  XM.logo = function () {
    return '<svg class="brand-mark" viewBox="0 0 40 40" aria-hidden="true">' +
      '<circle cx="20" cy="20" r="19" fill="#11213f" stroke="#e9b95c" stroke-width="1.5"/>' +
      '<path d="M20 9l6 9h-3.5l5.5 8h-5l4 5H13l4-5h-5l5.5-8H14z" fill="#2f8a61"/>' +
      '<path d="M20 5.5l1.2 2.5 2.7.4-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.4z" fill="#e9b95c"/>' +
      '<rect x="18.5" y="31" width="3" height="3" fill="#8a5a2b"/>' +
      '<circle cx="17" cy="20" r="1.2" fill="#d23b45"/><circle cx="23" cy="24" r="1.2" fill="#e9b95c"/><circle cx="16" cy="27" r="1.2" fill="#f5efe3"/><circle cx="24" cy="28" r="1.2" fill="#d23b45"/>' +
      '</svg>';
  };

  /* ---------------------------------------------------------------
     Малки помощници
     --------------------------------------------------------------- */
  XM.$ = function (sel, root) { return (root || document).querySelector(sel); };
  XM.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /** Слуша събитие върху елементи, които ще бъдат добавени по-късно. */
  XM.on = function (root, type, selector, fn) {
    root.addEventListener(type, function (e) {
      var el = XM.closest(e.target, selector);
      if (el && root.contains(el)) fn.call(el, e, el);
    });
  };

  /** Най-близкият родител, който отговаря на селектора (замества Element.closest). */
  XM.closest = function (el, selector) {
    var matches = Element.prototype.matches || Element.prototype.webkitMatchesSelector || Element.prototype.msMatchesSelector;
    while (el && el.nodeType === 1) {
      if (matches.call(el, selector)) return el;
      el = el.parentNode;
    }
    return null;
  };

  /** Защитава текст, преди да се сложи в HTML. */
  XM.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  XM.pad = function (n) { return n < 10 ? '0' + n : String(n); };
  XM.uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };
  XM.rand = function (n) { return Math.floor(Math.random() * n); };
  XM.pick = function (arr) { return arr[XM.rand(arr.length)]; };
  XM.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /** Разбърква масив (Fisher-Yates) и връща ново копие. */
  XM.shuffle = function (arr) {
    var a = arr.slice(), i, j, t;
    for (i = a.length - 1; i > 0; i--) { j = XM.rand(i + 1); t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };

  /** Копира свойства от src в dst (замества Object.assign). */
  XM.extend = function (dst, src) { for (var k in src) if (src.hasOwnProperty(k)) dst[k] = src[k]; return dst; };

  /** Пари в евро (от 1 януари 2026 България е в еврозоната). */
  XM.money = function (n) {
    var v = Math.round(Number(n) * 100) / 100;
    var s = (v % 1 === 0) ? String(v) : v.toFixed(2).replace('.', ',');
    return s + ' €';
  };

  /** Правилна форма на думата за число: plural(5, 'ден', 'дни'). */
  XM.plural = function (n, one, many) { return n === 1 ? one : many; };

  /** Дата като "24 декември 2026". */
  XM.months = ['януари', 'февруари', 'март', 'април', 'май', 'юни', 'юли', 'август', 'септември', 'октомври', 'ноември', 'декември'];
  XM.formatDate = function (d) {
    if (!(d instanceof Date)) d = new Date(d);
    if (isNaN(d.getTime())) return '';
    return d.getDate() + ' ' + XM.months[d.getMonth()] + ' ' + d.getFullYear();
  };

  /* ---------------------------------------------------------------
     Запазване в localStorage (с проверка, ако браузърът го забранява)
     --------------------------------------------------------------- */
  var PREFIX = 'koleda.';
  var memory = {};
  XM.store = {
    get: function (key, def) {
      try {
        var raw = window.localStorage.getItem(PREFIX + key);
        return raw === null ? def : JSON.parse(raw);
      } catch (e) {
        return memory.hasOwnProperty(key) ? memory[key] : def;
      }
    },
    set: function (key, val) {
      memory[key] = val;
      try { window.localStorage.setItem(PREFIX + key, JSON.stringify(val)); } catch (e) { /* няма място или е забранено */ }
    },
    remove: function (key) {
      delete memory[key];
      try { window.localStorage.removeItem(PREFIX + key); } catch (e) { /* нищо */ }
    }
  };

  /** Обща таблица с рекорди (ползва се от игрите и от началната страница). */
  XM.records = {
    get: function () { return XM.store.get('records', {}); },
    /** Записва резултат. better: 'high' (повече е по-добре) или 'low' (по-малко е по-добре). */
    save: function (game, value, better) {
      var all = XM.records.get();
      var old = all[game];
      var isNew = old == null || (better === 'low' ? value < old.value : value > old.value);
      if (isNew) {
        all[game] = { value: value, date: new Date().toISOString() };
        XM.store.set('records', all);
      }
      return isNew;
    }
  };

  /* ---------------------------------------------------------------
     Дати и брояч
     --------------------------------------------------------------- */
  /** Следващата дата с даден месец и ден (ако днес е тя, връща днешната в 00:00). */
  XM.nextDate = function (month, day, now) {
    now = now || new Date();
    var d = new Date(now.getFullYear(), month, day, 0, 0, 0);
    var endOfDay = new Date(now.getFullYear(), month, day, 23, 59, 59);
    if (endOfDay < now) d = new Date(now.getFullYear() + 1, month, day, 0, 0, 0);
    return d;
  };

  /** Колко остава до target: {total, days, hours, minutes, seconds}. */
  XM.diff = function (target, now) {
    now = now || new Date();
    var ms = Math.max(0, target.getTime() - now.getTime());
    var s = Math.floor(ms / 1000);
    return {
      total: ms,
      days: Math.floor(s / 86400),
      hours: Math.floor((s % 86400) / 3600),
      minutes: Math.floor((s % 3600) / 60),
      seconds: s % 60
    };
  };

  /** Следващата Коледа (25 декември). През целия 25 декември връща днешната. */
  XM.nextChristmas = function (now) { return XM.nextDate(11, 25, now); };

  /** Днешната дата; може да се смени с ?date=2026-12-24 за проба. */
  XM.today = function () {
    var m = /[?&]date=(\d{4})-(\d{2})-(\d{2})/.exec(window.location.search);
    if (m) {
      var real = new Date();
      return new Date(+m[1], +m[2] - 1, +m[3], real.getHours(), real.getMinutes(), real.getSeconds());
    }
    return new Date();
  };

  /* ---------------------------------------------------------------
     Известия, прозорци, конфети
     --------------------------------------------------------------- */
  XM.toast = function (msg, icon) {
    var box = XM.$('.toast-box');
    if (!box) { box = document.createElement('div'); box.className = 'toast-box'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    var t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = XM.icon(icon || 'check') + '<span>' + XM.esc(msg) + '</span>';
    box.appendChild(t);
    setTimeout(function () { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; }, 2400);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2800);
  };

  /** Отваря прозорец. html е съдържанието. Връща функция за затваряне. */
  XM.modal = function (html, opts) {
    opts = opts || {};
    var back = document.createElement('div');
    back.className = 'modal-back';
    back.innerHTML = '<div class="modal ' + (opts.wide ? 'modal-wide' : '') + '" role="dialog" aria-modal="true">' +
      '<button class="btn btn-ghost btn-icon modal-close" aria-label="Затвори">' + XM.icon('close') + '</button>' + html + '</div>';
    document.body.appendChild(back);
    document.body.style.overflow = 'hidden';
    function close() {
      if (!back.parentNode) return;
      back.parentNode.removeChild(back);
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
      if (opts.onClose) opts.onClose();
    }
    function onKey(e) { if (e.keyCode === 27) close(); }
    back.addEventListener('click', function (e) { if (e.target === back || XM.closest(e.target, '.modal-close')) close(); });
    document.addEventListener('keydown', onKey);
    var focusable = XM.$('.modal input, .modal button:not(.modal-close)', back);
    if (focusable) focusable.focus();
    return { close: close, el: XM.$('.modal', back) };
  };

  /** Конфети: малко на брой парченца, за да не тежи на слаби компютри. */
  XM.confetti = function (count) {
    count = count || 80;
    var colors = ['#d23b45', '#e9b95c', '#2f8a61', '#f5efe3', '#5cc493'];
    var start = Date.now(), pieces = [], i;
    for (i = 0; i < count; i++) {
      var el = document.createElement('div');
      el.className = 'confetti-piece';
      el.style.background = colors[i % colors.length];
      el.style.left = (Math.random() * 100) + 'vw';
      if (i % 3 === 0) el.style.borderRadius = '50%';
      document.body.appendChild(el);
      pieces.push({ el: el, x: 0, vy: 2 + Math.random() * 3, vx: (Math.random() - 0.5) * 2, r: Math.random() * 360, vr: (Math.random() - 0.5) * 12, delay: Math.random() * 900, y: -20 });
    }
    function frame() {
      var t = Date.now() - start, alive = false;
      for (var k = 0; k < pieces.length; k++) {
        var p = pieces[k];
        if (t < p.delay) { alive = true; continue; }
        p.y += p.vy; p.x += p.vx + Math.sin((t + k * 100) / 300) * 0.6; p.r += p.vr;
        p.el.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px) rotate(' + p.r + 'deg)';
        if (p.y < window.innerHeight + 30) alive = true;
      }
      if (alive && t < 7000) window.requestAnimationFrame(frame);
      else for (var j = 0; j < pieces.length; j++) if (pieces[j].el.parentNode) pieces[j].el.parentNode.removeChild(pieces[j].el);
    }
    window.requestAnimationFrame(frame);
  };

  /** Сваля картинка от canvas (работи и при отваряне от файл). */
  XM.downloadCanvas = function (canvas, filename) {
    var url = canvas.toDataURL('image/png');
    var a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  };

  /** Пренася текст на редове с дадена ширина (за рисуване в canvas). */
  XM.wrapText = function (ctx, text, maxWidth) {
    var words = String(text).split(/\s+/), lines = [], line = '';
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = words[i]; }
      else line = test;
    }
    if (line) lines.push(line);
    return lines;
  };

  /* ---------------------------------------------------------------
     Горно меню, мобилно меню и футър
     --------------------------------------------------------------- */
  function buildHeader(current) {
    var links = '', mobile = '';
    for (var i = 0; i < XM.pages.length; i++) {
      var p = XM.pages[i], act = p.id === current ? ' class="active" aria-current="page"' : '';
      links += '<a href="' + p.href + '"' + act + '>' + p.title + '</a>';
      mobile += '<a href="' + p.href + '"' + act + '>' + XM.icon(p.icon) + '<span>' + p.title + '</span></a>';
    }
    var header = document.createElement('header');
    header.className = 'site-header no-print';
    header.innerHTML =
      '<div class="header-inner">' +
        '<a class="brand" href="index.html" aria-label="Коледно броене, начало">' + XM.logo() +
          '<span class="brand-name">Коледно <span>броене</span></span></a>' +
        '<nav class="main-nav" aria-label="Основно меню">' + links + '</nav>' +
        '<div class="header-tools">' +
          '<button class="tool-btn" id="snow-toggle" aria-label="Сняг" title="Сняг">' + XM.icon('snow') + '</button>' +
          '<button class="tool-btn" id="music-toggle" aria-label="Коледна музика" title="Коледна музика">' + XM.icon('music') + '</button>' +
          '<button class="tool-btn menu-btn" id="menu-toggle" aria-label="Меню" aria-expanded="false" title="Меню">' + XM.icon('menu') + '</button>' +
        '</div>' +
      '</div>';
    var nav = document.createElement('nav');
    nav.className = 'mobile-nav no-print';
    nav.id = 'mobile-nav';
    nav.setAttribute('aria-label', 'Мобилно меню');
    nav.innerHTML = '<div class="mobile-nav-grid">' + mobile + '</div>';
    document.body.insertBefore(nav, document.body.firstChild);
    document.body.insertBefore(header, document.body.firstChild);

    var btn = XM.$('#menu-toggle');
    btn.addEventListener('click', function () {
      var open = nav.className.indexOf('open') === -1;
      nav.className = 'mobile-nav no-print' + (open ? ' open' : '');
      document.body.className = document.body.className.replace(/\s*menu-open/g, '') + (open ? ' menu-open' : '');
      btn.innerHTML = XM.icon(open ? 'close' : 'menu');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  function buildFooter() {
    var links = '';
    for (var i = 0; i < XM.pages.length; i++) links += '<a href="' + XM.pages[i].href + '">' + XM.pages[i].title + '</a>';
    var f = document.createElement('footer');
    f.className = 'site-footer no-print';
    f.innerHTML =
      '<div class="footer-inner">' +
        '<div class="footer-count">' + XM.icon('tree') + '<div><div class="small muted">До Коледа остават</div><b id="footer-count">...</b></div></div>' +
        '<div class="footer-links">' + links + '</div>' +
        '<div class="footer-note">Коледно броене. Училищен проект. Всичко се пази само на това устройство, в браузъра.</div>' +
      '</div>';
    document.body.appendChild(f);
    var out = XM.$('#footer-count');
    function tick() {
      var now = XM.today(), x = XM.nextChristmas(now);
      if (now.getMonth() === 11 && now.getDate() === 25) { out.textContent = 'Весела Коледа!'; return; }
      var d = XM.diff(x, now);
      out.textContent = d.days + ' ' + XM.plural(d.days, 'ден', 'дни') + ' ' + XM.pad(d.hours) + ':' + XM.pad(d.minutes) + ':' + XM.pad(d.seconds);
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------------------------------------------------------------
     Сняг: един canvas, малко снежинки, спира, когато разделът е скрит
     --------------------------------------------------------------- */
  var snow = { on: false, canvas: null, ctx: null, flakes: [], raf: 0, w: 0, h: 0 };

  function snowResize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    snow.w = window.innerWidth; snow.h = window.innerHeight;
    snow.canvas.width = snow.w * dpr; snow.canvas.height = snow.h * dpr;
    snow.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = Math.round(Math.min(110, Math.max(35, snow.w / 14)));
    while (snow.flakes.length < want) snow.flakes.push(newFlake(true));
    snow.flakes.length = want;
  }
  function newFlake(anywhere) {
    return { x: Math.random() * snow.w, y: anywhere ? Math.random() * snow.h : -10, r: 0.8 + Math.random() * 2.4, s: 0.3 + Math.random() * 0.9, d: Math.random() * Math.PI * 2, o: 0.35 + Math.random() * 0.55 };
  }
  function snowFrame() {
    var c = snow.ctx;
    c.clearRect(0, 0, snow.w, snow.h);
    c.fillStyle = '#ffffff';
    for (var i = 0; i < snow.flakes.length; i++) {
      var f = snow.flakes[i];
      f.y += f.s; f.d += 0.01; f.x += Math.sin(f.d) * 0.35;
      if (f.y > snow.h + 5) { snow.flakes[i] = newFlake(false); continue; }
      c.globalAlpha = f.o;
      c.beginPath(); c.arc(f.x, f.y, f.r, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
    snow.raf = window.requestAnimationFrame(snowFrame);
  }
  function setSnow(on) {
    snow.on = on;
    XM.store.set('snow', on);
    var btn = XM.$('#snow-toggle');
    if (btn) { btn.className = 'tool-btn' + (on ? ' on' : ''); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); btn.title = on ? 'Спри снега' : 'Пусни сняг'; }
    if (on) {
      if (!snow.canvas) {
        snow.canvas = document.createElement('canvas');
        snow.canvas.id = 'snow-canvas';
        snow.canvas.setAttribute('aria-hidden', 'true');
        document.body.insertBefore(snow.canvas, document.body.firstChild);
        snow.ctx = snow.canvas.getContext('2d');
        window.addEventListener('resize', function () { if (snow.on) snowResize(); });
      }
      snow.canvas.style.display = 'block';
      snowResize();
      window.cancelAnimationFrame(snow.raf);
      snow.raf = window.requestAnimationFrame(snowFrame);
    } else if (snow.canvas) {
      window.cancelAnimationFrame(snow.raf);
      snow.canvas.style.display = 'none';
    }
  }
  document.addEventListener('visibilitychange', function () {
    if (!snow.on) return;
    if (document.hidden) window.cancelAnimationFrame(snow.raf);
    else snow.raf = window.requestAnimationFrame(snowFrame);
  });

  /* ---------------------------------------------------------------
     Коледна музика: спряна по подразбиране. Ако е свирела на предишната
     страница, продължава от същото място (ако браузърът позволи).
     --------------------------------------------------------------- */
  var audio = null;
  function musicButton(on) {
    var btn = XM.$('#music-toggle');
    if (!btn) return;
    btn.className = 'tool-btn' + (on ? ' on' : '');
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.title = on ? 'Спри музиката' : 'Пусни коледна музика';
  }
  function getAudio() {
    if (!audio) {
      audio = document.createElement('audio');
      audio.src = 'audio/koleda.mp3';
      audio.loop = true;
      audio.volume = 0.5;
      audio.preload = 'none';
    }
    return audio;
  }
  function playMusic(fromTime) {
    var a = getAudio();
    if (fromTime) { try { a.currentTime = fromTime; } catch (e) { /* нищо */ } }
    var p = a.play();
    musicButton(true);
    sessionStorage.setItem('koleda.music', '1');
    if (p && p.catch) p.catch(function () { musicButton(false); sessionStorage.removeItem('koleda.music'); });
  }
  function stopMusic() {
    if (audio) audio.pause();
    musicButton(false);
    try { sessionStorage.removeItem('koleda.music'); } catch (e) { /* нищо */ }
  }
  window.addEventListener('pagehide', function () {
    try { if (audio && !audio.paused) sessionStorage.setItem('koleda.musicTime', String(audio.currentTime)); } catch (e) { /* нищо */ }
  });

  /* ---------------------------------------------------------------
     Стартиране на всяка страница
     --------------------------------------------------------------- */
  XM.ready = function (fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  };

  XM.ready(function () {
    var current = document.body.getAttribute('data-page') || '';
    buildHeader(current);
    buildFooter();

    // Иконки, сложени в HTML като <i data-icon="gift"></i>
    XM.$$('[data-icon]').forEach(function (el) { el.outerHTML = XM.icon(el.getAttribute('data-icon'), el.className); });

    // Сняг: по подразбиране е пуснат, освен ако човекът не иска по-малко движение
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setSnow(XM.store.get('snow', !reduce));
    XM.$('#snow-toggle').addEventListener('click', function () { setSnow(!snow.on); });

    // Музика
    XM.$('#music-toggle').addEventListener('click', function () {
      if (audio && !audio.paused) stopMusic(); else playMusic();
    });
    try {
      if (sessionStorage.getItem('koleda.music') === '1') playMusic(parseFloat(sessionStorage.getItem('koleda.musicTime') || '0'));
    } catch (e) { /* нищо */ }
  });

  window.XM = XM;
})(window, document);
