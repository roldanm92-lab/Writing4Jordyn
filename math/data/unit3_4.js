// ================= UNIT 3: FRACTIONS =================
var DENS = [2, 3, 4, 5, 6, 8, 10, 12];
G.equiv = function () {
  var d = pick([2, 3, 4, 5, 6]), n = rnd(1, d - 1), k = rnd(2, 5);
  if (Math.random() < .5)
    return num("Fill in the missing number:<br><b class='big-eq'>" + F(n, d) + " = " + F("?", d * k) + "</b>", n * k, { pic: SVG.bar(n, d) + SVG.bar(n * k, d * k), why: "The bottom was multiplied by " + k + " (" + d + " × " + k + " = " + d * k + "), so multiply the top by " + k + " too: " + n + " × " + k + " = " + n * k + "." });
  return num("Fill in the missing number:<br><b class='big-eq'>" + F(n * k, d * k) + " = " + F("?", d) + "</b>", n, { pic: SVG.bar(n * k, d * k) + SVG.bar(n, d), why: "Divide the top and bottom by " + k + ": " + n * k + " ÷ " + k + " = " + n + "." });
};
G.equivPick = function () {
  var d = pick([2, 3, 4, 5]), n = rnd(1, d - 1), k = rnd(2, 4);
  var right = n * k + "/" + d * k;
  var w = [(n + k) + "/" + (d + k), (n * k + 1) + "/" + d * k, n + "/" + d * k];
  var q = mcAuto("Which fraction is equivalent to <b>" + n + "/" + d + "</b>?", right, w, "Multiply the top and bottom by the same number: " + n + "×" + k + " / " + d + "×" + k + " = " + right + ".", SVG.bar(n, d));
  return q;
};
G.compareFrac = function () {
  var a, b, c, d;
  var mode = rnd(0, 2);
  if (mode === 0) { b = d = pick(DENS); a = rnd(1, b - 1); c = rnd(1, b - 1); }           // same denominator
  else if (mode === 1) { a = c = rnd(1, 3); b = pick([4, 5, 6, 8]); do { d = pick([3, 4, 5, 6, 8, 10]); } while (d === b || d <= c || b <= a); } // same numerator
  else { b = pick([3, 4, 6, 8]); d = pick([5, 10, 12].concat([b * 2])); a = rnd(1, b - 1); c = rnd(1, d - 1); }
  var L = a / b, R = c / d, sym = Math.abs(L - R) < 1e-9 ? "=" : L > R ? "&gt;" : "&lt;";
  var why = mode === 0 ? "Same-size pieces, so the one with more pieces is bigger." : mode === 1 ? "Same number of pieces, but smaller denominators mean bigger pieces." : "Change them to the same denominator, or compare each to " + F(1, 2) + ".";
  return mc("Which symbol makes this true?<br><b class='big-eq'>" + F(a, b) + " ___ " + F(c, d) + "</b>", ["&gt;", "&lt;", "="], ["&gt;", "&lt;", "="].indexOf(sym), why + " " + a + "/" + b + " " + sym + " " + c + "/" + d + ".", SVG.bar(a, b) + SVG.bar(c, d, "#4dabf7"));
};
G.addFrac = function () {
  var d = pick([4, 5, 6, 8, 10, 12]), a = rnd(1, d - 2), b = rnd(1, d - a - 1);
  if (Math.random() < .45) { var big = rnd(a + 1, d - 1); return num("Subtract:<br><b class='big-eq'>" + F(big, d) + " − " + F(a, d) + " = " + F("?", d) + "</b>", big - a, { why: "Same denominator, so just subtract the tops: " + big + " − " + a + " = " + (big - a) + ". The answer is " + (big - a) + "/" + d + "." }); }
  return num("Add:<br><b class='big-eq'>" + F(a, d) + " + " + F(b, d) + " = " + F("?", d) + "</b>", a + b, { pic: SVG.bar(a + b, d), why: "Add the tops, keep the bottom: " + a + " + " + b + " = " + (a + b) + ". So it's " + (a + b) + "/" + d + "." });
};
G.decompose = function () {
  var d = pick([4, 5, 6, 8]), n = rnd(3, d - 1), x = rnd(1, n - 1);
  return num("Break it apart:<br><b class='big-eq'>" + F(n, d) + " = " + F(x, d) + " + " + F("?", d) + "</b>", n - x, { why: x + " + " + (n - x) + " = " + n + "." });
};
G.mixedToImproper = function () {
  var d = pick([2, 3, 4, 5, 6, 8]), w = rnd(1, 4), n = rnd(1, d - 1);
  return num("Write as an improper fraction:<br><b class='big-eq'>" + M(w, n, d) + " = " + F("?", d) + "</b>", w * d + n, { pic: SVG.bars(w * d + n, d), why: w + " wholes = " + w * d + "/" + d + ". Add " + n + " more: " + w * d + " + " + n + " = " + (w * d + n) + "." });
};
G.improperToMixed = function () {
  var d = pick([2, 3, 4, 5, 6, 8]), w = rnd(1, 4), n = rnd(1, d - 1), t = w * d + n;
  return num("Write <b>" + F(t, d) + "</b> as a mixed number.", w + " " + n + "/" + d, { frac: true, pic: SVG.bars(t, d), why: t + " ÷ " + d + " = " + w + " R" + n + ". That's " + w + " wholes and " + n + "/" + d + " left: " + w + " " + n + "/" + d + "." });
};
G.addMixed = function () {
  var d = pick([3, 4, 5, 6, 8]), w1 = rnd(1, 5), w2 = rnd(1, 4), n1 = rnd(1, d - 1), n2 = rnd(1, d - 1);
  var tot = (w1 + w2) * d + n1 + n2, W = Math.floor(tot / d), N = tot % d;
  var ans = N ? W + " " + N + "/" + d : String(W);
  return num("Add. Write your answer as a mixed number (like 3 1/4).<br><b class='big-eq'>" + M(w1, n1, d) + " + " + M(w2, n2, d) + "</b>", ans, { frac: true, why: "Wholes: " + w1 + " + " + w2 + " = " + (w1 + w2) + ". Parts: " + n1 + "/" + d + " + " + n2 + "/" + d + " = " + (n1 + n2) + "/" + d + (n1 + n2 >= d ? " (that's 1 whole" + (N ? " and " + N + "/" + d : "") + ")" : "") + ". Total: " + ans + "." });
};
G.fracTimesWhole = function () {
  var d = pick([3, 4, 5, 6, 8, 10]), n = rnd(1, d - 1), w = rnd(2, 6);
  return num("Multiply:<br><b class='big-eq'>" + w + " × " + F(n, d) + " = " + F("?", d) + "</b>", w * n, { pic: SVG.bars(w * n, d), why: w + " groups of " + n + "/" + d + " → multiply the top: " + w + " × " + n + " = " + w * n + ". So it's " + w * n + "/" + d + "." });
};
G.fracWord = function () {
  var t = pick([
    function () { var d = 8, a = rnd(1, 4), b = rnd(1, 3); return num("Lily ate " + a + "/8 of a pizza. Her brother ate " + b + "/8. How many eighths did they eat in all?", a + b, { unit: "eighths", why: a + "/8 + " + b + "/8 = " + (a + b) + "/8." }); },
    function () { var n = rnd(1, 3), w = rnd(3, 6); return num("Each smoothie uses " + n + "/4 cup of yogurt. How many fourths of a cup are needed for " + w + " smoothies?", n * w, { unit: "fourths", why: w + " × " + n + "/4 = " + n * w + "/4 cup." }); },
    function () { var d = pick([6, 10, 12]), a = rnd(d - 4, d - 1), b = rnd(1, a - 1); return num("A ribbon is " + a + "/" + d + " yard long. Ava cuts off " + b + "/" + d + " yard. How many " + d + "ths of a yard are left?", a - b, { why: a + "/" + d + " − " + b + "/" + d + " = " + (a - b) + "/" + d + " yard." }); }
  ]);
  return t();
};

section("u3", "Fractions", "Equivalent, compare, add, subtract, mixed numbers", "#ff7a59", "🍕", [
  lesson("u3l1", "Equivalent Fractions", "🟰", [
    "<b>Equivalent fractions</b> name the same amount: " + F(1, 2) + " = " + F(2, 4) + " = " + F(4, 8) + ".",
    "To make one, <b>multiply</b> (or divide) the top and bottom by the <b>same number</b>: " + F(2, 3) + " × " + F(4, 4) + " = " + F(8, 12) + ".",
    "The pieces get smaller, but you get more of them, so the amount stays the same."
  ], [
    gen(G.equiv, 4),
    gen(G.equivPick, 2)
  ]),
  lesson("u3l2", "Compare Fractions", "🔍", [
    "<b>Same denominator:</b> more pieces wins. " + F(5, 8) + " &gt; " + F(3, 8) + ".",
    "<b>Same numerator:</b> smaller denominator wins (bigger pieces!). " + F(2, 3) + " &gt; " + F(2, 5) + ".",
    "<b>Different both:</b> make a common denominator, or compare to a <b>benchmark</b> like " + F(1, 2) + ": " + F(3, 8) + " is less than half, " + F(4, 6) + " is more than half."
  ], [
    gen(G.compareFrac, 5),
    order("Order from <b>least</b> to <b>greatest</b>.", ["1/8", "1/3", "1/2", "5/6"], "Compare each to 1/2. Fractions with 1 on top get smaller as the bottom gets bigger.")
  ]),
  lesson("u3l3", "Add & Subtract Fractions", "➕", [
    "When the denominators are the <b>same</b>, add or subtract the <b>numerators</b> and keep the denominator.",
    F(2, 6) + " + " + F(3, 6) + " = " + F(5, 6) + " ✓   (NOT " + F(5, 12) + "!)",
    "You can also <b>break apart</b> a fraction: " + F(3, 4) + " = " + F(1, 4) + " + " + F(1, 4) + " + " + F(1, 4) + " or " + F(2, 4) + " + " + F(1, 4) + "."
  ], [
    gen(G.addFrac, 4),
    gen(G.decompose, 2),
    mc("Max says " + F(1, 4) + " + " + F(2, 4) + " = " + F(3, 8) + ". What did he do wrong?", ["He added the denominators", "He added the numerators", "Nothing, he's right"], 0, "Keep the denominator: the answer is 3/4.")
  ]),
  lesson("u3l4", "Mixed Numbers", "🥧", [
    "A <b>mixed number</b> has a whole number and a fraction: " + M(2, 1, 3) + ".",
    "An <b>improper fraction</b> has a top that's bigger than (or equal to) the bottom: " + F(7, 3) + ".",
    "Mixed → improper: (whole × bottom) + top. " + M(2, 1, 3) + " → 2 × 3 + 1 = 7 → " + F(7, 3) + ". Improper → mixed: divide! 7 ÷ 3 = 2 R1 → " + M(2, 1, 3) + ". (Type mixed numbers with a space: <b>2 1/3</b>.)"
  ], [
    gen(G.mixedToImproper, 3),
    gen(G.improperToMixed, 2),
    gen(G.addMixed, 2)
  ]),
  lesson("u3l5", "Multiply a Fraction by a Whole Number", "🔢", [
    "Multiplying a fraction by a whole number is like <b>repeated adding</b>.",
    "3 × " + F(2, 5) + " = " + F(2, 5) + " + " + F(2, 5) + " + " + F(2, 5) + " = " + F(6, 5) + ".",
    "Shortcut: multiply the whole number by the <b>numerator</b>; keep the denominator."
  ], [
    gen(G.fracTimesWhole, 5),
    mc("Which is equal to 4 × " + F(1, 3) + "?", [F(4, 3), F(4, 12), F(1, 12), F(5, 3)], 0, "4 groups of 1/3 = 4/3.")
  ]),
  lesson("u3l6", "Fraction Word Problems", "📝", [
    "Read carefully: <b>in all / total / altogether</b> → add. <b>left / how much more</b> → subtract. <b>each … for ___ groups</b> → multiply.",
    "Draw a picture, like a fraction bar, if you get stuck!",
    "Write your answer with the right label (cups, yards, pizzas)."
  ], [
    gen(G.fracWord, 5)
  ]),
  lesson("u3test", "Unit 3 Challenge", "🏆", ["Show what you know about fractions!"], [
    gen(G.equiv, 2), gen(G.compareFrac, 2), gen(G.addFrac, 2), gen(G.mixedToImproper, 1), gen(G.fracTimesWhole, 1), gen(G.fracWord, 2)
  ])
]);

// ================= UNIT 4: DECIMALS =================
G.fracToDec = function () {
  if (Math.random() < .5) { var t = rnd(1, 9); return num("Write as a decimal:<br><b class='big-eq'>" + F(t, 10) + "</b>", "0." + t, { why: t + " tenths = 0." + t + "." }); }
  var h = rnd(1, 99); var s = h < 10 ? "0.0" + h : "0." + h;
  return num("Write as a decimal:<br><b class='big-eq'>" + F(h, 100) + "</b>", s, { pic: SVG.grid(h), why: h + " hundredths = " + s + ". The hundredths place is the 2nd digit after the decimal point." });
};
G.decToFrac = function () {
  var h = rnd(1, 99); var s = h < 10 ? "0.0" + h : "0." + h;
  return num("Write <b>" + s + "</b> as a fraction with 100 on the bottom.<br><b class='big-eq'>" + F("?", 100) + "</b>", h, { pic: SVG.grid(h), why: s + " is " + h + " hundredths = " + h + "/100." });
};
G.tenthsToHundredths = function () {
  var t = rnd(1, 9), h = rnd(1, 9), tot = t * 10 + h;
  return num("Add:<br><b class='big-eq'>" + F(t, 10) + " + " + F(h, 100) + " = " + F("?", 100) + "</b>", tot, { why: "Change tenths to hundredths: " + t + "/10 = " + t * 10 + "/100. Then " + t * 10 + " + " + h + " = " + tot + ". Answer: " + tot + "/100." });
};
G.compareDec = function () {
  var a = rnd(1, 99) / 100, b = rnd(1, 9) / 10;
  if (Math.random() < .3) b = a;
  var fa = a.toFixed(2), fb = Math.random() < .5 ? b.toFixed(1) : b.toFixed(2);
  if (Math.random() < .5) { var t = fa; fa = fb; fb = t; }
  var A = parseFloat(fa), B = parseFloat(fb);
  var sym = Math.abs(A - B) < 1e-9 ? "=" : A > B ? "&gt;" : "&lt;";
  return mc("Which symbol makes this true?<br><b class='big-eq'>" + fa + " ___ " + fb + "</b>", ["&gt;", "&lt;", "="], ["&gt;", "&lt;", "="].indexOf(sym), "Write both with two decimal places: " + A.toFixed(2) + " and " + B.toFixed(2) + ". Then compare like whole numbers.");
};
G.money = function () {
  var t = pick([
    function () { var c = rnd(5, 95); return num("How do you write " + c + " cents in dollars?", (c / 100).toFixed(2), { unit: "dollars", why: c + " cents = " + c + "/100 of a dollar = $" + (c / 100).toFixed(2) + "." }); },
    function () { var q = rnd(1, 3), d = rnd(1, 4), p = rnd(1, 4); var c = q * 25 + d * 10 + p; return num("You have " + q + " quarter" + (q > 1 ? "s" : "") + ", " + d + " dime" + (d > 1 ? "s" : "") + ", and " + p + " penn" + (p > 1 ? "ies" : "y") + ". How much money is that in dollars?", (c / 100).toFixed(2), { unit: "dollars", why: q * 25 + "¢ + " + d * 10 + "¢ + " + p + "¢ = " + c + "¢ = $" + (c / 100).toFixed(2) + "." }); }
  ]);
  return t();
};

section("u4", "Decimals", "Tenths, hundredths, comparing, and money", "#e8488a", "💲", [
  lesson("u4l1", "Tenths & Hundredths", "🔟", [
    "Decimals are another way to write fractions with <b>10</b> or <b>100</b> on the bottom.",
    F(3, 10) + " = <b>0.3</b> (three tenths).  " + F(47, 100) + " = <b>0.47</b> (forty-seven hundredths).  " + F(5, 100) + " = <b>0.05</b>.",
    "Places after the decimal point: <b>tenths</b>, then <b>hundredths</b>. In money, $0.47 is 47 cents."
  ], [
    gen(G.fracToDec, 4),
    gen(G.decToFrac, 2)
  ]),
  lesson("u4l2", "Tenths + Hundredths", "🧷", [
    "To add tenths and hundredths, change the tenths into hundredths first.",
    F(3, 10) + " = " + F(30, 100) + ", so " + F(3, 10) + " + " + F(4, 100) + " = " + F(30, 100) + " + " + F(4, 100) + " = " + F(34, 100) + " = 0.34.",
    "Think money: 3 dimes + 4 pennies = 34 cents."
  ], [
    gen(G.tenthsToHundredths, 5),
    mc(F(6, 10) + " is equal to…", [F(60, 100), F(6, 100), F(16, 100)], 0, "6 tenths = 60 hundredths, just like 6 dimes = 60 cents.")
  ]),
  lesson("u4l3", "Compare Decimals", "📊", [
    "Line up the decimal points and compare from the left.",
    "Tip: give them the same number of digits. 0.5 = <b>0.50</b>, so 0.50 &gt; 0.45.",
    "Don't be tricked: 0.4 is bigger than 0.39, even though 39 looks bigger than 4!"
  ], [
    gen(G.compareDec, 5),
    order("Order from <b>least</b> to <b>greatest</b>.", ["0.09", "0.3", "0.35", "0.7"])
  ]),
  lesson("u4l4", "Money & Decimals", "💰", [
    "A dollar has 100 cents, so cents are <b>hundredths</b> of a dollar.",
    "Quarter = $0.25, dime = $0.10, nickel = $0.05, penny = $0.01.",
    "Write money with two decimal places: 7 cents is <b>$0.07</b>."
  ], [
    gen(G.money, 5)
  ]),
  lesson("u4test", "Unit 4 Challenge", "🏆", ["Show what you know about decimals!"], [
    gen(G.fracToDec, 2), gen(G.decToFrac, 1), gen(G.tenthsToHundredths, 2), gen(G.compareDec, 2), gen(G.money, 1)
  ])
]);
