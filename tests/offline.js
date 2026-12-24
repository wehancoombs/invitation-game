/* node tests/offline.js : the sky reading must always answer, whatever the network does. */
const IG = require("./load.js"), assert = require("assert");
const cur = { temperature_2m: 14, relative_humidity_2m: 70, weather_code: 95, cloud_cover: 100, wind_speed_10m: 20, wind_gusts_10m: 40 };
(async () => {
  globalThis.fetch = () => Promise.reject(new Error("no network"));
  assert.equal((await IG.sky.read()).weather, null);
  globalThis.fetch = () => Promise.resolve({ ok: false });
  assert.equal((await IG.sky.read()).weather, null);
  globalThis.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ odd: 1 }) });
  assert.equal((await IG.sky.read()).weather, null);
  globalThis.fetch = () => new Promise(() => {}); // never answers
  const t = Date.now(); assert.equal((await IG.sky.read()).weather, null); assert(Date.now() - t < 6000);
  globalThis.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ current: cur }) });
  const k = await IG.sky.read(); assert(k.tags.includes("storm") && k.tags.includes("wind"));
  console.log("offline ok:", k.weather.words, k.tags.join(" ")); process.exit(0);
})();
