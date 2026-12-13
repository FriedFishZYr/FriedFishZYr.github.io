/* Play the inline demo once, then hold the final KeyPalette frame. */
(function () {
  "use strict";

  const film = document.querySelector(".kp-film");
  if (!film || !("IntersectionObserver" in window)) return;

  const video = film.querySelector("video");
  const play = film.querySelector(".kp-play");
  const sound = film.querySelector(".kp-sound");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let wantsPlayback = !reducedMotion.matches && !navigator.connection?.saveData;
  let inView = false;

  const icons = {
    play: "M7 5l12 7-12 7Z",
    pause: "M6 5h3v14H6ZM15 5h3v14h-3Z",
    replay: "M4 10a8 8 0 1 1 1.7 7.4M4 4v6h6",
    muted: "M3 9h4l5-4.3v14.6L7 15H3ZM16 10l5 5m0-5-5 5",
    sound: "M3 9h4l5-4.3v14.6L7 15H3ZM16 8.4a5.3 5.3 0 0 1 0 7.2M19 5.5a9.6 9.6 0 0 1 0 13"
  };

  function setIcon(button, icon, label) {
    if (button.title === label) return;
    button.title = label;
    button.setAttribute("aria-label", label);
    const path = button.querySelector("path");
    path.setAttribute("d", icons[icon]);
    path.setAttribute("fill", icon === "play" || icon === "pause" ? "currentColor" : "none");
  }

  function updateControls() {
    if (video.ended) setIcon(play, "replay", "Replay demo");
    else if (video.paused) setIcon(play, "play", "Play demo");
    else setIcon(play, "pause", "Pause demo");

    if (video.muted) setIcon(sound, "muted", "Turn sound on");
    else setIcon(sound, "sound", "Mute");
  }

  function syncPlayback() {
    if (!wantsPlayback || !inView || document.hidden) {
      video.pause();
    } else if (video.paused) {
      video.play().catch(updateControls);
    }
  }

  function start() {
    if (video.ended) video.currentTime = 0;
    wantsPlayback = true;
    inView = true;
    syncPlayback();
  }

  play.addEventListener("click", function () {
    if (video.paused) return start();
    wantsPlayback = false;
    video.pause();
  });

  sound.addEventListener("click", function () {
    video.muted = !video.muted;
    if (!video.muted && video.paused) start();
  });

  video.addEventListener("ended", function () {
    wantsPlayback = false;
    updateControls();
  });
  ["play", "pause", "volumechange"].forEach(function (event) {
    video.addEventListener(event, updateControls);
  });

  // Keep native controls until the custom controls are ready.
  updateControls();
  video.controls = false;
  play.hidden = false;
  sound.hidden = false;

  // Scrolling away pauses playback without overriding a deliberate pause.
  document.addEventListener("visibilitychange", syncPlayback);
  const observer = new IntersectionObserver(function (entries) {
    inView = entries[entries.length - 1].intersectionRatio >= 0.7;
    syncPlayback();
  }, { threshold: 0.7 });
  observer.observe(film);
})();
