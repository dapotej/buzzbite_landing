// Where the visitor came from, carried to the app's sign-up page so each sign-up is credited to it.
// The short links (buzzbite.io/ig, /tt, /li: see _redirects) land with ?src=…; ad clicks are labelled
// chatgpt-ad or google-ad (never the click id itself); campaign links may carry utm_source; otherwise
// the site that sent them (google.com, linkedin.com…). Nothing is stored: the short label rides along
// on this page's links, to the site's other pages and to the sign-up page.
(function () {
  var q = new URLSearchParams(location.search);
  var clean = function (v) { return String(v || "").toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 40); };
  var src = clean(q.get("src") || (q.get("oppref") ? "chatgpt-ad" : "") || q.get("utm_source") || (q.get("gclid") ? "google-ad" : ""));
  if (!src && document.referrer) {
    try {
      var h = new URL(document.referrer).hostname.replace(/^www\./, "");
      if (!/(^|\.)buzzbite\.io$/.test(h) && h !== location.hostname) src = clean(h);
    } catch (e) {}
  }
  window.bbSource = src;
  if (!src) return;
  function tag(a) {
    var u;
    try { u = new URL(a.getAttribute("href"), location.href); } catch (e) { return; }
    var toApp = u.hostname === "app.buzzbite.io" && /^\/signup/.test(u.pathname);
    var internal = u.origin === location.origin && !/\.(pdf|png|jpe?g|webp|mp4|xml|txt)$/i.test(u.pathname);
    if (!toApp && !internal) return;
    if (internal && u.pathname === location.pathname && u.hash) return;
    if (u.searchParams.has("src")) return;
    u.searchParams.set("src", src);
    a.setAttribute("href", u.toString());
  }
  function run() { document.querySelectorAll("a[href]").forEach(tag); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();

// Sends website forms (waitlist, campaign enquiries, creator sign-ups, contact messages) to the Buzzbite app.
(function () {
  var ENDPOINT = "https://app.buzzbite.io/api/public/leads";
  var THANKS = {
    waitlist: "You're on the list. We'll be in touch when your spot opens.",
    campaign: "Thanks. We'll come back to you within two working days.",
    creator: "Thanks. We'll email you when a campaign fits your audience.",
    contact: "Thanks. Your message is with us and we'll reply by email.",
  };

  function field(form, name) {
    var el = form.elements[name];
    return el ? String(el.value || "").trim() : "";
  }

  document.querySelectorAll("form[data-kind]").forEach(function (form) {
    var msg = form.querySelector(".form-msg");
    var button = form.querySelector("button[type=submit]");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var kind = form.getAttribute("data-kind");
      var email = field(form, "email");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        msg.className = "form-msg err";
        msg.textContent = "Enter a valid email address.";
        form.elements.email.focus();
        return;
      }
      if (form.elements.message && form.elements.message.required && field(form, "message").length < 5) {
        msg.className = "form-msg err";
        msg.textContent = "Tell us a little about what you need.";
        form.elements.message.focus();
        return;
      }
      var label = button.textContent;
      button.disabled = true;
      button.textContent = "Sending…";
      msg.className = "form-msg";
      msg.textContent = "";
      fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind: kind, email: email, name: field(form, "name"), company: field(form, "company"),
          handle: field(form, "handle"), message: field(form, "message"), website: field(form, "website"),
          source: location.pathname + (window.bbSource ? "?src=" + window.bbSource : "") + (form.id ? "#" + form.id : ""),
        }),
      })
        .then(function (res) { return res.json().then(function (data) { return { ok: res.ok, data: data }; }); })
        .then(function (r) {
          if (!r.ok) throw new Error(r.data && r.data.error);
          form.classList.add("form-done");
          msg.className = "form-msg ok";
          msg.textContent = form.getAttribute("data-thanks") || THANKS[kind] || "Thanks.";
          msg.focus();
        })
        .catch(function (err) {
          msg.className = "form-msg err";
          msg.textContent = (err && err.message) || "Something went wrong. Try again in a moment.";
          button.disabled = false;
          button.textContent = label;
        });
    });
  });
})();

// Marks the current page in the header and menu.
(function () {
  var here = location.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
  if (here === "/blog-post") here = "/blog";
  document.querySelectorAll(".nav-links a, .nav-menu nav a").forEach(function (a) {
    var u = new URL(a.href, location.href);
    if (u.origin === location.origin && !u.hash && (u.pathname.replace(/\/$/, "") || "/") === here) a.setAttribute("aria-current", "page");
  });
})();
