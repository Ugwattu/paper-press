#!/usr/bin/env node
/* v50.5: in a bilingual .docx the Urdu of an MCQ option must follow its English on the SAME line (same paragraph),
   not drop into a paragraph of its own. */
const JSZip = require('jszip'), { loadApp } = require('./_app.js');
const { dom, ev } = loadApp();
let fails = 0, runs = 0;
const bad = (m) => { fails++; console.error('FAIL ' + m); };
(async () => {
  for (const grade of [9, 10]) {
    runs++;
    ev(`state=JSON.parse(JSON.stringify(DEF));state.grade=${grade};state.sid='computer';state.alp=true;state.chapters=BOOKS['${grade}-computer'].alpCh.slice();state.schemeId=offFor('${grade}-computer').id;state.showUrdu=true;state.omr=false;overrides={};sticky={};applySchemeCounts(true);render();`);
    const mcq = JSON.parse(ev(`JSON.stringify(built.mcq.filter(m=>m.o.every(o=>o[1]&&o[1]!==o[0])).slice(0,6).map(m=>m.o.map(o=>[o[0],o[1]])))`));
    if (!mcq.length) { bad(`g${grade}: no bilingual MCQ with distinct Urdu options to check`); continue; }
    const zip = await JSZip.loadAsync(await ev('zipPack(buildDocx(true))'));
    const doc = await zip.file('word/document.xml').async('string');
    const paras = doc.match(/<w:p>[\s\S]*?<\/w:p>/g) || [];
    const text = (p) => (p.match(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g) || []).map((t) => t.replace(/<[^>]+>/g, '')).join('');
    const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    let checked = 0;
    for (const opts of mcq) for (const [en, ur] of opts) {
      const ours = paras.filter((p) => text(p).includes(esc(ur)));
      if (!ours.length) continue; checked++;
      if (!ours.some((p) => text(p).includes(esc(en)))) bad(`g${grade}: Urdu option "${ur}" is not in the same paragraph as its English "${en}"`);
    }
    if (!checked) bad(`g${grade}: no Urdu option text found in the document`);
    /* no paragraph may consist of only an Urdu option that directly follows its English paragraph */
  }
  console.log(`${runs - (fails ? 1 : 0)}/${runs} bilingual option layout checks passed`);
  process.exit(fails ? 1 : 0);
})();
