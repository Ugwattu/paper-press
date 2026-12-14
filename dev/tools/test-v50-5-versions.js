#!/usr/bin/env node
/* v50.5: A/B/C paper versions - same questions, shuffled MCQ order and option order, correct key per set, one Word file. */
const JSZip = require('jszip'), { loadApp } = require('./_app.js');
const { ev } = loadApp(); const J = (c) => JSON.parse(ev(`JSON.stringify((()=>{${c}})())`));
let total = 0, failed = 0; const check = (n, fn) => { total++; try { if (fn() === false) throw new Error('false'); } catch (e) { failed++; console.error('FAIL ' + n + ' — ' + e.message); } };
const assert = (c, m) => { if (!c) throw new Error(m || 'assertion failed'); };
const setup = (course) => ev(`{state=JSON.parse(JSON.stringify(DEF));const bk=BOOKS['${course}'];state.grade=bk.grade;state.sid=bk.sid;state.alp=true;state.chapters=bk.alpCh.slice();state.schemeId=offFor('${course}').id;state.showUrdu=true;state.answerKey=true;overrides={};sticky={};applySchemeCounts(true);render();
  built.mcq.forEach((m,i)=>{if(m&&m.o&&!/^na/.test(m.id))m.a=i%m.o.length;});}`);
(async () => {
  for (const course of ['10-computer', '11-physics', '9-chemistry']) {
    setup(course);
    check(`${course}: sets keep the same questions`, () => assert(J(`const ids=b=>b.mcq.map(m=>m.id).sort().join();return [1,2,3].every(k=>ids(permuteVersion(built,k))===ids(built));`)));
    check(`${course}: sets differ from Set A in order`, () => assert(J(`const o=built.mcq.map(m=>m.id).join();return [1,2,3].some(k=>permuteVersion(built,k).mcq.map(m=>m.id).join()!==o);`)));
    check(`${course}: the key still points at the correct option after shuffling`, () => assert(J(`
      const orig=new Map(built.mcq.map(m=>[m.id,m]));let checked=0,bad=0;
      for(const k of [1,2,3])for(const m of permuteVersion(built,k).mcq){const o=orig.get(m.id);if(!o||o.a<0)continue;checked++;if(m.o[m.a][0]!==o.o[o.a][0])bad++;}
      return checked>0&&bad===0;`), 'correct answer text changed'));
    check(`${course}: "all of the above" / numeric option lists keep their order`, () => assert(J(`
      const fixed=m=>m.o.some(o=>/\\b(all|none|both|neither|above|below)\\b/i.test(o[0]||''));let bad=0;
      const orig=new Map(built.mcq.map(m=>[m.id,m]));
      for(const k of [1,2,3])for(const m of permuteVersion(built,k).mcq){const o=orig.get(m.id);if(o&&fixed(o)&&JSON.stringify(o.o)!==JSON.stringify(m.o))bad++;}return bad===0;`)));
    check(`${course}: same set is reproducible`, () => assert(J(`return JSON.stringify(permuteVersion(built,2).mcq.map(m=>[m.id,m.a]))===JSON.stringify(permuteVersion(built,2).mcq.map(m=>[m.id,m.a]));`)));
  }
  setup('10-computer'); ev('state.versions=3');
  const zip = await JSZip.loadAsync(await ev('zipPack(buildDocx(true))')), doc = await zip.file('word/document.xml').async('string');
  const text = (doc.match(/<w:t[^>]*>[^<]*<\/w:t>/g) || []).map((t) => t.replace(/<[^>]+>/g, '')).join('|');
  check('Word file contains Sets A, B and C', () => ['A', 'B', 'C'].forEach((s) => assert(text.includes('Set ' + s), 'Set ' + s + ' missing')));
  check('Word file has no Set D and one answer key per set', () => { assert(!text.includes('Set D')); assert((text.match(/Answer Key — MCQs/g) || []).length === 3, 'keys: ' + (text.match(/Answer Key — MCQs/g) || []).length); });
  check('the app state is untouched after a multi-version export', () => assert(J('return state._set===undefined&&built.mcq.length>0&&versionCount()===3;')));
  ev('state.versions=1'); const single = await JSZip.loadAsync(await ev('zipPack(buildDocx(true))'));
  check('one version = the normal paper (no Set label)', async () => 0);
  const s1 = await single.file('word/document.xml').async('string'); total++; if (/Set [A-D]/.test(s1.replace(/<[^>]+>/g, ''))) { failed++; console.error('FAIL single paper carries a Set label'); }
  console.log(`${total - failed}/${total} version checks passed`); process.exit(failed ? 1 : 0);
})();
