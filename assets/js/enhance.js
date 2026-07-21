/* enhance.js: progressive enhancement only. The site is fully readable and
   navigable with JavaScript OFF: this file adds the theme toggle and the one
   hero resolve animation. Nothing here is load-bearing for reading a case.
   Self-contained; no network. */

(function () {
  "use strict";

  /* ---- Theme toggle --------------------------------------------------- */
  (function theme() {
    var btn = document.querySelector(".theme-toggle");
    if (!btn) return;
    btn.hidden = false;
    function current() {
      var attr = document.documentElement.getAttribute("data-theme");
      if (attr === "light" || attr === "dark") return attr;
      return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    btn.addEventListener("click", function () {
      var next = current() === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("bvz-theme", next); } catch (e) {}
      btn.setAttribute("aria-pressed", String(next === "dark"));
    });
  })();

  /* ---- Hero resolve (the one signature motion) ------------------------ */
  (function hero() {
    var box = document.querySelector(".hero-resolve[data-resolve]");
    if (!box) return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return; // CSS already shows the static before/after pairing.

    box.classList.add("js-armed");
    var replay = box.querySelector(".hero-replay");

    function play() {
      box.classList.remove("playing");
      // force reflow so re-adding the class restarts the transition
      void box.offsetWidth;
      window.setTimeout(function () { box.classList.add("playing"); }, 500);
    }

    // Play when scrolled into view (once), then allow manual replay.
    var played = false;
    function maybePlay() {
      if (played) return;
      var r = box.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.85 && r.bottom > 0) {
        played = true;
        if (replay) replay.hidden = false;
        play();
      }
    }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { maybePlay(); io.disconnect(); } });
      }, { threshold: 0.4 });
      io.observe(box);
    } else {
      maybePlay();
      window.addEventListener("scroll", maybePlay, { passive: true });
    }
    if (replay) replay.addEventListener("click", play);
  })();

  /* ---- Sortable Japanization table (progressive) ---------------------- */
  (function sortableTable() {
    var table = document.getElementById("jz-table");
    if (!table) return;
    var ths = Array.prototype.slice.call(table.querySelectorAll("th[data-sortable]"));
    var tbody = table.querySelector("tbody");
    if (!tbody) return;

    function sortBy(colIndex, numeric, asc) {
      var rows = Array.prototype.slice.call(tbody.querySelectorAll("tr"));
      rows.sort(function (a, b) {
        var ca = a.children[colIndex], cb = b.children[colIndex];
        var va, vb;
        if (numeric) {
          va = parseFloat(ca.getAttribute("data-sort") || ca.textContent.replace(/,/g, "")) || 0;
          vb = parseFloat(cb.getAttribute("data-sort") || cb.textContent.replace(/,/g, "")) || 0;
        } else {
          va = ca.textContent.toLowerCase(); vb = cb.textContent.toLowerCase();
        }
        if (va < vb) return asc ? -1 : 1;
        if (va > vb) return asc ? 1 : -1;
        return 0;
      });
      rows.forEach(function (r) { tbody.appendChild(r); });
    }

    ths.forEach(function (th) {
      var idx = Array.prototype.indexOf.call(th.parentNode.children, th);
      var numeric = th.classList.contains("jz-num") || /mumonkan|works/i.test(th.textContent);
      th.setAttribute("role", "button");
      th.setAttribute("tabindex", "0");
      function toggle() {
        var currentlyAsc = th.getAttribute("aria-sort") === "ascending";
        ths.forEach(function (o) { o.removeAttribute("aria-sort"); });
        var asc = !currentlyAsc;
        th.setAttribute("aria-sort", asc ? "ascending" : "descending");
        sortBy(idx, numeric, asc);
      }
      th.addEventListener("click", toggle);
      th.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
      });
    });
  })();
})();
