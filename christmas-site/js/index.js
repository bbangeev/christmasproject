/* =====================================================================
   Начална страница: голям брояч, елха, броячи до празниците,
   цитат на деня, карти към страниците и напредък.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- Цитати (по един на ден, сменят се с бутон) ---------- */
  var QUOTES = [
    ['Ще почитам Коледа в сърцето си и ще се опитвам да я пазя през цялата година.', 'Чарлз Дикенс, „Коледна песен“'],
    ['Бог да благослови всички ни, всеки един!', 'Малкия Тим, „Коледна песен“ от Чарлз Дикенс'],
    ['Може би Коледа не идва от магазина. Може би Коледа означава мъничко повече.', 'Д-р Сюс, „Как Гринч открадна Коледа“'],
    ['Коледата не е време или сезон, а състояние на духа.', 'Калвин Кулидж'],
    ['Коледата размахва вълшебна пръчка над света и ето, всичко става по-нежно и по-красиво.', 'Норман Винсент Пийл'],
    ['Благословен е сезонът, който въвлича целия свят в заговор на любовта.', 'Хамилтън Райт Мейби'],
    ['Коледата не е сезон. Тя е чувство.', 'Една Фърбър'],
    ['Коледа е времето да запалим не само огъня на гостоприемството в къщата, но и топлия пламък на милосърдието в сърцето.', 'Уошингтън Ървинг'],
    ['Най-хубавият подарък под която и да е елха е щастливото семейство, увито едно в друго.', 'Бъртън Хилис'],
    ['Любовта е това, което е в стаята с теб по Коледа, ако спреш да отваряш подаръци и се заслушаш.', 'Бес Стрийтър Олдрич'],
    ['Подаръците от време и любов са истинските съставки на една наистина весела Коледа.', 'Пег Брекън'],
    ['Една от най-прекрасните бъркотии на света е тази в хола на коледната сутрин. Не я разчиствай твърде бързо.', 'Анди Руни'],
    ['Какво е Коледа? Нежност към миналото, смелост за настоящето и надежда за бъдещето.', 'Агнес Фаро'],
    ['Който няма Коледа в сърцето си, никога няма да я намери под елхата.', 'Рой Смит'],
    ['Спрях да вярвам в Дядо Коледа на шест години. Мама ме заведе да го видя в магазина и той ми поиска автограф.', 'Шърли Темпъл'],
    ['Сурва, сурва година, весела година, зелен клас на нива, жълто жито в кошара, червена ябълка в градина, пълна къща с коприна, живо-здраво догодина!', 'Сурвакарска благословия'],
    ['Нашите сърца стават по-нежни от спомените от детството и обичта на близките.', 'Лора Инглс Уайлдър'],
    ['Коледа е сезонът, в който купуваме подаръците за тази година с парите от следващата.', 'Шеговита поговорка'],
    ['Най-хубавият начин да разпространиш коледно настроение е да пееш високо, така че всички да те чуят.', 'Бъди, „Елф“'],
    ['Не е важно колко е голям подаръкът, а колко сърце е сложено в него.', 'Народна мъдрост'],
    ['Мирът на Земята ще дойде, когато го живеем всеки ден.', 'Хелън Стайнър Райс'],
    ['Коледа не е колко харчиш, а колко обичаш.', 'Народна мъдрост'],
    ['Ние сме вечните деца на Коледа, винаги вярващи в чудото.', 'Народна мъдрост'],
    ['Коледната трапеза е най-богата, когато около нея има място за още един.', 'Българска мъдрост']
  ];

  /* ---------- Празниците, до които броим ---------- */
  var HOLIDAYS = [
    { name: 'Бъдни вечер', month: 11, day: 24, icon: 'candle', note: 'Постна трапеза с нечетен брой ястия' },
    { name: 'Нова година', month: 0, day: 1, icon: 'sparkle', note: 'Сурвакане и новогодишна баница' },
    { name: 'Йордановден', month: 0, day: 6, icon: 'bell', note: 'Хвърляне на кръста във водата' }
  ];

  /* ---------- Описания на страниците за картите ---------- */
  var CARDS = {
    advent: ['24 прозорчета с изненади: факти, вицове, гатанки и добри дела.', 'bg-red'],
    letter: ['Напиши писмо, изпрати го към Северния полюс и получи отговор от елф.', 'bg-gold'],
    gifts: ['Над 150 идеи по човек, възраст, интереси и бюджет, плюс магазини във Варна.', 'bg-green'],
    'secret-santa': ['Тегли имена за класа, приятелите или семейството с режим „подай телефона“.', 'bg-blue'],
    traditions: ['Бъдни вечер, коледари, сурвакане и как празнуват по света.', 'bg-green'],
    recipes: ['Над 25 традиционни български рецепти и 40 интересни факта.', 'bg-red'],
    games: ['Тест, двойки, украси елхата, хвани подаръка и бесеница.', 'bg-gold'],
    checklist: ['Списъци, срокове и бюджет за спокойни празници.', 'bg-blue']
  };

  var now = XM.today();

  /** Следващата Коледа за големия брояч: на 25 декември вече брои до следващата година. */
  function christmasTarget(n) {
    var t = new Date(n.getFullYear(), 11, 25, 0, 0, 0);
    if (n >= t) t = new Date(n.getFullYear() + 1, 11, 25, 0, 0, 0);
    return t;
  }

  /* ---------- Голям брояч ---------- */
  var el = {
    d: XM.$('#cd-days'), dl: XM.$('#cd-days-l'), h: XM.$('#cd-hours'), m: XM.$('#cd-minutes'), s: XM.$('#cd-seconds')
  };
  function tick() {
    now = XM.today();
    var target = christmasTarget(now);
    var d = XM.diff(target, now);
    el.d.textContent = d.days;
    el.dl.textContent = XM.plural(d.days, 'ден', 'дни');
    el.h.textContent = XM.pad(d.hours);
    el.m.textContent = XM.pad(d.minutes);
    el.s.textContent = XM.pad(d.seconds);
  }

  function setupHero() {
    var target = christmasTarget(now);
    var isXmas = now.getMonth() === 11 && now.getDate() === 25;
    XM.$('#hero-eyebrow').textContent = 'Коледа ' + target.getFullYear();
    XM.$('#hero-title').textContent = isXmas ? 'До следващата Коледа остават' : 'До Коледа остават';
    var weekday = ['неделя', 'понеделник', 'вторник', 'сряда', 'четвъртък', 'петък', 'събота'][target.getDay()];
    XM.$('#hero-date').textContent = '25 декември ' + target.getFullYear() + ' е ' + weekday + '. Днес е ' + XM.formatDate(now) + '.';
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- Празнично поздравление на 24 и 25 декември ---------- */
  function setupGreeting() {
    var m = now.getMonth(), d = now.getDate();
    if (m !== 11 || (d !== 24 && d !== 25)) return;
    var box = XM.$('#greeting');
    if (d === 24) {
      XM.$('#greeting-eyebrow').textContent = '24 декември';
      XM.$('#greeting-title').textContent = 'Честит Бъдни вечер!';
      XM.$('#greeting-text').textContent = 'Нека трапезата ви е богата, питата с късмет, а домът пълен с близки хора. Утре е Коледа!';
    } else {
      XM.$('#greeting-eyebrow').textContent = '25 декември';
      XM.$('#greeting-title').textContent = 'Весела Коледа!';
      XM.$('#greeting-text').textContent = 'Честито Рождество Христово! Мир, здраве и топлина за вас и семейството ви.';
    }
    box.className = 'greeting';
    setTimeout(function () { XM.confetti(110); }, 400);
    XM.$('#greeting-confetti').addEventListener('click', function () { XM.confetti(90); });
  }

  /* ---------- Елха, която се украсява постепенно ---------- */
  // Позиции на 24-те играчки (по една за всеки ден от 1 до 24 декември)
  var ORN = [
    [150, 92], [132, 112], [168, 118], [118, 138], [150, 140], [184, 144],
    [104, 168], [138, 172], [170, 176], [200, 166], [92, 204], [124, 206],
    [158, 212], [190, 204], [220, 200], [80, 244], [112, 250], [146, 252],
    [180, 248], [214, 244], [100, 282], [140, 288], [178, 286], [214, 280]
  ];
  var ORN_COLORS = ['#d23b45', '#e9b95c', '#f5efe3', '#5cc493', '#4f8de0', '#e9b95c'];

  function decorations() {
    var m = now.getMonth(), d = now.getDate();
    if (m === 11 && d >= 25) return 25;     // след Коледа: напълно украсена със звезда
    if (m === 0 && d <= 7) return 25;       // до Ивановден
    if (m === 11) return Math.min(d, 24);   // 1 до 24 декември: по една на ден
    return 0;
  }

  function drawTree() {
    var count = decorations();
    var lights = '', orns = '', i;
    // Светлини по клоните (гирлянд), винаги светят
    var garland = [[112, 128, 196, 108], [96, 186, 214, 156], [78, 236, 230, 204], [70, 286, 236, 260]];
    for (i = 0; i < garland.length; i++) {
      var g = garland[i];
      lights += '<path d="M' + g[0] + ' ' + g[1] + ' Q150 ' + (Math.max(g[1], g[3]) + 22) + ' ' + g[2] + ' ' + g[3] + '" stroke="#f4d692" stroke-opacity=".35" stroke-width="1.5" fill="none"/>';
      for (var k = 1; k < 8; k++) {
        var t = k / 8, x = (1 - t) * (1 - t) * g[0] + 2 * (1 - t) * t * 150 + t * t * g[2];
        var y = (1 - t) * (1 - t) * g[1] + 2 * (1 - t) * t * (Math.max(g[1], g[3]) + 22) + t * t * g[3];
        lights += '<circle class="tree-light" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3" fill="#ffe7a3" style="animation-delay:' + ((i * 7 + k) % 5) * 0.45 + 's"/>';
      }
    }
    var seen = XM.store.get('tree.seen', 0);
    for (i = 0; i < Math.min(count, 24); i++) {
      var o = ORN[i], c = ORN_COLORS[i % ORN_COLORS.length];
      orns += '<g class="tree-orn' + (i >= seen ? ' new' : '') + '">' +
        '<circle cx="' + o[0] + '" cy="' + o[1] + '" r="8" fill="' + c + '"/>' +
        '<circle cx="' + (o[0] - 2.5) + '" cy="' + (o[1] - 2.5) + '" r="2.4" fill="#fff" fill-opacity=".55"/>' +
        '<rect x="' + (o[0] - 2) + '" y="' + (o[1] - 10) + '" width="4" height="3" fill="#c9a24a"/></g>';
    }
    XM.store.set('tree.seen', Math.min(count, 24));
    var star = count >= 24
      ? '<path class="tree-star" d="M150 26l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#e9b95c" stroke="#fff3c8" stroke-width="1.5"/>' +
        '<circle cx="150" cy="48" r="30" fill="#e9b95c" fill-opacity=".12"/>'
      : '<path d="M150 30l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="none" stroke="#e9b95c" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="4 4"/>';

    XM.$('#tree').innerHTML =
      '<svg viewBox="0 0 300 360" role="img" aria-label="Елха">' +
        '<ellipse cx="150" cy="330" rx="120" ry="14" fill="#fff" fill-opacity=".08"/>' +
        '<rect x="136" y="296" width="28" height="34" rx="3" fill="#7a4a24"/>' +
        '<path d="M150 58 L210 140 H186 L244 220 H214 L262 300 H38 L86 220 H56 L114 140 H90 Z" fill="#1f6e4b"/>' +
        '<path d="M150 58 L210 140 H186 L244 220 H214 L262 300 H150 Z" fill="#185a3d"/>' +
        '<path d="M90 140 H210 M56 220 H244" stroke="#0f4730" stroke-width="2"/>' +
        lights + orns + star +
        '<g><rect x="60" y="306" width="34" height="26" rx="3" fill="#d23b45"/><rect x="74" y="306" width="6" height="26" fill="#e9b95c"/>' +
        '<rect x="200" y="300" width="42" height="32" rx="3" fill="#2f8a61"/><rect x="218" y="300" width="6" height="32" fill="#f5efe3"/>' +
        '<rect x="168" y="314" width="26" height="18" rx="3" fill="#e9b95c"/><rect x="179" y="314" width="4" height="18" fill="#d23b45"/></g>' +
      '</svg>';

    var cap;
    if (count === 0) cap = 'Елхата започва да се украсява на 1 декември, с по една играчка на ден.';
    else if (count >= 25) cap = 'Елхата е напълно украсена. Весели празници!';
    else if (count === 24) cap = 'Всички 24 играчки са на елхата и звездата свети. Утре е Коледа!';
    else cap = 'Украсени ' + count + ' от 24 играчки. Всеки ден до Бъдни вечер се добавя по една.';
    XM.$('#tree-caption').textContent = cap;
  }

  /* ---------- Броячи до другите празници ---------- */
  function drawHolidays() {
    var html = '';
    for (var i = 0; i < HOLIDAYS.length; i++) {
      var h = HOLIDAYS[i];
      var target = XM.nextDate(h.month, h.day, now);
      var today0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      var days = Math.round((target - today0) / 86400000);
      var count = days === 0 ? 'Днес е!' : days + ' <small>' + XM.plural(days, 'ден', 'дни') + '</small>';
      html += '<div class="card holiday">' +
        '<div class="holiday-icon">' + XM.icon(h.icon) + '</div>' +
        '<div><h3>' + h.name + '</h3><div class="h-date">' + XM.formatDate(target) + '. ' + h.note + '</div>' +
        '<div class="h-count">' + count + '</div></div></div>';
    }
    XM.$('#holidays').innerHTML = html;
  }

  /* ---------- Цитат на деня ---------- */
  var quoteIndex;
  function showQuote(i) {
    quoteIndex = (i + QUOTES.length) % QUOTES.length;
    XM.$('#quote-text').textContent = '„' + QUOTES[quoteIndex][0] + '“';
    XM.$('#quote-author').textContent = QUOTES[quoteIndex][1];
  }
  function setupQuote() {
    var start = new Date(now.getFullYear(), 0, 0);
    var dayOfYear = Math.floor((now - start) / 86400000);
    showQuote(dayOfYear);
    XM.$('#quote-next').addEventListener('click', function () { showQuote(quoteIndex + 1); });
  }

  /* ---------- Карти към страниците ---------- */
  function drawCards() {
    var html = '';
    for (var i = 1; i < XM.pages.length; i++) {
      var p = XM.pages[i], c = CARDS[p.id];
      html += '<a class="card page-card" href="' + p.href + '">' +
        '<div class="pc-icon ' + c[1] + '">' + XM.icon(p.icon) + '</div>' +
        '<h3>' + p.title + '</h3><p>' + c[0] + '</p>' +
        '<span class="pc-go">Отвори' + XM.icon('chevronRight') + '</span></a>';
    }
    XM.$('#page-cards').innerHTML = html;
  }

  /* ---------- Напредък (данни от другите страници) ---------- */
  function drawStats() {
    var opened = XM.store.get('advent.opened', []).length;
    var letters = XM.store.get('letters', []).length;
    var favs = XM.store.get('gifts.favs', []).length;
    var tasks = XM.store.get('checklist.tasks', []);
    var done = 0;
    for (var i = 0; i < tasks.length; i++) if (tasks[i].done) done++;
    var stats = [
      [opened + ' / 24', 'отворени прозорчета'],
      [letters, XM.plural(letters, 'изпратено писмо', 'изпратени писма')],
      [favs, 'любими идеи за подаръци'],
      [tasks.length ? Math.round(done * 100 / tasks.length) + '%' : '0%', 'готова подготовка']
    ];
    var html = '';
    for (var k = 0; k < stats.length; k++) html += '<div class="card-plain stat"><b>' + stats[k][0] + '</b><span>' + stats[k][1] + '</span></div>';
    XM.$('#stats').innerHTML = html;
  }

  XM.ready(function () {
    setupHero();
    setupGreeting();
    drawTree();
    drawHolidays();
    setupQuote();
    drawCards();
    drawStats();
  });
})();
