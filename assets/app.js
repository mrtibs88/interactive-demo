// Renders the landing page from window.SITE and window.DEMOS (see /demos.js).
(function () {
  var site = window.SITE || {};
  var demos = (window.DEMOS || []).filter(function (d) { return d.enabled !== false; });

  document.title = (site.title || "Interactive Demos") + ": Interactive Demos";
  setText("site-title", site.title);
  setText("site-tagline", site.tagline);
  setText("year", "© " + new Date().getFullYear() + " " + (site.title || ""));
  if (site.youtube) {
    var yt = document.getElementById("site-youtube");
    yt.href = site.youtube;
    yt.hidden = false;
  }

  // Numbered episodes first (newest at the top), bonus demos after.
  demos.sort(function (a, b) {
    if (a.episode == null && b.episode == null) return 0;
    if (a.episode == null) return 1;
    if (b.episode == null) return -1;
    return b.episode - a.episode;
  });

  var grid = document.getElementById("demo-grid");
  demos.forEach(function (d) {
    var url = "/" + d.slug;
    var card = el("article", "card");
    card.style.setProperty("--accent", d.accent || "#22d3ee");

    var top = el("div", "card-top mono");
    top.appendChild(text(el("span", "ep"), d.episode != null ? "Episode " + d.episode : "Bonus"));
    top.appendChild(text(el("span", "route"), url));
    card.appendChild(top);

    var h = el("h3");
    var a = text(el("a"), d.title);
    a.href = url;
    h.appendChild(a);
    card.appendChild(h);
    card.appendChild(text(el("p", "blurb"), d.blurb || ""));

    if (d.tags && d.tags.length) {
      var tags = el("ul", "tags");
      d.tags.forEach(function (t) { tags.appendChild(text(el("li", "mono"), t)); });
      card.appendChild(tags);
    }

    var actions = el("div", "actions");
    var open = text(el("a", "btn primary"), "Open demo");
    open.href = url;
    actions.appendChild(open);
    if (d.video) {
      var v = text(el("a", "btn"), "Watch video");
      v.href = d.video; v.target = "_blank"; v.rel = "noopener";
      actions.appendChild(v);
    }
    var copy = text(el("button", "btn ghost"), "Copy link");
    copy.type = "button";
    copy.addEventListener("click", function () { copyLink(location.origin + url, copy); });
    actions.appendChild(copy);
    card.appendChild(actions);

    grid.appendChild(card);
  });

  function copyLink(link, btn) {
    var done = function () {
      btn.textContent = "Copied!";
      setTimeout(function () { btn.textContent = "Copy link"; }, 1500);
    };
    try {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(link).then(done, function () { fallback(link); done(); });
        return;
      }
    } catch (e) { /* fall through */ }
    fallback(link); done();
  }

  function fallback(value) {
    var ta = document.createElement("textarea");
    ta.value = value;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }

  function el(tag, cls) { var n = document.createElement(tag); if (cls) n.className = cls; return n; }
  function text(node, value) { node.textContent = value; return node; }
  function setText(id, value) { var n = document.getElementById(id); if (n && value) n.textContent = value; }
})();
