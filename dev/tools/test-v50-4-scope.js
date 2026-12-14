#!/usr/bin/env node
/* v50.4 regression: random selection stays inside the chosen chapters/topics, ALP-excluded topics are locked
   while ALP is on, and replacing a question does not pin it. Runs the real app in jsdom across every course. */
const { loadApp } = require('./_app.js');
const { dom, ev } = loadApp();
const J = (code) => JSON.parse(ev(`JSON.stringify((()=>{${code}})())`));
let total = 0, failed = 0; const fails = [];
function check(name, fn) { total++; try { const r = fn(); if (r === false) throw new Error('returned false'); if (process.env.VERBOSE) console.log('PASS ' + name); }
  catch (e) { failed++; fails.push(name); console.error('FAIL ' + name + ' — ' + e.message); } }
const assert = (c, m) => { if (!c) throw new Error(m || 'assertion failed'); };

/* Put a course into a known state. chapters: array; topics: {ch:[ids]}; alp: bool */
function setup(course, chapters, alp, seed, topics) {
  ev(`{state=JSON.parse(JSON.stringify(DEF));const bk=BOOKS['${course}'];state.grade=bk.grade;state.sid=bk.sid;state.alp=${!!alp};
      state.chapters=${JSON.stringify(chapters)};state.schemeId=(offFor('${course}')||{}).id||'';state.seed=${seed || 1};
      state.contentSelection={'${course}':${JSON.stringify(Object.fromEntries(Object.entries(topics || {}).map(([c, t]) => [c, { topics: t, exercises: [], includeUntagged: false }])))}};
      overrides={};sticky={};applySchemeCounts(true);render();}`);
}
/* every question on the paper with its chapter, type and tags */
const onPaper = () => J(`const out=[];const add=(q,t)=>{if(q&&q.id&&!/^na/.test(q.id))out.push({id:q.id,ch:q.ch,t,tags:questionTags(q),ex:!!q.ex});};
  built.mcq.forEach(q=>add(q,'mcq'));built.short.forEach(p=>p.items.forEach(q=>add(q,'short')));
  built.long.forEach(q=>q.parts&&q.parts.length?q.parts.forEach(p=>add(p,'long')):add(q,'long'));return out;`);
const courses = J(`return Object.keys(BOOKS);`);
const hasFn = (n) => J(`return typeof ${n}==='function';`);

/* ── 1. Chapter scope: random draws never leave the selected chapters ── */
for (const course of courses) {
  const info = J(`const b=BOOKS['${course}'];return{ch:b.chapters,alpCh:b.alpCh};`);
  /* pick two chapters that are not adjacent to the scheme's long-slot chapters to stress the fallbacks */
  for (const alp of [true, false]) {
    const pool = alp ? info.alpCh : info.ch;
    const pick = [pool[pool.length - 1], pool[Math.floor(pool.length / 2)]].filter((v, i, a) => a.indexOf(v) === i);
    for (const seed of [1, 7, 23]) {
      check(`${course} ${alp ? 'ALP' : 'full'} seed${seed}: every drawn question is from chapters ${pick.join(',')}`, () => {
        setup(course, pick, alp, seed);
        const bad = onPaper().filter((q) => !pick.includes(q.ch));
        assert(!bad.length, `${bad.length} question(s) from unselected chapter(s) ${[...new Set(bad.map((q) => q.ch + '/' + q.t))].join(', ')}`);
      });
    }
  }
}

/* ── 2. Topic scope: with a topic filter, every drawn question in that chapter carries a ticked topic ── */
for (const course of courses) {
  const t = J(`const b=BOOKS['${course}'];for(const c of b.alpCh){const cat=(b.contentCatalog||{})[c];if(!cat||!(cat.topics||[]).length)continue;
     const qc=((b.questionContent||{})[c])||{};const count=id=>['mcq','short','long'].reduce((n,k)=>n+Object.values(qc[k]||{}).filter(x=>(x.topics||[]).includes(id)).length,0);
     const ok=cat.topics.filter(x=>count(x.id)>=6).slice(0,2).map(x=>x.id);if(ok.length)return{c,ok};}return null;`);
  if (!t) continue;
  check(`${course}: topic filter ${t.ok.join('+')} in Ch ${t.c} — no question from an unticked topic`, () => {
    setup(course, [t.c], false, 3, { [t.c]: t.ok });
    const qs = onPaper(); assert(qs.length, 'nothing drawn');
    const bad = qs.filter((q) => q.ch !== t.c || !q.tags.topics.some((id) => t.ok.includes(id)));
    assert(!bad.length, `${bad.length}/${qs.length} drawn question(s) outside the ticked topics`);
  });
}

/* ── 3. ALP topic locking (exclusionRules are reflected in the topic list) ── */
check('10-physics: ALP rule topics (Specific Heat Capacity, Evaporation, Superconductivity) are flagged excluded', () => {
  setup('10-physics', [10], true, 1);
  const ex = J(`return contentConfig(10).topics.filter(x=>x.alpExcluded).map(x=>x.name);`);
  ['Specific Heat Capacity', 'Evaporation', 'Superconductivity'].forEach((n) => assert(ex.includes(n), n + ' not flagged; flagged=' + JSON.stringify(ex)));
});
check('10-physics: ALP on — no question tagged only with an excluded topic is drawn', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    setup('10-physics', [10, 11, 12, 13], true, seed);
    const excl = J(`const m={};[10,11,12,13].forEach(c=>contentConfig(c).topics.filter(x=>x.alpExcluded).forEach(x=>m[x.id]=1));return Object.keys(m);`);
    const bad = onPaper().filter((q) => q.tags.topics.length && q.tags.topics.every((id) => excl.includes(id)));
    assert(!bad.length, `seed ${seed}: ${bad.length} ALP-excluded-topic question(s) drawn`);
  }
});
check('10-physics: ALP off — excluded topics are back in play', () => {
  setup('10-physics', [10], false, 1);
  const n = J(`return pool('mcq',10).filter(q=>questionTags(q).topics.includes('t10-2')).length;`);
  assert(n > 0, 'Specific Heat Capacity questions missing with ALP off');
});
check('topic dialog: ALP-excluded topics render disabled and cannot be re-allowed while ALP is on', () => {
  setup('10-physics', [10], true, 1);
  ev(`window.__topicSome={10:true};window.__topicCh='10';buildContentSelection();`);
  const r = J(`const d=document.getElementById('topicDlg');const box=d.querySelector('input[data-content-id="t10-2"]');
    const allow=d.querySelector('[data-content-alp][data-content-id="t10-2"]');return{dis:!!(box&&box.disabled),allow:!!(allow&&!allow.disabled&&!allow.hidden)};`);
  ev(`window.__topicCh=null;window.__topicSome={};`);
  assert(r.dis, 'checkbox enabled'); assert(!r.allow, 'an enabled “Allow” override is offered while ALP is on');
});
check('a stale saved selection of an ALP-excluded topic draws nothing from it when ALP is on', () => {
  setup('10-physics', [10], true, 1, { 10: ['t10-2'] });
  const bad = onPaper().filter((q) => q.tags.topics.includes('t10-2'));
  assert(!bad.length, bad.length + ' drawn');
});

/* ── 4. Replacing a question does not pin it; replacements respect scope ── */
check('🎲 random replace does not pin the slot', () => {
  setup('10-physics', [10, 11], false, 1);
  ev(`randomReplace('m0');`);
  const pinned = J(`return Object.keys(overrides);`);
  assert(!pinned.length, 'slot pinned after replace: ' + pinned.join(','));
});
check('🎲 random replace keeps the new question until the next shuffle', () => {
  setup('10-physics', [10, 11], false, 1);
  const before = J(`return built.mcq[0].id;`); ev(`randomReplace('m0');repaint();`);
  const after = J(`return built.mcq[0].id;`); ev(`render();`);
  assert(after !== before && J(`return built.mcq[0].id;`) === after, 'replacement lost on re-render');
});
check('🎲 random replace draws only from the ticked topics', () => {
  setup('10-physics', [10], false, 1, { 10: ['t10-1'] });
  for (let i = 0; i < 25; i++) ev(`randomReplace('m0');repaint();`);
  const q = J(`return questionTags(built.mcq[0]).topics;`);
  assert(q.includes('t10-1'), 'drawn tags ' + JSON.stringify(q));
});
check('a replaced (unpinned) question is redrawn when its topic is unticked', () => {
  setup('10-physics', [10], false, 1);
  ev(`randomReplace('m0');repaint();`);
  const id = J(`return built.mcq[0].id;`), tags = J(`return questionTags(built.mcq[0]).topics;`);
  const other = J(`return contentConfig(10).topics.map(x=>x.id).filter(x=>!${JSON.stringify(tags)}.includes(x)&&pool('mcq',10).length);`).filter((x) => J(`return BOOKS['10-physics'].mcq[10].filter(q=>questionTags(q).topics.includes('${x}')).length;`) > 3)[0];
  ev(`state.contentSelection['10-physics']={10:{topics:['${other}'],exercises:[],includeUntagged:false}};render();`);
  const now = J(`return {id:built.mcq[0].id,t:questionTags(built.mcq[0]).topics};`);
  assert(now.id !== id && now.t.includes(other), 'old question survived the topic change');
});
check('explicit 📌 pin still survives a shuffle', () => {
  setup('10-physics', [10, 11], false, 1);
  ev(`togglePin('m0');`); const id = J(`return built.mcq[0].id;`); ev(`doShuffle();repaint();`);
  assert(J(`return built.mcq[0].id;`) === id && J(`return !!overrides.m0;`), 'pin lost');
});
check('picker: choosing an in-scope question replaces without pinning', () => {
  setup('10-physics', [10, 11], false, 1);
  const q = J(`return pool('mcq',built.mcq[0].ch).find(x=>x.id!==built.mcq[0].id&&!usedElsewhere('m0').has(x.id)).id;`);
  ev(`openPicker('m0');`); ev(`document.querySelector('#dList .qcard[data-qid="${q}"]').click();`);
  assert(J(`return built.mcq[0].id;`) === q, 'not placed'); assert(!J(`return !!overrides.m0;`), 'pinned by default');
});
check('picker: “Random from shown” stays inside the selected chapters', () => {
  setup('10-physics', [10], false, 1);
  for (let i = 0; i < 15; i++) { ev(`openPicker('m0');`); ev(`document.getElementById('dpRand').click();`); }
  const ch = J(`return built.mcq[0].ch;`); assert(ch === 10, 'drew from chapter ' + ch);
});

/* ── 5. ALP toggle drops pins that ALP would now forbid ── */
check('turning ALP on offers to release pins on ALP-excluded-topic questions', () => {
  setup('10-physics', [10], false, 1);
  const qid = J(`return BOOKS['10-physics'].mcq[10].find(q=>questionTags(q).topics.includes('t10-2')).id;`);
  ev(`overrides.m0='${qid}';render();window.confirm=()=>true;document.getElementById('alpCard').click();`);
  const r = J(`return{pin:overrides.m0||'',id:built.mcq[0].id};`);
  assert(r.pin !== qid && r.id !== qid, 'excluded pinned question kept after ALP on');
});

console.log(`${total - failed}/${total} v50.4 scope checks passed`);
if (failed) console.log('Failed: ' + fails.join(' | '));
dom.window.close(); process.exit(failed ? 1 : 0);
