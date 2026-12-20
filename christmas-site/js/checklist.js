/* =====================================================================
   Подготовка за празниците
   - списъци по категории с отметки, редакция, краен срок и прогрес;
   - бюджет: планирани и похарчени пари с графика по категории;
   - готови шаблони („Бъдни вечер“, „Коледно парти“ и др.).
   Задачите са в XM.store 'checklist.tasks' (ползва ги и страницата с рецепти).
   ===================================================================== */
(function () {
  'use strict';

  var $ = XM.$;
  var CATS = [
    { id: 'gifts', name: 'Подаръци', icon: 'gift', color: '#d23b45' },
    { id: 'food', name: 'Храна', icon: 'pot', color: '#2f8a61' },
    { id: 'decor', name: 'Украса', icon: 'tree', color: '#c79a3e' },
    { id: 'clean', name: 'Почистване', short: 'Чистене', icon: 'sparkle', color: '#3a5da8' },
    { id: 'cards', name: 'Картички', icon: 'letter', color: '#8c3b67' }
  ];

  var tasks = XM.store.get('checklist.tasks', []);
  var budget = XM.store.get('checklist.budget', { total: 0, items: [] });
  var show = 'all', editing = null;

  function saveTasks() { XM.store.set('checklist.tasks', tasks); }
  function saveBudget() { XM.store.set('checklist.budget', budget); }
  function catById(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i]; return CATS[0]; }

  /** Годината на сезона: през януари още е миналият декември. */
  function seasonYear() { var t = XM.today(); return t.getMonth() === 0 ? t.getFullYear() - 1 : t.getFullYear(); }
  function today0() { var t = XM.today(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); }
  function parseDate(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function daysLeft(s) { var d = parseDate(s); return d ? Math.round((d - today0()) / 86400000) : null; }

  function dueBadge(t) {
    if (!t.due) return '';
    var n = daysLeft(t.due), d = parseDate(t.due), txt = d.getDate() + ' ' + XM.months[d.getMonth()].slice(0, 3) + '.';
    var cls = 'due';
    if (!t.done && n < 0) { cls += ' late'; txt = 'закъсняла, ' + txt; }
    else if (!t.done && n <= 3) { cls += ' soon'; txt = n === 0 ? 'днес' : (n === 1 ? 'утре' : 'след ' + n + ' дни'); }
    return '<span class="' + cls + '">' + txt + '</span>';
  }

  /* ---------------------------------------------------------------
     Обзор най-отгоре
     --------------------------------------------------------------- */
  function renderOverview() {
    var done = 0, late = 0, soon = 0;
    for (var i = 0; i < tasks.length; i++) {
      if (tasks[i].done) { done++; continue; }
      var n = daysLeft(tasks[i].due);
      if (n != null && n < 0) late++;
      else if (n != null && n <= 3) soon++;
    }
    var pct = tasks.length ? Math.round(done * 100 / tasks.length) : 0, C = 2 * Math.PI * 44;
    var msg = !tasks.length ? 'Добави задачи или избери готов шаблон, за да започнеш.' :
      pct === 100 ? 'Всичко е готово. Остава само да се радваш на празниците!' :
      'Свършени са ' + done + ' от ' + tasks.length + ' задачи. Продължавай!';
    $('#overview').innerHTML =
      '<div class="ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="10"/>' +
      '<circle cx="50" cy="50" r="44" fill="none" stroke="#5cc493" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + (C * pct / 100).toFixed(1) + ' ' + C.toFixed(1) + '"/></svg><b>' + pct + '%</b></div>' +
      '<div class="ov-text"><h2>Готовност за празниците</h2><p>' + msg + '</p></div>' +
      '<div class="ov-stats"><div><b>' + (tasks.length - done) + '</b><span>остават</span></div>' +
      '<div class="' + (soon ? 'warn' : '') + '"><b>' + soon + '</b><span>до 3 дни</span></div>' +
      '<div class="' + (late ? 'warn' : '') + '"><b>' + late + '</b><span>закъснели</span></div></div>';
  }

  /* ---------------------------------------------------------------
     Списъци
     --------------------------------------------------------------- */
  function visible(t) {
    if (show === 'open') return !t.done;
    if (show === 'soon') { var n = daysLeft(t.due); return !t.done && n != null && n <= 3; }
    return true;
  }

  function renderLists() {
    var html = '';
    for (var c = 0; c < CATS.length; c++) {
      var cat = CATS[c], list = [], total = 0, done = 0;
      for (var i = 0; i < tasks.length; i++) {
        if (tasks[i].cat !== cat.id) continue;
        total++; if (tasks[i].done) done++;
        if (visible(tasks[i])) list.push(tasks[i]);
      }
      // неготовите първо, после по срок
      list.sort(function (a, b) { return (a.done - b.done) || ((a.due || '9999') < (b.due || '9999') ? -1 : 1); });
      var items = '';
      for (var k = 0; k < list.length; k++) {
        var t = list[k];
        if (editing === t.id) {
          items += '<li class="task"><div class="task-edit"><input class="input" data-edit-text="' + t.id + '" value="' + XM.esc(t.text) + '" maxlength="80">' +
            '<input class="input" type="date" data-edit-due="' + t.id + '" value="' + (t.due || '') + '"></div>' +
            '<button class="btn btn-gold btn-icon t-btn" data-save="' + t.id + '" aria-label="Запази">' + XM.icon('check') + '</button></li>';
        } else {
          items += '<li class="task' + (t.done ? ' done' : '') + '"><label><input type="checkbox" data-toggle="' + t.id + '"' + (t.done ? ' checked' : '') + '><span class="t-text">' + XM.esc(t.text) + '</span></label>' + dueBadge(t) +
            '<button class="btn btn-ghost btn-icon t-btn" data-edit="' + t.id + '" aria-label="Промени">' + XM.icon('edit') + '</button>' +
            '<button class="btn btn-ghost btn-icon t-btn" data-del="' + t.id + '" aria-label="Изтрий">' + XM.icon('trash') + '</button></li>';
        }
      }
      if (!list.length) items = '<li class="empty-small">' + (total ? 'Няма задачи за този филтър.' : 'Още няма задачи.') + '</li>';
      var pct = total ? Math.round(done * 100 / total) : 0;
      html += '<div class="card cat-card">' +
        '<div class="cat-head"><div class="cat-icon" style="background:' + cat.color + '">' + XM.icon(cat.icon) + '</div><h3>' + cat.name + '</h3><span class="count">' + done + ' / ' + total + '</span></div>' +
        '<div class="progress"><span style="width:' + pct + '%"></span></div>' +
        '<ul class="tasks">' + items + '</ul>' +
        '<div class="add-task"><input class="input" data-new-text="' + cat.id + '" placeholder="Нова задача" maxlength="80">' +
        '<input class="input" type="date" data-new-due="' + cat.id + '" aria-label="Краен срок">' +
        '<button class="btn btn-green btn-icon" data-add="' + cat.id + '" aria-label="Добави">' + XM.icon('plus') + '</button></div></div>';
    }
    $('#cats').innerHTML = html;
    renderOverview();
  }

  function find(id) { for (var i = 0; i < tasks.length; i++) if (tasks[i].id === id) return tasks[i]; return null; }

  function addTask(cat) {
    var inp = XM.$('[data-new-text="' + cat + '"]'), due = XM.$('[data-new-due="' + cat + '"]');
    var text = inp.value.trim();
    if (!text) { inp.focus(); return; }
    tasks.push({ id: XM.uid(), cat: cat, text: text, done: false, due: due.value || '' });
    saveTasks(); renderLists();
    XM.$('[data-new-text="' + cat + '"]').focus();
  }

  function bindLists() {
    var root = $('#cats');
    XM.on(root, 'change', '[data-toggle]', function (e, cb) {
      var t = find(cb.getAttribute('data-toggle'));
      t.done = cb.checked; saveTasks(); renderLists();
      var all = true; for (var i = 0; i < tasks.length; i++) if (!tasks[i].done) all = false;
      if (all && tasks.length) XM.confetti(80);
    });
    XM.on(root, 'click', '[data-add]', function (e, b) { addTask(b.getAttribute('data-add')); });
    XM.on(root, 'keydown', '[data-new-text]', function (e, inp) { if (e.keyCode === 13) addTask(inp.getAttribute('data-new-text')); });
    XM.on(root, 'click', '[data-del]', function (e, b) {
      var id = b.getAttribute('data-del');
      tasks = tasks.filter(function (t) { return t.id !== id; }); saveTasks(); renderLists();
    });
    XM.on(root, 'click', '[data-edit]', function (e, b) { editing = b.getAttribute('data-edit'); renderLists(); var i = XM.$('[data-edit-text="' + editing + '"]'); if (i) i.focus(); });
    function saveEdit(id) {
      var t = find(id), txt = XM.$('[data-edit-text="' + id + '"]').value.trim();
      if (txt) t.text = txt;
      t.due = XM.$('[data-edit-due="' + id + '"]').value || '';
      editing = null; saveTasks(); renderLists();
    }
    XM.on(root, 'click', '[data-save]', function (e, b) { saveEdit(b.getAttribute('data-save')); });
    XM.on(root, 'keydown', '[data-edit-text]', function (e, i) { if (e.keyCode === 13) saveEdit(i.getAttribute('data-edit-text')); if (e.keyCode === 27) { editing = null; renderLists(); } });
    XM.on($('#show-filter'), 'click', '.chip', function (e, c) {
      show = c.getAttribute('data-v');
      XM.$$('#show-filter .chip').forEach(function (x) { x.className = 'chip' + (x === c ? ' active' : ''); });
      renderLists();
    });
  }

  /* ---------------------------------------------------------------
     Бюджет
     --------------------------------------------------------------- */
  function sums() {
    var s = { planned: 0, spent: 0, cats: {} };
    for (var c = 0; c < CATS.length; c++) s.cats[CATS[c].id] = { planned: 0, spent: 0 };
    for (var i = 0; i < budget.items.length; i++) {
      var it = budget.items[i];
      s.planned += it.planned; s.spent += it.spent;
      if (s.cats[it.cat]) { s.cats[it.cat].planned += it.planned; s.cats[it.cat].spent += it.spent; }
    }
    return s;
  }

  function renderChart(s) {
    // ширината следва контейнера, за да са текстовете четими и на телефон
    var box = $('#b-chart'), W = XM.clamp(box.clientWidth || 640, 300, 760), small = W < 520;
    var H = small ? 240 : 270, padL = small ? 40 : 46, padB = 40, padT = 18, plotH = H - padB - padT, max = 10;
    var fs = small ? 11 : 12, fl = small ? 11 : 13;
    for (var k in s.cats) if (s.cats.hasOwnProperty(k)) max = Math.max(max, s.cats[k].planned, s.cats[k].spent);
    // хубава горна граница на скалата
    var step = Math.pow(10, Math.floor(Math.log(max) / Math.LN10)), top = Math.ceil(max / step) * step;
    if (top / step < 3) { step = step / 2; top = Math.ceil(max / step) * step; }
    var svg = '<svg width="100%" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Планирани и похарчени пари по категории">';
    for (var v = 0; v <= top + 0.001; v += step) {
      var y = padT + plotH - v / top * plotH;
      svg += '<line x1="' + padL + '" x2="' + W + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="rgba(255,255,255,0.08)"/>' +
        '<text x="' + (padL - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="' + fs + '" fill="#8794ad">' + Math.round(v) + ' €</text>';
    }
    var slot = (W - padL) / CATS.length, bw = Math.min(34, slot / 3.2);
    for (var c = 0; c < CATS.length; c++) {
      var cat = CATS[c], d = s.cats[cat.id], cx = padL + slot * c + slot / 2;
      var hp = d.planned / top * plotH, hs = d.spent / top * plotH, over = d.spent > d.planned && d.planned > 0;
      svg += '<rect x="' + (cx - bw - 2).toFixed(1) + '" y="' + (padT + plotH - hp).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(hp, 0).toFixed(1) + '" rx="4" fill="rgba(233,185,92,0.35)" stroke="#e9b95c"/>';
      svg += '<rect x="' + (cx + 2).toFixed(1) + '" y="' + (padT + plotH - hs).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(hs, 0).toFixed(1) + '" rx="4" fill="' + (over ? '#ff6b75' : '#5cc493') + '"/>';
      if (d.planned || d.spent) svg += '<text x="' + cx.toFixed(1) + '" y="' + (padT + plotH - Math.max(hp, hs) - 6).toFixed(1) + '" text-anchor="middle" font-size="' + fs + '" font-weight="700" fill="#f5efe3">' + Math.round(d.spent) + '/' + Math.round(d.planned) + '</text>';
      svg += '<text x="' + cx.toFixed(1) + '" y="' + (H - 14) + '" text-anchor="middle" font-size="' + fl + '" font-weight="700" fill="#b5bfd3">' + (small && cat.short ? cat.short : cat.name) + '</text>';
    }
    svg += '<line x1="' + padL + '" x2="' + W + '" y1="' + (padT + plotH) + '" y2="' + (padT + plotH) + '" stroke="rgba(255,255,255,0.3)"/></svg>';
    $('#b-chart').innerHTML = svg;
  }

  function renderBudget() {
    var s = sums(), total = budget.total || 0, left = total - s.spent;
    var pct = total ? XM.clamp(Math.round(s.spent * 100 / total), 0, 100) : 0;
    $('#b-sum').innerHTML =
      '<div class="sum-box"><span>Общ бюджет</span><b>' + (total ? XM.money(total) : 'не е зададен') + '</b></div>' +
      '<div class="sum-box"><span>Планирано</span><b>' + XM.money(s.planned) + '</b>' + (total && s.planned > total ? '<span style="color:#ff9ca3">над бюджета с ' + XM.money(s.planned - total) + '</span>' : '') + '</div>' +
      '<div class="sum-box"><span>Похарчено</span><b>' + XM.money(s.spent) + '</b>' + (total ? '<div class="progress"><span style="width:' + pct + '%"></span></div>' : '') + '</div>' +
      '<div class="sum-box ' + (total ? (left >= 0 ? 'good' : 'bad') : '') + '"><span>' + (left >= 0 ? 'Остават' : 'Превишение') + '</span><b>' + (total ? XM.money(Math.abs(left)) : '-') + '</b></div>';
    renderChart(s);

    var rows = '';
    for (var i = 0; i < budget.items.length; i++) {
      var it = budget.items[i], over = it.spent > it.planned && it.planned > 0;
      rows += '<tr><td class="b-name">' + XM.esc(it.name) + '</td><td data-label="Категория">' + catById(it.cat).name + '</td>' +
        '<td class="num" data-label="План">' + XM.money(it.planned) + '</td>' +
        '<td class="num" data-label="Похарчено"><input class="input" type="number" min="0" data-spent="' + it.id + '" value="' + it.spent + '" aria-label="Похарчено за ' + XM.esc(it.name) + '"></td>' +
        '<td data-label="Разлика" class="num ' + (over ? 'over' : '') + '">' + (over ? '+' + XM.money(it.spent - it.planned) : XM.money(it.planned - it.spent)) + '</td>' +
        '<td class="num b-del"><button class="btn btn-ghost btn-icon" data-bdel="' + it.id + '" aria-label="Изтрий">' + XM.icon('trash') + '</button></td></tr>';
    }
    $('#b-table').innerHTML = '<thead><tr><th>За какво</th><th>Категория</th><th class="num">План</th><th class="num">Похарчено</th><th class="num">Разлика</th><th></th></tr></thead>' +
      '<tbody>' + (rows || '<tr><td colspan="6" class="muted">Още няма разходи. Добави първия отляво.</td></tr>') + '</tbody>' +
      (rows ? '<tfoot><tr><td colspan="2" class="b-name">Общо</td><td class="num" data-label="План">' + XM.money(s.planned) + '</td><td class="num" data-label="Похарчено">' + XM.money(s.spent) + '</td><td class="b-empty"></td><td class="b-empty"></td></tr></tfoot>' : '');
  }

  function bindBudget() {
    $('#b-cat').innerHTML = CATS.map(function (c) { return '<option value="' + c.id + '">' + c.name + '</option>'; }).join('');
    $('#b-total').value = budget.total || '';
    $('#b-total').addEventListener('input', function () { budget.total = parseFloat(this.value) || 0; saveBudget(); renderBudget(); });
    $('#b-add').addEventListener('click', function () {
      var name = $('#b-name').value.trim(), plan = parseFloat($('#b-plan').value) || 0, spent = parseFloat($('#b-spent').value) || 0;
      if (!name) { XM.toast('Напиши за какво е разходът', 'info'); $('#b-name').focus(); return; }
      budget.items.push({ id: XM.uid(), name: name, cat: $('#b-cat').value, planned: plan, spent: spent });
      $('#b-name').value = ''; $('#b-plan').value = ''; $('#b-spent').value = '';
      saveBudget(); renderBudget(); $('#b-name').focus();
    });
    XM.on($('#b-table'), 'change', '[data-spent]', function (e, inp) {
      for (var i = 0; i < budget.items.length; i++) if (budget.items[i].id === inp.getAttribute('data-spent')) budget.items[i].spent = parseFloat(inp.value) || 0;
      saveBudget(); renderBudget();
    });
    XM.on($('#b-table'), 'click', '[data-bdel]', function (e, b) {
      var id = b.getAttribute('data-bdel');
      budget.items = budget.items.filter(function (x) { return x.id !== id; }); saveBudget(); renderBudget();
    });
  }

  /* ---------------------------------------------------------------
     Шаблони. Срокът е в дни преди 24 декември (отрицателно = след него).
     --------------------------------------------------------------- */
  var TEMPLATES = [
    { name: 'Бъдни вечер', icon: 'candle', text: 'Всичко за постната трапеза с нечетен брой ястия.',
      tasks: [['food', 'Купи боб, ориз, лозови листа и кисело зеле', 4], ['food', 'Купи сушени плодове за ошав и орехи', 4], ['food', 'Накисни боба и житото', 1], ['food', 'Свий сармите', 1],
        ['food', 'Замеси питата и сложи паричка', 0], ['food', 'Свари житото и ошава', 0], ['decor', 'Приготви свещ и тамян за кадене', 1], ['clean', 'Почисти и подреди дома', 2],
        ['decor', 'Подреди трапезата: 7, 9 или 11 ястия', 0], ['cards', 'Напиши картички за роднините', 5]] },
    { name: 'Коледно парти', icon: 'music', text: 'Парти с приятели или със съучениците.',
      tasks: [['cards', 'Изпрати покани на гостите', 10], ['gifts', 'Организирай Таен Дядо Коледа', 8], ['decor', 'Направи плейлист с коледни песни', 4], ['food', 'Купи сокове, сладки и мандарини', 2],
        ['decor', 'Украси стаята с гирлянди и лампички', 1], ['food', 'Изпечи меденки', 1], ['decor', 'Подготви коледни игри и награди', 2], ['clean', 'Почисти след партито', -1]] },
    { name: 'Подаръци за семейството', icon: 'gift', text: 'За да не забравиш никого и да не надхвърлиш бюджета.',
      tasks: [['gifts', 'Направи списък с хората и бюджет за всеки', 20], ['gifts', 'Избери идеи от страницата с подаръци', 18], ['gifts', 'Поръчай подаръците онлайн', 14], ['gifts', 'Купи останалите подаръци от магазин', 7],
        ['gifts', 'Опаковай подаръците', 2], ['cards', 'Напиши картичка към всеки подарък', 2]] },
    { name: 'Украсяване на дома', icon: 'tree', text: 'Елха, светлини и празнично настроение.',
      tasks: [['decor', 'Свали украсата от тавана или мазето', 18], ['decor', 'Провери дали лампичките светят', 17], ['decor', 'Купи или донеси елха', 14], ['decor', 'Украси елхата', 13],
        ['decor', 'Закачи венец на вратата', 12], ['decor', 'Направи гирлянд от сушени портокали', 10], ['clean', 'Почисти прозорците', 15]] },
    { name: 'Нова година', icon: 'sparkle', text: 'Сурвачки, баница с късмети и празнична вечер.',
      tasks: [['food', 'Купи кори и сирене за баницата', -5], ['food', 'Напиши и навий късметите', -6], ['decor', 'Направи сурвачки от дрян', -6], ['cards', 'Изпрати новогодишни пожелания', -7],
        ['clean', 'Голямо почистване преди новата година', -5], ['food', 'Опечи баницата с късмети', -7]] }
  ];

  function renderTemplates() {
    var html = '';
    for (var i = 0; i < TEMPLATES.length; i++) {
      var t = TEMPLATES[i], li = '';
      for (var k = 0; k < t.tasks.length; k++) li += '<li>' + XM.esc(t.tasks[k][1]) + '</li>';
      html += '<div class="card tpl"><h3>' + XM.icon(t.icon) + t.name + '</h3><p>' + t.text + '</p><ul>' + li + '</ul>' +
        '<button class="btn btn-gold" data-tpl="' + i + '">' + XM.icon('plus') + 'Добави ' + t.tasks.length + ' задачи</button></div>';
    }
    $('#templates').innerHTML = html;
  }

  function applyTemplate(i) {
    var t = TEMPLATES[i], base = new Date(seasonYear(), 11, 24), added = 0;
    for (var k = 0; k < t.tasks.length; k++) {
      var x = t.tasks[k], exists = false;
      for (var j = 0; j < tasks.length; j++) if (tasks[j].text === x[1]) exists = true;
      if (exists) continue;
      var d = new Date(base.getTime() - x[2] * 86400000);
      tasks.push({ id: XM.uid(), cat: x[0], text: x[1], done: false, due: d.getFullYear() + '-' + XM.pad(d.getMonth() + 1) + '-' + XM.pad(d.getDate()) });
      added++;
    }
    saveTasks(); renderLists();
    XM.toast(added ? 'Добавени ' + added + ' задачи от „' + t.name + '“' : 'Тези задачи вече са в списъците', 'checklist');
    if (added) showTab('lists');
  }

  /* ---------------------------------------------------------------
     Табове
     --------------------------------------------------------------- */
  function showTab(name) {
    XM.$$('.tab').forEach(function (t) { t.className = 'tab' + (t.getAttribute('data-tab') === name ? ' active' : ''); });
    ['lists', 'budget', 'templates'].forEach(function (n) { $('#tab-' + n).className = n === name ? '' : 'hidden'; });
    if (name === 'budget') renderBudget();
  }

  XM.ready(function () {
    bindLists();
    bindBudget();
    // графиката се преначертава при смяна на размера на прозореца
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (!$('#tab-budget').className) renderBudget(); }, 200); });
    renderLists();
    renderBudget();
    renderTemplates();
    XM.on($('#templates'), 'click', '[data-tpl]', function (e, b) { applyTemplate(parseInt(b.getAttribute('data-tpl'), 10)); });
    XM.$$('.tab').forEach(function (t) { t.addEventListener('click', function () { showTab(t.getAttribute('data-tab')); }); });
    if (/#(budget|templates)/.test(location.hash)) showTab(location.hash.slice(1));
  });
})();
