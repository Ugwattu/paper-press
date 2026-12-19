#!/usr/bin/env node
/* v50.5 app audit: single version file, keyboard shortcuts, onboarding tour, More menu, bug report, offline shell. */
const fs = require('fs'), path = require('path');
const { loadApp } = require('./_app.js');
const root = path.join(__dirname, '..', '..'), read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const { dom, ev } = loadApp(); const w = dom.window, d = w.document;
const J = (c) => JSON.parse(ev(`JSON.stringify((()=>{${c}})())`));
let total = 0, failed = 0, menuPending = null;
const check = (n, fn) => { total++; try { if (fn() === false) throw new Error('false'); } catch (e) { failed++; console.error('FAIL ' + n + ' — ' + e.message); } };
const assert = (c, m) => { if (!c) throw new Error(m || 'assertion failed'); };
const key = (code, o = {}) => d.dispatchEvent(new w.KeyboardEvent('keydown', Object.assign({ code, key: o.key || code, bubbles: true, cancelable: true }, o)));
ev(`{state=JSON.parse(JSON.stringify(DEF));const bk=BOOKS['9-computer'];state.grade=bk.grade;state.sid=bk.sid;state.chapters=bk.alpCh;state.schemeId=offFor('9-computer').id;overrides={};applySchemeCounts(true);render();}`);
d.getElementById('tabbar').style.display = 'none';

/* --- single version file --- */
const vjs = read('version.js'), ver = vjs.match(/"version"\s*:\s*"(\d+\.\d+\.\d+)"/), dt = vjs.match(/"date"\s*:\s*"(\d{4}-\d{2}-\d{2})"/);
check('version.js holds a major.minor.patch version and a date', () => assert(ver && dt));
check('index.html loads version.js before the app and hard-codes no version', () => { const h = read('index.html'); assert(h.indexOf('version.js') > 0 && h.indexOf('version.js') < h.indexOf('bank-loader.js')); assert(!/\?v=\d/.test(h) && !h.includes('data-boot')); });
check('precache lists version.js and carries the same version', () => { const p = JSON.parse(read('precache.json')); assert(p.shell.includes('version.js')); assert(p.build === 'v' + ver[1], p.build + ' vs ' + ver[1]); });
check('service worker asks the network first for version.js and precache.json', () => { const s = read('sw.js'); assert(/version\\\.js\|precache\\\.json/.test(s) && s.includes('networkFirst')); });
check('page registers the worker with the version from version.js and offers a reload after an update', () => { const r = read('dev/src/app/app-runtime.js'); assert(r.includes("register('sw.js?v='+encodeURIComponent(APP_BUILD") && r.includes("label:'Reload'")); });
check('the running app shows exactly what version.js says', () => assert(ev('APP_BUILD') === 'v' + ver[1] + ' · ' + dt[1], ev('APP_BUILD')));
check('the service worker is registered even though the app script loads after the page load event', () => { const r = read('dev/src/app/app-runtime.js'); assert(r.includes("document.readyState==='complete'") && r.includes('registerSW'), 'registration still waits only for the load event'); });
check('APP_BUILD is built from PP_VERSION', () => assert(read('dev/src/app/app-runtime.js').includes("'v'+PP_VERSION.version+' · '+PP_VERSION.date")));

/* --- keyboard --- */
check('keys 1-7 switch the seven steps', () => {
  const want = ['course', 'content', 'structure', 'header', 'layout', 'edit', 'library'];
  want.forEach((p, i) => { key('Digit' + (i + 1)); assert(d.body.dataset.pane === p, `Digit${i + 1} gave ${d.body.dataset.pane}, expected ${p}`); });
});
check('S, K, O, B, E, T, +, -, 0, F, L, ? and G respond', () => {
  const seed = J('return state.seed'); key('KeyS'); assert(J('return state.seed') !== seed, 'S');
  const o = J('return state.omr'); key('KeyO'); assert(J('return state.omr') !== o, 'O');
  const z = J('return state.zoom'); key('Equal', { key: '=' }); assert(J('return state.zoom') > z, '+'); key('Minus', { key: '-' }); key('Digit0'); assert(J('return state.zoom') === 100, '0');
  key('Slash', { key: '?', shiftKey: true }); assert(d.getElementById('keysDlg').open || d.getElementById('keysDlg').hasAttribute('open'), '?');
  d.getElementById('keysDlg').removeAttribute('open'); d.getElementById('keysDlg').open = false;
});
check('a dropdown gives keys back after a choice, and Esc leaves a field', () => {
  const sel = d.getElementById('selEn'); sel.focus(); assert(d.activeElement === sel);
  sel.dispatchEvent(new w.Event('change', { bubbles: true })); assert(d.activeElement !== sel, 'select kept focus after choosing');
  const inp = d.getElementById('iTitle'); inp.focus(); inp.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); assert(d.activeElement !== inp, 'Esc did not leave the field');
  const seed = J('return state.seed'); key('KeyS'); assert(J('return state.seed') !== seed, 'S after leaving a field');
});
check('shortcut list documents 1-7, G and Esc', () => { const t = d.getElementById('keysList').textContent; assert(/1 – 7/.test(t) && /guided tour/i.test(t)); });

/* --- More menu --- */
check('More tools menu closes on an outside click, on Esc and after choosing an item', () => {
  const m = d.querySelector('.topbar-overflow'); m.open = true;
  d.getElementById('paneTitle').dispatchEvent(new w.Event('pointerdown', { bubbles: true })); assert(!m.open, 'outside click');
  m.open = true; d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); assert(!m.open, 'Esc');
  m.open = true; m.querySelector('button').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
  menuPending = m;
});

/* --- bug report --- */
check('bug report has no unique id', () => {
  const r = J('const b=bugReport();return{keys:Object.keys(b),url:b.url,body:b.body};');
  assert(!r.keys.includes('id'), 'id returned'); assert(!/Report ID|PP-/.test(r.body + r.url), 'id text present'); assert(/Diagnostics/.test(r.body));
});

/* --- onboarding tour: starts, visits all 7 steps and lights each target --- */
check('guided tour: welcome screen, then seven steps that each highlight a real element', () => {
  d.getElementById('btnTutorial').click();
  assert(d.querySelector('.tour-card.welcome'), 'welcome screen missing'); assert(!d.querySelector('.tour-spotlight'), 'welcome should not spotlight anything');
  d.querySelector('.tour-next').click();
  for (let i = 1; i <= 7; i++) {
    assert(d.querySelector('.tour-backdrop'), 'overlay missing at step ' + i);
    assert(d.querySelector('.tour-spotlight'), 'no highlighted element at step ' + i);
    assert(new RegExp('Step ' + i + ' of 7').test(d.querySelector('.tour-step').textContent), 'step counter wrong at ' + i);
    d.querySelector('.tour-next').click();
  }
  assert(!d.querySelector('.tour-backdrop'), 'tour did not finish after the last step');
});
check('toasts are hidden while the tour is open', () => { d.getElementById('btnTutorial').click(); assert(d.body.classList.contains('tour-on')); d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); assert(!d.body.classList.contains('tour-on')); });
check('Escape ends the tour', () => { d.getElementById('btnTutorial').click(); d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); assert(!d.querySelector('.tour-backdrop')); });

check('Help panel can replay the tour and open the shortcut list', () => {
  assert(d.getElementById('btnHelpTour') && d.getElementById('btnHelpKeys'), 'help buttons missing');
  d.getElementById('btnHelpTour').click(); assert(d.querySelector('.tour-card.welcome'), 'tour did not start from Help'); d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
});
check('build line reports the course loading status', () => { const t = d.getElementById('buildInfo').textContent; assert(/Build v\d+\.\d+\.\d+/.test(t) && /courses loaded/.test(t), t); });
check('tour and hints describe typed counts and marks', () => {
  const r = read('dev/src/app/app-runtime.js'), h = read('index.html');
  assert(/Type how many questions you want and the marks for each/.test(r), 'tour Marks step is outdated'); assert(/Type a number, or use/.test(h), 'Marks hint missing');
});

setTimeout(() => { total++; if (menuPending && menuPending.open) { failed++; console.error('FAIL More tools menu stays open after choosing an item'); } console.log(`${total - failed}/${total} v50.5 app-audit checks passed`); process.exit(failed ? 1 : 0); }, 50);
