/* =====================================================================
   Тайният Дядо Коледа
   - няколко групи с име, лимит на сумата и дата на размяната;
   - участници с „какво харесвам“ и двойки, които не се теглят взаимно;
   - кръгово теглене (никой не тегли себе си);
   - режим „подай телефона“: всеки вижда само своя човек;
   - идеи за подарък от базата GIFTS в рамките на лимита.
   ===================================================================== */
(function () {
  'use strict';

  var $ = XM.$;
  var groups = XM.store.get('santa.groups', []);
  var current = null; // отворената група
  var COLORS = ['#d23b45', '#2f8a61', '#3a5da8', '#c79a3e', '#8c3b67', '#1f8a8a', '#a8552e'];

  function save() { XM.store.set('santa.groups', groups); }
  function findGroup(id) { for (var i = 0; i < groups.length; i++) if (groups[i].id === id) return groups[i]; return null; }
  function person(g, id) { for (var i = 0; i < g.people.length; i++) if (g.people[i].id === id) return g.people[i]; return null; }
  function initials(name) { return name.split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase(); }
  function color(i) { return COLORS[i % COLORS.length]; }

  /* ---------------------------------------------------------------
     Теглене: случаен кръг (алгоритъм на Сатоло).
     Всеки подарява на следващия в кръга, така никой не тегли себе си.
     Пробваме много пъти, докато няма забранени двойки.
     --------------------------------------------------------------- */
  function forbidden(g, a, b) {
    for (var i = 0; i < g.exclude.length; i++) {
      var x = g.exclude[i];
      if ((x[0] === a && x[1] === b) || (x[0] === b && x[1] === a)) return true;
    }
    return false;
  }
  function draw(g) {
    var ids = g.people.map(function (p) { return p.id; });
    for (var attempt = 0; attempt < 5000; attempt++) {
      var order = XM.shuffle(ids), ok = true, result = {};
      for (var i = 0; i < order.length; i++) {
        var giver = order[i], receiver = order[(i + 1) % order.length];
        if (forbidden(g, giver, receiver)) { ok = false; break; }
        result[giver] = receiver;
      }
      if (ok) return result;
    }
    return null;
  }

  /* ---------------------------------------------------------------
     Идеи за подарък според „какво харесва“ и лимита
     --------------------------------------------------------------- */
  var KEYWORDS = {
    sport: ['спорт', 'футбол', 'баскет', 'волей', 'тенис', 'колело', 'плуване', 'ски', 'скейт', 'тренир', 'бяга'],
    books: ['книг', 'чета', 'четене', 'роман', 'поезия', 'комикс'],
    music: ['музик', 'песн', 'пея', 'китар', 'пиано', 'концерт', 'слушал', 'танц'],
    gaming: ['игри', 'игра', 'геймър', 'конзол', 'плейстейшън', 'playstation', 'xbox', 'minecraft', 'fortnite', 'компютърни'],
    tech: ['технолог', 'компютър', 'телефон', 'робот', 'програмир', 'джаджи', 'техника'],
    cooking: ['готв', 'печ', 'сладк', 'шоколад', 'бонбон', 'храна', 'кулинар', 'торт'],
    art: ['рису', 'изкуств', 'бои', 'скици', 'дизайн', 'аниме'],
    nature: ['природ', 'цвет', 'растен', 'градин', 'планин', 'разходк'],
    travel: ['пътув', 'екскурз', 'море', 'карти', 'приключ'],
    fashion: ['мода', 'дрехи', 'грим', 'козмет', 'бижу', 'гривн', 'стил', 'парфюм'],
    movies: ['филм', 'сериал', 'кино', 'нетфликс', 'анимац'],
    fitness: ['фитнес', 'йога', 'здрав', 'зала'],
    science: ['наук', 'космос', 'звезд', 'хими', 'физик', 'опити', 'астроном'],
    animals: ['живот', 'куче', 'котк', 'кон', 'птиц', 'коте', 'кученце'],
    photo: ['сним', 'фото', 'камера'],
    board: ['настолн', 'шах', 'пъзел', 'карти за игра', 'монопол', 'уно'],
    home: ['уют', 'свещ', 'одеял', 'декор'],
    coffee: ['кафе', 'чай'],
    cars: ['кол', 'автомобил', 'мотор', 'формула'],
    crafts: ['ръчн', 'плет', 'шие', 'бродир', 'лего', 'конструктор', 'сглоб']
  };
  function interestsFrom(text) {
    var t = String(text || '').toLowerCase(), out = [];
    for (var k in KEYWORDS) {
      if (!KEYWORDS.hasOwnProperty(k)) continue;
      for (var i = 0; i < KEYWORDS[k].length; i++) if (t.indexOf(KEYWORDS[k][i]) !== -1) { out.push(k); break; }
    }
    return out;
  }
  function ideasFor(p, limit) {
    var ints = interestsFrom(p.likes), scored = [];
    for (var i = 0; i < GIFTS.length; i++) {
      var g = GIFTS[i];
      if (g[1] > limit || g[2] === 'e' && g[1] > limit * 0.9) continue;
      if (g[3] !== '*' && g[3].indexOf('P') === -1 && g[3].indexOf('K') === -1 && g[3].indexOf('B') === -1 && g[3].indexOf('S') === -1) continue;
      var gi = g[6].split(' '), hit = 0;
      for (var k = 0; k < ints.length; k++) if (gi.indexOf(ints[k]) !== -1) hit++;
      var s = hit * 10 + (g[1] >= limit * 0.4 ? 3 : 0) + Math.random() * 2;
      scored.push({ g: g, s: s });
    }
    scored.sort(function (a, b) { return b.s - a.s; });
    return scored.slice(0, 5).map(function (x) { return x.g; });
  }

  /* ---------------------------------------------------------------
     Списък с групи
     --------------------------------------------------------------- */
  function renderGroups() {
    var html = '';
    for (var i = 0; i < groups.length; i++) {
      var g = groups[i];
      var seen = 0; for (var k = 0; k < g.people.length; k++) if (g.people[k].seen) seen++;
      var status = g.draw ? '<span class="tag tag-green">Изтеглено</span><span class="tag">' + seen + ' от ' + g.people.length + ' видяха своя човек</span>' : '<span class="tag tag-gold">Чака теглене</span>';
      html += '<div class="card group-card" data-open="' + g.id + '" tabindex="0" role="button">' +
        '<h3>' + XM.esc(g.name) + '</h3>' +
        '<div class="meta">' + g.people.length + ' ' + XM.plural(g.people.length, 'участник', 'участници') + ', лимит ' + XM.money(g.limit) + (g.date ? ', размяна на ' + XM.formatDate(g.date) : '') + '</div>' +
        '<div class="status">' + status + '</div><span class="btn btn-sm btn-ghost">Отвори' + XM.icon('chevronRight') + '</span></div>';
    }
    if (!groups.length) html = '<div class="empty" style="width:100%">' + XM.icon('users') + '<p>Още нямаш група. Натисни „Нова група“, за да започнеш.</p></div>';
    $('#groups').innerHTML = html;
  }

  function groupForm(g) {
    var isNew = !g;
    g = g || { name: '', limit: 20, date: '' };
    var m = XM.modal('<h2>' + (isNew ? 'Нова група' : 'Промени групата') + '</h2>' +
      '<div class="field"><label for="g-f-name">Име на групата</label><input class="input" id="g-f-name" maxlength="40" placeholder="Например 7Б клас" value="' + XM.esc(g.name) + '"></div>' +
      '<div class="field"><label for="g-f-limit">Лимит на сумата (евро)</label><input class="input" id="g-f-limit" type="number" min="1" max="1000" value="' + g.limit + '"></div>' +
      '<div class="field"><label for="g-f-date">Дата на размяната</label><input class="input" id="g-f-date" type="date" value="' + (g.date || '') + '"></div>' +
      '<button class="btn btn-gold" id="g-f-save">' + XM.icon('check') + (isNew ? 'Създай' : 'Запази') + '</button>');
    $('#g-f-save', m.el).addEventListener('click', function () {
      var name = $('#g-f-name', m.el).value.trim(), limit = parseFloat($('#g-f-limit', m.el).value);
      if (!name) { XM.toast('Напиши име на групата', 'info'); return; }
      if (!(limit > 0)) { XM.toast('Лимитът трябва да е по-голям от 0', 'info'); return; }
      if (isNew) {
        var ng = { id: XM.uid(), name: name, limit: limit, date: $('#g-f-date', m.el).value, people: [], exclude: [], draw: null, created: new Date().toISOString() };
        groups.unshift(ng); save(); m.close(); openGroup(ng.id);
      } else {
        g.name = name; g.limit = limit; g.date = $('#g-f-date', m.el).value; save(); m.close(); renderGroup();
      }
    });
  }

  /* ---------------------------------------------------------------
     Една група
     --------------------------------------------------------------- */
  function openGroup(id) {
    current = findGroup(id);
    if (!current) return;
    $('#view-groups').className = 'hidden';
    $('#view-group').className = '';
    renderGroup();
    window.scrollTo(0, 0);
  }
  function closeGroup() {
    current = null;
    $('#view-groups').className = '';
    $('#view-group').className = 'hidden';
    renderGroups();
  }

  function renderGroup() {
    var g = current;
    $('#g-name').textContent = g.name;
    $('#g-meta').textContent = 'Лимит ' + XM.money(g.limit) + (g.date ? ' · размяна на ' + XM.formatDate(g.date) : '');

    // Участници
    var html = '';
    for (var i = 0; i < g.people.length; i++) {
      var p = g.people[i];
      html += '<div class="person"><div class="avatar" style="background:' + color(i) + '">' + XM.esc(initials(p.name)) + '</div>' +
        '<div class="p-main"><b>' + XM.esc(p.name) + '</b><div class="likes">' + (p.likes ? XM.esc(p.likes) : 'Не е написал какво харесва') + '</div>' +
        (g.draw && p.seen ? '<div class="seen">Видя своя човек</div>' : '') + '</div>' +
        (g.draw ? '' : '<button class="btn btn-ghost btn-icon" data-remove="' + p.id + '" aria-label="Махни ' + XM.esc(p.name) + '">' + XM.icon('close') + '</button>') + '</div>';
    }
    if (!g.people.length) html = '<div class="empty" style="width:100%;margin:6px">' + XM.icon('users') + '<p>Добави поне трима участници.</p></div>';
    $('#people').innerHTML = html;
    $('#p-count').textContent = g.people.length;

    // Двойки
    var opts = '';
    for (var k = 0; k < g.people.length; k++) opts += '<option value="' + g.people[k].id + '">' + XM.esc(g.people[k].name) + '</option>';
    $('#x-a').innerHTML = opts; $('#x-b').innerHTML = opts;
    if (g.people.length > 1) $('#x-b').selectedIndex = 1;
    var pairs = '';
    for (var j = 0; j < g.exclude.length; j++) {
      var a = person(g, g.exclude[j][0]), b = person(g, g.exclude[j][1]);
      if (!a || !b) continue;
      pairs += '<li><span>' + XM.esc(a.name) + ' и ' + XM.esc(b.name) + '</span><button class="btn btn-ghost btn-icon" data-unpair="' + j + '" aria-label="Махни двойката">' + XM.icon('close') + '</button></li>';
    }
    $('#pairs').innerHTML = pairs;

    // Панел за теглене
    var panel;
    if (!g.draw) {
      panel = '<div class="dp-text"><h3>Готови ли сте?</h3><p>' + (g.people.length < 3 ? 'Нужни са поне 3 участници за теглене.' : g.people.length + ' участници. След тегленето списъкът се заключва.') + '</p></div>' +
        '<div class="btn-row"><button class="btn btn-gold" id="do-draw"' + (g.people.length < 3 ? ' disabled' : '') + '>' + XM.icon('shuffle') + 'Тегли</button></div>';
    } else {
      var seen = 0; for (var s = 0; s < g.people.length; s++) if (g.people[s].seen) seen++;
      panel = '<div class="dp-text"><h3>Тегленето е направено</h3><p>' + seen + ' от ' + g.people.length + ' вече видяха своя човек.</p>' +
        '<div class="progress"><span style="width:' + Math.round(seen * 100 / g.people.length) + '%"></span></div></div>' +
        '<div class="btn-row"><button class="btn btn-gold" id="pass-mode">' + XM.icon('phone') + 'Подай телефона</button>' +
        '<button class="btn btn-ghost" id="redraw">' + XM.icon('refresh') + 'Тегли наново</button>' +
        '<button class="btn btn-ghost" id="show-all">' + XM.icon('eye') + 'Всички двойки</button></div>';
    }
    $('#draw-panel').innerHTML = panel;
    var add = $('#p-add'); add.disabled = !!g.draw; add.className = 'btn btn-green' + (g.draw ? ' disabled' : '');
  }

  function doDraw() {
    var g = current, res = draw(g);
    if (!res) { XM.toast('Не може да се тегли с тези забранени двойки. Махни някоя двойка.', 'info'); return; }
    g.draw = res;
    for (var i = 0; i < g.people.length; i++) g.people[i].seen = false;
    save(); renderGroup(); XM.confetti(70);
    XM.toast('Готово! Сега включи „Подай телефона“.', 'shuffle');
  }

  /* ---------------------------------------------------------------
     Режим „Подай телефона“
     --------------------------------------------------------------- */
  var SANTA_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/><path d="M9 11l2 2 4-4"/></svg>';

  function passStart() {
    var g = current, names = '';
    for (var i = 0; i < g.people.length; i++) {
      var p = g.people[i];
      names += '<button class="btn ' + (p.seen ? 'btn-ghost seen' : 'btn-ghost') + '" data-me="' + p.id + '">' + XM.esc(p.name) + '</button>';
    }
    $('#pass-inner').innerHTML =
      '<div class="pass-icon">' + SANTA_SVG + '</div>' +
      '<span class="eyebrow">' + XM.esc(g.name) + '</span><h2>Кой държи телефона?</h2>' +
      '<p class="lead">Натисни своето име. Другите да не гледат!</p>' +
      '<div class="pass-search"><input class="input" id="pass-q" placeholder="Или напиши името си"></div>' +
      '<div class="pass-names" id="pass-names">' + names + '</div>' +
      '<button class="btn btn-ghost btn-sm" id="pass-exit">' + XM.icon('close') + 'Изход от режима</button>';
    $('#pass').className = 'pass';
    document.body.style.overflow = 'hidden';
  }

  function passConfirm(id) {
    var p = person(current, id);
    $('#pass-inner').innerHTML =
      '<div class="pass-icon">' + XM.icon('lock') + '</div>' +
      '<h2>Ти ли си ' + XM.esc(p.name) + '?</h2>' +
      '<p class="lead">Провери, че никой друг не гледа екрана.</p>' +
      '<div class="btn-row" style="justify-content:center"><button class="btn btn-gold" data-reveal="' + id + '">' + XM.icon('eye') + 'Да, покажи ми</button>' +
      '<button class="btn btn-ghost" id="pass-back">Не съм аз</button></div>';
  }

  function passReveal(id) {
    var g = current, me = person(g, id), them = person(g, g.draw[id]);
    var ideas = ideasFor(them, g.limit), list = '';
    for (var i = 0; i < ideas.length; i++) list += '<li><span>' + XM.esc(ideas[i][0]) + '<small>' + XM.esc(ideas[i][7]) + '</small></span><b>' + (ideas[i][1] ? 'до ' + XM.money(ideas[i][1]) : 'безплатно') + '</b></li>';
    me.seen = true; save();
    $('#pass-inner').innerHTML =
      '<p class="lead">' + XM.esc(me.name) + ', ти си Тайният Дядо Коледа на...</p>' +
      '<div class="reveal-card"><div class="to">Подаряваш на</div><h3>' + XM.esc(them.name) + '</h3>' +
      '<div class="likes"><b>Харесва:</b> ' + (them.likes ? XM.esc(them.likes) : 'не е написал(а), изненадай го(я)!') + '</div>' +
      '<h4>Идеи в рамките на лимита</h4><ul class="reveal-ideas">' + list + '</ul>' +
      '<div class="reveal-limit">Лимит: ' + XM.money(g.limit) + (g.date ? ' · Размяна на ' + XM.formatDate(g.date) : '') + '</div></div>' +
      '<p class="lead small">Запомни името и натисни „Скрий“, преди да подадеш телефона.</p>' +
      '<button class="btn btn-gold" id="pass-hide">' + XM.icon('eyeOff') + 'Скрий и подай телефона</button>';
  }

  function passExit() { $('#pass').className = 'pass hidden'; document.body.style.overflow = ''; renderGroup(); }

  function showAllPairs() {
    var m = XM.modal('<h2>Всички двойки</h2><p class="muted">Това е само за организатора. Ако го видят всички, тайната изчезва.</p>' +
      '<button class="btn btn-gold" id="confirm-all">' + XM.icon('eye') + 'Покажи все пак</button><div id="all-pairs"></div>');
    $('#confirm-all', m.el).addEventListener('click', function () {
      var g = current, rows = '';
      for (var i = 0; i < g.people.length; i++) {
        var p = g.people[i];
        rows += '<tr><td>' + XM.esc(p.name) + '</td><td>' + XM.icon('chevronRight') + '</td><td>' + XM.esc(person(g, g.draw[p.id]).name) + '</td></tr>';
      }
      $('#all-pairs', m.el).innerHTML = '<table class="pairs-table">' + rows + '</table>';
      this.style.display = 'none';
    });
  }

  /* ---------------------------------------------------------------
     Събития
     --------------------------------------------------------------- */
  function bind() {
    $('#new-group').addEventListener('click', function () { groupForm(null); });
    XM.on($('#groups'), 'click', '[data-open]', function (e, c) { openGroup(c.getAttribute('data-open')); });
    XM.on($('#groups'), 'keydown', '[data-open]', function (e, c) { if (e.keyCode === 13) openGroup(c.getAttribute('data-open')); });
    $('#back').addEventListener('click', closeGroup);
    $('#g-edit').addEventListener('click', function () { groupForm(current); });
    $('#g-delete').addEventListener('click', function () {
      var m = XM.modal('<h2>Изтриване на групата</h2><p>Групата „' + XM.esc(current.name) + '“ и тегленето ще бъдат изтрити.</p>' +
        '<div class="btn-row"><button class="btn" id="del-yes">' + XM.icon('trash') + 'Изтрий</button><button class="btn btn-ghost" id="del-no">Откажи</button></div>');
      $('#del-yes', m.el).addEventListener('click', function () {
        groups = groups.filter(function (g) { return g.id !== current.id; }); save(); m.close(); closeGroup();
      });
      $('#del-no', m.el).addEventListener('click', m.close);
    });

    function addPerson() {
      if (current.draw) { XM.toast('Тегленето е направено. Тегли наново, за да добавиш хора.', 'lock'); return; }
      var name = $('#p-name').value.trim();
      if (!name) { XM.toast('Напиши име', 'info'); $('#p-name').focus(); return; }
      for (var i = 0; i < current.people.length; i++) if (current.people[i].name.toLowerCase() === name.toLowerCase()) { XM.toast('Вече има участник с това име', 'info'); return; }
      current.people.push({ id: XM.uid(), name: name, likes: $('#p-likes').value.trim(), seen: false });
      $('#p-name').value = ''; $('#p-likes').value = '';
      save(); renderGroup(); $('#p-name').focus();
    }
    $('#p-add').addEventListener('click', addPerson);
    $('#p-name').addEventListener('keydown', function (e) { if (e.keyCode === 13) addPerson(); });

    XM.on($('#people'), 'click', '[data-remove]', function (e, b) {
      var id = b.getAttribute('data-remove');
      current.people = current.people.filter(function (p) { return p.id !== id; });
      current.exclude = current.exclude.filter(function (x) { return x[0] !== id && x[1] !== id; });
      save(); renderGroup();
    });
    $('#x-add').addEventListener('click', function () {
      var a = $('#x-a').value, b = $('#x-b').value;
      if (!a || !b || a === b) { XM.toast('Избери двама различни участници', 'info'); return; }
      if (forbidden(current, a, b)) { XM.toast('Тази двойка вече е добавена', 'info'); return; }
      current.exclude.push([a, b]);
      if (current.draw && forbidden(current, a, current.draw[a]) || current.draw && forbidden(current, b, current.draw[b])) XM.toast('Внимание: текущото теглене нарушава двойката. Тегли наново.', 'info');
      save(); renderGroup();
    });
    XM.on($('#pairs'), 'click', '[data-unpair]', function (e, b) { current.exclude.splice(parseInt(b.getAttribute('data-unpair'), 10), 1); save(); renderGroup(); });

    XM.on($('#draw-panel'), 'click', '#do-draw', doDraw);
    XM.on($('#draw-panel'), 'click', '#pass-mode', passStart);
    XM.on($('#draw-panel'), 'click', '#show-all', showAllPairs);
    XM.on($('#draw-panel'), 'click', '#redraw', function () {
      var m = XM.modal('<h2>Тегли наново?</h2><p>Старите двойки ще изчезнат и всички трябва да видят своя човек отново.</p>' +
        '<div class="btn-row"><button class="btn btn-gold" id="re-yes">' + XM.icon('refresh') + 'Тегли наново</button><button class="btn btn-ghost" id="re-unlock">Отключи списъка</button><button class="btn btn-ghost" id="re-no">Откажи</button></div>');
      $('#re-yes', m.el).addEventListener('click', function () { m.close(); doDraw(); });
      $('#re-unlock', m.el).addEventListener('click', function () { current.draw = null; save(); m.close(); renderGroup(); XM.toast('Списъкът е отключен. Можеш да добавяш хора.'); });
      $('#re-no', m.el).addEventListener('click', m.close);
    });

    // Режим „подай телефона“
    var pass = $('#pass');
    XM.on(pass, 'click', '[data-me]', function (e, b) { passConfirm(b.getAttribute('data-me')); });
    XM.on(pass, 'click', '[data-reveal]', function (e, b) { passReveal(b.getAttribute('data-reveal')); });
    XM.on(pass, 'click', '#pass-back', passStart);
    XM.on(pass, 'click', '#pass-hide', passStart);
    XM.on(pass, 'click', '#pass-exit', passExit);
    XM.on(pass, 'input', '#pass-q', function (e, inp) {
      var q = inp.value.trim().toLowerCase();
      XM.$$('#pass-names [data-me]').forEach(function (b) { b.style.display = !q || b.textContent.toLowerCase().indexOf(q) !== -1 ? '' : 'none'; });
    });
    XM.on(pass, 'keydown', '#pass-q', function (e, inp) {
      if (e.keyCode !== 13) return;
      var vis = XM.$$('#pass-names [data-me]').filter(function (b) { return b.style.display !== 'none'; });
      if (vis.length === 1) passConfirm(vis[0].getAttribute('data-me'));
    });
  }

  XM.ready(function () {
    bind();
    renderGroups();
  });
})();
