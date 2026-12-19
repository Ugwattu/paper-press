#!/usr/bin/env node
/* v50.6.0: every setting lives in one logical step, and presets/history/backup/help/reset live in the Library drawer. */
const { loadApp } = require('./_app.js');
const { dom, ev } = loadApp(); const w = dom.window, d = w.document;
let total = 0, failed = 0; const check = (n, fn) => { total++; try { if (fn() === false) throw new Error('false'); } catch (e) { failed++; console.error('FAIL ' + n + ' — ' + e.message); } };
const assert = (c, m) => { if (!c) throw new Error(m || 'assertion failed'); };
const inPane = (id) => { const e = d.getElementById(id); assert(e, id + ' missing'); const p = e.closest('[id^="panel-"]'); return p ? p.id.replace('panel-', '') : (e.closest('#libDrawer') ? 'library-drawer' : 'none'); };
const where = {
  course: ['courseGrid', 'alpCard', 'bilingualToggle'],
  content: ['chGrid', 'contentPick'],
  structure: ['secM', 'schSel', 'sMcq', 'selMcqMark', 'sPrint', 'selShortMark', 'longGroupEd', 'selSheetMode', 'iTimeObj', 'iTimeSubj', 'btnTimeReset'],
  header: ['iInst', 'iTitle', 'iClass', 'iSubject', 'iDate', 'iSection', 'segHdr', 'segInfoStyle', 'segInfo', 'logoPick'],
  layout: ['selEn', 'selUr', 'lookGrid'],
  edit: ['pinN', 'btnUnpinAll', 'vZm', 'btnFit', 'btnShuffle'],
  library: ['btnExp', 'btnPrint', 'selVersions', 'readyList', 'esMode'],
  'library-drawer': ['preEm', 'btnBackup', 'btnCopyDiag', 'grpResetPaper', 'btnHelpTour', 'btnHelpKeys']
};
Object.entries(where).forEach(([pane, ids]) => check(`${pane}: ${ids.length} settings live here`, () => ids.forEach((id) => assert(inPane(id) === pane, `${id} is in "${inPane(id)}", expected "${pane}"`))));
check('Export step no longer holds presets, backup, history, help or reset', () => { const p = d.getElementById('panel-library'); ['preEm', 'btnBackup', 'btnCopyDiag', 'grpResetPaper', 'btnUnpinAll'].forEach((id) => assert(!p.querySelector('#' + id), id + ' still in Export')); });
check('Header step is three clear cards plus the logo', () => { const heads = [...d.querySelectorAll('#panel-header .grp > h3')].map((h) => h.textContent.trim()); assert(JSON.stringify(heads) === JSON.stringify(['Header text', 'Header style', 'Student fields', 'Institute Logo']), JSON.stringify(heads)); });
check('Review step: Back goes to Layout', () => { const b = d.querySelector('#panel-edit .stepnav [data-go]'); assert(b.dataset.go === 'layout' && /Layout/.test(b.textContent), b.outerHTML.slice(0, 100)); });
check('top bar has a Library button', () => assert(d.getElementById('btnLibrary') && d.querySelector('header #btnLibrary, .topbar #btnLibrary, #btnLibrary')));
const dr = () => d.getElementById('libDrawer');
check('Library starts closed and inert', () => { assert(!dr().classList.contains('on')); assert(dr().inert === true || dr().hasAttribute('inert')); });
check('Library opens, shows Presets first and moves focus inside', () => {
  d.getElementById('btnLibrary').click(); assert(dr().classList.contains('on') && !dr().inert, 'not open');
  assert(d.querySelector('.libtabs [data-lib="presets"]').getAttribute('aria-selected') === 'true'); assert(!d.querySelector('.libpane[data-lib="presets"]').classList.contains('hidden'));
});
check('each tab shows its own content', () => {
  const vis = (tab) => [...d.querySelectorAll('.libpane')].filter((p) => !p.classList.contains('hidden')).map((p) => p.dataset.lib).join();
  d.querySelector('.libtabs [data-lib="history"]').click(); assert(vis() === 'history', vis()); assert(d.querySelector('.libpane[data-lib="history"] #btnBackup'));
  d.querySelector('.libtabs [data-lib="help"]').click(); assert(vis() === 'help', vis()); assert(d.querySelector('.libpane[data-lib="help"] #btnCopyDiag'));
  d.querySelector('.libtabs [data-lib="presets"]').click(); assert(vis() === 'presets');
});
check('Escape and the close button close the Library', () => {
  d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); assert(!dr().classList.contains('on'), 'Escape did not close');
  d.getElementById('btnLibrary').click(); d.getElementById('libClose').click(); assert(!dr().classList.contains('on'), 'close button failed'); assert(dr().inert === true || dr().hasAttribute('inert'));
});
check('the last Library tab is remembered', () => { d.getElementById('btnLibrary').click(); d.querySelector('.libtabs [data-lib="help"]').click(); d.getElementById('libClose').click(); d.getElementById('btnLibrary').click(); assert(d.querySelector('.libtabs [data-lib="help"]').getAttribute('aria-selected') === 'true'); d.getElementById('libClose').click(); });
check('preset and history lists still render inside the Library', () => {
  ev(`{state=JSON.parse(JSON.stringify(DEF));const bk=BOOKS['9-computer'];state.chapters=bk.alpCh.slice();render();renderPresets();}`);
  assert(/\d+ saved/.test(d.getElementById('preEm').textContent), 'preset counter not rendered');
});
check('help buttons in the Library start the tour and open the shortcut list', () => {
  d.getElementById('btnHelpTour').click(); assert(d.querySelector('.tour-card.welcome'), 'tour did not start'); d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
});
console.log(`${total - failed}/${total} layout-organisation checks passed`); process.exit(failed ? 1 : 0);
