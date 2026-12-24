/* Optional, off until asked for. Everything is made in the browser; there are no sound files. */
(function (root) {
  "use strict";
  var IG = root.IG = root.IG || {}, ctx, master, air, airF, hum, humG, on = false, SC = [0, 2, 4, 7, 9, 12, 14, 16];
  function start() {
    var AC = root.AudioContext || root.webkitAudioContext; if (!AC) return false;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    var len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3; }
    for (i = 0; i < 4000; i++) { var k = i / 4000; d[i] = d[i] * k + d[len - 4000 + i] * (1 - k); }
    var src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.loopEnd = (len - 4000) / ctx.sampleRate;
    airF = ctx.createBiquadFilter(); airF.type = "lowpass"; airF.frequency.value = 500; air = ctx.createGain(); air.gain.value = .1;
    src.connect(airF); airF.connect(air); air.connect(master); src.start();
    hum = ctx.createOscillator(); hum.type = "triangle"; hum.frequency.value = 73.4; humG = ctx.createGain(); humG.gain.value = 0; hum.connect(humG); humG.connect(master); hum.start();
    return true;
  }
  function set(v) {
    if (v && !ctx && !start()) return on = false;
    on = v; if (!ctx) return on;
    if (v) ctx.resume();
    master.gain.setTargetAtTime(v ? .8 : 0, ctx.currentTime, .3);
    return on;
  }
  function weather(sk, noise) {
    if (!ctx || !sk) return; var t = sk.tags, r = t.indexOf("rain") >= 0, w = t.indexOf("wind") >= 0;
    air.gain.setTargetAtTime(r ? .22 : w ? .2 : .07, ctx.currentTime, 1.5); airF.frequency.setTargetAtTime(r ? 2600 : w ? 700 : 380, ctx.currentTime, 1.5);
    humG.gain.setTargetAtTime(Math.max(0, noise - 3) * .008, ctx.currentTime, 1.5);
  }
  function tone(f, at, dur, vol, type) {
    if (!on) return; var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
    o.type = type || "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .05);
  }
  function n(i, base) { return (base || 220) * Math.pow(2, (SC[((i % 8) + 8) % 8]) / 12); }
  var TUNE = { oldsong: [0, 2, 3, 2, 4, 3, 1, 0], silly: [4, 4, 6, 4, 7, 6, 4, 5, 2], hum: [0, 1, 0, 2, 1, 0] };
  function task(tag) {
    if (TUNE[tag]) TUNE[tag].forEach(function (k, i) { tone(n(k, tag === "hum" ? 146.8 : 293.7), i * (tag === "silly" ? .17 : .38), tag === "silly" ? .3 : .8, .07, "triangle"); });
    else tone(n({ floor: 1, step: 2, onelamp: 5, lamps: 7, soup: 0, bread: 3, sweet: 6, window: 4, hearth: 0 }[tag] || 0, 293.7), 0, .9, .05);
  }
  function arrive(kind) {
    var b = { river: 146.8, wind: 293.7, ancestor: 196, god: 392 }[kind];
    [0, 2, 3, 5].forEach(function (k, i) { tone(n(k, b), i * .16, 2.2, .055, kind === "ancestor" ? "triangle" : "sine"); });
  }
  IG.sound = { set: set, weather: weather, task: task, arrive: arrive, isOn: function () { return on; }, hush: function (p) { if (ctx) { p ? ctx.suspend() : on && ctx.resume(); } } };
})(window);
