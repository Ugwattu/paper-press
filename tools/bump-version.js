#!/usr/bin/env node
/* Change the Paper Press version everywhere it is stamped.
   Usage:  node tools/bump-version.js 50.6.0 [YYYY-MM-DD] [--dry]
   Then:   npm run build && npm test
   It edits the build tag in src/app/app-runtime.js, the ?v= cache-busters in index.html and the version
   expectations inside tools/*.js tests. It does NOT touch CHANGELOG.md or README.md (write those by hand). */
const fs = require("fs"),
  path = require("path");
const root = path.join(__dirname, "..");
const args = process.argv.slice(2),
  dry = args.includes("--dry");
const [next, dateArg] = args.filter((a) => a !== "--dry");
if (!/^\d+\.\d+\.\d+$/.test(next || "")) {
  console.error("Give the new version, e.g. node tools/bump-version.js 50.6.0");
  process.exit(1);
}
const date = /^\d{4}-\d{2}-\d{2}$/.test(dateArg || "")
  ? dateArg
  : new Date().toISOString().slice(0, 10);
const runtimePath = path.join(root, "src/app/app-runtime.js");
const m = fs
  .readFileSync(runtimePath, "utf8")
  .match(/APP_BUILD='v(\d+\.\d+\.\d+) · (\d{4}-\d{2}-\d{2})'/);
if (!m) {
  console.error("Could not find APP_BUILD in src/app/app-runtime.js");
  process.exit(1);
}
const cur = m[1];
if (cur === next) {
  console.error("Already at " + next);
  process.exit(1);
}
const files = [runtimePath, path.join(root, "index.html")].concat(
  fs
    .readdirSync(path.join(root, "tools"))
    .filter((f) => f.endsWith(".js") && f !== "bump-version.js")
    .map((f) => path.join(root, "tools", f)),
);
const esc = cur.replace(/\./g, "\\."),
  re = new RegExp(esc, "g");
let changed = 0;
for (const f of files) {
  let s = fs.readFileSync(f, "utf8");
  if (!re.test(s)) continue;
  re.lastIndex = 0;
  s = s
    .replace(re, next)
    .split(`${next} · ${m[2]}`)
    .join(`${next} · ${date}`); /* tests also pin the build date */
  if (f === runtimePath)
    s = s.replace(
      /APP_BUILD='v[\d.]+ · \d{4}-\d{2}-\d{2}'/,
      `APP_BUILD='v${next} · ${date}'`,
    );
  if (!dry) fs.writeFileSync(f, s);
  console.log((dry ? "would change " : "changed ") + path.relative(root, f));
  changed++;
}
console.log(
  `${cur} → ${next} (${date}) in ${changed} file(s).${dry ? " Dry run: nothing written." : " Now run: npm run build && npm test"}`,
);
