# 🧮 Jordyn's Math Quest

Grade 4 math practice (Common Core) for screen time: 43 lessons and 7 unit challenges.

| Unit | Topics |
|---|---|
| 1. Place Value | place value to a million, standard/expanded form, compare & order, rounding, multi-digit add & subtract |
| 2. Multiply & Divide | times as many, factors & multiples, prime & composite, 1-digit and 2×2-digit multiplication, division with remainders, word problems, patterns |
| 3. Fractions | equivalent fractions, comparing, adding/subtracting, mixed numbers, fraction × whole number, word problems |
| 4. Decimals | tenths & hundredths, tenths + hundredths, comparing decimals, money |
| 5. Coins & Money | coin values, counting coins, dollars & cents, making amounts with the fewest coins, making change, do I have enough?, money word problems |
| 6. Measurement & Data | length/weight/capacity/time conversions, elapsed time, perimeter, area, line plots |
| 7. Geometry | points/lines/rays, angle types, measuring & adding angles, triangles, quadrilaterals, symmetry |

- **New problems every time.** Most lessons build fresh problems each run, so "↻ New problems" never repeats the same quiz.
- **Lesson notes** stay at the top of every question (tap to hide). In unit challenges she can open notes from any lesson in that unit.
- **Typed answers** with an on-screen number pad on tablets. Fractions and mixed numbers work (`3/4`, `2 1/4`, and equivalent answers count).
- **✏️ Scratch paper** under every problem to work things out with a finger.
- Pictures for fractions, decimal grids, rectangles, angles, shapes, line plots, coins, and bills. 🔊 read-aloud. Stars and a daily streak.
- **📒 Math Toolbox**: multiplication chart, conversions, formulas, and shape facts.
- **🔒 Grown-ups dashboard** (default PIN **1234**, change it inside): minutes per day, sessions, streak, scores per lesson, **skills to practice more**, and **every missed problem** with her answer and the right answer.

Progress is stored separately from the Writing Quest site, even on the same device.

## The website
It's live at **https://roldanm92-lab.github.io/Writing4Jordyn/math/**. It lives in the `math/` folder of the Writing4Jordyn repo, so it uses the same GitHub Pages setup. Every push to `main` updates it automatically.

## 2. See her usage from your own phone (optional)
Follow the same Google Sheet steps as the Writing4Jordyn README, using [`google-sheet/Code.gs`](../google-sheet/Code.gs) (it handles both sites). Paste the web-app URL into `math/config.js` → `syncUrl`. If you already set up a sheet for writing, replace its script with this one, redeploy, and put the same URL in both sites' `config.js`. The **Log** tab has an **App** column (writing / math). The **Daily** tab adds up minutes from both sites and shows missed math problems per day.

## Editing content
Lessons live in `math/data/unit*.js`. Fixed questions use `mc()`, `num()`, `sort()`, and `order()`. Random problem makers are the `G.*` functions, used with `gen(G.something, howMany)`.
