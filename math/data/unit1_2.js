// Generators shared by lessons and unit challenges.
var G = {};

// ================= UNIT 1: PLACE VALUE =================
G.digitValue = function () {
  var n = rnd(100000, 999999), p = rnd(0, 5);
  var d = Math.floor(n / Math.pow(10, p)) % 10;
  if (d === 0) return G.digitValue();
  var s = String(n), idx = s.length - 1 - p;
  var shown = fmt(n).replace(/\d/g, function (c, i) { return c; });
  // underline the digit
  var digits = 0, html = "";
  var f = fmt(n);
  for (var i = f.length - 1; i >= 0; i--) {
    var ch = f[i];
    if (/\d/.test(ch)) { html = (digits === p ? '<u class="hl">' + ch + "</u>" : ch) + html; digits++; }
    else html = ch + html;
  }
  var val = d * Math.pow(10, p);
  return mcAuto("What is the value of the underlined digit in <b>" + html + "</b>?", fmt(val),
    [fmt(d), fmt(val * 10), fmt(val / 10 >= 1 ? val / 10 : val * 100)],
    "The " + d + " is in the <b>" + PLACES[p] + "</b> place, so it means " + d + " × " + fmt(Math.pow(10, p)) + " = " + fmt(val) + ".");
};
G.placeName = function () {
  var n = rnd(100000, 999999), p = rnd(0, 5);
  var d = Math.floor(n / Math.pow(10, p)) % 10;
  if (d === 0) return G.placeName();
  var f = fmt(n), html = "", digits = 0;
  for (var i = f.length - 1; i >= 0; i--) { var ch = f[i]; if (/\d/.test(ch)) { html = (digits === p ? '<u class="hl">' + ch + "</u>" : ch) + html; digits++; } else html = ch + html; }
  return mcAuto("What place is the underlined digit in? <b>" + html + "</b>", PLACES[p], shuffled(PLACES.slice(0, 6).filter(function (x) { return x !== PLACES[p]; })), "Count from the right: ones, tens, hundreds, thousands, ten thousands, hundred thousands.");
};
G.expandedToStandard = function () {
  var n = rnd(10000, 999999), s = String(n), parts = [];
  for (var i = 0; i < s.length; i++) if (s[i] !== "0") parts.push(fmt(Number(s[i]) * Math.pow(10, s.length - 1 - i)));
  return num("Write this number in standard form:<br><b>" + parts.join(" + ") + "</b>", n, { why: "Put each digit in its place: " + fmt(n) + "." });
};
G.standardToExpanded = function () {
  var n = rnd(1000, 99999), s = String(n), parts = [];
  for (var i = 0; i < s.length; i++) if (s[i] !== "0") parts.push(fmt(Number(s[i]) * Math.pow(10, s.length - 1 - i)));
  var right = parts.join(" + ");
  var wrong1 = s.split("").filter(function (c) { return c !== "0"; }).join(" + ");
  var wrong2 = parts.slice(0, -1).concat([fmt(Number(s[s.length - 1]) * 10)]).join(" + ");
  var wrong3 = parts.map(function (x, i) { return i === 0 ? fmt(Number(x.replace(/,/g, "")) / 10) : x; }).join(" + ");
  return mcAuto("Which is the expanded form of <b>" + fmt(n) + "</b>?", right, [wrong1, wrong2, wrong3], "Expanded form shows the value of each digit added together.");
};
G.compare = function () {
  var a = rnd(10000, 999999), b;
  var mode = rnd(0, 2);
  if (mode === 0) b = a; else if (mode === 1) { var p = Math.pow(10, rnd(1, 4)); b = a + (Math.random() < .5 ? p : -p); } else b = rnd(10000, 999999);
  var sym = a > b ? "&gt;" : a < b ? "&lt;" : "=";
  return mc("Which symbol makes this true?<br><b>" + fmt(a) + " ___ " + fmt(b) + "</b>", ["&gt;", "&lt;", "="], ["&gt;", "&lt;", "="].indexOf(sym),
    a === b ? "They are exactly the same number." : "Compare digits from the left. The first place where they differ decides it. " + fmt(Math.max(a, b)) + " is greater.");
};
G.round = function () {
  var p = pick([1, 2, 3, 4]), n = rnd(1000, 999999);
  var unit = Math.pow(10, p), r = Math.round(n / unit) * unit;
  var name = { 1: "ten", 2: "hundred", 3: "thousand", 4: "ten thousand" }[p];
  var look = Math.floor(n / (unit / 10)) % 10;
  return num("Round <b>" + fmt(n) + "</b> to the nearest <b>" + name + "</b>.", r, { why: "Look at the digit to the right of the " + name + "s place: it's " + look + ". " + (look >= 5 ? "5 or more → round up" : "4 or less → round down") + ", so the answer is " + fmt(r) + "." });
};
G.add = function () {
  var a = rnd(1000, 99999), b = rnd(1000, 99999);
  return num("Add:<br><b class='big-eq'>" + fmt(a) + " + " + fmt(b) + "</b>", a + b, { why: "Line up the places and add from the ones, regrouping (carrying) when a column is 10 or more. " + fmt(a) + " + " + fmt(b) + " = " + fmt(a + b) + "." });
};
G.subtract = function () {
  var a = rnd(10000, 99999), b = rnd(1000, a - 1);
  if (Math.random() < .35) a = pick([10000, 20000, 30000, 40000, 50000, 60000, 70000, 80000, 90000, 100000]) + pick([0, 0, 3, 40]), b = rnd(1000, a - 1); // across zeros
  return num("Subtract:<br><b class='big-eq'>" + fmt(a) + " − " + fmt(b) + "</b>", a - b, { why: "Start at the ones and regroup (borrow) when the top digit is smaller. Check by adding: " + fmt(a - b) + " + " + fmt(b) + " = " + fmt(a) + "." });
};
G.addWord = function () {
  var t = pick([
    function () { var a = rnd(12000, 48000), b = rnd(5000, 30000); return num("A stadium sold " + fmt(a) + " tickets on Saturday and " + fmt(b) + " on Sunday. How many tickets were sold in all?", a + b, { why: fmt(a) + " + " + fmt(b) + " = " + fmt(a + b) + " tickets." }); },
    function () { var a = rnd(20000, 90000), b = rnd(3000, a - 5000); return num("A library has " + fmt(a) + " books. It lends out " + fmt(b) + ". How many books are still on the shelves?", a - b, { why: fmt(a) + " − " + fmt(b) + " = " + fmt(a - b) + " books." }); },
    function () { var a = rnd(1500, 5000), b = rnd(a + 200, 9000); return num("Mount A is " + fmt(a) + " feet tall. Mount B is " + fmt(b) + " feet tall. How much taller is Mount B?", b - a, { unit: "feet", why: "“How much taller” means subtract: " + fmt(b) + " − " + fmt(a) + " = " + fmt(b - a) + " feet." }); }
  ]);
  return t();
};

section("u1", "Place Value", "Big numbers, comparing, rounding, adding & subtracting", "#3d7bfd", "🔢", [
  lesson("u1l1", "Place Value to a Million", "🏠", [
    "Every digit has a <b>place</b>, and its place tells its <b>value</b>.",
    "Places from right to left: <b>ones, tens, hundreds, thousands, ten thousands, hundred thousands, millions</b>. Commas separate groups of three: 4<b>,</b>582<b>,</b>917.",
    "Each place is worth <b>10 times</b> the place to its right. In 7<u>3</u>5,000 the 3 is in the ten-thousands place, so it is worth 30,000."
  ], [
    mc("In 482,105, which digit is in the thousands place?", ["4", "8", "2", "1"], 2, "From the right: 5 ones, 0 tens, 1 hundred, <b>2 thousands</b>."),
    gen(G.placeName, 2),
    gen(G.digitValue, 4),
    mc("How many times greater is the 6 in 600 than the 6 in 60?", ["6 times", "10 times", "100 times"], 1, "Each place is 10 times the place to its right.")
  ]),
  lesson("u1l2", "Read & Write Big Numbers", "✍️", [
    "Numbers can be written three ways:",
    "<b>Standard form:</b> 305,742. <b>Expanded form:</b> 300,000 + 5,000 + 700 + 40 + 2. <b>Word form:</b> three hundred five thousand, seven hundred forty-two.",
    "Zeros don't show up in expanded form. They just hold a place!"
  ], [
    mc("Which is <b>forty-two thousand, six hundred nine</b>?", ["42,690", "42,609", "4,269", "420,609"], 1, "42 thousands, 6 hundreds, 0 tens, 9 ones → 42,609."),
    gen(G.expandedToStandard, 3),
    gen(G.standardToExpanded, 3)
  ]),
  lesson("u1l3", "Compare & Order Numbers", "⚖️", [
    "Use <b>&gt;</b> (greater than), <b>&lt;</b> (less than), or <b>=</b>. The open mouth always eats the bigger number!",
    "To compare, line up the places. Start at the <b>left</b> and find the first place where the digits are different.",
    "More digits (with no leading zeros) means a bigger number: 100,000 &gt; 99,999."
  ], [
    gen(G.compare, 4),
    order("Put these numbers in order from <b>least</b> to <b>greatest</b>.", ["45,099", "45,190", "45,901", "54,019"], "All start with 4 or 5 ten thousands. Then compare the hundreds place."),
    mc("Which number is greatest?", ["98,765", "123,456", "99,999", "120,000"], 1, "123,456 has the most hundred thousands (1) and beats 120,000 in the ten thousands place.")
  ]),
  lesson("u1l4", "Rounding", "🎯", [
    "Rounding gives a <b>close, easy</b> number.",
    "1) Find the place you're rounding to. 2) Look at the digit just to its <b>right</b>. 3) If it's <b>5 or more</b>, round up. If it's <b>4 or less</b>, keep the digit the same. 4) Change every digit after it to 0.",
    "Example: round 46,<b>7</b>21 to the nearest thousand → look at 7 → round up → <b>47,000</b>."
  ], [
    gen(G.round, 5),
    mc("Which number rounds to 5,000 when rounded to the nearest thousand?", ["4,499", "5,620", "4,501", "5,500"], 2, "4,501 → the hundreds digit is 5, so round up to 5,000.")
  ]),
  lesson("u1l5", "Adding Big Numbers", "➕", [
    "Line up the numbers by place value: ones under ones, tens under tens.",
    "Add from the <b>right</b> (ones) to the left. If a column adds to 10 or more, write the ones digit and <b>regroup</b> (carry) the 1 to the next column.",
    "Check: estimate first by rounding. 38,912 + 24,377 ≈ 39,000 + 24,000 = 63,000. Your answer should be close!"
  ], [
    gen(G.add, 4),
    gen(function () { var a = rnd(10000, 60000), b = rnd(10000, 30000); return mcAuto("Which is the best <b>estimate</b> for " + fmt(a) + " + " + fmt(b) + "?", fmt(Math.round(a / 1000) * 1000 + Math.round(b / 1000) * 1000), [fmt(Math.round(a / 1000) * 1000 + Math.round(b / 1000) * 1000 + 10000), fmt(Math.round(a / 1000) * 1000 - Math.round(b / 1000) * 1000), fmt(Math.round(a / 100) * 1000)], "Round each number to the nearest thousand, then add."); }, 1),
    gen(function () { return G.addWord(); }, 2)
  ]),
  lesson("u1l6", "Subtracting Big Numbers", "➖", [
    "Line up the places and subtract from the <b>right</b>.",
    "If the top digit is smaller, <b>regroup</b>: borrow 1 from the next place to the left (it becomes 10 in your place).",
    "Subtracting across zeros: in 40,000 − 1,236, regroup 40,000 as 39,99<b>10</b>. Check by adding your answer back!"
  ], [
    gen(G.subtract, 5),
    gen(function () { return G.addWord(); }, 2)
  ]),
  lesson("u1test", "Unit 1 Challenge", "🏆", ["Show what you know about place value!"], [
    gen(G.digitValue, 2), gen(G.expandedToStandard, 1), gen(G.compare, 2), gen(G.round, 2), gen(G.add, 1), gen(G.subtract, 1), gen(G.addWord, 1)
  ])
]);

// ================= UNIT 2: MULTIPLY & DIVIDE =================
G.timesAs = function () {
  var t = pick([
    function () { var a = rnd(3, 12), k = rnd(2, 9); return num("Mia has " + a + " stickers. Leo has " + k + " times as many. How many stickers does Leo have?", a * k, { why: k + " times as many means multiply: " + a + " × " + k + " = " + a * k + "." }); },
    function () { var a = rnd(3, 9), k = rnd(2, 9); return num("A tree is " + a * k + " feet tall. A bush is " + a + " feet tall. The tree is how many times as tall as the bush?", k, { why: "Divide: " + a * k + " ÷ " + a + " = " + k + "." }); },
    function () { var a = rnd(2, 9), k = rnd(3, 8); return num("A red ribbon is " + a * k + " inches long. That is " + k + " times as long as a blue ribbon. How long is the blue ribbon?", a, { unit: "inches", why: a * k + " ÷ " + k + " = " + a + " inches." }); }
  ]);
  return t();
};
G.isFactor = function () {
  var b = rnd(12, 60), a = rnd(2, 12), yes = b % a === 0;
  if (Math.random() < .5) { b = a * rnd(2, 9); yes = true; }
  return mc("Is <b>" + a + "</b> a factor of <b>" + b + "</b>?", ["Yes", "No"], yes ? 0 : 1, yes ? a + " × " + (b / a) + " = " + b + ", so yes!" : b + " ÷ " + a + " has a remainder, so no.");
};
G.factorCount = function () {
  var n = pick([12, 16, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48]);
  var f = []; for (var i = 1; i <= n; i++) if (n % i === 0) f.push(i);
  return num("How many factors does <b>" + n + "</b> have?", f.length, { why: "The factors of " + n + " are " + f.join(", ") + ". That's " + f.length + " factors." });
};
G.multiple = function () {
  var a = rnd(3, 9), m = a * rnd(3, 9);
  return mcAuto("Which number is a <b>multiple of " + a + "</b>?", String(m), [String(m + 1), String(m - 1), String(m + a - 1 === m ? m + 2 : m + a - 1)], m + " = " + a + " × " + (m / a) + ".");
};
G.mult1 = function () {
  var a = rnd(Math.random() < .5 ? 100 : 1000, Math.random() < .5 ? 999 : 4999), b = rnd(3, 9);
  var s = String(a), parts = [];
  for (var i = 0; i < s.length; i++) if (s[i] !== "0") parts.push(Number(s[i]) * Math.pow(10, s.length - 1 - i));
  return num("Multiply:<br><b class='big-eq'>" + fmt(a) + " × " + b + "</b>", a * b, { why: "Break it apart: " + parts.map(function (p) { return fmt(p) + " × " + b + " = " + fmt(p * b); }).join("; ") + ". Add them up: " + fmt(a * b) + "." });
};
G.mult2 = function () {
  var a = rnd(12, 99), b = rnd(11, 99);
  var bt = Math.floor(b / 10) * 10, bo = b % 10;
  return num("Multiply:<br><b class='big-eq'>" + a + " × " + b + "</b>", a * b, { why: a + " × " + bt + " = " + fmt(a * bt) + (bo ? ", and " + a + " × " + bo + " = " + fmt(a * bo) : "") + ". Add: " + fmt(a * b) + "." });
};
G.multTens = function () {
  var a = rnd(2, 9), b = pick([10, 100, 1000]), c = rnd(2, 9) * pick([10, 100]);
  if (Math.random() < .5) return num("Use a pattern:<br><b class='big-eq'>" + a + " × " + fmt(b) + "</b>", a * b, { why: "Multiply " + a + " × 1, then add the zeros: " + fmt(a * b) + "." });
  return num("Use a pattern:<br><b class='big-eq'>" + a + " × " + fmt(c) + "</b>", a * c, { why: a + " × " + (c / Math.pow(10, String(c).length - 1)) + " = " + (a * c / Math.pow(10, String(c).length - 1)) + ", then add the zeros: " + fmt(a * c) + "." });
};
G.divide = function () {
  var d = rnd(2, 9), q = rnd(12, Math.random() < .5 ? 99 : 999), r = rnd(0, d - 1);
  var n = d * q + r;
  return num("Divide:<br><b class='big-eq'>" + fmt(n) + " ÷ " + d + "</b>", [q, r], { labels: ["Quotient", "Remainder"], why: d + " × " + q + " = " + fmt(d * q) + ", and " + fmt(n) + " − " + fmt(d * q) + " = " + r + " left over. So the answer is " + q + " R" + r + "." });
};
G.divWord = function () {
  var t = pick([
    function () { var per = rnd(4, 8), q = rnd(4, 12), r = rnd(1, per - 1), n = per * q + r; return num(n + " students are going on a field trip. Each van holds " + per + " students. How many vans are needed so everyone can go?", q + 1, { unit: "vans", why: n + " ÷ " + per + " = " + q + " R" + r + ". The " + r + " leftover students still need a van, so round up to " + (q + 1) + "." }); },
    function () { var per = rnd(3, 9), q = rnd(5, 15), r = rnd(1, per - 1), n = per * q + r; return num("A baker has " + n + " cupcakes. She puts " + per + " in each box. How many boxes can she fill completely?", q, { unit: "boxes", why: n + " ÷ " + per + " = " + q + " R" + r + ". Only " + q + " boxes are full." }); },
    function () { var per = rnd(3, 9), q = rnd(5, 15), r = rnd(1, per - 1), n = per * q + r; return num(n + " stickers are shared equally by " + per + " friends. How many stickers are left over?", r, { why: n + " ÷ " + per + " = " + q + " R" + r + ". The remainder is " + r + "." }); },
    function () { var a = rnd(3, 8), p = rnd(4, 9), c = rnd(5, a * p - 2); return num("Sam buys " + a + " packs of cards with " + p + " cards each. He gives away " + c + " cards. How many cards does he have now?", a * p - c, { why: "Step 1: " + a + " × " + p + " = " + a * p + " cards. Step 2: " + a * p + " − " + c + " = " + (a * p - c) + " cards." }); }
  ]);
  return t();
};
G.pattern = function () {
  var start = rnd(1, 20), step = rnd(3, 12), mul = Math.random() < .3;
  var seq = [start];
  for (var i = 1; i < 5; i++) seq.push(mul ? seq[i - 1] * 2 : seq[i - 1] + step);
  return num("What comes next?<br><b class='big-eq'>" + seq.slice(0, 4).join(", ") + ", ___</b>", seq[4], { why: mul ? "The rule is “multiply by 2”: " + seq[3] + " × 2 = " + seq[4] + "." : "The rule is “add " + step + "”: " + seq[3] + " + " + step + " = " + seq[4] + "." });
};

section("u2", "Multiply & Divide", "Factors, multiplying big numbers, dividing with remainders", "#12a5a0", "✖️", [
  lesson("u2l1", "Times as Many", "🔁", [
    "<b>“Times as many”</b> compares two amounts by multiplying.",
    "If Ava has 4 shells and Ben has <b>3 times as many</b>, Ben has 4 × 3 = <b>12</b> shells.",
    "To find <b>how many times</b> bigger, divide: 12 ÷ 4 = 3. Don't mix it up with “how many <i>more</i>” (that's subtraction: 12 − 4 = 8)."
  ], [
    gen(G.timesAs, 4),
    mc("“28 is 4 times as many as 7.” Which equation matches?", ["28 = 4 × 7", "28 = 4 + 7", "28 = 7 − 4"], 0)
  ]),
  lesson("u2l2", "Factors & Multiples", "🧩", [
    "<b>Factors</b> are numbers you multiply to get a product. Factors of 12: <b>1, 2, 3, 4, 6, 12</b> (1×12, 2×6, 3×4).",
    "A <b>multiple</b> is the product of a number and a counting number. Multiples of 4: <b>4, 8, 12, 16, 20…</b> (skip count!)",
    "Tip: find factors in pairs. Stop when the pairs start to repeat."
  ], [
    gen(G.isFactor, 3),
    gen(G.factorCount, 1),
    gen(G.multiple, 2)
  ]),
  lesson("u2l3", "Prime & Composite", "🔐", [
    "A <b>prime</b> number has exactly <b>two</b> factors: 1 and itself. Examples: 2, 3, 5, 7, 11, 13.",
    "A <b>composite</b> number has <b>more than two</b> factors. Examples: 4, 6, 9, 12.",
    "<b>1</b> is neither prime nor composite: it has only one factor. And 2 is the only even prime!"
  ], [
    sort("Prime or composite?", ["Prime", "Composite"], [["7", 0], ["9", 1], ["13", 0], ["21", 1], ["29", 0], ["35", 1], ["2", 0], ["51", 1]], "51 = 3 × 17, so it's composite, even though it looks prime!"),
    mc("Which number is prime?", ["15", "27", "31", "49"], 2, "31's only factors are 1 and 31."),
    mc("Why is 1 not a prime number?", ["It's odd", "It has only one factor", "It's too small"], 1)
  ]),
  lesson("u2l4", "Multiply by 1 Digit", "🧮", [
    "Use <b>place value</b> to break the big number apart, multiply each part, then add.",
    "3,214 × 4 = (3,000 × 4) + (200 × 4) + (10 × 4) + (4 × 4) = 12,000 + 800 + 40 + 16 = <b>12,856</b>.",
    "Patterns help: 6 × 4 = 24, so 6 × 40 = 240 and 6 × 400 = 2,400."
  ], [
    gen(G.multTens, 2),
    gen(G.mult1, 4)
  ]),
  lesson("u2l5", "Multiply 2 Digits by 2 Digits", "🔲", [
    "Break one number into tens and ones, multiply each part, then add.",
    "34 × 26: 34 × 20 = 680 and 34 × 6 = 204. Then 680 + 204 = <b>884</b>.",
    "An <b>area model</b> works too: draw a box, split it into parts (30 + 4) and (20 + 6), multiply each small box, and add all four."
  ], [
    gen(G.mult2, 5),
    gen(function () { var r = rnd(12, 25), s = rnd(12, 30); return num("A theater has " + r + " rows with " + s + " seats in each row. How many seats are there?", r * s, { unit: "seats", why: r + " × " + s + " = " + r * s + "." }); }, 1)
  ]),
  lesson("u2l6", "Divide with Remainders", "➗", [
    "Division splits a number into equal groups. The answer is the <b>quotient</b>. What's left over is the <b>remainder</b>.",
    "Steps for long division: <b>Divide, Multiply, Subtract, Bring down</b>. Repeat! (Does McDonald's Sell Burgers?)",
    "47 ÷ 5 = 9 <b>R2</b> because 5 × 9 = 45 and 47 − 45 = 2. The remainder must be <b>smaller</b> than the divisor."
  ], [
    gen(function () { var d = rnd(2, 9), q = rnd(2, 9) * pick([10, 100]); return num("Use a pattern:<br><b class='big-eq'>" + fmt(d * q) + " ÷ " + d + "</b>", q, { why: d + " × " + q + " = " + fmt(d * q) + "." }); }, 2),
    gen(G.divide, 4)
  ]),
  lesson("u2l7", "Word Problems & Remainders", "🚐", [
    "In word problems, think about what the <b>remainder</b> means:",
    "<b>Round up</b> when everyone needs a spot (extra van for leftover kids). <b>Drop it</b> when only full groups count (full boxes). <b>The answer is the remainder</b> when it asks what's left over.",
    "For multi-step problems, figure out what to do first, then next. Write an equation for each step."
  ], [
    gen(G.divWord, 5)
  ]),
  lesson("u2l8", "Number Patterns", "🔮", [
    "A <b>pattern</b> follows a <b>rule</b>. Find the rule by looking at how each number changes.",
    "3, 7, 11, 15… The rule is <b>add 4</b>, so next is 19.",
    "Look for other features too: in “add 4” starting at 3, every number is odd!"
  ], [
    gen(G.pattern, 4),
    mc("The rule is “add 5,” starting at 10. Which is true about every number in the pattern?", ["They are all odd", "They all end in 0 or 5", "They are all even"], 1, "10, 15, 20, 25… end in 0 or 5.")
  ]),
  lesson("u2test", "Unit 2 Challenge", "🏆", ["Show what you know about multiplying and dividing!"], [
    gen(G.timesAs, 1), gen(G.isFactor, 1), gen(G.mult1, 2), gen(G.mult2, 2), gen(G.divide, 2), gen(G.divWord, 1), gen(G.pattern, 1)
  ])
]);
