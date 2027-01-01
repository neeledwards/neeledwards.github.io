// Article pages: reading progress, active TOC lock-on, smooth mobile contents.
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!document.getElementById("article")) return; // Homepage and 404.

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

})();
