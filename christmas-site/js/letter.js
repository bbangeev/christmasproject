/* =====================================================================
   Писмо до Дядо Коледа
   - форма с автоматично запазване на черновата;
   - преглед като пергамент с избор на шрифт и украса;
   - сваляне като картинка (рисува се в canvas) и принтиране;
   - "Изпрати": пликът лети към Северния полюс, после идва отговор от елф;
   - архив на изпратените писма.
   ===================================================================== */
(function () {
  'use strict';

  var NICE = {
    m: ['палав', 'по-скоро палав', 'ту палав, ту добър', 'добър', 'много добър'],
    f: ['палава', 'по-скоро палава', 'ту палава, ту добра', 'добра', 'много добра']
  };
  var FONTS = {
    hand: { css: 'Caveat', size: 34, line: 1.4 },
    script: { css: 'Marck', size: 31, line: 1.5 },
    classic: { css: 'Playfair', size: 25, line: 1.6 }
  };

  /* Черновата: всичко, което е във формата */
  var draft = XM.store.get('letter.draft', {
    name: '', age: '', city: '', gender: 'm', nice: 3, done: '', wishes: [], others: '', font: 'hand', deco: 'holly'
  });

  var $ = XM.$;
  var f = {
    name: $('#f-name'), age: $('#f-age'), city: $('#f-city'), gender: $('#f-gender'),
    nice: $('#f-nice'), done: $('#f-done'), others: $('#f-others')
  };

  /* ---------------------------------------------------------------
     Съдържание на писмото като списък от блокове.
     Ползва се и за прегледа (HTML), и за картинката (canvas).
     --------------------------------------------------------------- */
  function blocks(d) {
    var g = d.gender === 'f';
    var b = [];
    b.push({ kind: 'greet', text: 'Скъпи Дядо Коледа,' });
    var intro = [];
    intro.push('Казвам се ' + (d.name || '...') + '.');
    if (d.age) intro.push('На ' + d.age + ' ' + (String(d.age) === '1' ? 'година' : 'години') + ' съм.');
    if (d.city) intro.push('Живея в град ' + d.city + '.');
    intro.push('Тази година бях ' + NICE[d.gender][d.nice] + '.');
    b.push({ kind: 'p', text: intro.join(' ') });
    if (d.done) b.push({ kind: 'p', text: 'Тази година ' + (g ? 'успях' : 'успях') + ': ' + d.done });
    if (d.wishes.length) {
      b.push({ kind: 'p', text: 'За Коледа много бих ' + (g ? 'искала' : 'искал') + ':' });
      for (var i = 0; i < d.wishes.length; i++) b.push({ kind: 'li', text: d.wishes[i] });
    } else {
      b.push({ kind: 'p', text: 'За Коледа много бих ' + (g ? 'искала' : 'искал') + '...', ph: true });
    }
    if (d.others) b.push({ kind: 'p', text: 'На всички хора пожелавам: ' + d.others });
    b.push({ kind: 'p', text: 'Благодаря ти за всичко и поздрави на елфите и на елените!' });
    b.push({ kind: 'sign', text: 'С обич, ' + (d.name || '...') });
    b.push({ kind: 'date', text: XM.formatDate(XM.today()) });
    return b;
  }

  /* ---------------------------------------------------------------
     Украси по ъглите като SVG (за прегледа)
     --------------------------------------------------------------- */
  var CORNER = {
    holly: '<svg viewBox="0 0 90 90"><path d="M8 30c8-4 14-2 18 4-2-8 2-14 10-16-2 8 2 12 10 14-8 2-12 6-12 14-4-6-10-8-18-6 6-4 6-8-8-10z" fill="#2f7a4f"/><path d="M30 10c6 4 8 10 6 16 4-6 10-8 16-4-6 2-8 6-6 12-4-4-10-4-14 0 2-6 0-10-2-24z" fill="#3c8f5f"/><circle cx="36" cy="36" r="5" fill="#c62f39"/><circle cx="44" cy="32" r="4.5" fill="#d23b45"/><circle cx="40" cy="42" r="4" fill="#b3252f"/></svg>',
    snow: '<svg viewBox="0 0 90 90" fill="none" stroke="#7ea6d6" stroke-width="2.5" stroke-linecap="round"><g transform="translate(30 30)"><path d="M0-20v40M-17-10l34 20M-17 10l34-20"/><path d="M-5-15l5 5 5-5M-5 15l5-5 5 5"/></g><g transform="translate(64 16) scale(.45)"><path d="M0-20v40M-17-10l34 20M-17 10l34-20"/></g><g transform="translate(14 66) scale(.4)"><path d="M0-20v40M-17-10l34 20M-17 10l34-20"/></g></svg>',
    stars: '<svg viewBox="0 0 90 90"><path d="M28 8l5 11 12 1.5-9 8 2.5 12L28 35l-10.5 5.5L20 28.5l-9-8L23 19z" fill="#d8a640"/><path d="M62 20l2.5 5.5 6 .7-4.5 4 1.2 6L62 33.5 56.8 36l1.2-6-4.5-4 6-.7z" fill="#e9b95c"/><path d="M14 56l2 4.5 5 .6-3.7 3.4 1 5L14 67l-4.3 2.5 1-5L7 61.1l5-.6z" fill="#e9b95c"/></svg>',
    none: ''
  };

  /* ---------------------------------------------------------------
     Преглед
     --------------------------------------------------------------- */
  function render() {
    var b = blocks(draft), html = '', inList = false;
    for (var i = 0; i < b.length; i++) {
      var x = b[i];
      if (x.kind === 'li') { if (!inList) { html += '<ul>'; inList = true; } html += '<li>' + XM.esc(x.text) + '</li>'; continue; }
      if (inList) { html += '</ul>'; inList = false; }
      html += '<p class="' + x.kind + (x.ph ? ' ph' : '') + '">' + XM.esc(x.text) + '</p>';
    }
    if (inList) html += '</ul>';
    $('#letter-preview').innerHTML = html;

    var p = $('#parchment');
    p.className = 'parchment deco-' + draft.deco + ' font-' + draft.font;
    XM.$$('.corner', p).forEach(function (c) { c.parentNode.removeChild(c); });
    if (CORNER[draft.deco]) {
      ['tl', 'tr', 'bl', 'br'].forEach(function (pos) {
        var c = document.createElement('div');
        c.className = 'corner ' + pos;
        c.innerHTML = CORNER[draft.deco];
        p.appendChild(c);
      });
    }
    $('#nice-value').textContent = NICE[draft.gender][draft.nice];
    XM.store.set('letter.draft', draft);
  }

  function renderWishes() {
    var html = '';
    for (var i = 0; i < draft.wishes.length; i++) {
      html += '<li>' + XM.icon('gift') + '<span>' + XM.esc(draft.wishes[i]) + '</span>' +
        '<button type="button" class="btn btn-ghost btn-icon" data-remove="' + i + '" aria-label="Махни ' + XM.esc(draft.wishes[i]) + '">' + XM.icon('close') + '</button></li>';
    }
    $('#wish-list').innerHTML = html;
  }

  function fillForm() {
    f.name.value = draft.name; f.age.value = draft.age; f.city.value = draft.city;
    f.gender.value = draft.gender; f.nice.value = draft.nice; f.done.value = draft.done; f.others.value = draft.others;
    XM.$$('#font-chips .chip').forEach(function (c) { c.className = 'chip' + (c.getAttribute('data-font') === draft.font ? ' active' : ''); });
    XM.$$('#deco-chips .chip').forEach(function (c) { c.className = 'chip' + (c.getAttribute('data-deco') === draft.deco ? ' active' : ''); });
    renderWishes();
    render();
  }

  /* ---------------------------------------------------------------
     Събития във формата
     --------------------------------------------------------------- */
  function bindInputs() {
    ['name', 'age', 'city', 'done', 'others'].forEach(function (k) {
      f[k].addEventListener('input', function () { draft[k] = f[k].value.trim(); render(); });
    });
    f.gender.addEventListener('change', function () { draft.gender = f.gender.value; render(); });
    f.nice.addEventListener('input', function () { draft.nice = parseInt(f.nice.value, 10); render(); });
    f.nice.addEventListener('change', function () { draft.nice = parseInt(f.nice.value, 10); render(); });

    function addWish() {
      var v = $('#wish-input').value.trim();
      if (!v) return;
      if (draft.wishes.length >= 10) { XM.toast('Най-много 10 желания. Дядо Коледа има много писма!', 'info'); return; }
      draft.wishes.push(v);
      $('#wish-input').value = '';
      renderWishes(); render();
      $('#wish-input').focus();
    }
    $('#wish-add').addEventListener('click', addWish);
    $('#wish-input').addEventListener('keydown', function (e) { if (e.keyCode === 13) { e.preventDefault(); addWish(); } });
    XM.on($('#wish-list'), 'click', '[data-remove]', function (e, btn) {
      draft.wishes.splice(parseInt(btn.getAttribute('data-remove'), 10), 1);
      renderWishes(); render();
    });
    XM.on($('#font-chips'), 'click', '.chip', function (e, c) { draft.font = c.getAttribute('data-font'); fillForm(); });
    XM.on($('#deco-chips'), 'click', '.chip', function (e, c) { draft.deco = c.getAttribute('data-deco'); fillForm(); });
    $('#letter-form').addEventListener('submit', function (e) { e.preventDefault(); });
  }

  /* ---------------------------------------------------------------
     Картинка: рисуваме пергамента в canvas
     --------------------------------------------------------------- */
  function drawCornerCanvas(ctx, deco, x, y, sx, sy) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(sx, sy);
    if (deco === 'holly') {
      ctx.fillStyle = '#2f7a4f';
      ellipseLeaf(ctx, 30, 26, 26, 11, 0.5);
      ctx.fillStyle = '#3c8f5f';
      ellipseLeaf(ctx, 22, 44, 24, 10, -0.6);
      ctx.fillStyle = '#c62f39';
      dot(ctx, 40, 40, 6); dot(ctx, 50, 34, 5.5); dot(ctx, 46, 48, 5);
    } else if (deco === 'snow') {
      ctx.strokeStyle = '#7ea6d6'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      flake(ctx, 36, 36, 24); flake(ctx, 80, 18, 10); flake(ctx, 16, 80, 9);
    } else if (deco === 'stars') {
      ctx.fillStyle = '#d8a640'; star(ctx, 34, 32, 18); ctx.fillStyle = '#e9b95c'; star(ctx, 76, 28, 9); star(ctx, 18, 76, 8);
    }
    ctx.restore();
  }
  function dot(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  function ellipseLeaf(ctx, x, y, rx, ry, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, ry / rx);
    ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.restore(); ctx.fill();
  }
  function flake(ctx, x, y, r) {
    for (var i = 0; i < 3; i++) {
      var a = i * Math.PI / 3;
      ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.stroke();
    }
  }
  function star(ctx, x, y, r) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var rr = i % 2 ? r * 0.45 : r, a = -Math.PI / 2 + i * Math.PI / 5;
      ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill();
  }

  function letterCanvas(d) {
    var font = FONTS[d.font], W = 1000, PAD = 110, maxW = W - PAD * 2;
    var c = document.createElement('canvas'), ctx = c.getContext('2d');
    var size = font.size, lh = Math.round(size * font.line);
    // 1) Измерваме височината
    ctx.font = size + 'px "' + font.css + '"';
    var b = blocks(d), lines = [];
    for (var i = 0; i < b.length; i++) {
      var x = b[i], s = x.kind === 'greet' ? Math.round(size * 1.3) : (x.kind === 'date' ? Math.round(size * 0.8) : size);
      ctx.font = s + 'px "' + font.css + '"';
      var prefix = x.kind === 'li' ? '•  ' : '';
      var wrapped = XM.wrapText(ctx, prefix + x.text, maxW - (x.kind === 'li' ? 20 : 0));
      for (var k = 0; k < wrapped.length; k++) lines.push({ text: wrapped[k], size: s, align: (x.kind === 'sign' || x.kind === 'date') ? 'right' : 'left', indent: x.kind === 'li' ? 20 : 0, ph: x.ph });
      lines.push({ gap: (x.kind === 'li' && b[i + 1] && b[i + 1].kind === 'li') ? 0 : Math.round(lh * 0.35) });
    }
    var H = PAD * 2;
    for (var j = 0; j < lines.length; j++) H += lines[j].gap != null ? lines[j].gap : Math.round(lines[j].size * font.line);
    H = Math.max(H, 900);
    c.width = W; c.height = H;

    // 2) Пергамент
    var g = ctx.createRadialGradient(W / 2, H / 2, W * 0.2, W / 2, H / 2, H * 0.75);
    g.addColorStop(0, '#f8eed6'); g.addColorStop(1, '#e2cc9f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(160,110,50,0.55)'; ctx.lineWidth = 3; ctx.strokeRect(28, 28, W - 56, H - 56);
    ctx.lineWidth = 1; ctx.strokeRect(38, 38, W - 76, H - 76);
    drawCornerCanvas(ctx, d.deco, 14, 14, 1.3, 1.3);
    drawCornerCanvas(ctx, d.deco, W - 14, 14, -1.3, 1.3);
    drawCornerCanvas(ctx, d.deco, 14, H - 14, 1.3, -1.3);
    drawCornerCanvas(ctx, d.deco, W - 14, H - 14, -1.3, -1.3);

    // 3) Текст
    var y = PAD;
    ctx.textBaseline = 'top';
    for (var n = 0; n < lines.length; n++) {
      var L = lines[n];
      if (L.gap != null) { y += L.gap; continue; }
      ctx.font = L.size + 'px "' + font.css + '"';
      ctx.fillStyle = L.ph ? 'rgba(59,42,23,0.45)' : '#3b2a17';
      ctx.textAlign = L.align;
      ctx.fillText(L.text, L.align === 'right' ? W - PAD : PAD + L.indent, y);
      y += Math.round(L.size * font.line);
    }
    return c;
  }

  function downloadImage() {
    var font = FONTS[draft.font];
    var go = function () { XM.downloadCanvas(letterCanvas(draft), 'pismo-do-dyado-koleda.png'); XM.toast('Картинката е свалена'); };
    // Изчакваме шрифта да се зареди, ако браузърът го поддържа
    if (document.fonts && document.fonts.load) document.fonts.load('30px "' + font.css + '"').then(go, go);
    else go();
  }

  /* ---------------------------------------------------------------
     Отговор от елф, съобразен с писмото
     --------------------------------------------------------------- */
  var ELVES = ['Звездин', 'Снежинка', 'Пухчо', 'Камбанка', 'Джинджифилчо', 'Искрица'];

  function elfReply(d) {
    var g = d.gender === 'f';
    var elf = XM.pick(ELVES);
    var name = d.name || 'приятелю';
    var p = [];
    p.push('Здравей, ' + name + '!');
    p.push('Аз съм ' + elf + ' от пощенския отдел на Северния полюс. Писмото ти пристигна ' +
      (d.deco === 'none' ? 'съвсем навреме' : 'красиво украсено и съвсем навреме') + ', а Дядо Коледа го прочете на глас пред всички елфи.');

    if (d.nice >= 4) p.push('В Голямата книга на добрите деца срещу името ти пише „много ' + (g ? 'добра' : 'добър') + '“ със златни букви. Елените дори предложиха да минем първо през твоя дом!');
    else if (d.nice === 3) p.push('Дядо Коледа провери Голямата книга и се усмихна: тази година наистина си ' + (g ? 'била добра' : 'бил добър') + '. Продължавай все така!');
    else if (d.nice === 2) p.push('Видяхме, че тази година си ' + (g ? 'била' : 'бил') + ' ту палав' + (g ? 'а' : '') + ', ту добр' + (g ? 'а' : '') + '. Това е съвсем нормално. До Бъдни вечер имаш време да направиш още едно добро дело.');
    else p.push('Благодарим ти, че ' + (g ? 'беше честна' : 'беше честен') + ' за палавите дни. Дядо Коледа казва, че честността е първата стъпка. Ето малка задача от нас: помогни у дома, без да те молят, и ще видиш как ще се зарадват всички.');

    if (d.done) {
      var first = d.done.split(/[.,;!\n]/)[0].trim();
      p.push('Особено ни впечатли това: „' + first + '“. Закачихме го на стената на работилницата, за да вдъхновява и другите елфи.');
    }
    if (d.wishes.length) {
      var w = d.wishes;
      var txt = w.length === 1 ? 'Желанието ти „' + w[0] + '“ вече е записано в списъка на работилницата.' :
        'Записахме всичките ти ' + w.length + ' желания. Първото, „' + w[0] + '“, вече е на масата на най-сръчния елф, а „' + w[w.length - 1] + '“ отиде при опаковчиците.';
      p.push(txt + ' Не забравяй, че Дядо Коледа понякога избира изненада, която е още по-хубава от списъка.');
    } else {
      p.push('Не ни написа желания, затова Дядо Коледа ще избере изненада специално за теб.');
    }
    if (d.others) p.push('Пожеланието ти за другите хора („' + d.others + '“) най-много трогна Дядо Коледа. Той казва, че това е истинският дух на Коледа.');
    if (d.city) p.push('В нощта срещу Коледа шейната ще мине над ' + d.city + '. Ако видиш светлинка в небето, махни ни!');
    if (d.age && +d.age >= 14) p.push('П.П. Знаем, че вече си голям' + (g ? 'а' : '') + '. Затова ти поверяваме тайна мисия: помогни и на по-малките около теб да вярват в чудесата.');
    return { elf: elf, paragraphs: p };
  }

  var ELF_SVG = '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="31" fill="#2f8a61"/><path d="M14 30c2-14 14-22 30-16l8 2-6 6c2 3 2 6 2 8z" fill="#d23b45"/><circle cx="54" cy="17" r="5" fill="#fff"/><circle cx="32" cy="38" r="14" fill="#f2c9a0"/><path d="M17 36l-6-6 8 2M47 36l6-6-8 2" fill="#f2c9a0"/><circle cx="27" cy="36" r="2" fill="#2d2012"/><circle cx="37" cy="36" r="2" fill="#2d2012"/><path d="M27 43c3 3 7 3 10 0" stroke="#a8242e" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="16" y="26" width="32" height="5" rx="2.5" fill="#fff"/></svg>';

  function replyHtml(letter) {
    var r = letter.reply, html = '';
    for (var i = 0; i < r.paragraphs.length; i++) html += '<p>' + XM.esc(r.paragraphs[i]) + '</p>';
    return '<div class="reply">' +
      '<div class="reply-head">' + ELF_SVG + '<div><h3>Отговор от Северния полюс</h3><small>Елф ' + XM.esc(r.elf) + ', пощенски отдел</small></div></div>' +
      html + '<p class="reply-sign">С много обич, ' + XM.esc(r.elf) + ' и Дядо Коледа</p>' +
      '<div class="stamp">СЕВЕРЕН<br>ПОЛЮС<br>' + new Date(letter.date).getFullYear() + '</div></div>';
  }

  /* ---------------------------------------------------------------
     Изпращане
     --------------------------------------------------------------- */
  function send() {
    if (!draft.name) { XM.toast('Напиши името си, за да знае Дядо Коледа от кого е писмото.', 'info'); f.name.focus(); return; }
    if (!draft.wishes.length && !draft.done && !draft.others) { XM.toast('Напиши поне едно желание или какво си постигнал.', 'info'); $('#wish-input').focus(); return; }
    var letter = { id: XM.uid(), date: new Date().toISOString(), data: JSON.parse(JSON.stringify(draft)) };
    letter.reply = elfReply(letter.data);
    var letters = XM.store.get('letters', []);
    letters.unshift(letter);
    XM.store.set('letters', letters);

    var fl = $('#flight'), env = $('#envelope'), txt = $('#flight-text');
    txt.textContent = 'Писмото лети към Северния полюс...';
    env.className = 'envelope';
    fl.className = 'flight';
    setTimeout(function () { env.className = 'envelope fly'; }, 50);
    setTimeout(function () { txt.textContent = 'Пристигна! Елфите четат писмото ти...'; }, 2700);
    setTimeout(function () {
      fl.className = 'flight hidden';
      XM.modal('<span class="eyebrow">Ново писмо</span><h2>Имаш отговор!</h2>' + replyHtml(letter), { wide: true });
      XM.confetti(60);
      updateArchiveCount();
    }, 4600);
  }

  /* ---------------------------------------------------------------
     Архив
     --------------------------------------------------------------- */
  function updateArchiveCount() { $('#archive-count').textContent = XM.store.get('letters', []).length; }

  function renderArchive() {
    var letters = XM.store.get('letters', []), html = '';
    if (!letters.length) {
      html = '<div class="empty">' + XM.icon('archive') + '<p>Още нямаш изпратени писма. Напиши първото!</p></div>';
    }
    for (var i = 0; i < letters.length; i++) {
      var L = letters[i], d = L.data;
      html += '<div class="card-plain archive-item">' +
        '<div class="ai-icon">' + XM.icon('letter') + '</div>' +
        '<div class="ai-main"><h3>Писмо от ' + XM.esc(d.name) + '</h3>' +
        '<p>' + XM.formatDate(L.date) + '. ' + d.wishes.length + ' ' + XM.plural(d.wishes.length, 'желание', 'желания') + '. Отговори елф ' + XM.esc(L.reply.elf) + '.</p></div>' +
        '<div class="btn-row"><button class="btn btn-sm btn-gold" data-view="' + L.id + '">' + XM.icon('eye') + 'Виж</button>' +
        '<button class="btn btn-sm btn-ghost" data-copy="' + L.id + '">' + XM.icon('edit') + 'Пиши подобно</button>' +
        '<button class="btn btn-sm btn-ghost btn-icon" data-del="' + L.id + '" aria-label="Изтрий">' + XM.icon('trash') + '</button></div></div>';
    }
    $('#archive-list').innerHTML = html;
  }

  function findLetter(id) {
    var letters = XM.store.get('letters', []);
    for (var i = 0; i < letters.length; i++) if (letters[i].id === id) return letters[i];
    return null;
  }

  function bindArchive() {
    var list = $('#archive-list');
    XM.on(list, 'click', '[data-view]', function (e, b) {
      var L = findLetter(b.getAttribute('data-view'));
      if (!L) return;
      var bl = blocks(L.data), body = '';
      for (var i = 0; i < bl.length; i++) body += (bl[i].kind === 'li' ? '<p>&bull; ' : '<p class="' + bl[i].kind + '">') + XM.esc(bl[i].text) + '</p>';
      XM.modal('<span class="eyebrow">' + XM.formatDate(L.date) + '</span><h2>Твоето писмо</h2>' +
        '<div class="parchment font-' + L.data.font + '" style="min-height:0;padding:30px"><div class="parchment-inner">' + body + '</div></div>' +
        '<h2 style="margin-top:24px">Отговорът</h2>' + replyHtml(L), { wide: true });
    });
    XM.on(list, 'click', '[data-copy]', function (e, b) {
      var L = findLetter(b.getAttribute('data-copy'));
      if (!L) return;
      draft = JSON.parse(JSON.stringify(L.data));
      fillForm(); showTab('write'); window.scrollTo(0, 0);
      XM.toast('Писмото е заредено. Можеш да го промениш.');
    });
    XM.on(list, 'click', '[data-del]', function (e, b) {
      var id = b.getAttribute('data-del');
      var letters = XM.store.get('letters', []).filter(function (x) { return x.id !== id; });
      XM.store.set('letters', letters);
      renderArchive(); updateArchiveCount();
      XM.toast('Писмото е изтрито', 'trash');
    });
  }

  /* ---------------------------------------------------------------
     Табове и бутони
     --------------------------------------------------------------- */
  function showTab(name) {
    XM.$$('.tab').forEach(function (t) { t.className = 'tab' + (t.getAttribute('data-tab') === name ? ' active' : ''); });
    $('#tab-write').className = name === 'write' ? 'letter-layout' : 'letter-layout hidden';
    $('#tab-archive').className = name === 'archive' ? '' : 'hidden';
    if (name === 'archive') renderArchive();
  }

  XM.ready(function () {
    bindInputs();
    bindArchive();
    fillForm();
    updateArchiveCount();
    XM.$$('.tab').forEach(function (t) { t.addEventListener('click', function () { showTab(t.getAttribute('data-tab')); }); });
    $('#btn-send').addEventListener('click', send);
    $('#btn-image').addEventListener('click', downloadImage);
    $('#btn-print').addEventListener('click', function () { window.print(); });
    $('#btn-clear').addEventListener('click', function () {
      draft = { name: '', age: '', city: '', gender: draft.gender, nice: 3, done: '', wishes: [], others: '', font: draft.font, deco: draft.deco };
      fillForm(); XM.toast('Писмото е изчистено', 'trash');
    });
  });
})();
