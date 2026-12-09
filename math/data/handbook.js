// Math Toolbox reference cards
(function () {
  var t = '<table class="mtable"><tr><th>×</th>';
  for (var c = 1; c <= 12; c++) t += "<th>" + c + "</th>";
  t += "</tr>";
  for (var r = 1; r <= 12; r++) { t += "<tr><th>" + r + "</th>"; for (c = 1; c <= 12; c++) t += "<td" + (r === c ? ' class="sq"' : "") + ">" + r * c + "</td>"; t += "</tr>"; }
  t += "</table>";
  window.HANDBOOK = { entries: [
    { title: "Multiplication Chart", emoji: "✖️", wide: true, html: '<div class="mtable-wrap">' + t + "</div>" },
    { title: "Place Value", emoji: "🔢", html: "<p><b>4, 5 8 2, 9 1 7</b></p><p>4 millions · 5 hundred thousands · 8 ten thousands · 2 thousands · 9 hundreds · 1 ten · 7 ones</p><p>Each place is <b>10×</b> the place to its right.</p>" },
    { title: "Rounding Rule", emoji: "🎯", html: "<p>Look at the digit to the <b>right</b> of the place you're rounding to.</p><p><b>5 or more</b> → round up.<br><b>4 or less</b> → stay the same.</p>" },
    { title: "Long Division Steps", emoji: "➗", html: "<ol><li><b>D</b>ivide</li><li><b>M</b>ultiply</li><li><b>S</b>ubtract</li><li><b>B</b>ring down</li></ol><p>Repeat! The remainder must be smaller than the divisor.</p>" },
    { title: "Fractions", emoji: "🍕", html: "<p><b>Equivalent:</b> multiply top and bottom by the same number.</p><p><b>Add/subtract (same bottom):</b> add or subtract the tops, keep the bottom.</p><p><b>Mixed → improper:</b> whole × bottom + top.</p>" },
    { title: "Decimals", emoji: "💲", html: "<p>0.3 = 3 tenths = 3/10<br>0.45 = 45 hundredths = 45/100</p>" },
    { title: "Coins", emoji: "🪙", html: '<div class="coins">' + SVG.coin("penny", true) + SVG.coin("nickel", true) + SVG.coin("dime", true) + SVG.coin("quarter", true) + SVG.coin("half", true) + "</div><p>5 pennies = 1 nickel · 2 nickels = 1 dime<br>10 dimes = $1 · 4 quarters = $1<br>Count biggest coins first!</p>" },
    { title: "Length", emoji: "📏", html: "<p>1 foot = 12 inches<br>1 yard = 3 feet = 36 inches<br>1 meter = 100 centimeters<br>1 kilometer = 1,000 meters</p>" },
    { title: "Weight & Capacity", emoji: "⚖️", html: "<p>1 pound = 16 ounces<br>1 kilogram = 1,000 grams<br>1 gallon = 4 quarts<br>1 quart = 2 pints<br>1 liter = 1,000 milliliters</p>" },
    { title: "Time", emoji: "⏰", html: "<p>1 minute = 60 seconds<br>1 hour = 60 minutes<br>1 day = 24 hours<br>1 week = 7 days</p>" },
    { title: "Area & Perimeter", emoji: "🟩", html: "<p><b>Perimeter</b> (around): add all sides.<br>Rectangle: 2 × length + 2 × width</p><p><b>Area</b> (inside): length × width, in square units.</p>" },
    { title: "Angles", emoji: "📐", html: "<p><b>Acute</b> &lt; 90° · <b>Right</b> = 90° · <b>Obtuse</b> 90°–180° · <b>Straight</b> = 180°</p><p>¼ turn = 90° · ½ turn = 180° · full turn = 360°</p>" },
    { title: "Shapes", emoji: "🔷", html: "<p><b>Square:</b> 4 equal sides, 4 right angles<br><b>Rectangle:</b> 4 right angles<br><b>Rhombus:</b> 4 equal sides<br><b>Parallelogram:</b> 2 pairs of parallel sides<br><b>Trapezoid:</b> 1 pair of parallel sides</p>" },
    { title: "Key Words", emoji: "🗝️", html: "<p><b>Add:</b> in all, total, altogether, sum<br><b>Subtract:</b> left, difference, how many more<br><b>Multiply:</b> times as many, each, groups of<br><b>Divide:</b> share equally, split, each group</p>" }
  ]};
})();
