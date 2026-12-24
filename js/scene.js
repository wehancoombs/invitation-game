/* The house, drawn once and then changed by classes and small redraws. */
(function (root) {
  "use strict";
  var IG = root.IG = root.IG || {}, el, reduced = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)");
  function $(q) { return el.querySelector(q); }
  function rep(n, fn) { var s = ""; for (var i = 0; i < n; i++) s += fn(i); return s; }
  function r1(i, k) { var x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); } // steady pseudo-random, so the drawing never jumps

  /* What each gift looks like. [first stage, second stage] */
  var GIFT = {
    water: ['<path d="M262,462 l6,-24 h36 l6,24 Z" fill="#7f6a50"/><ellipse cx="286" cy="438" rx="20" ry="5" fill="#8fc0c8"/><path class="shine" d="M276,437 q5,-2 10,0 t10,0" stroke="#e3f1ee" stroke-width="1.5" fill="none"/>',
      '<ellipse cx="292" cy="437" rx="8" ry="2.6" fill="#6f9a5a"/><circle cx="295" cy="434" r="3" fill="#f2dfe4"/>'],
    pebbles: [rep(7, function (i) { return '<ellipse cx="' + (506 + i * 12) + '" cy="381" rx="' + (4 + i % 3) + '" ry="3.4" fill="' + ["#7d8c93", "#a9a08a", "#5f7480", "#b9b4a4"][i % 4] + '"/>'; }), '<circle cx="592" cy="381" r="4" fill="#a5483a"/><circle cx="591" cy="380" r=".8" fill="#2a1512"/><circle cx="593.5" cy="382" r=".8" fill="#2a1512"/>'],
    cool: ['<path d="M404,470 h58 v30 q-28,8 -58,0 Z" fill="#16233a"/><path d="M414,500 v-14 q0,-5 6,-5 q6,0 6,5 v14 Z" fill="#dfe6ea"/><path d="M400,466 h66" stroke="#4b6a94" stroke-width="4"/>', '<path d="M436,489 h22" stroke="#4b6a94" stroke-width="2"/><path d="M440,488 v-9 q0,-4 5,-4 q5,0 5,4 v9 Z" fill="#c7d6de"/>'],
    wishes: ['<path d="M318,346 v-22 q0,-3 3,-3 h14 q3,0 3,3 v22 Z" fill="#cfe3e4" opacity=".55"/>' + rep(7, function (i) { return '<circle cx="' + (322 + (i % 4) * 4) + '" cy="' + (343 - Math.floor(i / 4) * 5) + '" r="2.2" fill="' + (i % 2 ? "#e9c46a" : "#d98c5f") + '"/>'; }), rep(6, function (i) { return '<circle class="twinkle" cx="' + (323 + (i % 3) * 5) + '" cy="' + (334 - Math.floor(i / 3) * 5) + '" r="2.2" fill="#f4dc9a"/>'; })],
    sand: ['<path d="M224,462 q20,-7 44,-2 q16,-2 26,2 Z" fill="#dcc48f"/>', '<path d="M234,459 q6,-3 12,0 t12,0 t12,0" stroke="#b3965a" stroke-width="1.4" fill="none"/>'],
    mark: ['<path d="M236,398 q60,-3 120,0 t120,0 t120,0 t108,0" stroke="#4f86a0" stroke-width="2.4" fill="none"/>', '<path d="M236,432 q60,3 120,0 t120,0 t120,0 t108,0" stroke="#4f86a0" stroke-width="1.6" fill="none" opacity=".75"/>'],
    chime: ['<g class="sway" style="transform-origin:206px 262px"><path d="M194,264 h24 M197,264 v12 M206,264 v18 M215,264 v10" stroke="#b99652" stroke-width="1.6" fill="none"/><path d="M197,276 m-3,3 a3,3 0 1 0 6,0 a3,3 0 1 0 -6,0 M197,282 v9 h3 M206,282 m-3,3 a3,3 0 1 0 6,0 a3,3 0 1 0 -6,0 M206,288 v10 h3 M215,274 m-3,3 a3,3 0 1 0 6,0 a3,3 0 1 0 -6,0 M215,280 v9 h3" stroke="#d9b765" stroke-width="2" fill="none"/></g>', '<path d="M222,264 v14 m-3,3 a3,3 0 1 0 6,0 a3,3 0 1 0 -6,0 m3,3 v10 h4" stroke="#a5483a" stroke-width="2.2" fill="none"/>'],
    curtain: ['<path class="breathe" style="transform-origin:548px 288px" d="M496,288 q-4,46 4,90 q14,-6 18,-2 q4,-44 -2,-88 Z M600,288 q4,46 -4,90 q-14,-6 -18,-2 q-4,-44 2,-88 Z" fill="#f1f0e4" opacity=".94"/><path d="M488,288 h120" stroke="#6b4a33" stroke-width="4" stroke-linecap="round"/>', '<path d="M500,372 h17 M580,372 h17" stroke="#a5483a" stroke-width="2"/>'],
    salt: ['<path d="M404,404 h26 q-2,9 -13,9 q-11,0 -13,-9 Z" fill="#5f7480"/><path d="M407,404 q10,-9 20,0 Z" fill="#eceae0"/>', '<path d="M414,400 q3,-7 8,-1 Z" fill="#e0a99a"/>'],
    hush: ['<path d="M352,346 v-24 q0,-4 4,-4 h12 q4,0 4,4 v24 Z" fill="none" stroke="#e3e8ea" stroke-width="1.6" opacity=".8"/><path d="M357,318 h10 v-5 h-10 Z" fill="#8a6a4a"/>', '<circle cx="362" cy="331" r="13" fill="#eef2f4" opacity=".16"/>'],
    vane: ['<g class="turn" style="transform-origin:560px 104px"><path d="M560,140 v-40" stroke="#2c3336" stroke-width="3"/><path d="M536,112 h46 M582,112 l-8,-5 v10 Z" stroke="#2c3336" stroke-width="2.6" fill="#2c3336"/><path d="M544,100 q2,-14 14,-12 q4,-12 12,-8 q-2,4 2,6 l-5,2 q0,12 -10,14 Z" fill="#2c3336"/></g>', '<path d="M560,98 v5" stroke="#a5483a" stroke-width="3"/><circle cx="560" cy="106" r="3.2" fill="#e9c46a"/>'],
    blanket: ['<path d="M572,384 q22,-8 42,0 l3,34 q-24,6 -48,0 Z" fill="#7089a3"/><path d="M572,396 q22,-7 43,0 M571,408 q22,-6 45,0" stroke="#a9bccd" stroke-width="2" fill="none"/>', '<path d="M600,406 l14,-2 l2,13 l-14,1 Z" fill="#aebfd8" stroke="#eef0e6" stroke-width="1" stroke-dasharray="2 2"/>'],
    pen: ['<path d="M436,413 v-9 q0,-3 5,-3 q5,0 5,3 v9 Z" fill="#26343d"/><path d="M441,402 q8,-20 22,-28 q-3,16 -20,28 Z" fill="#eef0e6"/>', '<path d="M450,411 h12 v2 h-12 Z" fill="#a5483a"/>'],
    spoon: ['<path d="M622,300 v26" stroke="#c3cbca" stroke-width="3" stroke-linecap="round"/><ellipse cx="622" cy="332" rx="5" ry="8" fill="#d6dddb"/>', '<path d="M634,300 v22" stroke="#d9b765" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="634" cy="327" rx="4.4" ry="7" fill="#e3c67e"/>'],
    chair: ['<path d="M494,462 v-30 h-28 v30 M494,432 v-44 M494,394 q-4,-3 -3,-10" stroke="#a5735a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M462,430 h34" stroke="#c08a6a" stroke-width="5" stroke-linecap="round"/>', '<path d="M468,440 l4,6 m0,-6 l-4,6 M478,440 v6" stroke="#f0e0c8" stroke-width="1.4"/>'],
    door: ['', '<path d="M234,452 h8" stroke="#e9c46a" stroke-width="2"/>'],
    pot: ['<path d="M640,380 q-2,-24 4,-24 h34 q6,0 4,24 Z" fill="#b8693f"/><path d="M640,362 q-9,2 -7,9 M682,362 q9,2 7,9" stroke="#8d4d2d" stroke-width="3" fill="none"/><path d="M648,362 q-1,8 1,14" stroke="#e3a57a" stroke-width="2.4" fill="none"/>', '<path d="M640,356 q21,-11 42,0 Z" fill="#cf7f50"/><circle cx="661" cy="348" r="3" fill="#8d4d2d"/>'],
    frame: ['<rect x="424" y="286" width="42" height="50" fill="#a89f88" opacity=".5"/><rect x="424" y="286" width="42" height="50" fill="none" stroke="#8a6a3f" stroke-width="5"/>', '<circle cx="445" cy="314" r="7" fill="#7b5673" opacity=".85"/><path d="M445,307 q1,-5 6,-6" stroke="#7f8a4a" stroke-width="1.6" fill="none"/>'],
    stair: ['<path d="M188,470 h44 v-4 h-44 Z M172,474 h60 v-4 h-60 Z" fill="#a39c8c"/>', '<path d="M198,466 q12,4 24,0" stroke="#7d7666" stroke-width="2" fill="none"/>'],
    buttons: ['<path d="M386,346 v-20 q0,-3 3,-3 h16 q3,0 3,3 v20 Z" fill="#cfe3e4" opacity=".5"/>' + rep(9, function (i) { return '<circle cx="' + (390 + (i % 4) * 4.6) + '" cy="' + (343 - Math.floor(i / 4) * 5) + '" r="2.5" fill="' + ["#b0705f", "#3d6f8e", "#e6dfc6", "#6e8a6d", "#5c4a5f"][i % 5] + '"/>'; }), '<circle cx="411" cy="344" r="2" fill="#e9c46a"/>'],
    ember: ['<ellipse class="glowpulse" cx="652" cy="434" rx="8" ry="5" fill="#ef8a43"/>', '<ellipse class="glowpulse" cx="668" cy="435" rx="6" ry="4" fill="#f0a35a"/>'],
    lantern: ['<path d="M200,322 q10,-8 20,2" stroke="#2c3336" stroke-width="2.6" fill="none"/><circle cx="202" cy="340" r="34" fill="url(#ig-glow)" opacity=".75"/><path d="M194,330 h16 l3,20 h-22 Z" fill="#f4d58a" stroke="#2c3336" stroke-width="2"/>', '<path d="M192,330 q3,10 -1,20 h5 q3,-10 1,-20 Z M212,330 q-3,10 1,20 h-5 q-3,-10 -1,-20 Z" fill="#7b2f3a"/>'],
    frog: ['<path d="M150,472 q-1,-12 10,-12 q11,0 10,12 Z" fill="#6f8f4a"/><circle cx="155" cy="460" r="3.4" fill="#6f8f4a"/><circle cx="165" cy="460" r="3.4" fill="#6f8f4a"/><circle cx="155" cy="459.6" r="1.4" fill="#1d2a30"/><circle cx="165" cy="459.6" r="1.4" fill="#1d2a30"/>', '<path d="M136,473 q-1,-8 6,-8 q7,0 6,8 Z" fill="#86a559"/><circle cx="139" cy="465" r="2" fill="#86a559"/><circle cx="145" cy="465" r="2" fill="#86a559"/>'],
    clock: ['<circle cx="286" cy="300" r="20" fill="#eeeadb" stroke="#7b4a37" stroke-width="5"/>' + rep(13, function (i) { var a = i / 13 * 6.283; return '<circle cx="' + (286 + Math.sin(a) * 13.5).toFixed(1) + '" cy="' + (300 - Math.cos(a) * 13.5).toFixed(1) + '" r="1.1" fill="#3b2a22"/>'; }) + '<path d="M286,300 l6,5" stroke="#3b2a22" stroke-width="2.4" stroke-linecap="round"/><path class="minute" d="M286,300 v-11" stroke="#3b2a22" stroke-width="1.8" stroke-linecap="round"/>', '<circle cx="286" cy="300" r="2.4" fill="#a5483a"/>'],
    rack: ['<path d="M244,346 h30 v26 h-30 Z" fill="#7d5a3c"/><path d="M248,350 l3,-14 l14,3 l-2,11 M256,352 l6,-16 l11,5 l-4,11" fill="#f6f3e4" stroke="#b7ab8b" stroke-width="1"/><path d="M244,354 h30 v18 h-30 Z" fill="#94704c"/>', '<rect x="252" y="360" width="14" height="6" fill="#e3c67e"/>']
  };

  function keeper() {
    return '<g id="ig-keeper"><g class="kbody">' +
      '<path d="M-17,0 L-13,-52 Q0,-60 14,-52 L18,0 Z" fill="#2f5a62"/><path d="M0,-52 V-4" stroke="#22444b" stroke-width="1.6"/><path d="M-12,-54 q13,9 26,0 l1,7 q-14,8 -28,0 Z" fill="#d9a441"/>' +
      '<circle cx="1" cy="-66" r="12" fill="#a9764f"/><path d="M-12,-65 C-15,-84 17,-84 14,-65 C8,-74 -4,-74 -12,-65 Z" fill="#2a2320"/><circle cx="-3" cy="-65" r="1.5" fill="#1c1512"/><circle cx="6" cy="-65" r="1.5" fill="#1c1512"/>' +
      '<g class="arm rest"><path d="M-12,-46 L-18,-24 M13,-46 L20,-24" stroke="#2f5a62" stroke-width="7" stroke-linecap="round"/></g>' +
      '<g class="arm sweep"><path d="M-12,-46 L10,-34 M13,-46 L22,-34" stroke="#2f5a62" stroke-width="7" stroke-linecap="round"/><path d="M24,-62 L32,-6" stroke="#b08a55" stroke-width="3"/><path d="M25,-8 h14 l5,9 h-22 Z" fill="#c9a86a"/></g>' +
      '<g class="arm light"><path d="M-12,-46 L-18,-24 M13,-46 L28,-62" stroke="#2f5a62" stroke-width="7" stroke-linecap="round"/><path d="M29,-64 l5,-10" stroke="#e6dfc6" stroke-width="2"/><circle cx="35" cy="-77" r="3.4" fill="#f6c46a"/></g>' +
      '<g class="arm cook"><path d="M-12,-46 L-18,-24 M13,-46 L30,-42" stroke="#2f5a62" stroke-width="7" stroke-linecap="round"/><path d="M30,-46 v18" stroke="#8a6a4a" stroke-width="2.6"/></g>' +
      '<g class="arm sing"><path d="M-12,-46 L-30,-58 M13,-46 L32,-58" stroke="#2f5a62" stroke-width="7" stroke-linecap="round"/><ellipse cx="2" cy="-59" rx="2.8" ry="3.4" fill="#4a2420"/><path class="note n1" d="M22,-84 v-14 l9,3 M22,-84 a3,2.4 0 1 1 -1,-1" stroke="#f0e6c4" stroke-width="2" fill="#f0e6c4"/><path class="note n2" d="M-22,-90 v-13 l8,3 M-22,-90 a3,2.4 0 1 1 -1,-1" stroke="#f0e6c4" stroke-width="2" fill="#f0e6c4"/></g>' +
      '<g class="arm write"><path d="M-12,-46 L-4,-30 M13,-46 L28,-40" stroke="#2f5a62" stroke-width="7" stroke-linecap="round"/></g>' +
      "</g></g>";
  }

  function build(node) {
    el = node;
    var stars = rep(70, function (i) { return '<circle cx="' + (-500 + r1(i, 1) * 1800).toFixed(0) + '" cy="' + (-420 + r1(i, 2) * 720).toFixed(0) + '" r="' + (0.7 + r1(i, 3) * 1.1).toFixed(1) + '"/>'; });
    var town = rep(17, function (i) {
      var x = -150 + i * 19, h = 10 + r1(i, 5) * 20, w = 15 + r1(i, 6) * 7;
      return '<path d="M' + x + "," + 438 + " v" + (-h).toFixed(0) + " l" + (w / 2).toFixed(0) + ",-8 l" + (w / 2).toFixed(0) + ",8 v" + h.toFixed(0) + ' Z"/>' + (r1(i, 7) > .35 ? '<rect class="tw" x="' + (x + 5) + '" y="' + (438 - h * .7).toFixed(0) + '" width="4" height="5"/>' : "");
    }) + '<path d="M58,438 v-46 l6,-16 l6,16 v46 Z"/>';
    var tufts = rep(60, function (i) { var x = -480 + i * 32 + r1(i, 8) * 20, y = 474 + r1(i, 9) * 26; return x > 172 && x < 740 && y < 490 ? "" : '<path d="M' + x.toFixed(0) + "," + y.toFixed(0) + " q-3,-10 -6,-14 M" + x.toFixed(0) + "," + y.toFixed(0) + " q0,-12 1,-18 M" + x.toFixed(0) + "," + y.toFixed(0) + ' q4,-9 8,-12"/>'; });
    var rain = rep(90, function (i) { var x = -500 + r1(i, 11) * 1800, y = -500 + r1(i, 12) * 1000; return "M" + x.toFixed(0) + "," + y.toFixed(0) + " l-5,24 "; });
    var ribs = rep(27, function (i) { return "M" + (270 + i * 15.6 - (i - 13) * .4).toFixed(0) + ",146 L" + (212 + i * 19.9).toFixed(0) + ",254 "; });
    var dirt = rep(26, function (i) { return '<ellipse cx="' + (250 + r1(i, 14) * 440).toFixed(0) + '" cy="' + (458 + r1(i, 15) * 4).toFixed(0) + '" rx="' + (1.4 + r1(i, 16) * 2.6).toFixed(1) + '" ry="1.3"/>'; }) + '<path d="M330,460 q8,-9 15,-2 q-7,5 -15,2 Z M548,460 q8,-9 15,-2 q-7,5 -15,2 Z M690,461 q-2,-10 -12,-6 q2,7 12,6 Z"/>';
    el.innerHTML =
      '<svg id="ig-svg" viewBox="0 60 760 460" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Your house at the edge of the town, cut away so that you can see inside">' +
      '<defs><linearGradient id="ig-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="s0"/><stop offset=".62" class="s1"/><stop offset="1" class="s2"/></linearGradient>' +
      '<radialGradient id="ig-glow"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".95"/><stop offset=".35" stop-color="#fbc266" stop-opacity=".42"/><stop offset="1" stop-color="#f3a84a" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="ig-spill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7cf80" stop-opacity=".55"/><stop offset="1" stop-color="#f7cf80" stop-opacity="0"/></linearGradient><clipPath id="ig-in"><path d="M236,252 H706 V464 H236 Z"/></clipPath></defs>' +
      '<rect x="-1500" y="-900" width="3800" height="1400" fill="url(#ig-sky)"/><g class="stars" fill="#f4f1de">' + stars + "</g>" +
      '<g id="ig-moon" transform="translate(112,140)"></g><g class="clouds"></g>' +
      '<path class="h1" d="M-1500,430 C-900,340 -500,400 -200,392 C40,384 120,340 300,356 C520,372 640,330 860,350 C1100,372 1500,330 2300,400 V700 H-1500 Z"/>' +
      '<g class="town">' + town + "</g>" +
      '<path class="h2" d="M-1500,452 C-800,420 -300,440 0,440 C200,440 500,424 900,432 C1300,440 1700,410 2300,440 V700 H-1500 Z"/>' +
      '<g class="rainfall"><path d="' + rain + '"/></g><g class="noise"></g>' +
      '<g class="tree"><path d="M796,480 C800,420 790,380 800,330" stroke-width="13"/><path d="M798,390 C780,360 768,350 760,330 M799,370 C820,340 828,330 842,318" stroke-width="7"/><g class="leaves"><ellipse cx="800" cy="292" rx="62" ry="40"/><ellipse cx="756" cy="318" rx="36" ry="25"/><ellipse cx="848" cy="306" rx="38" ry="27"/></g></g>' +
      '<path class="ground" d="M-1500,470 C-700,462 0,474 230,470 H712 C1000,474 1700,460 2300,470 V2600 H-1500 Z"/>' +
      '<path class="path" d="M232,471 C190,474 120,478 60,496 C10,512 -60,540 -160,600 L-70,600 C-10,556 50,520 100,506 C150,492 200,484 236,484 Z"/>' +
      '<g class="tufts">' + tufts + "</g>" +
      '<g class="fence"><path d="M-300,452 H52 M-300,464 H52"/>' + rep(15, function (i) { return '<path d="M' + (-290 + i * 24) + ',444 v32"/>'; }) + '<path d="M56,436 v44 M112,436 v44" stroke-width="6"/><path d="M58,446 L88,452 M58,470 L88,478 M88,448 v34" /></g>' +
      /* house */
      '<path d="M640,150 v-44 h34 v44 Z" class="stack"/><path d="M634,106 h46 v-8 h-46 Z" class="stack2"/><g class="smoke"><path d="M657,94 q-14,-16 0,-30 q14,-16 0,-34 q-12,-14 2,-30"/></g>' +
      '<rect class="wall" x="236" y="250" width="470" height="214"/><path class="wallshade" d="M236,250 H706 V268 H236 Z"/>' +
      '<path class="crack" d="M690,280 q-10,2 -9,12 q-8,-12 -12,-1 q2,8 8,12 q-6,10 4,15"/>' +
      /* window */
      '<rect x="500" y="290" width="96" height="86" class="pane"/><path d="M500,290 h96 v86 h-96 Z M548,290 v86 M500,333 h96" class="sash"/><path d="M492,378 h112" stroke="#8a6a4a" stroke-width="6" stroke-linecap="round"/>' +
      '<g class="shelf"><path d="M306,349 H420" stroke="#7d5a3c" stroke-width="6" stroke-linecap="round"/></g><g class="onwall"></g>' +
      /* stove */
      '<path d="M650,254 h16 v122 h-16 Z" fill="#3a4346"/><path d="M628,384 h64 v72 h-64 Z M622,378 h76 v9 h-76 Z M634,456 h8 v7 h-8 Z M680,456 h8 v7 h-8 Z" fill="#2c3538"/><rect x="640" y="414" width="40" height="28" rx="3" fill="#161c1e"/><g class="fire"><path d="M644,440 q4,-16 10,-10 q2,-14 9,-8 q8,-2 6,8 q8,-2 7,10 Z" fill="#ee8c3e"/><path d="M652,440 q3,-9 7,-6 q5,-4 8,6 Z" fill="#f8d27a"/></g><g class="pots"><path d="M644,380 v-14 h34 v14 Z" fill="#56666a"/></g><g class="steam"><path d="M654,352 q-6,-9 0,-17 M664,350 q6,-9 0,-18 M672,352 q-5,-8 1,-15"/></g><g class="stove-gifts"></g>' +
      /* armchair and table */
      '<path d="M562,462 v-46 q0,-32 32,-32 q32,0 32,32 v46 Z" fill="#7a4a42"/><path d="M556,462 v-30 q0,-8 8,-8 q8,0 8,8 v4 h44 v-4 q0,-8 8,-8 q8,0 8,8 v30 Z" fill="#91594e"/><g class="chair-gifts"></g>' +
      '<path d="M344,462 v-32 h28 v32 M344,430 v-46" stroke="#6b4a33" stroke-width="5" fill="none" stroke-linecap="round"/><g class="chair2"></g>' +
      '<path d="M374,416 H476 M386,418 V462 M464,418 V462" stroke="#8a5f3e" stroke-width="7" stroke-linecap="round"/><g class="food"></g><g class="tabletop"></g>' +
      '<g class="lampbody"><path d="M388,413 h14 l-3,-8 h-8 Z M392,405 v-6 h6 v6" fill="#a3823f"/><path d="M389,399 q-2,-14 6,-20 q8,6 6,20 Z" class="chimneyglass"/></g>' +
      '<g class="floorstuff"></g><g class="dirt">' + dirt + "</g>" +
      '<rect x="230" y="462" width="482" height="8" class="boards"/><g class="under"></g>' +
      '<rect class="dark" x="236" y="250" width="470" height="212"/>' +
      '<g clip-path="url(#ig-in)"><g class="glow one"><circle cx="395" cy="388" r="150" fill="url(#ig-glow)"/></g><g class="glow all"><circle cx="395" cy="388" r="170" fill="url(#ig-glow)"/><circle cx="300" cy="300" r="120" fill="url(#ig-glow)"/><circle cx="480" cy="292" r="130" fill="url(#ig-glow)"/><circle cx="640" cy="310" r="140" fill="url(#ig-glow)"/></g><g class="glow fireglow"><circle cx="660" cy="430" r="90" fill="url(#ig-glow)"/></g></g>' +
      '<g class="flames"><path class="fl one" d="M395,397 q-4,-6 0,-13 q4,7 0,13 Z"/><g class="fl all"><path d="M300,284 v-20 M480,280 v-16 M618,284 v-20" stroke="#6b4a33" stroke-width="2" fill="none"/><circle cx="300" cy="288" r="5"/><circle cx="480" cy="284" r="5"/><circle cx="618" cy="288" r="5"/></g></g>' +
      '<g class="spill"><path d="M236,470 H706 L790,560 H140 Z" fill="url(#ig-spill)"/></g>' +
      /* shell */
      '<path class="shell" d="M228,250 h10 v90 h-10 Z M704,250 h10 v216 h-10 Z"/><g class="doorleaf"><path d="M229,342 h9 v120 h-9 Z"/><path class="ajar" d="M229,342 l-26,8 v118 l26,-6 Z"/><circle cx="209" cy="410" r="2.6" fill="#d9b765"/></g>' +
      '<path class="roof" d="M196,258 L262,142 H680 L746,258 Z"/><path class="ribs" d="' + ribs + '"/><path class="eave" d="M192,258 H750"/>' +
      '<g class="outside"></g><g class="letters"></g><g class="cat"></g><g class="crowd"></g><g class="guest"></g>' + keeper() +
      '<g class="fog"><path d="M-1500,430 q200,-30 400,0 t400,0 t400,0 t400,0 t400,0 t400,0 t400,0 t400,0 V500 H-1500 Z"/></g>' +
      "</svg>";
    if (!root.matchMedia || !reduced.matches) el.classList.add("moves");
  }

  /* Seen from Pretoria the growing Moon is lit on the left. */
  function moon(m) {
    var r = 25, a = m.angle % 360, k = Math.cos(a * Math.PI / 180), wax = a < 180, rx = Math.abs(k) * r;
    var outer = wax ? "0" : "1", inner = (k > 0) === wax ? "1" : "0";
    var d = "M0," + -r + " A" + r + "," + r + " 0 0 " + outer + " 0," + r + " A" + rx.toFixed(2) + "," + r + " 0 0 " + inner + " 0," + -r + " Z";
    $("#ig-moon").innerHTML = '<circle r="' + (r + 26) + '" class="halo" opacity="' + (m.lit * .16).toFixed(2) + '"/><circle r="' + r + '" class="moondark"/><path d="' + d + '" class="moonlit"/>';
  }
  function sky(sk) {
    ["small", "dawn", "day", "dusk", "night"].forEach(function (p) { document.body.classList.toggle("part-" + p, sk.part === p); });
    ["rain", "storm", "wind", "fog", "cloud"].forEach(function (w) { el.classList.toggle("w-" + w, sk.tags.indexOf(w) >= 0); });
    moon(sk.moon);
    var n = sk.tags.indexOf("cloud") >= 0 || sk.tags.indexOf("storm") >= 0 ? 7 : sk.tags.indexOf("clear") >= 0 ? 0 : 3;
    $(".clouds").innerHTML = rep(n, function (i) {
      var x = -260 + i * 210 + r1(i, 21) * 90, y = 60 + r1(i, 22) * 150, s = .8 + r1(i, 23) * .8;
      return '<g transform="translate(' + x.toFixed(0) + "," + y.toFixed(0) + ") scale(" + s.toFixed(2) + ')"><path d="M-80,12 C-84,-6 -56,-12 -46,-8 C-38,-30 0,-32 10,-12 C26,-24 58,-14 54,2 C78,0 84,12 72,14 Z"/></g>';
    });
  }
  function gifts(s) {
    function g(k) { var n = s.gifts[k]; return n ? '<g class="gift g-' + k + '">' + GIFT[k][0] + (n > 1 ? GIFT[k][1] : "") + "</g>" : ""; }
    $(".onwall").innerHTML = ["mark", "frame", "clock", "rack", "spoon", "wishes", "hush", "buttons", "curtain", "pebbles"].map(g).join("");
    $(".stove-gifts").innerHTML = g("ember") + g("pot"); $(".chair-gifts").innerHTML = g("blanket"); $(".chair2").innerHTML = g("chair");
    $(".tabletop").innerHTML = g("salt") + g("pen"); $(".floorstuff").innerHTML = g("sand") + g("water"); $(".under").innerHTML = g("cool") + g("door");
    $(".outside").innerHTML = g("stair") + g("chime") + g("lantern") + g("frog") + g("vane");
    el.classList.toggle("greendoor", !!s.gifts.door); el.classList.toggle("haspot", !!s.gifts.pot);
    el.classList.toggle("nominute", s.gifts.clock > 1);
  }
  var CATS = [null, [8, 446, .8], [66, 484, 1], [56, 436, 1], [212, 470, 1], [262, 462, 1], [520, 462, 1], [594, 424, 1], [604, 424, 1]];
  function cat(n, away) {
    var a = CATS[Math.min(n, 8)];
    $(".cat").innerHTML = a ? '<g transform="translate(' + a[0] + "," + a[1] + ") scale(" + a[2] + ')">' + (n >= 6
      ? '<path d="M-20,0 q-4,-16 14,-17 q22,-1 22,17 Z" fill="#3a3230"/><circle cx="-12" cy="-11" r="7" fill="#3a3230"/><path d="M-18,-15 l1,-7 l5,4 M-9,-17 l5,-5 l0,8" fill="#3a3230"/><path d="M14,-3 q10,-2 6,-10" stroke="#3a3230" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-16,-11 h3 M-10,-11 h3" stroke="#d9b765" stroke-width="1.2"/>'
      : '<path d="M-9,0 q-3,-20 5,-24 q12,2 11,24 Z" fill="#3a3230"/><circle cx="-3" cy="-27" r="7" fill="#3a3230"/><path d="M-9,-30 l0,-8 l6,4 M-1,-33 l5,-5 l1,9" fill="#3a3230"/><path d="M7,-2 q12,0 8,-13" stroke="#3a3230" stroke-width="3.6" fill="none" stroke-linecap="round"/><circle cx="-6" cy="-28" r="1.2" fill="#e9c46a"/><circle cx="-1" cy="-28" r="1.2" fill="#e9c46a"/>') + "</g>" : "";
  }
  var STAND = { sweep: 330, light: 368, cook: 606, sing: 518, sit: 594, write: 356, door: 262, rest: 520, step: 178 };
  function pose(name, x) {
    var k = $("#ig-keeper"), y = 462;
    k.setAttribute("class", "p-" + name);
    if (name === "sit") y = 446; if (x === STAND.step) y = 472; if (name === "write") y = 450;
    k.style.transform = "translate(" + (x == null ? STAND[name] || STAND.rest : x) + "px," + y + "px)";
  }
  function noise(n) {
    $(".noise").innerHTML = rep(Math.max(0, n - 2), function (i) { var r = 262 + i * 34; return '<path style="animation-delay:' + (-i * .7) + 's" d="M' + (471 - r) + ",452 A" + r + "," + (r * .92).toFixed(0) + " 0 0 1 " + (471 + r) + ',452"/>'; });
    /* unanswered paper drifts up around the table */
    $(".letters").innerHTML = rep(Math.max(0, Math.min(8, n - 2)), function (i) { var x = [420, 356, 448, 520, 300, 478, 540, 396][i], y = i < 1 ? 409 : 459 - (i % 2) * 2; return '<path transform="translate(' + x + "," + y + ") rotate(" + ((r1(i, 31) - .5) * 24).toFixed(0) + ')" d="M-9,0 h18 l2,-7 h-18 Z" fill="#f3efdf" stroke="#b9ae90" stroke-width=".8"/>'; });
  }
  function food(done) {
    var h = "";
    if (done.indexOf("bread") >= 0) h += '<path d="M448,412 q-2,-15 13,-15 q15,0 13,15 Z" fill="#c98f4e"/><path d="M455,403 l5,-4 M463,403 l5,-4" stroke="#f0d5a0" stroke-width="1.8"/>';
    if (done.indexOf("sweet") >= 0) h += '<path d="M406,412 h26 l-4,-9 h-18 Z" fill="#e8c9b8"/><path d="M409,403 q10,-12 20,0 Z" fill="#c26a6a"/><circle cx="419" cy="395" r="2.6" fill="#a5303a"/>';
    if (done.indexOf("soup") >= 0) h += '<path d="M354,412 h0 M430,412 q-9,0 -10,-9 h22 q-1,9 -12,9 Z" fill="#dfe6da"/>';
    $(".food").innerHTML = h;
  }
  function guest(ids, how) {
    var g = $(".guest");
    if (!ids || !ids.length) { g.innerHTML = ""; return; }
    g.innerHTML = ids.map(function (id, i) {
      var small = { gullop: 1, emberly: 1 }[id], x = id === "emberly" ? 540 : ids.length > 1 ? 300 + i * 172 : 318, y = id === "gullop" ? 412 : 462;
      if (id === "gullop") x = 424; if (id === "ferrow") x = ids.length > 1 ? x : 330;
      return '<g transform="translate(' + x + "," + y + ')"><g class="arriving a-' + IG.byId[id].kind + '" style="animation-delay:' + i * .4 + 's"><g class="idle a-' + IG.byId[id].kind + '">' + (small ? '<g transform="scale(' + (id === "gullop" ? .62 : .9) + ')">' : "<g>") + IG.FIG[id]() + "</g></g></g></g>";
    }).join("");
  }
  /* everyone, on the last night */
  function crowd(ids) {
    /* a few have their own favourite spot; everybody else spreads out, leaving the cat its chair */
    var own = { ferrow: [128, 478, .95], undermarrow: [433, 474, .5], lull: [548, 372, .5], gullop: [404, 412, .45], emberly: [664, 472, .5], fennimoth: [204, 332, .5], mim: [214, 474, .6], averill: [76, 500, .72] };
    var room = [[330, 462, .74], [476, 462, .74], [528, 462, .72], [294, 462, .7], [668, 462, .72], [402, 464, .7], [44, 492, .74], [365, 466, .62], [500, 466, .62], [446, 466, .62], [104, 506, .76], [10, 478, .7], [160, 500, .74], [264, 494, .78], [340, 500, .78], [420, 502, .78], [500, 500, .78]], at = {}, n = 0;
    ids.forEach(function (id) { at[id] = own[id] || room[n++ % room.length]; });
    var order = ids.slice().sort(function (a, b) { return at[a][1] - at[b][1] || at[b][2] - at[a][2]; });
    $(".crowd").innerHTML = order.map(function (id, i) { var a = at[id]; return '<g transform="translate(' + a[0] + "," + a[1] + ") scale(" + a[2] + ')"><g class="arriving a-' + IG.byId[id].kind + '" style="animation-delay:' + (i % 6) * .12 + 's">' + IG.FIG[id]() + "</g></g>"; }).join("");
  }
  function lit(done) {
    var all = done.indexOf("lamps") >= 0, one = done.indexOf("onelamp") >= 0;
    el.classList.toggle("lit-all", all); el.classList.toggle("lit-one", one && !all);
    el.classList.toggle("swept", done.indexOf("floor") >= 0);
    el.classList.toggle("sweptstep", done.indexOf("step") >= 0);
    el.classList.toggle("cooking", ["soup", "bread", "sweet"].some(function (t) { return done.indexOf(t) >= 0; }));
  }
  IG.scene = { build: build, sky: sky, gifts: gifts, cat: cat, pose: pose, noise: noise, food: food, guest: guest, crowd: crowd, lit: lit, STAND: STAND };
})(window);
