/* node tests/check.js : is the game complete and fair under every sky? */
const IG = require("./load.js"), assert = require("assert");
const G = IG.GUESTS, E = IG.engine;
const tags = new Set(Object.keys(IG.ABOUT).concat(G.map(g => g.gift[0])));
assert(G.length >= 20);
assert.equal(new Set(G.map(g => g.id)).size, G.length);
for (const g of G) {
  for (const k of [...g.loves, ...g.hates]) assert(tags.has(k), g.id + " taste " + k);
  for (const f of ["when", "ask", "more", "final", "title"]) assert(g[f], g.id + " " + f);
  if (!g.special) for (const f of ["sign", "sign2", "taste", "near", "leave", "uncalled"]) assert(g[f], g.id + " " + f);
  assert(g.choices.length === 2 && g.choices.some(c => c.ease) && g.again.length === 2 && g.gift.length === 3);
}
for (const g of G) assert(IG.HOUSE[g.gift[0]], g.gift[0]);
for (const d of IG.DUETS) assert(IG.byId[d.a] && IG.byId[d.b]);
assert.equal(new Set(IG.DUETS.map(d => d.a)).size, IG.DUETS.length, "duets are keyed by first guest");

// real, independently published Moon times (UTC)
const near = (iso, want) => { const a = IG.sky.moonAngle(new Date(iso)); const d = Math.abs(((a - want + 540) % 360) - 180); assert(d < 0.6, iso + " angle " + a); };
near("2026-08-12T17:37:00Z", 0);   // new Moon, total solar eclipse
near("2026-03-03T11:38:00Z", 180); // full Moon, total lunar eclipse
near("2026-12-24T01:28:00Z", 180); // full Moon
near("2024-04-08T18:21:00Z", 0);   // new Moon, total solar eclipse
assert.equal(IG.sky.hourOf(new Date("2026-06-01T22:30:00Z")).clock, "00:30");

// every plausible sky must offer enough guests, of every kind, to reach the end
const parts = ["small", "dawn", "day", "dusk", "night"], moons = ["new", "waxing", "full", "waning"];
const weathers = [[], ["clear"], ["clear", "dry"], ["clear", "calm"], ["clear", "calm", "dry"], ["clear", "wind"], ["clear", "wind", "dry"], ["wind"], ["calm"], ["dry"], ["cloud"], ["cloud", "calm"], ["cloud", "wind"], ["cloud", "dry"],
  ["rain", "cloud"], ["rain", "cloud", "wind"], ["rain", "cloud", "calm"], ["storm", "rain"], ["storm", "rain", "wind"], ["fog", "cloud"], ["fog", "cloud", "calm"]];
const temps = [["hot", "warm"], ["warm"], ["mild"], ["cold"], []];
let min = 99, minAt, low = 0, n = 0; const seen = {};
IG.SKIES = [];
for (const p of parts) for (const m of moons) for (const w of weathers) for (const t of temps) {
  const sky = { tags: [p, m, ...w, ...t] }, el = E.eligible(sky); n++;
  el.forEach(g => seen[g.id] = (seen[g.id] || 0) + 1);
  if (el.length < min) { min = el.length; minAt = sky.tags; }
  if (el.length < 10) { low++; IG.SKIES.push(sky.tags.join(" ") + ":" + el.length); }
}
console.log("skies checked:", n, "| fewest guests about:", min, "(" + minAt.join(", ") + ")", "| skies under 10:", low);
IG.SKIES.slice(0, 12).forEach(x => console.log("  ", x));
console.log("share of skies each guest travels in:", Object.entries(seen).sort((a, b) => a[1] - b[1]).map(([k, v]) => k + " " + Math.round(100 * v / n) + "%").join(", "));
assert(min >= IG.RULES.meet, "some sky can't reach the ending");
console.log("ok");
