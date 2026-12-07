// Real Buzzbite videos: each plays silently while on screen and pauses off screen. Tapping one turns
// its sound on (and every other one's off); tapping again turns it off.
(function () {
  var buttons = Array.prototype.slice.call(document.querySelectorAll(".reel-vid"));
  if (!buttons.length) return;
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target.querySelector("video");
        if (e.isIntersecting && !still) { v.preload = "auto"; play(v); }
        else if (!e.isIntersecting) v.pause();
      });
    }, { threshold: 0.35 });
    buttons.forEach(function (b) { io.observe(b); });
  }
  buttons.forEach(function (b) {
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", function () {
      var v = b.querySelector("video");
      var on = b.getAttribute("aria-pressed") !== "true";
      buttons.forEach(function (o) { o.setAttribute("aria-pressed", "false"); o.querySelector("video").muted = true; });
      if (on) { v.muted = false; v.currentTime = 0; b.setAttribute("aria-pressed", "true"); }
      play(v);
    });
  });
})();
