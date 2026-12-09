// ================= UNIT: COINS & MONEY =================
// All money math is done in whole cents to avoid rounding mistakes.
var COINS = {
  penny:   { v: 1,   name: "penny",   plural: "pennies",  d: 38, fill: "#d08a4e", edge: "#9c5a28", label: "1¢" },
  nickel:  { v: 5,   name: "nickel",  plural: "nickels",  d: 44, fill: "#cfd4da", edge: "#868e96", label: "5¢" },
  dime:    { v: 10,  name: "dime",    plural: "dimes",    d: 34, fill: "#dee2e6", edge: "#868e96", label: "10¢" },
  quarter: { v: 25,  name: "quarter", plural: "quarters", d: 50, fill: "#e9ecef", edge: "#868e96", label: "25¢" },
  half:    { v: 50,  name: "half dollar", plural: "half dollars", d: 58, fill: "#f1f3f5", edge: "#868e96", label: "50¢" },
  dollar:  { v: 100, name: "dollar coin", plural: "dollar coins", d: 54, fill: "#f2c94c", edge: "#b8860b", label: "$1" }
};
var COIN_ORDER = ["quarter", "dime", "nickel", "penny"]; // everyday coins, biggest value first
function money(c) { return "$" + (c / 100).toFixed(2); }
function cents(c) { return c + "¢"; }
function coinWord(k, n) { return n + " " + (n === 1 ? COINS[k].name : COINS[k].plural); }

SVG.coin = function (k, showName) {
  var c = COINS[k], r = c.d / 2, W = 64;
  var s = '<circle cx="' + W / 2 + '" cy="32" r="' + r + '" fill="' + c.fill + '" stroke="' + c.edge + '" stroke-width="3"/>' +
    '<circle cx="' + W / 2 + '" cy="32" r="' + (r - 5) + '" fill="none" stroke="' + c.edge + '" stroke-width="1.5" stroke-dasharray="2 3" opacity=".6"/>' +
    '<text x="' + W / 2 + '" y="' + (32 + (c.label.length > 3 ? 5 : 6)) + '" text-anchor="middle" class="coin-t' + (r < 19 ? " sm" : "") + '">' + c.label + "</text>";
  if (showName) s += '<text x="' + W / 2 + '" y="78" text-anchor="middle" class="svgs">' + c.name + "</text>";
  return '<svg class="coin" viewBox="0 0 ' + W + " " + (showName ? 84 : 66) + '" role="img" aria-label="' + c.name + '">' + s + "</svg>";
};
SVG.bill = function (d) {
  var s = '<rect x="2" y="2" width="116" height="52" rx="6" fill="#d3f9d8" stroke="#2b8a3e" stroke-width="3"/><rect x="10" y="9" width="100" height="38" rx="4" fill="none" stroke="#2b8a3e" stroke-width="1.5" stroke-dasharray="3 3"/>' +
    '<text x="60" y="36" text-anchor="middle" class="bill-t">$' + d + "</text>";
  return '<svg class="bill" viewBox="0 0 120 56" role="img" aria-label="' + d + ' dollar bill">' + s + "</svg>";
};
// purse = {quarter:2, dime:1, ...}; bills = number of $1 bills
SVG.purse = function (purse, bills, mix) {
  var list = [];
  for (var b = 0; b < (bills || 0); b++) list.push(SVG.bill(1));
  var coins = [];
  Object.keys(purse).forEach(function (k) { for (var i = 0; i < purse[k]; i++) coins.push(k); });
  if (mix) coins = shuffled(coins); else coins.sort(function (a, b) { return COINS[b].v - COINS[a].v; });
  coins.forEach(function (k) { list.push(SVG.coin(k)); });
  return '<div class="coins">' + list.join("") + "</div>";
};
function purseValue(p) { var t = 0; for (var k in p) t += COINS[k].v * p[k]; return t; }
function purseText(p) { return COIN_ORDER.concat(["half", "dollar"]).filter(function (k) { return p[k]; }).map(function (k) { return coinWord(k, p[k]); }).join(", "); }
function purseWhy(p, bills) {
  var parts = [];
  if (bills) parts.push(bills + " dollar bill" + (bills > 1 ? "s" : "") + " = " + bills * 100 + "¢");
  ["dollar", "half", "quarter", "dime", "nickel", "penny"].forEach(function (k) { if (p[k]) parts.push(coinWord(k, p[k]) + " = " + p[k] * COINS[k].v + "¢"); });
  return "Start with the biggest: " + parts.join(", ") + ".";
}
function randomPurse(maxCoins) {
  var p = {}, n = rnd(3, maxCoins || 8);
  for (var i = 0; i < n; i++) { var k = pick(["quarter", "quarter", "dime", "dime", "nickel", "penny", "penny"]); p[k] = (p[k] || 0) + 1; }
  return p;
}
function fewest(c) { var p = {}; COIN_ORDER.forEach(function (k) { var n = Math.floor(c / COINS[k].v); if (n) p[k] = n; c -= n * COINS[k].v; }); return p; }
function countCoins(p) { var n = 0; for (var k in p) n += p[k]; return n; }

G.coinValue = function () {
  var k = pick(["penny", "nickel", "dime", "quarter", "half"]);
  if (Math.random() < .5)
    return mcAuto("How much is this coin worth?", cents(COINS[k].v), ["1¢", "5¢", "10¢", "25¢", "50¢"].filter(function (x) { return x !== cents(COINS[k].v); }), "That's a " + COINS[k].name + ". It's worth " + cents(COINS[k].v) + ".", SVG.coin(k, true));
  return mcAuto("Which coin is worth <b>" + cents(COINS[k].v) + "</b>?", COINS[k].name, ["penny", "nickel", "dime", "quarter", "half dollar"].filter(function (x) { return x !== COINS[k].name; }), "A " + COINS[k].name + " is worth " + cents(COINS[k].v) + ".");
};
G.coinEquals = function () {
  var pairs = [["nickel", "penny"], ["dime", "penny"], ["dime", "nickel"], ["quarter", "nickel"], ["quarter", "penny"], ["half", "quarter"], ["half", "dime"], ["dollar", "quarter"], ["dollar", "dime"], ["dollar", "nickel"]];
  var p = pick(pairs), n = COINS[p[0]].v / COINS[p[1]].v;
  return num("How many <b>" + COINS[p[1]].plural + "</b> make one <b>" + COINS[p[0]].name + "</b>?", n, { pic: SVG.coin(p[0], true), why: "A " + COINS[p[0]].name + " is " + cents(COINS[p[0]].v) + " and a " + COINS[p[1]].name + " is " + cents(COINS[p[1]].v) + ". " + COINS[p[0]].v + " ÷ " + COINS[p[1]].v + " = " + n + "." });
};
G.countCoins = function () {
  var p = randomPurse(8), t = purseValue(p);
  return num("How much money is this? (in cents)", t, { unit: "¢", pic: SVG.purse(p, 0, true), why: purseWhy(p) + " Total: " + t + "¢." });
};
G.countBigger = function () {
  var p = randomPurse(9), bills = rnd(0, 3), t = purseValue(p) + bills * 100;
  return num("How much money is this? Write it in dollars, like 2.35.", (t / 100).toFixed(2), { unit: "dollars", pic: SVG.purse(p, bills, true), why: purseWhy(p, bills) + " Total: " + t + "¢ = " + money(t) + "." });
};
G.centsDollars = function () {
  var c = rnd(1, 9) < 3 ? rnd(1, 99) : rnd(101, 999);
  if (Math.random() < .5) return num("Write <b>" + c + "¢</b> in dollars.", (c / 100).toFixed(2), { unit: "dollars", why: "100¢ = $1. " + c + "¢ = " + money(c) + ". Two digits always go after the decimal point for cents." });
  return num("How many cents is <b>" + money(c) + "</b>?", c, { unit: "¢", why: money(c) + " = " + Math.floor(c / 100) + " dollar" + (Math.floor(c / 100) === 1 ? "" : "s") + " (" + Math.floor(c / 100) * 100 + "¢) + " + (c % 100) + "¢ = " + c + "¢." });
};
G.fewestCoins = function () {
  var c = rnd(6, 99), p = fewest(c), n = countCoins(p);
  return num("What is the <b>fewest</b> number of coins that make <b>" + c + "¢</b>? (Use quarters, dimes, nickels, and pennies.)", n, { unit: "coins", why: "Use the biggest coins first: " + purseText(p) + ". That's " + n + " coins." });
};
G.whichMakes = function () {
  var c = rnd(15, 95), right = fewest(c);
  var w1 = Object.assign({}, right); if (w1.penny) w1.penny++; else w1.penny = 1;
  var w2 = Object.assign({}, right); if (w2.dime) { w2.dime--; w2.nickel = (w2.nickel || 0) + 1; } else { w2.nickel = (w2.nickel || 0) + 1; w2.penny = (w2.penny || 0) + 1; }
  var w3 = Object.assign({}, right); if (w3.quarter) { w3.quarter--; w3.dime = (w3.dime || 0) + 2; } else { w3.dime = (w3.dime || 0) + 1; }
  var wrongs = [w1, w2, w3].filter(function (w) { return purseValue(w) !== c; }).map(purseText);
  return mcAuto("Which group of coins makes exactly <b>" + c + "¢</b>?", purseText(right), wrongs, purseWhy(right) + " Total: " + c + "¢.");
};
G.change = function () {
  if (Math.random() < .5) {
    var price = rnd(5, 95);
    return num("A pencil costs <b>" + price + "¢</b>. You pay with a <b>$1 bill</b>. How much change do you get? (in cents)", 100 - price, { unit: "¢", pic: SVG.bill(1), why: "$1 = 100¢. 100 − " + price + " = " + (100 - price) + "¢. Or count up from " + price + "¢ to 100¢." });
  }
  var pay = pick([5, 10, 20]), cost = rnd(100, pay * 100 - 25);
  var item = pick(["a book", "a toy car", "a jump rope", "a puzzle", "a sketchbook"]);
  return num("You buy " + item + " for <b>" + money(cost) + "</b> and pay with a <b>$" + pay + " bill</b>. How much change do you get? Write it in dollars.", ((pay * 100 - cost) / 100).toFixed(2), { unit: "dollars", pic: SVG.bill(pay), why: "$" + pay + ".00 − " + money(cost) + " = " + money(pay * 100 - cost) + ". Check by adding: " + money(cost) + " + " + money(pay * 100 - cost) + " = $" + pay + ".00." });
};
G.afford = function () {
  var p = randomPurse(7), have = purseValue(p);
  var cost = have + pick([-15, -7, -3, 2, 6, 12]);
  if (cost <= 0) cost = have + 5;
  var item = pick(["a sticker pack", "a bouncy ball", "a snack", "an eraser", "a bookmark"]);
  var ok = have >= cost;
  return mc("Ava has these coins. Does she have enough to buy " + item + " for <b>" + cost + "¢</b>?", ["Yes", "No"], ok ? 0 : 1, purseWhy(p) + " She has " + have + "¢. " + (ok ? have + "¢ is enough for " + cost + "¢" + (have > cost ? " (with " + (have - cost) + "¢ left)" : "") + "." : "She needs " + (cost - have) + "¢ more."), SVG.purse(p, 0, true));
};
G.moreMoney = function () {
  var a = randomPurse(6), b = randomPurse(6), va = purseValue(a), vb = purseValue(b);
  if (va === vb) return G.moreMoney();
  return num("Leo has " + purseText(a) + ". Mia has " + purseText(b) + ". How many cents more does " + (va > vb ? "Leo" : "Mia") + " have?", Math.abs(va - vb), { unit: "¢", why: "Leo: " + va + "¢. Mia: " + vb + "¢. " + Math.max(va, vb) + " − " + Math.min(va, vb) + " = " + Math.abs(va - vb) + "¢." });
};
G.moneyWord = function () {
  var t = pick([
    function () { var a = rnd(105, 495), b = rnd(105, 495); return num("A sandwich costs " + money(a) + " and a juice costs " + money(b) + ". How much for both? (in dollars)", ((a + b) / 100).toFixed(2), { unit: "dollars", why: money(a) + " + " + money(b) + " = " + money(a + b) + ". Line up the decimal points!" }); },
    function () { var each = pick([25, 50, 75, 125, 150, 175, 225, 250]), n = rnd(2, 6); return num(n + " comic books cost " + money(each) + " each. What is the total cost? (in dollars)", ((each * n) / 100).toFixed(2), { unit: "dollars", why: n + " × " + money(each) + " = " + money(each * n) + ". Think: " + n + " × " + each + "¢ = " + each * n + "¢." }); },
    function () { var n = rnd(2, 5), each = rnd(3, 25) * 5; return num(n + " friends share " + money(each * n) + " equally. How much does each friend get? (in dollars)", (each / 100).toFixed(2), { unit: "dollars", why: money(each * n) + " = " + each * n + "¢. " + each * n + " ÷ " + n + " = " + each + "¢ = " + money(each) + "." }); },
    function () { var save = pick([25, 50, 75, 100, 125]), wk = rnd(3, 8); return num("Jordyn saves " + money(save) + " every week. How much has she saved after " + wk + " weeks? (in dollars)", ((save * wk) / 100).toFixed(2), { unit: "dollars", why: wk + " × " + save + "¢ = " + save * wk + "¢ = " + money(save * wk) + "." }); },
    function () { var have = rnd(5, 15) * 100, cost = rnd(150, have - 50); return num("Max has $" + have / 100 + ".00. He buys a kite for " + money(cost) + ". How much money does he have left? (in dollars)", ((have - cost) / 100).toFixed(2), { unit: "dollars", why: "$" + have / 100 + ".00 − " + money(cost) + " = " + money(have - cost) + "." }); }
  ]);
  return t();
};

section("money", "Coins & Money", "Coin values, counting money, making change", "#2f9e44", "🪙", [
  lesson("m1", "Meet the Coins", "🪙", [
    "<b>Penny = 1¢</b> (copper color)  ·  <b>Nickel = 5¢</b>  ·  <b>Dime = 10¢</b> (the smallest coin!)  ·  <b>Quarter = 25¢</b>  ·  <b>Half dollar = 50¢</b>  ·  <b>Dollar = 100¢</b>",
    '<span class="coins">' + SVG.coin("penny", true) + SVG.coin("nickel", true) + SVG.coin("dime", true) + SVG.coin("quarter", true) + SVG.coin("half", true) + "</span>",
    "Size doesn't tell value: a dime is smaller than a nickel, but worth more! Handy facts: 5 pennies = 1 nickel, 2 nickels = 1 dime, 4 quarters = $1."
  ], [
    gen(G.coinValue, 4),
    order("Put the coins in order from <b>least</b> to <b>greatest</b> value.", ["penny", "nickel", "dime", "quarter", "half dollar"]),
    gen(G.coinEquals, 3)
  ]),
  lesson("m2", "Counting Coins", "🔢", [
    "<b>Sort first, biggest to smallest:</b> quarters, then dimes, then nickels, then pennies.",
    "Then <b>count on</b>: quarters by 25s (25, 50, 75, 100), dimes by 10s, nickels by 5s, pennies by 1s.",
    "Example: 2 quarters, 1 dime, 3 pennies → 25, 50 … 60 … 61, 62, 63. That's <b>63¢</b>."
  ], [
    gen(G.countCoins, 6)
  ]),
  lesson("m3", "Dollars & Cents", "💵", [
    "<b>100 cents = 1 dollar.</b> Cents are <b>hundredths</b> of a dollar.",
    "Write cents with the ¢ sign (45¢) or with a dollar sign and decimal point ($0.45). Always use <b>two digits</b> after the point: 7¢ = <b>$0.07</b>, 50¢ = <b>$0.50</b>.",
    "Bigger amounts: 235¢ = $2.35 (2 dollars and 35 cents). When an answer says “in dollars,” type it like <b>2.35</b>."
  ], [
    gen(G.centsDollars, 4),
    gen(G.countBigger, 3)
  ]),
  lesson("m4", "Making Amounts", "🧩", [
    "There are many ways to make the same amount! 30¢ = 3 dimes = 1 quarter + 1 nickel = 6 nickels.",
    "To use the <b>fewest coins</b>, grab the biggest coin that fits, then keep going: 68¢ → 2 quarters (50¢) → 1 dime (60¢) → 1 nickel (65¢) → 3 pennies (68¢). That's 7 coins.",
    "Check your work by counting the coins back up."
  ], [
    gen(G.whichMakes, 3),
    gen(G.fewestCoins, 3)
  ]),
  lesson("m5", "Making Change", "🧾", [
    "<b>Change</b> is the money you get back when you pay more than something costs.",
    "Subtract: paid − cost = change. $1.00 − 65¢ = <b>35¢</b>.",
    "Or <b>count up</b> like a cashier: from 65¢, add a dime → 75¢, then a quarter → $1.00. That's 10¢ + 25¢ = 35¢."
  ], [
    gen(G.change, 6)
  ]),
  lesson("m6", "Do I Have Enough?", "🛒", [
    "Count your money first, then compare it to the price.",
    "If you have <b>more than or equal to</b> the price, you can buy it. The extra is your change.",
    "If you have <b>less</b>, subtract to find how much more you need."
  ], [
    gen(G.afford, 4),
    gen(G.moreMoney, 2)
  ]),
  lesson("m7", "Money Word Problems", "💡", [
    "<b>Buying two things?</b> Add. <b>How much left?</b> Subtract. <b>Several at the same price?</b> Multiply. <b>Sharing equally?</b> Divide.",
    "Tip: change dollars to cents to do the math with whole numbers, then change back. $1.25 × 3 → 125¢ × 3 = 375¢ = $3.75.",
    "Line up the decimal points when you add or subtract dollars."
  ], [
    gen(G.moneyWord, 6)
  ]),
  lesson("mtest", "Money Challenge", "🏆", ["Show what you know about coins and money!"], [
    gen(G.coinValue, 1), gen(G.coinEquals, 1), gen(G.countCoins, 2), gen(G.centsDollars, 1), gen(G.fewestCoins, 1), gen(G.change, 2), gen(G.afford, 1), gen(G.moneyWord, 2)
  ])
]);
