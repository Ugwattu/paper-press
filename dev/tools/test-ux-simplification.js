#!/usr/bin/env node
/* Static regression guards for the v1.1.5 visual simplification. */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const css = read('app.css'), html = read('index.html'), core = read('dev/src/app/app-core.js'), bundle = read('app.bundle.js');
let fail = 0;
const ok = (condition, label) => { console.log((condition ? 'PASS ' : 'FAIL ') + label); if (!condition) fail++; };

ok((css.match(/\{/g) || []).length === (css.match(/\}/g) || []).length, 'CSS braces balance');
ok(!/\sid="([^"]+)"[^>]*>[\s\S]*?\sid="\1"/.test(html), 'no obvious repeated HTML id pairs');
ok(html.includes('id="saveStatus"') && html.includes('aria-live="polite"'), 'save-state indicator is present and announced accessibly');
ok((html.match(/id="btnTutorial"/g) || []).length === 1, 'guided tour control exists exactly once');
const moreStart = html.indexOf('<div class="topbar-menu">');
const moreEnd = html.indexOf('</div>', moreStart);
const guideAt = html.indexOf('id="btnTutorial"');
ok(moreStart >= 0 && guideAt > moreStart && guideAt < moreEnd, 'guided tour moved into the existing More menu');
ok(/\.topbar \.topbar-action,.topbar \.topbar-overflow>summary,.topbar #btnLibrary\{[\s\S]*?border-color:transparent/.test(css), 'secondary top-bar actions are visually quieter than Export');
ok(/\.rail \.panes>\.pane>\.grp\{[\s\S]*?border:0;[\s\S]*?box-shadow:none/.test(css), 'settings sections no longer repeat full card borders and shadows');
ok(/\.work>\.nav>\.nav-export\{background:var\(--surface2\)!important/.test(css), 'Export workflow step is no longer a permanently dominant blue block');
ok(/\.nav\{[^}]*overflow-x:auto/.test(css) && /\.work>\.nav\{[^}]*scroll-snap-type:x proximity/.test(css), 'mobile workflow navigation scrolls instead of shrinking seven tabs');
ok(/\.work>\.nav>button\{flex:0 0 72px!important/.test(css), 'mobile workflow tabs retain a readable minimum width');
ok(/grid-template-areas:"pages pages struct struct" "fit shuffle fresh key"/.test(css), 'mobile preview controls use a compact two-row layout');
ok(/\.stage \.shead>\.mini\.zbtn\{display:inline-flex!important\}/.test(css), 'mobile zoom controls remain visible in the floating dock');
ok(/#miniZoomFit\{left:auto;right:8px/.test(css), 'Fit Width control remains reachable above the mobile bottom bar');
ok(/function paintSaveStatus\(status\)/.test(core) && /function paintSaveStatus\(status\)/.test(bundle), 'save status is wired in source and deployed bundle');
ok(/const ok=LS\.set\('pp\.state\.v7',rest\);paintSaveStatus\(ok\?'saved':'error'\)/.test(core), 'save indicator reports storage failures instead of always showing success');
ok(/const ok=LS\.set\('pp\.state\.v7',rest\);paintSaveStatus\(ok\?'saved':'error'\)/.test(bundle), 'deployed bundle reports actual localStorage save result');
ok(/"version":\s*"1\.1\.5"/.test(read('version.js')), 'version bumped for cache refresh');
ok(/"build":\s*"v1\.1\.5"/.test(read('precache.json')), 'offline precache build matches the new version');
console.log(fail ? `${fail} UX simplification check(s) failed` : 'UX simplification guards passed');
process.exit(fail ? 1 : 0);
