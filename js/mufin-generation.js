/* ==========================================================================
   mufin-generation.js — the live Figure 1 and the walkthrough demo on the
   MuFIN Generation article, loaded with `defer` by work/mufin-generation/index.html.
   No libraries, no network requests.

   Only the example is interactive. All feedback and cues are scripted.
   Without JavaScript the article shows a static explanation of both paths.
   ========================================================================== */

(function () {
  "use strict";

  var COPY = {
    q1: "Which difference quotient gives the slope of f(x) = x² at x = 2?",
    options: {
      A: "lim x→2  (x² − 4) / (x + 2)",
      B: "lim x→2  (x² − 2) / (x − 2)",
      C: "lim x→2  (x² − 4) / (x − 2)",
      D: "lim x→2  (x − 2) / (x² − 4)",
    },
    check: "Check answer",
    s1Label: "Visual diagnosis",
    cap1: "The numerator measures the change in height from (2, 4). The dashed bar starts at −2. Compare it with the solid bar starting at 2.",
    cap2: "As x approaches 2 from either side, the solid bar shrinks to zero. The dashed bar approaches 4.",
    drag: "Move x toward 2",
    toQuestion: "Continue to the question",
    toRule: "Continue to the rule",
    conceptLabel: "The rule",
    conceptQ: "Measure every change from one fixed point, a.",
    ruleText: "The bottom, x − a, is the horizontal step from the fixed point a to the moving input x.",
    exLabel: "Worked example",
    exText: "For f(x) = x³ at a = 1, both changes start at the point (1, 1).",
    conceptCapLabel: "Before practice",
    conceptCap: "The non-layered version gives you a worked example first. With layered feedback you would already be trying the denominator.",
    turnQ: "Keep the numerator. What denominator measures the change from 2 to x?",
    useSample: "Use sample answer",
    submit: "Submit",
    right: "Correct. Both changes now start at x = 2. The horizontal step is x − 2.",
    reversed: "You measured from x back to 2. Start at 2 and subtract that starting value from the moving input.",
    fromNegative: "Adding 2 measures from −2, just like the dashed bar. What would you subtract to start at 2?",
    otherAnswer: "Try writing the horizontal change as x minus the starting value. The fixed point is (2, 4).",
    nextAfterAnswer: function (flow) {
      return flow === "layered" ? "Return to the original question" : "Show the answer explanation";
    },
    q4: "Back to the original question. Which quotient measures both changes from 2?",
    confirm: "Correct. Both changes start at x = 2. For x ≠ 2 the fraction simplifies to x + 2, so its limit is 4.",
    retryTips: {
      B: "The denominator starts at 2. Check the height in the numerator. What is f(2) when f(x) = x²?",
      D: "The fraction puts the horizontal step on top. Slope is rise divided by run. Which expression represents the change in height?",
    },
    explQ: "Why choice C gives the slope",
    explText: "The height changes by x² − 4 and the horizontal step is x − 2. For x ≠ 2 the fraction simplifies to x + 2. As x approaches 2, this approaches 4.",
  };

  // The diagnosis and practice answer are shared. Timing changes which
  // screen leads into the question and what a submission unlocks.
  var PATHS = {
    layered: ["choose", "inspect", "answer", "revisit"],
    nonlayered: ["choose", "inspect", "concept", "answer", "explain"],
  };
  var STEPS = {
    choose: "Learner’s choice",
    inspect: "Inspect the graph",
    concept: "Worked example",
    answer: "Practice",
    revisit: "Retry the problem",
    explain: "Answer explanation",
  };
  var LINE_MS = 6000; // one narration line at 1.0×
  var SPEEDS = [1, 1.5, 0.75];

  // Graph geometry (component space, see handoff 5.5).
  var G = { ox: 255.2, oy: 226, ux: 68.5, uy: 20, solidY: 268, dashedY: 308 };
  function gx(x) {
    return G.ox + G.ux * x;
  }
  function gy(y) {
    return G.oy - G.uy * y;
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function trimZeros(s) {
    return s.indexOf(".") < 0 ? s : s.replace(/0+$/, "").replace(/\.$/, "");
  }

  function minus(s) {
    return s.replace(/^-/, "−");
  }

  // Read-outs: one decimal, two when x is within 0.1 of 2 or on a half step
  // of the slider (2.25).
  function readouts(x) {
    var half = Math.round(x * 20);
    var prec = Math.abs(x - 2) < 0.1 - 1e-9 || (half % 2 && Math.abs(x * 20 - half) < 1e-6) ? 2 : 1;
    var d1 = x - 2;
    var d2 = x + 2;
    var d1s = trimZeros(d1.toFixed(prec));
    if (parseFloat(d1s) === 0) d1s = "0";
    return {
      x: minus(x.toFixed(prec)),
      d1: minus(d1s),
      d2: trimZeros(d2.toFixed(prec)),
      point: "(" + trimZeros(x.toFixed(2)) + ", " + trimZeros((x * x).toFixed(2)) + ")",
    };
  }

  // Draws one state of the graph inside scope (Figure 1 or the demo).
  function drawGraph(scope, x) {
    function q(sel) {
      return scope.querySelector(sel);
    }
    var svg = q("[data-graph]");
    var r = readouts(x);
    var px = gx(x);
    var py = gy(x * x);
    var a = gx(2);
    var b = gx(-2);
    q('[data-g="drop"]').setAttribute("d", "M" + px + " " + py + "V" + G.dashedY);
    q('[data-g="solid"]').setAttribute("d", "M" + a + " " + G.solidY + "H" + px);
    q('[data-g="dashed"]').setAttribute("d", "M" + b + " " + G.dashedY + "H" + px);
    var pt = q('[data-g="pt"]');
    pt.setAttribute("cx", px);
    pt.setAttribute("cy", py);
    var pl = q('[data-g="ptlabel"]');
    pl.textContent = x === 2 ? "" : r.point; // (2, 4) is already labelled
    // Label below the curve on the right of the point, or above the curve
    // on the left near the right edge. Reserve room for phone-sized type
    // so the text still fits after resizing or rotating the viewport.
    var right = px + 14 + r.point.length * 14.5 < 540;
    pl.setAttribute("x", right ? px + 14 : px - 14);
    pl.setAttribute("y", right ? py + 18 : Math.max(28, Math.min(109, py - 10)));
    pl.setAttribute("text-anchor", right ? "start" : "end");
    // Left of 2 the solid bar grows toward its label, so the label moves over.
    q('[data-g="solidtext"]').setAttribute("x", Math.min(380, px - 12));
    q('[data-g="solidlabel"]').textContent = "x − 2 = " + r.d1;
    q('[data-g="dashedlabel"]').textContent = "x + 2 = " + r.d2;
    q('[data-g="read"]').textContent = "x = " + r.x;
    svg.setAttribute(
      "aria-label",
      "Graph of f(x) = x² with the fixed point (2, 4) and the moving input at x = " + r.x +
        ", point " + r.point + ". Solid bar from the square at 2: x − 2 = " + r.d1 +
        ". Dashed bar from the triangle at −2: x + 2 = " + r.d2 + "."
    );
    var range = q("[data-range]");
    range.setAttribute(
      "aria-valuetext",
      "x is " + r.x + ". Change from 2 is " + r.d1 + ". Change from −2 is " + r.d2 + "."
    );
  }

  /* ---------- Figure 1: the live graph in the opening ----------
     Without JavaScript the figure stays at x = 3 and its slider is hidden. */

  var FIG1_SAY = {
    start: "The top measures from 2. The bottom measures from −2. Which bar shrinks to zero?",
    near: COPY.cap2,
    at: "At x = 2, the solid bar reaches zero and the dashed bar measures 4. We use nearby points to find the slope.",
  };

  function initFigure1(root) {
    if (!root) return;
    var range = root.querySelector("[data-range]");
    var say = root.querySelector("[data-fig1-say]");
    var shown = "";
    function update() {
      var x = Math.round(parseFloat(range.value) * 100) / 100;
      drawGraph(root, x);
      // Change the note only when it says something new: it is a live region.
      var key = x === 2 ? "at" : Math.abs(x - 2) <= 0.5 ? "near" : "start";
      if (key === shown) return;
      shown = key;
      say.textContent = FIG1_SAY[key];
    }
    range.addEventListener("input", update);
    update();
  }

  function initMufinDemo(root) {
    if (!root) return;
    document.querySelector('#fig1 a[href="#demo"]').textContent = "Try the walkthrough";
    var head = root.querySelector("[data-demo-head]");
    var body = root.querySelector("[data-demo-body]");
    var live = root.querySelector("[data-demo-live]");
    if (!head || !body) return;
    var steps = head.querySelector("[data-steps]");
    var context = head.querySelector("[data-context]");
    head.hidden = false;

    var uid = "mgd";
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    var S; // state
    var tl = { p: 1, playing: false, speed: 1, raf: 0, last: 0 };
    var dragAnim = 0;

    function freshState(flow) {
      return {
        flow: flow,
        screen: "choose",
        finishedRule: false,
        x: 3,
        reached: false,
        bars: { dashed: false, solid: false },
        answer: "",
        submitted: false,
        feedbackKey: "",
        retryNote: "",
        pick: null,
        confirmed: false,
      };
    }

    /* ----- small builders ----- */

    function label(text, accent, tag, id) {
      tag = tag || "p";
      return (
        "<" + tag + ' class="demo-label' + (accent ? " demo-label--accent" : "") + '"' +
        (id ? ' id="' + id + '" tabindex="-1" data-focus' : "") +
        ">" + esc(text) + "</" + tag + ">"
      );
    }

    function heading(text, cls) {
      return '<h3 class="' + (cls || "demo-q") + '" id="' + uid + '-h" tabindex="-1" data-focus>' + esc(text) + "</h3>";
    }

    function formula(a, numerator) {
      return (
        '<p class="formula"><span>f′(' + a + ') = lim x→' + a + '</span>' +
        '<span class="frac"><span class="frac__top">' + numerator + '</span>' +
        '<span class="visually-hidden"> over </span><span>x − ' + a + '</span></span></p>'
      );
    }

    function noteCard(lab, title, text) {
      return (
        '<div class="demo-card">' +
        label(lab, true) +
        (title ? '<p class="demo-card__title">' + esc(title) + "</p>" : "") +
        (text ? '<p class="demo-card__text">' + esc(text) + "</p>" : "") +
        "</div>"
      );
    }

    function retryOptions() {
      var html = "";
      ["A", "B", "C", "D"].forEach(function (k) {
        var dis = S.confirmed || k === "A";
        html +=
          '<label class="opt' + (k === "A" ? " is-dimmed" : "") + '">' +
          '<input class="opt__input" type="radio" name="retry" value="' + k + '"' +
          (S.pick === k ? " checked" : "") + (dis ? " disabled" : "") + ">" +
          '<span class="opt__radio" aria-hidden="true"></span>' +
          '<span class="opt__letter">' + k + "</span>" +
          '<span class="opt__expr">' + esc(COPY.options[k]) + "</span>" +
          "</label>";
      });
      return html;
    }

    function chips() {
      if (reduce.matches) return "";
      return (
        '<div class="chips">' +
        '<button class="chip chip--play" type="button" data-action="play">Pause</button>' +
        '<button class="chip" type="button" data-action="speed" aria-label="Caption speed 1.0×">1.0×</button>' +
        "</div>"
      );
    }

    function captionPanel(lab, labIsHeading, caption) {
      return (
        '<div class="demo-card demo-card--caption">' +
        (labIsHeading ? label(lab, true, "h3", uid + "-h") : label(lab, true)) +
        '<p class="demo-caption" id="mgd-caption" data-caption>' + esc(caption) + "</p>" +
        (reduce.matches ? "" : '<div class="demo-progress" aria-hidden="true"><span data-progress></span></div>') +
        chips() +
        "</div>"
      );
    }

    function endActions() {
      var layered = S.flow === "layered";
      return (
        noteCard("Compare the timing", null, layered
          ? "You revised the problem before seeing the solution. Switch paths to see the explanation a learner would get instead."
          : "You saw the solution after the practice question. Switch paths to try the original problem yourself.") +
        '<div class="demo-actions"><button class="btn btn--secondary" type="button" data-action="other-flow" data-end-first>' +
        (layered ? "Compare non-layered" : "Compare layered") +
        '</button><a class="btn" href="#s06">See study results</a></div>'
      );
    }

    // Clone the opening graph, including the accessible slider. Changing the
    // value here must never change the visitor’s original experiment.
    function graphHTML() {
      var graph = document.querySelector("[data-fig1] .graph").cloneNode(true);
      var id = uid + "-x";
      var range = graph.querySelector("[data-range]");
      range.id = id;
      range.setAttribute("value", S.x);
      range.setAttribute("aria-describedby", "mgd-caption");
      graph.querySelector("label").htmlFor = id;
      graph.querySelector("output").setAttribute("for", id);
      graph.querySelector("[data-graph]").classList.add("mg-live");
      ["solid", "dashed"].forEach(function (bar) {
        // Keep the cloned bar's fill attached to its own moving path.
        var path = graph.querySelector('[data-g="' + bar + '"]');
        path.id = uid + "-" + bar;
        graph.querySelector(".mg-" + bar + " use").setAttribute("href", "#" + path.id);
        graph.querySelector('[data-g="' + bar + 'label"]').parentNode.classList.add("mg-" + bar);
      });
      return graph.outerHTML;
    }

    /* ----- screens: each returns [main, side] ----- */

    var screens = {
      choose: function () {
        return [
          heading(COPY.q1) +
            '<div class="demo-sample-answer"><span>The learner chose A</span>' +
            document.querySelector("[data-fig1] .frac").outerHTML + "</div>",
          '<p class="demo-card__text">The learner used x + 2 in the denominator. Follow the feedback to see why that matters.</p>' +
            '<p class="demo-card__text">' + (S.flow === "layered"
              ? "With <strong>layered</strong> feedback, you’ll try again before seeing the full explanation."
              : "With <strong>non-layered</strong> feedback, you’ll see a worked example before practice and the solution afterward.") +
            '</p><button type="button" class="btn" data-action="next">Show feedback for A</button>',
        ];
      },

      inspect: function () {
        var layered = S.flow === "layered";
        return [
          graphHTML(),
          captionPanel(COPY.s1Label, true, S.reached ? COPY.cap2 : COPY.cap1) +
            '<p class="demo-card__text">' + (layered
              ? "Next, try the denominator yourself."
              : "Next, see the rule and another example before you practice.") + "</p>" +
            '<div class="demo-actions"><button class="btn" type="button" data-action="' +
            (S.reached ? "next" : "drag") + '" data-inspect-btn>' +
            esc(S.reached ? (layered ? COPY.toQuestion : COPY.toRule) : COPY.drag) +
            "</button></div>",
        ];
      },

      concept: function () {
        return [
          label(COPY.conceptLabel, true) +
            heading(COPY.conceptQ) +
            '<div class="rule-card">' + formula("a", "f(x) − f(a)") + '<p class="rule-card__text">' + esc(COPY.ruleText) + "</p></div>" +
            '<div class="example-card">' + label(COPY.exLabel) + formula("1", "x³ − 1") + '<p class="example-card__text">' + esc(COPY.exText) + "</p></div>",
          captionPanel(COPY.conceptCapLabel, false, COPY.conceptCap) +
            '<div class="demo-actions"><button class="btn" type="button" data-action="next">' + COPY.toQuestion + "</button></div>",
        ];
      },

      answer: function () {
        var id = uid + "-ans";
        var correct = S.feedbackKey === "right";
        var fb = "";
        if (S.submitted) {
          fb =
            '<div class="feedback' + (correct ? "" : " feedback--wrong") + '">' +
            '<p class="feedback__text">' + esc(COPY[S.feedbackKey]) + "</p>" +
            "</div>";
        }
        return [
          label("Your turn", true) +
            heading(COPY.turnQ) +
            '<form class="demo-form" data-form="answer">' +
            '<div class="quotient">' +
            '<span class="quotient__lim">lim x→2</span>' +
            '<span class="quotient__frac">' +
            '<span class="quotient__top">x² − 4</span>' +
            '<span class="quotient__bar" aria-hidden="true"></span>' +
            '<label class="visually-hidden" for="' + id + '">Denominator</label>' +
            '<input class="quotient__input' + (S.submitted ? (correct ? " is-right" : " is-sent") : "") +
            '" id="' + id + '" type="text" maxlength="48" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="?" value="' +
            esc(S.answer) + '"' + (S.submitted ? " readonly" : "") + " data-answer>" +
            "</span></div>" +
            (S.submitted
              ? fb + (correct ? "" : '<button class="link-btn" type="button" data-action="edit">Revise your answer</button>')
              : '<div class="demo-actions"><button class="btn" type="submit" data-submit' + (S.answer.trim() ? "" : " disabled") + ">" + COPY.submit + "</button>" +
                '<button class="link-btn" type="button" data-action="sample">' + COPY.useSample + "</button></div>") +
            "</form>",
          noteCard(S.flow === "layered" ? "Retry first" : "Explanation next", null,
            S.flow === "layered"
              ? "After you submit, you can revise the original problem before seeing the full solution."
              : "After you submit, you can read the solution to the original problem.") +
            (S.submitted
              ? '<button class="btn" type="button" data-action="next" data-next>' + esc(COPY.nextAfterAnswer(S.flow)) + "</button>"
              : '<p class="demo-card__text">Any submitted answer unlocks the next step.</p>') +
            (S.flow === "nonlayered" ? '<button class="link-btn" type="button" data-action="rule">View the worked example</button>' : ""),
        ];
      },

      revisit: function () {
        return [
          label("Try again") +
            heading(COPY.q4) +
            '<form class="demo-form" data-form="revisit">' +
            '<fieldset class="opts" aria-labelledby="' + uid + '-h">' + retryOptions() + "</fieldset>" +
            (S.confirmed
              ? '<div class="confirm"><p>' + esc(COPY.confirm) + "</p></div>"
              : '<div class="demo-actions"><button class="btn" type="submit" data-check' + (S.pick ? "" : " disabled") + ">" + COPY.check + "</button></div>" +
                '<p class="demo-note" data-note' + (S.retryNote ? "" : " hidden") + ">" + esc(S.retryNote) + "</p>") +
            "</form>",
          S.confirmed ? endActions() : noteCard("Try again", "A was the first choice", "Look for the change in height divided by the horizontal step. Both must start at the point (2, 4)."),
        ];
      },

      explain: function () {
        return [
          label("Answer explanation", true) +
            heading(COPY.explQ) +
            formula("2", "x² − 4") +
            '<p class="demo-expl">' + esc(COPY.explText) + "</p>",
          endActions(),
        ];
      },
    };

    /* ----- rendering ----- */

    function renderHead() {
      var order = PATHS[S.flow];
      steps.textContent = "Step " + (order.indexOf(S.screen) + 1) + " of " + order.length + " / " + STEPS[S.screen];
      context.hidden = S.screen === "choose";
      head.querySelectorAll("[data-flow]").forEach(function (button) {
        button.setAttribute("aria-pressed", String(button.dataset.flow === S.flow));
      });
    }

    function render() {
      renderHead();
      var parts = screens[S.screen]();
      body.innerHTML = '<div class="demo-main">' + parts[0] + '</div><div class="demo-side">' + parts[1] + "</div>";
      body.setAttribute("data-screen", S.screen);
      if (S.screen === "inspect") {
        updateGraph();
        applyBars();
      }
      syncTimeline();
    }

    // Keep the comparison switch and the problem in view when changing
    // screens. On short screens, give the newly focused control priority.
    function focusEl(el, newScreen) {
      if (!el) return;
      el.focus({ preventScroll: true });
      var r = el.getBoundingClientRect();
      var top = root.getBoundingClientRect().top;
      // The header and the contents bar are pinned; article.css keeps their
      // height, plus a gap, in scroll-padding-top.
      var topLimit = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      var inView = r.top >= topLimit && r.bottom <= window.innerHeight;
      if (inView && (!newScreen || Math.abs(top - topLimit) < 2)) return;
      var behavior = reduce.matches ? "auto" : "smooth";
      var delta = top - topLimit;
      if (r.bottom - delta <= window.innerHeight && r.top - delta >= topLimit) {
        window.scrollBy({ top: delta, behavior: behavior });
      } else if (!inView) {
        el.scrollIntoView({ block: "center", behavior: behavior });
      }
    }

    var announcement;
    function announce(msg) {
      clearTimeout(announcement);
      live.textContent = "";
      announcement = window.setTimeout(function () {
        live.textContent = msg;
      }, 60);
    }

    function goTo(screen) {
      stopTimeline();
      cancelDrag();
      S.screen = screen;
      render();
      focusEl(screen === "inspect" ? q("[data-range]") : q("[data-focus]"), true);
      if (screen === "inspect" || screen === "concept") startTimeline();
    }

    function start(flow, focus) {
      stopTimeline();
      cancelDrag();
      S = freshState(flow);
      render();
      if (focus) focusEl(body.querySelector("[data-focus]"), true);
    }

    function next() {
      if (S.screen === "concept") S.finishedRule = true;
      var order = PATHS[S.flow];
      var i = order.indexOf(S.screen);
      if (i > -1 && i < order.length - 1) goTo(order[i + 1]);
    }

    // Compare the same attempt at the point where the paths diverge.
    // Only Restart clears the graph, typed answer, feedback and retry.
    function switchFlow(flow, fromEnd) {
      if (flow === S.flow) return;
      cancelDrag();
      var layered = flow === "layered";
      S.flow = flow;
      var screen = S.screen;
      if (screen === "revisit" || screen === "explain") {
        screen = layered ? "revisit" : "explain";
      } else if (screen === "concept") {
        screen = "answer";
      } else if (screen === "answer" && !layered && !S.finishedRule && !S.answer.trim()) {
        screen = "concept";
      }
      if (screen !== S.screen) {
        stopTimeline();
        S.screen = screen;
      }
      render();
      if (screen === "concept") startTimeline();
      if (fromEnd) focusEl(body.querySelector("[data-focus]"), true);
      announce(steps.textContent + ". " + (layered
        ? "Retry before the explanation."
        : "Worked example before practice, then the solution."));
    }

    /* ----- graph ----- */

    function q(sel) {
      return body.querySelector(sel);
    }

    function updateGraph() {
      if (q("[data-graph]")) drawGraph(body, S.x);
    }

    function applyBars() {
      var svg = q("[data-graph]");
      if (!svg) return;
      var show = reduce.matches;
      svg.classList.toggle("hide-dashed", !(show || S.bars.dashed));
      svg.classList.toggle("hide-solid", !(show || S.bars.solid));
    }

    function setX(x) {
      S.x = Math.round(x * 100) / 100;
      updateGraph();
      if (!S.reached && S.x <= 2.5 + 1e-9) reach();
    }

    // Caption 1 → caption 2, and the button becomes "Continue …". Updated in
    // place so a slider drag in progress isn't interrupted.
    function reach() {
      S.reached = true;
      var cap = q("[data-caption]");
      if (cap) cap.textContent = COPY.cap2;
      var btn = q("[data-inspect-btn]");
      if (btn) {
        btn.textContent = S.flow === "layered" ? COPY.toQuestion : COPY.toRule;
        btn.setAttribute("data-action", "next");
      }
      announce(COPY.cap2);
      startTimeline();
    }

    function cancelDrag() {
      if (dragAnim) cancelAnimationFrame(dragAnim);
      dragAnim = 0;
    }

    // "Drag x toward 2": moves the slider to 2.2 for keyboard and switch users.
    function animateTo(target) {
      cancelDrag();
      endTimeline();
      var range = q("[data-range]");
      var from = S.x;
      if (reduce.matches) {
        range.value = target;
        setX(target);
        return;
      }
      var t0 = 0;
      var dur = 900;
      function stepFn(ts) {
        if (!t0) t0 = ts;
        var t = Math.min(1, (ts - t0) / dur);
        var e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        var v = from + (target - from) * e;
        if (t >= 1) v = target;
        range.value = v;
        setX(parseFloat(range.value));
        dragAnim = t < 1 ? requestAnimationFrame(stepFn) : 0;
      }
      dragAnim = requestAnimationFrame(stepFn);
    }

    /* ----- caption timeline (stands in for the voiced line) ----- */

    function startTimeline() {
      stopTimeline();
      if (reduce.matches) {
        tl.p = 1;
        S.bars = { dashed: true, solid: true };
        applyBars();
        syncTimeline();
        return;
      }
      if (S.screen === "inspect" && !S.reached) {
        S.bars = { dashed: false, solid: false };
        applyBars();
      }
      tl.p = 0;
      tl.playing = true;
      runTimeline();
    }

    function runTimeline() {
      cancelAnimationFrame(tl.raf);
      tl.last = 0;
      function frame(ts) {
        if (!tl.playing) return;
        if (!tl.last) tl.last = ts;
        tl.p = Math.min(1, tl.p + ((ts - tl.last) * tl.speed) / LINE_MS);
        tl.last = ts;
        cues();
        if (tl.p >= 1) tl.playing = false;
        syncTimeline();
        if (tl.playing) tl.raf = requestAnimationFrame(frame);
      }
      tl.raf = requestAnimationFrame(frame);
      syncTimeline();
    }

    // Figure 3's cues: dashed bar at 40% of the first line, solid at 75%.
    function cues() {
      if (S.screen !== "inspect" || S.reached) return;
      var changed = false;
      if (tl.p >= 0.4 && !S.bars.dashed) {
        S.bars.dashed = true;
        changed = true;
      }
      if (tl.p >= 0.75 && !S.bars.solid) {
        S.bars.solid = true;
        changed = true;
      }
      if (changed) applyBars();
    }

    function stopTimeline() {
      tl.playing = false;
      cancelAnimationFrame(tl.raf);
    }

    // Moving the slider ends the line and shows both bars.
    function endTimeline() {
      stopTimeline();
      tl.p = 1;
      S.bars = { dashed: true, solid: true };
      applyBars();
      syncTimeline();
    }

    function syncTimeline() {
      var play = q('[data-action="play"]');
      if (play) play.textContent = tl.playing ? "Pause" : "Play";
      var speed = q('[data-action="speed"]');
      if (speed) {
        var t = tl.speed.toFixed(tl.speed === 0.75 ? 2 : 1) + "×";
        speed.textContent = t;
        speed.setAttribute("aria-label", "Caption speed " + t);
      }
      var bar = q("[data-progress]");
      if (bar) bar.style.transform = "scaleX(" + tl.p + ")";
    }

    /* ----- answers ----- */

    // The question asks for a signed horizontal step. Support common
    // spellings, including x + (−2), without evaluating arbitrary input.
    function feedbackFor(value) {
      var s = value.toLowerCase().replace(/[−–—]/g, "-").replace(/\s+/g, "");
      // Strip grouping only around a whole sum or an individual term.
      // In x(-2) the parentheses imply multiplication and must stay.
      var prev;
      do {
        prev = s;
        s = s.replace(/^\(([^()]*)\)$/, "$1")
          .replace(/(^|[+(-])\(([+-]?(?:x|2(?:\.0+)?))\)(?=$|[+)-])/g, "$1$2");
      } while (s !== prev);
      s = s.replace(/2\.0+(?![0-9.])/g, "2").replace(/\+-|-\+/g, "-").replace(/\+\+|--/g, "+").replace(/^\+/, "");
      if (s === "x-2" || s === "-2+x") return "right";
      if (s === "x+2" || s === "2+x") return "fromNegative";
      if (s === "2-x" || s === "-x+2") return "reversed";
      return "otherAnswer";
    }

    function showNote(text) {
      var note = q("[data-note]");
      S.retryNote = text;
      if (note) {
        note.textContent = text;
        note.hidden = false;
        note.scrollIntoView({ block: "nearest" });
      }
      announce(text);
    }

    function clearNote() {
      var note = q("[data-note]");
      S.retryNote = "";
      if (note) {
        note.hidden = true;
        note.textContent = "";
      }
    }

    /* ----- events (delegated) ----- */

    root.addEventListener("click", function (e) {
      var t = e.target.closest("[data-action]");
      if (!t || !root.contains(t)) return;
      var act = t.getAttribute("data-action");
      if (act === "flow") {
        switchFlow(t.dataset.flow, false);
      } else if (act === "restart") {
        start(S.flow, true);
      } else if (act === "other-flow") {
        switchFlow(S.flow === "layered" ? "nonlayered" : "layered", true);
      } else if (act === "next") {
        next();
      } else if (act === "rule") {
        goTo("concept");
      } else if (act === "drag") {
        animateTo(2.2);
      } else if (act === "play") {
        if (tl.playing) {
          stopTimeline();
          syncTimeline();
        } else {
          if (tl.p >= 1) return startTimeline();
          tl.playing = true;
          runTimeline();
        }
      } else if (act === "speed") {
        tl.speed = SPEEDS[(SPEEDS.indexOf(tl.speed) + 1) % SPEEDS.length];
        syncTimeline();
      } else if (act === "edit") {
        S.submitted = false;
        render();
        focusEl(q("[data-answer]"));
      } else if (act === "sample") {
        var input = q("[data-answer]");
        input.value = "x − 2";
        S.answer = input.value;
        q("[data-submit]").disabled = false;
        input.focus();
      }
    });

    root.addEventListener("change", function (e) {
      var t = e.target;
      if (t.type !== "radio") return;
      if (S.screen === "revisit") {
        S.pick = t.value;
        var check = q("[data-check]");
        if (check) check.disabled = false;
      }
      clearNote();
    });

    root.addEventListener("input", function (e) {
      var t = e.target;
      if (t.hasAttribute("data-range")) {
        cancelDrag();
        if (tl.p < 1 || tl.playing || !S.bars.solid || !S.bars.dashed) endTimeline();
        setX(parseFloat(t.value));
      } else if (t.hasAttribute("data-answer")) {
        S.answer = t.value;
        var sub = q("[data-submit]");
        if (sub) sub.disabled = !t.value.trim();
      }
    });

    root.addEventListener("submit", function (e) {
      e.preventDefault();
      var form = e.target.getAttribute("data-form");
      if (form === "answer") {
        if (!S.answer.trim() || S.submitted) return;
        S.submitted = true;
        S.feedbackKey = feedbackFor(S.answer);
        render();
        announce(COPY[S.feedbackKey]);
        focusEl(q("[data-next]"));
      } else if (form === "revisit") {
        if (!S.pick) return;
        if (S.pick === "C") {
          S.confirmed = true;
          render();
          announce(COPY.confirm);
          focusEl(q("[data-end-first]"));
        } else {
          showNote(COPY.retryTips[S.pick]);
        }
      }
    });

    // If the reader turns reduced motion on or off mid-walkthrough, redraw.
    function onMotionChange() {
      stopTimeline();
      cancelDrag();
      render();
      if (S.screen === "inspect" || S.screen === "concept") startTimeline();
    }
    if (reduce.addEventListener) reduce.addEventListener("change", onMotionChange);

    document.addEventListener("visibilitychange", function () {
      if (document.hidden && tl.playing) {
        stopTimeline();
        syncTimeline();
      }
    });

    start("layered", false);
  }

  function init() {
    function revealDetail() {
      var target = document.getElementById(location.hash.slice(1));
      if (target && target.matches("details.mg-detail")) target.open = true;
    }
    revealDetail();
    window.addEventListener("hashchange", revealDetail);
    document.querySelectorAll(".mg-detail").forEach(function (detail) {
      // As in the article guide, bring the text into view when only the
      // summary fits above the fold. Leave fragment navigation alone.
      detail.addEventListener("toggle", function () {
        if (!detail.open || document.activeElement !== detail.querySelector("summary")) return;
        var box = detail.getBoundingClientRect();
        if (box.top > window.innerHeight / 2 && box.bottom > window.innerHeight) {
          detail.scrollIntoView({ block: "start" });
        }
      });
      detail.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && detail.open) {
          detail.open = false;
          detail.querySelector("summary").focus();
        }
      });
    });
    initFigure1(document.querySelector("[data-fig1]"));
    initMufinDemo(document.querySelector("[data-demo]"));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
