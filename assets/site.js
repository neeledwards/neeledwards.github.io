// Reading progress, active TOC lock-on, smooth mobile contents, hero floor grid.
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Reading progress.
  var bar = document.querySelector(".progress span");
  var article = document.getElementById("article");
  var ticking = false;
  function update() {
    ticking = false;
    var rect = article.getBoundingClientRect();
    var total = rect.height - window.innerHeight;
    var done = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1;
    bar.style.transform = "scaleX(" + done.toFixed(4) + ")";
    markActive();
  }
  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }

  // Active TOC entry.
  var links = {};
  document.querySelectorAll(".toc-side a[href^='#']").forEach(function (a) {
    links[a.getAttribute("href").slice(1)] = a;
  });
  var heads = Array.prototype.filter.call(
    document.querySelectorAll("#article h2[id], #article h3[id]"),
    function (h) { return links[h.id]; });
  var current = null;
  function markActive() {
    var line = window.innerHeight * 0.25;
    var active = null;
    for (var i = 0; i < heads.length; i++) {
      if (heads[i].getBoundingClientRect().top <= line) active = heads[i];
      else break;
    }
    if (active === current) return;
    if (current) links[current.id].removeAttribute("aria-current");
    current = active;
    if (current) links[current.id].setAttribute("aria-current", "true");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();

  // Mobile contents: smooth 0.28s ease-out expand/collapse.
  var menu = document.querySelector(".toc-mobile");
  if (menu) {
    var summary = menu.querySelector("summary");
    var body = menu.querySelector("nav");
    var anim = null;
    var timing = { duration: 280, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" };
    var setOpen = function (open) {
      if (reduced.matches || !body.animate) {
        menu.open = open;
        return;
      }
      if (anim) anim.cancel();
      if (open) {
        menu.open = true;
        var h = body.scrollHeight;
        anim = body.animate([{ height: "0px", opacity: 0 }, { height: h + "px", opacity: 1 }], timing);
      } else {
        menu.classList.add("closing");
        anim = body.animate([{ height: body.offsetHeight + "px", opacity: 1 }, { height: "0px", opacity: 0 }], timing);
        anim.onfinish = function () {
          menu.open = false;
          menu.classList.remove("closing");
        };
      }
    };
    summary.addEventListener("click", function (e) {
      e.preventDefault();
      setOpen(!menu.open || menu.classList.contains("closing"));
    });
    body.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
  }

  // Hero: faint perspective floor grid with a few drifting motes.
  var canvas = document.querySelector(".hero-grid");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var w = 0, h = 0, dpr = 1, t = 0, last = 0, running = false, visible = true;
  var motes = [];
  for (var m = 0; m < 22; m++) {
    motes.push({ x: Math.random(), y: Math.random(), s: 0.2 + Math.random() * 0.8, p: Math.random() * 6.28 });
  }
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }
  function draw() {
    ctx.clearRect(0, 0, w, h);
    var horizon = h * 0.42, cx = w * 0.62;
    var floor = h - horizon;
    // Radiating lines toward the vanishing point.
    ctx.lineWidth = 1;
    for (var i = -14; i <= 14; i++) {
      var xb = cx + i * (w / 9);
      var g = ctx.createLinearGradient(0, horizon, 0, h);
      g.addColorStop(0, "rgba(0,229,255,0)");
      g.addColorStop(1, "rgba(0,229,255,0.16)");
      ctx.strokeStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx + i * 6, horizon);
      ctx.lineTo(xb, h);
      ctx.stroke();
    }
    // Horizontal rows scrolling toward the viewer.
    var phase = (t * 0.00012) % 1;
    for (var r = 0; r < 12; r++) {
      var z = (r + phase) / 12;
      var y = horizon + floor * z * z;
      ctx.strokeStyle = "rgba(0,229,255," + (0.02 + 0.14 * z * z).toFixed(3) + ")";
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    // Motes.
    for (var k = 0; k < motes.length; k++) {
      var o = motes[k];
      var my = (o.y - t * 0.000015 * o.s + 1) % 1;
      var a = 0.15 + 0.25 * (0.5 + 0.5 * Math.sin(o.p + t * 0.001 * o.s));
      ctx.fillStyle = "rgba(143,233,255," + a.toFixed(3) + ")";
      ctx.fillRect(o.x * w, my * h * 0.9, 1.5, 1.5);
    }
  }
  function frame(now) {
    if (!running) return;
    if (last) t += Math.min(now - last, 50);
    last = now;
    draw();
    window.requestAnimationFrame(frame);
  }
  function sync() {
    var should = visible && !document.hidden && !reduced.matches;
    if (should && !running) {
      running = true;
      last = 0;
      window.requestAnimationFrame(frame);
    } else if (!should) {
      running = false;
    }
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      sync();
    }).observe(canvas);
  }
  document.addEventListener("visibilitychange", sync);
  if (reduced.addEventListener) reduced.addEventListener("change", function () { sync(); draw(); });
  window.addEventListener("resize", resize);
  resize();
  sync();
})();
