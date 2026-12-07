// The blog: the list (blog.html) and one article (blog-post.html#slug), both from /blog/posts.json.
(function () {
  var PER_PAGE = 9;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var when = function (p) { return new Date(p.postedOn || p.publishedOn || p.createdOn || 0); };
  var date = function (p, long) { var d = when(p); return isNaN(d) ? "" : d.toLocaleDateString("en-GB", long ? { day: "numeric", month: "long", year: "numeric" } : { month: "short", year: "numeric" }); };
  var meta = function (p, long) { return [date(p, long), p.readingTime ? p.readingTime + " read" : ""].filter(Boolean).map(esc).join(" · "); };
  var link = function (p) { return "/blog-post#" + encodeURIComponent(p.slug); };

  function load() { return fetch("/blog/posts.json").then(function (r) { if (!r.ok) throw new Error(); return r.json(); }); }

  // ---------- the list ----------
  var grid = document.getElementById("blog-grid");
  if (grid) {
    var loading = document.getElementById("blog-loading");
    load().then(function (posts) {
      loading.hidden = true;
      posts.sort(function (a, b) { return when(b) - when(a); });
      var featured = posts.filter(function (p) { return p.featured; })[0] || posts[0];
      var rest = posts.filter(function (p) { return p !== featured; });
      if (featured) {
        document.getElementById("blog-featured").innerHTML =
          '<a class="blog-featured" href="' + link(featured) + '">' +
            (featured.heroImage || featured.thumbnailImage ? '<img src="' + esc(featured.heroImage || featured.thumbnailImage) + '" alt="" loading="eager" onerror="this.remove()">' : "") +
            '<div class="stack" style="gap:12px">' +
              '<p class="blog-cat">' + esc(featured.category || "Article") + "</p>" +
              '<h2 class="display">' + esc(featured.title) + "</h2>" +
              (featured.subheading ? '<p class="blog-sub">' + esc(featured.subheading) + "</p>" : "") +
              '<p class="blog-meta">' + meta(featured) + "</p>" +
              '<span class="blog-read">Read the article →</span>' +
            "</div></a>";
      }
      var cats = [];
      rest.forEach(function (p) { if (p.category && cats.indexOf(p.category) < 0) cats.push(p.category); });
      cats.sort();
      var filters = document.getElementById("blog-filters");
      filters.innerHTML = ["All"].concat(cats).map(function (c, i) { return '<button type="button" aria-pressed="' + (i === 0) + '" data-cat="' + esc(c) + '">' + esc(c) + "</button>"; }).join("");
      var pager = document.getElementById("blog-pagination"), count = document.getElementById("blog-count");
      var cat = "All", page = 1;
      function render(scroll) {
        var list = cat === "All" ? rest : rest.filter(function (p) { return p.category === cat; });
        var pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
        page = Math.min(page, pages);
        grid.innerHTML = list.slice((page - 1) * PER_PAGE, page * PER_PAGE).map(function (p) {
          return '<a class="blog-card" href="' + link(p) + '">' +
            (p.thumbnailImage ? '<img src="' + esc(p.thumbnailImage) + '" alt="" loading="lazy" onerror="this.outerHTML=\'<div class=blog-card-blank></div>\'">' : '<div class="blog-card-blank"></div>') +
            '<div class="blog-card-body"><p class="blog-cat">' + esc(p.category || "Article") + "</p><h3>" + esc(p.title) + '</h3><p class="blog-meta">' + meta(p) + "</p></div></a>";
        }).join("");
        var btns = "";
        if (pages > 1) {
          btns += '<button type="button" data-page="' + (page - 1) + '"' + (page === 1 ? " disabled" : "") + ">← Newer</button>";
          for (var i = 1; i <= pages; i++) btns += '<button type="button" data-page="' + i + '"' + (i === page ? ' aria-current="page"' : "") + ">" + i + "</button>";
          btns += '<button type="button" data-page="' + (page + 1) + '"' + (page === pages ? " disabled" : "") + ">Older →</button>";
        }
        pager.innerHTML = btns;
        count.textContent = list.length ? list.length + (list.length === 1 ? " article" : " articles") : "No articles yet.";
        if (scroll) filters.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      filters.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        cat = b.getAttribute("data-cat"); page = 1;
        filters.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        render(false);
      });
      pager.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b || b.disabled) return;
        page = parseInt(b.getAttribute("data-page"), 10) || 1; render(true);
      });
      render(false);
    }).catch(function () { loading.textContent = "Couldn't load the articles. Refresh the page to try again."; });
  }

  // ---------- one article ----------
  var article = document.getElementById("post");
  if (article) {
    var slug = decodeURIComponent(location.hash.slice(1) || new URLSearchParams(location.search).get("slug") || "");
    var loadingEl = document.getElementById("post-loading"), missing = document.getElementById("post-missing");
    var fail = function () { loadingEl.hidden = true; missing.hidden = false; };
    if (!slug) return fail();
    load().then(function (posts) {
      var p = posts.filter(function (x) { return x.slug === slug; })[0];
      if (!p) return fail();
      document.title = p.title + " · Buzzbite";
      var d = document.querySelector('meta[name="description"]'); if (d && p.subheading) d.setAttribute("content", p.subheading);
      document.getElementById("post-cat").textContent = p.category || "Article";
      document.getElementById("post-title").textContent = p.title;
      if (p.subheading) { var s = document.getElementById("post-sub"); s.textContent = p.subheading; s.hidden = false; }
      document.getElementById("post-meta").innerHTML = [meta(p, true), p.authors ? "By " + esc(p.authors) : ""].filter(Boolean).join(" · ");
      if (p.heroImage) { var img = document.getElementById("post-hero-img"); img.onerror = function () { document.getElementById("post-hero").hidden = true; }; img.src = p.heroImage; img.alt = ""; document.getElementById("post-hero").hidden = false; }
      document.getElementById("post-body").innerHTML = String(p.richText || "")
        .replace(/<script[\s\S]*?<\/script>/gi, "")
        .replace(/<(iframe|object|embed|form)[\s\S]*?<\/\1>/gi, "")
        .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
        .replace(/javascript\s*:/gi, "");
      // An image that can't load (e.g. from an old host) is hidden rather than shown broken.
      document.querySelectorAll("#post-body img").forEach(function (im) {
        im.loading = "lazy";
        im.addEventListener("error", function () { var f = im.closest("figure"); (f || im).style.display = "none"; });
      });
      loadingEl.hidden = true; article.hidden = false;
    }).catch(function () { loadingEl.textContent = "Couldn't load this article. Refresh the page to try again."; });
  }
})();
