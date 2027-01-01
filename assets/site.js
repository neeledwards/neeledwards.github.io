// Reading progress, active table-of-contents entry, mobile TOC auto-close.
(function () {
  "use strict";
  var bar = document.querySelector(".progress span");
  var article = document.getElementById("article");
  var ticking = false;

  function update() {
    ticking = false;
    var rect = article.getBoundingClientRect();
    var total = rect.height - window.innerHeight;
    var done = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1;
    bar.style.transform = "scaleX(" + done.toFixed(4) + ")";
  }
  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();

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
  if (heads.length) {
    window.addEventListener("scroll", function () {
      window.requestAnimationFrame(markActive);
    }, { passive: true });
    markActive();
  }

  var mobile = document.querySelector(".toc-mobile");
  if (mobile) {
    mobile.addEventListener("click", function (e) {
      if (e.target.closest("a")) mobile.open = false;
    });
  }
})();
