/* Gentle falling snow behind the page. Stops when switched off or when the
 * person prefers reduced motion. */
var Snow = (function () {
  "use strict";

  var canvas = document.getElementById("snow");
  var ctx = canvas.getContext("2d");
  var flakes = [];
  var running = false;
  var frame = 0;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    var dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = Math.min(110, Math.round((window.innerWidth * window.innerHeight) / 14000));
    while (flakes.length < want) flakes.push(newFlake(true));
    flakes.length = want;
  }

  function newFlake(anywhere) {
    return {
      x: Math.random() * window.innerWidth,
      y: anywhere ? Math.random() * window.innerHeight : -6,
      r: 0.8 + Math.random() * 2.4,
      speed: 0.25 + Math.random() * 0.7,
      drift: Math.random() * Math.PI * 2,
      alpha: 0.45 + Math.random() * 0.45,
    };
  }

  function tick() {
    if (!running) return;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.speed;
      f.drift += 0.01;
      f.x += Math.sin(f.drift) * 0.3;
      if (f.y > window.innerHeight + 6) flakes[i] = f = newFlake(false);
      ctx.beginPath();
      ctx.fillStyle = "rgba(255,255,255," + f.alpha + ")";
      ctx.shadowColor = "rgba(120,140,170,0.35)";
      ctx.shadowBlur = 2;
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    frame = requestAnimationFrame(tick);
  }

  function set(on) {
    on = on && !reduce;
    canvas.hidden = !on;
    if (on === running) return;
    running = on;
    if (on) {
      resize();
      tick();
    } else {
      cancelAnimationFrame(frame);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  window.addEventListener("resize", function () { if (running) resize(); });
  return { set: set };
})();
