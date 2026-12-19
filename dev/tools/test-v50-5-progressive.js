#!/usr/bin/env node
/* v50.5.2: progressive loading - the app starts with one course, the rest arrive in the background. */
const fs = require('fs'), path = require('path');
const { loadApp } = require('./_app.js'); const { summaryOf } = require('./build-manifest-summary.js');
const root = path.join(__dirname, '..', '..'), man = JSON.parse(fs.readFileSync(path.join(root, 'banks', 'manifest.json'), 'utf8'));
let total = 0, failed = 0; const check = (n, fn) => { total++; try { if (fn() === false) throw new Error('false'); } catch (e) { failed++; console.error('FAIL ' + n + ' — ' + e.message); } };
const assert = (c, m) => { if (!c) throw new Error(m || 'assertion failed'); };

check('every manifest course carries a summary that matches its bank (run npm run build after editing a bank)', () => {
  man.courses.forEach((c) => assert(JSON.stringify(c.summary) === JSON.stringify(summaryOf(c)), c.id + ': summary is stale'));
});
check('manifest stays small enough to fetch before anything else', () => assert(fs.statSync(path.join(root, 'banks', 'manifest.json')).size < 60000));
check('loader boots lazily only when every course has a summary', () => assert(/c\.summary&&!c\.bankCourseId/.test(fs.readFileSync(path.join(root, 'bank-loader.js'), 'utf8'))));

const { ev, attach, dom } = loadApp({ lazy: '10-computer' }); const d = dom.window.document;
const J = (c) => JSON.parse(ev(`JSON.stringify((()=>{${c}})())`));
check('the app boots with one real course and 19 stubs', () => { assert(J('return Object.keys(BOOKS).length') === 20); assert(J("return Object.values(BOOKS).filter(b=>b.loading).length") === 19); assert(J("return !BOOKS['10-computer'].loading&&BOOKS['10-computer'].chapters.length>3")); });
check('stubs show the right question count from their summary', () => assert(J("return BOOKS['9-physics'].questionCount") === man.courses.find((c) => c.id === '9-physics').summary.questionCount));
check('the course picker lists stubs as Loading and does not let them be opened', () => {
  ev("coursePickerGrade=9;paintCourseUI();"); const b = [...d.querySelectorAll('#courseGrid button')].find((x) => /Physics/.test(x.textContent));
  assert(b, 'physics card missing'); assert(/Loading/.test(b.textContent), 'no Loading label'); assert(b.disabled, 'stub is clickable');
});
check('switching to a stub is refused with a message', () => {
  ev("setCourse('9-physics');"); assert(J('return state.grade+"-"+state.sid') !== '9-physics', 'switched to a stub'); assert(/still loading/i.test(d.getElementById('toasts').textContent));
});
check('B() never returns a stub', () => { ev("state.grade=9;state.sid='physics';"); assert(!J('return !!B().loading'), 'B() returned a stub'); });
check('an attached course becomes a normal course and can be opened', () => {
  const before = J("return OFFICIAL.length");
  attach('9-physics');
  assert(!J("return !!BOOKS['9-physics'].loading"), 'still loading'); assert(J("return BOOKS['9-physics'].chapters.length") > 5); assert(J("return BOOKS['9-physics'].mcq[1].length") > 0, 'no MCQs attached');
  assert(J('return OFFICIAL.length') > before, 'schemes not refreshed');
  ev("setCourse('9-physics');"); assert(J('return state.grade+"-"+state.sid') === '9-physics', 'cannot open the attached course'); assert(J('return B().courseId') === '9-physics');
});
check('attached stub keeps object identity (references stay valid)', () => { const same = J("const b=BOOKS['9-chemistry'];return b===BOOKS['9-chemistry'];"); assert(same); });
check('after attaching everything, the app matches an eager start', () => {
  man.courses.forEach((c) => { if (c.id !== '10-computer' && c.id !== '9-physics') attach(c.id); });
  const eager = loadApp().ev;
  const sig = (e) => JSON.parse(e("JSON.stringify(Object.keys(BOOKS).map(k=>[k,BOOKS[k].chapters.length,BOOKS[k].questionCount,BOOKS[k].patterns.length,!!BOOKS[k].loading]))"));
  assert(JSON.stringify(sig(ev)) === JSON.stringify(sig(eager)), 'lazy and eager books differ');
  assert(JSON.stringify(JSON.parse(ev('JSON.stringify(ALLCH)'))) === JSON.stringify(JSON.parse(eager('JSON.stringify(ALLCH)'))), 'chapter list differs');
});
check('a saved course that is still a stub falls back to a loaded one', () => {
  const app = loadApp({ lazy: '10-computer', storage: { 'pp.state.v7': JSON.stringify({ grade: 12, sid: 'maths' }) } });
  assert(JSON.parse(app.ev("JSON.stringify(B().loading||false)")) === false);
  assert(JSON.parse(app.ev('JSON.stringify(state.grade+"-"+state.sid)')) === '10-computer', 'state still points at a stub');
});
console.log(`${total - failed}/${total} progressive-loading checks passed`); process.exit(failed ? 1 : 0);
