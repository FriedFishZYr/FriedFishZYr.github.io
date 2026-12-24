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

  // December 1 through January 6, in the visitor's local time.
  function initHoliday() {
    var holiday = document.querySelector(".holiday");
    var today = new Date();
    var december = today.getMonth() === 11;
    if (!holiday || !(december || (today.getMonth() === 0 && today.getDate() <= 6))) return;

    var header = holiday.closest(".hdr");
    var button = holiday.querySelector("button");
    var wish = holiday.querySelector(".holiday__wish");
    var year = today.getFullYear() + (december ? 1 : 0);
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    var ctx = window.Path2D && window.DOMMatrix && document.createElement("canvas").getContext("2d");
    var enabled = true, stopSnow, timer;

    function sync() {
      var canSnow = ctx && !reduced.matches;
      if (canSnow && enabled) {
        if (!stopSnow) stopSnow = startSnow(ctx);
      } else if (stopSnow) {
        stopSnow();
        stopSnow = null;
      }

      // With reduced motion the same button still opens the greeting.
      button.setAttribute("aria-label", canSnow ? "Snowfall" : "Show holiday greeting");
      if (canSnow) button.setAttribute("aria-pressed", String(enabled));
      else button.removeAttribute("aria-pressed");
      button.title = !canSnow ? "Show holiday greeting" : enabled ? "Turn off snow" : "Turn on snow";
    }

    button.addEventListener("click", function () {
      clearTimeout(timer);
      if (ctx && !reduced.matches) {
        enabled = !enabled;
        sync();
        if (!enabled) {
          header.classList.remove("is-wishing");
          return;
        }
      }
      header.classList.add("is-wishing");
      wish.textContent = december && today.getDate() <= 25 ? "Happy holidays!" : "Happy " + year + "!";
      timer = setTimeout(function () { header.classList.remove("is-wishing"); }, 4200);
    });
    holiday.hidden = false;
    reduced.addEventListener("change", sync);
    sync();
  }

  // A shallow drift sits on the rule above the projects. Each entry in
  // drift is the height of the snow over STEP pixels of the rule.
  function startSnow(ctx) {
    var STEP = 2, DEPTH = 13, BRUSH = 16;
    var main = document.querySelector("main");
    var rule = main.querySelector(".work__rule");
    var canvas = ctx.canvas;
    var width, height, left = 0, ledge;
    var drift = [], limits, flakes = [], loose = [];
    var pointer, frame, last, sizes, visibility;
    var visible = true;

    // The nearest flakes share the button's six branches.
    var arm = new Path2D(document.getElementById("snow-arm").getAttribute("d"));
    var crystal = new Path2D();
    [0, 60, 120].forEach(function (angle) {
      crystal.addPath(arm, new DOMMatrix().rotate(angle));
    });
    canvas.className = "snow";
    canvas.setAttribute("aria-hidden", "true");
    main.prepend(canvas);

    function drop(flake, x, y) {
      var near = Math.random();
      flake.x = x;
      flake.y = y;
      flake.r = 1 + 1.7 * near;
      flake.speed = 26 + 34 * near;
      flake.phase = Math.random() * Math.PI * 2;
      flake.arms = near > 0.75;
      return flake;
    }

    // The rule shortens when a filter is selected. Measure it directly
    // so the snow always clears the count, Show all and the slide controls.
    function measure() {
      var box = rule.getBoundingClientRect();
      var bounds = main.getBoundingClientRect();
      var top = Math.round(box.top - bounds.top);
      var columns = Math.floor(box.width / STEP) + 1;
      var ratio = Math.min(2, window.devicePixelRatio || 1);
      if (width === bounds.width && left === box.left && top === ledge &&
          columns === drift.length && canvas.width === Math.round(width * ratio)) return;

      flakes.forEach(function (f) {
        f.x *= bounds.width / width;
        f.y *= top / ledge;
      });
      var shift = Math.round((box.left - left) / STEP);
      // A gently uneven crest that tapers to nothing at either end.
      limits = Array.from({ length: columns }, function (_, i) {
        var edge = Math.min(1, Math.min(i, columns - 1 - i) * STEP / 46);
        return DEPTH * edge * (2 - edge) * (.8 + .2 * Math.sin(i * .031) * Math.sin(i * .0127 + 2));
      });
      drift = limits.map(function (limit, i) {
        return Math.min(limit, drift[i + shift] || 0);
      });
      width = bounds.width;
      left = box.left;
      ledge = top;
      height = ledge + 76;
      canvas.style.height = height + "px";
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.scale(ratio, ratio);
      ctx.lineCap = ctx.lineJoin = "round";

      // Start with snow in the air, including on the very first frame.
      var wanted = Math.min(65, Math.ceil(width / 21));
      flakes.length = Math.min(flakes.length, wanted);
      while (flakes.length < wanted) {
        flakes.push(drop({}, Math.random() * width, Math.random() * ledge));
      }
    }

    function columnAt(x) { return Math.round((x - left) / STEP); }

    // Spread each landing into a small, rounded mound.
    function land(flake, before, area) {
      var c = columnAt(flake.x);
      if (c <= 0 || c >= drift.length - 1) return false;
      var surface = ledge - drift[c];
      if (before > surface + 2 || flake.y < surface) return false;
      for (var k = -7; k <= 7; k++) {
        var i = c + k;
        if (!limits[i]) continue;
        var share = (1 + Math.cos(k * Math.PI / 8)) / 16;
        var rise = area * share / STEP * (1 - drift[i] / limits[i]);
        drift[i] = Math.min(limits[i], drift[i] + rise);
      }
      return true;
    }

    function sweep(x, velocity) {
      var c = columnAt(x), reach = BRUSH / STEP, area = 0;
      for (var i = Math.max(0, c - reach); i <= Math.min(drift.length - 1, c + reach); i++) {
        var d = (i - c) / reach;
        var taken = drift[i] * .7 * (1 - d * d);
        drift[i] -= taken;
        area += taken * STEP;
      }
      if (area < 3 || loose.length > 300) return;
      var pieces = Math.min(14, Math.ceil(area / 11));
      for (var n = 0; n < pieces; n++) {
        loose.push({
          x: x + (Math.random() - .5) * BRUSH * 1.6,
          y: ledge - 4 - Math.random() * 8,
          vx: velocity * (.2 + .4 * Math.random()) + (Math.random() - .5) * 70,
          vy: -40 - Math.random() * 130,
          r: 1 + Math.random() * 1.7,
          area: area / pieces
        });
      }
    }

    function brush(event) {
      var x = event.clientX;
      var dt = pointer ? event.timeStamp - pointer.time : Infinity;
      var dx = dt < 120 ? x - pointer.x : 0;
      var vx = Math.max(-900, Math.min(900, dx * 1000 / Math.max(8, dt)));
      // Fill the gaps between pointer events during fast strokes.
      var steps = Math.max(1, Math.ceil(Math.abs(dx) / 7));
      for (var i = 0; i < steps; i++) sweep(x - dx * i / steps, vx);
      pointer = { x: x, time: event.timeStamp };
    }

    function move(dt, time) {
      flakes.forEach(function (f) {
        var before = f.y;
        f.y += f.speed * dt;
        f.x += Math.sin(time / 1100 + f.phase) * 11 * dt;
        if (land(f, before, f.r * 19) || f.y >= height) {
          drop(f, Math.random() * width, -6 - Math.random() * 24);
        }
      });
      loose = loose.filter(function (p) {
        var before = p.y;
        p.vy += 520 * dt;
        p.vx *= Math.exp(-1.6 * dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        return p.y < height && !(p.vy > 0 && land(p, before, p.area));
      });
    }

    function drawFlake(p, alpha) {
      // Fade at both edges so the header never cuts a flake in half.
      ctx.globalAlpha = alpha * Math.max(0, Math.min(1, p.y / 20, (height - p.y) / 64));
      if (p.arms) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.phase + p.y / 250);
        ctx.scale(p.r / 5, p.r / 5);
        ctx.lineWidth = 2;
        ctx.stroke(crystal);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = ctx.strokeStyle = "#8fb0c5";
      flakes.forEach(function (f) { drawFlake(f, .3 + .18 * f.r); });
      loose.forEach(function (p) { drawFlake(p, .9); });

      // The subtle blue edge keeps the snow visible on white paper.
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#e6eff5";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(left, ledge);
      for (var i = 1; i < drift.length; i++) {
        var x = left + i * STEP;
        if (drift[i] < .3 && drift[i - 1] < .3) ctx.moveTo(x, ledge);
        else ctx.lineTo(x, ledge - drift[i]);
      }
      ctx.fill();
      ctx.stroke();
    }

    function tick(time) {
      move(Math.min(.04, (time - last) / 1000), time);
      last = time;
      draw();
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(frame);
      if (!visible || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    measure();
    draw();
    sync();
    document.addEventListener("visibilitychange", sync);
    rule.addEventListener("pointermove", brush);
    rule.addEventListener("pointerdown", brush);
    if (window.IntersectionObserver) {
      visibility = new IntersectionObserver(function (entries) {
        visible = entries[entries.length - 1].isIntersecting;
        sync();
      });
      visibility.observe(canvas);
    }
    if (window.ResizeObserver) {
      sizes = new ResizeObserver(measure);
      [main, main.querySelector(".hero"), rule].forEach(function (el) { sizes.observe(el); });
    } else {
      window.addEventListener("resize", measure);
    }

    return function stop() {
      cancelAnimationFrame(frame);
      if (visibility) {
        visibility.disconnect();
        visibility.takeRecords();
      }
      if (sizes) sizes.disconnect();
      else window.removeEventListener("resize", measure);
      document.removeEventListener("visibilitychange", sync);
      rule.removeEventListener("pointermove", brush);
      rule.removeEventListener("pointerdown", brush);
      canvas.remove();
    };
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
    var holds = { tab: document.hidden };
    var slideDuration = 550;
    var changed = -Infinity;
    var outgoing = null;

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

    // Keep the previous cover behind the new one until the wipe ends
    // or the visitor makes another selection.
    function settle() {
      if (!outgoing) return;
      outgoing.classList.remove("is-last");
      slides[current].classList.remove("is-entering");
      outgoing = null;
    }

    function wipeEnded(event) {
      if (event.animationName === "featured-wipe" && slides[current].contains(event.target)) settle();
    }
    stage.addEventListener("animationend", wipeEnded);
    stage.addEventListener("animationcancel", wipeEnded);

    function show(i, side, atOnce) {
      var interrupted = !!outgoing;
      settle();
      if (i !== current) {
        var next = slides[i];
        var film = slides[current].querySelector("video");
        if (film) film.pause();
        // Fast clicks, keyboard navigation and reduced motion swap at once.
        var now = performance.now();
        var rapid = interrupted || now - changed < slideDuration;
        changed = now;
        if (!atOnce && !reduced.matches && !rapid) {
          outgoing = slides[current];
          outgoing.classList.add("is-last");
          next.style.setProperty("--side", side);
          next.classList.add("is-entering");
        }
        current = i;
      }
      slides.forEach(function (slide, n) {
        slide.classList.toggle("is-current", n === i);
        slide.inert = n !== i;
      });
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
      tab.addEventListener("click", function (event) {
        stop();
        show(i, i < current ? -1 : 1, event.detail === 0);
      });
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
      button.addEventListener("click", function (event) {
        stop();
        go(Number(button.dataset.go), event.detail === 0);
      });
    });
    rotate.addEventListener("click", function () {
      if (auto) return stop();
      auto = true;
      // Pressed on purpose, so start now even though the pointer is still here.
      holds.pointer = holds.focus = false;
      sync();
    });
    tablist.addEventListener("animationend", function (event) {
      if (event.animationName !== "featured-turn" || event.target !== tabs[current]) return;
      if (auto && !reduced.matches) go(1);
    });

    // The arrows and rotation button sit outside the featured section.
    [root, controls].forEach(function (region) {
      region.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") hold("pointer", true); });
      region.addEventListener("pointerleave", function () { hold("pointer", false); });
      region.addEventListener("focusin", function (e) {
        if (!e.target.matches(":focus-visible")) return;
        settle();
        hold("focus", true);
      });
      region.addEventListener("focusout", function (e) { if (!region.contains(e.relatedTarget)) hold("focus", false); });
    });
    document.addEventListener("visibilitychange", function () { hold("tab", document.hidden); });
    if ("IntersectionObserver" in window) {
      var threshold = 0.4;
      new IntersectionObserver(function (entries) {
        hold("away", entries[entries.length - 1].intersectionRatio < threshold);
      }, { threshold: threshold }).observe(stage);
    }
    reduced.addEventListener("change", function () {
      if (reduced.matches) { settle(); stop(); }
      else sync();
    });

    // Leave native video controls and vertical scrolling to the browser.
    var from = null;
    stage.addEventListener("touchstart", function (e) {
      hold("touch", true);
      from = e.touches.length === 1 && !e.target.closest("video[controls]") ? e.touches[0] : null;
    }, { passive: true });
    stage.addEventListener("touchcancel", function () {
      from = null;
      hold("touch", false);
    }, { passive: true });
    stage.addEventListener("touchend", function (e) {
      if (!e.touches.length) hold("touch", false);
      if (!from || allowed.length < 2) return;
      var dx = e.changedTouches[0].clientX - from.clientX, dy = e.changedTouches[0].clientY - from.clientY;
      from = null;
      if (Math.abs(dx) < 44 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
      stop();
      go(dx < 0 ? 1 : -1);
    }, { passive: true });

    // Native play events don't bubble. Capture both initial play and resume.
    stage.addEventListener("play", stop, true);
    show(0, 1);

    return function (test) {
      allowed = slides.filter(test);
      tabs.forEach(function (tab, i) { tab.hidden = allowed.indexOf(slides[i]) === -1; });
      if (allowed.length && allowed.indexOf(slides[current]) === -1) {
        var first = slides.indexOf(allowed[0]);
        show(first, first < current ? -1 : 1);
      } else sync();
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

    function poster() {
      video.controls = false;
      play.hidden = false;
    }
    play.addEventListener("click", function (event) {
      video.controls = true;
      play.hidden = true;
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
    var featured = initFeatured();
    initFilm();
    initSkills(featured);
    initHoliday();
    initCovers();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
