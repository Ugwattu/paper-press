#!/usr/bin/env node
/* Real-browser check of the offline copy and the update flow (needs: npx playwright install chromium).
   1. first visit installs the offline copy   2. with the network cut, a fresh tab still loads every course and builds a paper
   3. after "uploading" a new version.js a returning visitor is told the new build   4. the next visit runs the new files
   Usage: node dev/tools/check-offline.js */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const repo = path.join(__dirname, '..', '..'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-offline-'));
const WEB = ['index.html', 'app.css', 'paper.css', 'app.bundle.js', 'bank-loader.js', 'version.js', 'manifest.webmanifest', 'sw.js', 'precache.json', 'banks', 'figures', 'fonts', 'icons', 'vendor'];
const copy = (to) => { fs.mkdirSync(to, { recursive: true }); WEB.forEach((f) => fs.cpSync(path.join(repo, f), path.join(to, f), { recursive: true })); };
const A = path.join(tmp, 'old'), B = path.join(tmp, 'new'); copy(A); copy(B);
const cur = fs.readFileSync(path.join(B, 'version.js'), 'utf8').match(/"version"\s*:\s*"([^"]+)"/)[1];
fs.writeFileSync(path.join(A, 'version.js'), fs.readFileSync(path.join(A, 'version.js'), 'utf8').replace(/"version"\s*:\s*"[^"]+"/, '"version": "0.0.1"'));
fs.writeFileSync(path.join(B, 'version.js'), fs.readFileSync(path.join(B, 'version.js'), 'utf8').replace(/"version"\s*:\s*"[^"]+"/, '"version": "0.0.2"'));
let root = A;
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; fs.readFile(path.join(root, u), (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': mime[path.extname(u)] || 'application/octet-stream', 'cache-control': 'public, max-age=3600' }); r.end(d); }); });
let failed = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) failed++; };
(async () => {
  await new Promise((r) => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/index.html`;
  const b = await chromium.launch({ headless: true }), ctx = await b.newContext({ serviceWorkers: 'allow' });
  await ctx.addInitScript(() => localStorage.setItem('pp.tutorial.v5', '1'));
  const label = (p) => p.evaluate(() => (document.getElementById('buildInfo') || {}).textContent || '');
  let p = await ctx.newPage(); await p.goto(url); await p.waitForTimeout(5000); await p.reload(); await p.waitForTimeout(2500);
  ok(await p.evaluate(() => !!navigator.serviceWorker.controller), 'the offline worker is registered and controls the page');
  await ctx.setOffline(true); await p.close(); p = await ctx.newPage(); await p.goto(url); await p.waitForTimeout(3500);
  const off = await p.evaluate(() => { try { const bk = BOOKS['9-computer']; state.grade = bk.grade; state.sid = bk.sid; state.chapters = bk.alpCh.slice(); state.schemeId = offFor('9-computer').id; state.alp = true; applySchemeCounts(true); render(); return { courses: Object.keys(BOOKS).length, mcq: built.mcq.length }; } catch (e) { return { err: String(e) }; } });
  ok(off.courses === 20 && off.mcq > 0, 'offline: a fresh tab loads all 20 courses and builds a paper ' + JSON.stringify(off));
  await ctx.setOffline(false); root = B; await p.close(); p = await ctx.newPage(); await p.goto(url); await p.waitForTimeout(8000);
  ok(/0\.0\.2/.test(await label(p)), 'after an upload the returning visitor sees the new build number: ' + await label(p));
  await p.close(); p = await ctx.newPage(); await p.goto(url); await p.waitForTimeout(3500);
  ok(/0\.0\.2/.test(await label(p)) && await p.evaluate(() => !!navigator.serviceWorker.controller), 'the next visit is running the new release');
  await b.close(); srv.close(); fs.rmSync(tmp, { recursive: true, force: true });
  console.log(failed ? `${failed} offline check(s) failed` : 'offline and update checks passed'); process.exit(failed ? 1 : 0);
})();
