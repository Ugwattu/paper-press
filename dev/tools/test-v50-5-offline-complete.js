#!/usr/bin/env node
/* Everything the page needs (HTML links/scripts, CSS fonts and images, manifest icons, banks, loader scripts) must be in precache.json
   and exist on disk, so the whole app works offline after the first visit. */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..'), read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const pre = JSON.parse(read('precache.json')), listed = new Set([...pre.shell, ...pre.assets, ...pre.banks].map((p) => p.replace(/^\.\//, '')));
let total = 0, failed = 0; const bad = (m) => { failed++; console.error('FAIL ' + m); }; const ok = (c, m) => { total++; if (!c) bad(m); };
const norm = (base, u) => path.posix.normalize(path.posix.join(path.posix.dirname(base), u.split('?')[0].split('#')[0]));
const need = new Set();
const html = read('index.html');
for (const m of html.matchAll(/(?:href|src)="([^"#:]+?)"/g)) if (!/^(https?:|data:|mailto:)/.test(m[1])) need.add(norm('index.html', m[1]));
for (const css of ['app.css', 'paper.css', 'fonts/fonts.css']) for (const m of read(css).matchAll(/url\(\s*['"]?([^'")]+?)['"]?\s*\)/g)) if (!/^(data:|https?:|#)/.test(m[1])) need.add(norm(css, m[1]));
const man = JSON.parse(read('manifest.webmanifest')); (man.icons || []).forEach((i) => need.add(norm('manifest.webmanifest', i.src)));
need.delete('.'); need.delete('');
for (const f of need) { ok(fs.existsSync(path.join(root, f)), 'referenced file missing on disk: ' + f); ok(listed.has(f) || f === 'index.html', 'not in precache.json (would not work offline): ' + f); }
const body = html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/i, ''); /* the CSP only lists allowed fallbacks; MathJax itself is bundled in vendor/ */
ok(!/(?:href|src)="https?:\/\/(?!github\.com)/.test(body), 'index.html loads something from the internet');
for (const css of ['app.css', 'paper.css', 'fonts/fonts.css']) ok(!/@import\s+url\(\s*['"]?https?:/.test(read(css)), css + ' imports an online stylesheet');
const manifest = JSON.parse(read('banks/manifest.json')); manifest.courses.forEach((c) => ok(listed.has('banks/' + c.file), 'bank not precached: ' + c.file));
ok(listed.has('version.js') && listed.has('app.bundle.js') && listed.has('bank-loader.js'), 'core scripts not precached');
console.log(`${total - failed}/${total} offline-completeness checks passed (${need.size} referenced files, ${listed.size} precached)`);
process.exit(failed ? 1 : 0);
