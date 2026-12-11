/* dr Ivana Jerkov - zajednički JS za sve stranice. Sadržaj se vidi i bez njega. */
(function () {
  "use strict";

  /* Jednoslovne reči (i, a, u, s, o, k) ostaju u redu sa sledećom rečju */
  var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  var node;
  while ((node = walker.nextNode())) {
    if (/^(SCRIPT|STYLE)$/.test(node.parentNode.nodeName)) continue;
    node.nodeValue = node.nodeValue.replace(/(^|[\s(„])([iauskoIAUSKO])\s+/g, "$1$2 ");
  }

  /* Header ostaje gore; posle vrha strane dobija tanku liniju ispod */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* Mobilni meni */
  var openBtn = document.querySelector(".site-header .menu-btn");
  var menu = document.getElementById("menu");
  if (openBtn && menu) {
    var closeBtn = menu.querySelector("[data-close]");
    var setMenu = function (open) {
      menu.hidden = !open;
      openBtn.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
      if (open) closeBtn.focus();
    };
    openBtn.addEventListener("click", function () { setMenu(true); });
    closeBtn.addEventListener("click", function () { setMenu(false); openBtn.focus(); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menu.hidden) { setMenu(false); openBtn.focus(); }
    });
  }

  /* Pre i posle: mišem, prstom i tastaturom */
  var cmp = document.getElementById("compare");
  if (cmp) {
    var range = cmp.querySelector("input");
    var before = cmp.querySelector(".before");
    var after = cmp.querySelector(".after");
    var note = document.getElementById("chips-note");
    var setPos = function (v) { cmp.style.setProperty("--pos", v + "%"); };
    range.addEventListener("input", function () { setPos(range.value); });

    var dragging = false;
    var fromPointer = function (e) {
      var r = cmp.getBoundingClientRect();
      var v = Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100));
      setPos(v.toFixed(2));
      range.value = Math.round(v);
    };
    cmp.addEventListener("pointerdown", function (e) {
      dragging = true;
      cmp.setPointerCapture(e.pointerId);
      fromPointer(e);
      e.preventDefault();
    });
    cmp.addEventListener("pointermove", function (e) { if (dragging) fromPointer(e); });
    cmp.addEventListener("pointerup", function () { dragging = false; });
    cmp.addEventListener("pointercancel", function () { dragging = false; });

    var chips = Array.prototype.slice.call(document.querySelectorAll(".chip"));
    var select = function (chip, focus) {
      chips.forEach(function (c) {
        var on = c === chip;
        c.setAttribute("aria-selected", String(on));
        c.tabIndex = on ? 0 : -1;
      });
      var n = chip.dataset.name;
      cmp.style.aspectRatio = chip.dataset.ratio;
      cmp.setAttribute("aria-labelledby", chip.id);
      before.src = "img/radovi/" + n + "-pre.webp";
      after.src = "img/radovi/" + n + "-posle.webp";
      before.alt = "Pre: " + chip.dataset.pre;
      after.alt = "Posle: " + chip.dataset.posle;
      note.textContent = chip.dataset.note || "";
      setPos(50);
      range.value = 50;
      if (focus) chip.focus();
    };
    chips.forEach(function (c, i) {
      c.addEventListener("click", function () { select(c); });
      c.addEventListener("keydown", function (e) {
        var j;
        if (e.key === "ArrowRight") j = (i + 1) % chips.length;
        else if (e.key === "ArrowLeft") j = (i - 1 + chips.length) % chips.length;
        else if (e.key === "Home") j = 0;
        else if (e.key === "End") j = chips.length - 1;
        else return;
        e.preventDefault();
        select(chips[j], true);
      });
    });
  }

  /* Blago pojavljivanje sekcija pri skrolu */
  var items = document.querySelectorAll(".reveal");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  }
})();
