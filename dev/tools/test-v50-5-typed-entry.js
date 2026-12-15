#!/usr/bin/env node
/* v50.5.3: counts and marks can be typed, not only stepped; marks can be any positive number. */
const fs = require('fs'), path = require('path'), JSZip = require('jszip');
const { loadApp } = require('./_app.js');
const { dom, ev } = loadApp(); const w = dom.window, d = w.document;
const J = (c) => JSON.parse(ev(`JSON.stringify((()=>{${c}})())`));
let total = 0, failed = 0; const check = (n, fn) => { total++; try { if (fn() === false) throw new Error('false'); } catch (e) { failed++; console.error('FAIL ' + n + ' — ' + e.message); } };
const assert = (c, m) => { if (!c) throw new Error(m || 'assertion failed'); };
const type = (id, v) => { const e = d.getElementById(id); e.value = String(v); e.dispatchEvent(new w.Event('change', { bubbles: true })); };
const setup = () => ev(`{state=JSON.parse(JSON.stringify(DEF));const bk=BOOKS['9-computer'];state.grade=bk.grade;state.sid=bk.sid;state.alp=true;state.chapters=bk.alpCh.slice();state.schemeId=offFor('9-computer').id;overrides={};sticky={};applySchemeCounts(true);render();}`);
setup();
const html = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');

check('counts and marks are number inputs, not selects', () => {
  ['sMcq', 'sParts', 'sPrint', 'sLongP', 'sLongA', 'selMcqMark', 'selShortMark', 'selLongMark'].forEach((id) => { const e = d.getElementById(id); assert(e && e.tagName === 'INPUT' && e.type === 'number', id + ' is ' + (e && e.tagName)); });
  assert(!/<select id="sel(Mcq|Short|Long)Mark"/.test(html));
});
check('typing a number of MCQs sets that many questions', () => {
  type('sMcq', 7); assert(J('return state.mcqCount') === 7, 'state ' + J('return state.mcqCount')); assert(J('return built.mcq.length') === 7, 'paper has ' + J('return built.mcq.length'));
  assert(d.getElementById('sMcq').value === '7');
});
check('a count above what the chapters hold is capped and explained', () => {
  type('sMcq', 99999); const max = J('return plan.maxM'); assert(J('return state.mcqCount') === max, 'not capped'); assert(/Only \d+ MCQs/.test(d.getElementById('toasts').textContent), 'no explanation');
});
check('text or empty input is rejected and the old value comes back', () => {
  type('sMcq', 8); type('sMcq', 'abc'); assert(J('return state.mcqCount') === 8); assert(d.getElementById('sMcq').value === '8');
  type('sMcq', ''); assert(J('return state.mcqCount') === 8);
});
check('typed short and long counts and attempts work together', () => {
  type('sPrint', 5); assert(J('return state.shortPrinted') === 5); assert(J('return built.short.every(p=>p.items.length===5)'), 'parts do not have 5 questions');
  type('sParts', 2); assert(J('return state.shortParts') === 2);
  type('sLongP', 4); assert(J('return state.longPrinted') === 4);
  type('sLongA', 9); assert(J('return state.longAttempt') === 4, 'attempt not capped by printed');
  type('sLongA', 3); assert(J('return state.longAttempt') === 3);
  const att = d.querySelector('#attGrid input'); assert(att, 'attempt inputs missing'); att.value = '3'; att.dispatchEvent(new w.Event('change', { bubbles: true })); assert(J('return state.shortAttempts[0]') === 3);
});
check('the - and + buttons still work', () => {
  type('sMcq', 6); d.querySelector('[data-step="mcqCount"] button[data-d="1"]').dispatchEvent(new w.MouseEvent('click', { bubbles: true })); assert(J('return state.mcqCount') === 7);
});
check('marks accept any positive number, in steps of 0.25', () => {
  type('selMcqMark', 3); assert(J('return state.mcqMark') === 3); assert(J('return plan.marks.mcq') === J('return state.mcqCount*3'));
  type('selMcqMark', 1.5); assert(J('return state.mcqMark') === 1.5);
  type('selShortMark', 7.3); assert(J('return state.shortMark') === 7.25, 'rounds to 0.25: ' + J('return state.shortMark'));
  type('selLongMark', 15); assert(J('return state.longMark') === 15); assert(J('return plan.marks.long') === J('return state.longAttempt*15'));
  type('selLongMark', 5000); assert(J('return state.longMark') === 1000, 'cap at 1000');
});
check('zero, negative or non-numeric marks are refused', () => {
  type('selLongMark', 8); type('selLongMark', 0); assert(J('return state.longMark') === 8); assert(d.getElementById('selLongMark').value === '8');
  type('selLongMark', -4); assert(J('return state.longMark') === 8); type('selLongMark', 'x'); assert(J('return state.longMark') === 8);
});
check('paper total follows the typed marks', () => {
  setup(); type('selMcqMark', 2); type('selShortMark', 3); type('selLongMark', 10);
  assert(J('return plan.marks.total') === J('return plan.marks.mcq+plan.marks.short+plan.marks.long')); assert(J('return plan.marks.mcq') === J('return state.mcqCount*2'));
});
(async () => {
  setup(); type('sMcq', 5); type('selMcqMark', 1.5);
  const zip = await JSZip.loadAsync(await ev('zipPack(buildDocx(true))')), doc = await zip.file('word/document.xml').async('string');
  const text = (doc.match(/<w:t[^>]*>[^<]*<\/w:t>/g) || []).map((t) => t.replace(/<[^>]+>/g, '')).join('');
  check('the Word file prints the typed marks (5 × 1.5 = 7.5)', () => assert(/5 × 1\.5 = 7\.5/.test(text), 'text did not contain 5 × 1.5 = 7.5'));
  console.log(`${total - failed}/${total} typed-entry checks passed`); process.exit(failed ? 1 : 0);
})();
