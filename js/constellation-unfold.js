/* An eight-star detail of Orion for the opening illustration.
   Source: Constellation Unfold 1.0, Stellarium Western/Modern + Hipparcos-2.
   Adapted data CC BY-SA 4.0. See /assets/constellation-unfold/catalog-credits.md. */
(function () {
  "use strict";

  const sky = document.querySelector(".sky");
  const canvas = sky.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const slider = sky.querySelector("input");
  const turn = sky.querySelector(".sky__turn");
  const degrees = sky.querySelector(".sky__degrees");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");

  // Right ascension, declination, estimated light-years, drawn radius.
  const stars = [
    [85.18969443, -1.94257358, 736.243792, 3.4],  // Alnitak
    [84.05338894, -1.20191914, null, 3.4],        // Alnilam
    [83.00166706, -0.29909511, 692.475584, 3.1],  // Mintaka
    [88.79293899,  7.40706400, 497.948092, 5.1],  // Betelgeuse
    [86.93912017, -9.66960492, 647.134921, 3.3],  // Saiph
    [78.63446707, -8.20163837, 862.846561, 4.8],  // Rigel
    [81.28276356,  6.34970327, 252.442724, 3.9],  // Bellatrix
    [83.78449003,  9.93415588, 1098.16835, 2.6]   // Meissa
  ];
  const lines = [[0, 1], [1, 2], [3, 0], [0, 4], [4, 5], [5, 2], [2, 6], [6, 7], [7, 3]];
  const rad = Math.PI / 180;
  const median = stars[2][2];
  const clamp = n => Math.max(0, Math.min(1, n));
  const rays = stars.map(([ra, dec]) => {
    const a = (84 - ra) * rad;
    const b = dec * rad;
    return [Math.cos(b) * Math.sin(a), -Math.sin(b), Math.cos(b) * Math.cos(a)];
  });
  // Place the drawing on a sphere. The hollow star stays on that sphere
  // because the catalog does not give us a reliable depth for it.
  const point = (ray, distance) => ray.map(x => x * distance);
  const model = rays.map((r, i) => point(r, stars[i][2] ?? median));
  const outline = rays.map(r => point(r, median));
  let w, h, small, angle = 0, frame = 0, drag;

  // A single perspective camera orbits the center of the drawing and fits
  // both copies with the same scale. At 0° the camera is exactly at Earth.
  function project() {
    const a = angle * rad, c = Math.cos(a), s = Math.sin(a);
    const image = [...model, ...outline].map(([x, y, z]) => {
      const depth = median - x * s + (z - median) * c;
      return [(x * c + (z - median) * s) / depth, y / depth];
    });
    const xs = image.map(p => p[0]), ys = image.map(p => p[1]);
    const l = Math.min(...xs), r = Math.max(...xs);
    const t = Math.min(...ys), b = Math.max(...ys);
    const scale = Math.min((w * .76) / (r - l), h * (small ? .64 : .76) / (b - t));
    return image.map(([x, y]) => [w / 2 + (x - (l + r) / 2) * scale, h * .51 + (y - (t + b) / 2) * scale]);
  }

  function stroke(path, color, width, dash = []) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke(path);
  }

  function segment([x, y], [u, v], ...style) {
    const path = new Path2D();
    path.moveTo(x, y);
    path.lineTo(u, v);
    stroke(path, ...style);
  }

  function circle(radius, color) {
    const dot = new Path2D();
    dot.arc(0, 0, radius, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill(dot);
  }

  function star([x, y], i) {
    ctx.save();
    ctx.translate(x, y);
    const r = stars[i][3] * (small ? .73 : .92);
    const warm = i === 3 || i === 0;
    const color = warm ? "255,149,84" : "131,192,255";
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 9 * r);
    for (const [stop, alpha] of [[0, .98], [.12, .75], [.25, .29], [.54, .08], [1, 0]]) {
      glow.addColorStop(stop, "rgba(" + color + "," + alpha + ")");
    }
    circle(9 * r, glow);
    ctx.scale(r, r);
    if (stars[i][2] === null) {
      circle(1.24, "#d6eaff");
      circle(.86, "#122033");
    } else {
      ctx.fillStyle = warm ? "#ffcf9f" : "#e9f5ff";
      ctx.fill(new Path2D("M-4 0 Q0 -.1 0 -5 Q.1 0 4 0 Q0 .1 0 5 Q-.1 0 -4 0"));
      circle(1, ctx.fillStyle);
      circle(.66, "#fff");
    }
    ctx.restore();
  }

  // The arrows move with the named stars. On narrow screens put the
  // handwriting above and below the model so the belt remains legible.
  function annotate(points) {
    const [x, y] = points[3];
    const ink = "#ffbd8e", blue = "#d3e7ff";
    ctx.save();
    ctx.translate(x, y);
    if (small) ctx.scale(.78, .78);
    stroke(new Path2D("M-10 -14 C-26 -6 -16 19 1 17 S22 3 15 -9 C9 -21 -12 -19 -18 -6"), ink, 1.8);
    stroke(new Path2D("M6 -23l3 -8M17 -17l8 -6M22 -7l8 -1"), ink, 2.1);
    ctx.restore();

    const fontSize = small ? Math.min(18, w / 17) : Math.min(27, w / 26);
    ctx.font = "400 " + fontSize + "px Mansalva, Bradley Hand, cursive";
    function note(text, color, tx, ty, tilt, endX, endY, bend) {
      const width = ctx.measureText(text).width;
      tx = Math.max(width / 2 + 12, Math.min(w - width / 2 - 12, tx));
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(tilt);
      ctx.textAlign = "center";
      ctx.fillStyle = color;
      ctx.fillText(text, 0, 0);
      ctx.restore();
      const side = tx < endX ? 1 : -1;
      const startX = tx + side * width * (small ? .18 : .30);
      const startY = ty + (endY < ty ? -fontSize : 8);
      const ctrlX = (startX + endX) / 2;
      const ctrlY = (startY + endY) / 2 + bend;
      const arrow = new Path2D();
      arrow.moveTo(startX, startY);
      if (Math.abs(startX - endX) > 75 && Math.abs(bend) > 30) {
        // Loop the pen back over itself on the two long, face-on arrows.
        arrow.bezierCurveTo(ctrlX, ctrlY + bend * .3, ctrlX + 17 * side,
          ctrlY - bend * .7, ctrlX - 2 * side, ctrlY - bend * .73);
        arrow.bezierCurveTo(ctrlX - 22 * side, ctrlY - bend * .74,
          ctrlX, ctrlY, endX, endY);
      } else {
        arrow.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
      }
      const theta = Math.atan2(endY - ctrlY, endX - ctrlX);
      for (const offset of [-.4, .46]) {
        arrow.moveTo(endX, endY);
        arrow.lineTo(endX - 10 * Math.cos(theta + offset), endY - 10 * Math.sin(theta + offset));
      }
      stroke(arrow, color, small ? 1.6 : 2.1);
    }

    // Carry one label across the change in viewpoint. A second label
    // switches from the whole belt to the far end of the amber line.
    const mix = clamp(angle / 10);
    const fromX = small ? w * .185 : x - w * .218;
    const fromY = small ? 34 : y - 8;
    const fromBend = small ? 8 : 44;
    note("Betelgeuse", ink, fromX + (w * .21 - fromX) * mix,
      fromY + (h * .14 - fromY) * mix, -.08,
      x - 14 - (small ? 3 : 13) * (1 - mix),
      y - 16 + (small ? 7 : 20) * (1 - mix), fromBend - (fromBend + 10) * mix);

    ctx.globalAlpha = 1 - mix;
    if (small) {
      note("Orion’s belt", blue, w * .82, h * .4, -.08, points[2][0] + 11, points[2][1] - 4, 14);
    } else {
      note("Orion’s belt", blue, points[2][0] + w * .258, points[2][1] + 35, -.055,
        points[2][0] + 15, points[2][1] - 2, -40);
    }
    ctx.globalAlpha = mix;
    const [ax, ay] = points[0];
    note("Alnitak", ink, w * .25, h * .86, -.06, ax - 12, ay + 9, -16);
    ctx.globalAlpha = 1;
  }

  function draw() {
    const projected = project();
    const points = projected.slice(0, stars.length), guide = projected.slice(stars.length);
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.globalAlpha = clamp((angle - 2) / 20);
    lines.forEach(([a, b]) => segment(guide[a], guide[b], "#b8cced94", 1, [4, 5]));
    points.forEach((p, i) => segment(p, guide[i], "#bbd2f84f", 1, [2, 4]));
    ctx.globalAlpha = 1;
    for (const [a, b] of lines) {
      const pair = a === 3;
      segment(points[a], points[b], pair ? "#ffbd8e" : "#b9d7fea6",
        pair ? 1.8 : 1.3, a === 1 || b === 1 ? [3, 5] : []);
    }
    points.forEach(star);
    annotate(points);
  }

  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    small = w < 540;
    const dpr = Math.min(devicePixelRatio || 1, 3);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function render(value) {
    angle = Math.min(90, Math.max(0, value));
    slider.value = Math.round(angle);
    slider.style.setProperty("--angle", angle / 90 * 100 + "%");
    degrees.textContent = slider.value + "°";
    const mark = angle === 0 ? ", Earth" : angle === 90 ? ", side" : "";
    slider.setAttribute("aria-valuetext", slider.value + " degrees" + mark);
    draw();
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    turn.querySelector("span").textContent = angle >= 89.5 ? "Turn back" : "Turn Orion";
  }

  function rotate(to) {
    stop();
    const initial = angle;
    const start = performance.now();
    const duration = 2400 * Math.abs(to - initial) / 90;
    if (!duration || motion.matches) {
      render(to);
      stop();
      return;
    }
    turn.querySelector("span").textContent = "Pause";
    function play(now) {
      const t = clamp((now - start) / duration);
      render(initial + (to - initial) * t * t * (3 - 2 * t));
      if (t < 1) frame = requestAnimationFrame(play);
      else stop();
    }
    frame = requestAnimationFrame(play);
  }

  turn.addEventListener("click", () => frame ? stop() : rotate(angle >= 89.5 ? 0 : 90));
  sky.querySelectorAll("[data-angle]").forEach(btn => {
    btn.addEventListener("click", () => rotate(Number(btn.dataset.angle)));
  });
  slider.addEventListener("input", () => { render(Number(slider.value)); stop(); });
  slider.addEventListener("pointerdown", stop);
  motion.addEventListener("change", stop);
  canvas.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button !== 0) return;
    stop();
    canvas.setPointerCapture(e.pointerId);
    drag = { start: e.clientX, angle };
  });
  canvas.addEventListener("pointermove", e => {
    if (!drag || !canvas.hasPointerCapture(e.pointerId)) return;
    const delta = 160 * (e.clientX - drag.start) / w;
    // Let the reader take hold of either side of the drawing at the ends.
    if (drag.angle === 0) render(Math.abs(delta));
    else if (drag.angle === 90) render(90 - Math.abs(delta));
    else render(drag.angle + delta);
    stop();
  });
  canvas.addEventListener("lostpointercapture", () => { drag = null; });

  canvas.hidden = false;
  sky.querySelector(".sky__controls").hidden = false;
  document.querySelector(".sky__hint").hidden = false;
  resize();
  render(0);
  new ResizeObserver(resize).observe(canvas);
  document.fonts.load("400 32px Mansalva").then(draw);
})();

// A lateral camera move, separate from the orbit in the opening figure.
(function () {
  "use strict";
  const chart = document.querySelector(".experiment");
  const input = chart.querySelector("input");
  const stars = chart.querySelector(".experiment__stars").children;
  const line = chart.querySelector(".experiment__w");
  const trace = chart.querySelector(".experiment__trace");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  // Hipparcos-2 positions in light-years, in camera coordinates (right, down,
  // forward). Center RA 14°, Dec 60°, roll −0.34 radians. Keep the view fixed.
  const positions = [
    [-53.89691, -14.31334, 408.01998], // Segin
    [ -6.29221,   1.40969,  99.19814], // Ruchbah
    [ -3.07408,  -6.19941, 549.04057], // HIP 4427
    [ 12.52852,   9.92655, 227.68032], // Schedar
    [  5.47148,  -1.61012,  54.44461]  // Caph
  ];
  let frame;
  function draw(offset) {
    const points = positions.map(([x, y, z], i) => {
      const point = [180 + 1000 * (x + offset) / z, 116 + 1000 * y / z];
      stars[i].setAttribute("transform", "translate(" + point.join(" ") + ")");
      return point.join(",");
    });
    line.setAttribute("points", points.join(" "));
    trace.setAttribute("opacity", Math.min(.8, offset / 2));
    input.value = offset;
    input.setAttribute("aria-valuetext", offset === 0 ? "On Earth" :
      input.value + (input.value === "1" ? " light-year" : " light-years") + " left of Earth");
  }
  input.addEventListener("input", () => {
    cancelAnimationFrame(frame);
    draw(input.valueAsNumber);
  });
  chart.querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => {
      cancelAnimationFrame(frame);
      const start = performance.now();
      const from = input.valueAsNumber;
      const to = Number(button.dataset.offset);
      if (reduced.matches || from === to) return draw(to);
      function step(time) {
        const t = Math.min(1, Math.max(0, (time - start) / 1100));
        draw(from + (to - from) * t * t * (3 - 2 * t));
        if (t < 1) frame = requestAnimationFrame(step);
      }
      frame = requestAnimationFrame(step);
    });
  });
  draw(0);
  trace.setAttribute("points", line.getAttribute("points"));
  chart.querySelector(".experiment__controls").hidden = false;
  document.querySelector(".experiment__hint").hidden = false;
})();

// Leave the examples in reading order until the controls are ready.
(function () {
  "use strict";
  const tour = document.querySelector(".tour");
  const tabs = Array.from(tour.querySelectorAll('[role="tab"]'));
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));
  const count = tour.querySelector(".tour__count");
  const status = tour.querySelector(".tour__status");
  let current = 0;

  // Keep inactive clips unloaded. A chapter plays once as it comes into
  // view. Remember manual pauses when readers scroll away or switch tabs.
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const controls = document.getElementById("film-controls");
  const movies = panels.map(panel => {
    const film = panel.querySelector(".film");
    const video = film.querySelector("video");
    const bar = controls.content.firstElementChild.cloneNode(true);
    const play = bar.querySelector(".film__play");
    const expand = bar.querySelector(".film__expand");
    const seek = bar.querySelector("input");
    const time = bar.querySelector(".film__time");
    const movie = { video, manualPause: false, resume: false };
    const clock = t => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
    function update() {
      const duration = video.duration;
      if (!Number.isFinite(duration) || duration === 0) return;
      seek.disabled = false;
      seek.max = duration;
      seek.value = video.currentTime;
      seek.style.setProperty("--progress", video.currentTime / duration * 100 + "%");
      time.textContent = clock(video.currentTime) + " / " + clock(duration);
      seek.setAttribute("aria-valuetext", clock(video.currentTime) + " of " + clock(duration));
    }
    function state() {
      play.classList.toggle("is-playing", !video.paused);
      play.setAttribute("aria-label", video.ended ? "Replay video" : video.paused ? "Play video" : "Pause video");
    }
    function toggle() {
      movie.manualPause = !video.paused;
      if (movie.manualPause) video.pause();
      else video.play().catch(state);
    }
    play.addEventListener("click", toggle);
    video.addEventListener("click", toggle);
    video.addEventListener("loadedmetadata", update);
    video.addEventListener("timeupdate", update);
    video.addEventListener("play", state);
    video.addEventListener("pause", state);
    video.addEventListener("ended", state);
    seek.addEventListener("input", () => {
      video.currentTime = seek.valueAsNumber;
      update();
    });
    if (document.fullscreenEnabled) {
      expand.addEventListener("click", () => {
        if (document.fullscreenElement) document.exitFullscreen();
        else film.requestFullscreen();
      });
      film.addEventListener("fullscreenchange", () => {
        expand.setAttribute("aria-label", document.fullscreenElement === film ? "Exit fullscreen" : "Enter fullscreen");
      });
    } else if (video.webkitEnterFullscreen) {
      expand.addEventListener("click", () => video.webkitEnterFullscreen());
    } else {
      expand.hidden = true;
    }
    video.addEventListener("error", () => {
      bar.remove();
      video.controls = true;
    });
    video.controls = false;
    film.append(bar);
    return movie;
  });
  let inView = false;
  function syncPlayback() {
    movies.forEach((movie, i) => {
      const video = movie.video;
      if (i !== current || !inView || document.hidden) {
        if (!video.paused) {
          movie.resume = true;
          video.pause();
        }
      } else if (video.paused && !video.ended && !movie.manualPause &&
          (movie.resume || (!reduced.matches && !navigator.connection?.saveData))) {
        movie.resume = false;
        // Browsers can block inline playback. The play button stays usable.
        video.play().catch(() => {});
      }
    });
  }
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting && entry.intersectionRatio >= .4;
    syncPlayback();
  }, { threshold: [0, .4] });
  observer.observe(tour.querySelector(".tour__views"));
  document.addEventListener("visibilitychange", syncPlayback);

  function select(index) {
    current = (index + tabs.length) % tabs.length;
    tabs.forEach((tab, i) => {
      const active = i === current;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].inert = !active;
    });
    syncPlayback();
    count.textContent = String(current + 1).padStart(2, "0") + " / " + String(tabs.length).padStart(2, "0");
  }
  tabs.forEach((tab, i) => {
    panels[i].setAttribute("role", "tabpanel");
    panels[i].setAttribute("aria-labelledby", tab.id);
    tab.addEventListener("click", () => select(i));
    tab.addEventListener("keydown", event => {
      const next = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: tabs.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(next);
      tabs[current].focus();
    });
  });
  tour.querySelectorAll("[data-step]").forEach(button => {
    button.addEventListener("click", () => {
      select(current + Number(button.dataset.step));
      status.textContent = panels[current].querySelector("h3").textContent;
    });
  });
  select(0);
  tour.querySelector(".tour__nav").hidden = false;
})();
