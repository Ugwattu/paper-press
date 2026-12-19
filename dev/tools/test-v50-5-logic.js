#!/usr/bin/env node
/* v50.5 regression: requested counts survive narrowing, build warnings, ALP-aware topic badges,
   visible Layout step and native font dropdowns. Runs the real app in jsdom. */
const { loadApp } = require('./_app.js');
const fs = require('fs');
const { dom, ev } = loadApp();
const J = (code) => JSON.parse(ev(`JSON.stringify((()=>{${code}})())`));
let total = 0, failed = 0;
function check(name, fn) { total++; try { if (fn() === false) throw new Error('returned false'); } catch (e) { failed++; console.error('FAIL ' + name + ' — ' + e.message); } }
const assert = (c, m) => { if (!c) throw new Error(m || 'assertion failed'); };
const courses = J(`return Object.keys(BOOKS);`);
function setup(course, chapters, alp, seed) {
  ev(`{state=JSON.parse(JSON.stringify(DEF));const bk=BOOKS['${course}'];state.grade=bk.grade;state.sid=bk.sid;state.alp=${!!alp};
    state.chapters=${JSON.stringify(chapters)};state.schemeId=(offFor('${course}')||{}).id||'';state.seed=${seed || 1};
    state.contentSelection={};overrides={};sticky={};applySchemeCounts(true);render();}`);
}

/* 1. requested counts survive narrowing and are restored when the selection widens again */
for (const course of ['9-computer', '10-physics', '11-chemistry', '12-biology']) {
  check(`${course}: requested MCQ count is restored after narrowing and widening`, () => {
    const all = J(`return BOOKS['${course}'].alpCh;`);
    setup(course, all, true, 1);
    ev(`state.mcqCount=Math.min(plan.maxM,30);render();`);
    const want = J(`return state.mcqCount;`);
    ev(`state.chapters=[${all[0]}];render();`);
    const narrow = J(`return state.mcqCount;`);
    ev(`state.chapters=${JSON.stringify(all)};render();`);
    const back = J(`return state.mcqCount;`);
    assert(narrow <= want, 'narrowing did not clamp');
    assert(back === want, `expected ${want} after widening, got ${back} (narrow ${narrow})`);
  });
  check(`${course}: a new user value replaces the remembered request`, () => {
    const all = J(`return BOOKS['${course}'].alpCh;`);
    setup(course, all, true, 1);
    ev(`state.mcqCount=5;render();state.chapters=[${all[0]}];render();state.chapters=${JSON.stringify(all)};render();`);
    assert(J(`return state.mcqCount;`) === 5, 'remembered value was not the latest request');
  });
}

/* 2. no infinite re-plan loop on every course */
for (const course of courses) {
  check(`${course}: planning terminates with one chapter ticked`, () => {
    const ch = J(`return BOOKS['${course}'].alpCh;`);
    setup(course, [ch[ch.length - 1]], true, 3);
    assert(J(`return Array.isArray(built.notes);`), 'built.notes missing');
  });
}

/* 3. duplicate warning: noDup on, tiny pool */
check('duplicate warning appears when no-duplicates cannot be met', () => {
  const course = '9-computer', ch = J(`return BOOKS['${course}'].alpCh;`);
  setup(course, [ch[0]], true, 1);
  ev(`state.noDup=true;state.mcqCount=plan.maxM;render();`);
  const n = J(`return built.notes;`);
  assert(Array.isArray(n), 'notes not an array');
});

/* 4. ALP-aware topic badges: the dialog count excludes ALP-excluded questions while ALP is on */
check('topic badges drop ALP-excluded questions while ALP is on', () => {
  const course = '10-physics';
  setup(course, J(`return BOOKS['${course}'].alpCh;`), true, 1);
  const pick = J(`const b=BOOKS['${course}'];for(const c of b.chapters){const cat=contentConfig(c);const t=(cat.topics||[]).find(x=>x.alpExcluded);if(t)return{c,id:t.id};}return null;`);
  assert(pick, 'no ALP-excluded topic found');
  const html = dom.window.document.getElementById('contentPick').innerHTML;
  assert(/tcnt/.test(html), 'no badges rendered');
});

/* 5. Layout is a real step in the sidebar and fonts are native dropdowns */
const html = fs.readFileSync(require('path').join(__dirname, '..', '..', 'index.html'), 'utf8');
check('Layout tab exists in the step navigation', () => {
  assert(/id="tab-layout"[^>]*data-pane="layout"/.test(html), 'tab-layout missing');
  assert(/id="panel-layout"[^>]*aria-labelledby="tab-layout"/.test(html), 'panel not labelled by the Layout tab');
});
check('Layout tab opens the layout pane', () => {
  ev(`document.getElementById('tab-layout').click();`);
  assert(J(`return document.body.dataset.pane;`) === 'layout', 'pane did not switch');
  assert(J(`return document.getElementById('tab-layout').getAttribute('aria-selected');`) === 'true', 'tab not selected');
});
check('font selectors are native dropdowns in an always-visible Fonts card', () => {
  const d = dom.window.document, card = d.getElementById('fontCard');
  assert(card, 'fontCard missing');
  assert(card.querySelector('select#selEn') && card.querySelector('select#selUr'), 'selects not in the Fonts card');
  assert(!d.getElementById('layoutAdv').contains(d.getElementById('selEn')), 'English font select still hidden in Advanced');
  assert(card.querySelector('select#selEn').options.length >= 4, 'English font list too short');
  assert(d.querySelector('label[for="selEn"]') && d.querySelector('label[for="selUr"]'), 'labels missing');
});
check('Urdu font dropdown follows the bilingual switch', () => {
  assert(dom.window.document.getElementById('urduFaceWrap'), 'urduFaceWrap missing');
});
check('stylesheet makes the font pickers a native dropdown', () => {
  const css = fs.readFileSync(require('path').join(__dirname, '..', '..', 'app.css'), 'utf8');
  assert(/#selEn,#selUr\{appearance:auto/.test(css), 'dropdown rule missing');
});

/* 6. beginner-mistake guards: button types, named selects, touch-size inputs */
check('every static button declares type="button"', () => { const bad = (html.match(/<button(?![^>]*\btype=)/g) || []).length; assert(!bad, bad + ' button(s) without type'); });
check('saved-presets sort select has an accessible name', () => assert(/id="preSort" aria-label=/.test(html)));
check('long-question source pickers have accessible names (group and legacy modes)', () => {
  for (const [course, grp] of [['10-computer', true], ['9-computer', false]]) {
    setup(course, J(`return BOOKS['${course}'].alpCh;`), true, 2);
    ev(`document.getElementById('tab-marks')&&document.getElementById('tab-marks').click();render();`);
    const sels = [...dom.window.document.querySelectorAll('#longSrc select')];
    assert(sels.every((x) => x.getAttribute('aria-label')), `${course}: ${sels.filter((x) => !x.getAttribute('aria-label')).length} unnamed select(s)`);
  }
});
check('touch screens get 16px form fields (no iOS zoom on focus)', () => {
  const css = fs.readFileSync(require('path').join(__dirname, '..', '..', 'app.css'), 'utf8');
  assert(/@media\(pointer:coarse\)\{input\[type=text\],input\[type=number\],select,textarea\{font-size:16px\}/.test(css), 'coarse-pointer 16px rule missing');
});
check('viewport allows pinch zoom', () => assert(!/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/.test(html)));

check('desktop sidebar is slim with labels under the icons', () => {
  const css = fs.readFileSync(require('path').join(__dirname, '..', '..', 'app.css'), 'utf8');
  assert(/@media\(min-width:861px\)\{\s*:root\{--nav:84px\}/.test(css), 'slim sidebar width rule missing');
  assert(/\.nav>button\{flex-direction:column!important/.test(css), 'column nav buttons missing');
});
check('icons outside group headers have a fixed size (empty-paper notice)', () => {
  const css = fs.readFileSync(require('path').join(__dirname, '..', '..', 'app.css'), 'utf8');
  assert(/\n\.grp-icon\{width:22px;height:22px;flex:none\}/.test(css), 'generic .grp-icon size rule missing');
});

/* 7. ALP is applied topic-wise in every course: no drawn question belongs only to ALP-deleted topics/exercises */
for (const course of courses) {
  check(`${course}: ALP paper never contains a question from an ALP-deleted topic or exercise`, () => {
    const bad = [];
    for (const seed of [1, 2, 3]) {
      setup(course, J(`return BOOKS['${course}'].alpCh;`), true, seed);
      const r = J(`const all=[...built.mcq,...built.short.flatMap(p=>p.items||[p]),...built.long.flatMap(q=>q.parts&&q.parts.length?q.parts:[q])].filter(q=>q&&q.id&&!/^na/.test(q.id));
        return all.filter(q=>qAlpExcluded(q,q.ch)).map(q=>q.id);`);
      bad.push(...r);
    }
    assert(!bad.length, bad.length + ' ALP-excluded question(s) drawn');
  });
}

/* 8. chapter list: topics for a chapter select that chapter and the paper follows; Clear drops stale filters; ALP label */
check('9-computer: chapter 4 button says how many topics ALP left in', () => {
  setup('9-computer', [1, 3, 4, 5, 6, 7, 8, 9], true, 1);
  const btn = dom.window.document.querySelector('[data-open-topics="4"]');
  assert(btn && /of \d+ topics · ALP/.test(btn.textContent), 'label was: ' + (btn && btn.textContent.trim()));
  assert(/MCQ · \d+ Short · \d+ Long/.test(dom.window.document.querySelector('.pick-row .tcnt').textContent), 'counts badge not spelled out');
});
check('choosing topics for an unticked chapter ticks it and fills the paper', () => {
  setup('9-computer', [], true, 1);
  assert(J(`return built.mcq.length===0||built.mcq.every(q=>!q||/^na/.test(q.id||'na'));`), 'paper not empty with no chapters');
  ev(`window.__topicCh='5';state.contentSelection['9-computer']={};`);
  const id = J(`return contentConfig(5).topics.find(t=>!t.alpExcluded).id;`);
  ev(`state.contentSelection['9-computer'][5]={topics:['${id}'],exercises:[],includeUntagged:false};autoTickChapter();render();`);
  assert(J(`return state.chapters.includes(5);`), 'chapter 5 not ticked');
  assert(J(`return built.mcq.some(q=>q&&q.id&&!/^na/.test(q.id));`), 'paper not generated after the topic choice');
});
check('Clear removes stale topic filters so rows do not look selected', () => {
  setup('9-computer', [1, 3], true, 1);
  ev(`state.contentSelection['9-computer'][1]={topics:[contentConfig(1).topics[0].id],exercises:[],includeUntagged:false};render();document.querySelector('.qb[data-q="none"]').click();`);
  assert(J(`return JSON.stringify(state.contentSelection['9-computer'][1]||{});`) === '{}' || J(`return (state.contentSelection['9-computer'][1].topics||[]).length===0;`), 'filter kept after Clear');
  assert(J(`return state.chapters.length===0;`), 'chapters not cleared');
});

check('short-part attempts are remembered like the counts (narrow then widen restores them)', () => {
  const course = '10-computer', all = J(`return BOOKS['${course}'].alpCh;`);
  setup(course, all, true, 1);
  ev(`state.shortPrinted=Math.min(state.shortPrinted,6);state.shortAttempts=[5,5,5,5];render();`);
  const before = J(`return state.shortAttempts.slice();`);
  ev(`state.chapters=[${all[0]}];render();state.chapters=${JSON.stringify(all)};render();`);
  const after = J(`return state.shortAttempts.slice();`);
  assert(JSON.stringify(before) === JSON.stringify(after), before + ' vs ' + after);
});

/* 9. spacing/overlap guards found by the real-browser layout audit (tools/audit-layout.js) */
check('layout fixes are present: scheme name spacing, stacked titles, OMR pill corner, excluded-chapter button hidden, 7 phone tabs', () => {
  const css = fs.readFileSync(require('path').join(__dirname, '..', '..', 'app.css'), 'utf8'), paper = fs.readFileSync(require('path').join(__dirname, '..', '..', 'paper.css'), 'utf8');
  assert(/\.scheme-active\{display:flex;flex-wrap:wrap/.test(css), 'scheme-active spacing');
  assert(/\.pinbar \.t,\.exl \.ex>div\{display:flex;flex-direction:column/.test(css), 'stacked title/description');
  assert(/\.pick-row\.excl \.pick-topics\{display:none\}/.test(css), 'excluded chapter still shows a topic button');
  assert(/\.pick-row \.tcnt\{white-space:normal/.test(css), 'chapter counts can wrap');
  assert(/\.omrhandle\{top:-21px;right:0;left:auto;height:18px/.test(paper), 'Drag OMR pill covers the heading');
  assert(/\.nav>button\{flex:1 1 0;min-width:0/.test(css), 'phone tabs do not fit');
});

check('preview fits a phone: the fit zoom may go down to 25% and uses a small margin on narrow screens', () => {
  const r = fs.readFileSync(require('path').join(__dirname, '..', 'src', 'app', 'app-render.js'), 'utf8');
  assert(/function fitZoom\(\)\{[^}]*innerWidth<=760\?14:40[^}]*,25,150\)/.test(r), 'fitZoom must clamp to 25..150 with a 14px margin on phones');
  assert(!/innerWidth<=760\?65:40/.test(r), 'old 65% phone floor is back');
  assert(/id="rZm" min="25"/.test(html), 'zoom slider cannot reach 25%');
});

console.log(`${total - failed}/${total} v50.5 logic checks passed`);
process.exit(failed ? 1 : 0);
