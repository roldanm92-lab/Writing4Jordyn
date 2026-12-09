// ================= UNIT 5: MEASUREMENT & DATA =================
var CONV = [
  ["feet", "inches", 12], ["yards", "feet", 3], ["meters", "centimeters", 100], ["kilometers", "meters", 1000],
  ["pounds", "ounces", 16], ["kilograms", "grams", 1000], ["gallons", "quarts", 4], ["quarts", "pints", 2], ["liters", "milliliters", 1000],
  ["hours", "minutes", 60], ["minutes", "seconds", 60], ["days", "hours", 24], ["weeks", "days", 7]
];
function convGen(list) {
  return function () {
    var c = pick(list), n = rnd(2, c[2] >= 1000 ? 9 : 12);
    if (Math.random() < .35) { var extra = rnd(1, Math.min(c[2] - 1, 11)); return num("<b>" + n + " " + c[0] + " " + extra + " " + c[1] + "</b> = how many " + c[1] + "?", n * c[2] + extra, { unit: c[1], why: "1 " + c[0].replace(/s$/, "") + " = " + fmt(c[2]) + " " + c[1] + ". " + n + " × " + fmt(c[2]) + " = " + fmt(n * c[2]) + ", plus " + extra + " = " + fmt(n * c[2] + extra) + "." }); }
    return num("<b>" + n + " " + c[0] + "</b> = how many " + c[1] + "?", n * c[2], { unit: c[1], why: "1 " + c[0].replace(/s$/, "") + " = " + fmt(c[2]) + " " + c[1] + ", so multiply: " + n + " × " + fmt(c[2]) + " = " + fmt(n * c[2]) + "." });
  };
}
G.convLength = convGen(CONV.slice(0, 4));
G.convWeight = convGen(CONV.slice(4, 9));
G.convTime = convGen(CONV.slice(9));
G.elapsed = function () {
  var h = rnd(7, 15), m = pick([0, 10, 15, 20, 30, 40, 45, 50]), add = pick([25, 35, 45, 50, 75, 90, 105, 130]);
  var start = h * 60 + m, end = start + add;
  function t(x) { var hh = Math.floor(x / 60), mm = x % 60, ap = hh >= 12 ? "p.m." : "a.m."; hh = hh % 12 || 12; return hh + ":" + (mm < 10 ? "0" : "") + mm + " " + ap; }
  return mcAuto("Soccer practice starts at <b>" + t(start) + "</b> and lasts <b>" + add + " minutes</b>. What time does it end?", t(end), [t(end + 10), t(end - 15), t(end + 60)], "Count on: " + add + " minutes after " + t(start) + " is " + t(end) + ".");
};
G.perimeter = function () {
  var w = rnd(3, 20), h = rnd(2, 15), u = pick(["cm", "m", "ft", "in"]);
  return num("What is the <b>perimeter</b> of this rectangle?", 2 * (w + h), { unit: u, pic: SVG.rect(w, h, u), why: "Perimeter = all sides added: " + w + " + " + h + " + " + w + " + " + h + " = " + 2 * (w + h) + " " + u + "." });
};
G.area = function () {
  var w = rnd(3, 15), h = rnd(2, 12), u = pick(["cm", "m", "ft", "in"]);
  return num("What is the <b>area</b> of this rectangle? (square " + u + ")", w * h, { unit: "sq " + u, pic: SVG.rect(w, h, u), why: "Area = length × width = " + w + " × " + h + " = " + w * h + " square " + u + "." });
};
G.missingSide = function () {
  var w = rnd(3, 12), h = rnd(2, 10), u = pick(["cm", "m", "ft"]);
  if (Math.random() < .5) return num("The area of this rectangle is <b>" + w * h + " square " + u + "</b>. What is the missing side?", h, { unit: u, pic: SVG.rect(w, h, u, false, true), why: "Area = length × width, so divide: " + w * h + " ÷ " + w + " = " + h + " " + u + "." });
  return num("The perimeter of this rectangle is <b>" + 2 * (w + h) + " " + u + "</b>. What is the missing side?", h, { unit: u, pic: SVG.rect(w, h, u, false, true), why: "Two long sides: " + w + " + " + w + " = " + 2 * w + ". " + 2 * (w + h) + " − " + 2 * w + " = " + 2 * h + " for the two short sides, so each is " + h + " " + u + "." });
};
G.linePlot = function () {
  var den = 8, counts = {}, keys = [];
  var lo = rnd(1, 3), hi = lo + rnd(3, 4);
  for (var k = lo; k <= hi; k++) { counts[k] = rnd(k === lo || k === hi ? 1 : 0, 4); }
  var total = 0; for (k in counts) total += counts[k];
  var most = Object.keys(counts).reduce(function (a, b) { return counts[a] >= counts[b] ? a : b; });
  var pic = SVG.linePlot(counts, den, "Length of leaves (inches)");
  var q = pick([0, 1, 2]);
  if (q === 0) return num("This line plot shows leaves Jordyn measured. How many leaves did she measure?", total, { pic: pic, why: "Count every ✕: " + total + "." });
  if (q === 1) return num("How many eighths of an inch longer is the longest leaf than the shortest leaf?", hi - lo, { pic: pic, unit: "eighths", why: hi + "/8 − " + lo + "/8 = " + (hi - lo) + "/8 inch." });
  var g = gcd(Number(most), den), lab = Number(most) / g + "/" + den / g;
  var others = Object.keys(counts).filter(function (x) { return x !== most; }).map(function (x) { var gg = gcd(Number(x), den); return Number(x) / gg + "/" + den / gg; });
  var tie = Object.keys(counts).filter(function (x) { return counts[x] === counts[most]; }).length > 1;
  if (tie) return num("This line plot shows leaves Jordyn measured. How many leaves did she measure?", total, { pic: pic, why: "Count every ✕: " + total + "." });
  return mcAuto("Which leaf length happened <b>most often</b>?", lab + " inch", others.map(function (o) { return o + " inch"; }), "The tallest stack of ✕'s is at " + lab + ".", pic);
};

section("u5", "Measurement & Data", "Converting units, time, area, perimeter, line plots", "#f59f00", "📏", [
  lesson("u5l1", "Length Conversions", "📐", [
    "Big unit → small unit: <b>multiply</b>.",
    "<b>1 foot = 12 inches.  1 yard = 3 feet.  1 meter = 100 centimeters.  1 kilometer = 1,000 meters.</b>",
    "Example: 4 feet = 4 × 12 = <b>48 inches</b>. A <b>conversion table</b> helps: 1 ft → 12 in, 2 ft → 24 in, 3 ft → 36 in…"
  ], [
    gen(G.convLength, 5),
    mc("Which is longer?", ["3 feet", "30 inches"], 0, "3 feet = 36 inches, which is more than 30 inches.")
  ]),
  lesson("u5l2", "Weight & Capacity", "⚖️", [
    "<b>Weight/mass:</b> 1 pound = 16 ounces. 1 kilogram = 1,000 grams.",
    "<b>Capacity (liquid):</b> 1 gallon = 4 quarts. 1 quart = 2 pints. 1 liter = 1,000 milliliters.",
    "Remember: bigger unit → smaller unit means <b>multiply</b>."
  ], [
    gen(G.convWeight, 5),
    mc("Which would you measure in <b>kilograms</b>?", ["A dog", "A paper clip", "A glass of water's volume"], 0)
  ]),
  lesson("u5l3", "Time & Elapsed Time", "⏰", [
    "<b>1 hour = 60 minutes. 1 minute = 60 seconds. 1 day = 24 hours. 1 week = 7 days.</b>",
    "<b>Elapsed time</b> is how much time passes. Count on in chunks: to the next hour first, then the rest.",
    "3:40 → 4:00 is 20 min, 4:00 → 4:25 is 25 min. Total: 45 minutes."
  ], [
    gen(G.convTime, 3),
    gen(G.elapsed, 3)
  ]),
  lesson("u5l4", "Perimeter", "🔲", [
    "<b>Perimeter</b> is the distance <b>around</b> a shape. Add up all the sides.",
    "Rectangle: <b>P = 2 × length + 2 × width</b>. A 6 m by 4 m rectangle: 6 + 4 + 6 + 4 = 20 m.",
    "Perimeter uses regular units (cm, ft), not square units."
  ], [
    gen(G.perimeter, 5)
  ]),
  lesson("u5l5", "Area", "🟩", [
    "<b>Area</b> is how much space is <b>inside</b> a shape, measured in <b>square units</b>.",
    "Rectangle: <b>A = length × width</b>. A 6 m by 4 m rectangle: 6 × 4 = 24 square meters.",
    "Missing side? Divide the area by the side you know: 24 ÷ 6 = 4."
  ], [
    gen(G.area, 4),
    gen(G.missingSide, 3)
  ]),
  lesson("u5l6", "Line Plots", "📈", [
    "A <b>line plot</b> uses ✕ marks above a number line to show how often each value happens.",
    "Count the ✕'s to find how many in all. The tallest stack shows the most common value.",
    "Line plots can use fractions, like eighths of an inch. Subtract fractions to compare longest and shortest."
  ], [
    gen(G.linePlot, 4)
  ]),
  lesson("u5test", "Unit 5 Challenge", "🏆", ["Show what you know about measurement and data!"], [
    gen(G.convLength, 1), gen(G.convWeight, 1), gen(G.convTime, 1), gen(G.elapsed, 1), gen(G.perimeter, 1), gen(G.area, 1), gen(G.missingSide, 1), gen(G.linePlot, 1)
  ])
]);

// ================= UNIT 6: GEOMETRY =================
G.angleType = function () {
  var deg = pick([rnd(15, 80), 90, rnd(100, 170), 180]);
  var type = deg < 90 ? "acute" : deg === 90 ? "right" : deg < 180 ? "obtuse" : "straight";
  return mc("What kind of angle is this?", ["acute", "right", "obtuse", "straight"], ["acute", "right", "obtuse", "straight"].indexOf(type),
    { acute: "Less than 90° (smaller than a square corner).", right: "Exactly 90°, a square corner.", obtuse: "More than 90° but less than 180°.", straight: "Exactly 180°, a straight line." }[type], SVG.angle(deg));
};
G.missingAngle = function () {
  var a = rnd(2, 12) * 5, b = rnd(2, 12) * 5;
  if (Math.random() < .5) return num("The whole angle is <b>" + (a + b) + "°</b>. What is the missing angle?", b, { unit: "°", pic: SVG.splitAngle(a, b, true, false, true), why: (a + b) + " − " + a + " = " + b + "°. Angles add up!" });
  return num("What is the whole angle?", a + b, { unit: "°", pic: SVG.splitAngle(a, b, true, true, false), why: a + "° + " + b + "° = " + (a + b) + "°." });
};
G.turns = function () {
  var t = pick([["1/4", 90], ["1/2", 180], ["3/4", 270], ["full", 360]]);
  return mcAuto("How many degrees is a <b>" + t[0] + " turn</b>?", t[1] + "°", ["90°", "180°", "270°", "360°", "45°"], "A full turn is 360°. A " + t[0] + " turn is " + t[1] + "°.");
};
G.straightMissing = function () {
  var a = rnd(3, 15) * 10 + pick([0, 5]);
  if (a >= 180) a = 125;
  return num("Two angles together make a <b>straight angle</b>. One is " + a + "°. What is the other?", 180 - a, { unit: "°", why: "A straight angle is 180°. 180 − " + a + " = " + (180 - a) + "°." });
};

section("u6", "Geometry", "Lines, angles, shapes, and symmetry", "#7c5cff", "📐", [
  lesson("u6l1", "Points, Lines & Rays", "✏️", [
    "A <b>point</b> is an exact spot. A <b>line segment</b> has two endpoints.",
    "A <b>ray</b> has one endpoint and goes on forever in one direction. A <b>line</b> goes on forever in both directions (arrows on both ends).",
    "Lines can be <b>intersecting</b> (they cross), <b>perpendicular</b> (cross at a right angle), or <b>parallel</b> (never meet)."
  ], [
    mc("What is this?", ["point", "line segment", "ray", "line"], 2, "One endpoint, one arrow → ray.", SVG.fig("ray")),
    mc("What is this?", ["point", "line segment", "ray", "line"], 1, "Two endpoints → line segment.", SVG.fig("segment")),
    mc("What is this?", ["line segment", "ray", "line"], 2, "Arrows on both ends → line.", SVG.fig("line")),
    mc("These lines are…", ["parallel", "perpendicular", "intersecting but not perpendicular"], 1, "They cross at a right angle (the little square).", SVG.fig("perpendicular")),
    mc("These lines are…", ["parallel", "perpendicular", "intersecting but not perpendicular"], 0, "They never meet.", SVG.fig("parallel")),
    mc("These lines are…", ["parallel", "perpendicular", "intersecting but not perpendicular"], 2, "They cross, but not at a square corner.", SVG.fig("intersecting"))
  ]),
  lesson("u6l2", "Kinds of Angles", "📐", [
    "An <b>angle</b> is made by two rays with the same endpoint (the <b>vertex</b>).",
    "<b>Acute:</b> less than 90°. <b>Right:</b> exactly 90° (a square corner). <b>Obtuse:</b> between 90° and 180°. <b>Straight:</b> exactly 180°.",
    "Use the corner of a paper as a right-angle checker!"
  ], [
    gen(G.angleType, 6)
  ]),
  lesson("u6l3", "Measuring & Adding Angles", "🧭", [
    "Angles are measured in <b>degrees (°)</b> with a protractor. A full circle is <b>360°</b>.",
    "¼ turn = 90°, ½ turn = 180°, ¾ turn = 270°.",
    "Angles <b>add</b>: if an angle is split into 30° and 45°, the whole angle is 75°. Missing part? Subtract!"
  ], [
    gen(G.turns, 2),
    gen(G.missingAngle, 3),
    gen(G.straightMissing, 2)
  ]),
  lesson("u6l4", "Triangles", "🔺", [
    "Sort triangles by <b>angles</b>: <b>right</b> (one 90° angle), <b>acute</b> (all angles less than 90°), <b>obtuse</b> (one angle more than 90°).",
    "Sort by <b>sides</b>: <b>equilateral</b> (all 3 sides equal), <b>isosceles</b> (2 sides equal), <b>scalene</b> (no sides equal).",
    "A triangle's three angles always add to <b>180°</b>."
  ], [
    mc("What kind of triangle is this?", ["right", "acute", "obtuse"], 0, "It has a square corner.", SVG.fig("right_tri")),
    mc("What kind of triangle is this?", ["right", "acute", "obtuse"], 2, "One angle is wider than a square corner.", SVG.fig("obtuse_tri")),
    mc("A triangle with all three sides the same length is…", ["scalene", "isosceles", "equilateral"], 2),
    mc("A triangle with no equal sides is…", ["scalene", "isosceles", "equilateral"], 0),
    mc("Can a triangle have two right angles?", ["Yes", "No"], 1, "Two right angles are already 180°, leaving nothing for the third angle.")
  ]),
  lesson("u6l5", "Quadrilaterals", "🟦", [
    "A <b>quadrilateral</b> has 4 sides and 4 angles.",
    "<b>Parallelogram:</b> 2 pairs of parallel sides. <b>Rectangle:</b> parallelogram with 4 right angles. <b>Rhombus:</b> parallelogram with 4 equal sides. <b>Square:</b> 4 equal sides AND 4 right angles. <b>Trapezoid:</b> exactly 1 pair of parallel sides.",
    "A square is a special rectangle AND a special rhombus!"
  ], [
    mc("What is this shape?", ["trapezoid", "rhombus", "rectangle", "square"], 0, "Only one pair of parallel sides (top and bottom).", SVG.fig("trapezoid")),
    mc("What is this shape?", ["trapezoid", "rhombus", "rectangle", "square"], 1, "4 equal sides, but no right angles.", SVG.fig("rhombus")),
    mc("What is this shape?", ["parallelogram", "trapezoid", "square", "pentagon"], 0, "Two pairs of parallel sides, slanted, no right angles.", SVG.fig("parallelogram")),
    sort("Does the shape always have 4 right angles?", ["Always", "Not always"], [["square", 0], ["rectangle", 0], ["rhombus", 1], ["trapezoid", 1], ["parallelogram", 1]]),
    mc("Which statement is true?", ["Every rectangle is a square", "Every square is a rectangle", "A trapezoid has 2 pairs of parallel sides"], 1, "A square has 4 right angles, so it's a rectangle too.")
  ]),
  lesson("u6l6", "Lines of Symmetry", "🦋", [
    "A <b>line of symmetry</b> folds a shape into two matching halves.",
    "Some shapes have many: a square has <b>4</b>, a rectangle has <b>2</b>, an equilateral triangle has <b>3</b>, a circle has infinitely many!",
    "Some have none, like the letter F or a scalene triangle."
  ], [
    mcAuto("How many lines of symmetry does a <b>square</b> have?", "4", ["2", "1", "0"], "Up-down, side-to-side, and both diagonals.", SVG.fig("square")),
    mcAuto("How many lines of symmetry does this <b>rectangle</b> have?", "2", ["4", "1", "0"], "Only up-down and side-to-side. The diagonals don't fold evenly.", SVG.fig("rectangle")),
    mcAuto("How many lines of symmetry does an <b>equilateral triangle</b> have?", "3", ["1", "2", "0"], "One from each corner to the middle of the opposite side.", SVG.fig("equilateral")),
    sort("Does the letter have a line of symmetry?", ["Yes", "No"], [["A", 0], ["F", 1], ["H", 0], ["J", 1], ["M", 0], ["R", 1], ["O", 0], ["G", 1]])
  ]),
  lesson("u6test", "Unit 6 Challenge", "🏆", ["Show what you know about geometry!"], [
    mc("What is this?", ["line segment", "ray", "line"], 1, "One endpoint and one arrow.", SVG.fig("ray")),
    gen(G.angleType, 2), gen(G.missingAngle, 1), gen(G.straightMissing, 1), gen(G.turns, 1),
    mc("Which shape has exactly one pair of parallel sides?", ["square", "trapezoid", "rectangle", "rhombus"], 1),
    mc("How many lines of symmetry does a rectangle (not a square) have?", ["1", "2", "4"], 1),
    mc("What kind of triangle is this?", ["right", "acute", "obtuse"], 0, "It has a square corner.", SVG.fig("right_tri"))
  ])
]);
