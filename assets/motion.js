/* Моушн сайта SKIYAR (ТЗ ч.12, docs/site-tz/2026-11-30-site-rf-motion-k.md). Без библиотек, только transform/opacity.
   Всё срабатывает один раз, когда блок появляется на экране. prefers-reduced-motion или нет IntersectionObserver —
   ничего не прячем и не двигаем. Без JS всё видно сразу (классы ставит только этот файл).
   1) заголовки h2 секций — по словам;  2) [data-count], .pl-x, .rep-r b — цифры докручиваются;
   3) [data-seq] — дети появляются по очереди, перед [data-typing] — «печатает…»;  4) [data-in] — класс .in при появлении. */
(function () {
  "use strict";
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !("IntersectionObserver" in window)) return;
  var root = document.documentElement;
  root.classList.add("mo");

  // 1. заголовки по словам: оборачиваем слова (по обычным пробелам — склейки через неразрывный пробел остаются целыми)
  function splitWords(h) {
    var i = 0, walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = walk.nextNode())) if (n.data.trim()) nodes.push(n);
    nodes.forEach(function (t) {
      var frag = document.createDocumentFragment();
      t.data.split(/( +)/).forEach(function (part) {
        if (!part) return;
        if (/^ +$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var s = document.createElement("span"); s.className = "mw"; s.style.setProperty("--i", i++);
        s.textContent = part;
        frag.appendChild(s);
      });
      t.parentNode.replaceChild(frag, t);
    });
    h.classList.add("mo-h");
  }

  // 2. цифры: «60 180» → от 0 до значения, формат с неразрывными пробелами сохраняется
  function fmt(x) { return String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  function count(el) {
    var txt = el.textContent, m = txt.match(/\d[\d\s ]*/);
    if (!m) return;
    var to = +m[0].replace(/\D/g, ""), pre = txt.slice(0, m.index), post = txt.slice(m.index + m[0].length), t0 = performance.now(), dur = 800;
    if (!to) return;
    el.style.fontVariantNumeric = "tabular-nums";
    (function step(t) {
      // если значение поменял другой скрипт (переключатель «За год») — не мешаем
      if (el.textContent !== el._mo && el._mo !== undefined) return;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = el._mo = pre + fmt(to * e) + post;
      if (p < 1) requestAnimationFrame(step); else { el.textContent = txt; el._mo = undefined; }
    })(t0);
  }

  // 3. переписки: дети [data-seq] по очереди; перед ребёнком с data-typing — точки «печатает»
  function seq(box) {
    var kids = [].slice.call(box.children), d = 250, gap = +box.getAttribute("data-seq") || 420;
    kids[0] && kids[0].classList.add("on");
    kids.slice(1).forEach(function (k) {
      if (k.hasAttribute("data-typing")) {
        var dots = document.createElement("div"); dots.className = "mo-typing"; dots.innerHTML = "<i></i><i></i><i></i>";
        var at = d; setTimeout(function () { box.insertBefore(dots, k); }, at);
        d += 650; setTimeout(function () { if (dots.parentNode) dots.parentNode.removeChild(dots); }, d);
      }
      var a = d; setTimeout(function () { k.classList.add("on"); }, a); d += gap;
    });
  }

  var io = new IntersectionObserver(function (list) {
    list.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target; io.unobserve(el);
      if (el.classList.contains("mo-h")) el.classList.add("in");
      if (el.hasAttribute("data-seq")) seq(el);
      if (el._moCount) count(el);
      if (el.hasAttribute("data-in") || el.hasAttribute("data-stg")) el.classList.add("in");
    });
  }, { rootMargin: "0px 0px -12% 0px", threshold: 0.15 });

  var ioH = new IntersectionObserver(function (list) {
    list.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target; ioH.unobserve(el); el.classList.add("in");
    });
  }, { rootMargin: "0px 0px -4% 0px", threshold: 0 });

  function boot() {
    var hero = document.querySelector("section.hero");
    if (hero) {
      var showHero = function () { hero.classList.add("mo-hero"); };
      // под фирменной заставкой (html.ld-on) первый экран ждёт, пока она уедет
      var startHero = function () { requestAnimationFrame(function () { requestAnimationFrame(showHero); }); };
      if (root.classList.contains("ld-on") && !window.LD_DONE) { document.addEventListener("ld:done", startHero); setTimeout(showHero, 3200); }
      else { startHero(); setTimeout(showHero, 2500); }
    }
    document.querySelectorAll(".bn-grid, .pkb-grid, .rf-cmp-grid, .steps-l, .faq > .wrap > div, .biz-grid, .gr-grid").forEach(function (el) {
      el.setAttribute("data-stg", "");
      io.observe(el);
    });
    var tabs = new MutationObserver(function (changes) {
      changes.forEach(function (change) {
        var panel = change.target;
        if (panel.hidden || change.oldValue === null) return;
        panel.classList.remove("mo-tab");
        void panel.offsetWidth;
        panel.classList.add("mo-tab");
      });
    });
    document.querySelectorAll(".in-panel").forEach(function (panel) {
      tabs.observe(panel, { attributes: true, attributeFilter: ["hidden"], attributeOldValue: true });
    });
    document.querySelectorAll(".bill").forEach(function (bill) {
      var pill = document.createElement("i");
      pill.className = "bill-pill";
      pill.setAttribute("aria-hidden", "true");
      bill.insertBefore(pill, bill.firstChild);
      function place() {
        var button = bill.querySelector('button[aria-checked="true"]');
        if (!button) return;
        pill.style.width = button.offsetWidth + "px";
        pill.style.transform = "translateX(" + (button.offsetLeft - 4) + "px)";
      }
      place();
      window.addEventListener("resize", place);
      bill.addEventListener("click", function (event) {
        if (event.target.closest("button")) setTimeout(place, 0);
      });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
      if (window.SITE && window.SITE.onRender) window.SITE.onRender.push(place);
    });
    document.querySelectorAll("main section h2").forEach(function (h) {
      if (h.closest(".hero")) return;
      splitWords(h);
      ioH.observe(h);
      var sub = h.nextElementSibling;
      if (sub && sub.tagName === "P") {
        sub.classList.add("mo-sub");
        ioH.observe(sub);
      }
    });
    document.querySelectorAll("[data-count], .pl-x, .rep-r b").forEach(function (el) { el._moCount = true; io.observe(el); });
    document.querySelectorAll("[data-seq], [data-in]").forEach(function (el) { el.classList.add("mo-pre"); io.observe(el); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
