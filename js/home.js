/* ==========================================================================
   home.js — Home page only, loaded with `defer` after js/shell.js (which
   runs the header and menus). No libraries. Without JavaScript the page
   still works: the statement is a plain sentence and every piece of work
   is listed, with native video controls for the film.

   1. The statement is the filter: study / design / build.
   2. Featured: three pieces take turns in one frame.
   3. Covers: drawn inline so their parts can move on hover (css/home.css).
   ========================================================================== */

(function () {
  "use strict";

  function all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  // Keep the ornament separate from the home link. Use the visitor's local
  // date so it goes up each December and comes down after January 6.
  function initHoliday() {
    var ornament = document.querySelector(".holiday");
    var today = new Date();
    var december = today.getMonth() === 11;
    if (!ornament || !(december || (today.getMonth() === 0 && today.getDate() <= 6))) return;

    var header = ornament.closest(".hdr");
    var wish = ornament.querySelector(".holiday__wish");
    var year = today.getFullYear() + (december ? 1 : 0);
    var snow = document.createElement("div");
    snow.className = "holiday-snow";
    snow.setAttribute("aria-hidden", "true");
    ornament.hidden = false;

    function flurry() {
      if (!snow.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      header.prepend(snow);
      var count = Math.min(65, Math.ceil(header.clientWidth / 24));
      for (var i = 0; i < count; i++) {
        var flake = document.createElement("span");
        flake.style.left = (i + Math.random()) * 100 / count + "%";
        snow.appendChild(flake);
        var drift = Math.random() * 60 - 30;
        flake.animate([
          { transform: "translate(0, 0)", opacity: 0 },
          { transform: "translate(" + drift + "px, 62px) rotate(60deg)", opacity: .85, offset: .36 },
          { transform: "translate(" + drift * .4 + "px, 185px) rotate(160deg)", opacity: 0 }
        ], { duration: 1800 + Math.random() * 1100, delay: Math.random() * 1200 });
      }
    }

    ornament.querySelector("button").addEventListener("click", function () {
      if (header.classList.contains("is-snowing")) return;
      header.classList.add("is-snowing");
      wish.textContent = december && today.getDate() <= 25 ? "Happy holidays!" : "Happy " + year + "!";
      flurry();
      setTimeout(function () {
        header.classList.remove("is-snowing");
        snow.remove();
        snow.replaceChildren();
      }, 4200);
    });
  }

  /* ---------- 1. The statement is the filter ----------
     Each piece lists what it shows in data-skills ("study", "design",
     "build"). The three marked words in the statement are the buttons.
     Pointing at a word moves its mark. Only pressing the word changes
     the grid. Pressing it again shows everything.
     The bar above the grid says what is showing ("2 pieces / study") and
     has a "Show all" button while a word is picked. */

  function initSkills(featured) {
    var pieces = all(".work [data-skills]");
    var grid = document.querySelector("[data-canvas]");
    var statement = document.querySelector("[data-statement]");
    var showingEl = document.querySelector("[data-work-showing]");
    var skillEl = document.querySelector("[data-work-skill]");
    var allBtn = document.querySelector("[data-work-all]");
    var countEl = document.querySelector("[data-work-count]");
    var labelEl = document.querySelector("[data-work-label]");
    if (!pieces.length) return;

    var current = "all";

    // The marked words become real buttons.
    var words = statement
      ? all("[data-skill]", statement).map(function (span) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "verb";
          btn.setAttribute("data-skill", span.getAttribute("data-skill"));
          btn.setAttribute("aria-pressed", "false");
          btn.setAttribute("aria-controls", "work-grid");
          span.parentNode.replaceChild(btn, span);
          span.removeAttribute("data-skill");
          btn.appendChild(span);
          return btn;
        })
      : [];
    var updateMarks = initMarks(words);

    function shows(piece, skill) {
      return skill === "all" || piece.getAttribute("data-skills").split(/\s+/).indexOf(skill) !== -1;
    }

    function apply(skill) {
      current = skill;
      var n = 0;
      pieces.forEach(function (p) {
        var show = shows(p, skill);
        if (p.classList.contains("piece")) p.hidden = !show;
        if (show) n++;
      });
      if (grid) {
        var more = all(".piece:not([hidden])", grid).length;
        grid.setAttribute("data-count", more);
        document.querySelector("[data-more-count]").textContent = more;
        document.querySelector("[data-more-label]").textContent = more === 1 ? "more piece" : "more pieces";
        // The cards change size and place, so they fade in where they land.
        if (grid.animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          grid.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
        }
      }
      featured(function (slide) { return shows(slide, skill); });
      if (countEl) countEl.textContent = n;
      if (labelEl) labelEl.textContent = n === 1 ? "piece" : "pieces";
      if (skillEl) skillEl.textContent = skill === "all" ? "" : skill;
      if (showingEl) showingEl.hidden = skill === "all";
      if (allBtn) allBtn.hidden = skill === "all";
      words.forEach(function (w) {
        w.setAttribute("aria-pressed", String(w.dataset.skill === skill));
      });
      updateMarks();
    }

    words.forEach(function (w) {
      var skill = w.getAttribute("data-skill");
      w.addEventListener("click", function () {
        apply(current === skill ? "all" : skill);
      });
    });

    // "Show all" disappears once pressed, so focus goes back to the word
    // that was picked.
    if (allBtn) {
      allBtn.addEventListener("click", function () {
        var picked = words.filter(function (w) {
          return w.getAttribute("data-skill") === current;
        })[0];
        if (picked) picked.focus({ preventScroll: true });
        apply("all");
      });
    }

    // The menu link also works when its destination is the current hash.
    all('a[href="/#work"]').forEach(function (link) {
      link.addEventListener("click", function (event) {
        if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) apply("all");
      });
    });
  }

  // One coral point at a time. Pointer and keyboard exploration take
  // precedence over the selected word, which keeps its full teal line.
  function initMarks(words) {
    var template = document.getElementById("verb-mark");
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    var pointed, focused, pending, timer, clientX;
    var marks = words.map(function (word) {
      var origin = template.content.firstElementChild.cloneNode(true);
      word.prepend(origin);
      return makeMark(word, origin.querySelector("svg"), reduced);
    });

    function update() {
      var active = pointed || focused || words.find(function (word) {
        return word.getAttribute("aria-pressed") === "true";
      });
      words.forEach(function (word, i) {
        marks[i](word === active, word === pointed ? clientX : null);
      });
    }

    function leave() {
      clearTimeout(timer);
      pending = pointed = null;
      update();
    }

    words.forEach(function (word, i) {
      word.addEventListener("pointerenter", function (event) {
        if (event.pointerType === "touch") return;
        clearTimeout(timer);
        clientX = event.clientX;
        pending = word;
        // Ignore brief crossings on the way to a project.
        timer = setTimeout(function () {
          pointed = word;
          pending = null;
          update();
        }, 42);
      });
      word.addEventListener("pointermove", function (event) {
        if (event.pointerType === "touch") return;
        clientX = event.clientX;
        if (pointed === word && !reduced.matches) marks[i](true, clientX);
      });
      word.addEventListener("pointerleave", function () {
        if (pointed === word || pending === word) leave();
      });
      word.addEventListener("pointercancel", leave);
      word.addEventListener("focus", function () {
        if (word.matches(":focus-visible")) {
          focused = word;
          leave();
        }
      });
      word.addEventListener("blur", function () {
        focused = null;
        update();
      });
    });
    window.addEventListener("blur", leave);
    if (reduced.addEventListener) reduced.addEventListener("change", update);
    else reduced.addListener(update);
    return update;
  }

  // Paths use CSS pixels relative to the baseline. This keeps the point
  // round across different word widths and clears the tails of y and g.
  function makeMark(word, svg, reduced) {
    var skill = word.dataset.skill;
    var guide = svg.querySelector(".verb__guide");
    var trace = svg.querySelector(".verb__trace");
    var point = svg.querySelector(".verb__point");
    var anchors = svg.querySelector(".verb__anchors");
    var landing = { study: 0.53, design: 0.435, build: 0.845 }[skill];
    var width, em, pen, length;
    var position = 0, target = 0, fill = 0, fillTarget = 0;
    var bend = 0, bendTarget = 0, step = -1;
    var frame = 0, lastTime = 0, leftAt = null;

    function drawPath() {
      var pad = skill === "design" ? Math.max(1.8, 0.046 * em) : 0.88 * pen;
      var offset = Math.max(0, 41 - em) * 0.028;
      function x(t) { return pad + t * (width - 2 * pad); }
      function y(t) { return em * t + offset; }
      var path;
      if (skill === "study") {
        path = ["M", x(0), y(0.252), "Q", x(0.49), y(0.546), x(1), y(0.27)];
      } else if (skill === "design") {
        // The two end anchors stay put as the inflection moves.
        var a = 0.235 + 0.17 * bend, b = 0.664 + 0.19 * bend;
        var high = y(0.183 + 0.048 * bend), low = y(0.397 + 0.027 * bend);
        path = [
          "M", x(0), y(0.296),
          "C", x(a * 0.41), y(0.296), x(a * 0.46), high, x(a), high,
          "C", x(a + 0.17), high, x(b - 0.155), low, x(b), low,
          "C", x(b + 0.142), low, x(0.92), y(0.256), x(1), y(0.256)
        ];
      } else {
        var r = 0.026 * em;
        function rise(at, from, to) {
          return ["H", at - r, "Q", at, from, at, from - r,
            "V", to + r, "Q", at, to, at + r, to];
        }
        path = ["M", x(0), y(0.353)].concat(
          rise(x(0.325), y(0.353), y(0.249)),
          rise(x(0.663), y(0.249), y(0.145)), ["H", x(1)]
        );
      }
      var d = path.join(" ");
      guide.setAttribute("d", d);
      trace.setAttribute("d", d);
      length = guide.getTotalLength();
    }

    function drawPoint() {
      var p = guide.getPointAtLength(position * length);
      point.setAttribute("cx", p.x);
      point.setAttribute("cy", p.y);
      trace.style.strokeDashoffset = 1 - fill;
    }

    function measure() {
      width = word.getBoundingClientRect().width;
      em = parseFloat(getComputedStyle(word).fontSize);
      pen = Math.min(2, Math.max(1.35, 0.0345 * em));
      svg.setAttribute("width", width);
      guide.setAttribute("stroke-width", pen);
      trace.setAttribute("stroke-width", pen + 0.4);
      point.setAttribute("r", Math.min(4.15, Math.max(2.7, 0.076 * em)));
      drawPath();
      if (skill === "design") {
        var size = Math.max(3.2, 0.085 * em);
        anchors.setAttribute("stroke-width", Math.max(1, 0.82 * pen));
        all("rect", anchors).forEach(function (square, i) {
          var p = guide.getPointAtLength(i * length);
          square.setAttribute("width", size);
          square.setAttribute("height", size);
          square.setAttribute("x", p.x - size / 2);
          square.setAttribute("y", p.y - size / 2);
        });
      }
      drawPoint();
    }
    if (window.ResizeObserver) {
      new ResizeObserver(measure).observe(word);
    } else {
      measure();
      window.addEventListener("resize", measure);
      if (document.fonts) document.fonts.ready.then(measure);
    }

    function follow(clientX) {
      var x = Math.max(0, Math.min(1, (clientX - word.getBoundingClientRect().left) / width));
      if (skill === "study") return 0.045 + 0.91 * x;
      if (skill === "design") return 0.11 + 0.78 * x;
      // Leave a small dead band at each riser to avoid flickering.
      if (step < 0 || Math.abs(x - (step + 0.5) / 3) > 0.19) {
        step = Math.min(2, Math.floor(x * 3));
      }
      return [0.16, 0.495, 0.845][step];
    }

    // Exponential easing follows the pointer at any refresh rate. Stop
    // requesting frames as soon as the line and the point have settled.
    function advance(time) {
      var dt = Math.max(1, Math.min(time - lastTime, 50));
      var decay = reduced.matches ? 0 : Math.exp(-dt / (skill === "build" ? 55 : 38));
      lastTime = time;
      function move(value, goal) {
        var next = goal + (value - goal) * decay;
        return Math.abs(next - goal) < 0.001 ? goal : next;
      }
      position = move(position, target);
      fill = move(fill, fillTarget);
      if (bend !== bendTarget) {
        bend = move(bend, bendTarget);
        drawPath();
      }
      drawPoint();
      frame = position === target && fill === fillTarget && bend === bendTarget
        ? 0 : requestAnimationFrame(advance);
    }

    return function update(active, clientX) {
      if (!width) measure();
      var selected = word.getAttribute("aria-pressed") === "true";
      var now = performance.now();
      if (active || selected) {
        // Re-entering during the fade resumes the same stroke.
        if (leftAt !== null && now - leftAt > 200) position = fill = 0;
        leftAt = null;
        target = clientX !== null && !selected && !reduced.matches ? follow(clientX) : landing;
        fillTarget = selected ? 1 : target;
      } else if (leftAt === null) {
        leftAt = now;
        step = -1;
      }
      word.classList.toggle("has-point", active);
      bendTarget = skill === "design" && active && !selected && clientX !== null && !reduced.matches
        ? target - 0.5 : 0;
      if (reduced.matches) {
        cancelAnimationFrame(frame);
        advance(now);
      } else if (!frame && (position !== target || fill !== fillTarget || bend !== bendTarget)) {
        lastTime = now;
        frame = requestAnimationFrame(advance);
      }
    };
  }

  /* ---------- 2. Featured ----------
     The active tab runs an invisible CSS timer. Pointing at the
     section, focusing inside it or scrolling away holds the timer. Picking
     a piece, swiping or starting the film stops it until the round button is
     pressed. Nothing moves by itself with reduced motion.
     Returns a function that takes a test for which slides may show. */

  function initFeatured() {
    var root = document.querySelector("[data-featured]");
    if (!root) return function () {};
    var stage = root.querySelector("[data-stage]");
    var tablist = root.querySelector("[role=tablist]");
    var controls = document.querySelector(".featured__controls");
    var rotate = controls.querySelector("[data-rotate]");
    var slides = all(".feature", stage);
    var tabs = all("[role=tab]", tablist);
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    var allowed = slides.slice();
    var current = 0;
    var auto = !reduced.matches;
    var holds = {};
    var slideDuration = 550;
    var changed = -Infinity;

    stage.style.setProperty("--slide-duration", slideDuration + "ms");
    slides.forEach(function (slide, i) {
      slide.setAttribute("role", "tabpanel");
      slide.setAttribute("aria-labelledby", tabs[i].id);
    });

    function sync() {
      var turning = auto && allowed.length > 1;
      var held = Object.keys(holds).some(function (k) { return holds[k]; });
      root.classList.toggle("is-auto", turning);
      controls.classList.toggle("is-auto", turning);
      rotate.hidden = reduced.matches;
      root.classList.toggle("is-held", held);
      stage.setAttribute("aria-live", turning ? "off" : "polite");
      rotate.setAttribute("aria-label", turning ? "Pause rotation" : "Start rotation");
      controls.hidden = tablist.hidden = allowed.length < 2;
    }

    function show(i, side, atOnce) {
      if (i !== current) {
        var next = slides[i];
        var film = slides[current].querySelector("video");
        if (film) film.pause();
        var last = slides[current];
        // A click before the last change has finished swaps at once, so
        // quick browsing never waits for the drawing.
        var now = performance.now();
        var cut = atOnce || reduced.matches || now - changed < slideDuration;
        changed = now;
        stage.classList.toggle("is-cut", cut);
        slides.forEach(function (slide) { slide.classList.toggle("is-last", slide === last); });
        next.style.setProperty("--side", side);
        // Put the next slide at its start, then let it move.
        if (!cut) {
          next.classList.add("is-entering");
          next.getBoundingClientRect();
          next.classList.remove("is-entering");
        }
        current = i;
      }
      slides.forEach(function (slide, n) { slide.classList.toggle("is-current", n === i); });
      tabs.forEach(function (tab, n) {
        tab.setAttribute("aria-selected", String(n === i));
        tab.tabIndex = n === i ? 0 : -1;
      });
      sync();
    }

    function go(step, atOnce) {
      var at = allowed.indexOf(slides[current]);
      show(slides.indexOf(allowed[(at + step + allowed.length) % allowed.length]), step, atOnce);
    }

    function stop() { auto = false; sync(); }

    function hold(why, on) { holds[why] = on; sync(); }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { stop(); show(i, i < current ? -1 : 1); });
    });
    tablist.addEventListener("keydown", function (event) {
      var step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step && event.key !== "Home" && event.key !== "End") return;
      event.preventDefault();
      stop();
      if (step) go(step, true);
      else show(slides.indexOf(allowed[event.key === "Home" ? 0 : allowed.length - 1]), event.key === "Home" ? -1 : 1, true);
      tabs[current].focus();
    });
    all("[data-go]", controls).forEach(function (button) {
      button.addEventListener("click", function () { stop(); go(Number(button.dataset.go)); });
    });
    rotate.addEventListener("click", function () {
      if (auto) return stop();
      auto = true;
      // Pressed on purpose, so start now even though the pointer is still here.
      holds = {};
      sync();
    });
    tablist.addEventListener("animationend", function (event) {
      if (event.animationName === "featured-turn" && auto) go(1);
    });

    root.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") hold("pointer", true); });
    root.addEventListener("pointerleave", function () { hold("pointer", false); });
    root.addEventListener("focusin", function (e) { if (e.target.matches(":focus-visible")) hold("focus", true); });
    root.addEventListener("focusout", function (e) { if (!root.contains(e.relatedTarget)) hold("focus", false); });
    document.addEventListener("visibilitychange", function () { hold("tab", document.hidden); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        hold("away", !entries[entries.length - 1].isIntersecting);
      }, { threshold: 0.4 }).observe(stage);
    }
    reduced.addEventListener("change", function () { if (reduced.matches) stop(); else sync(); });

    // A sideways swipe. Vertical scrolling stays with the page.
    var from = null;
    stage.addEventListener("touchstart", function (e) {
      from = e.touches.length === 1 && !root.classList.contains("is-watching") ? e.touches[0] : null;
    }, { passive: true });
    stage.addEventListener("touchend", function (e) {
      if (!from || allowed.length < 2) return;
      var dx = e.changedTouches[0].clientX - from.clientX, dy = e.changedTouches[0].clientY - from.clientY;
      from = null;
      if (Math.abs(dx) < 44 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
      stop();
      go(dx < 0 ? 1 : -1);
    }, { passive: true });

    root.addEventListener("film", function (e) {
      root.classList.toggle("is-watching", e.detail);
      if (e.detail && auto) stop();
    });
    show(0, 1);

    return function (test) {
      allowed = slides.filter(test);
      tabs.forEach(function (tab, i) { tab.hidden = allowed.indexOf(slides[i]) === -1; });
      if (allowed.length && allowed.indexOf(slides[current]) === -1) show(slides.indexOf(allowed[0]), 1);
      else sync();
    };
  }

  /* ---------- 3. Covers ----------
     The covers are SVG files (assets/covers/). To move their parts on
     hover, each <img data-cover="name"> is swapped for the same drawing
     inline. Layer names from Figma arrive as ids; they are copied to
     data-part (which the CSS uses) and the ids are prefixed with the cover
     name, so two covers on one page never share an id. If a file fails to
     load or a layer is renamed, the cover simply stays still. */

  // Add just the references needed to read the motion. The original
  // exported drawings remain the complete still images.
  function prepareCover(svg, name) {
    if (name === "mufin-pathway") {
      var band = svg.querySelector('[data-part="the-32"]');
      if (!band) return;

      // The centreline follows the two edges of the red branch. Each of
      // its 32 equal intervals gets one round mark, halfway along it.
      var cases = svg.ownerDocument.createElementNS(svg.namespaceURI, "path");
      cases.setAttribute("data-part", "cases");
      cases.setAttribute("d", "M130 503H600C880 503 980 697 1240 697H1470");
      cases.setAttribute("pathLength", "32");
      cases.setAttribute("stroke-dasharray", "0 1");
      cases.setAttribute("stroke-dashoffset", "0.5");
      cases.setAttribute("stroke-linecap", "round");
      band.appendChild(cases);
    } else if (name === "keypalette") {
      var key = svg.querySelector('[data-part="cream-key-body"] > path');
      if (key) key.setAttribute("pathLength", "1");
    } else if (name === "mearm") {
      // Retain the original pose behind the moving arm for comparison.
      var arm = svg.querySelector('[data-part="arm"]');
      var shape = arm && arm.querySelector(":scope > path");
      if (!shape) return;
      var start = shape.cloneNode(false);
      start.removeAttribute("id");
      start.setAttribute("data-part", "start-pose");
      start.setAttribute("transform", arm.getAttribute("transform"));
      start.setAttribute("fill", "none");
      arm.parentNode.insertBefore(start, arm);
    }
  }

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

          prepareCover(svg, name);
          svg.removeAttribute("width");
          svg.removeAttribute("height");
          svg.setAttribute("class", "cover cover--" + name);
          // Fill the card to its edges, as object-fit does for the <img>.
          if (img.closest(".piece__img")) svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
          svg.setAttribute("role", "img");
          svg.setAttribute("aria-label", img.getAttribute("alt") || "");
          img.parentNode.replaceChild(document.importNode(svg, true), img);
        })
        .catch(function () {
          /* Keep the still image. */
        });
    });
  }

  // The film is independent of the project link. Keep the native player
  // for playback and for browsers with scripting turned off.
  function initFilm() {
    var feature = document.querySelector(".feature__film");
    if (!feature) return;
    var video = feature.querySelector("video");
    var play = feature.querySelector("button");
    if (!video.canPlayType("video/mp4")) return;

    // Tells the featured section to stop taking turns while the film is on.
    function tell(on) {
      feature.dispatchEvent(new CustomEvent("film", { bubbles: true, detail: on }));
    }
    function poster() {
      video.controls = false;
      play.hidden = false;
      tell(false);
    }
    play.addEventListener("click", function (event) {
      video.controls = true;
      play.hidden = true;
      tell(true);
      if (event.detail === 0) video.focus({ preventScroll: true });
      video.play().catch(function () {
        // Leave the native controls available if playback is blocked.
      });
    });
    video.addEventListener("ended", function () {
      var hadFocus = document.activeElement === video;
      poster();
      video.load();
      if (hadFocus) play.focus({ preventScroll: true });
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting && !document.fullscreenElement) video.pause();
      }).observe(video);
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) video.pause();
    });
    poster();
  }

  function init() {
    initHoliday();
    var featured = initFeatured();
    initFilm();
    initSkills(featured);
    initCovers();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
