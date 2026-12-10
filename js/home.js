/* ==========================================================================
   home.js — Home page only, loaded with `defer` after js/shell.js (which
   runs the header and menus). No libraries. Without JavaScript the page
   still works: the statement is a plain sentence and every piece of work
   is listed with a still cover.

   1. The statement is the filter: study / design / build.
   2. Covers: drawn inline so their parts can move on hover (css/home.css).
   ========================================================================== */

(function () {
  "use strict";

  function all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  /* ---------- 1. The statement is the filter ----------
     Each piece lists what it shows in data-skills ("study", "design",
     "build"). The three marked words in the statement are the buttons.
     Pointing at a word previews it (the other pieces fade); pressing it
     keeps only the matching pieces; pressing it again shows everything.
     The bar above the grid says what is showing ("2 pieces / study") and
     has a "Show all" button while a word is picked. */

  function initSkills() {
    var pieces = all(".piece[data-skills]");
    var statement = document.querySelector("[data-statement]");
    var showingEl = document.querySelector("[data-work-showing]");
    var skillEl = document.querySelector("[data-work-skill]");
    var allBtn = document.querySelector("[data-work-all]");
    var countEl = document.querySelector("[data-work-count]");
    var labelEl = document.querySelector("[data-work-label]");
    if (!pieces.length) return;

    var current = "all";
    var hovered = null;

    // The marked words become real buttons.
    var words = statement
      ? all("[data-skill]", statement).map(function (span) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "verb";
          btn.textContent = span.textContent;
          btn.setAttribute("data-skill", span.getAttribute("data-skill"));
          btn.setAttribute("aria-pressed", "false");
          btn.setAttribute("aria-controls", "work-grid");
          span.parentNode.replaceChild(btn, span);
          return btn;
        })
      : [];

    function shows(piece, skill) {
      return skill === "all" || piece.getAttribute("data-skills").split(/\s+/).indexOf(skill) !== -1;
    }

    function paint() {
      pieces.forEach(function (p) {
        p.classList.toggle("is-dim", !!hovered && !shows(p, hovered));
      });
      words.forEach(function (w) {
        var skill = w.getAttribute("data-skill");
        w.setAttribute("aria-pressed", String(skill === current));
        w.classList.toggle("is-lit", skill === hovered);
      });
      if (statement) statement.classList.toggle("is-quiet", current !== "all" || !!hovered);
    }

    function apply(skill) {
      current = skill;
      var n = 0;
      pieces.forEach(function (p) {
        var show = shows(p, skill);
        p.hidden = !show;
        if (show) n++;
      });
      if (countEl) countEl.textContent = n;
      if (labelEl) labelEl.textContent = n === 1 ? "piece" : "pieces";
      if (skillEl) skillEl.textContent = skill === "all" ? "" : skill;
      if (showingEl) showingEl.hidden = skill === "all";
      if (allBtn) allBtn.hidden = skill === "all";
      paint();
    }

    function preview(skill) {
      hovered = skill;
      paint();
    }

    words.forEach(function (w) {
      var skill = w.getAttribute("data-skill");
      w.addEventListener("click", function () {
        hovered = null;
        apply(current === skill ? "all" : skill);
      });
      w.addEventListener("mouseenter", function () {
        preview(skill);
      });
      w.addEventListener("mouseleave", function () {
        preview(null);
      });
      w.addEventListener("focus", function () {
        if (w.matches(":focus-visible")) preview(skill);
      });
      w.addEventListener("blur", function () {
        preview(null);
      });
    });

    // "Show all" disappears once pressed, so focus goes back to the word
    // that was picked.
    if (allBtn) {
      allBtn.addEventListener("click", function () {
        var picked = words.filter(function (w) {
          return w.getAttribute("data-skill") === current;
        })[0];
        apply("all");
        if (picked) picked.focus();
      });
    }
  }

  /* ---------- 2. Covers ----------
     The covers are SVG files (assets/covers/). To move their parts on
     hover, each <img data-cover="name"> is swapped for the same drawing
     inline. Layer names from Figma arrive as ids; they are copied to
     data-part (which the CSS uses) and the ids are prefixed with the cover
     name, so two covers on one page never share an id. If a file fails to
     load or a layer is renamed, the cover simply stays still. */

  function initCovers() {
    if (!window.fetch || !window.DOMParser) return;

    all("img[data-cover]").forEach(function (img) {
      var name = img.getAttribute("data-cover");

      fetch(img.getAttribute("src"))
        .then(function (res) {
          if (!res.ok) throw new Error(res.status);
          return res.text();
        })
        .then(function (text) {
          var svg = new DOMParser().parseFromString(text, "image/svg+xml").documentElement;
          if (!svg || svg.nodeName.toLowerCase() !== "svg") return;

          all("script", svg).forEach(function (el) {
            el.parentNode.removeChild(el);
          });
          all("[id]", svg).forEach(function (el) {
            el.setAttribute("data-part", el.id);
            el.id = name + "-" + el.id;
          });
          all("[clip-path]", svg).forEach(function (el) {
            el.setAttribute("clip-path", el.getAttribute("clip-path").replace(/url\(#([^)]+)\)/, "url(#" + name + "-$1)"));
          });

          svg.removeAttribute("width");
          svg.removeAttribute("height");
          svg.setAttribute("class", "cover cover--" + name);
          svg.setAttribute("role", "img");
          svg.setAttribute("aria-label", img.getAttribute("alt") || "");
          img.parentNode.replaceChild(document.importNode(svg, true), img);
        })
        .catch(function () {
          /* Keep the still image. */
        });
    });
  }

  function init() {
    initSkills();
    initCovers();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
