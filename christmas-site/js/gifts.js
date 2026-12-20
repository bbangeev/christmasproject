/* =====================================================================
   Идеи за подаръци
   Филтрира и подрежда базата GIFTS (js/data/gifts-data.js) по това колко
   пасва на човека. Пази филтрите и любимите в localStorage.
   ===================================================================== */
(function () {
  'use strict';

  var $ = XM.$;
  var KIND = { b: ['Купен', 'tag'], d: ['На ръка', 'tag tag-green'], e: ['Преживяване', 'tag tag-gold'] };
  var PAGE = 20;

  /* Идеите като обекти с номер (номерът служи за „Любими“) */
  var ideas = GIFTS.map(function (g, i) {
    return { id: i, title: g[0], price: g[1], kind: g[2], who: g[3], ages: g[4], gender: g[5], ints: g[6].split(' '), desc: g[7], why: g[8] };
  });

  var DEFAULT = { who: '', age: '', gender: '', ints: [], budget: 50, kinds: ['b', 'd', 'e'], q: '' };
  var state = XM.extend(XM.extend({}, DEFAULT), XM.store.get('gifts.filters', {}));
  var favs = XM.store.get('gifts.favs', []);
  var shown = PAGE;

  /* ---------- Линкове към онлайн магазини ---------- */
  function shopLinks(q) {
    var e = encodeURIComponent(q);
    return [
      ['eMAG', 'https://www.emag.bg/search/' + e],
      ['Ozone', 'https://www.google.com/search?q=' + encodeURIComponent('site:ozone.bg ' + q)],
      ['Pazaruvaj', 'https://www.pazaruvaj.com/CategorySearch.php?st=' + e]
    ];
  }

  /* ---------- Колко пасва една идея (0 до 100) ---------- */
  function score(it) {
    var s = 0;
    // За кого: 30 точки
    if (!state.who || it.who === '*' || it.who.indexOf(state.who) !== -1) s += 30;
    // Възраст: 25 точки
    if (!state.age || it.ages.indexOf(state.age) !== -1) s += 25;
    // Интереси: до 35 точки
    if (!state.ints.length) s += 35;
    else {
      var hit = 0;
      for (var i = 0; i < state.ints.length; i++) if (it.ints.indexOf(state.ints[i]) !== -1) hit++;
      if (hit) s += 20 + Math.min(hit, 2) * 7.5;
    }
    // Колко близо е до бюджета: до 10 точки (подаръкът не е прекалено евтин за бюджета)
    s += fit(it) * 10;
    return Math.round(s);
  }

  /** От 0 до 1: колко добре цената пасва на бюджета (най-добре е около 60% от него). */
  function fit(it) {
    if (it.kind === 'd') return 0.8;
    var b = Math.min(state.budget, 200);
    return XM.clamp(1 - Math.abs(it.price - b * 0.6) / b, 0, 1);
  }
  /** Псевдослучаен, но стабилен за деня ключ за разбъркване на списъка. */
  function mixKey(i) {
    var x = Math.sin((i + 1) * 12.9898 + XM.today().getDate() * 78.233) * 43758.5453;
    return x - Math.floor(x);
  }
  function hasPrefs() { return !!(state.who || state.age || state.ints.length); }

  /** Идеите, които минават строгите филтри, подредени по съвпадение. */
  function matches() {
    var q = state.q.toLowerCase(), list = [];
    for (var i = 0; i < ideas.length; i++) {
      var it = ideas[i];
      if (state.budget < 200 && it.price > state.budget) continue;
      if (state.kinds.indexOf(it.kind) === -1) continue;
      if (state.gender && it.gender !== 'a' && it.gender !== state.gender) continue;
      if (q && (it.title + ' ' + it.desc).toLowerCase().indexOf(q) === -1) continue;
      list.push({ it: it, score: score(it), mix: mixKey(i) });
    }
    if (hasPrefs()) list.sort(function (a, b) { return b.score - a.score || fit(b.it) - fit(a.it); });
    // без предпочитания показваме разнообразна смес (различни цени и видове), еднаква за деня
    else list.sort(function (a, b) { return a.mix - b.mix; });
    return list;
  }

  /* ---------- Карта с идея ---------- */
  function card(it, sc) {
    var fav = favs.indexOf(it.id) !== -1, links = '', sl = shopLinks(it.title.replace(/[„“"]/g, ''));
    if (it.kind === 'b') for (var i = 0; i < sl.length; i++) links += '<a class="shop-link" href="' + sl[i][1] + '" target="_blank" rel="noopener">' + sl[i][0] + XM.icon('external') + '</a>';
    if (it.kind === 'd') links = '<button class="shop-link" data-go="diy">Виж „Направи си сам“' + XM.icon('chevronRight') + '</button>';
    var interests = '';
    for (var k = 0; k < it.ints.length; k++) interests += '<span class="tag">' + intName(it.ints[k]) + '</span>';
    return '<div class="card idea fade-in" id="idea-' + it.id + '">' +
      '<div class="idea-top"><h3>' + XM.esc(it.title) + '</h3><span class="price">' + (it.price ? 'около ' + XM.money(it.price) : 'безплатно') + '</span></div>' +
      '<div><span class="' + KIND[it.kind][1] + '">' + KIND[it.kind][0] + '</span>' + interests + '</div>' +
      '<p class="desc">' + XM.esc(it.desc) + '</p>' +
      '<p class="why">' + XM.icon('check') + '<span>' + XM.esc(it.why) + '</span></p>' +
      (sc != null ? '<div class="match"><b>' + sc + '%</b> съвпадение<div class="progress"><span style="width:' + sc + '%"></span></div></div>' : '') +
      '<div class="idea-actions">' + links +
        '<button class="btn btn-ghost btn-icon fav-btn' + (fav ? ' on' : '') + '" data-fav="' + it.id + '" aria-label="' + (fav ? 'Махни от любими' : 'Добави в любими') + '">' + XM.icon(fav ? 'heartFill' : 'heart') + '</button>' +
      '</div></div>';
  }

  function intName(key) {
    for (var i = 0; i < GIFT_INTERESTS.length; i++) if (GIFT_INTERESTS[i][0] === key) return GIFT_INTERESTS[i][1];
    return key;
  }

  /* ---------- Рисуване ---------- */
  function renderFilters() {
    var who = '<button class="chip' + (!state.who ? ' active' : '') + '" data-v="">Всеки</button>';
    for (var i = 0; i < GIFT_WHO.length; i++) who += '<button class="chip' + (state.who === GIFT_WHO[i][0] ? ' active' : '') + '" data-v="' + GIFT_WHO[i][0] + '">' + GIFT_WHO[i][1] + '</button>';
    $('#f-who').innerHTML = who;
    var ints = '';
    for (var j = 0; j < GIFT_INTERESTS.length; j++) ints += '<button class="chip' + (state.ints.indexOf(GIFT_INTERESTS[j][0]) !== -1 ? ' active' : '') + '" data-v="' + GIFT_INTERESTS[j][0] + '">' + GIFT_INTERESTS[j][1] + '</button>';
    $('#f-int').innerHTML = ints;
    $('#f-age').value = state.age;
    XM.$$('#f-gender .chip').forEach(function (c) { c.className = 'chip' + (c.getAttribute('data-v') === state.gender ? ' active' : ''); });
    XM.$$('#f-kind .chip').forEach(function (c) { c.className = 'chip' + (state.kinds.indexOf(c.getAttribute('data-v')) !== -1 ? ' active' : ''); });
    $('#f-budget').value = state.budget;
    $('#budget-out').textContent = state.budget >= 200 ? '200 € и повече' : XM.money(state.budget);
    $('#f-search').value = state.q;
  }

  function renderResults() {
    var list = matches(), html = '';
    var prefs = hasPrefs();
    for (var i = 0; i < Math.min(shown, list.length); i++) html += card(list[i].it, prefs ? list[i].score : null);
    if (!list.length) html = '<div class="empty" style="width:100%">' + XM.icon('search') + '<p>Няма идеи с тези филтри. Опитай с по-голям бюджет или по-малко интереси.</p></div>';
    $('#results').innerHTML = html;
    var perfect = 0;
    for (var k = 0; k < list.length; k++) if (list[k].score >= 90) perfect++;
    $('#results-info').textContent = list.length + ' ' + XM.plural(list.length, 'идея', 'идеи') + ' в бюджета' +
      (prefs ? (perfect ? ', от които ' + perfect + ' пасват отлично' : '') + '.' : '. Избери за кого, възраст и интереси, за да ги подредим по съвпадение.');
    $('#more').className = 'btn btn-ghost' + (list.length > shown ? '' : ' hidden');
    XM.store.set('gifts.filters', state);
  }

  function renderFavs() {
    var html = '';
    for (var i = 0; i < favs.length; i++) if (ideas[favs[i]]) html += card(ideas[favs[i]]);
    if (!favs.length) html = '<div class="empty" style="width:100%">' + XM.icon('heart') + '<p>Още нямаш любими. Натисни сърцето на някоя идея, за да я запазиш тук.</p></div>';
    $('#favs').innerHTML = html;
    $('#fav-count').textContent = favs.length;
  }

  function renderDiy() {
    var done = XM.store.get('gifts.diy', {}), html = '';
    for (var i = 0; i < DIY.length; i++) {
      var d = DIY[i], steps = '';
      for (var s = 0; s < d.steps.length; s++) steps += '<li class="' + (done[i + '-' + s] ? 'done' : '') + '" data-step="' + i + '-' + s + '">' + XM.esc(d.steps[s]) + '</li>';
      html += '<div class="card diy-card"><h3>' + XM.icon(d.icon) + XM.esc(d.title) + '</h3>' +
        '<div class="diy-meta"><span class="tag tag-gold">' + d.time + '</span><span class="tag tag-green">около ' + XM.money(d.price) + '</span></div>' +
        '<p class="diy-need"><b>Нужни са ти:</b> ' + XM.esc(d.need.join(', ')) + '</p>' +
        '<h4>Стъпки</h4><ol>' + steps + '</ol><p class="hint">Натисни стъпка, за да я отметнеш.</p></div>';
    }
    $('#diy').innerHTML = html;
  }

  function renderShops() {
    var html = '';
    for (var i = 0; i < VARNA_SHOPS.length; i++) {
      var s = VARNA_SHOPS[i];
      var map = 'https://www.google.com/maps/search/' + encodeURIComponent(s.name + ' Варна');
      html += '<div class="card shop-card"><div class="shop-type"><span class="tag tag-gold">' + s.type + '</span></div>' +
        '<h3>' + XM.esc(s.name) + '</h3><div class="where">' + XM.icon('pin') + XM.esc(s.where) + '</div>' +
        '<p>' + XM.esc(s.note) + '</p><a class="btn btn-ghost btn-sm" href="' + map + '" target="_blank" rel="noopener">' + XM.icon('map') + 'Карта</a></div>';
    }
    $('#shops').innerHTML = html;
    renderOnline();
  }

  function renderOnline() {
    var q = $('#online-q').value.trim() || 'коледен подарък', l = shopLinks(q), html = '';
    for (var i = 0; i < l.length; i++) html += '<a class="btn btn-sm" href="' + l[i][1] + '" target="_blank" rel="noopener">' + XM.icon('search') + 'Търси в ' + l[i][0] + '</a>';
    $('#online-links').innerHTML = html;
  }

  /* ---------- Табове ---------- */
  function showTab(name) {
    XM.$$('.tab').forEach(function (t) { t.className = 'tab' + (t.getAttribute('data-tab') === name ? ' active' : ''); });
    ['ideas', 'favs', 'diy', 'shops'].forEach(function (n) {
      $('#tab-' + n).className = (n === 'ideas' ? 'split' : '') + (n === name ? '' : ' hidden');
    });
    if (name === 'favs') renderFavs();
  }

  /* ---------- Събития ---------- */
  function bind() {
    XM.on($('#f-who'), 'click', '.chip', function (e, c) { state.who = c.getAttribute('data-v'); shown = PAGE; renderFilters(); renderResults(); });
    XM.on($('#f-int'), 'click', '.chip', function (e, c) {
      var v = c.getAttribute('data-v'), i = state.ints.indexOf(v);
      if (i === -1) state.ints.push(v); else state.ints.splice(i, 1);
      shown = PAGE; renderFilters(); renderResults();
    });
    XM.on($('#f-gender'), 'click', '.chip', function (e, c) { state.gender = c.getAttribute('data-v'); renderFilters(); renderResults(); });
    XM.on($('#f-kind'), 'click', '.chip', function (e, c) {
      var v = c.getAttribute('data-v'), i = state.kinds.indexOf(v);
      if (i === -1) state.kinds.push(v); else if (state.kinds.length > 1) state.kinds.splice(i, 1);
      renderFilters(); renderResults();
    });
    $('#f-age').addEventListener('change', function () { state.age = this.value; renderResults(); });
    $('#f-budget').addEventListener('input', function () {
      state.budget = parseInt(this.value, 10);
      $('#budget-out').textContent = state.budget >= 200 ? '200 € и повече' : XM.money(state.budget);
      renderResults();
    });
    $('#f-search').addEventListener('input', function () { state.q = this.value.trim(); shown = PAGE; renderResults(); });
    $('#f-reset').addEventListener('click', function () { state = JSON.parse(JSON.stringify(DEFAULT)); shown = PAGE; renderFilters(); renderResults(); });
    $('#filters-toggle').addEventListener('click', function () {
      var f = $('#filters'); f.className = 'card filters' + (f.className.indexOf('open') === -1 ? ' open' : '');
    });
    $('#more').addEventListener('click', function () { shown += PAGE; renderResults(); });

    // Любими (работи и в резултатите, и в таба „Любими“)
    XM.on(document.body, 'click', '[data-fav]', function (e, b) {
      var id = parseInt(b.getAttribute('data-fav'), 10), i = favs.indexOf(id);
      if (i === -1) { favs.push(id); XM.toast('Добавено в любими', 'heart'); } else favs.splice(i, 1);
      XM.store.set('gifts.favs', favs);
      var on = favs.indexOf(id) !== -1;
      XM.$$('[data-fav="' + id + '"]').forEach(function (x) { x.className = 'btn btn-ghost btn-icon fav-btn' + (on ? ' on' : ''); x.innerHTML = XM.icon(on ? 'heartFill' : 'heart'); });
      $('#fav-count').textContent = favs.length;
      if ($('#tab-favs').className.indexOf('hidden') === -1) renderFavs();
    });
    XM.on(document.body, 'click', '[data-go]', function (e, b) { showTab(b.getAttribute('data-go')); window.scrollTo(0, 0); });

    // „Изненадай ме“: случайна идея от добрите съвпадения
    $('#surprise').addEventListener('click', function () {
      var list = matches();
      if (!list.length) { XM.toast('Няма идеи с тези филтри', 'info'); return; }
      var top = list.filter(function (x) { return x.score >= list[0].score - 15; });
      var pick = XM.pick(top);
      var m = XM.modal('<span class="eyebrow">Изненада</span><h2>Какво ще кажеш за това?</h2>' + card(pick.it, pick.score) +
        '<div class="btn-row" style="margin-top:14px"><button class="btn btn-gold" id="again">' + XM.icon('dice') + 'Друга идея</button></div>');
      $('#again', m.el).addEventListener('click', function () { m.close(); $('#surprise').click(); });
    });

    // Стъпки в „Направи си сам“
    XM.on($('#diy'), 'click', '[data-step]', function (e, li) {
      var done = XM.store.get('gifts.diy', {}), k = li.getAttribute('data-step');
      done[k] = !done[k]; XM.store.set('gifts.diy', done);
      li.className = done[k] ? 'done' : '';
    });

    $('#online-q').addEventListener('input', renderOnline);
    XM.$$('.tab').forEach(function (t) { t.addEventListener('click', function () { showTab(t.getAttribute('data-tab')); }); });
  }

  XM.ready(function () {
    var opts = '';
    for (var i = 0; i < GIFT_AGES.length; i++) opts += '<option value="' + GIFT_AGES[i][0] + '">' + GIFT_AGES[i][1] + '</option>';
    $('#f-age').innerHTML += opts;
    bind();
    renderFilters();
    renderResults();
    renderDiy();
    renderShops();
    $('#fav-count').textContent = favs.length;
    if (/#(favs|diy|shops)/.test(location.hash)) showTab(location.hash.slice(1));
  });
})();
