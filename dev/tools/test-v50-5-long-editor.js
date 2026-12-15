#!/usr/bin/env node
/* v50.5.4: part-based long questions are editable (printed, attempt, parts, marks of each part); short printed is not capped at 8. */
const JSZip = require('jszip'), { loadApp } = require('./_app.js');
const { dom, ev } = loadApp(); const w = dom.window, d = w.document;
const J = (c) => JSON.parse(ev(`JSON.stringify((()=>{${c}})())`));
let total = 0, failed = 0; const check = (n, fn) => { total++; try { if (fn() === false) throw new Error('false'); } catch (e) { failed++; console.error('FAIL ' + n + ' — ' + e.message); } };
const assert = (c, m) => { if (!c) throw new Error(m || 'assertion failed'); };
const type = (el, v) => { el.value = String(v); el.dispatchEvent(new w.Event('change', { bubbles: true })); };
const ed = (kind, pi) => d.querySelector(`#longGroupEd [data-lg="${kind}"]${pi != null ? `[data-pi="${pi}"]` : ''}`);
const COURSE = '11-physics';
const setup = () => ev(`{state=JSON.parse(JSON.stringify(DEF));const bk=BOOKS['${COURSE}'];state.grade=bk.grade;state.sid=bk.sid;state.alp=true;state.chapters=bk.alpCh.slice();state.schemeId=offFor('${COURSE}').id;state.longOverride=null;overrides={};sticky={};applySchemeCounts(true);render();}`);
setup();
check('part-based course shows the editor and hides the locked steppers', () => {
  assert(J('return plan.groupMode'), COURSE + ' is not part-based'); assert(!d.getElementById('longGroupEd').classList.contains('hidden'), 'editor hidden');
  assert(d.getElementById('sLongP').closest('.ctl').classList.contains('hidden'), 'old printed stepper still visible');
});
const base = J('const g=activeScheme().longGroups[0];return{n:g.questions.length,att:g.attempt,parts:g.questions[0].parts.length,marks:g.questions[0].parts.map(p=>p.marks)};');
check('editor starts with the scheme values', () => { assert(+ed('printed').value === base.n && +ed('attempt').value === base.att && +ed('parts').value === base.parts); });
check('type printed and attempt', () => {
  type(ed('printed'), base.n + 1); assert(J('return built.longGroups[0].questions.length') === base.n + 1, 'printed not applied');
  type(ed('attempt'), base.n + 1); assert(J('return built.longGroups[0].attempt') === base.n + 1, 'attempt not applied');
  type(ed('attempt'), 99); assert(J('return built.longGroups[0].attempt') === base.n + 1, 'attempt must stay <= printed');
});
check('marks of part (a) and part (b) are set separately', () => {
  type(ed('parts'), 2); type(ed('marks', 0), 5); type(ed('marks', 1), 2.5);
  const m = J('return built.longGroups[0].questions[0].parts.map(p=>p.marks);'); assert(JSON.stringify(m) === '[5,2.5]', JSON.stringify(m));
  assert(J('return built.longGroups[0].marksEach') === 7.5, 'each question should be 7.5');
  assert(J('return built.longGroups[0].totalMarks') === J('return built.longGroups[0].attempt*7.5'));
});
check('a third part can be added with its own marks', () => {
  type(ed('parts'), 3); type(ed('marks', 2), 1); assert(J('return built.longGroups[0].questions[0].parts.length') === 3); assert(J('return built.longGroups[0].marksEach') === 8.5);
});
check('paper total follows the long-question marks', () => { assert(J('return plan.marks.long') === J('return built.longGroups.reduce((n,g)=>n+g.totalMarks,0)')); });
check('Reset to scheme restores the official pattern', () => {
  d.getElementById('lgReset').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
  assert(J('return state.longOverride') === null); assert(+ed('printed').value === base.n && +ed('attempt').value === base.att);
});
check('bad input is ignored', () => { type(ed('marks', 0), 0); type(ed('printed'), 'x'); assert(J('return state.longOverride') === null, 'override created by bad input'); });
check('another scheme is not affected by an old override', () => {
  type(ed('printed'), base.n + 1); const id = J('return state.longOverride.schemeId'); assert(id === J('return baseScheme().id'));
  ev(`state.longOverride.schemeId='some-other-scheme';render();`); assert(J('return activeScheme().longGroups[0].questions.length') === base.n, 'stale override applied');
  ev('state.longOverride=null;render();');
});
check('short questions per part can be typed above 8', () => {
  ev(`{state=JSON.parse(JSON.stringify(DEF));const bk=BOOKS['9-biology'];state.grade=bk.grade;state.sid=bk.sid;state.alp=true;state.chapters=bk.alpCh.slice();state.schemeId=offFor('9-biology').id;overrides={};applySchemeCounts(true);render();}`);
  type(d.getElementById('sPrint'), 15); assert(J('return state.shortPrinted') === 15, 'state ' + J('return state.shortPrinted')); assert(J('return built.short.every(p=>p.items.length===15)'), 'parts do not hold 15');
});
check('1 + 1 hundred MCQs can be typed in one go on a large bank', () => {
  ev(`{state=JSON.parse(JSON.stringify(DEF));const bk=BOOKS['11-chemistry'];state.grade=bk.grade;state.sid=bk.sid;state.alp=true;state.chapters=bk.alpCh.slice();state.schemeId=offFor('11-chemistry').id;overrides={};applySchemeCounts(true);render();}`);
  type(d.getElementById('sMcq'), 100); assert(J('return built.mcq.length') === 100, 'paper has ' + J('return built.mcq.length'));
});
(async () => {
  setup(); type(ed('printed'), base.n); type(ed('attempt'), base.att); type(ed('parts'), 2); type(ed('marks', 0), 5); type(ed('marks', 1), 2.5);
  const zip = await JSZip.loadAsync(await ev('zipPack(buildDocx(true))')), doc = await zip.file('word/document.xml').async('string');
  const text = (doc.match(/<w:t[^>]*>[^<]*<\/w:t>/g) || []).map((t) => t.replace(/<[^>]+>/g, '')).join('');
  check('the Word file prints the typed part marks', () => assert(new RegExp(`${base.att} × 7\\.5 = ${base.att * 7.5}`).test(text), 'expected "' + base.att + ' × 7.5 = ' + base.att * 7.5 + '" in the paper'));
  console.log(`${total - failed}/${total} long-editor checks passed`); process.exit(failed ? 1 : 0);
})();
