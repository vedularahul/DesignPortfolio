/* Carries the homepage's arcade into the case study.

   Two parts. A sprite marker beside every section number, and a HUD in
   the header where each section of the page is a target: the ship tracks
   your scroll along the strip, targets clear behind it as you pass them,
   and clicking one flies you to that section.

   The sprites are the homepage's own, pixel for pixel. They are drawn as
   SVG masks rather than images, so colour and state come from CSS and
   the whole thing stays crisp at any size.

   Everything here is an enhancement: the targets are real buttons with
   real labels and hrefs, so the page navigates fine with this script
   switched off, and nothing moves for a visitor who asked for reduced
   motion. */
(function () {
  "use strict";

  var TARGET_A = [
    "..#.....#..",
    "...#...#...",
    "..#######..",
    ".##.###.##.",
    "###########",
    "#.#######.#",
    "#.#.....#.#",
    "...##.##..."
  ];
  var TARGET_B = [
    "..#.....#..",
    "#..#...#..#",
    "#.#######.#",
    "###.###.###",
    "###########",
    ".#########.",
    "..#.....#..",
    ".#.......#."
  ];
  var SHIP = [
    "......#......",
    ".....###.....",
    ".....###.....",
    ".###########.",
    "#############",
    "#############",
    "#############",
    "##.#######.##"
  ];

  /* a pixel grid as an SVG mask, so CSS owns the colour */
  function mask(rows) {
    var w = rows[0].length, h = rows.length, r = "";
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < rows[y].length; x++) {
        if (rows[y][x] === "#") {
          r += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
        }
      }
    }
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '">' + r + "</svg>";
    return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  }
  function paint(el, rows) {
    var m = mask(rows);
    el.style.webkitMaskImage = m;
    el.style.maskImage = m;
  }

  var header = document.querySelector(".masthead");
  var main = document.querySelector("main");
  if (!header || !main) return;

  var sections = [].slice.call(main.children).filter(function (el) {
    return el.tagName === "SECTION" && !el.classList.contains("hero");
  });
  if (sections.length < 2) return;

  /* ── a sprite beside each section number ─────────────────────────── */
  sections.forEach(function (sec, i) {
    var label = sec.querySelector(".eyebrow, .side-title");
    if (!label) return;
    var pip = document.createElement("i");
    pip.className = "pip";
    pip.setAttribute("aria-hidden", "true");
    paint(pip, i % 2 ? TARGET_B : TARGET_A);
    label.insertBefore(pip, label.firstChild);
  });

  /* ── the HUD ──────────────────────────────────────────────────────── */
  var hud = document.createElement("nav");
  hud.className = "hud";
  hud.setAttribute("aria-label", "Sections");

  var rail = document.createElement("div");
  rail.className = "hud__rail";

  var ship = document.createElement("i");
  ship.className = "hud__ship";
  ship.setAttribute("aria-hidden", "true");
  paint(ship, SHIP);
  rail.appendChild(ship);

  var marks = sections.map(function (sec, i) {
    var name = sec.querySelector(".eyebrow, .side-title, h2");
    var text = name ? name.textContent.replace(/^\s*\d+\s*\/\s*/, "").trim() : "Section " + (i + 1);
    if (!sec.id) sec.id = "sec-" + (i + 1);   /* so the link works without JS too */
    var a = document.createElement("a");
    a.className = "hud__mark";
    a.href = "#" + sec.id;
    a.title = text;
    a.setAttribute("aria-label", text);
    a.style.left = ((i + 0.5) / sections.length * 100) + "%";
    var g = document.createElement("i");
    g.setAttribute("aria-hidden", "true");
    paint(g, i % 2 ? TARGET_B : TARGET_A);
    a.appendChild(g);
    a.addEventListener("click", function (e) {
      if (!sec.id) { e.preventDefault(); sec.scrollIntoView({ block: "start" }); }
      hit(a);
    });
    rail.appendChild(a);
    return { el: a, sec: sec };
  });

  hud.appendChild(rail);
  header.appendChild(hud);

  function hit(el) {
    el.classList.remove("is-hit");
    void el.offsetWidth;          // restart the burst
    el.classList.add("is-hit");
  }

  /* ── the ship tracks scroll; targets clear as it passes ──────────── */
  var queued = false;
  function sync() {
    queued = false;
    var travel = document.documentElement.scrollHeight - window.innerHeight;
    var done = travel > 0 ? Math.min(1, Math.max(0, window.scrollY / travel)) : 0;
    ship.style.left = (done * 100) + "%";
    var mid = window.innerHeight * 0.4;
    marks.forEach(function (m) {
      var top = m.sec.getBoundingClientRect().top;
      m.el.classList.toggle("is-cleared", top < mid);
      m.el.classList.toggle("is-near", top < mid && top > -m.sec.offsetHeight + mid);
    });
  }
  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(sync);
  }
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  addEventListener("load", queue);
  sync();
})();
