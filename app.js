/* Phil's Toastie Tracker — app logic. No network calls, no tracking. */
(function () {
  "use strict";

  var DATA = window.TOASTIE_DATA;
  var view = document.getElementById("view");
  if (!DATA || !view) return;

  var CATS = DATA.categories;
  var STORE_KEY = "toastie-tracker:v1";
  var motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function reducedMotion() { return !!(motionQuery && motionQuery.matches); }

  /* ------------------------------------------------------------------ data */
  var toasties = DATA.toasties.map(function (t, i) {
    var copy = Object.assign({}, t);
    copy._order = i;
    return copy;
  });
  var ranked = toasties.slice().sort(function (a, b) {
    return (b.overall - a.overall) || (a._order - b._order);
  });
  ranked.forEach(function (t, i) { t.rank = i + 1; });
  var byId = {};
  toasties.forEach(function (t) { byId[t.id] = t; });
  var areaNames = Object.keys(DATA.areas || {});
  toasties.forEach(function (t) {
    if (areaNames.indexOf(t.area) === -1) areaNames.push(t.area);
  });
  areaNames.sort();

  /* --------------------------------------------------------------- storage */
  function freshStore() { return { ratings: {}, want: [] }; }
  function loadStore() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return freshStore();
      var s = JSON.parse(raw);
      return {
        ratings: s && s.ratings && typeof s.ratings === "object" ? s.ratings : {},
        want: s && Array.isArray(s.want) ? s.want.filter(function (id) { return byId[id]; }) : []
      };
    } catch (e) {
      return freshStore();
    }
  }
  var store = loadStore();
  var warnedSave = false;
  function saveStore() {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(store));
      return true;
    } catch (e) {
      if (!warnedSave) {
        warnedSave = true;
        toast("Couldn't save on this device (private browsing?). It'll last until you close the page.");
      }
      return false;
    }
  }
  function isWanted(id) { return store.want.indexOf(id) !== -1; }
  function toggleWant(id) {
    if (isWanted(id)) store.want = store.want.filter(function (x) { return x !== id; });
    else store.want.push(id);
    saveStore();
    return isWanted(id);
  }
  function userRating(id) {
    var r = store.ratings[id];
    return r && typeof r === "object" ? r : null;
  }
  function userOverall(id) {
    var r = userRating(id);
    if (!r) return null;
    var vals = CATS.map(function (c) { return r[c.key]; }).filter(function (v) { return typeof v === "number"; });
    if (!vals.length) return null;
    var avg = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
    return { score: Math.round(avg * 2) / 2, count: vals.length };
  }

  /* --------------------------------------------------------------- helpers */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmt(n) { return (Math.round(n * 10) / 10).toFixed(1); }
  function price(p) { return "£" + (p % 1 === 0 ? String(p) : p.toFixed(2)); }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }

  function irons(score, opts) {
    opts = opts || {};
    var label = opts.label || (fmt(score) + " out of 5");
    var html = '<span class="irons' + (opts.size ? " " + opts.size : "") + '" role="img" aria-label="' + esc(label) + '">';
    for (var i = 1; i <= 5; i++) html += ironIcon(score - (i - 1));
    return html + "</span>";
  }
  function ironIcon(fill) {
    var cls = fill >= 1 ? "f100" : fill >= 0.5 ? "f50" : "f0";
    return '<span class="iron ' + cls + '" aria-hidden="true">' +
      '<svg class="i-base" viewBox="0 0 24 24" focusable="false"><use href="#iron"/></svg>' +
      '<svg class="i-fill" viewBox="0 0 24 24" focusable="false"><use href="#iron"/></svg></span>';
  }

  /* Drawn photo placeholder: side-on toastie that lifts to a cheese pull. */
  function toastieArt(t) {
    return '<svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">' +
      '<ellipse class="tp-plate" cx="60" cy="88" rx="52" ry="15"/>' +
      '<rect class="tp-bread" x="18" y="66" width="84" height="17" rx="6"/>' +
      '<rect class="tp-crust" x="18" y="66" width="84" height="17" rx="6"/>' +
      '<rect class="tp-cheese" x="19" y="58" width="82" height="10" rx="4"/>' +
      '<path class="tp-cheese" d="M28 64h6v9a3 3 0 0 1-6 0Z M52 64h5v5a2.5 2.5 0 0 1-5 0Z M76 64h7v12a3.5 3.5 0 0 1-7 0Z M93 64h4v4a2 2 0 0 1-4 0Z"/>' +
      '<rect class="tp-strand s1" x="34" y="43" width="4" height="18" rx="2"/>' +
      '<rect class="tp-strand s2" x="57" y="43" width="3" height="18" rx="1.5"/>' +
      '<rect class="tp-strand s3" x="79" y="43" width="5" height="18" rx="2.5"/>' +
      '<g class="tp-top">' +
        '<rect class="tp-bread" x="15" y="37" width="90" height="23" rx="9"/>' +
        '<rect class="tp-crust" x="15" y="37" width="90" height="23" rx="9"/>' +
        '<path class="tp-grill" d="M27 41l9 15M45 41l9 15M63 41l9 15M81 41l9 15"/>' +
      "</g></svg>";
  }
  function artStyle(t) {
    return 'style="--bread:' + esc(t.bread || "#B9772E") + ";--cheese:" + esc(t.cheese || "#F2C14E") + '"';
  }

  function toastieUrl(t) {
    return location.href.split("#")[0] + "#/toastie/" + encodeURIComponent(t.id);
  }

  /* ---------------------------------------------------------------- toast */
  var toastEl = document.getElementById("toast");
  var toastTimer;
  function toast(msg, ms) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, ms || 2600);
  }

  /* ---------------------------------------------------------------- share */
  function shareToastie(t) {
    var url = toastieUrl(t);
    var data = {
      title: t.name + " · " + DATA.siteName,
      text: "“" + t.name + "” at " + t.cafe + ": " + fmt(t.overall) + "/5. " + t.review,
      url: url
    };
    if (navigator.share) {
      navigator.share(data).catch(function (err) {
        if (err && err.name === "AbortError") return; // user cancelled
        copyLink(url);
      });
      return;
    }
    copyLink(url);
  }
  function copyLink(url) {
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(
        function () { toast("Link copied to clipboard"); },
        function () { legacyCopy(url); }
      );
    } else {
      legacyCopy(url);
    }
  }
  function legacyCopy(url) {
    var ok = false;
    try {
      var ta = document.createElement("textarea");
      ta.value = url;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, url.length);
      ok = document.execCommand("copy");
      document.body.removeChild(ta);
    } catch (e) { ok = false; }
    toast(ok ? "Link copied to clipboard" : "Copy this link: " + url, ok ? 2600 : 7000);
  }

  /* ------------------------------------------------------------- rendering */
  var state = { sort: "score", area: "all", mapSelected: null, homeScroll: 0 };

  function cardHTML(t, opts) {
    opts = opts || {};
    var mine = userOverall(t.id);
    return '<li class="card">' +
      '<a class="card-link" href="#/toastie/' + encodeURIComponent(t.id) + '" data-pull>' +
        '<div class="card-photo" ' + artStyle(t) + ">" + toastieArt(t) +
          '<span class="rank"><span class="visually-hidden">Ranked </span>#' + t.rank + "</span>" +
          (isWanted(t.id) ? '<span class="badge">On your list</span>' : "") +
        "</div>" +
        '<div class="card-body">' +
          '<h2 class="card-title">' + esc(t.name) + "</h2>" +
          '<p class="card-meta"><strong>' + esc(t.cafe) + "</strong><br>" + esc(t.area) + " · " + price(t.price) + "</p>" +
          '<div class="card-score"><span class="score-num"><span class="visually-hidden">Phil\'s score </span>' + fmt(t.overall) + "</span>" +
            irons(t.overall, { size: "sm" }) +
          "</div>" +
          (opts.showYours && mine ? '<span class="card-yours">You: <b>' + fmt(mine.score) + "</b> · Phil: <b>" + fmt(t.overall) + "</b></span>" : "") +
        "</div>" +
      "</a></li>";
  }

  function sortList(list) {
    var l = list.slice();
    var bySc = function (a, b) { return a.rank - b.rank; };
    if (state.sort === "price-asc") l.sort(function (a, b) { return (a.price - b.price) || bySc(a, b); });
    else if (state.sort === "price-desc") l.sort(function (a, b) { return (b.price - a.price) || bySc(a, b); });
    else if (state.sort === "area") l.sort(function (a, b) { return a.area.localeCompare(b.area) || bySc(a, b); });
    else l.sort(bySc);
    return l;
  }

  function renderHome() {
    var list = sortList(state.area === "all" ? toasties : toasties.filter(function (t) { return t.area === state.area; }));
    var areaOpts = '<option value="all">All areas</option>' + areaNames.map(function (a) {
      var n = toasties.filter(function (t) { return t.area === a; }).length;
      return '<option value="' + esc(a) + '"' + (state.area === a ? " selected" : "") + ">" + esc(a) + " (" + n + ")</option>";
    }).join("");
    var sortOpts = [
      ["score", "Phil's score"],
      ["price-asc", "Price: low to high"],
      ["price-desc", "Price: high to low"],
      ["area", "Area A–Z"]
    ].map(function (o) {
      return '<option value="' + o[0] + '"' + (state.sort === o[0] ? " selected" : "") + ">" + o[1] + "</option>";
    }).join("");

    view.innerHTML =
      '<h1 class="page-title" tabindex="-1">The <span class="hot">Rankings</span></h1>' +
      '<p class="lede">Every toastie, judged on crust, melt, structure, filling and value.</p>' +
      '<div class="controls">' +
        '<div class="field"><label for="sort">Sort by</label><div class="select-wrap"><select id="sort">' + sortOpts + "</select></div></div>" +
        '<div class="field"><label for="area">Area</label><div class="select-wrap"><select id="area">' + areaOpts + "</select></div></div>" +
      "</div>" +
      '<p class="result-count" aria-live="polite">' + plural(list.length, "toastie", "toasties") +
        (state.area === "all" ? "" : " in " + esc(state.area)) + "</p>" +
      '<ol class="cards">' + list.map(function (t) { return cardHTML(t); }).join("") + "</ol>" +
      footerHTML();

    document.getElementById("sort").addEventListener("change", function (e) {
      state.sort = e.target.value; rerenderHomeKeepFocus("sort");
    });
    document.getElementById("area").addEventListener("change", function (e) {
      state.area = e.target.value; rerenderHomeKeepFocus("area");
    });
    return "Rankings";
  }
  function rerenderHomeKeepFocus(id) {
    renderHome();
    var el = document.getElementById(id);
    if (el) el.focus();
  }

  function renderDetail(id) {
    var t = byId[id];
    if (!t) return renderNotFound();
    var wanted = isWanted(t.id);
    var rows = CATS.map(function (c) {
      var v = t.scores[c.key];
      return "<tr><th scope=\"row\">" + esc(c.label) + "</th><td>" + irons(v, { label: c.label + ": " + fmt(v) + " out of 5" }) +
        '</td><td class="num">' + fmt(v) + "</td></tr>";
    }).join("");

    view.innerHTML =
      '<a class="back" href="#/rankings" data-back><svg aria-hidden="true"><use href="#i-back"/></svg>Back</a>' +
      '<div class="hero" ' + artStyle(t) + ">" + toastieArt(t) +
        '<span class="rank">#' + t.rank + '</span><span class="hero-caption">Photo to follow</span></div>' +
      '<div class="detail-head">' +
        '<h1 class="detail-title" tabindex="-1">' + esc(t.name) + "</h1>" +
        '<p class="detail-meta"><strong>' + esc(t.cafe) + "</strong> · " + esc(t.area) + " · " + price(t.price) + "</p>" +
        '<p class="filling">' + esc(t.filling) + "</p>" +
      "</div>" +
      '<div class="overall"><span class="overall-num"><span class="visually-hidden">Phil\'s overall score: </span>' + fmt(t.overall) +
        '<small aria-hidden="true">/5</small></span>' + irons(t.overall, { size: "lg" }) + "</div>" +
      '<div class="actions">' +
        '<button type="button" class="btn" id="share"><svg aria-hidden="true"><use href="#i-share"/></svg>Share this toastie</button>' +
        '<button type="button" class="btn ghost" id="want" aria-pressed="' + wanted + '">' + (wanted ? "On your list ✓" : "Want to try") + "</button>" +
      "</div>" +
      '<hr class="grill">' +
      '<h2 class="section-title">The <span class="hot">Review</span></h2>' +
      '<blockquote class="review"><p style="margin:0">' + esc(t.review) + "</p><cite>— " + esc(DATA.reviewer) + "</cite></blockquote>" +
      '<div class="note" role="note" aria-labelledby="note-label">' +
        '<span class="note-ref" aria-hidden="true">REF. ' + String(t.rank).padStart(2, "0") + "/" + t.id.slice(0, 3).toUpperCase() + "</span>" +
        '<p class="note-label" id="note-label">Structural Note</p>' +
        "<p>" + esc(t.structuralNote) + "</p>" +
      "</div>" +
      '<hr class="grill">' +
      '<h2 class="section-title">The <span class="hot">Scores</span></h2>' +
      '<table class="cat-table"><caption class="visually-hidden">Phil\'s scores by category</caption><tbody>' + rows + "</tbody></table>" +
      '<hr class="grill">' +
      '<section class="verdict" aria-labelledby="verdict-title" id="verdict"></section>' +
      footerHTML();

    document.getElementById("share").addEventListener("click", function () { shareToastie(t); });
    document.getElementById("want").addEventListener("click", function (e) {
      var on = toggleWant(t.id);
      var b = e.currentTarget;
      b.setAttribute("aria-pressed", String(on));
      b.textContent = on ? "On your list ✓" : "Want to try";
      toast(on ? "Added to your Want to Try list" : "Removed from your list");
    });
    var back = view.querySelector("[data-back]");
    back.addEventListener("click", function (e) {
      // Return to where the user came from (keeps sort, filter and scroll)
      if (history.length > 1 && cameFromApp) { e.preventDefault(); history.back(); }
    });
    renderVerdict(t);
    return t.name;
  }

  function renderVerdict(t) {
    var box = document.getElementById("verdict");
    if (!box) return;
    var r = userRating(t.id) || {};
    var mine = userOverall(t.id);

    var rows = CATS.map(function (c) {
      var you = typeof r[c.key] === "number" ? r[c.key] : null;
      var btns = "";
      for (var i = 1; i <= 5; i++) {
        var fill = you === null ? 0 : you - (i - 1);
        btns += '<button type="button" class="iron-btn" data-cat="' + c.key + '" data-val="' + i + '" aria-label="' +
          esc(c.label) + ": " + i + (you === i ? " (tap again for " + (i - 0.5) + ")" : "") + '">' + ironIcon(fill) + "</button>";
      }
      return '<div class="vrow" role="group" aria-labelledby="vl-' + c.key + '">' +
        '<div class="vrow-head"><span class="vrow-label" id="vl-' + c.key + '">' + esc(c.label) + "</span>" +
        '<span class="vrow-compare">Phil <b>' + fmt(t.scores[c.key]) + '</b> · You <b class="you">' + (you === null ? "–" : fmt(you)) + "</b></span></div>" +
        '<div class="iron-picker">' + btns + "</div></div>";
    }).join("");

    var faceoff = "";
    if (mine) {
      var diff = mine.score - t.overall;
      var line = diff === 0 ? "Load-bearing agreement. You and Phil see it the same way."
        : diff > 0 ? "You're kinder than Phil by " + fmt(diff) + ". Generous foundations."
        : "You're harsher than Phil by " + fmt(-diff) + ". Strict building control.";
      faceoff =
        '<div class="faceoff" aria-live="polite">' +
          '<div class="faceoff-col"><span class="faceoff-who">Phil</span><span class="faceoff-num">' + fmt(t.overall) + "</span></div>" +
          '<span class="faceoff-vs" aria-hidden="true">VS</span>' +
          '<div class="faceoff-col you"><span class="faceoff-who">You</span><span class="faceoff-num">' + fmt(mine.score) + "</span></div>" +
        "</div>" +
        '<p class="faceoff-line">' + line +
          (mine.count < CATS.length ? "<br><small>(Based on " + mine.count + " of " + CATS.length + " categories.)</small>" : "") + "</p>" +
        '<button type="button" class="btn ghost small" id="clear-verdict" style="width:100%">Clear my verdict</button>';
    } else {
      faceoff = '<p class="faceoff-line">Score at least one category to see your verdict next to Phil\'s.</p>';
    }

    box.innerHTML =
      '<h2 class="section-title" id="verdict-title">Your <span class="hot">Verdict</span></h2>' +
      '<p class="lede">Tap an iron to score. Tap the same iron again for a half. Saved on this device only.</p>' +
      rows + faceoff;

    box.querySelectorAll(".iron-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        var cat = b.getAttribute("data-cat");
        var val = Number(b.getAttribute("data-val"));
        var cur = (store.ratings[t.id] || {})[cat];
        var next = cur === val ? val - 0.5 : val;
        store.ratings[t.id] = Object.assign({}, store.ratings[t.id] || {});
        store.ratings[t.id][cat] = next;
        saveStore();
        renderVerdict(t);
        var again = box.querySelector('.iron-btn[data-cat="' + cat + '"][data-val="' + val + '"]');
        if (again) again.focus();
      });
    });
    var clear = document.getElementById("clear-verdict");
    if (clear) clear.addEventListener("click", function () {
      delete store.ratings[t.id];
      saveStore();
      renderVerdict(t);
      toast("Verdict cleared");
      var title = document.getElementById("verdict-title");
      if (title) { title.setAttribute("tabindex", "-1"); title.focus(); }
    });
  }

  function renderMap() {
    var pinsByArea = {};
    var pins = ranked.map(function (t) {
      var base = (DATA.areas && DATA.areas[t.area]) || { x: 200, y: 210 };
      var n = pinsByArea[t.area] = (pinsByArea[t.area] || 0) + 1;
      var x = base.x + (n - 1) * 34, y = base.y + (n - 1) * 8; // nudge extra pins in the same area
      var sel = state.mapSelected === t.id;
      return '<g class="map-pin" role="button" tabindex="0" data-id="' + esc(t.id) + '" aria-pressed="' + sel + '" ' +
        'aria-label="#' + t.rank + " " + esc(t.name) + ", " + esc(t.cafe) + ", " + esc(t.area) + ", " + fmt(t.overall) + ' out of 5">' +
        '<circle class="hit" cx="' + x + '" cy="' + (y - 14) + '" r="27"/>' +
        '<path class="pin-body" d="M' + x + " " + (y + 4) + "c-5-9-17-15-17-28a17 17 0 0 1 34 0c0 13-12 19-17 28Z\"/>" +
        '<text class="pin-num" x="' + x + '" y="' + (y - 18) + '">' + t.rank + "</text></g>";
    }).join("");

    view.innerHTML =
      '<h1 class="page-title" tabindex="-1">The <span class="hot">Map</span></h1>' +
      '<p class="lede">Tap a pin to see the toastie. Numbers are Phil\'s rankings.</p>' +
      '<div class="map-wrap">' +
        '<svg class="map-svg" viewBox="0 0 400 420" role="group" aria-label="Hand-drawn map of East London with toastie pins">' +
          '<g aria-hidden="true">' +
            // districts
            '<path class="map-district" d="M0 0H150L165 90L130 190L0 200Z"/>' +
            '<path class="map-district" d="M150 0H400V122L250 110L165 90Z"/>' +
            '<path class="map-district" d="M165 90L250 110L400 122V200L345 193L240 203L236 274L140 280L130 190Z"/>' +
            '<path class="map-district" d="M0 200L130 190L140 280L140 300L0 312Z"/>' +
            '<path class="map-district" d="M0 312L140 300L140 280L236 274L280 287L270 420H0Z"/>' +
            '<path class="map-district" d="M345 193L400 200V420H270L280 287L350 266Z"/>' +
            '<path class="map-park" d="M240 203L345 193L350 266L280 287L236 274Z"/>' +
            // water
            '<path class="map-river" d="M372 -10C356 40 384 80 366 130S388 220 372 270S390 360 382 430"/>' +
            '<path class="map-canal" d="M-10 292C40 286 90 290 140 285S214 280 238 281S300 292 372 268"/>' +
            // labels
            '<text class="map-label" x="22" y="40">Dalston</text>' +
            '<text class="map-label" x="176" y="40">Clapton</text>' +
            '<text class="map-label" x="168" y="128">Hackney</text>' +
            '<text class="map-label" x="168" y="143">Central</text>' +
            '<text class="map-label" x="14" y="222">Hoxton</text>' +
            '<text class="map-label small" x="254" y="258">Victoria</text>' +
            '<text class="map-label small" x="254" y="270">Park</text>' +
            '<text class="map-label small" x="138" y="262">Broadway Mkt</text>' +
            '<text class="map-label" x="22" y="392">Bethnal Green</text>' +
            '<text class="map-label" x="320" y="402">Bow</text>' +
            '<text class="map-label water" x="20" y="308">Regent’s Canal</text>' +
            '<text class="map-label water" transform="translate(392 70) rotate(90)">River Lea</text>' +
          "</g>" + pins +
        "</svg>" +
      "</div>" +
      '<p class="map-caption">Hand-drawn. Not to scale. Not even slightly.</p>' +
      '<div class="map-panel" id="map-panel" aria-live="polite"></div>' +
      footerHTML();

    view.querySelectorAll(".map-pin").forEach(function (p) {
      function pick() {
        state.mapSelected = p.getAttribute("data-id");
        view.querySelectorAll(".map-pin").forEach(function (q) { q.setAttribute("aria-pressed", String(q === p)); });
        renderMapPanel();
      }
      p.addEventListener("click", pick);
      p.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); }
      });
    });
    renderMapPanel();
    return "Map";
  }
  function renderMapPanel() {
    var panel = document.getElementById("map-panel");
    if (!panel) return;
    var t = byId[state.mapSelected];
    if (!t) {
      panel.innerHTML = '<p class="map-hint">Pick a pin. Every one of them is a cheese event.</p>';
      return;
    }
    var n = toasties.filter(function (x) { return x.area === t.area; }).length;
    panel.innerHTML = '<ul class="cards">' + cardHTML(t) + "</ul>" +
      '<a class="btn ghost small map-more" style="width:100%" href="#/rankings" data-area="' + esc(t.area) + '">See ' +
      (n === 1 ? "it" : "all " + n) + " in the " + esc(t.area) + " rankings</a>";
    panel.querySelector("[data-area]").addEventListener("click", function (e) {
      state.area = e.currentTarget.getAttribute("data-area");
      state.homeScroll = 0;
    });
  }

  function renderYours() {
    var wantList = store.want.map(function (id) { return byId[id]; }).filter(Boolean);
    var rated = ranked.filter(function (t) { return userOverall(t.id); });
    view.innerHTML =
      '<h1 class="page-title" tabindex="-1">Your <span class="hot">Toasties</span></h1>' +
      '<p class="lede">Kept on this device only. Nothing is sent anywhere.</p>' +
      '<h2 class="section-title">Want to <span class="hot">Try</span></h2>' +
      (wantList.length
        ? '<ul class="cards">' + wantList.map(function (t) { return cardHTML(t); }).join("") + "</ul>"
        : '<p class="empty">Nothing on your list yet. Open any toastie and tap <b>Want to try</b>.<br><a href="#/rankings">Browse the rankings</a></p>') +
      '<hr class="grill">' +
      '<h2 class="section-title">Your <span class="hot">Verdicts</span></h2>' +
      (rated.length
        ? '<ul class="cards">' + rated.map(function (t) { return cardHTML(t, { showYours: true }); }).join("") + "</ul>"
        : '<p class="empty">You haven’t scored anything yet. Every toastie page has a <b>Your Verdict</b> section.</p>') +
      footerHTML();
    return "Yours";
  }

  function renderAbout() {
    view.innerHTML =
      '<h1 class="visually-hidden" tabindex="-1">About</h1>' +
      '<div class="about-text"><p>' + esc(DATA.about) + '</p><p class="about-sign">— ' + esc(DATA.reviewer) + "</p></div>" +
      '<hr class="grill">' +
      '<h2 class="section-title">The <span class="hot">Scoring</span></h2>' +
      '<p class="lede">Five categories, five irons each. Half-irons allowed.</p>' +
      '<ul class="cat-list">' + CATS.map(function (c) {
        return "<li>" + ironIcon(1) + "<div><b>" + esc(c.label) + "</b><span>" + esc(c.blurb) + "</span></div></li>";
      }).join("") + "</ul>" +
      '<hr class="grill">' +
      '<h2 class="section-title">Small <span class="hot">Print</span></h2>' +
      '<p class="small-print">No cookies, no analytics, no tracking. Your scores and Want to Try list are stored in this browser only and never leave your device.</p>' +
      '<p class="small-print">Add it to your home screen: in Safari, tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>. It works offline once you’ve opened it.</p>' +
      footerHTML();
    return "About";
  }

  function renderNotFound() {
    view.innerHTML =
      '<h1 class="page-title" tabindex="-1">Not <span class="hot">Found</span></h1>' +
      '<p class="empty">That toastie has left the building.<br><a href="#/rankings">Back to the rankings</a></p>' +
      footerHTML();
    return "Not found";
  }

  function footerHTML() {
    return '<p class="footer-line">' + esc(DATA.footer) + "</p>";
  }

  /* ---------------------------------------------------------------- router */
  var currentRoute = null;
  var cameFromApp = false;
  var firstRender = true;

  function parseRoute() {
    var h = (location.hash || "#/").replace(/^#/, "");
    var parts = h.split("/").filter(Boolean);
    if (!parts.length) return { name: "about" };
    if (parts[0] === "rankings") return { name: "home" };
    if (parts[0] === "toastie" && parts[1]) return { name: "detail", id: decodeURIComponent(parts[1]) };
    if (parts[0] === "map") return { name: "map" };
    if (parts[0] === "yours") return { name: "yours" };
    if (parts[0] === "about") return { name: "about" };
    return { name: "notfound" };
  }

  function route() {
    var r = parseRoute();
    if (currentRoute && currentRoute.name === "home") state.homeScroll = window.scrollY;
    cameFromApp = !!currentRoute;

    var title;
    if (r.name === "home") title = renderHome();
    else if (r.name === "detail") title = renderDetail(r.id);
    else if (r.name === "map") title = renderMap();
    else if (r.name === "yours") title = renderYours();
    else if (r.name === "about") title = renderAbout();
    else title = renderNotFound();

    document.title = (r.name === "about" ? "" : title + " · ") + DATA.siteName;

    var tab = r.name === "detail" ? null : r.name;
    document.querySelectorAll(".tabbar a").forEach(function (a) {
      if (a.getAttribute("data-tab") === tab) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });

    if (!reducedMotion()) {
      view.classList.remove("enter");
      void view.offsetWidth;
      view.classList.add("enter");
    }

    window.scrollTo(0, r.name === "home" ? state.homeScroll : 0);
    if (!firstRender) {
      var h = view.querySelector("h1");
      if (h) h.focus({ preventScroll: true });
    }
    firstRender = false;
    currentRoute = r;
  }

  /* Cheese pull: tap a card, the top slice lifts, then we navigate. */
  view.addEventListener("click", function (e) {
    var link = e.target.closest && e.target.closest("a[data-pull]");
    if (!link || e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (reducedMotion()) return;
    e.preventDefault();
    if (link.classList.contains("pulling")) return;
    link.classList.add("pulling");
    var href = link.getAttribute("href");
    setTimeout(function () { location.hash = href.replace(/^#/, ""); }, 460);
  });

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.addEventListener("hashchange", route);
  route();

  /* --------------------------------------------------------- offline (SW) */
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () { /* offline support unavailable */ });
    });
  }
})();
