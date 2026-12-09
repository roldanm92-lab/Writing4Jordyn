// Helpers so lesson files stay readable.
window.COURSE = { sections: [] };

// ----- activity builders -----
// Multiple choice. a = index of the correct choice. Choices may contain HTML (e.g. pictures).
function mc(q, choices, a, why, pic) { return { type: "mc", q: q, choices: choices, a: a, why: why, pic: pic }; }
// Type-the-answer. a = number, "3/4", "1 1/2", or an array for several boxes (opts.labels).
function num(q, a, opts) {
  opts = opts || {};
  return { type: "num", q: q, a: Array.isArray(a) ? a : [a], labels: opts.labels || [""], unit: opts.unit || "", why: opts.why || "", pic: opts.pic || "", frac: !!opts.frac };
}
function sort(q, buckets, items, why) { return { type: "sort", q: q, buckets: buckets, items: items, why: why }; }
function order(q, items, why) { return { type: "order", q: q, items: items, why: why }; }
function write(q, opts) { opts = opts || {}; return { type: "write", q: q, tips: opts.tips || [], min: opts.min || 10, checks: opts.checks || [], starter: "" }; }
// Fresh random problems every time: make() returns one activity; n = how many.
function gen(make, n) { return { type: "gen", make: make, n: n || 4 }; }

function lesson(id, title, emoji, learn, activities) { return { id: id, title: title, emoji: emoji, learn: learn, activities: activities }; }
function section(id, title, subtitle, color, emoji, lessons) { window.COURSE.sections.push({ id: id, title: title, subtitle: subtitle, color: color, emoji: emoji, lessons: lessons }); }

// ----- number helpers -----
function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function fmt(n) { return Number(n).toLocaleString("en-US", { maximumFractionDigits: 6 }); }
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
// Pretty fraction for display
function F(n, d) { return '<span class="frac"><sup>' + n + "</sup><sub>" + d + "</sub></span>"; }
function M(w, n, d) { return w + " " + F(n, d); }
// Build a multiple-choice question from a right answer and wrong answers (duplicates removed).
function mcAuto(q, right, wrongs, why, pic) {
  var seen = {}; seen[String(right)] = 1;
  var w = [];
  wrongs.forEach(function (x) { if (!seen[String(x)]) { seen[String(x)] = 1; w.push(x); } });
  var choices = shuffled([right].concat(w.slice(0, 3)));
  return mc(q, choices.map(String), choices.indexOf(right), why, pic);
}
var PLACES = ["ones", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands", "millions"];

// ----- pictures (SVG) -----
var SVG = {
  wrap: function (w, h, inner, label) { return '<svg class="pic" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + (label || "") + '">' + inner + "</svg>"; },
  // fraction bar: n of d parts shaded
  bar: function (n, d, color) {
    var W = 300, H = 46, s = "";
    for (var i = 0; i < d; i++) s += '<rect x="' + (2 + i * (W - 4) / d) + '" y="2" width="' + (W - 4) / d + '" height="' + (H - 4) + '" fill="' + (i < n ? (color || "#ff9f43") : "#fff") + '" stroke="#2a2140" stroke-width="2"/>';
    return SVG.wrap(W, H, s, n + " out of " + d + " parts shaded");
  },
  // several bars for whole numbers > 1 (improper fractions)
  bars: function (n, d) { var out = "", left = n; do { out += SVG.bar(Math.min(left, d), d); left -= d; } while (left > 0); return '<div class="bars">' + out + "</div>"; },
  // 10x10 grid with n hundredths shaded
  grid: function (n) {
    var s = "", c = 22;
    for (var i = 0; i < 100; i++) s += '<rect x="' + (2 + (i % 10) * c) + '" y="' + (2 + Math.floor(i / 10) * c) + '" width="' + c + '" height="' + c + '" fill="' + (i < n ? "#4dabf7" : "#fff") + '" stroke="#2a2140" stroke-width="1"/>';
    return SVG.wrap(224, 224, s, n + " hundredths shaded");
  },
  // rectangle with side labels (units)
  rect: function (w, h, unit, hideW, hideH) {
    var sc = Math.min(220 / w, 120 / h), W = w * sc, H = h * sc, x = (300 - W) / 2, y = 24;
    var s = '<rect x="' + x + '" y="' + y + '" width="' + W + '" height="' + H + '" fill="#e7f5ff" stroke="#2a2140" stroke-width="3"/>';
    s += '<text x="150" y="' + (y - 6) + '" text-anchor="middle" class="svgt">' + (hideW ? "?" : w + " " + unit) + "</text>";
    s += '<text x="' + (x + W + 8) + '" y="' + (y + H / 2 + 6) + '" class="svgt">' + (hideH ? "?" : h + " " + unit) + "</text>";
    return SVG.wrap(300 + 60, H + 40, s, "rectangle " + w + " by " + h);
  },
  // an angle of deg degrees
  angle: function (deg, label) {
    var cx = 70, cy = 130, r = 110, a = deg * Math.PI / 180;
    var x2 = cx + r * Math.cos(a), y2 = cy - r * Math.sin(a);
    var ar = 30, ax = cx + ar * Math.cos(a), ay = cy - ar * Math.sin(a);
    var s = '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + r) + '" y2="' + cy + '" stroke="#2a2140" stroke-width="4" stroke-linecap="round"/>';
    s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#2a2140" stroke-width="4" stroke-linecap="round"/>';
    if (deg === 90) s += '<path d="M' + (cx + 18) + " " + cy + " V" + (cy - 18) + " H" + cx + '" fill="none" stroke="#e8488a" stroke-width="3"/>';
    else s += '<path d="M' + (cx + ar) + " " + cy + " A" + ar + " " + ar + " 0 " + (deg > 180 ? 1 : 0) + " 0 " + ax + " " + ay + '" fill="none" stroke="#e8488a" stroke-width="3"/>';
    if (label) s += '<text x="' + (cx + 40) + '" y="' + (cy - 12) + '" class="svgt">' + label + "</text>";
    return SVG.wrap(200, deg > 90 ? 150 : 145, s, "an angle");
  },
  // two angles sharing a ray; total = a+b
  splitAngle: function (a, b, showA, showB, showTotal) {
    var cx = 40, cy = 150, r = 130;
    function ray(d) { var t = d * Math.PI / 180; return '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + r * Math.cos(t)) + '" y2="' + (cy - r * Math.sin(t)) + '" stroke="#2a2140" stroke-width="4" stroke-linecap="round"/>'; }
    function lab(d, txt, rr) { var t = d * Math.PI / 180; return '<text x="' + (cx + rr * Math.cos(t)) + '" y="' + (cy - rr * Math.sin(t) + 6) + '" class="svgt" text-anchor="middle">' + txt + "</text>"; }
    var s = ray(0) + ray(a) + ray(a + b);
    s += lab(a / 2, showA ? a + "°" : "?", 70) + lab(a + b / 2, showB ? b + "°" : "?", 70);
    if (showTotal) s += '<text x="150" y="20" class="svgt" text-anchor="middle">Whole angle: ' + (a + b) + "°</text>";
    return SVG.wrap(220, 165, s, "angle split into two parts");
  },
  // line plot: values in eighths -> x marks
  linePlot: function (counts, den, title) {
    // counts: {numerator: howMany}
    var keys = Object.keys(counts).map(Number).sort(function (x, y) { return x - y; });
    var lo = keys[0], hi = keys[keys.length - 1], span = Math.max(1, hi - lo);
    var W = 320, x0 = 30, x1 = W - 20, y = 150, s = '<line x1="' + x0 + '" y1="' + y + '" x2="' + x1 + '" y2="' + y + '" stroke="#2a2140" stroke-width="3"/>';
    for (var k = lo; k <= hi; k++) {
      var x = x0 + (k - lo) * (x1 - x0) / span;
      s += '<line x1="' + x + '" y1="' + (y - 6) + '" x2="' + x + '" y2="' + (y + 6) + '" stroke="#2a2140" stroke-width="2"/>';
      var g = gcd(k, den), lab = k % den === 0 ? String(k / den) : (k / g) + "/" + (den / g);
      s += '<text x="' + x + '" y="' + (y + 26) + '" text-anchor="middle" class="svgs">' + lab + "</text>";
      for (var m = 0; m < (counts[k] || 0); m++) s += '<text x="' + x + '" y="' + (y - 14 - m * 20) + '" text-anchor="middle" class="svgx">✕</text>';
    }
    s += '<text x="' + (W / 2) + '" y="' + (y + 48) + '" text-anchor="middle" class="svgs">' + (title || "") + "</text>";
    return SVG.wrap(W, y + 56, s, "line plot");
  },
  // generic figure by name for geometry
  fig: function (name) {
    var P = function (pts, fill) { return '<polygon points="' + pts + '" fill="' + (fill || "#fff3bf") + '" stroke="#2a2140" stroke-width="3" stroke-linejoin="round"/>'; };
    var L = function (x1, y1, x2, y2, ends) {
      var s = '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#2a2140" stroke-width="4"/>';
      (ends || []).forEach(function (e) {
        var x = e === 1 ? x1 : x2, y = e === 1 ? y1 : y2, ox = e === 1 ? x2 : x1, oy = e === 1 ? y2 : y1;
        var ang = Math.atan2(y - oy, x - ox), sz = 14;
        s += '<polygon points="' + x + "," + y + " " + (x - sz * Math.cos(ang - .45)) + "," + (y - sz * Math.sin(ang - .45)) + " " + (x - sz * Math.cos(ang + .45)) + "," + (y - sz * Math.sin(ang + .45)) + '" fill="#2a2140"/>';
      });
      return s;
    };
    var D = function (x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="6" fill="#2a2140"/>'; };
    var f = {
      point: D(100, 50),
      segment: L(30, 50, 170, 50) + D(30, 50) + D(170, 50),
      ray: L(30, 50, 180, 50, [2]) + D(30, 50),
      line: L(15, 50, 185, 50, [1, 2]),
      parallel: L(15, 30, 185, 30, [1, 2]) + L(15, 75, 185, 75, [1, 2]),
      perpendicular: L(100, 5, 100, 95, [1, 2]) + L(15, 50, 185, 50, [1, 2]) + '<path d="M100 32 H118 V50" fill="none" stroke="#e8488a" stroke-width="3"/>',
      intersecting: L(20, 15, 180, 85, [1, 2]) + L(20, 85, 180, 15, [1, 2]),
      square: P("55,10 145,10 145,95 55,95"),
      rectangle: P("25,20 175,20 175,85 25,85"),
      rhombus: P("100,5 160,50 100,95 40,50"),
      parallelogram: P("50,15 185,15 150,90 15,90"),
      trapezoid: P("60,15 140,15 185,90 15,90"),
      right_tri: P("30,95 30,10 170,95") + '<path d="M30 78 H47 V95" fill="none" stroke="#e8488a" stroke-width="3"/>',
      equilateral: P("100,8 180,95 20,95"),
      isosceles: P("100,5 150,95 50,95"),
      scalene: P("20,95 190,95 70,15"),
      obtuse_tri: P("10,90 190,90 50,40"),
      acute_tri: P("100,10 170,95 40,95"),
      pentagon: P("100,5 185,40 155,95 45,95 15,40"),
      hexagon: P("55,8 145,8 190,50 145,92 55,92 10,50")
    }[name] || "";
    return SVG.wrap(200, 100, f, name);
  }
};
