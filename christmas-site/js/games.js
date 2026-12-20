/* =====================================================================
   Коледни игри
   1. Коледен тест (3 нива, точки, рекорд)
   2. Намери двойките (3 нива, таймер, ходове)
   3. Украси елхата (влачене на играчки, запазване като картинка)
   4. Хвани подаръка (шейна, която хваща падащи подаръци)
   5. Коледна бесеница (думи по теми, снежен човек, който се топи)
   6. Обща таблица с рекорди (XM.records от common.js)
   ===================================================================== */
(function () {
  'use strict';

  var $ = XM.$;

  /* ===============================================================
     Превключване между игрите
     =============================================================== */
  var GAMES = ['quiz', 'memory', 'tree', 'catch', 'hangman', 'records'];
  var currentGame = 'quiz';
  function showGame(name) {
    currentGame = name;
    XM.$$('.game-tab').forEach(function (t) { t.className = 'game-tab' + (t.getAttribute('data-game') === name ? ' active' : ''); });
    GAMES.forEach(function (g) { $('#game-' + g).className = 'game card' + (g === name ? '' : ' hidden'); });
    if (name !== 'catch') Catch.pause();
    if (name === 'records') renderRecords();
    if (name === 'tree') Tree.draw();
    if (name === 'memory' && !Memory.started) Memory.start();
    if (name === 'hangman' && !Hangman.word) Hangman.newWord();
    try { history.replaceState(null, '', '#' + name); } catch (e) { /* стари браузъри */ }
  }

  /* ===============================================================
     1. Коледен тест
     =============================================================== */
  var Quiz = (function () {
    var POINTS = { easy: 10, medium: 20, hard: 30 };
    var NAMES = { easy: 'Лесно', medium: 'Средно', hard: 'Трудно' };
    var level, questions, index, score, correct, shownAt;

    function start(lv) {
      level = lv;
      questions = XM.shuffle(QUIZ[lv]).slice(0, 10);
      index = 0; score = 0; correct = 0;
      $('#quiz-start').className = 'hidden';
      $('#quiz-end').className = 'hidden';
      $('#quiz-play').className = '';
      show();
    }

    function show() {
      var q = questions[index];
      // разбъркваме отговорите, но помним кой е верният
      var order = XM.shuffle([0, 1, 2, 3]), html = '';
      for (var i = 0; i < 4; i++) {
        html += '<button class="answer" data-a="' + order[i] + '"><span class="letter">' + 'АБВГ'.charAt(i) + '</span>' + XM.esc(q[1][order[i]]) + '</button>';
      }
      $('#quiz-progress').textContent = NAMES[level] + ' · въпрос ' + (index + 1) + ' от ' + questions.length;
      $('#quiz-bar').style.width = (index * 10) + '%';
      $('#quiz-q').textContent = q[0];
      $('#quiz-answers').innerHTML = html;
      $('#quiz-explain').className = 'quiz-explain hidden';
      $('#quiz-next').className = 'btn btn-gold hidden';
      $('#quiz-score').textContent = score;
      shownAt = Date.now();
    }

    function answer(btn) {
      var q = questions[index], a = parseInt(btn.getAttribute('data-a'), 10), ok = a === q[2];
      XM.$$('.answer').forEach(function (b) {
        b.disabled = true;
        if (parseInt(b.getAttribute('data-a'), 10) === q[2]) b.className = 'answer correct';
      });
      if (!ok) btn.className = 'answer wrong';
      if (ok) {
        correct++;
        var secs = (Date.now() - shownAt) / 1000;
        var bonus = secs < 5 ? Math.round(POINTS[level] / 2) : (secs < 10 ? Math.round(POINTS[level] / 4) : 0);
        score += POINTS[level] + bonus;
        $('#quiz-score').textContent = score;
      }
      var ex = $('#quiz-explain');
      ex.textContent = (ok ? 'Вярно! ' : 'Грешно. ') + q[3];
      ex.className = 'quiz-explain fade-in';
      var next = $('#quiz-next');
      next.innerHTML = index === questions.length - 1 ? 'Виж резултата' + XM.icon('chevronRight') : 'Следващ въпрос' + XM.icon('chevronRight');
      next.className = 'btn btn-gold';
      next.focus();
    }

    function next() {
      index++;
      if (index < questions.length) { show(); return; }
      var isRecord = XM.records.save('quiz-' + level, score, 'high');
      var msg = correct >= 9 ? 'Ти си истински коледен експерт!' : correct >= 6 ? 'Много добре! Знаеш много за Коледа.' : correct >= 3 ? 'Не е зле! Прочети страницата с традициите и опитай пак.' : 'Има какво да научиш. Опитай отново!';
      $('#quiz-play').className = 'hidden';
      $('#quiz-end').className = 'game-start fade-in';
      $('#quiz-end').innerHTML = '<span class="eyebrow">' + NAMES[level] + ' ниво</span><h2>' + (isRecord ? 'Нов рекорд!' : 'Край на теста') + '</h2>' +
        '<div class="result-big">' + score + '</div><p>' + correct + ' от ' + questions.length + ' верни отговора. ' + msg + '</p>' +
        '<div class="btn-row" style="justify-content:center"><button class="btn btn-gold" data-level="' + level + '">' + XM.icon('refresh') + 'Пак същото ниво</button>' +
        '<button class="btn btn-ghost" id="quiz-menu">Друго ниво</button></div>';
      if (isRecord && score > 0) XM.confetti(80);
    }

    function menu() {
      $('#quiz-end').className = 'hidden';
      $('#quiz-play').className = 'hidden';
      $('#quiz-start').className = 'game-start';
      var rec = XM.records.get();
      XM.$$('#quiz-start .level').forEach(function (b) {
        var r = rec['quiz-' + b.getAttribute('data-level')], small = XM.$('small', b);
        if (!small) { small = document.createElement('small'); b.appendChild(small); }
        small.textContent = r ? 'Рекорд: ' + r.value + ' точки' : 'Още няма рекорд';
      });
    }

    function bind() {
      XM.on($('#game-quiz'), 'click', '[data-level]', function (e, b) { start(b.getAttribute('data-level')); });
      XM.on($('#quiz-answers'), 'click', '.answer', function (e, b) { if (!b.disabled) answer(b); });
      $('#quiz-next').addEventListener('click', next);
      XM.on($('#quiz-end'), 'click', '#quiz-menu', menu);
      menu();
    }
    return { bind: bind };
  })();

  /* ===============================================================
     2. Намери двойките
     =============================================================== */
  var Memory = (function () {
    var LEVELS = { easy: 6, medium: 8, hard: 12 };
    var ICONS = ['tree', 'gift', 'star', 'bell', 'snow', 'candle', 'hat', 'sleigh', 'cookie', 'music', 'heart', 'fire', 'leaf', 'letter', 'sun', 'bread'];
    var COLORS = ['#d23b45', '#2f8a61', '#c79a3e', '#3a5da8', '#8c3b67'];
    var level = 'easy', first = null, lock = false, moves = 0, found = 0, startTime = 0, timer = 0;
    var api = { started: false };

    function start() {
      api.started = true;
      var n = LEVELS[level], icons = XM.shuffle(ICONS).slice(0, n), cards = XM.shuffle(icons.concat(icons)), html = '';
      for (var i = 0; i < cards.length; i++) {
        var c = COLORS[ICONS.indexOf(cards[i]) % COLORS.length];
        html += '<button class="mem-card" data-icon-name="' + cards[i] + '" aria-label="Карта ' + (i + 1) + '"><span class="mem-inner">' +
          '<span class="mem-face mem-back">' + XM.icon('snow') + '</span>' +
          '<span class="mem-face mem-front" style="color:' + c + '">' + XM.icon(cards[i]) + '</span></span></button>';
      }
      var board = $('#mem-board');
      board.className = 'mem-board' + (n > 8 ? ' cols-6' : '');
      board.innerHTML = html;
      first = null; lock = false; moves = 0; found = 0; startTime = 0;
      clearInterval(timer);
      $('#mem-time').textContent = '0:00';
      $('#mem-moves').textContent = '0';
    }

    function tick() {
      var s = Math.floor((Date.now() - startTime) / 1000);
      $('#mem-time').textContent = Math.floor(s / 60) + ':' + XM.pad(s % 60);
    }

    function flip(card) {
      if (lock || card === first || card.className.indexOf('done') !== -1) return;
      if (!startTime) { startTime = Date.now(); timer = setInterval(tick, 500); }
      card.className = 'mem-card flip';
      if (!first) { first = card; return; }
      moves++;
      $('#mem-moves').textContent = moves;
      var a = first, b = card;
      first = null;
      if (a.getAttribute('data-icon-name') === b.getAttribute('data-icon-name')) {
        a.className = b.className = 'mem-card done';
        found++;
        if (found === LEVELS[level]) win();
      } else {
        lock = true;
        setTimeout(function () { a.className = b.className = 'mem-card'; lock = false; }, 800);
      }
    }

    function win() {
      clearInterval(timer); tick();
      var secs = Math.floor((Date.now() - startTime) / 1000);
      var isRecord = XM.records.save('memory-' + level, secs, 'low');
      XM.confetti(70);
      var m = XM.modal('<span class="eyebrow">Браво!</span><h2>' + (isRecord ? 'Нов рекорд!' : 'Намери всички двойки') + '</h2>' +
        '<p>Време: <b>' + Math.floor(secs / 60) + ':' + XM.pad(secs % 60) + '</b>, ходове: <b>' + moves + '</b>.</p>' +
        '<button class="btn btn-gold" id="mem-again">' + XM.icon('refresh') + 'Играй пак</button>');
      $('#mem-again', m.el).addEventListener('click', function () { m.close(); start(); });
    }

    api.bind = function () {
      XM.on($('#mem-board'), 'click', '.mem-card', function (e, c) { flip(c); });
      XM.on($('#mem-level'), 'click', '.chip', function (e, c) {
        level = c.getAttribute('data-v');
        XM.$$('#mem-level .chip').forEach(function (x) { x.className = 'chip' + (x === c ? ' active' : ''); });
        start();
      });
      $('#mem-restart').addEventListener('click', start);
    };
    api.start = start;
    return api;
  })();

  /* ===============================================================
     Рисуване на играчки (ползва се в „Украси елхата“)
     =============================================================== */
  var ORNAMENTS = ['ball-red', 'ball-gold', 'ball-blue', 'ball-green', 'ball-silver', 'star', 'cane', 'bell', 'gift', 'flake', 'heart', 'light'];
  var BALL = { 'ball-red': '#d23b45', 'ball-gold': '#e9b95c', 'ball-blue': '#4f8de0', 'ball-green': '#3fae7d', 'ball-silver': '#d9dee8' };

  function drawOrnament(ctx, type, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    var r = s / 2;
    if (BALL[type]) {
      ctx.fillStyle = '#c9a24a'; ctx.fillRect(-r * 0.25, -r * 1.15, r * 0.5, r * 0.3);
      ctx.fillStyle = BALL[type]; ctx.beginPath(); ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.3, r * 0.22, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = r * 0.08; ctx.beginPath(); ctx.arc(0, 0, r * 0.6, 0.2, Math.PI - 0.2); ctx.stroke();
    } else if (type === 'star') {
      ctx.fillStyle = '#f2c14e'; ctx.strokeStyle = '#fff3c8'; ctx.lineWidth = r * 0.08;
      ctx.beginPath();
      for (var i = 0; i < 10; i++) { var rr = i % 2 ? r * 0.42 : r, a = -Math.PI / 2 + i * Math.PI / 5; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (type === 'cane') {
      ctx.lineCap = 'round'; ctx.lineWidth = r * 0.36;
      ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.moveTo(r * 0.1, r * 0.95); ctx.lineTo(r * 0.1, -r * 0.35); ctx.arc(-r * 0.25, -r * 0.35, r * 0.35, 0, Math.PI, true); ctx.stroke();
      ctx.strokeStyle = '#d23b45'; ctx.lineWidth = r * 0.14; ctx.setLineDash([r * 0.2, r * 0.2]);
      ctx.beginPath(); ctx.moveTo(r * 0.1, r * 0.95); ctx.lineTo(r * 0.1, -r * 0.35); ctx.arc(-r * 0.25, -r * 0.35, r * 0.35, 0, Math.PI, true); ctx.stroke();
      ctx.setLineDash([]);
    } else if (type === 'bell') {
      ctx.fillStyle = '#e9b95c';
      ctx.beginPath(); ctx.moveTo(-r * 0.8, r * 0.6); ctx.quadraticCurveTo(-r * 0.6, -r * 0.9, 0, -r * 0.85); ctx.quadraticCurveTo(r * 0.6, -r * 0.9, r * 0.8, r * 0.6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b8862a'; ctx.beginPath(); ctx.arc(0, r * 0.72, r * 0.18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d23b45'; ctx.fillRect(-r * 0.15, -r * 1.05, r * 0.3, r * 0.25);
    } else if (type === 'gift') {
      ctx.fillStyle = '#2f8a61'; ctx.fillRect(-r * 0.8, -r * 0.55, r * 1.6, r * 1.4);
      ctx.fillStyle = '#e9b95c'; ctx.fillRect(-r * 0.12, -r * 0.55, r * 0.24, r * 1.4); ctx.fillRect(-r * 0.8, r * 0.05, r * 1.6, r * 0.22);
      ctx.strokeStyle = '#e9b95c'; ctx.lineWidth = r * 0.14;
      ctx.beginPath(); ctx.ellipse ? ctx.ellipse(-r * 0.3, -r * 0.75, r * 0.3, r * 0.18, -0.4, 0, Math.PI * 2) : ctx.arc(-r * 0.3, -r * 0.75, r * 0.22, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse ? ctx.ellipse(r * 0.3, -r * 0.75, r * 0.3, r * 0.18, 0.4, 0, Math.PI * 2) : ctx.arc(r * 0.3, -r * 0.75, r * 0.22, 0, Math.PI * 2); ctx.stroke();
    } else if (type === 'flake') {
      ctx.strokeStyle = '#e8f2ff'; ctx.lineWidth = r * 0.12; ctx.lineCap = 'round';
      for (var k = 0; k < 3; k++) {
        var an = k * Math.PI / 3;
        ctx.beginPath(); ctx.moveTo(-Math.cos(an) * r * 0.9, -Math.sin(an) * r * 0.9); ctx.lineTo(Math.cos(an) * r * 0.9, Math.sin(an) * r * 0.9); ctx.stroke();
      }
      ctx.fillStyle = '#e8f2ff'; ctx.beginPath(); ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'heart') {
      ctx.fillStyle = '#ff6b75';
      ctx.beginPath(); ctx.moveTo(0, r * 0.8);
      ctx.bezierCurveTo(-r * 1.1, 0, -r * 0.6, -r * 0.95, 0, -r * 0.35);
      ctx.bezierCurveTo(r * 0.6, -r * 0.95, r * 1.1, 0, 0, r * 0.8); ctx.fill();
    } else if (type === 'light') {
      ctx.fillStyle = 'rgba(255,231,163,0.35)'; ctx.beginPath(); ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe7a3'; ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  /* ===============================================================
     3. Украси елхата
     =============================================================== */
  var Tree = (function () {
    var canvas, ctx, W = 640, H = 640, SIZE = 44;
    var items = XM.store.get('games.tree', []);
    var drag = null; // {item, dx, dy} или {newType, ghost}

    function drawBackground() {
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0b1730'); g.addColorStop(1, '#1a3360');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // сняг на земята
      ctx.fillStyle = '#e8eef8'; ctx.beginPath(); ctx.ellipse ? ctx.ellipse(W / 2, H - 20, W * 0.6, 70, 0, Math.PI, 0) : ctx.fillRect(0, H - 60, W, 60); ctx.fill();
      ctx.fillRect(0, H - 22, W, 22);
      // звезди на небето (винаги на едни и същи места)
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      for (var i = 0; i < 40; i++) { ctx.fillRect((i * 97) % W, (i * 53) % 240, 2, 2); }
      // ствол
      ctx.fillStyle = '#7a4a24'; ctx.fillRect(W / 2 - 26, 520, 52, 70);
      // клоните на три нива
      var tiers = [[320, 70, 190, 230], [320, 170, 230, 380], [320, 300, 270, 540]];
      for (var t = 0; t < tiers.length; t++) {
        var x = tiers[t][0], top = tiers[t][1], half = tiers[t][2], bottom = tiers[t][3];
        ctx.fillStyle = '#1f6e4b';
        ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + half, bottom); ctx.lineTo(x - half, bottom); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#185a3d';
        ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + half, bottom); ctx.lineTo(x, bottom); ctx.closePath(); ctx.fill();
      }
    }

    function draw() {
      if (!ctx) return;
      drawBackground();
      for (var i = 0; i < items.length; i++) drawOrnament(ctx, items[i].t, items[i].x, items[i].y, items[i].t === 'star' && items[i].y < 110 ? 70 : SIZE);
    }

    function save() { XM.store.set('games.tree', items); }

    /** Координати на събитие върху canvas (в пикселите на canvas). */
    function pos(e) {
      var p = e.touches && e.touches.length ? e.touches[0] : (e.changedTouches && e.changedTouches.length ? e.changedTouches[0] : e);
      var rect = canvas.getBoundingClientRect();
      return { x: (p.clientX - rect.left) * W / rect.width, y: (p.clientY - rect.top) * H / rect.height, cx: p.clientX, cy: p.clientY, inside: p.clientX >= rect.left && p.clientX <= rect.right && p.clientY >= rect.top && p.clientY <= rect.bottom };
    }

    function hit(x, y) {
      for (var i = items.length - 1; i >= 0; i--) {
        var dx = items[i].x - x, dy = items[i].y - y;
        if (dx * dx + dy * dy < (SIZE / 2 + 6) * (SIZE / 2 + 6)) return i;
      }
      return -1;
    }

    function onDown(e) {
      var p = pos(e), i = hit(p.x, p.y);
      if (i === -1) return;
      e.preventDefault();
      var it = items.splice(i, 1)[0];
      items.push(it); // най-отгоре
      drag = { item: it, dx: it.x - p.x, dy: it.y - p.y };
    }

    function onMove(e) {
      if (!drag) return;
      e.preventDefault();
      var p = pos(e);
      if (drag.ghost) { drag.ghost.style.left = p.cx + 'px'; drag.ghost.style.top = p.cy + 'px'; return; }
      drag.item.x = p.x + drag.dx; drag.item.y = p.y + drag.dy;
      draw();
    }

    function onUp(e) {
      if (!drag) return;
      var p = pos(e);
      if (drag.ghost) {
        drag.ghost.parentNode.removeChild(drag.ghost);
        if (p.inside) { items.push({ t: drag.newType, x: Math.round(p.x), y: Math.round(p.y) }); }
      } else if (!p.inside || p.x < 0 || p.x > W || p.y < 0 || p.y > H) {
        items.splice(items.indexOf(drag.item), 1); // извън елхата: маха играчката
        XM.toast('Играчката е махната', 'trash');
      }
      drag = null;
      save(); draw();
    }

    function startNew(e, type) {
      e.preventDefault();
      var ghost = document.createElement('canvas');
      ghost.width = 96; ghost.height = 96; ghost.className = 'drag-ghost';
      drawOrnament(ghost.getContext('2d'), type, 48, 48, 80);
      document.body.appendChild(ghost);
      drag = { newType: type, ghost: ghost };
      onMove(e);
    }

    function buildPalette() {
      var pal = $('#palette');
      for (var i = 0; i < ORNAMENTS.length; i++) {
        var b = document.createElement('button');
        b.className = 'pal-item'; b.setAttribute('data-orn', ORNAMENTS[i]); b.setAttribute('aria-label', 'Играчка');
        var c = document.createElement('canvas'); c.width = 84; c.height = 84;
        drawOrnament(c.getContext('2d'), ORNAMENTS[i], 42, 42, 64);
        b.appendChild(c); pal.appendChild(b);
        (function (type, btn) {
          btn.addEventListener('mousedown', function (e) { startNew(e, type); });
          btn.addEventListener('touchstart', function (e) { startNew(e, type); }, { passive: false });
          // с клавиатура: Enter добавя играчка на случайно място по елхата
          btn.addEventListener('keydown', function (e) {
            if (e.keyCode !== 13 && e.keyCode !== 32) return;
            e.preventDefault();
            items.push({ t: type, x: 220 + XM.rand(200), y: 200 + XM.rand(300) }); save(); draw();
          });
        })(ORNAMENTS[i], b);
      }
    }

    function bind() {
      canvas = $('#tree-canvas'); ctx = canvas.getContext('2d');
      buildPalette();
      canvas.addEventListener('mousedown', onDown);
      canvas.addEventListener('touchstart', onDown, { passive: false });
      document.addEventListener('mousemove', onMove);
      document.addEventListener('touchmove', onMove, { passive: false });
      document.addEventListener('mouseup', onUp);
      document.addEventListener('touchend', onUp);
      $('#tree-save').addEventListener('click', function () {
        draw();
        XM.downloadCanvas(canvas, 'moyata-elha.png');
        XM.records.save('tree', items.length, 'high');
        XM.toast('Елхата е запазена като картинка');
      });
      $('#tree-clear').addEventListener('click', function () { items = []; save(); draw(); });
      draw();
    }
    return { bind: bind, draw: draw };
  })();

  /* ===============================================================
     4. Хвани подаръка
     =============================================================== */
  var Catch = (function () {
    var canvas, ctx, W = 800, H = 500;
    var sleigh = { x: 400, w: 120, h: 44 }, items = [], score = 0, lives = 3, running = false, raf = 0, last = 0, spawnIn = 0, keys = {};
    var GIFT_COLORS = [['#d23b45', '#e9b95c'], ['#2f8a61', '#f5efe3'], ['#3a5da8', '#e9b95c'], ['#8c3b67', '#f5efe3']];

    function reset() { items = []; score = 0; lives = 3; sleigh.x = W / 2; spawnIn = 0; hud(); }
    function hud() {
      $('#catch-score').textContent = score;
      $('#catch-lives').textContent = lives;
      var r = XM.records.get().catch;
      $('#catch-best').textContent = r ? r.value : 0;
    }

    function speed() { return 140 + Math.min(score, 600) * 0.45; }

    function spawn() {
      var roll = Math.random(), type = roll < 0.12 ? 'coal' : (roll < 0.2 ? 'star' : 'gift');
      items.push({ type: type, x: 30 + Math.random() * (W - 60), y: -30, vy: speed() * (0.8 + Math.random() * 0.5), c: XM.pick(GIFT_COLORS), r: (Math.random() - 0.5) * 0.6 });
    }

    function drawSleigh() {
      var x = sleigh.x, y = H - 40;
      ctx.save(); ctx.translate(x, y);
      ctx.strokeStyle = '#e9b95c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-62, 18); ctx.lineTo(54, 18); ctx.quadraticCurveTo(72, 18, 70, 0); ctx.stroke();
      ctx.fillStyle = '#d23b45';
      ctx.beginPath(); ctx.moveTo(-58, 12); ctx.lineTo(-58, -14); ctx.quadraticCurveTo(-58, -24, -46, -24); ctx.lineTo(40, -24); ctx.lineTo(54, 12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e9b95c'; ctx.fillRect(-58, -6, 104, 5);
      ctx.restore();
    }

    function drawItem(it) {
      ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.r);
      if (it.type === 'gift') {
        ctx.fillStyle = it.c[0]; ctx.fillRect(-16, -14, 32, 28);
        ctx.fillStyle = it.c[1]; ctx.fillRect(-3, -14, 6, 28); ctx.fillRect(-16, -3, 32, 6);
        ctx.beginPath(); ctx.arc(-6, -18, 5, 0, Math.PI * 2); ctx.arc(6, -18, 5, 0, Math.PI * 2); ctx.fill();
      } else if (it.type === 'star') {
        drawOrnament(ctx, 'star', 0, 0, 38);
      } else {
        ctx.fillStyle = '#2b2b2b'; ctx.beginPath(); ctx.moveTo(-14, 4); ctx.lineTo(-8, -12); ctx.lineTo(8, -14); ctx.lineTo(15, 2); ctx.lineTo(6, 13); ctx.lineTo(-10, 12); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#555'; ctx.fillRect(-4, -6, 5, 4);
      }
      ctx.restore();
    }

    function drawScene() {
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0b1730'); g.addColorStop(1, '#22406f');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      for (var i = 0; i < 50; i++) ctx.fillRect((i * 131) % W, (i * 71) % (H - 120), 2, 2);
      ctx.fillStyle = '#e8eef8'; ctx.fillRect(0, H - 14, W, 14);
      for (var k = 0; k < items.length; k++) drawItem(items[k]);
      drawSleigh();
    }

    function frame(t) {
      if (!running) return;
      var dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
      if (keys.left) sleigh.x -= 520 * dt;
      if (keys.right) sleigh.x += 520 * dt;
      sleigh.x = XM.clamp(sleigh.x, 60, W - 60);
      spawnIn -= dt;
      if (spawnIn <= 0) { spawn(); spawnIn = Math.max(0.35, 1.1 - score / 600); }
      for (var i = items.length - 1; i >= 0; i--) {
        var it = items[i];
        it.y += it.vy * dt;
        // хванато от шейната
        if (it.y > H - 70 && it.y < H - 30 && Math.abs(it.x - sleigh.x) < sleigh.w / 2 + 6) {
          items.splice(i, 1);
          if (it.type === 'coal') lives--;
          else score += it.type === 'star' ? 30 : 10;
          hud();
          continue;
        }
        // паднало на земята
        if (it.y > H + 20) {
          items.splice(i, 1);
          if (it.type === 'gift') { lives--; hud(); }
        }
      }
      drawScene();
      if (lives <= 0) { gameOver(); return; }
      raf = window.requestAnimationFrame(frame);
    }

    function start() {
      reset();
      $('#catch-overlay').className = 'catch-overlay hidden';
      running = true; last = 0;
      raf = window.requestAnimationFrame(frame);
    }

    function gameOver() {
      running = false;
      var isRecord = XM.records.save('catch', score, 'high');
      hud();
      $('#catch-title').textContent = isRecord && score > 0 ? 'Нов рекорд!' : 'Край на играта';
      $('#catch-text').textContent = 'Събра ' + score + ' точки. Подаръците, които не хванеш, и въглените ти взимат живот.';
      $('#catch-start').innerHTML = XM.icon('refresh') + 'Играй пак';
      $('#catch-overlay').className = 'catch-overlay';
      if (isRecord && score > 0) XM.confetti(70);
    }

    function pause() {
      if (!running) return;
      running = false;
      window.cancelAnimationFrame(raf);
      $('#catch-title').textContent = 'Пауза';
      $('#catch-text').textContent = 'Точки: ' + score + '. Продължи, когато си готов.';
      $('#catch-start').innerHTML = XM.icon('play') + 'Продължи';
      $('#catch-overlay').className = 'catch-overlay';
      $('#catch-start').setAttribute('data-resume', '1');
    }

    function resume() {
      $('#catch-overlay').className = 'catch-overlay hidden';
      running = true; last = 0;
      raf = window.requestAnimationFrame(frame);
    }

    function pointer(e) {
      var p = e.touches && e.touches.length ? e.touches[0] : e;
      var rect = canvas.getBoundingClientRect();
      sleigh.x = XM.clamp((p.clientX - rect.left) * W / rect.width, 60, W - 60);
      if (e.touches) e.preventDefault();
    }

    function bind() {
      canvas = $('#catch-canvas'); ctx = canvas.getContext('2d');
      canvas.addEventListener('mousemove', pointer);
      canvas.addEventListener('touchmove', pointer, { passive: false });
      canvas.addEventListener('touchstart', pointer, { passive: false });
      document.addEventListener('keydown', function (e) {
        if (currentGame !== 'catch') return;
        if (e.keyCode === 37) { keys.left = true; e.preventDefault(); }
        if (e.keyCode === 39) { keys.right = true; e.preventDefault(); }
        if (e.keyCode === 80 || e.keyCode === 27) pause();
      });
      document.addEventListener('keyup', function (e) {
        if (e.keyCode === 37) keys.left = false;
        if (e.keyCode === 39) keys.right = false;
      });
      document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
      $('#catch-start').addEventListener('click', function () {
        if (this.getAttribute('data-resume')) { this.removeAttribute('data-resume'); resume(); } else start();
      });
      hud();
      drawScene();
    }
    return { bind: bind, pause: pause };
  })();

  /* ===============================================================
     5. Коледна бесеница (снежен човек, който се топи)
     =============================================================== */
  var Hangman = (function () {
    var ALPHABET = 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЬЮЯ';
    var MAX = 7;
    var api = { word: '' };
    var topic = 'Коледа', guessed = [], misses = 0, over = false, streak = 0, used = [];

    // Снежният човек: при всяка грешка изчезва по една част
    function art() {
      // Части по реда, в който изчезват: първо шапката и шалът, накрая тялото
      var left = MAX - misses, parts = [
        '<ellipse cx="100" cy="196" rx="70" ry="10" fill="#a9c4ea" opacity="' + (misses >= MAX ? 0.9 : 0.25) + '"/>',
        left > 0 ? '<circle cx="100" cy="160" r="38" fill="#f4f8ff"/>' : '',
        left > 1 ? '<circle cx="100" cy="104" r="28" fill="#f4f8ff"/><circle cx="100" cy="96" r="2.5" fill="#223"/><circle cx="100" cy="110" r="2.5" fill="#223"/>' : '',
        left > 2 ? '<circle cx="100" cy="60" r="21" fill="#f4f8ff"/>' : '',
        left > 3 ? '<path d="M74 104L40 84M126 104l34-20" stroke="#7a4a24" stroke-width="4" stroke-linecap="round"/>' : '',
        left > 4 ? '<circle cx="93" cy="56" r="2.6" fill="#223"/><circle cx="107" cy="56" r="2.6" fill="#223"/><path d="M93 68c4 3 10 3 14 0" stroke="#223" stroke-width="2" fill="none" stroke-linecap="round"/>' : '',
        left > 5 ? '<path d="M100 61l16 4-16 3z" fill="#f08a24"/>' : '',
        left > 6 ? '<path d="M80 80h40v8H80z" fill="#d23b45"/><path d="M112 84l6 20h-8l-4-18z" fill="#d23b45"/>' : '',
        left > 6 ? '<rect x="82" y="22" width="36" height="22" rx="3" fill="#222"/><rect x="74" y="42" width="52" height="6" rx="3" fill="#222"/><rect x="82" y="36" width="36" height="5" fill="#d23b45"/>' : ''
      ];
      return '<svg viewBox="0 0 200 210" role="img" aria-label="Снежен човек, остават ' + left + ' опита">' + parts.join('') +
        (misses >= MAX ? '<text x="100" y="150" text-anchor="middle" font-size="16" fill="#a9c4ea" font-family="Manrope, Arial">Снежкото се стопи...</text>' : '') + '</svg>';
    }

    function render() {
      var w = api.word, html = '', done = true;
      for (var i = 0; i < w.length; i++) {
        var show = guessed.indexOf(w[i]) !== -1;
        if (!show) done = false;
        html += '<span class="' + (!show && over ? 'miss' : '') + '">' + (show || over ? w[i] : '') + '</span>';
      }
      $('#hm-word').innerHTML = html;
      $('#hm-word').className = 'hm-word' + (over ? (done ? ' win' : ' lose') : '');
      var keys = '';
      for (var k = 0; k < ALPHABET.length; k++) {
        var ch = ALPHABET[k], g = guessed.indexOf(ch) !== -1, cls = g ? (w.indexOf(ch) !== -1 ? 'hit' : 'miss') : '';
        keys += '<button data-ch="' + ch + '" class="' + cls + '"' + (g || over ? ' disabled' : '') + '>' + ch + '</button>';
      }
      $('#hm-keys').innerHTML = keys;
      $('#hm-art').innerHTML = art();
      $('#hm-info').textContent = over ? (done ? 'Позна думата! Натисни „Нова дума“.' : 'Думата беше „' + w + '“. Опитай пак!') :
        'Тема „' + topic + '“. Думата има ' + w.length + ' букви. Остават ' + (MAX - misses) + ' грешки.';
      $('#hm-streak').textContent = streak;
      var r = XM.records.get().hangman;
      $('#hm-best').textContent = r ? r.value : 0;
    }

    function newWord() {
      var list = HANGMAN[topic].filter(function (x) { return used.indexOf(x) === -1; });
      if (!list.length) { used = []; list = HANGMAN[topic]; }
      api.word = XM.pick(list); used.push(api.word);
      guessed = []; misses = 0; over = false;
      render();
    }

    function guess(ch) {
      if (over || guessed.indexOf(ch) !== -1) return;
      guessed.push(ch);
      if (api.word.indexOf(ch) === -1) misses++;
      var won = true;
      for (var i = 0; i < api.word.length; i++) if (guessed.indexOf(api.word[i]) === -1) won = false;
      if (won) { over = true; streak++; if (XM.records.save('hangman', streak, 'high') && streak > 1) XM.toast('Нов рекорд: ' + streak + ' поредни победи!', 'trophy'); XM.confetti(50); }
      else if (misses >= MAX) { over = true; streak = 0; }
      render();
    }

    function hint() {
      if (over) return;
      var left = [];
      for (var i = 0; i < api.word.length; i++) if (guessed.indexOf(api.word[i]) === -1 && left.indexOf(api.word[i]) === -1) left.push(api.word[i]);
      if (left.length <= 1) { XM.toast('Остава само една буква. Справи се сам!', 'info'); return; }
      misses++; // подсказката струва един опит
      guess(XM.pick(left));
    }

    api.bind = function () {
      var chips = '', topics = Object.keys(HANGMAN);
      for (var i = 0; i < topics.length; i++) chips += '<button class="chip' + (topics[i] === topic ? ' active' : '') + '" data-v="' + topics[i] + '">' + topics[i] + '</button>';
      $('#hm-topic').innerHTML = chips;
      XM.on($('#hm-topic'), 'click', '.chip', function (e, c) {
        topic = c.getAttribute('data-v'); used = [];
        XM.$$('#hm-topic .chip').forEach(function (x) { x.className = 'chip' + (x === c ? ' active' : ''); });
        newWord();
      });
      XM.on($('#hm-keys'), 'click', '[data-ch]', function (e, b) { guess(b.getAttribute('data-ch')); });
      $('#hm-new').addEventListener('click', newWord);
      $('#hm-hint').addEventListener('click', hint);
      document.addEventListener('keydown', function (e) {
        if (currentGame !== 'hangman' || e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
        var ch = (e.key || '').toUpperCase();
        if (ch.length === 1 && ALPHABET.indexOf(ch) !== -1) guess(ch);
      });
    };
    api.newWord = newWord;
    return api;
  })();

  /* ===============================================================
     6. Таблица с рекорди
     =============================================================== */
  var RECORD_LIST = [
    ['quiz-easy', 'Тест, лесно ниво', 'question', function (v) { return v + ' точки'; }],
    ['quiz-medium', 'Тест, средно ниво', 'question', function (v) { return v + ' точки'; }],
    ['quiz-hard', 'Тест, трудно ниво', 'question', function (v) { return v + ' точки'; }],
    ['memory-easy', 'Двойки, лесно', 'puzzle', function (v) { return Math.floor(v / 60) + ':' + XM.pad(v % 60); }],
    ['memory-medium', 'Двойки, средно', 'puzzle', function (v) { return Math.floor(v / 60) + ':' + XM.pad(v % 60); }],
    ['memory-hard', 'Двойки, трудно', 'puzzle', function (v) { return Math.floor(v / 60) + ':' + XM.pad(v % 60); }],
    ['catch', 'Хвани подаръка', 'gift', function (v) { return v + ' точки'; }],
    ['hangman', 'Бесеница, поредни победи', 'snow', function (v) { return v; }],
    ['tree', 'Украси елхата, най-много играчки', 'tree', function (v) { return v + ' играчки'; }]
  ];
  function renderRecords() {
    var rec = XM.records.get(), html = '';
    for (var i = 0; i < RECORD_LIST.length; i++) {
      var r = RECORD_LIST[i], v = rec[r[0]];
      html += '<div class="record"><div class="r-icon">' + XM.icon(r[2]) + '</div><div><span>' + r[1] + '</span>' +
        '<b>' + (v ? r[3](v.value) : 'няма') + '</b>' + (v ? '<small>' + XM.formatDate(v.date) + '</small>' : '<small>Изиграй, за да поставиш рекорд</small>') + '</div></div>';
    }
    $('#records').innerHTML = html;
  }

  XM.ready(function () {
    Quiz.bind();
    Memory.bind();
    Tree.bind();
    Catch.bind();
    Hangman.bind();
    XM.$$('.game-tab').forEach(function (t) { t.addEventListener('click', function () { showGame(t.getAttribute('data-game')); }); });
    $('#rec-reset').addEventListener('click', function () {
      var m = XM.modal('<h2>Изчистване на рекордите</h2><p>Всички рекорди ще бъдат изтрити.</p><div class="btn-row"><button class="btn" id="rr-yes">' + XM.icon('trash') + 'Изчисти</button><button class="btn btn-ghost" id="rr-no">Откажи</button></div>');
      $('#rr-yes', m.el).addEventListener('click', function () { XM.store.set('records', {}); renderRecords(); m.close(); });
      $('#rr-no', m.el).addEventListener('click', m.close);
    });
    var h = location.hash.slice(1);
    showGame(GAMES.indexOf(h) !== -1 ? h : 'quiz');
  });
})();
