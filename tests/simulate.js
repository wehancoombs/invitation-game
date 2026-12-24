/* node tests/simulate.js [games] : different kinds of host play whole games. */
const IG = require("./load.js"), E = IG.engine, N = +process.argv[2] || 150;
const pick = a => a[Math.floor(Math.random() * a.length)];
const ALL = IG.TASKS.flatMap(t => t.options.map(o => o.tag));
const known = {}; // what an attentive player can work out from taste/near/after a visit
function fill(s, wants) { for (const w of wants) if (w && E.canDo(s, w)) E.doTask(s, w); }

const hosts = {
  /* reads the signs, sits at the window, suits the house to one guest, rests when it gets loud */
  attentive(s) {
    E.doTask(s, "window");
    let id = s.heard[0], L = s.learned;
    const cand = s.signs.filter(i => L[i].taste || L[i].near);
    if (cand.length) id = cand[0];
    const rest = s.noise >= 4 || (s.noise <= 3 && s.about.some(i => E.guest(s, i).trust >= 2) && Math.random() < 0.6);
    const t = IG.byId[rest ? (s.about.find(i => E.guest(s, i).trust >= 2) || id) : id];
    if (t) fill(s, t.loves.filter(k => ALL.includes(k)));
    if (t && !t.loves.includes("idle")) while (s.hoursLeft) { const o = ALL.filter(x => E.canDo(s, x) && !t.hates.includes(x) && !(t.loves.includes("dust") && x === "floor") && !(t.loves.includes("dark") && /lamp/.test(x)) && !(t.hates.includes("still") && x === "hearth")); if (!o.length) break; E.doTask(s, pick(o)); }
    if (rest || !t) return null;
    const tr = E.truths(s);
    return { to: t.kind, about: t.loves.find(k => tr.includes(k)) || "honest", close: "open" };
  },
  /* does whatever, writes two nights in three */
  casual(s) { while (s.hoursLeft && Math.random() < 0.95) { const o = ALL.filter(x => E.canDo(s, x)); E.doTask(s, pick(o)); }
    return Math.random() < 0.67 ? { to: pick(IG.TO).id, about: pick(E.truths(s)), close: pick(["open", "open", "glad"]) } : null; },
  /* writes every single night, as hard as possible */
  insistent(s) { while (s.hoursLeft) E.doTask(s, pick(ALL.filter(x => E.canDo(s, x))));
    return { to: pick(IG.TO).id, about: pick(E.truths(s)), close: pick(["glad", "please"]) }; },
  /* suits the house to a guest and writes the quietest letter, but never once leaves the pen alone */
  polite(s) { E.doTask(s, "window"); const t = IG.byId[s.heard[0] || s.about[0]]; fill(s, t.loves.filter(k => ALL.includes(k)));
    const tr = E.truths(s); return { to: t.kind, about: t.loves.find(k => tr.includes(k)) || "honest", close: "open" }; },
  /* always the same evening */
  habitual(s) { fill(s, ["floor", "soup", "onelamp", "hearth"]); return s.night % 3 ? { to: "any", about: "soup", close: "open" } : null; }
};
const skies = [["day", "full", "rain", "cloud", "mild", "wind"], ["night", "waxing", "clear", "warm"], ["small", "new", "calm", "cold"], ["dusk", "waning", "storm", "rain", "warm"], ["dawn", "full", "clear", "dry", "cold"], ["day", "waxing", "clear", "hot", "dry"], ["night", "waning", "cloud"], ["small", "new"]];
const q = (a, p) => a.slice().sort((x, y) => x - y)[Math.floor((a.length - 1) * p)];
for (const [name, host] of Object.entries(hosts)) {
  const ends = [], kinds = {}, metN = [], streaks = [], firstV = [], firstU = []; let unfinished = 0, nights = 0, rep = 0;
  for (let i = 0; i < N; i++) {
    const s = E.newGame(Math.random() * 1e9), sky = { tags: skies[i % skies.length] };
    let run = 0, worst = 0, fv = 0, fu = 0, done = false;
    while (s.night < 70) {
      E.beginNight(s, sky);
      if (s.finale) { done = true; break; }
      const r = E.wait(s, host(s)); nights++; kinds[r.type] = (kinds[r.type] || 0) + 1;
      if (r.ask) E.host(s, Math.random() < 0.65 ? IG.byId[r.id].choices.findIndex(c => c.ease) : 1);
      E.leaving(s);
      const none = ["near", "loud", "empty"].includes(r.type);
      run = none ? run + 1 : 0; worst = Math.max(worst, run);
      if (!none && !fv) fv = s.night; if (["uncalled", "duet"].includes(r.type) && !fu) fu = s.night;
      E.morning(s);
    }
    done ? ends.push(s.night) : unfinished++; metN.push(E.met(s).length); streaks.push(worst); firstV.push(fv || 70); firstU.push(fu || 70);
  }
  console.log("\n" + name.toUpperCase(), "| ending night: " + (ends.length ? [0.1, 0.5, 0.9].map(p => q(ends, p)).join(" / ") : "-"), "| never ended in 70:", unfinished + "/" + N,
    "| met median", q(metN, .5), "| first visit", q(firstV, .5), "(90%:" + q(firstV, .9) + ") | first uncalled", q(firstU, .5), "| longest empty run", q(streaks, .5), "(90%:" + q(streaks, .9) + ")");
  console.log("  nights:", Object.entries(kinds).map(([k, v]) => k + " " + Math.round(100 * v / nights) + "%").join(", "));
}
