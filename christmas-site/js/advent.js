/* =====================================================================
   Адвент календар: 24 прозорчета в разбъркан ред.
   Всяко се отваря на своята дата в декември. Отворените се пазят.
   ===================================================================== */
(function () {
  'use strict';

  /* Видове изненади: заглавие, иконка, цвят на значката */
  var TYPES = {
    fact: { title: 'Интересен факт', icon: 'lightbulb', color: '#3a5da8' },
    joke: { title: 'Коледен виц', icon: 'smile', color: '#c79a3e' },
    recipe: { title: 'Мини рецепта', icon: 'pot', color: '#d23b45' },
    deed: { title: 'Добро дело за днес', icon: 'hand', color: '#2f8a61' },
    riddle: { title: 'Гатанка', icon: 'question', color: '#8c3b67' },
    gift: { title: 'Идея за подарък', icon: 'gift', color: '#d23b45' }
  };

  /* Изненада за всеки ден (ключът е денят в декември) */
  var DAYS = {
    1: { type: 'fact', text: 'Първата коледна картичка е отпечатана в Лондон през 1843 г. Поръчва я сър Хенри Коул, защото няма време да пише лични писма на всичките си приятели.' },
    2: { type: 'joke', lines: ['— Тате, вярно ли е, че Дядо Коледа носи подаръците?', '— Разбира се, сине.', '— А защо тогава касовата бележка е на твое име?'] },
    3: { type: 'deed', text: 'Направи хранилка за птички от празна кутия от мляко или от шишарка, намазана с мед и семки. Закачи я на прозореца или на дърво в двора.' },
    4: { type: 'riddle', text: 'Зиме и лете все в едно облекло.', answer: 'Елха' },
    5: { type: 'recipe', title: 'Горещ шоколад с канела', ingredients: ['250 мл прясно мляко', '2 с.л. какао', '1 с.л. захар или мед', 'щипка канела'], steps: ['Загрей млякото, без да заври.', 'Разбъркай какаото и захарта с малко студено мляко и ги добави.', 'Разбърквай 2 минути на слаб огън и поръси с канела.'] },
    6: { type: 'gift', text: 'Буркан с добри думи: напиши 30 малки бележки с неща, които харесваш в човека, сгъни ги и ги сложи в буркан с панделка. Струва почти нищо, а се помни с години.' },
    7: { type: 'fact', text: 'Традицията с украсената елха идва от Германия. В България тя става популярна в градовете в края на XIX век, а по селата чак през XX век.' },
    8: { type: 'riddle', text: 'Без брадва, без ръце, мост направи през реката.', answer: 'Ледът' },
    9: { type: 'joke', lines: ['Защо снежният човек никога не се кара с никого?', 'Защото е хладнокръвен.'] },
    10: { type: 'deed', text: 'Обади се на баба или на дядо (или на друг възрастен роднина) просто за да попиташ как са. Разговорът от 10 минути е по-ценен от всеки подарък.' },
    11: { type: 'gift', text: 'Ваучер за „един ден помощ“: нарисувай красив купон, който обещава ден помощ в кухнята, в градината или с малкото братче. Подходящ за мама и татко.' },
    12: { type: 'recipe', title: 'Печени ябълки с орехи и мед', ingredients: ['4 ябълки', '4 с.л. натрошени орехи', '2 с.л. мед', 'канела'], steps: ['Издълбай сърцевината на ябълките с лъжичка.', 'Напълни ги с орехи, мед и канела.', 'Печи около 25 минути на 180 градуса, докато омекнат.'] },
    13: { type: 'fact', text: 'В България на Бъдни вечер трапезата е постна и ястията са нечетен брой: 7, 9 или 11. Нечетното число носи плодородие и здраве през новата година.' },
    14: { type: 'riddle', text: 'Ходи с торба, ала не е просяк. Влиза през комина, ала не е крадец.', answer: 'Дядо Коледа' },
    15: { type: 'deed', text: 'Подреди играчките или дрехите, които вече не ползваш, и ги дари на дете, на което ще бъдат полезни. Можеш да ги занесеш в църква, училище или благотворителна организация.' },
    16: { type: 'joke', lines: ['Иванчо пише писмо:', '„Скъпи Дядо Коледа, тази година бях много добър... в повечето дни... понякога...', 'Добре, просто ми прати каквото решиш.“'] },
    17: { type: 'gift', text: 'Домашни меденки в метална кутия: изпечи меденки, украси ги с бяла глазура и ги подреди в кутия с хартия. Подходящ подарък за учител, съсед или приятел.' },
    18: { type: 'fact', text: 'Коледарите обикалят къщите в нощта срещу Коледа. Те са само момчета и мъже, а водачът им се нарича станеник или главатар.' },
    19: { type: 'recipe', title: 'Снежни топки от бисквити', ingredients: ['200 г натрошени бисквити', '100 г разтопено масло', '3 с.л. кондензирано мляко', 'кокосови стърготини'], steps: ['Смеси бисквитите, маслото и кондензираното мляко.', 'Оформи малки топчета с мокри ръце.', 'Овалай ги в кокос и ги сложи в хладилника за 1 час.'] },
    20: { type: 'riddle', text: 'Бяла пелена, а не е платно. Пада от небето, ала не е дъжд.', answer: 'Снегът' },
    21: { type: 'deed', text: 'Кажи „благодаря“ и „весели празници“ на някого, който работи по празниците: продавачката в магазина, шофьора на автобуса или чистачката в училище.' },
    22: { type: 'gift', text: 'Фотокалендар за следващата година: избери 12 общи снимки и ги наредѝ по месеци. Може да го направиш на ръка с картон или в копирен център.' },
    23: { type: 'joke', lines: ['— Дядо Коледа, защо идваш само веднъж в годината?', '— Защото ми трябва цяла година, за да прочета всички писма!'] },
    24: { type: 'recipe', title: 'Детски коледен пунш', ingredients: ['1 л ябълков сок', '1 портокал на кръгчета', '2 пръчици канела', '3 карамфилчета'], steps: ['Сложи всичко в тенджера.', 'Загрей на слаб огън 10 минути, без да кипи.', 'Прецеди и сервирай топло. Честит Бъдни вечер!'] }
  };

  /* Разбъркан, но винаги еднакъв ред на прозорчетата. "w" значи широко. */
  // На компютър всеки ред е 6 полета, а широкото прозорче заема 2 (5 реда).
  var ORDER = [7, 15, '24w', 2, 11, '1w', 19, 4, '13w', 9, '22w', 17, 20, 6, 12, 3, 23, '18w', 10, '21w', 16, 5, 14, 8];
  var DECOS = ['star', 'snow', 'bell', 'tree', 'gift', 'candle'];

  var board = XM.$('#advent-board');
  var now = XM.today();
  var opened = XM.store.get('advent.opened', []);

  /** Може ли прозорчето за даден ден да се отвори днес. */
  function canOpen(day) {
    var m = now.getMonth();
    if (m === 11) return now.getDate() >= day; // декември
    if (m === 0) return true;                  // януари: още е празнично
    return false;                              // останалата част от годината
  }
  function isOpen(day) { return opened.indexOf(day) !== -1; }

  /** Рисува всички врати. */
  function draw() {
    var html = '';
    for (var i = 0; i < ORDER.length; i++) {
      var key = String(ORDER[i]);
      var day = parseInt(key, 10), wide = key.indexOf('w') !== -1;
      var data = DAYS[day], type = TYPES[data.type];
      var state = isOpen(day) ? 'open' : (canOpen(day) ? 'ready' : 'locked');
      html += '<div class="door-wrap ' + state + (wide ? ' wide' : '') + '" data-day="' + day + '">' +
        '<div class="door-inside" role="button" tabindex="' + (state === 'open' ? '0' : '-1') + '" aria-label="Виж изненадата за ' + day + ' декември">' +
          XM.icon(type.icon) + '<span>' + type.title + '</span></div>' +
        '<button class="door c' + (i % 5) + '" aria-label="Прозорче ' + day + (state === 'locked' ? ', заключено' : '') + '">' +
          '<span class="door-deco">' + XM.icon(DECOS[i % DECOS.length]) + '</span>' +
          '<span class="num">' + day + '</span>' +
          (state === 'locked' ? '<span class="lock">' + XM.icon('lock') + '</span>' : '') +
        '</button></div>';
    }
    board.innerHTML = html;
    var n = opened.length;
    XM.$('#advent-count').textContent = n + ' от 24 отворени';
    XM.$('#advent-progress').style.width = Math.round(n * 100 / 24) + '%';
    var m = now.getMonth();
    XM.$('#advent-today').textContent = m === 11 ? 'Днес е ' + now.getDate() + ' декември' : (m === 0 ? 'Празниците още продължават' : 'Календарът се отваря на 1 декември');
  }

  /** Показва изненадата в прозорец. */
  function showSurprise(day) {
    var data = DAYS[day], type = TYPES[data.type], body = '';
    if (data.type === 'joke') {
      for (var i = 0; i < data.lines.length; i++) body += '<p class="joke-line">' + XM.esc(data.lines[i]) + '</p>';
    } else if (data.type === 'riddle') {
      body = '<p>' + XM.esc(data.text) + '</p><button class="btn btn-gold btn-sm" id="show-answer">' + XM.icon('eye') + 'Покажи отговора</button>' +
        '<div class="answer-box hidden" id="answer">' + XM.esc(data.answer) + '</div>';
    } else if (data.type === 'recipe') {
      body = '<h3>' + XM.esc(data.title) + '</h3><h4>Продукти</h4><ul>';
      for (var a = 0; a < data.ingredients.length; a++) body += '<li>' + XM.esc(data.ingredients[a]) + '</li>';
      body += '</ul><h4>Приготвяне</h4><ol>';
      for (var b = 0; b < data.steps.length; b++) body += '<li>' + XM.esc(data.steps[b]) + '</li>';
      body += '</ol><a class="btn btn-ghost btn-sm" href="recipes.html">' + XM.icon('book') + 'Още рецепти</a>';
    } else {
      body = '<p>' + XM.esc(data.text) + '</p>';
      if (data.type === 'gift') body += '<a class="btn btn-ghost btn-sm" href="gifts.html">' + XM.icon('gift') + 'Още идеи за подаръци</a>';
    }
    var m = XM.modal(
      '<div class="surprise-head"><div class="surprise-badge" style="background:' + type.color + '">' + XM.icon(type.icon) + '</div>' +
      '<div><span class="eyebrow">' + day + ' декември</span><h2>' + type.title + '</h2></div></div>' +
      '<div class="surprise-body">' + body + '</div>'
    );
    var btn = XM.$('#show-answer', m.el);
    if (btn) btn.addEventListener('click', function () { XM.$('#answer', m.el).className = 'answer-box fade-in'; btn.style.display = 'none'; });
  }

  /** Натискане на врата. */
  XM.on(board, 'click', '.door', function (e, door) {
    var wrap = door.parentNode, day = parseInt(wrap.getAttribute('data-day'), 10);
    if (!canOpen(day)) {
      wrap.className += ' shake';
      setTimeout(function () { wrap.className = wrap.className.replace(' shake', ''); }, 500);
      XM.toast('Това прозорче се отваря на ' + day + ' декември. Търпение!', 'lock');
      return;
    }
    opened.push(day);
    XM.store.set('advent.opened', opened);
    wrap.className = wrap.className.replace('ready', 'open');
    XM.$('.door-inside', wrap).setAttribute('tabindex', '0');
    XM.$('#advent-count').textContent = opened.length + ' от 24 отворени';
    XM.$('#advent-progress').style.width = Math.round(opened.length * 100 / 24) + '%';
    setTimeout(function () { showSurprise(day); }, 650);
    if (opened.length === 24) setTimeout(function () { XM.confetti(90); }, 900);
  });

  /** Натискане на вече отворено прозорче (за да видиш изненадата пак). */
  XM.on(board, 'click', '.door-inside', function (e, inside) {
    var day = parseInt(inside.parentNode.getAttribute('data-day'), 10);
    if (isOpen(day)) showSurprise(day);
  });
  XM.on(board, 'keydown', '.door-inside', function (e, inside) {
    if (e.keyCode === 13 || e.keyCode === 32) { e.preventDefault(); inside.click(); }
  });

  XM.$('#advent-reset').addEventListener('click', function () {
    var m = XM.modal('<h2>Нулиране на календара</h2><p>Всички прозорчета ще се затворят отново. Сигурен ли си?</p>' +
      '<div class="btn-row"><button class="btn" id="do-reset">' + XM.icon('refresh') + 'Да, нулирай</button>' +
      '<button class="btn btn-ghost" id="no-reset">Откажи</button></div>');
    XM.$('#do-reset', m.el).addEventListener('click', function () {
      opened = []; XM.store.set('advent.opened', opened); draw(); m.close(); XM.toast('Календарът е нулиран');
    });
    XM.$('#no-reset', m.el).addEventListener('click', m.close);
  });

  XM.ready(draw);
})();
