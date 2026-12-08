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
          source: location.pathname + (form.id ? "#" + form.id : ""),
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

// Where the visitor came from, added to the app's sign-up links so the onboarding funnel in the
// admin can tell which ads and sites bring people who go on to use Buzzbite. Only a short label
// ("chatgpt-ad", "google.com"), never a click id. Remembered across pages only after the visitor
// accepts cookies; otherwise only links on the page they landed on carry it.
(function () {
  var p = new URLSearchParams(location.search), src = "";
  if (p.get("oppref")) src = "chatgpt-ad";
  else if (p.get("utm_source")) src = p.get("utm_source");
  else if (p.get("gclid")) src = "google-ad";
  else if (document.referrer) {
    try { var h = new URL(document.referrer).hostname.replace(/^www\./, ""); if (!/(^|\.)buzzbite\.io$/.test(h)) src = h; } catch (e) {}
  }
  src = String(src).toLowerCase().replace(/[^a-z0-9._\-]/g, "").slice(0, 40);
  var consent = /(?:^|;\s*)bb_consent=yes/.test(document.cookie);
  try {
    if (consent && src) sessionStorage.setItem("bb_src", src);
    else if (consent) src = sessionStorage.getItem("bb_src") || "";
  } catch (e) {}
  if (!src) return;
  document.querySelectorAll('a[href^="https://app.buzzbite.io/signup"]').forEach(function (a) {
    var u = new URL(a.href);
    if (!u.searchParams.has("src")) { u.searchParams.set("src", src); a.href = u.toString(); }
  });
})();
