/* ==========================================================================
   article.js — shared by every piece under work/, loaded with `defer`.
   No libraries, no network requests.
   1. The contents bar (most of this file).
   2. Sideways-scrolling figure boxes: a keyboard stop only when they
      actually scroll, and a faded edge on each side that has more to
      show (initScrollBoxes, at the end).

   The overview ends with native Contents and Details disclosures. Both
   work on their own. Once the reader scrolls past Contents, the same list
   is available in the bar under the header, with the current section marked.
   ========================================================================== */

(function () {
  "use strict";

  function initGuide() {
    var guide = document.querySelector(".lead__guide");
    if (!guide) return;

    guide.querySelectorAll("details").forEach(function (panel) {
      panel.addEventListener("toggle", function () {
        // The controls often sit near the fold. Bring newly opened text
        // into view if it would otherwise be below the reader's screen.
        if (!panel.open) return;
        var box = guide.getBoundingClientRect();
        if (box.bottom > window.innerHeight && box.top > window.innerHeight / 3) {
          guide.scrollIntoView({ block: "start" });
        }
      });
      panel.addEventListener("keydown", function (event) {
        if (event.key !== "Escape" || !panel.open) return;
        panel.open = false;
        panel.querySelector("summary").focus();
      });
    });
  }

  function initSectionBar() {
    var topbar = document.querySelector(".hdr");
    var contents = document.querySelector(".toc");
    var source = contents && contents.querySelector(".toc__list");
    if (!topbar || !source || !("IntersectionObserver" in window)) return;

    var sections = Array.prototype.slice.call(
      document.querySelectorAll(".sec[id]")
    );
    var headings = sections.map(function (s) {
      return s.querySelector("h2");
    });
    if (!sections.length) return;

    // The labels and destinations are authored only once.
    var bar = document.createElement("div");
    bar.className = "secbar";
    bar.innerHTML =
      '<div class="secbar__inner">' +
      '<button class="secbar__toggle" type="button" aria-expanded="false" aria-controls="secbar-menu">' +
      '<span class="secbar__label">' +
      '<span class="secbar__num"></span>' +
      '<span class="secbar__title">Contents</span>' +
      "</span>" +
      '<svg class="secbar__chev" viewBox="0 0 10 10" aria-hidden="true" focusable="false"><path d="M1.5 3.5L5 7l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      "</button>" +
      '<nav class="secbar__menu" id="secbar-menu" aria-label="Contents" hidden></nav>' +
      "</div>";

    var toggle = bar.querySelector(".secbar__toggle");
    var numEl = bar.querySelector(".secbar__num");
    var titleEl = bar.querySelector(".secbar__title");
    var menu = bar.querySelector(".secbar__menu");
    var list = source.cloneNode(true);
    menu.appendChild(list);
    var links = Array.prototype.slice.call(list.querySelectorAll("a"));

    // Right after the header, so it follows it in reading and tab order.
    topbar.parentNode.insertBefore(bar, topbar.nextSibling);

    var current = -1;

    function setCurrent(i) {
      if (i === current) return;
      current = i;
      links.forEach(function (a, j) {
        if (j === i) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
      if (i < 0) {
        numEl.textContent = "";
        titleEl.textContent = "Contents";
      } else {
        numEl.textContent = links[i].querySelector(".toc__num").textContent;
        titleEl.textContent = links[i].querySelector(".toc__title").textContent;
      }
    }

    function openMenu() {
      menu.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
    }

    function closeMenu(returnFocus) {
      if (menu.hidden) return;
      menu.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
      if (returnFocus) toggle.focus();
    }

    toggle.addEventListener("click", function () {
      if (menu.hidden) openMenu();
      else closeMenu(false);
    });

    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menu.hidden) closeMenu(true);
    });

    document.addEventListener("click", function (e) {
      if (!bar.contains(e.target)) closeMenu(false);
    });

    bar.addEventListener("focusout", function (e) {
      if (e.relatedTarget && !bar.contains(e.relatedTarget)) closeMenu(false);
    });

    // Keep the opening free of a duplicate navigation bar.
    var topH = topbar.offsetHeight;
    function updateBar() {
      var gone = contents.getBoundingClientRect().bottom <= topH;
      bar.classList.toggle("is-visible", gone);
      if (!gone) closeMenu(false);
    }
    new IntersectionObserver(updateBar, {
      rootMargin: "-" + topH + "px 0px 0px 0px",
    }).observe(contents);

    // Current section: the last heading above the line 45% of the way down
    // the viewport. Before 01 the bar just says "Contents".
    function update() {
      // A shortcut can jump over Contents without it ever entering the viewport.
      updateBar();
      var line = window.innerHeight * 0.45;
      var found = -1;
      for (var i = 0; i < headings.length; i++) {
        if (headings[i].getBoundingClientRect().top < line) found = i;
        else break;
      }
      setCurrent(found);
    }

    // Every block of the article is watched through a band in the middle of
    // the viewport. The band (10% of the height) is taller than the gaps
    // between blocks, so any scroll or anchor jump makes some block enter
    // or leave it, which triggers update().
    var bandObserver = new IntersectionObserver(update, {
      rootMargin: "-45% 0px -45% 0px",
    });
    Array.prototype.forEach.call(
      document.querySelectorAll(".article > *, .lead > *, .sec > *"),
      function (el) {
        bandObserver.observe(el);
      }
    );
    update();
  }

  /* Wide figures sit in boxes that scroll sideways on small screens
     (class="scroll-x"). In the HTML every such box is a keyboard stop and a
     named region, so it can be scrolled without a mouse. On a screen wide
     enough to show the whole figure there is nothing to scroll, so the stop
     and the region are taken away, and put back if the window narrows. */
  function initScrollBoxes() {
    var boxes = Array.prototype.slice.call(
      document.querySelectorAll(".scroll-x[tabindex]")
    );
    if (!boxes.length) return;

    var saved = boxes.map(function (box) {
      return { role: box.getAttribute("role"), label: box.getAttribute("aria-label") };
    });

    // Which sides still have something to scroll to. article.css fades
    // those sides out, which is the cue that the box scrolls.
    function mark(box) {
      var max = box.scrollWidth - box.clientWidth;
      if (max <= 1) {
        box.removeAttribute("data-more");
        return;
      }
      var atStart = box.scrollLeft <= 1;
      var atEnd = box.scrollLeft >= max - 1;
      if (atStart && atEnd) box.removeAttribute("data-more");
      else box.setAttribute("data-more", atStart ? "end" : atEnd ? "start" : "both");
    }

    function check() {
      boxes.forEach(function (box, i) {
        var scrolls = box.scrollWidth > box.clientWidth + 1;
        if (scrolls) {
          box.setAttribute("tabindex", "0");
          if (saved[i].role) box.setAttribute("role", saved[i].role);
          if (saved[i].label) box.setAttribute("aria-label", saved[i].label);
        } else {
          box.removeAttribute("tabindex");
          box.removeAttribute("role");
          box.removeAttribute("aria-label");
        }
        mark(box);
      });
    }

    boxes.forEach(function (box) {
      box.addEventListener(
        "scroll",
        function () {
          mark(box);
        },
        { passive: true }
      );
    });

    check();
    if ("ResizeObserver" in window) {
      var observer = new ResizeObserver(check);
      boxes.forEach(function (box) {
        observer.observe(box);
      });
    } else {
      window.addEventListener("resize", check);
    }
  }

  function init() {
    initGuide();
    initSectionBar();
    initScrollBoxes();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
