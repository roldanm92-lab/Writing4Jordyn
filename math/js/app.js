(function () {
  "use strict";
  var C = window.COURSE, CFG = window.CONFIG || {};
  var app = document.getElementById("app");

  // ---------- lesson index ----------
  var ALL = [];
  C.sections.forEach(function (s) { s.lessons.forEach(function (l, i) { l.section = s; l.num = i + 1; ALL.push(l); }); });
  function byId(id) { return ALL.filter(function (l) { return l.id === id; })[0]; }
  function countActs(l) { return l.activities.reduce(function (n, a) { return n + (a.type === "gen" ? a.n : 1); }, 0); }
  function expand(l) {
    var out = [];
    l.activities.forEach(function (a) {
      if (a.type !== "gen") return out.push(a);
      var seen = {};
      for (var k = 0, tries = 0; k < a.n && tries < 40; tries++) {
        var x = a.make(); var key = x.q + "|" + (x.pic || "");
        if (seen[key]) continue; seen[key] = 1; out.push(x); k++;
      }
    });
    return out;
  }

  // ---------- utils ----------
  function h(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function stripTags(s) {
    return String(s).replace(/<span class="frac"><sup>(.*?)<\/sup><sub>(.*?)<\/sub><\/span>/g, " $1 over $2 ").replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, "")
      .replace(/&gt;/g, " greater than ").replace(/&lt;/g, " less than ").replace(/×/g, " times ").replace(/÷/g, " divided by ").replace(/−/g, " minus ").replace(/___/g, " blank ");
  }
  function toast(msg) { var t = document.getElementById("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("show"); }, 2200); }
  function starsStr(n) { return "★★★".slice(0, n) + "☆☆☆".slice(0, 3 - n); }
  function speak(text) {
    if (!("speechSynthesis" in window)) return toast("Read-aloud isn't available on this device");
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(stripTags(text)); u.rate = 0.95; speechSynthesis.speak(u);
  }
  function speakBtn(text) { var b = h('<button class="speak" aria-label="Read aloud" title="Read aloud">🔊</button>'); b.onclick = function () { speak(text); }; return b; }
  function totalStars() { var p = Tracker.db().progress, n = 0; for (var k in p) n += p[k].stars || 0; return n; }
  function updateHud() {
    document.getElementById("hud-stars").textContent = totalStars();
    document.getElementById("hud-streak").textContent = Tracker.streak();
  }
  function nextUp() { var p = Tracker.db().progress; return ALL.filter(function (l) { return !p[l.id]; })[0] || ALL[0]; }
  function confetti() {
    var bits = ["🎉", "⭐", "✨", "🌟", "💫"];
    for (var i = 0; i < 26; i++) {
      var s = h('<span class="confetti">' + bits[i % bits.length] + "</span>");
      s.style.left = Math.random() * 100 + "vw"; s.style.animationDelay = Math.random() * 0.5 + "s"; s.style.fontSize = 18 + Math.random() * 18 + "px";
      document.body.appendChild(s); setTimeout(function (el) { el.remove(); }.bind(null, s), 2600);
    }
  }

  // ---------- answer checking ----------
  // Parses "1,234", "0.5", "3/4", "1 3/4", "2-3/4" → number (or NaN)
  function parseNum(s) {
    s = String(s).trim().replace(/,/g, "").replace(/\$/g, "").replace(/°/g, "").replace(/\s*\/\s*/g, "/").replace(/(\d)-(\d+\/)/, "$1 $2");
    var m;
    if ((m = s.match(/^(-?\d+)\s+(\d+)\/(\d+)$/))) return Number(m[1]) + Number(m[2]) / Number(m[3]);
    if ((m = s.match(/^(-?\d+)\/(\d+)$/))) return Number(m[2]) ? Number(m[1]) / Number(m[2]) : NaN;
    if (/^-?\d*\.?\d+$/.test(s)) return Number(s);
    return NaN;
  }
  function same(given, want) { var a = parseNum(given), b = parseNum(want); return !isNaN(a) && !isNaN(b) && Math.abs(a - b) < 1e-9; }
  function showAns(a) { return /^\d+$/.test(String(a)) ? Number(a).toLocaleString("en-US") : String(a); }

  // ---------- scratch pad ----------
  function scratchPad() {
    var box = h('<details class="card scratch"><summary><b>✏️ Scratch paper</b> <span class="muted small">(work it out here)</span></summary><div class="scratch-tools"><button class="btn small ghost" data-c="#2a2140">⚫</button><button class="btn small ghost" data-c="#e8488a">🔴</button><button class="btn small ghost" data-c="#3d7bfd">🔵</button><button class="btn small ghost" data-c="erase">🧽</button><button class="btn small ghost" data-c="clear">Clear</button></div><canvas class="scratch-canvas"></canvas></details>');
    var cv = box.querySelector("canvas"), ctx, color = "#2a2140", drawing = false, last = null;
    function size() {
      var w = cv.parentElement.clientWidth - 4, r = window.devicePixelRatio || 1;
      if (!w) return;
      var old = cv.width ? cv.toDataURL() : null;
      cv.width = w * r; cv.height = 260 * r; cv.style.width = w + "px"; cv.style.height = "260px";
      ctx = cv.getContext("2d"); ctx.scale(r, r); ctx.lineCap = "round"; ctx.lineJoin = "round";
      if (old) { var im = new Image(); im.onload = function () { ctx.drawImage(im, 0, 0, w, 260); }; im.src = old; }
    }
    box.addEventListener("toggle", function () { if (box.open && !ctx) size(); });
    function pos(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    cv.addEventListener("pointerdown", function (e) { if (!ctx) size(); drawing = true; last = pos(e); cv.setPointerCapture(e.pointerId); e.preventDefault(); });
    cv.addEventListener("pointermove", function (e) {
      if (!drawing) return; var p = pos(e);
      ctx.globalCompositeOperation = color === "erase" ? "destination-out" : "source-over";
      ctx.strokeStyle = color === "erase" ? "#000" : color; ctx.lineWidth = color === "erase" ? 22 : 3.5;
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke(); last = p;
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { cv.addEventListener(ev, function () { drawing = false; }); });
    box.querySelector(".scratch-tools").addEventListener("click", function (e) {
      var c = e.target.closest("button"); if (!c) return; c = c.dataset.c;
      if (c === "clear") { if (ctx) ctx.clearRect(0, 0, cv.width, cv.height); return; }
      color = c;
      box.querySelectorAll(".scratch-tools button").forEach(function (b) { b.classList.toggle("on", b.dataset.c === c); });
    });
    return box;
  }

  // ---------- views ----------
  function viewHome() {
    var name = CFG.kidName || "Mathematician";
    var nu = nextUp(), db = Tracker.db();
    var el = h('<div class="home"></div>');
    el.appendChild(h('<section class="hero"><div><h1>Hi, ' + esc(name) + '! <span class="wave">👋</span></h1><p>Ready to power up your math brain?</p></div></section>'));
    el.appendChild(h('<a class="card next-up" href="#/l/' + nu.id + '" style="--c:' + nu.section.color + '"><span class="big-emoji">' + nu.emoji + '</span><div><div class="eyebrow">Up next · ' + esc(nu.section.title) + '</div><div class="title">' + esc(nu.title) + '</div></div><span class="go">▶</span></a>'));

    C.sections.forEach(function (s, si) {
      var done = s.lessons.filter(function (l) { return db.progress[l.id]; }).length;
      var sec = h('<section class="section" style="--c:' + s.color + '"><div class="sec-head"><span class="sec-emoji">' + s.emoji + '</span><div><h2>Unit ' + (si + 1) + ": " + esc(s.title) + '</h2><p>' + esc(s.subtitle) + '</p></div><span class="sec-count">' + done + "/" + s.lessons.length + '</span></div><div class="bar"><i style="width:' + (100 * done / s.lessons.length) + '%"></i></div><div class="tiles"></div></section>');
      var tiles = sec.querySelector(".tiles");
      s.lessons.forEach(function (l) {
        var p = db.progress[l.id], isTest = /test$/.test(l.id);
        tiles.appendChild(h('<a class="tile' + (p ? " done" : "") + (isTest ? " test" : "") + (l === nu ? " current" : "") + '" href="#/l/' + l.id + '"><span class="t-emoji">' + l.emoji + '</span><span class="t-title">' + esc(l.title) + '</span><span class="t-meta">' + countActs(l) + ' problems</span><span class="t-stars">' + (p ? starsStr(p.stars) : (isTest ? "Challenge" : "Lesson " + l.num)) + "</span></a>"));
      });
      el.appendChild(sec);
    });
    return el;
  }

  function viewLesson(id) {
    var l = byId(id); if (!l) return viewHome();
    var el = h('<div class="lesson" style="--c:' + l.section.color + '"></div>');
    el.appendChild(h('<a class="back" href="#/">← All lessons</a>'));
    el.appendChild(h('<div class="lesson-head"><span class="big-emoji">' + l.emoji + '</span><div><div class="eyebrow">' + esc(l.section.title) + "</div><h1>" + esc(l.title) + "</h1></div></div>"));
    var learn = h('<div class="card learn"><div class="learn-head"><b>💡 Learn it</b></div></div>');
    learn.querySelector(".learn-head").appendChild(speakBtn(l.learn.join(" ")));
    l.learn.forEach(function (p) { learn.appendChild(h("<p>" + p + "</p>")); });
    el.appendChild(learn);
    var start = h('<button class="btn big">Start practice ▶ <small>(' + countActs(l) + " problems)</small></button>");
    start.onclick = function () { runLesson(l); };
    el.appendChild(start);
    if (l.activities.some(function (a) { return a.type === "gen"; })) el.appendChild(h('<p class="muted small center">🎲 You get brand-new problems every time you practice!</p>'));
    return el;
  }

  // ---------- activity runner ----------
  function runLesson(l) {
    var i = 0, scores = [];
    var acts = expand(l);
    var isTest = /test$/.test(l.id);
    var notesOpen = !isTest;
    function notesPanel() {
      var d = h('<details class="card notes"' + (notesOpen ? " open" : "") + '><summary><b>💡 ' + (isTest ? "Need a reminder?" : "Lesson notes") + '</b> <span class="muted small">(tap to ' + (notesOpen ? "hide" : "show") + ')</span></summary><div class="notes-body"></div></details>');
      var body = d.querySelector(".notes-body");
      if (isTest) {
        l.section.lessons.filter(function (x) { return x !== l; }).forEach(function (x) {
          var sub = h('<details class="sub"><summary>' + x.emoji + " " + esc(x.title) + "</summary></details>");
          x.learn.forEach(function (p) { sub.appendChild(h("<p>" + p + "</p>")); });
          body.appendChild(sub);
        });
      } else {
        var sp = speakBtn(l.learn.join(" ")); sp.classList.add("notes-speak"); body.appendChild(sp);
        l.learn.forEach(function (p) { body.appendChild(h("<p>" + p + "</p>")); });
      }
      d.addEventListener("toggle", function () { notesOpen = d.open; d.querySelector("summary .muted").textContent = "(tap to " + (d.open ? "hide" : "show") + ")"; });
      return d;
    }
    function step() {
      app.innerHTML = "";
      var wrap = h('<div class="lesson" style="--c:' + l.section.color + '"></div>');
      wrap.appendChild(h('<div class="run-top"><a class="back" href="#/l/' + l.id + '">✕</a><div class="bar thick"><i style="width:' + (100 * i / acts.length) + '%"></i></div><span class="muted small">' + (i + 1) + "/" + acts.length + "</span></div>"));
      wrap.appendChild(notesPanel());
      var a = acts[i];
      var card = h('<div class="card activity"></div>');
      wrap.appendChild(card);
      wrap.appendChild(scratchPad());
      app.appendChild(wrap);
      window.scrollTo(0, 0);
      var render = { mc: actMC, num: actNum, sort: actSort, order: actOrder, write: actWrite }[a.type];
      render(a, card, l, function (score) { scores.push(score); i++; if (i < acts.length) step(); else finish(); });
    }
    function finish() {
      var score = scores.reduce(function (x, y) { return x + y; }, 0) / scores.length;
      var stars = score >= 0.9 ? 3 : score >= 0.65 ? 2 : 1;
      Tracker.lessonDone(l.id, l.title, score, stars);
      updateHud();
      app.innerHTML = "";
      var msg = stars === 3 ? "Math superstar!" : stars === 2 ? "Great job!" : "Good effort! Practice makes progress.";
      var next = ALL[ALL.indexOf(l) + 1];
      var done = h('<div class="card center finish" style="--c:' + l.section.color + '"><div class="stars-big">' + starsStr(stars) + "</div><h1>" + msg + '</h1><p class="muted">You got ' + Math.round(score * 100) + '% on “' + esc(l.title) + '”.</p><div class="row"><button class="btn ghost again">↻ New problems</button>' + (next ? '<a class="btn" href="#/l/' + next.id + '">Next: ' + esc(next.title) + " ▶</a>" : '<a class="btn" href="#/">🏁 Home</a>') + '</div><a class="back" href="#/">← All lessons</a></div>');
      done.querySelector(".again").onclick = function () { runLesson(l); };
      app.appendChild(done);
      if (stars === 3) confetti();
    }
    step();
  }

  function qHead(card, a) {
    var head = h('<div class="q"><p class="q-text">' + a.q + "</p></div>");
    head.appendChild(speakBtn(a.q));
    card.appendChild(head);
    if (a.pic) card.appendChild(h('<div class="pic-wrap">' + a.pic + "</div>"));
  }
  function feedback(card, ok, why, next) {
    var fb = h('<div class="feedback ' + (ok ? "ok" : "no") + '"><b>' + (ok ? ["Yes! 🎉", "You got it! ⭐", "Nice! 🙌", "Correct! ✨"][Math.floor(Math.random() * 4)] : "Not quite. Let's learn from it! 💪") + "</b>" + (why ? "<p>" + why + "</p>" : "") + "</div>");
    var b = h('<button class="btn">Next ▶</button>');
    b.onclick = next; fb.appendChild(b);
    card.appendChild(fb);
    setTimeout(function () { b.focus({ preventScroll: true }); fb.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, 50);
  }
  function plain(s) { return stripTags(s).replace(/\s+/g, " ").trim(); }

  function actMC(a, card, l, done) {
    qHead(card, a);
    var list = h('<div class="choices' + (a.choices.every(function (c) { return stripTags(c).length <= 14; }) ? " grid" : "") + '"></div>');
    var symbols = a.choices.join("") === "&gt;&lt;=";
    var idx = symbols ? [0, 1, 2] : shuffle(a.choices.map(function (_, i) { return i; }));
    idx.forEach(function (ci) {
      var b = h('<button class="choice">' + a.choices[ci] + "</button>");
      b.onclick = function () {
        var ok = ci === a.a;
        list.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
        b.classList.add(ok ? "right" : "wrong");
        if (!ok) { list.children[idx.indexOf(a.a)].classList.add("right"); Tracker.miss(l.id, l.title, plain(a.q), plain(a.choices[ci]), plain(a.choices[a.a])); }
        feedback(card, ok, ok ? a.why : ("The answer is <b>" + a.choices[a.a] + "</b>. " + (a.why || "")), function () { done(ok ? 1 : 0); });
      };
      list.appendChild(b);
    });
    card.appendChild(list);
  }

  function actNum(a, card, l, done) {
    qHead(card, a);
    var form = h('<form class="num-form" autocomplete="off"></form>');
    var coarse = !window.matchMedia("(pointer: fine)").matches; // tablets/phones use the on-screen keypad
    var inputs = a.a.map(function (_, k) {
      var row = h('<label class="num-row">' + (a.labels[k] ? "<span class=\"num-label\">" + esc(a.labels[k]) + "</span>" : "") + '<input class="num-input" inputmode="' + (coarse ? "none" : a.frac ? "text" : "decimal") + '" enterkeyhint="done" placeholder="?" aria-label="' + esc(a.labels[k] || "Answer") + '">' + (a.unit ? '<span class="num-unit">' + esc(a.unit) + "</span>" : "") + "</label>");
      form.appendChild(row);
      return row.querySelector("input");
    });
    var focused = inputs[0];
    inputs.forEach(function (x) { x.addEventListener("focus", function () { focused = x; }); });
    // on-screen keypad (handy on tablets; fraction answers need / and space)
    var keys = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "0", ".", "⌫"];
    if (a.frac) keys = keys.concat(["/", "space"]);
    var pad = h('<div class="keypad' + (a.frac ? " frac" : "") + '"></div>');
    keys.forEach(function (k) {
      var b = h('<button type="button" class="key">' + (k === "space" ? "space" : k) + "</button>");
      b.onclick = function () {
        var x = focused;
        if (k === "⌫") x.value = x.value.slice(0, -1);
        else x.value += k === "space" ? " " : k;
        check.disabled = inputs.some(function (y) { return !y.value.trim(); });
      };
      pad.appendChild(b);
    });
    var check = h('<button class="btn" type="submit" disabled>Check ✓</button>');
    inputs.forEach(function (x) { x.addEventListener("input", function () { check.disabled = inputs.some(function (y) { return !y.value.trim(); }); }); });
    if (a.frac) form.appendChild(h('<p class="muted small">Mixed number? Type it with a space, like <b>2 3/4</b>.</p>'));
    form.append(pad, check);
    card.appendChild(form);
    if (window.matchMedia("(pointer: fine)").matches) setTimeout(function () { inputs[0].focus({ preventScroll: true }); }, 60);
    form.onsubmit = function (e) {
      e.preventDefault();
      if (check.disabled) return;
      var bad = inputs.filter(function (x) { return isNaN(parseNum(x.value)); });
      if (bad.length) { toast("Type a number" + (a.frac ? " or fraction" : "")); return; }
      var right = inputs.filter(function (x, k) { var ok = same(x.value, a.a[k]); x.classList.add(ok ? "right" : "wrong"); x.readOnly = true; return ok; }).length;
      var ok = right === inputs.length;
      pad.remove(); check.remove();
      var ans = a.a.map(function (v, k) { return (a.labels[k] ? a.labels[k] + ": " : "") + "<b>" + showAns(v) + "</b>"; }).join(", ") + (a.unit ? " " + esc(a.unit) : "");
      if (!ok) Tracker.miss(l.id, l.title, plain(a.q), inputs.map(function (x) { return x.value; }).join(" / "), a.a.map(showAns).join(" / "));
      feedback(card, ok, ok ? a.why : "The answer is " + ans + ". " + (a.why || ""), function () { done(right / inputs.length); });
    };
  }

  function actSort(a, card, l, done) {
    qHead(card, a);
    card.appendChild(h('<p class="muted small">Tap a box for each one.</p>'));
    var picks = {};
    var list = h('<div class="sort-list"></div>');
    var items = shuffle(a.items.map(function (it, i) { return { t: it[0], b: it[1], i: i }; }));
    var check = h('<button class="btn" disabled>Check ✓</button>');
    items.forEach(function (it) {
      var row = h('<div class="sort-row"><div class="sort-item">' + it.t + '</div><div class="buckets"></div></div>');
      var bk = row.querySelector(".buckets");
      a.buckets.forEach(function (name, bi) {
        var b = h('<button class="bucket">' + esc(name) + "</button>");
        b.onclick = function () {
          picks[it.i] = bi;
          bk.querySelectorAll(".bucket").forEach(function (x) { x.classList.remove("sel"); });
          b.classList.add("sel");
          check.disabled = Object.keys(picks).length < items.length;
        };
        bk.appendChild(b);
      });
      row._it = it; list.appendChild(row);
    });
    card.append(list, check);
    check.onclick = function () {
      var right = 0;
      list.querySelectorAll(".sort-row").forEach(function (row) {
        var it = row._it, ok = picks[it.i] === it.b;
        if (ok) right++;
        row.classList.add(ok ? "right" : "wrong");
        row.querySelectorAll(".bucket").forEach(function (x, bi) { x.disabled = true; if (bi === it.b) x.classList.add("answer"); });
      });
      check.remove();
      var score = right / items.length;
      if (score < 1) Tracker.miss(l.id, l.title, plain(a.q), right + " of " + items.length + " sorted right", "");
      feedback(card, score === 1, (score === 1 ? "" : "You got " + right + " of " + items.length + ". The green boxes show the right answers. ") + (a.why || ""), function () { done(score); });
    };
  }

  function actOrder(a, card, l, done) {
    qHead(card, a);
    card.appendChild(h('<p class="muted small">Tap them in the right order. Tap a numbered one to undo.</p>'));
    var answer = h('<ol class="order-answer"></ol>');
    var pool = h('<div class="order-pool"></div>');
    var check = h('<button class="btn" disabled>Check ✓</button>');
    var picked = [];
    var sh = shuffle(a.items.map(function (t, i) { return i; }));
    if (sh.every(function (v, i) { return v === i; }) && sh.length > 1) sh.reverse();
    function draw() {
      answer.innerHTML = ""; pool.innerHTML = "";
      picked.forEach(function (ix, n) {
        var li = h('<li><button class="order-chip placed"><span class="num">' + (n + 1) + "</span>" + a.items[ix] + "</button></li>");
        li.firstChild.onclick = function () { picked.splice(n, 1); draw(); };
        answer.appendChild(li);
      });
      sh.forEach(function (ix) {
        if (picked.indexOf(ix) >= 0) return;
        var b = h('<button class="order-chip">' + a.items[ix] + "</button>");
        b.onclick = function () { picked.push(ix); draw(); };
        pool.appendChild(b);
      });
      answer.style.display = picked.length ? "" : "none";
      check.disabled = picked.length < a.items.length;
    }
    card.append(answer, pool, check);
    draw();
    check.onclick = function () {
      var right = picked.filter(function (ix, n) { return ix === n; }).length;
      var ok = right === a.items.length;
      answer.querySelectorAll(".order-chip").forEach(function (b, n) { b.disabled = true; b.classList.add(picked[n] === n ? "right" : "wrong"); });
      check.remove();
      if (!ok) Tracker.miss(l.id, l.title, plain(a.q), picked.map(function (ix) { return plain(a.items[ix]); }).join(", "), a.items.map(plain).join(", "));
      var why = ok ? (a.why || "") : "Here's the right order: <b>" + a.items.join(", ") + "</b>. " + (a.why || "");
      feedback(card, ok, why, function () { done(right / a.items.length); });
    };
  }

  function actWrite(a, card, l, done) {
    card.classList.add("write");
    qHead(card, { q: "✏️ " + a.q });
    var ta = h('<textarea rows="5" placeholder="Explain your thinking…"></textarea>');
    var submit = h('<button class="btn" disabled>I\'m done! ✓</button>');
    ta.addEventListener("input", function () { submit.disabled = ta.value.trim().split(/\s+/).length < a.min; });
    card.append(ta, submit);
    submit.onclick = function () { Tracker.saveWriting(l.id, l.title, a.q, ta.value); ta.readOnly = true; submit.remove(); feedback(card, true, "Saved! A grown-up can read it later.", function () { done(1); }); };
  }

  function viewHandbook() {
    var el = h('<div><a class="back" href="#/">← Home</a><h1 class="page-title">📒 Math Toolbox</h1><p class="muted">Facts and tricks to use any time.</p><div class="hb-grid"></div></div>');
    var g = el.querySelector(".hb-grid");
    window.HANDBOOK.entries.forEach(function (e) { g.appendChild(h('<div class="card hb' + (e.wide ? " wide" : "") + '"><h3>' + e.emoji + " " + esc(e.title) + "</h3>" + e.html + "</div>")); });
    return el;
  }

  // ---------- grown-ups ----------
  var PKEY = "m4j.parent";
  function pin() { return Tracker.db().settings.pin || CFG.defaultPin || "1234"; }
  function unlocked() { try { return sessionStorage.getItem(PKEY) === "1"; } catch (e) { return false; } }
  function viewParentGate() {
    var el = h('<form class="card center gate"><div class="big-emoji">🔒</div><h2>Grown-ups only</h2><p class="muted">Enter the PIN to see progress and usage.</p><input type="password" inputmode="numeric" maxlength="8" placeholder="PIN" autocomplete="off"><button class="btn" type="submit">Unlock</button><p class="err muted small"></p></form>');
    el.onsubmit = function (e) {
      e.preventDefault();
      if (el.querySelector("input").value === pin()) { try { sessionStorage.setItem(PKEY, "1"); } catch (x) {} route(); }
      else el.querySelector(".err").textContent = "That PIN isn't right.";
    };
    setTimeout(function () { el.querySelector("input").focus(); }, 50);
    return el;
  }
  function fmtMin(sec) { var m = Math.round(sec / 60); return m < 60 ? m + " min" : Math.floor(m / 60) + " h " + (m % 60) + " min"; }
  function fmtDate(iso) { var d = new Date(iso); return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }) + ", " + d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }); }

  function viewParent() {
    if (!unlocked()) return viewParentGate();
    var db = Tracker.db();
    var el = h('<div class="parent"><a class="back" href="#/">← Back to the app</a><h1 class="page-title">Grown-ups dashboard</h1></div>');
    var days = db.days, keys = Object.keys(days).sort(), tk = Tracker.dayKey();
    var weekSec = 0, d = new Date();
    for (var i = 0; i < 7; i++) { var k = Tracker.dayKey(d); weekSec += (days[k] && days[k].sec) || 0; d.setDate(d.getDate() - 1); }
    var totalSec = keys.reduce(function (s, k) { return s + days[k].sec; }, 0);
    var activeDays = keys.filter(function (k) { return days[k].sec >= 60 || days[k].lessons.length; }).length;
    var doneCount = ALL.filter(function (l) { return db.progress[l.id]; }).length;
    var kpis = [["Today", fmtMin((days[tk] && days[tk].sec) || 0)], ["Last 7 days", fmtMin(weekSec)], ["Day streak", Tracker.streak() + " 🔥"], ["Days used", activeDays], ["Total time", fmtMin(totalSec)], ["Lessons done", doneCount + " / " + ALL.length], ["Stars", totalStars() + " ⭐"], ["Problems missed", db.misses.length]];
    el.appendChild(h('<div class="kpis">' + kpis.map(function (k) { return '<div class="kpi"><span>' + k[0] + "</span><b>" + k[1] + "</b></div>"; }).join("") + "</div>"));

    var chart = h('<div class="card"><h3>Minutes per day (last 14 days)</h3><div class="chart"></div><p class="muted small">Only counts time when she is actively tapping or typing. Time stops after 2 idle minutes or when the app is in the background.</p></div>');
    var data = [], dd = new Date(); dd.setDate(dd.getDate() - 13);
    for (var j = 0; j < 14; j++) { var kk = Tracker.dayKey(dd); data.push({ label: dd.toLocaleDateString(undefined, { weekday: "narrow" }), date: dd.toLocaleDateString(undefined, { month: "short", day: "numeric" }), m: Math.round(((days[kk] && days[kk].sec) || 0) / 60) }); dd.setDate(dd.getDate() + 1); }
    var max = Math.max(10, Math.max.apply(null, data.map(function (x) { return x.m; })));
    chart.querySelector(".chart").innerHTML = data.map(function (x) { return '<div class="cbar" title="' + x.date + ": " + x.m + ' min"><span class="cval">' + (x.m || "") + '</span><i style="height:' + (x.m / max) * 100 + '%"></i><span class="clab">' + x.label + "</span></div>"; }).join("");
    el.appendChild(chart);

    // weakest skills
    var weak = ALL.filter(function (l) { return db.progress[l.id] && db.progress[l.id].best < 0.75; });
    el.appendChild(h('<div class="card"><h3>Skills to practice more</h3>' + (weak.length ? "<ul>" + weak.map(function (l) { return "<li>" + l.emoji + " " + esc(l.title) + ' <span class="muted small">(best ' + Math.round(db.progress[l.id].best * 100) + "%)</span></li>"; }).join("") + "</ul>" : '<p class="muted">Nothing yet. Lessons where her best score is under 75% will show up here.</p>') + "</div>"));

    var sess = db.sessions.filter(function (s) { return s.sec >= 10; }).slice(-15).reverse();
    el.appendChild(h('<div class="card"><h3>Recent sessions</h3>' + (sess.length ? '<table class="tbl"><thead><tr><th>Started</th><th>Active time</th></tr></thead><tbody>' + sess.map(function (s) { return "<tr><td>" + fmtDate(s.start) + "</td><td>" + fmtMin(s.sec) + "</td></tr>"; }).join("") + "</tbody></table>" : '<p class="muted">No sessions yet.</p>') + "</div>"));

    var lessonsCard = h('<div class="card"><h3>Lesson progress</h3></div>');
    C.sections.forEach(function (s, si) {
      var rows = s.lessons.map(function (l) {
        var p = db.progress[l.id];
        return "<tr><td>" + l.emoji + " " + esc(l.title) + "</td><td>" + (p ? starsStr(p.stars) : "–") + "</td><td>" + (p ? Math.round(p.best * 100) + "%" : "") + "</td><td>" + (p ? p.tries : "") + "</td><td>" + (p ? new Date(p.done).toLocaleDateString() : "") + "</td></tr>";
      }).join("");
      lessonsCard.appendChild(h('<details><summary><b>' + s.emoji + " Unit " + (si + 1) + ": " + esc(s.title) + "</b> (" + s.lessons.filter(function (l) { return db.progress[l.id]; }).length + "/" + s.lessons.length + ')</summary><table class="tbl"><thead><tr><th>Lesson</th><th>Stars</th><th>Best</th><th>Tries</th><th>Last</th></tr></thead><tbody>' + rows + "</tbody></table></details>"));
    });
    el.appendChild(lessonsCard);

    var ms = db.misses.slice().reverse();
    var mc = h('<div class="card"><h3>Recent missed problems (' + ms.length + ")</h3></div>");
    if (!ms.length) mc.appendChild(h('<p class="muted">None yet.</p>'));
    else mc.appendChild(h('<table class="tbl"><thead><tr><th>Problem</th><th>She said</th><th>Answer</th></tr></thead><tbody>' + ms.slice(0, 40).map(function (m) { return "<tr><td>" + esc(m.q) + '<br><span class="muted small">' + esc(m.title) + " · " + fmtDate(m.at) + "</span></td><td>" + esc(m.given) + "</td><td>" + esc(m.right) + "</td></tr>"; }).join("") + "</tbody></table>"));
    el.appendChild(mc);

    var st = h('<div class="card settings"><h3>Settings</h3>' +
      '<div class="set"><b>Cloud usage log</b><p class="muted small">' + (CFG.syncUrl ? "✅ On. Usage is also being sent to your Google Sheet." : "Off. Usage is saved on this device only. See README.md on GitHub to turn on the Google Sheet log so you can check from your own phone.") + "</p>" + (CFG.syncUrl ? '<button class="btn small ghost" data-a="test">Send a test row</button>' : "") + "</div>" +
      '<div class="set"><b>Change PIN</b><div class="row"><input type="password" inputmode="numeric" maxlength="8" placeholder="New PIN" class="newpin"><button class="btn small" data-a="pin">Save</button></div></div>' +
      '<div class="set"><b>Backup</b><p class="muted small">Download all progress as a file.</p><button class="btn small ghost" data-a="export">⬇ Download backup</button></div>' +
      '<div class="set"><b>Reset progress</b><p class="muted small">Erases lessons, stars, and usage on this device.</p><button class="btn small danger" data-a="reset">Reset…</button></div>' +
      '<div class="set"><button class="btn small ghost" data-a="lock">🔒 Lock dashboard</button></div></div>');
    st.addEventListener("click", function (e) {
      var a = e.target.getAttribute && e.target.getAttribute("data-a"); if (!a) return;
      if (a === "test") { Tracker.testSync(); toast("Test sent. Check your sheet in a few seconds."); }
      if (a === "pin") { var v = st.querySelector(".newpin").value.trim(); if (v.length < 4) return toast("Use at least 4 digits"); db.settings.pin = v; Tracker.save(); toast("PIN saved"); st.querySelector(".newpin").value = ""; }
      if (a === "export") { var blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" }); var link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = "math-quest-backup-" + Tracker.dayKey() + ".json"; link.click(); }
      if (a === "reset") { if (e.target.dataset.sure) { Tracker.reset(); updateHud(); toast("Progress reset"); route(); } else { e.target.dataset.sure = "1"; e.target.textContent = "Tap again to erase everything"; } }
      if (a === "lock") { try { sessionStorage.removeItem(PKEY); } catch (x) {} location.hash = "#/"; }
    });
    el.appendChild(st);
    return el;
  }

  // ---------- router ----------
  function route() {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    var parts = location.hash.replace(/^#\/?/, "").split("/"), v;
    if (parts[0] === "l") v = viewLesson(parts[1]);
    else if (parts[0] === "handbook") v = viewHandbook();
    else if (parts[0] === "parent") v = viewParent();
    else v = viewHome();
    app.innerHTML = ""; app.appendChild(v);
    document.body.classList.toggle("is-parent", parts[0] === "parent");
    window.scrollTo(0, 0);
    updateHud();
  }
  window.MathQuest = { parseNum: parseNum, same: same, expand: expand, ALL: ALL };
  window.addEventListener("hashchange", route);
  route();
})();
