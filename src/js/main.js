/* The screens. Everything shown is worked out from the save, so you can stop anywhere and come back to the same place. */
(function () {
  "use strict";
  var IG = window.IG, E = IG.engine, S = IG.scene, KEY = "invitation-game-1", s, page, bar, lastPhase, canSave = true;
  var LIKES = { floor: "a swept floor", step: "a clean step", onelamp: "one low lamp", lamps: "every lamp lit", soup: "soup", bread: "bread", sweet: "something sweet", oldsong: "an old song", silly: "a silly song", hum: "humming", still: "someone sitting still", dust: "an unswept floor", dark: "an unlit house", idle: "an evening left unfinished",
    salt: "the salt dish", frog: "the frog", stair: "the extra stair", chime: "the chime of keys", water: "the full basin", door: "the good door", buttons: "the button jar", blanket: "the blanket", cool: "the cold place under the floor", sand: "the line of sand", ember: "the coal that won't go out", frame: "the empty frame", wishes: "the jar of wishes", mark: "the blue line", vane: "the weathercock", spoon: "the spoon", chair: "the second chair", lantern: "the lantern", pot: "the copper pot", curtain: "the curtain", rack: "the letter rack" };

  function h(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === "on") n.addEventListener("click", attrs[k]); else if (k === "html") n.innerHTML = attrs[k]; else if (attrs[k] != null && attrs[k] !== false) n.setAttribute(k, attrs[k] === true ? "" : attrs[k]); });
    [].concat(kids == null ? [] : kids).forEach(function (c) { if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c.replace(/'/g, "’")) : c); });
    return n;
  }
  function P(t, cls) { return t == null ? null : h("p", { "class": cls }, t); }
  function B(t, fn, cls) { return h("button", { type: "button", "class": cls || "go", on: fn }, t); }
  /* the buttons for a page: they stay at the bottom edge, so there is always something in view to press */
  function act() { return h("div", { "class": "act" }, [].slice.call(arguments).concat(h("button", { type: "button", "class": "more", on: function () { var a = page.querySelector(".act"); scroller().scrollBy({ top: Math.max(120, a.getBoundingClientRect().top - (scroller() === window ? document.getElementById("scene").offsetHeight : 0) - 60) }); } }, "More below \u2193"))); }
  function scroller() { var p = document.getElementById("panel"); return getComputedStyle(p).overflowY === "auto" ? p : window; }
  /* say so when there are words hidden under the buttons */
  function cue() {
    var a = page.querySelector(".act"), p = scroller(), d = document.documentElement; if (!a) return;
    var left = p === window ? d.scrollHeight - innerHeight - window.scrollY : p.scrollHeight - p.clientHeight - p.scrollTop;
    a.classList.toggle("hidden-below", left > 24);
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(s)); canSave = true; } catch (e) { canSave = false; } }
  function load() {
    try { var o = JSON.parse(localStorage.getItem(KEY)); return o && o.v === 1 && o.guests && o.night > 0 ? o : null; } catch (e) { return null; }
  }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function names(ids) { var a = ids.map(function (i) { return IG.byId[i].name; }); return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; }

  /* bring something up from behind the buttons */
  function near(q) {
    var n = page.querySelector(q), a = page.querySelector(".act"); if (!n || !a) return;
    var d = n.getBoundingClientRect().bottom + 14 - a.getBoundingClientRect().top; if (d > 0) scroller().scrollBy(0, d);
    cue();
  }

  /* ---------- drawing */
  function paintScene() {
    if (s.sky) { S.sky(s.sky); IG.sound.weather(s.sky, s.noise); }
    S.gifts(s); var party = s.phase === "ended" || (s.phase === "finale" && s.fstep > 1);
    S.cat(party ? 8 : s.cat); S.noise(s.noise); S.lit(party ? ["lamps", "floor", "step", "bread"] : s.done); S.food(s.done);
    var r = s.result, here = s.phase === "visit" && s.shown && r;
    if (s.phase === "ended") S.crowd(s.gathered || []); else if (s.phase === "finale") S.crowd(finaleSoFar()); else S.crowd([]);
    S.guest(here && r.id && (r.type === "called" || r.type === "uncalled" || r.type === "duet" || r.type === "post") ? [r.id].concat(r.id2 || []) : null);
    if (s.phase === "letter") S.pose("write");
    else if (s.phase === "visit") S.pose(here && r.id && s.guests[r.id] ? "rest" : "sit");
    else if (s.phase === "finale" || s.phase === "ended") S.pose(s.fstep > 5 || s.phase === "ended" ? "rest" : "write", s.fstep > 5 || s.phase === "ended" ? 246 : null);
    else if (s.phase === "prepare" && s.lastTask) S.pose(s.lastTask[0], s.lastTask[1] === "step" ? S.STAND.step : null);
    else S.pose("rest");
  }
  function skyLine() {
    var k = s && s.sky; bar.sky.textContent = "";
    if (!k) return;
    bar.sky.appendChild(h("span", {}, k.clock));
    bar.sky.appendChild(h("span", {}, k.moon.name));
    bar.sky.appendChild(h("span", {}, k.weather ? k.weather.words + (k.clock === "test" ? "" : ", " + k.weather.temp + "°") : "weather out of reach"));
  }
  function show(kids, focus) {
    page.textContent = ""; [].concat(kids).forEach(function (k) { if (k) page.appendChild(k); });
    var fresh = lastPhase !== s.phase + (s.shown || "") + (s.fstep || "") + s.night; lastPhase = s.phase + (s.shown || "") + (s.fstep || "") + s.night;
    page.classList.remove("in"); if (fresh || focus) { void page.offsetWidth; page.classList.add("in"); document.getElementById("panel").scrollTop = 0; if (s.phase !== "title") window.scrollTo(0, 0); page.focus({ preventScroll: true }); }
    cue();
  }
  function render() {
    skyLine(); paintScene();
    document.body.setAttribute("data-phase", s.phase);
    ({ title: title, prepare: prepare, letter: letter, visit: visit, morning: morning, finale: finale, ended: ended })[s.phase]();
  }
  function to(fn) { return function () { fn(); save(); render(); }; }

  /* ---------- title */
  function title() {
    var old = load();
    show([h("h1", {}, "The Invitation Game"),
      P("You can't make a guest come. You can sweep, and light a lamp, and put something on the stove, and say that the door's open."),
      P("Then it's up to them."),
      P("The hour, the Moon and the weather are the real ones over Pretoria East. There's no score and no hurry, and your place is always kept.", "small"),
      act(old ? B("Go back to your house", function () { s = old; render(); }) : B("Open the house", evening),
      old ? B("Begin with another house", function () { ask("Leave this house for a new one? The old one, and everything the guests left in it, will be gone.", "Begin again", fresh); }, "soft") : null)]);
  }
  function fresh() { s = E.newGame(Date.now() ^ (Math.random() * 1e9)); s.night = 0; evening(); }
  function evening() {
    page.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
    var slow = setTimeout(function () { var a = page.querySelector(".act"); if (a) a.appendChild(P("Looking up at the sky\u2026", "small")); }, 350);
    IG.sky.read().then(function (sk) {
      clearTimeout(slow);
      s.sky = sk; s.shown = false; s.lastTask = null; s.open = null; s.draft = null; E.beginNight(s, sk); save(); render();
    });
  }

  /* ---------- getting ready */
  function partLine() {
    var k = s.sky, out = [];
    if (k.part === "day") out.push("Out there it's still the middle of the day. The house keeps its own evening, but it's the daytime people who are on the road.");
    else if (k.part === "dawn") out.push("Out there it's nearly morning. The house keeps its own evening, but it's the early people who are on the road.");
    else if (k.part === "small") out.push("It's the small hours out there. Only certain people are on the road.");
    if (!k.weather) out.push("You can't make out the weather from here tonight, so whoever travels by weather will be staying in.");
    return out.length ? P(out.join(" "), "small") : null;
  }
  function prepare() {
    var known = s.about.filter(function (id) { return E.guest(s, id).visits; }), left = s.hoursLeft, kids = [];
    kids.push(P(s.opener, "opener"));
    if (s.hint) kids.push(P(s.hint, "hint"));
    if (s.night === 1 || (s.sky.part !== s.lastPart && !s.done.length)) kids.push(partLine());
    if (!s.finale) {
      var ul = h("ul", { "class": "signs" });
      s.signs.filter(function (id) { return !E.guest(s, id).visits; }).forEach(function (id) {
        /* a sign, then a second sign, and once you've watched them from the window, what you learned */
        var x = IG.byId[id], L = s.learned[id], now = s.heard.indexOf(id) >= 0;
        ul.appendChild(h("li", { "class": now ? "heard" : null }, L.taste && !now && L.seen % 3 === 2 ? h("em", {}, x.taste) : L.seen % 2 ? x.sign : x.sign2));
      });
      if (known.length) ul.appendChild(h("li", { "class": "known" }, "Out tonight, among people you know: " + names(known) + "."));
      if (ul.children.length) kids.push(h("h2", {}, "Who's about"), ul);
    }
    if (s.night === 1 && !s.done.length) kids.push(P("Each job takes an hour. Different guests like different houses, so there's no right way to do it. Sitting by the window tells you more about who's out there.", "small"));
    var acts = [];
    acts.push(h("h2", {}, left ? (left === 1 ? "One hour left" : cap(["", "", "two", "three", "four"][left]) + " hours to get ready") : "The evening's ready"));
    if (s.log.length) kids.push(h("div", { "class": "log" }, s.log.map(function (l) {
      var x = l.notice && IG.byId[l.notice];
      return h("div", {}, [P(l.did), x ? P(E.guest(s, x.id).visits ? "That's " + x.name + " out there, some way off, not in any hurry." : x.taste, "noticed") : null]);
    })));
    if (left) {
      var row = h("div", { "class": "tasks" });
      IG.TASKS.forEach(function (t) {
        var free = t.options.some(function (o) { return E.canDo(s, o.tag); });
        row.appendChild(h("button", { type: "button", "class": "task" + (s.open === t.id ? " open" : ""), "aria-expanded": s.open === t.id ? "true" : "false", disabled: !free, on: function () { s.open = s.open === t.id ? null : t.id; render(); var o = page.querySelector(".options button:not([disabled])"); if (o) { o.focus({ preventScroll: true }); } } }, t.label));
      });
      acts.push(row);
      var t = IG.TASKS.filter(function (x) { return x.id === s.open; })[0];
      if (t) acts.push(h("div", { "class": "options" }, t.options.map(function (o) {
        return h("button", { type: "button", "class": "option", disabled: !E.canDo(s, o.tag), on: function () { E.doTask(s, o.tag); s.lastTask = [t.id, o.tag]; s.open = null; s.lastPart = s.sky.part; IG.sound.task(o.tag); save(); render(); page.focus({ preventScroll: true }); near(".log > div:last-child"); } }, [h("b", {}, o.label), h("span", {}, s.done.indexOf(o.tag) >= 0 ? "done" : o.hint)]);
      })));
    }
    acts.push(B(left ? "Leave it there and sit down" : "Sit down at the table", to(function () { s.lastPart = s.sky.part; if (s.finale) { s.phase = "finale"; s.fstep = 0; } else { s.phase = "letter"; s.draft = { to: "any", about: E.truths(s)[0], close: "open" }; } }), left ? "soft" : "go"));
    kids.push(act.apply(null, acts));
    show(kids);
  }

  /* ---------- the letter */
  function letter() {
    var d = s.draft, truths = E.truths(s), whom = d.to === "any" ? "To whoever's passing," : IG.byId[d.to] ? "Dear " + IG.byId[d.to].name + "," : "To the " + { river: "rivers", wind: "winds", ancestor: "ancestors", god: "small gods" }[d.to] + ",";
    function chips(list, key) {
      return h("div", { "class": "chips", role: "group" }, list.map(function (o) {
        return h("button", { type: "button", "class": "chip", "aria-pressed": d[key] === o[0] ? "true" : "false", on: function () { d[key] = o[0]; save(); render(); var n = page.querySelector('[data-k="' + key + "-" + o[0] + '"]'); if (n) n.focus({ preventScroll: true }); }, "data-k": key + "-" + o[0] }, o[1]);
      }));
    }
    var known = E.met(s).filter(function (id) { return id !== "averill"; });
    show([
      h("div", { "class": "paper", "aria-live": "polite" }, [P(whom), P(IG.ABOUT[d.about]), P(IG.CLOSE.filter(function (c) { return c.id === d.close; })[0].text)]),
      h("h2", {}, "Who to"), chips(IG.TO.map(function (t) { return [t.id, t.label]; }), "to"),
      known.length ? h("details", { "class": "byname", open: !!IG.byId[d.to] }, [h("summary", {}, "Someone you've met"), chips(known.map(function (id) { return [id, IG.byId[id].name]; }), "to")]) : null,
      h("h2", {}, "What to tell them"), chips(truths.map(function (t) { return [t, { floor: "The swept floor", step: "The clean step", onelamp: "The one lamp", lamps: "The lamps", soup: "The soup", bread: "The bread", sweet: "Something sweet", oldsong: "The old song", silly: "The silly song", hum: "The humming", still: "The quiet", dust: "The unswept floor", dark: "The dark", idle: "What's not done", honest: "That you're alone" }[t]]; }), "about"),
      h("h2", {}, "How to end it"), chips(IG.CLOSE.map(function (c) { return [c.id, c.text]; }), "close"),
      P(cap(IG.CLOSE.filter(function (c) { return c.id === d.close; })[0].hint) + ". The house is " + IG.NOISE[s.noise] + ".", "small"),
      act(B("Send it", function () { send(d); }), B("Don't write tonight", function () { send(null); }, "soft"))
    ]);
  }
  function send(d) {
    E.wait(s, d); s.shown = false; save(); render();
  }

  /* ---------- who comes */
  function visit() {
    var r = s.result, x = r.id && IG.byId[r.id], none = r.type === "near" || r.type === "loud" || r.type === "empty", kids;
    if (!s.shown) {
      show([P(s.waitLine[0], "opener"), P(s.waitLine[1]),
        act(B("Wait and see", function () { s.shown = true; if (!none) IG.sound.arrive(x.kind); save(); render(); }))]);
      return;
    }
    if (none) {
      show(r.text.map(function (t) { return P(t); }).concat([act(B("Go to bed", to(function () { E.morning(s); })))]));
      return;
    }
    kids = [h("h2", { "class": "who" }, r.id2 ? names([r.id, r.id2]) : x.name), r.id2 ? null : P((r.type === "uncalled" || r.type === "duet" ? x.title + ", uncalled" : x.title), "title")];
    if (r.type === "called" && s.letter && IG.byId[s.letter.to] && s.letter.to !== r.id) kids.push(P("It isn't who you wrote to. They saw the light."));
    else if (r.type === "called" && s.letter && IG.KINDS[s.letter.to] && s.letter.to !== x.kind) kids.push(P("It isn't who you wrote to. Letters go where they go."));
    r.text.forEach(function (t) { kids.push(P(t)); });
    if (r.ask) {
      kids.push(P(r.ask));
      if (r.choice == null) kids.push(act.apply(null, x.choices.map(function (c, i) { return B(c.t, to(function () { E.host(s, i); r.left = E.leaving(s); }), "choice"); })));
      else { kids.push(P(x.choices[r.choice].t, "chose")); kids.push(P(r.reply)); }
    } else if (r.left === undefined) { r.left = E.leaving(s); save(); }
    if (r.left) kids.push(P(r.left));
    if (!r.ask || r.choice != null) kids.push(act(B("Say good night", to(function () { E.morning(s); }))));
    show(kids);
  }
  function morning() {
    var r = s.result;
    show([P(r.morning, "opener"), r.gift && s.noise >= 5 ? P("The walls are still " + IG.NOISE[s.noise] + " a little.", "small") : null, P(!canSave ? "This browser won't let the game keep your place, so leave the tab open if you want to come back to this house." : s.night !== 1 && s.night % 9 ? null : "This is a good place to stop, if you'd like to. So is anywhere.", "small"), act(B("Next evening", evening))]);
  }

  /* ---------- the last night */
  function steps() { var by = {}; E.met(s).forEach(function (id) { var k = IG.byId[id].kind; (by[k] = by[k] || []).push(id); }); return ["river", "wind", "ancestor", "god"].filter(function (k) { return by[k]; }).map(function (k) { return [k, by[k]]; }); }
  function finaleSoFar() { var st = steps(), out = []; st.slice(0, Math.max(0, s.fstep - 1)).forEach(function (g) { out = out.concat(g[1]); }); return out; }
  function finale() {
    var F = IG.FINALE, st = steps(), n = s.fstep, next = to(function () { s.fstep++; if (s.fstep >= 2 && st[s.fstep - 2]) IG.sound.arrive(st[s.fstep - 2][0]); if (s.fstep > st.length + 1) { E.finish(s); s.fstep = 9; } });
    if (n < 2) return show(F.pages[n].map(function (t) { return P(t, n ? "opener" : null); }).concat(act(B(n ? "Open it" : "Put the kettle on", next))));
    var g = st[n - 2];
    show([P(F[g[0]], "opener")].concat(g[1].map(function (id) { return P(IG.byId[id].final); }), act(B(n - 1 < st.length ? "There's someone behind them" : "Shut the door, not quite", next))));
  }
  function ended() {
    var F = IG.FINALE, u = IG.GUESTS.length - E.met(s).length;
    show([P(F.close[0], "opener"), P(F.close[1]), P(F.close[2]), P(F.close[3]), P(F.end), h("h2", {}, "The Invitation Game"),
      P(u > 0 ? "That's the end, though the house goes on. There are " + (u === 1 ? "one more" : u) + " out there who've never seen it, some of them waiting for other weather." : "That's the end, though the house goes on. There's nobody out there now who hasn't sat in it."),
      act(B("Go on keeping the house", evening), B("Begin with another house", function () { ask("Leave this house for a new one? The old one, and everything the guests left in it, will be gone.", "Begin again", fresh); }, "soft"))]);
  }

  /* ---------- guest book, pause, questions */
  function dialog(id, kids) {
    var d = document.getElementById(id); d.textContent = "";
    kids.forEach(function (k) { if (k) d.appendChild(k); });
    if (!d.open) d.showModal(); d.scrollTop = 0; return d;
  }
  function ask(q, yes, fn) {
    var d = dialog("ask", [P(q), h("div", { "class": "two" }, [B(yes, function () { d.close(); fn(); }), B("Keep this one", function () { d.close(); }, "soft")])]);
  }
  function book() {
    var kids = [h("div", { "class": "dhead" }, [h("h2", {}, "Guest book"), B("Close", function () { d.close(); }, "soft")])], met = s.night ? E.met(s) : [];
    if (!met.length) kids.push(P("Nobody has signed it yet."));
    ["river", "wind", "ancestor", "god"].forEach(function (k) {
      var mine = met.filter(function (id) { return IG.byId[id].kind === k; }); if (!mine.length) return;
      kids.push(h("h3", {}, IG.KINDS[k]));
      mine.forEach(function (id) {
        var x = IG.byId[id], m = s.guests[id], L = (s.learned[id] || { tags: [] }).tags.filter(function (t) { return LIKES[t]; });
        kids.push(h("article", { "class": "entry" }, [h("div", { html: IG.figure(id) }), h("div", {}, [h("h4", {}, x.name), P(x.title + ". " + x.when), L.length ? P("Likes " + L.map(function (t) { return LIKES[t]; }).join(", ") + ".") : null, P(x.special ? "She'll know if you need her." : m.uncalled ? "Comes without being called." : m.trust >= IG.RULES.knows ? "Knows the way. You needn't write." : "Has been to the house.", "small")])]));
      });
    });
    var un = Object.keys(s.learned).filter(function (id) { return !(s.guests[id] && s.guests[id].visits) && !IG.byId[id].special; });
    if (un.length) {
      kids.push(h("h3", {}, "People you've only noticed"));
      un.forEach(function (id) { var x = IG.byId[id], L = s.learned[id]; kids.push(h("article", { "class": "entry unmet" }, h("div", {}, [P(x.sign), L.taste ? P(x.taste) : null, L.near ? P(x.near) : null, P(x.when, "small")]))); });
    }
    var rest = IG.GUESTS.length - met.length - un.length;
    if (rest > 0) kids.push(P(rest === 1 ? "There's one other, somewhere." : "There are " + rest + " others, somewhere, in other weather.", "small"));
    var d = dialog("book", kids);
  }
  function pause() {
    document.body.classList.add("paused"); IG.sound.hush(true);
    var d = dialog("pause", [h("h2", {}, "Paused"), P("The house will keep. " + (canSave ? "Your place is saved, so you can shut this and come back in an hour or a month." : "This browser won't save your place, so leave the tab open.")), B("Carry on", function () { d.close(); }),
      h("details", {}, [h("summary", {}, "How it works"), P("Each evening you have a few hours. Each job takes one. Different guests like different houses, and some like a job left undone."), P("Then you can write a letter, or not. Letters carry, and every one leaves the house a little louder. When it's loud, guests pass by. Sitting by the stove settles it, and so does an evening without a letter."), P("Once a guest knows the way, they may come on a night when you haven't written. That's where all this is going."), P("The guest book remembers what everybody likes.")]),
      h("details", {}, [h("summary", {}, "Where the sky comes from"), P("The hour is Pretoria's. The Moon is worked out from the date. The weather comes from Open-Meteo.com, and is looked up at the start of each evening. The game collects nothing about you, and the save stays in this browser. The website it sits on counts its visitors.")]),
      s.night ? B("Begin with another house", function () { ask("Leave this house for a new one? The old one, and everything the guests left in it, will be gone.", "Begin again", function () { d.close(); fresh(); }); }, "soft") : null]);
  }

  /* ---------- begin */
  page = document.getElementById("page"); bar = { sky: document.getElementById("sky") };
  S.build(document.getElementById("scene"));
  window.addEventListener("scroll", cue, { passive: true }); window.addEventListener("resize", cue);
  document.getElementById("panel").addEventListener("scroll", cue, { passive: true });
  document.getElementById("b-book").addEventListener("click", book);
  document.getElementById("b-pause").addEventListener("click", pause);
  document.getElementById("pause").addEventListener("close", function () { document.body.classList.remove("paused"); IG.sound.hush(false); });
  document.getElementById("b-sound").addEventListener("click", function () { var on = IG.sound.set(!IG.sound.isOn()); this.setAttribute("aria-pressed", on ? "true" : "false"); this.textContent = on ? "Sound on" : "Sound off"; IG.sound.weather(s.sky, s.noise); });
  s = E.newGame(Date.now()); s.sky = IG.sky.make(new Date(), null); render(); bar.sky.textContent = "";
  IG.sky.read().then(function (k) { if (s.phase === "title") { s.sky = k; skyLine(); paintScene(); } });
  window.IG_debug = { get: function () { return s; }, set: function (o) { s = o; save(); render(); } };
})();
