/* ==========================================================================
   shell.js — on every page, loaded with `defer`. No libraries, no network
   requests. It runs the parts all pages share (css/shell.css):

   1. Header: dark bar + the name folds to "Y/Z" once the page scrolls.
   2. The Work and Contact menus, and the menu button on small screens.
   3. The list of work in the footer.
   4. The link to the next piece at the end of each piece.

   Without JavaScript every page still works: the full name stays in the
   header, Work / About / Contact / Resume are plain links, and the footer
   and the end of each piece link to all work.

   THE LIST OF PIECES is right below. It is the one place that feeds the
   Work menu, the footer and the "next piece" link on every page. To add a
   piece, add one entry here, most recent first (README, "Add a new case
   study").
   ========================================================================== */

(function () {
  "use strict";

  /* href     the page's address, with the slash at both ends
     project  the small label over the title in the Work menu
     short    its name in the footer and in the "next piece" line
     title    its headline
     cover    its cover drawing (assets/covers/) */
  var PIECES = [
    {
      href: "/work/mufin-generation/",
      project: "MuFIN",
      short: "MuFIN: feedback generation",
      title: "How AI feedback helps a calculus learner revisit a mistake",
      cover: "/assets/covers/mufin-generation.svg"
    },
    {
      href: "/work/mufin/",
      project: "MuFIN",
      short: "MuFIN: pathway analysis",
      title: "What 492 feedback episodes reveal about a learner’s next attempt",
      cover: "/assets/covers/mufin-pathway.svg"
    },
    {
      href: "/work/keypalette/",
      project: "KeyPalette",
      short: "KeyPalette",
      title: "Design a keycap colorway before you buy it",
      cover: "/assets/covers/keypalette.svg"
    },
    {
      href: "/work/mearm/",
      project: "MeArm",
      short: "MeArm",
      title: "Making robot code visible to beginners",
      cover: "/assets/covers/mearm.svg"
    }
  ];

  function all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  // Makes an element: el("a", { href: "/" }, ["Home"]).
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (name) {
      node.setAttribute(name, attrs[name]);
    });
    (children || []).forEach(function (child) {
      node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    });
    return node;
  }

  // The drawn slash that separates items in a line (css/shell.css).
  function slash() {
    return el("span", { class: "sl", "aria-hidden": "true" });
  }

  // Which piece this page is, or -1 on Home and the 404 page.
  function currentPiece() {
    var path = window.location.pathname.replace(/index\.html$/, "");
    if (path.charAt(path.length - 1) !== "/") path += "/";
    for (var i = 0; i < PIECES.length; i++) {
      if (PIECES[i].href === path) return i;
    }
    return -1;
  }

  /* ---------- 1. Header ---------- */

  function initHeader() {
    var hdr = document.querySelector("[data-hdr]");
    if (!hdr) return;

    // Give each collapsing part of the name its own width, so the collapse
    // animates from the real width rather than a guess.
    function measure() {
      var wasScrolled = hdr.classList.contains("is-scrolled");
      hdr.classList.remove("is-scrolled");
      all(".brand__c", hdr).forEach(function (part) {
        part.style.setProperty("--w", "none");
        part.style.setProperty("--w", part.getBoundingClientRect().width + 1 + "px");
      });
      if (wasScrolled) hdr.classList.add("is-scrolled");
    }
    measure();
    // Measure again whenever a font arrives: the wordmark's own font can
    // load after this script has run, and it is wider than the fallback.
    if (document.fonts) {
      if (document.fonts.ready) document.fonts.ready.then(measure);
      if (document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", measure);
    }
    window.addEventListener("resize", measure);

    // A marker at the very top of the page: once it has scrolled out of
    // view, the header switches to its scrolled look.
    if ("IntersectionObserver" in window) {
      var sentinel = el("span", { class: "hdr-sentinel", "aria-hidden": "true" });
      hdr.parentNode.insertBefore(sentinel, hdr);
      new IntersectionObserver(function (entries) {
        hdr.classList.toggle("is-scrolled", !entries[0].isIntersecting);
      }).observe(sentinel);
    }
  }

  /* ---------- 2. Menus ---------- */

  // The Work menu: every piece, then a link to the whole grid on Home.
  function workPanel() {
    var here = currentPiece();
    var list = el("ul", { role: "list" });
    PIECES.forEach(function (piece, i) {
      var link = el("a", { href: piece.href }, [
        el("span", { class: "dd__k" }, [piece.project]),
        piece.title
      ]);
      if (i === here) link.setAttribute("aria-current", "page");
      list.appendChild(el("li", {}, [link]));
    });
    list.appendChild(el("li", { class: "dd__all" }, [el("a", { href: "/#work" }, ["All work"])]));
    return el("div", { class: "dd__panel", id: "dd-work", hidden: "" }, [
      el("p", { class: "dd__label" }, ["Work"]),
      list
    ]);
  }

  // The Contact menu repeats the contact list in this page's footer, so
  // an address only ever has to be changed there.
  function contactPanel() {
    var rows = all("[data-contact] > li:not([data-footer-only])");
    if (!rows.length) return null;
    var list = el("ul", { role: "list" });
    rows.forEach(function (row) {
      var source = row.querySelector("a");
      if (!source) return;
      var label = row.querySelector(".ftr__label");
      var link = el("a", { href: source.getAttribute("href") });
      if (label) link.appendChild(el("span", { class: "dd__k" }, [label.textContent]));
      link.appendChild(document.createTextNode(source.textContent));
      list.appendChild(el("li", {}, [link]));
    });
    return el("div", { class: "dd__panel dd__panel--narrow", id: "dd-contact", hidden: "" }, [
      el("p", { class: "dd__label" }, ["Contact"]),
      list
    ]);
  }

  function initMenus() {
    var hdr = document.querySelector("[data-hdr]");
    if (!hdr) return;
    var open = null; // { button, panel }
    var builders = { work: workPanel, contact: contactPanel };

    // Each menu is a plain link in the HTML (so it works without
    // JavaScript); here it becomes a button that opens its panel.
    all("[data-dd]", hdr).forEach(function (link) {
      var build = builders[link.getAttribute("data-dd")];
      var panel = build && build();
      if (!panel) return;

      var btn = el("button", {
        type: "button",
        class: link.className,
        "data-dd": link.getAttribute("data-dd"),
        "aria-expanded": "false",
        "aria-controls": panel.id
      }, [link.textContent]);
      if (link.hasAttribute("aria-current")) btn.setAttribute("aria-current", link.getAttribute("aria-current"));
      btn.insertAdjacentHTML(
        "beforeend",
        '<svg class="nav__chev" viewBox="0 0 10 10" aria-hidden="true" focusable="false"><path d="M2 3.75L5 6.75l3-3"/></svg>'
      );
      link.parentNode.replaceChild(btn, link);
      btn.parentNode.appendChild(panel);

      btn.addEventListener("click", function () {
        if (open && open.button === btn) close(false);
        else {
          close(false);
          panel.hidden = false;
          btn.setAttribute("aria-expanded", "true");
          open = { button: btn, panel: panel };
        }
      });
    });

    function close(returnFocus) {
      if (!open) return;
      open.panel.hidden = true;
      open.button.setAttribute("aria-expanded", "false");
      if (returnFocus) open.button.focus();
      open = null;
    }

    // Menu button (small screens)
    var toggle = hdr.querySelector("[data-hdr-toggle]");
    if (toggle) toggle.hidden = false;

    function setMenu(isOpen, returnFocus) {
      hdr.classList.toggle("is-open", isOpen);
      // Keeps the page from scrolling behind the open menu (css/shell.css).
      document.documentElement.classList.toggle("menu-open", isOpen);
      if (toggle) toggle.setAttribute("aria-expanded", String(isOpen));
      if (!isOpen && returnFocus && toggle) toggle.focus();
    }

    if (toggle) {
      toggle.addEventListener("click", function () {
        setMenu(!hdr.classList.contains("is-open"), false);
      });
    }

    // Following a link closes everything.
    hdr.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        close(false);
        setMenu(false, false);
      }
    });

    document.addEventListener("click", function (e) {
      if (!hdr.contains(e.target)) {
        close(false);
        setMenu(false, false);
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (open) close(true);
      else if (hdr.classList.contains("is-open")) setMenu(false, true);
    });

    // Close a dropdown when focus leaves it.
    hdr.addEventListener("focusout", function (e) {
      if (!open) return;
      var to = e.relatedTarget;
      if (to && !open.panel.contains(to) && to !== open.button) close(false);
    });

    // Returning to a wide screen resets the mobile menu.
    window.matchMedia("(min-width: 821px)").addEventListener("change", function (m) {
      if (m.matches) setMenu(false, false);
    });
  }

  /* ---------- 3. Footer: the list of work ----------
     In the HTML the list holds one link, "All work". Here it becomes one
     link per piece. */

  function initFooterWork() {
    var here = currentPiece();
    all("[data-work-links]").forEach(function (list) {
      list.textContent = "";
      PIECES.forEach(function (piece, i) {
        var link = el("a", { href: piece.href }, [piece.short]);
        if (i === here) link.setAttribute("aria-current", "page");
        list.appendChild(el("li", {}, [link]));
      });
    });
  }

  /* ---------- 4. The next piece ----------
     At the end of a piece, <nav data-next> holds a plain "All work" link.
     Here it becomes a link to the piece after this one in the list (the
     last one leads back to the first), with its cover. */

  function initNext() {
    var nav = document.querySelector("[data-next]");
    var here = currentPiece();
    if (!nav || here < 0 || PIECES.length < 2) return;
    var next = PIECES[(here + 1) % PIECES.length];

    var image = el("img", {
      src: next.cover,
      width: "1600",
      height: "900",
      loading: "lazy",
      decoding: "async",
      alt: ""
    });

    nav.textContent = "";
    nav.setAttribute("aria-label", "Next piece");
    nav.appendChild(
      el("div", { class: "next__piece" }, [
        el("p", { class: "next__meta" }, [el("span", {}, ["Next"]), slash(), el("span", {}, [next.short])]),
        el("p", { class: "next__title" }, [el("a", { href: next.href }, [next.title])]),
        el("div", { class: "next__img" }, [image])
      ])
    );
  }

  function init() {
    initHeader();
    initMenus();
    initFooterWork();
    initNext();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
