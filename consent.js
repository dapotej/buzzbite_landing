// Cookie consent and the ChatGPT ads pixel.
// The pixel only loads after the visitor accepts marketing cookies. The choice is kept in a
// bb_consent cookie on .buzzbite.io, so the app (app.buzzbite.io) honours the same choice.
(function () {
  var PIXEL_ID = "QjJA6yn6y2VVxHoo6uPgsL";
  var NAME = "bb_consent";
  var DEBUG = /[?&]oaiq_debug=1/.test(location.search);

  function read() {
    var m = document.cookie.match(/(?:^|;\s*)bb_consent=(yes|no)/);
    return m ? m[1] : null;
  }
  function save(v) {
    var domain = /(^|\.)buzzbite\.io$/.test(location.hostname) ? "; Domain=.buzzbite.io" : "";
    document.cookie = NAME + "=" + v + "; Max-Age=" + 60 * 60 * 24 * 182 + "; Path=/; SameSite=Lax" + (location.protocol === "https:" ? "; Secure" : "") + domain;
  }

  function loadPixel() {
    if (window.oaiq) return;
    !function (w, d, s, u) { if (w.oaiq) return; var q = function () { q.q.push(arguments); }; q.q = []; w.oaiq = q; var j = d.createElement(s); j.async = 1; j.src = u; var f = d.getElementsByTagName(s)[0]; f.parentNode.insertBefore(j, f); }(window, document, "script", "https://bzrcdn.openai.com/sdk/oaiq.min.js");
    window.oaiq("init", { pixelId: PIXEL_ID, debug: DEBUG });
    carryClickId();
  }

  // An ad click lands here with ?oppref=…; pass it on to the app's sign-up links so the
  // sign-up there is credited to the ad. Only after consent.
  function carryClickId() {
    var m = location.search.match(/[?&]oppref=([^&]+)/);
    var ref = m ? m[1] : sessionStorageGet("bb_oppref");
    if (!ref) return;
    sessionStorageSet("bb_oppref", ref);
    document.querySelectorAll('a[href^="https://app.buzzbite.io/signup"]').forEach(function (a) {
      if (a.href.indexOf("oppref=") === -1) a.href += (a.href.indexOf("?") === -1 ? "?" : "&") + "oppref=" + ref;
    });
  }
  function sessionStorageGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sessionStorageSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

  var css = ".bb-consent{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:560px;margin:0 auto;background:#17122A;color:#F4F1FF;border:1px solid #3A2C66;border-radius:18px;padding:18px 20px;box-shadow:0 18px 50px rgba(0,0,0,.45);font:15px/1.5 inherit;font-family:inherit}" +
    ".bb-consent p{margin:0 0 14px}.bb-consent a{color:#D6FF4F}" +
    ".bb-consent-row{display:flex;gap:10px;flex-wrap:wrap}" +
    ".bb-consent button{flex:1 1 140px;border-radius:999px;padding:11px 16px;font:inherit;font-weight:700;cursor:pointer;border:1px solid #3A2C66;background:transparent;color:#F4F1FF}" +
    ".bb-consent button.yes{background:#D6FF4F;border-color:#D6FF4F;color:#0C0A14}" +
    ".bb-pref{display:flex;gap:14px;align-items:flex-start;justify-content:space-between;padding:12px 0;border-top:1px solid #3A2C66}" +
    ".bb-pref:last-of-type{margin-bottom:14px}.bb-pref strong{display:block}.bb-pref span{font-size:13px;opacity:.75}" +
    ".bb-pref input{appearance:none;flex:none;width:44px;height:26px;border-radius:999px;background:#3A2C66;position:relative;cursor:pointer;margin-top:2px;transition:background .15s}" +
    ".bb-pref input::after{content:'';position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#F4F1FF;transition:transform .15s}" +
    ".bb-pref input:checked{background:#D6FF4F}.bb-pref input:checked::after{transform:translateX(18px);background:#0C0A14}" +
    ".bb-pref input:disabled{opacity:.55;cursor:default}";

  function decide(v, box) {
    save(v);
    box.remove();
    if (v === "yes") loadPixel();
    else if (window.oaiq) window.oaiq("consent", false);
  }

  function showBanner(openPrefs) {
    var old = document.querySelector(".bb-consent");
    if (old) old.remove();
    if (!document.getElementById("bb-consent-css")) {
      var style = document.createElement("style");
      style.id = "bb-consent-css";
      style.textContent = css;
      document.head.appendChild(style);
    }
    var box = document.createElement("div");
    box.className = "bb-consent";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Cookie choices");
    document.body.appendChild(box);
    function main() {
      box.innerHTML = '<p>We use a marketing cookie to see whether our ads bring people to Buzzbite. It\u2019s off unless you say yes. <a href="/privacy#cookies">More in our Privacy Policy</a>.</p>' +
        '<div class="bb-consent-row"><button type="button" class="prefs">Preferences</button><button type="button" class="yes">Accept</button></div>';
      box.querySelector(".yes").addEventListener("click", function () { decide("yes", box); });
      box.querySelector(".prefs").addEventListener("click", prefs);
    }
    function prefs() {
      box.innerHTML = '<p><strong>Cookie preferences</strong></p>' +
        '<label class="bb-pref"><div><strong>Essential</strong><span>Keep you signed in and remember your choices. Always on.</span></div><input type="checkbox" checked disabled></label>' +
        '<label class="bb-pref"><div><strong>Marketing</strong><span>Helps us see which of our ads bring people to Buzzbite.</span></div><input type="checkbox" class="mk"' + (read() === "yes" ? " checked" : "") + '></label>' +
        '<div class="bb-consent-row"><button type="button" class="save">Save choices</button><button type="button" class="yes">Accept all</button></div>';
      box.querySelector(".yes").addEventListener("click", function () { decide("yes", box); });
      box.querySelector(".save").addEventListener("click", function () { decide(box.querySelector(".mk").checked ? "yes" : "no", box); });
    }
    if (openPrefs) prefs(); else main();
  }

  // "Cookie settings" links reopen the banner.
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-cookie-settings]");
    if (!t) return;
    e.preventDefault();
    showBanner(true);
  });

  function start() {
    var c = read();
    if (c === "yes") loadPixel();
    else if (c === null) showBanner();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
