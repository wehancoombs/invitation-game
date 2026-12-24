/* The real hour, Moon and weather over Pretoria East, wherever the player happens to be. */
(function (root) {
  "use strict";
  var IG = root.IG = root.IG || {};
  var LAT = -25.8, LON = 28.3, D = Math.PI / 180;
  function mod(a, n) { return ((a % n) + n) % n; }

  /* Sun-to-Moon angle in degrees: 0 new, 90 first quarter, 180 full, 270 last quarter.
     Main terms of the standard lunar series; good to a fraction of a degree. */
  function moonAngle(date) {
    var T = (date.getTime() / 86400000 + 2440587.5 - 2451545.0) / 36525;
    var L = 218.3164477 + 481267.88123421 * T, Dm = 297.8501921 + 445267.1114034 * T,
      M = 357.5291092 + 35999.0502909 * T, Mp = 134.9633964 + 477198.8675055 * T,
      F = 93.272095 + 483202.0175233 * T, s = function (x) { return Math.sin(x * D); };
    var moon = L + 6.288774 * s(Mp) + 1.274027 * s(2 * Dm - Mp) + 0.658314 * s(2 * Dm) + 0.213618 * s(2 * Mp)
      - 0.185116 * s(M) - 0.114332 * s(2 * F) + 0.058793 * s(2 * Dm - 2 * Mp) + 0.057066 * s(2 * Dm - M - Mp)
      + 0.053322 * s(2 * Dm + Mp) + 0.045758 * s(2 * Dm - M) - 0.040923 * s(M - Mp) - 0.03472 * s(Dm) - 0.030383 * s(M + Mp);
    var sun = 280.46646 + 36000.76983 * T + (1.914602 - 0.004817 * T) * s(M) + 0.019993 * s(2 * M);
    return mod(moon - sun, 360);
  }
  function moonOf(date) {
    var a = moonAngle(date), tag, name;
    if (a < 15 || a > 345) { tag = "new"; name = "new Moon"; }
    else if (a < 80) { tag = "waxing"; name = "young crescent Moon"; }
    else if (a < 100) { tag = "waxing"; name = "first-quarter Moon"; }
    else if (a < 165) { tag = "waxing"; name = "growing Moon"; }
    else if (a <= 195) { tag = "full"; name = "full Moon"; }
    else if (a < 260) { tag = "waning"; name = "waning Moon"; }
    else if (a < 280) { tag = "waning"; name = "last-quarter Moon"; }
    else { tag = "waning"; name = "old crescent Moon"; }
    return { angle: a, tag: tag, name: name, lit: (1 - Math.cos(a * D)) / 2 };
  }

  /* Pretoria is two hours ahead of UTC all year round. */
  function hourOf(date) {
    var p = new Date(date.getTime() + 7200000), h = p.getUTCHours() + p.getUTCMinutes() / 60;
    var part = h < 4.5 ? "small" : h < 7 ? "dawn" : h < 17 ? "day" : h < 20 ? "dusk" : "night";
    function two(n) { return (n < 10 ? "0" : "") + n; }
    return { h: h, part: part, clock: two(p.getUTCHours()) + ":" + two(p.getUTCMinutes()) };
  }

  function weatherOf(c) {
    var tags = [], code = c.weather_code, t = c.temperature_2m, w = c.wind_speed_10m, g = c.wind_gusts_10m, words;
    var storm = code >= 95, rain = !storm && ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)), fog = code === 45 || code === 48;
    if (storm) { tags.push("storm", "rain"); words = "a thunderstorm"; }
    else if (rain) { tags.push("rain", "cloud"); words = code <= 57 ? "drizzle" : code === 65 || code === 82 ? "heavy rain" : "rain"; }
    else if (fog) { tags.push("fog", "cloud"); words = "mist"; }
    else if (c.cloud_cover > 65) { tags.push("cloud"); words = "cloud"; }
    else if (c.cloud_cover > 25) { words = "a few clouds"; }
    else { tags.push("clear"); words = "a clear sky"; }
    if (w >= 18 || g >= 38) { tags.push("wind"); words += ", wind"; }
    else if (w < 7) { tags.push("calm"); words += ", still air"; }
    if (t >= 28) tags.push("hot", "warm"); else if (t >= 20) tags.push("warm"); else if (t > 11) tags.push("mild"); else tags.push("cold");
    if (c.relative_humidity_2m < 38 && !rain && !storm) tags.push("dry");
    return { tags: tags, words: words, temp: Math.round(t) };
  }

  /* For testing only: index.html?sky=night,full,storm,hot */
  function forced() {
    var m = root.location && /[?&]sky=([a-z,]+)/.exec(root.location.search);
    return m ? m[1].split(",") : null;
  }
  function make(date, weather) {
    var hour = hourOf(date), moon = moonOf(date), f = forced();
    if (f) {
      f.forEach(function (t) {
        if (["small", "dawn", "day", "dusk", "night"].indexOf(t) >= 0) hour = { h: 0, part: t, clock: "test" };
        if (["new", "waxing", "full", "waning"].indexOf(t) >= 0) {
          var a = { "new": 2, waxing: 60, full: 180, waning: 290 }[t];
          moon = { angle: a, tag: t, name: t + " Moon", lit: (1 - Math.cos(a * D)) / 2 };
        }
      });
      var wt = f.filter(function (t) { return ["clear", "cloud", "rain", "storm", "wind", "calm", "hot", "warm", "mild", "cold", "fog", "dry"].indexOf(t) >= 0; });
      weather = { tags: wt, words: wt.join(", ") || "no weather to speak of", temp: 18 };
    }
    return { part: hour.part, clock: hour.clock, moon: moon, weather: weather, tags: [hour.part, moon.tag].concat(weather ? weather.tags : []) };
  }

  var last = null, lastAt = 0;
  /* Always resolves. If the weather can't be reached, weather is null and the game says so. */
  function read() {
    var now = new Date();
    if (forced() || !root.fetch) return Promise.resolve(make(now, null));
    if (last && now - lastAt < 600000) return Promise.resolve(make(now, last));
    var url = "https://api.open-meteo.com/v1/forecast?latitude=" + LAT + "&longitude=" + LON +
      "&current=temperature_2m,relative_humidity_2m,weather_code,cloud_cover,wind_speed_10m,wind_gusts_10m";
    var give = new Promise(function (ok) { setTimeout(function () { ok(null); }, 5000); });
    var ask = root.fetch(url, { referrerPolicy: "no-referrer" }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || !j.current) return null;
        last = weatherOf(j.current); lastAt = Date.now(); return last;
      }).catch(function () { return null; });
    return Promise.race([ask, give]).then(function (w) { return make(now, w || (now - lastAt < 3 * 3600000 ? last : null)); });
  }
  IG.sky = { read: read, make: make, moonOf: moonOf, hourOf: hourOf, weatherOf: weatherOf, moonAngle: moonAngle };
  if (typeof module !== "undefined") module.exports = IG;
})(typeof window !== "undefined" ? window : globalThis);
