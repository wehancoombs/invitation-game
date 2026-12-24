/* Plays the real game by pressing the real buttons. In the browser console:
   document.head.append(Object.assign(document.createElement("script"), { src: "tests/play.js" }))   then   await play({ upTo: 60 })  */
window.play = async function (o) {
  o = o || {};
  const T = [], errs = new Set(), $ = q => [...document.querySelectorAll(q)], S = () => IG_debug.get(), E = IG.engine;
  const onerr = e => errs.add(e.message); addEventListener("error", onerr);
  const tick = ms => new Promise(r => setTimeout(r, ms || 0));
  const btn = t => $("#page button").find(b => !b.disabled && b.textContent.startsWith(t));
  const say = () => $("#page p, #page li, #page h2.who").forEach(n => T.push(n.textContent));
  let clicks = 0, tallest = {}; const press = b => { if (!b) throw new Error("no button in " + S().phase); clicks++; b.click(); };
  if (o.fresh) { IG_debug.set(Object.assign(E.newGame(o.seed || Date.now()), { sky: S().sky })); }
  let aim, guard = 0;
  while (S().night < (o.upTo || 60) && S().phase !== "ended" && guard++ < 5000) {
    const s = S(), p = s.phase + (s.phase === "visit" && s.shown ? "+" : "");
    if (document.documentElement.scrollWidth > innerWidth + 1) errs.add("sideways scroll: " + p);
    $("#page button:not(.more)").forEach(b => { const r = b.getBoundingClientRect(); if (r.height < 43) errs.add("small button " + b.textContent); });
    { const a = $(".act button:not(.more)"), r = a.length ? a[a.length - 1].getBoundingClientRect() : { bottom: 1e9 }; if (r.bottom > innerHeight + 1) errs.add("button out of sight: " + p); }
    tallest[p] = Math.max(tallest[p] || 0, document.getElementById("page").scrollHeight);
    if (p === "title") { press(btn("Open the house") || btn("Begin with")); if ($("#ask[open] button")[0]) press($("#ask button")[0]); while (S().phase === "title") await tick(50); }
    else if (p === "prepare") {
      T.push("=== NIGHT " + s.night + ", " + IG.NOISE[s.noise]); say();
      aim = s.signs.map(i => IG.byId[i])[0] || IG.byId[s.about[0]];
      const all = IG.TASKS.flatMap(t => t.options.map(x => ({ tag: x.tag, task: t.label, label: x.label })));
      while (S().hoursLeft) {
        const can = all.filter(a => E.canDo(S(), a.tag));
        let pick = can.find(a => a.tag === "window") || (Math.random() < (o.care == null ? .8 : o.care) && can.find(a => aim.loves.includes(a.tag))) || can[Math.floor(Math.random() * can.length)];
        press($(".task").find(b => b.textContent === pick.task)); press($(".option").find(b => b.textContent.startsWith(pick.label)));
      }
      $(".log p").forEach(n => T.push(n.textContent)); press(btn("Sit down"));
    } else if (p === "letter") {
      const rest = o.always ? false : s.noise >= 4 || (s.about.some(i => E.guest(s, i).trust >= 2) && Math.random() < .5);
      if (rest) press(btn("Don’t write")); else {
        press($(".chip").find(b => b.dataset.k === "to-" + aim.kind));
        const k = E.truths(s).find(x => aim.loves.includes(x)); if (k) press($(".chip").find(b => b.dataset.k === "about-" + k));
        T.push("[LETTER] " + $(".paper p").map(n => n.textContent).join(" / ")); press(btn("Send it"));
      }
    } else if (p === "visit") { say(); press(btn("Wait")); }
    else if (p === "visit+") { const c = $(".choice"); if (c.length) press(c[Math.random() < .65 ? 0 : 1]); else { say(); press(btn("Say good") || btn("Go to bed")); } }
    else if (p === "morning") { say(); press(btn("Next")); while (S().phase === "morning") await tick(4); }
    else if (p === "finale") { say(); press($("#page button")[0]); }
    if (guard % 25 === 0) await tick();
  }
  say(); removeEventListener("error", onerr);
  const n = {}; T.forEach(t => n[t] = (n[t] || 0) + 1);
  const repeated = Object.entries(n).filter(e => e[1] > 2 && e[0].length > 24).sort((a, b) => b[1] - a[1]).slice(0, 12);
  return { night: S().night, phase: S().phase, clicks, met: E.met(S()).length, errs: [...errs], tallest, repeated, text: T.join("\n") };
};
