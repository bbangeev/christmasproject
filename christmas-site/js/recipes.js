/* =====================================================================
   Български коледни рецепти
   - търсене и филтри (постно, празнично, сладко, време, трудност, регион);
   - рецепта с преизчисляване на продуктите по порции, отметки и таймери;
   - принтиране и „Любими“;
   - „Наредете трапезата за Бъдни вечер“ (7, 9 или 11 ястия);
   - „Знаете ли, че...“: факти с теми, случаен факт и подреждане.
   ===================================================================== */
(function () {
  'use strict';

  var $ = XM.$;
  var CAT = { post: ['Постно', 'tag tag-green'], fest: ['Празнично', 'tag tag-red'], sweet: ['Сладко', 'tag tag-gold'] };
  var DIFF = ['', 'Лесно', 'Средно', 'Трудно'];
  var favs = XM.store.get('recipes.favs', []);
  var filt = { q: '', cat: '', time: '', diff: '', region: '' };

  function byId(id) { for (var i = 0; i < RECIPES.length; i++) if (RECIPES[i].id === id) return RECIPES[i]; return null; }
  function timeText(min) { return min < 60 ? min + ' мин' : Math.floor(min / 60) + ' ч' + (min % 60 ? ' ' + (min % 60) + ' мин' : ''); }

  /* Рисунки за картите според вида */
  var ART = {
    post: '<svg viewBox="0 0 100 100"><ellipse cx="50" cy="62" rx="38" ry="12" fill="#f5efe3" opacity=".9"/><path d="M16 56c0 16 15 26 34 26s34-10 34-26z" fill="#c9a24a"/><ellipse cx="50" cy="56" rx="34" ry="9" fill="#f4d692"/><circle cx="40" cy="54" r="3" fill="#fff"/><circle cx="48" cy="57" r="3" fill="#fff"/><circle cx="57" cy="54" r="3" fill="#fff"/><circle cx="63" cy="57" r="3" fill="#fff"/><path d="M40 40c0-5 4-5 4-10M52 40c0-5 4-5 4-10M64 40c0-5 4-5 4-10" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/></svg>',
    fest: '<svg viewBox="0 0 100 100"><ellipse cx="50" cy="62" rx="40" ry="16" fill="#f5efe3"/><ellipse cx="50" cy="60" rx="30" ry="11" fill="#e8dcc5"/><path d="M30 58c4-12 36-12 40 0-4 8-36 8-40 0z" fill="#9a4a2a"/><path d="M36 56c6-4 22-4 28 0" stroke="#c76a3a" stroke-width="3" fill="none"/><circle cx="72" cy="52" r="4" fill="#2f8a61"/><circle cx="28" cy="52" r="4" fill="#2f8a61"/></svg>',
    sweet: '<svg viewBox="0 0 100 100"><path d="M50 18l8 18 20 2-15 13 5 20-18-11-18 11 5-20-15-13 20-2z" fill="#d8a15a"/><path d="M50 28l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 3"/><circle cx="30" cy="78" r="10" fill="#c98a45"/><circle cx="30" cy="78" r="6" fill="none" stroke="#fff" stroke-width="1.5"/><circle cx="70" cy="80" r="8" fill="#e0b070"/></svg>'
  };

  /* Снимка на ястието (images/recipes/<id>.jpg) или рисунката, ако няма */
  var PHOTOS = typeof RECIPE_PHOTOS !== 'undefined' ? RECIPE_PHOTOS : {};
  function photoSrc(r) { return PHOTOS[r.id] ? 'images/recipes/' + r.id + '.jpg' : ''; }
  function cardArt(r) {
    var src = photoSrc(r);
    return src ? '<img class="rc-photo" src="' + src + '" alt="' + XM.esc(r.title) + '" loading="lazy">' : ART[r.cat];
  }
  function creditText(p) { return 'Снимка: ' + XM.esc(p.a) + ', ' + XM.esc(p.l) + ', Wikimedia Commons'; }
  function renderCredits() {
    var el = $('#photo-credits'), html = '';
    if (!el) return;
    for (var i = 0; i < RECIPES.length; i++) {
      var r = RECIPES[i], p = PHOTOS[r.id];
      if (!p) continue;
      html += '<li><b>' + XM.esc(r.title) + '</b>: ' + XM.esc(p.a) + ', ' + XM.esc(p.l) +
        ' (<a href="' + XM.esc(p.u) + '" target="_blank" rel="noopener">източник</a>)</li>';
    }
    el.innerHTML = html;
  }

  /* ---------------------------------------------------------------
     Списък с рецепти
     --------------------------------------------------------------- */
  function matches(r) {
    if (filt.cat === 'fav' && favs.indexOf(r.id) === -1) return false;
    if (filt.cat && filt.cat !== 'fav' && r.cat !== filt.cat) return false;
    if (filt.time) {
      var t = parseInt(filt.time, 10);
      if (t === 999 ? r.time <= 120 : r.time > t) return false;
    }
    if (filt.diff && r.diff !== parseInt(filt.diff, 10)) return false;
    if (filt.region && r.region !== filt.region) return false;
    if (filt.q) {
      var text = (r.title + ' ' + r.region + ' ' + r.origin + ' ' + r.ing.map(function (x) { return x[2]; }).join(' ')).toLowerCase();
      if (text.indexOf(filt.q.toLowerCase()) === -1) return false;
    }
    return true;
  }

  function diffDots(d) { return '<span class="diff-dots" title="' + DIFF[d] + '"><i class="on"></i><i class="' + (d > 1 ? 'on' : '') + '"></i><i class="' + (d > 2 ? 'on' : '') + '"></i></span>' + DIFF[d]; }

  function renderList() {
    var html = '', n = 0;
    for (var i = 0; i < RECIPES.length; i++) {
      var r = RECIPES[i];
      if (!matches(r)) continue;
      n++;
      var fav = favs.indexOf(r.id) !== -1;
      html += '<div class="card recipe-card fade-in" data-open="' + r.id + '" tabindex="0" role="button">' +
        '<div class="rc-art ' + r.cat + (photoSrc(r) ? ' has-photo' : '') + '">' + cardArt(r) +
          '<button class="btn btn-icon btn-ghost rc-fav' + (fav ? ' on' : '') + '" data-fav="' + r.id + '" aria-label="Любима">' + XM.icon(fav ? 'heartFill' : 'heart') + '</button></div>' +
        '<div class="rc-body"><div><span class="' + CAT[r.cat][1] + '">' + CAT[r.cat][0] + '</span><span class="tag">' + XM.esc(r.region) + '</span></div>' +
        '<h3>' + XM.esc(r.title) + '</h3><p>' + XM.esc(r.meaning.split('. ')[0]) + '.</p>' +
        '<div class="rc-meta"><span>' + XM.icon('clock') + timeText(r.time) + '</span><span>' + diffDots(r.diff) + '</span><span>' + XM.icon('users') + r.serves + '</span></div></div></div>';
    }
    if (!n) html = '<div class="empty" style="width:100%">' + XM.icon('search') + '<p>Няма рецепти с тези филтри.</p></div>';
    $('#r-grid').innerHTML = html;
    $('#r-info').textContent = n + ' от ' + RECIPES.length + ' рецепти';
  }

  /* ---------------------------------------------------------------
     Порции: преизчисляване и хубав запис на количествата
     --------------------------------------------------------------- */
  function fmtQty(q, unit) {
    if (q == null) return 'на вкус';
    var v;
    if ((unit === 'г' || unit === 'мл') && q >= 20) v = Math.round(q / 10) * 10;
    else if (unit === 'кг' || unit === 'л') v = Math.round(q * 10) / 10;
    else {
      v = q >= 3 ? Math.round(q) : Math.round(q * 2) / 2;
      if (v === 0) v = 0.5;
    }
    if (unit === 'г' && v >= 1000) return String(Math.round(v / 100) / 10).replace('.', ',') + ' кг';
    if (unit === 'мл' && v >= 1000) return String(Math.round(v / 100) / 10).replace('.', ',') + ' л';
    var whole = Math.floor(v), half = v - whole >= 0.5;
    var s = unit === 'кг' || unit === 'л' ? String(v).replace('.', ',') : (whole ? whole : '') + (half ? (whole ? ' и ½' : '½') : '');
    return s + (unit ? ' ' + unit : '');
  }

  /* ---------------------------------------------------------------
     Рецептата в прозорец
     --------------------------------------------------------------- */
  var openRecipe = null, servings = 0;

  function ingHtml(r) {
    var k = servings / r.serves, html = '';
    for (var i = 0; i < r.ing.length; i++) {
      var x = r.ing[i];
      html += '<li><b>' + fmtQty(x[0] == null ? null : x[0] * k, x[1]) + '</b><span>' + XM.esc(x[2]) + '</span></li>';
    }
    return html;
  }

  function showRecipe(id) {
    var r = byId(id);
    if (!r) return;
    openRecipe = r; servings = r.serves;
    var done = XM.store.get('recipes.steps.' + r.id, []);
    var steps = '';
    for (var i = 0; i < r.steps.length; i++) {
      var s = r.steps[i], d = done.indexOf(i) !== -1;
      steps += '<li class="' + (d ? 'done' : '') + '"><label><input type="checkbox" data-step="' + i + '"' + (d ? ' checked' : '') + '><span><span class="st-num">' + (i + 1) + '.</span>' + XM.esc(s[0]) + '</span></label>' +
        (s[1] ? '<button class="btn btn-ghost btn-sm" data-timer="' + i + '">' + XM.icon('timer') + timeText(s[1]) + '</button>' : '') + '</li>';
    }
    var fav = favs.indexOf(r.id) !== -1;
    var ph = PHOTOS[r.id];
    var m = XM.modal('<div class="recipe-view">' +
      (ph ? '<figure class="rv-photo"><img src="' + photoSrc(r) + '" alt="' + XM.esc(r.title) + '">' +
        '<figcaption><a href="' + XM.esc(ph.u) + '" target="_blank" rel="noopener">' + creditText(ph) + '</a></figcaption></figure>' : '') +
      '<span class="eyebrow">' + XM.esc(r.region) + '</span><h2>' + XM.esc(r.title) + '</h2>' +
      '<div class="rv-tags"><span class="' + CAT[r.cat][1] + '">' + CAT[r.cat][0] + '</span><span class="tag">' + timeText(r.time) + '</span><span class="tag">' + DIFF[r.diff] + '</span></div>' +
      '<div class="rv-story"><div><h4>' + XM.icon('map') + 'Откъде идва</h4><p>' + XM.esc(r.origin) + '</p></div>' +
      '<div><h4>' + XM.icon('sparkle') + 'Какво означава</h4><p>' + XM.esc(r.meaning) + '</p></div></div>' +
      '<div class="rv-cols"><div class="rv-ing"><h3>Продукти</h3>' +
        '<div class="servings"><span>Порции</span><button class="btn btn-ghost btn-icon" id="sv-minus" aria-label="По-малко порции">' + XM.icon('minus') + '</button><b id="sv-n">' + servings + '</b>' +
        '<button class="btn btn-ghost btn-icon" id="sv-plus" aria-label="Повече порции">' + XM.icon('plus') + '</button></div>' +
        '<ul class="ing-list" id="ing-list">' + ingHtml(r) + '</ul></div>' +
      '<div class="rv-steps"><h3>Приготвяне</h3><ol class="step-list" id="step-list">' + steps + '</ol></div></div>' +
      '<div class="btn-row rv-actions"><button class="btn btn-gold" id="rv-print">' + XM.icon('print') + 'Принтирай</button>' +
      '<button class="btn btn-ghost" id="rv-fav">' + XM.icon(fav ? 'heartFill' : 'heart') + (fav ? 'В любими' : 'Добави в любими') + '</button>' +
      '<button class="btn btn-ghost" id="rv-reset">' + XM.icon('refresh') + 'Изчисти отметките</button></div></div>', { wide: true });

    function setServ(n) {
      servings = XM.clamp(n, 1, 40);
      $('#sv-n', m.el).textContent = servings;
      $('#ing-list', m.el).innerHTML = ingHtml(r);
    }
    $('#sv-minus', m.el).addEventListener('click', function () { setServ(servings - 1); });
    $('#sv-plus', m.el).addEventListener('click', function () { setServ(servings + 1); });
    XM.on(m.el, 'change', '[data-step]', function (e, cb) {
      var idx = parseInt(cb.getAttribute('data-step'), 10), list = XM.store.get('recipes.steps.' + r.id, []);
      var p = list.indexOf(idx);
      if (cb.checked && p === -1) list.push(idx);
      if (!cb.checked && p !== -1) list.splice(p, 1);
      XM.store.set('recipes.steps.' + r.id, list);
      cb.parentNode.parentNode.className = cb.checked ? 'done' : '';
      if (list.length === r.steps.length) { XM.toast('Готово! Добър апетит!', 'check'); XM.confetti(50); }
    });
    XM.on(m.el, 'click', '[data-timer]', function (e, b) {
      var idx = parseInt(b.getAttribute('data-timer'), 10);
      startTimer(r.title + ', стъпка ' + (idx + 1), r.steps[idx][1]);
    });
    $('#rv-print', m.el).addEventListener('click', function () { printRecipe(r); });
    $('#rv-fav', m.el).addEventListener('click', function () {
      toggleFav(r.id);
      var on = favs.indexOf(r.id) !== -1;
      this.innerHTML = XM.icon(on ? 'heartFill' : 'heart') + (on ? 'В любими' : 'Добави в любими');
    });
    $('#rv-reset', m.el).addEventListener('click', function () {
      XM.store.set('recipes.steps.' + r.id, []);
      XM.$$('[data-step]', m.el).forEach(function (cb) { cb.checked = false; cb.parentNode.parentNode.className = ''; });
    });
  }

  function toggleFav(id) {
    var i = favs.indexOf(id);
    if (i === -1) { favs.push(id); XM.toast('Добавено в любими', 'heart'); } else favs.splice(i, 1);
    XM.store.set('recipes.favs', favs);
    renderList();
  }

  /* ---------------------------------------------------------------
     Принтиране
     --------------------------------------------------------------- */
  function printHtml(html) {
    $('#print-area').innerHTML = html;
    document.body.className += ' printing';
    window.print();
    setTimeout(function () { document.body.className = document.body.className.replace(/\s*printing/g, ''); }, 500);
  }
  function printRecipe(r) {
    var k = servings / r.serves, ing = '', st = '';
    for (var i = 0; i < r.ing.length; i++) ing += '<li><b>' + fmtQty(r.ing[i][0] == null ? null : r.ing[i][0] * k, r.ing[i][1]) + '</b> ' + XM.esc(r.ing[i][2]) + '</li>';
    for (var j = 0; j < r.steps.length; j++) st += '<li>' + XM.esc(r.steps[j][0]) + (r.steps[j][1] ? ' (' + timeText(r.steps[j][1]) + ')' : '') + '</li>';
    printHtml('<h1>' + XM.esc(r.title) + '</h1><p>' + XM.esc(r.region) + ' · ' + timeText(r.time) + ' · ' + servings + ' порции</p>' +
      '<p><b>Откъде идва:</b> ' + XM.esc(r.origin) + '</p><p><b>Какво означава:</b> ' + XM.esc(r.meaning) + '</p>' +
      '<h2>Продукти</h2><ul>' + ing + '</ul><h2>Приготвяне</h2><ol>' + st + '</ol><p style="margin-top:20px">Коледно броене</p>');
  }

  /* ---------------------------------------------------------------
     Таймери (може да вървят няколко наведнъж)
     --------------------------------------------------------------- */
  var timers = [];
  function beep() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext, ctx = new AC();
      [0, 0.35, 0.7].forEach(function (t) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0.25, ctx.currentTime + t);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.3);
        o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.3);
      });
    } catch (e) { /* няма звук */ }
  }
  function startTimer(name, minutes) {
    var t = { id: XM.uid(), name: name, end: Date.now() + minutes * 60000, rang: false };
    timers.push(t);
    renderTimers();
    XM.toast('Таймерът е пуснат: ' + timeText(minutes), 'timer');
  }
  function renderTimers() {
    var html = '';
    for (var i = 0; i < timers.length; i++) {
      var t = timers[i], left = Math.max(0, Math.round((t.end - Date.now()) / 1000));
      html += '<div class="timer' + (left === 0 ? ' ring' : '') + '">' + XM.icon(left === 0 ? 'bell' : 'timer') +
        '<div class="t-main"><div class="t-name">' + XM.esc(t.name) + '</div><div class="t-time">' + (left === 0 ? 'Готово!' : Math.floor(left / 60) + ':' + XM.pad(left % 60)) + '</div></div>' +
        '<button data-stop="' + t.id + '" aria-label="Спри таймера">' + XM.icon('close') + '</button></div>';
    }
    $('#timers').innerHTML = html;
  }
  setInterval(function () {
    if (!timers.length) return;
    for (var i = 0; i < timers.length; i++) {
      if (!timers[i].rang && Date.now() >= timers[i].end) { timers[i].rang = true; beep(); XM.toast('Готово: ' + timers[i].name, 'bell'); }
    }
    renderTimers();
  }, 1000);

  /* ---------------------------------------------------------------
     Наредете трапезата за Бъдни вечер
     --------------------------------------------------------------- */
  var COUNT_MEANING = {
    7: '7 ястия, колкото са дните в седмицата.',
    9: '9 ястия, колкото са месеците, през които майката носи детето.',
    11: '11 ястия, колкото са апостолите без Юда.'
  };
  // Задължителни ястия по ред на важност, после останалите постни
  var MUST = ['pita', 'bob', 'zhito', 'med-orehi', 'sarmi-loza', 'oshav', 'chushki-bob'];
  var tableCount = XM.store.get('recipes.tableCount', 9), menu = [];

  function makeMenu(shuffle) {
    var must = MUST.slice(), rest = [];
    for (var i = 0; i < RECIPES.length; i++) if (RECIPES[i].table && must.indexOf(RECIPES[i].id) === -1) rest.push(RECIPES[i].id);
    if (shuffle) {
      // при „Друго меню“ сменяме част от гарнитурите, но питата, бобът и житото остават
      var fixed = must.slice(0, 4), swap = XM.shuffle(must.slice(4).concat(rest));
      menu = fixed.concat(swap).slice(0, tableCount);
    } else {
      menu = must.concat(rest).slice(0, tableCount);
    }
  }

  function tableArt(n) {
    var dots = '';
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / n, x = 150 + Math.cos(a) * 92, y = 150 + Math.sin(a) * 92;
      dots += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="19" fill="#f5efe3" stroke="#c9a24a" stroke-width="2"/>' +
        '<text x="' + x.toFixed(1) + '" y="' + (y + 6).toFixed(1) + '" text-anchor="middle" font-family="Playfair, Georgia, serif" font-size="17" font-weight="700" fill="#0b1730">' + (i + 1) + '</text>';
    }
    return '<svg viewBox="0 0 300 300" role="img" aria-label="Трапеза с ' + n + ' ястия">' +
      '<circle cx="150" cy="150" r="140" fill="#7a4a24"/><circle cx="150" cy="150" r="128" fill="#f2e3c4"/>' +
      '<circle cx="150" cy="150" r="128" fill="none" stroke="#d23b45" stroke-width="5" stroke-dasharray="10 8"/>' +
      '<circle cx="150" cy="150" r="40" fill="#d8a15a"/><path d="M150 122v56M122 150h56" stroke="#a06a2a" stroke-width="5"/>' +
      '<circle cx="150" cy="150" r="40" fill="none" stroke="#a06a2a" stroke-width="2"/>' + dots + '</svg>';
  }

  function renderTable() {
    XM.$$('#t-count .chip').forEach(function (c) { c.className = 'chip' + (c.getAttribute('data-v') === String(tableCount) ? ' active' : ''); });
    $('#t-meaning').textContent = COUNT_MEANING[tableCount] + ' Нечетното число носи здраве и плодородие.';
    $('#t-art').innerHTML = tableArt(tableCount);
    var html = '';
    for (var i = 0; i < menu.length; i++) {
      var r = byId(menu[i]);
      html += '<div class="card-plain dish"><div class="dish-num">' + (i + 1) + '</div><div><h3>' + XM.esc(r.title) + '</h3>' +
        '<p>' + XM.esc(r.meaning.split('. ')[0]) + '.</p><button class="link-btn" data-open="' + r.id + '">Виж рецептата</button></div></div>';
    }
    $('#t-menu').innerHTML = html;
    XM.store.set('recipes.tableCount', tableCount);
  }

  /** Добавя ястията като задачи в страницата „Подготовка“, категория „Храна“. */
  function addToChecklist() {
    var tasks = XM.store.get('checklist.tasks', []), added = 0;
    var year = XM.today().getMonth() === 0 ? XM.today().getFullYear() - 1 : XM.today().getFullYear();
    for (var i = 0; i < menu.length; i++) {
      var text = 'Приготви: ' + byId(menu[i]).title, exists = false;
      for (var k = 0; k < tasks.length; k++) if (tasks[k].text === text) exists = true;
      if (!exists) { tasks.push({ id: XM.uid(), cat: 'food', text: text, done: false, due: year + '-12-24' }); added++; }
    }
    XM.store.set('checklist.tasks', tasks);
    XM.toast(added ? 'Добавени ' + added + ' задачи в „Подготовка“' : 'Ястията вече са в „Подготовка“', 'checklist');
  }

  function printMenu() {
    var list = '';
    for (var i = 0; i < menu.length; i++) list += '<li><b>' + XM.esc(byId(menu[i]).title) + '</b>. ' + XM.esc(byId(menu[i]).meaning.split('. ')[0]) + '.</li>';
    printHtml('<h1>Трапеза за Бъдни вечер</h1><p>' + COUNT_MEANING[tableCount] + '</p><ol>' + list + '</ol>');
  }

  /* ---------------------------------------------------------------
     Знаете ли, че...
     --------------------------------------------------------------- */
  var factTopic = '', factSort = 'topic', factOrder = FACTS.map(function (f, i) { return i; });

  function topicName(k) { for (var i = 0; i < FACT_TOPICS.length; i++) if (FACT_TOPICS[i][0] === k) return FACT_TOPICS[i][1]; return k; }

  function renderFacts() {
    var chips = '<button class="chip' + (!factTopic ? ' active' : '') + '" data-v="">Всички</button>';
    for (var t = 0; t < FACT_TOPICS.length; t++) chips += '<button class="chip' + (factTopic === FACT_TOPICS[t][0] ? ' active' : '') + '" data-v="' + FACT_TOPICS[t][0] + '">' + FACT_TOPICS[t][1] + '</button>';
    $('#f-topic').innerHTML = chips;
    var order = factSort === 'random' ? factOrder : FACTS.map(function (f, i) { return i; });
    var html = '', n = 0;
    for (var i = 0; i < order.length; i++) {
      var f = FACTS[order[i]];
      if (factTopic && f[0] !== factTopic) continue;
      n++;
      html += '<div class="card fact" id="fact-' + order[i] + '"><span class="f-num">' + (order[i] + 1) + '</span><span class="tag tag-gold">' + topicName(f[0]) + '</span><p>' + XM.esc(f[1]) + '</p></div>';
    }
    $('#f-grid').innerHTML = html;
    $('#f-info').textContent = n + ' ' + XM.plural(n, 'факт', 'факта') + (factTopic ? ' на тема „' + topicName(factTopic) + '“' : '');
  }

  function randomFact() {
    var i = XM.rand(FACTS.length), f = FACTS[i];
    var m = XM.modal('<span class="eyebrow">Знаете ли, че... № ' + (i + 1) + '</span><h2>' + topicName(f[0]) + '</h2><p style="font-size:19px">' + XM.esc(f[1]) + '</p>' +
      '<button class="btn btn-gold" id="next-fact">' + XM.icon('dice') + 'Още един факт</button>');
    $('#next-fact', m.el).addEventListener('click', function () { m.close(); randomFact(); });
  }

  /* ---------------------------------------------------------------
     Табове и събития
     --------------------------------------------------------------- */
  function showTab(name) {
    XM.$$('.tab').forEach(function (t) { t.className = 'tab' + (t.getAttribute('data-tab') === name ? ' active' : ''); });
    ['list', 'table', 'facts'].forEach(function (n) { $('#tab-' + n).className = n === name ? '' : 'hidden'; });
  }

  XM.ready(function () {
    renderCredits();
    // Региони за падащото меню
    var regions = [];
    for (var i = 0; i < RECIPES.length; i++) if (regions.indexOf(RECIPES[i].region) === -1) regions.push(RECIPES[i].region);
    regions.sort();
    $('#r-region').innerHTML += regions.map(function (r) { return '<option>' + XM.esc(r) + '</option>'; }).join('');
    $('#r-total').textContent = RECIPES.length;

    $('#r-search').addEventListener('input', function () { filt.q = this.value.trim(); renderList(); });
    XM.on($('#r-cat'), 'click', '.chip', function (e, c) {
      filt.cat = c.getAttribute('data-v');
      XM.$$('#r-cat .chip').forEach(function (x) { x.className = 'chip' + (x === c ? ' active' : ''); });
      renderList();
    });
    $('#r-time').addEventListener('change', function () { filt.time = this.value; renderList(); });
    $('#r-diff').addEventListener('change', function () { filt.diff = this.value; renderList(); });
    $('#r-region').addEventListener('change', function () { filt.region = this.value; renderList(); });

    XM.on(document.body, 'click', '[data-fav]', function (e, b) { e.stopPropagation(); toggleFav(b.getAttribute('data-fav')); });
    XM.on(document.body, 'click', '[data-open]', function (e, c) { if (!XM.closest(e.target, '[data-fav]')) showRecipe(c.getAttribute('data-open')); });
    XM.on(document.body, 'keydown', '[data-open]', function (e, c) { if (e.keyCode === 13 && c.tagName !== 'BUTTON') showRecipe(c.getAttribute('data-open')); });
    XM.on($('#timers'), 'click', '[data-stop]', function (e, b) {
      var id = b.getAttribute('data-stop');
      timers = timers.filter(function (t) { return t.id !== id; });
      renderTimers();
    });

    XM.on($('#t-count'), 'click', '.chip', function (e, c) { tableCount = parseInt(c.getAttribute('data-v'), 10); makeMenu(false); renderTable(); });
    $('#t-shuffle').addEventListener('click', function () { makeMenu(true); renderTable(); });
    $('#t-tasks').addEventListener('click', addToChecklist);
    $('#t-print').addEventListener('click', printMenu);

    XM.on($('#f-topic'), 'click', '.chip', function (e, c) { factTopic = c.getAttribute('data-v'); renderFacts(); });
    $('#f-sort').addEventListener('change', function () { factSort = this.value; factOrder = XM.shuffle(factOrder); renderFacts(); });
    $('#f-random').addEventListener('click', randomFact);

    XM.$$('.tab').forEach(function (t) { t.addEventListener('click', function () { showTab(t.getAttribute('data-tab')); }); });

    renderList();
    makeMenu(false);
    renderTable();
    renderFacts();
    if (/#(table|facts)/.test(location.hash)) showTab(location.hash.slice(1));
  });
})();
