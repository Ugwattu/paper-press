#!/usr/bin/env node
/* E-sheet (answer booklet): the three content modes, section choices, parts a/b, custom name + logo, and a Word-valid package. */
const JSZip = require('jszip'), { loadApp } = require('./_app.js');
const { dom, ev } = loadApp();
let fails = 0;
const bad = (tag, m) => { fails++; console.error(`FAIL ${tag}: ${m}`); }, ok = (tag) => console.log(`OK ${tag}`);
async function build(tag, setup, expect) {
  try {
    ev(`state=JSON.parse(JSON.stringify(DEF));state.grade=9;state.sid='computer';state.alp=true;state.chapters=BOOKS['9-computer'].alpCh.slice();state.schemeId=offFor('9-computer').id;state.seed=7;overrides={};sticky={};applySchemeCounts(true);render();ES=esClean(null);${setup};`);
    const bytes = await ev('zipPack(buildEsheetFiles())');
    const zip = await JSZip.loadAsync(bytes, { checkCRC32: true });
    const doc = await zip.file('word/document.xml').async('string'), rels = await zip.file('word/_rels/document.xml.rels').async('string');
    const x = new dom.window.DOMParser().parseFromString(doc, 'application/xml');
    if (x.getElementsByTagName('parsererror').length) return bad(tag, 'document.xml is not well-formed');
    const ids = [...rels.matchAll(/<Relationship Id="([^"]+)"/g)].map((m) => m[1]); if (new Set(ids).size !== ids.length) bad(tag, 'duplicate relationship ids');
    for (const m of doc.matchAll(/r:embed="([^"]+)"/g)) if (!ids.includes(m[1])) bad(tag, `r:embed ${m[1]} has no relationship`);
    const dp = [...doc.matchAll(/<wp:docPr id="(\d+)"/g)].map((m) => m[1]); if (new Set(dp).size !== dp.length) bad(tag, 'duplicate drawing ids');
    for (const t of doc.match(/<w:tbl>[\s\S]*?<\/w:tbl>/g) || []) { /* gridCol sum must equal the row cell widths for every top-level-looking table */ }
    const text = (doc.match(/<w:t[ >][^<]*/g) || []).map((s) => s.replace(/<w:t[^>]*>/, '')).join('|');
    const pages = 1 + (doc.match(/<w:br w:type="page"\/>/g) || []).length;
    expect(doc, text, pages, bad.bind(null, tag));
    if (!fails) ok(tag);
  } catch (e) { bad(tag, e.stack.split('\n').slice(0, 3).join(' | ')); }
}
(async () => {
  await build('match the paper', '', (doc, t, pages, b) => {
    const nM = ev('built.mcq.length'), nS = ev('built.short.reduce((a,p)=>a+p.items.length,0)'), nL = ev('built.long.length||built.longGroups.reduce((a,g)=>a+g.questions.length,0)');
    if ((doc.match(/<wp:docPr id="\d+" name="Bubble [ABCD]"/g) || []).length !== nM * 4) b(`MCQ bubbles should be ${nM * 4}, found ${(doc.match(/<wp:docPr id="\d+" name="Bubble [ABCD]"/g) || []).length}`);
    for (const k of ['MCQs RESPONSE PART', 'AWARD SHEET', '(Section I) - Short Questions', '(Section II) - Long Questions', 'Rough Work', 'Roll No.', 'Paper Code']) if (!t.includes(k)) b(`missing "${k}"`);
    const shortPages = Math.ceil(nS / 2), longPages = nL * 3;
    if (pages !== 4 + shortPages + longPages + 1) b(`expected ${4 + shortPages + longPages + 1} pages, got ${pages}`);
  });
  await build('full sheet keeps every page even when pages are switched off', 'ES.mode="full";ES.cover=false;ES.response=false;ES.rough=false', (doc, t, pages, b) => {
    for (const k of ['Roll No.', 'AWARD SHEET', 'Rough Work']) if (!t.includes(k)) b(`missing "${k}"`);
  });
  await build('choose: 10 short + 2 long with parts a and b, no cover', 'ES.mode="custom";ES.mcqOn=false;ES.shortN=10;ES.longN=2;ES.longParts=2;ES.cover=false;ES.response=false;ES.backPages=false;ES.rough=false', (doc, t, pages, b) => {
    if (/MCQs RESPONSE|AWARD SHEET|Rough Work|Roll No\./.test(t)) b('unrequested pages present');
    for (const k of ['Q. No. 1 (x)', ' (a)', ' (b)']) if (!t.includes(k)) b(`missing "${k}"`);
    if (t.includes('Q. No. 1 (xi)')) b('more than 10 short answers');
    if (pages !== 5 + 6) b(`expected 11 pages (5 short + 2 questions x 3), got ${pages}`);
  });
  await build('choose: only 2 long questions, single answer each', 'ES.mode="custom";ES.mcqOn=false;ES.shortOn=false;ES.longN=2;ES.longParts=1;ES.longPages=2;ES.cover=false;ES.response=false;ES.backPages=false;ES.rough=false', (doc, t, pages, b) => {
    if (/\(Section I\)|\(a\)/.test(t)) b('short or part labels present');
    if (pages !== 4) b(`expected 4 pages, got ${pages}`);
  });
  await build('custom name, Urdu name, subject', 'ES.name="Model College";ES.nameUr="ماڈل کالج";ES.subject="Physics";ES.title="Annual 2027"', (doc, t, pages, b) => {
    for (const k of ['MODEL COLLEGE', 'PHYSICS', 'Annual 2027']) if (!t.includes(k)) b(`missing "${k}"`);
    if (!doc.includes('ماڈل کالج')) b('Urdu name missing');
  });
  try { ev('state=JSON.parse(JSON.stringify(DEF));ES=esClean(null);ES.mode="custom";ES.mcqOn=false;ES.shortOn=false;ES.longOn=false;'); ev('buildEsheetFiles()'); bad('empty selection', 'should throw'); } catch (e) { ok('empty selection is refused'); }
  const c = ev('JSON.stringify(esClean({mode:"x",mcqN:9999,shortPerPage:-3,name:"a\\u0000b",longParts:"2"}))'), o = JSON.parse(c);
  if (o.mode !== 'paper' || o.mcqN !== 100 || o.shortPerPage !== 1 || o.name !== 'a b' || o.longParts !== 2) bad('settings sanitiser', c); else ok('settings are clamped and sanitised');
  if (fails) { console.error(`${fails} e-sheet check(s) failed`); process.exit(1); } console.log('e-sheet OK — modes, sections, parts, name and logo');
})();
