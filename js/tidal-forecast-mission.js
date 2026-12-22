/* Tidal Forecast Mission: the three figures that respond to the reader.
   Figure 1 remembers a guess and gives it back in the last section.
   Figures 3 and 9 are the same drawing. In 3 the friends' pace spreads apart;
   in 9 everyone slows by the same amount. Without JavaScript all three are
   still drawings, already in the HTML. */
(function () {
  "use strict";
  var reduced = matchMedia("(prefers-reduced-motion: reduce)");

  // Moves a number from one value to another, unless motion is reduced.
  function glide(draw) {
    var frame, at;
    function set(v) { cancelAnimationFrame(frame); draw(at = v); }
    set.to = function (to) {
      cancelAnimationFrame(frame);
      var from = at, start = performance.now();
      if (reduced.matches || from === to) return set(to);
      (function step(now) {
        var p = Math.min(1, Math.max(0, (now - start) / 700));
        draw(at = from + (to - from) * (1 - Math.pow(1 - p, 3)));
        if (p < 1) frame = requestAnimationFrame(step);
      })(start);
    };
    return set;
  }

  /* spread: 0 is one shared pace, 1 is the biggest difference.
     slow: how far everyone has slowed, 0 to 1. The ocean and the band share
     one width, set by the spread alone, so slowing down can't move them. */
  function drawFriends(fig, spread, slow) {
    var X = 222, Y = 94, R = 52, HAND = 226;
    var a = R + 62 * spread, b = R - 4 * spread;
    function put(name, attrs) {
      var node = fig.querySelector("[data-" + name + "]");
      if (node) Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    }
    var d = "";
    for (var i = 0; i <= 64; i++) {
      var q = i / 32 * Math.PI, w = 1 + .008 * Math.sin(3 * q + 1) * (1 - Math.abs(Math.cos(q)));
      d += (i ? "L" : "M") + (X + a * w * Math.cos(q)).toFixed(1) + " " + (Y + b * w * Math.sin(q)).toFixed(1);
    }
    var xs = [X - a, X, X + a];
    var wave = function (x) { return "M" + (x - 9) + " " + (Y - 4) + "q4.5 -5 9 0t9 0M" + (x - 6) + " " + (Y + 8) + "q4 -5 8 0t8 0"; };
    var sag = 15 * (1 - spread) * (1 - spread);
    var half = function (p, q) { return "M" + p + " " + HAND + "Q" + (p + q) / 2 + " " + (HAND + sag * 2) + " " + q + " " + HAND; };
    var tip = xs[2] + 9;
    put("ocean", { d: d + "Z" });
    put("calm", { opacity: Math.min(1, spread * 4) });
    put("drops", { d: "M" + xs[0] + " " + (Y + 12) + "V" + (HAND - 30) + "M" + xs[2] + " " + (Y + 12) + "V" + (HAND - 30) });
    put("waves", { d: wave(X - (44 + a) / 2 + 1) + wave(X + (44 + a) / 2 - 1), opacity: Math.max(0, Math.min(1, (spread - .4) * 5)) });
    put("elastic", { d: half(xs[0], xs[1]) + half(xs[1], xs[2]), "stroke-width": 4.6 - 1.8 * spread });
    put("arrow", { d: "M432 214Q" + (432 + tip) / 2 + " 236 " + tip + " " + HAND + "M" + (tip + 9) + " " + (HAND - 6) + "L" + tip + " " + HAND + "l8 8" });
    put("far", { x: xs[0] - 6 });
    put("near", { x: xs[2] + 6 });
    var friends = fig.querySelectorAll("[data-friend]"), legs = fig.querySelectorAll("[data-legs]");
    var pulls = fig.querySelectorAll("[data-pull]"), was = fig.querySelectorAll("[data-was]");
    xs.forEach(function (x, i) {
      var pace = (i - 1) * spread, s = 9 + 4 * pace - 3 * slow;
      friends[i].setAttribute("transform", "translate(" + x + " " + HAND + ")");
      legs[i].setAttribute("d", "M-10 27Q" + (-10 - s * .3) + " 40 " + (-10 - s) + " 53l5 1M-10 27Q" + (-6 + s * .7) + " 38 " + (-10 + s) + " 53l6 0");
      var full = 34 + 20 * pace, from = x - 10, to = from + full - 12 * slow;
      pulls[i].setAttribute("d", "M" + from + " 297Q" + (from + to) / 2 + " 295 " + to + " 297M" + (to - 6) + " 292L" + to + " 297l-6 5");
      if (was[i]) {
        was[i].setAttribute("d", "M" + (to + 4) + " 297H" + (from + full) + "M" + (from + full) + " 291v12");
        was[i].setAttribute("opacity", slow);
      }
    });
  }

  // ---- Figure 1 ----
  var ask = document.querySelector("[data-ask]");
  if (ask) {
    var picks = ask.querySelector(".ask__picks"), said = ask.querySelector(".ask__said");
    var recall = document.querySelector("[data-recall]");
    picks.hidden = said.hidden = false;
    picks.addEventListener("click", function (event) {
      var button = event.target.closest("button");
      if (!button) return;
      picks.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b === button)); });
      said.textContent = "Got it. I’ll ask you again at the end.";
      recall.textContent = "You said " + button.dataset.pick + ".";
      recall.hidden = false;
    });
  }

  // ---- Figure 3 ----
  var friends = document.querySelector("#friends .drawn");
  if (friends) {
    var input = friends.querySelector("input"), note = friends.querySelector("[data-say]");
    var stretch = glide(function (t) {
      drawFriends(friends, t, 0);
      note.textContent = t < .03 ? "no stretch" : t < .5 ? "a little stretch" : "stretched!";
      input.value = t;
      input.setAttribute("aria-valuetext", t < .03 ? "Same pace, no tide" : Math.round(t * 100) + "% of the largest difference");
    });
    stretch(input.valueAsNumber);
    input.addEventListener("input", function () { stretch(input.valueAsNumber); });
    friends.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () { stretch.to(Number(b.dataset.to)); });
    });
    friends.querySelector(".slide").hidden = false;
    document.querySelector("#friends .drag").hidden = false;
  }

  // ---- Figure 9 ----
  var slowed = document.querySelector("#slow .drawn");
  if (slowed) {
    var toggle = slowed.querySelector("button"), tide = slowed.querySelector("[role=status]");
    var pace = glide(function (s) { drawFriends(slowed, .65, s); });
    pace(0);
    slowed.querySelector(".ask__picks").hidden = false;
    document.querySelector("#slow .drag").hidden = false;
    toggle.addEventListener("click", function () {
      var on = toggle.getAttribute("aria-pressed") !== "true";
      toggle.setAttribute("aria-pressed", String(on));
      pace.to(on ? 1 : 0);
      tide.textContent = on ? "Everyone’s slower, and the tide is still 4 m." : "";
    });
  }
})();
