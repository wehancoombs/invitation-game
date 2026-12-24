/* The rules. No drawing here, so the whole game can be played by a script (see tests/). */
(function (root) {
  "use strict";
  var IG = root.IG = root.IG || {};
  var R = IG.RULES = { about: 7, need: 3.8, needUncalled: 1.6, knows: 2, quiet: 3, meet: 8, uncalled: 4, hours: 3 };

  function rnd(s) { // small seeded generator, kept inside the save
    s.rng = (s.rng + 0x6D2B79F5) | 0;
    var t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function has(a, x) { return a.indexOf(x) >= 0; }
  /* pick from a list without repeating until all have been used */
  function deal(s, key, list) {
    var bag = s.bags[key];
    if (!bag || !bag.length) { bag = list.map(function (_, i) { return i; }); if (bag.length > 1 && s.lastDealt[key] != null) bag.splice(bag.indexOf(s.lastDealt[key]), 1); }
    var i = bag.splice(Math.floor(rnd(s) * bag.length), 1)[0];
    s.bags[key] = bag; s.lastDealt[key] = i;
    return list[i];
  }
  function newGame(seed) {
    return { v: 1, rng: seed | 0, night: 0, phase: "title", noise: 0, hoursLeft: 0, done: [], log: [], about: [], signs: [], heard: [],
      guests: {}, gifts: {}, learned: {}, letters: 0, empties: 0, cat: 0, uncalledNights: 0, duets: [], hinted: {}, bags: {}, lastDealt: {},
      result: null, ended: false, running: 0 };
  }
  function g(s, id) { return s.guests[id] || { visits: 0, trust: 0, uncalled: 0, last: -9 }; }
  function met(s) { return Object.keys(s.guests).filter(function (id) { return s.guests[id].visits > 0; }); }
  function eligible(sky) {
    return IG.GUESTS.filter(function (x) {
      return !x.special && x.any.some(function (t) { return has(sky.tags, t); }) && !x.not.some(function (t) { return has(sky.tags, t); });
    });
  }
  /* a hint is given when it first matters, and again only after a good while */
  function hint(s, k) { if (s.hinted[k] && s.night - s.hinted[k] < 9) return null; s.hinted[k] = s.night; return IG.HINTS[k]; }

  function beginNight(s, sky) {
    s.night++; s.phase = "prepare"; s.done = []; s.log = []; s.heard = []; s.result = null; s.letter = null;
    s.hoursLeft = R.hours + (s.gifts.clock ? 1 : 0);
    s.finale = !s.ended && met(s).length >= R.meet && s.uncalledNights >= R.uncalled && s.noise <= 4;
    var pool = eligible(sky).map(function (x) {
      var m = g(s, x.id), w = x.any.filter(function (t) { return has(sky.tags, t); }).length + 0.2;
      if (!m.visits) w *= 1.7;
      if (s.night - m.last <= 2) w *= 0.15;
      return { id: x.id, k: Math.pow(rnd(s), 1 / w) };
    }).sort(function (a, b) { return b.k - a.k; }).slice(0, R.about);
    s.about = pool.map(function (p) { return p.id; });
    var fresh = s.about.filter(function (id) { return !g(s, id).visits; });
    /* prefer people you haven't noticed so often */
    s.signs = fresh.map(function (id, i) { return { id: id, k: ((s.learned[id] || {}).seen || 0) + i * 0.4 }; })
      .sort(function (a, b) { return a.k - b.k; }).slice(0, 3).map(function (o) { return o.id; });
    s.signs.forEach(function (id) { var L = s.learned[id] = s.learned[id] || { sign: true, tags: [] }; L.seen = (L.seen || 0) + 1; });
    /* the things guests left speak up in turn, starting with those that haven't yet */
    s.spoke = s.spoke || {};
    var least = Math.min.apply(null, Object.keys(s.gifts).map(function (k) { return s.spoke[k] || 0; }).concat(9e9));
    var left = Object.keys(s.gifts).filter(function (k) { return (s.spoke[k] || 0) === least; });
    s.opener = s.night === 1 ? IG.OPENERS[0] : s.finale ? IG.FINALE.dusk : left.length && Object.keys(s.gifts).length > 1 && s.night % 2 ? IG.HOUSE[left[Math.floor(rnd(s) * left.length)]] : deal(s, "open", IG.OPENERS.slice(1));
    Object.keys(IG.HOUSE).forEach(function (k) { if (IG.HOUSE[k] === s.opener) s.spoke[k] = (s.spoke[k] || 0) + 1; });
    s.hint = null;
    if (!s.finale) {
      if (s.noise >= 7) s.hint = hint(s, "loud");
      else if (s.noise >= 4) s.hint = hint(s, "echo");
      if (!s.hint && s.night >= 3 && !s.letters) s.hint = hint(s, "unknown");
      if (!s.hint && s.noise <= R.quiet && s.about.some(function (id) { return g(s, id).trust >= R.knows; })) s.hint = hint(s, "way");
      if (!s.hint && s.same >= 3) s.hint = hint(s, "same");
      if (!s.hint && s.uncalledNights >= R.uncalled - 1) s.hint = hint(s, "near");
    }
    return s;
  }

  function canDo(s, tag) {
    if (s.phase !== "prepare" || s.hoursLeft < 1 || has(s.done, tag)) return false;
    if (tag === "onelamp" && has(s.done, "lamps")) return false;
    return true;
  }
  function doTask(s, tag) {
    if (!canDo(s, tag)) return null;
    s.hoursLeft--; s.done.push(tag);
    if (tag === "lamps") s.done = s.done.filter(function (t) { return t !== "onelamp"; });
    if (tag === "silly") s.noise = Math.min(10, s.noise + 1);
    var out = { did: deal(s, "did-" + tag, IG.DID[tag]), notice: null };
    if (tag === "hearth") s.noise = Math.max(0, s.noise - 2);
    if (tag === "window" && !s.finale) {
      var id = s.about.filter(function (x) { return !has(s.heard, x); }).sort(function (a, b) {
        function dull(x) { return (s.learned[x] || {}).taste ? 1 : 0; }
        return (dull(a) - dull(b)) || (has(s.signs, b) - has(s.signs, a)) || (g(s, a).visits - g(s, b).visits);
      })[0];
      if (id) {
        s.heard.push(id);
        if (!g(s, id).visits && !has(s.signs, id)) s.signs.push(id);
        s.learned[id] = s.learned[id] || { sign: true, tags: [] };
        s.learned[id].taste = true;
        out.notice = id;
      }
    }
    s.log.push(out);
    return out;
  }
  function tonight(s) {
    var t = s.done.slice();
    if (has(t, "window") || has(t, "hearth")) t.push("still");
    if (!has(t, "floor")) t.push("dust");
    if (!has(t, "onelamp") && !has(t, "lamps")) t.push("dark");
    if (s.hoursLeft > 0) t.push("idle");
    return t;
  }
  /* what a letter may truthfully mention */
  function truths(s) {
    return tonight(s).filter(function (t) { return IG.ABOUT[t]; }).concat(["honest"]);
  }
  function score(s, x, letter) {
    var t = tonight(s), m = g(s, x.id), n = 0;
    x.loves.forEach(function (k) {
      if (has(t, k)) n += has(["dust", "dark"], k) ? 1.5 : 2; else if (s.gifts[k]) n += 1;
    });
    x.hates.forEach(function (k) { if (has(t, k)) n -= 2; });
    n += Math.min(m.trust, 3) * 0.4;
    if (!m.visits) n += 0.6;
    if (s.night - m.last <= 2) n -= 3;
    if (letter) {
      if (letter.about === "honest") n += x.honest ? 1.2 : 0;
      else if (has(x.loves, letter.about)) n += 1; else if (has(x.hates, letter.about)) n -= 1;
      if (letter.to === x.kind) n += 1.4; else if (letter.to === x.id) n += 2; else if (letter.to !== "any") n -= 1.2;
      /* those who know the way leave general letters for people who don't */
      if (m.trust >= R.knows && letter.to !== x.id) n -= 1.8;
      if (letter.close === "glad") n += 0.5;
      if (letter.close === "please") n -= 0.5;
    }
    return n;
  }
  function visit(s, id, how) {
    var x = IG.byId[id], m = s.guests[id] = g(s, id), r = { type: how, id: id, text: null, ask: null, first: !m.visits };
    var t = tonight(s), L = s.learned[id] = s.learned[id] || { sign: true, tags: [] };
    x.loves.forEach(function (k) { if ((has(t, k) || s.gifts[k]) && !has(L.tags, k)) L.tags.push(k); });
    m.visits++; m.last = s.night;
    if (r.first) { r.text = x.arrive; r.ask = x.ask; }
    else {
      r.text = [how === "uncalled" && !m.uncalled ? x.uncalled : deal(s, "again-" + id, x.again)];
      m.trust++;
    }
    if (how === "uncalled") m.uncalled++;
    var stage = s.gifts[x.gift[0]] || 0;
    if (r.first) { r.gift = x.gift[2]; s.pendingGift = [x.gift[0], 1]; }
    else if (stage < 2) { r.gift = x.more; s.pendingGift = [x.gift[0], 2]; }
    return r;
  }

  /* letter: null, or { to, about, close } */
  function wait(s, letter) {
    var r, list, best;
    s.letter = letter;
    var evening = s.done.slice().sort().join();
    s.same = evening === s.evening ? (s.same || 0) + 1 : 1; s.evening = evening;
    s.pendingGift = null;
    s.waitLine = [letter ? deal(s, "sent", IG.SENT) : deal(s, "kept", IG.KEPT), deal(s, "waiting", IG.WAITING)];
    if (letter) {
      var c = IG.CLOSE.filter(function (k) { return k.id === letter.close; })[0].cost;
      s.letters++; s.running = (s.running || 0) + 1;
      s.noise = Math.min(10, s.noise + Math.max(1, c - (s.gifts.pen ? 1 : 0) + (IG.byId[letter.to] ? 1 : 0))
        + Math.min(4, Math.max(0, s.running - 2))); // night after night, even quiet letters add up
    } else s.running = 0;

    if (s.noise >= 8 && s.night - g(s, "averill").last > 5) {
      r = visit(s, "averill", "post"); s.noise = 1;
    } else if (letter) {
      var din = Math.max(0, s.noise - R.quiet - 1) * 0.8, ease = s.night <= 2 ? 1.5 : 0;
      list = s.about.map(function (id) { return { id: id, n: score(s, IG.byId[id], letter) + ease + rnd(s) * 0.8 }; }).sort(function (a, b) { return b.n - a.n; });
      best = list[0];
      /* now and then nobody comes, though you did everything right; and after a lean run somebody is easier to please */
      ease = Math.min(3.2, (s.lean || 0) * 0.8);
      if (s.night > 3 && !s.lean && rnd(s) < 0.17) r = { type: "empty" };
      else if (best && best.n + ease - din >= R.need) r = visit(s, best.id, "called");
      else if (best && best.n + ease >= R.need) r = { type: "loud", id: best.id };
      else {
        /* somebody nearly came: tell the player what put them off */
        best = list.filter(function (o) { return !g(s, o.id).visits; })[0] || best;
        r = { type: "near", id: best && best.id };
        if (best) { var l = s.learned[best.id] = s.learned[best.id] || { sign: true, tags: [] }; l.near = true; }
      }
    } else {
      r = null;
      if (s.noise <= R.quiet) {
        var two = IG.DUETS.filter(function (d) {
          return !has(s.duets, d.a) && has(s.about, d.a) && has(s.about, d.b) && g(s, d.a).visits && g(s, d.b).visits && g(s, d.a).trust + g(s, d.b).trust >= 3;
        })[0];
        list = s.about.filter(function (id) { return g(s, id).trust >= R.knows; })
          .map(function (id) { return { id: id, n: score(s, IG.byId[id], null) + rnd(s) + (g(s, id).uncalled ? 0 : 0.8) }; }).sort(function (a, b) { return b.n - a.n; });
        best = list[0];
        if (two) {
          s.duets.push(two.a);
          r = { type: "duet", id: two.a, id2: two.b, text: [two.text] };
          [two.a, two.b].forEach(function (id) { var m = s.guests[id]; m.visits++; m.trust++; m.uncalled++; m.last = s.night; });
          s.uncalledNights++;
        } else if (best && (best.n >= R.needUncalled || !s.uncalledNights)) { r = visit(s, best.id, "uncalled"); s.uncalledNights++; }
      }
      if (!r) r = { type: "empty" };
    }
    if (r.type === "near" || r.type === "loud" || r.type === "empty") {
      s.empties++; s.lean = (s.lean || 0) + 1;
      var x = r.id && IG.byId[r.id], lead = r.type === "loud" ? deal(s, "loud-" + x.kind, IG.LOUDPASS[x.kind]) : r.type === "near" && x ? x.near : null;
      if (s.cat < IG.CAT.length) { r.text = [IG.CAT[s.cat]]; s.cat++; r.cat = true; }
      else r.text = [lead ? deal(s, "after", IG.AFTERPASS) : deal(s, "quiet", IG.QUIET)];
      if (lead) r.text.unshift(lead);
    }
    else s.lean = 0;
    s.result = r; s.phase = "visit";
    return r;
  }
  function host(s, i) { // how you treat a first-time guest
    var r = s.result, x = IG.byId[r.id], m = s.guests[r.id], c = x.choices[i], before = m.trust;
    r.choice = i; r.reply = c.r;
    m.trust += c.ease ? 2 : 1;
    return r;
  }
  function leaving(s) { // the line said at the gate, once per guest
    var r = s.result, x = IG.byId[r.id], m = r.id && s.guests[r.id];
    if (!m || x.special || m.told || m.trust < R.knows || (r.type !== "called" && r.type !== "uncalled")) return null;
    m.told = true;
    return x.leave;
  }
  function morning(s) {
    var r = s.result;
    if (r.gift && s.pendingGift) { s.gifts[s.pendingGift[0]] = s.pendingGift[1]; }
    s.pendingGift = null;
    s.noise = Math.max(0, s.noise - 1 - (s.letter ? 0 : 2) - (s.gifts.hush ? 1 : 0));
    var emptyish = r.type === "near" || r.type === "loud" || r.type === "empty";
    r.morning = r.gift || deal(s, emptyish ? "mornE" : "morn", emptyish ? IG.MORNINGEMPTY : IG.MORNING);
    s.phase = "morning";
    return s;
  }
  function finish(s) { s.ended = true; s.finale = false; s.phase = "ended"; s.gathered = met(s); }

  IG.engine = { newGame: newGame, beginNight: beginNight, canDo: canDo, doTask: doTask, tonight: tonight, truths: truths, wait: wait, host: host,
    leaving: leaving, morning: morning, finish: finish, met: met, eligible: eligible, score: score, rnd: rnd, guest: g };
  if (typeof module !== "undefined") module.exports = IG;
})(typeof window !== "undefined" ? window : globalThis);
