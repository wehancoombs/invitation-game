/* node build.js : packs everything in src/ into one index.html, so the game works wherever that one file is opened. */
const fs = require("fs"), path = require("path"), src = path.join(__dirname, "src");
const read = f => fs.readFileSync(path.join(src, f), "utf8").replace(/\r\n/g, "\n");
let html = read("index.html"), n = 0;
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, f) => (n++, "<style>\n" + read(f) + "</style>"));
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, f) => {
  const js = read(f); if (/<\/script/i.test(js)) throw new Error("closing script tag inside " + f);
  n++; return "<script>\n" + js + "</script>";
});
if (/(src|href)="(js|css)\//.test(html)) throw new Error("something was left outside");
html = html.replace("<!DOCTYPE html>", "<!DOCTYPE html>\n<!-- Made by build.js from the files in src/. Change those, not this. -->");
fs.writeFileSync(path.join(__dirname, "index.html"), html);
console.log("packed", n, "files into index.html,", Math.round(html.length / 1024) + " KB");
