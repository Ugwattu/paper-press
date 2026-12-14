const {loadApp}=require('./_app.js');const {dom,ev}=loadApp();
const J=c=>JSON.parse(ev(`JSON.stringify((()=>{${c}})())`));
const errs=[];dom.window.addEventListener('error',e=>errs.push('window error: '+e.message));
const courses=J(`return Object.keys(BOOKS)`);let n=0;const issues={};
const add=(k,m)=>{(issues[k]=issues[k]||[]).push(m)};
for(const c of courses){
 for(const alp of [true,false]){
  const chs=J(`const b=BOOKS['${c}'];return ${alp}?b.alpCh:b.chapters`);
  const sets=[chs,...chs.map(x=>[x])];
  for(const sel of sets){
   n++;
   try{
    const r=J(`state=JSON.parse(JSON.stringify(DEF));const bk=BOOKS['${c}'];state.grade=bk.grade;state.sid=bk.sid;state.alp=${alp};state.chapters=${JSON.stringify(sel)};state.schemeId=(offFor('${c}')||{}).id||'';state.seed=5;state.contentSelection={};overrides={};sticky={};applySchemeCounts(true);render();
     const names=[...document.querySelectorAll('#paper *')].filter(e=>/undefined|NaN|\\[object/.test(e.textContent)&&!e.children.length).map(e=>e.textContent.slice(0,40));
     return{mcq:built.mcq.filter(q=>q&&q.id&&!/^na/.test(q.id)).length,want:state.mcqCount,shortN:built.short.length,longN:built.long.length,notes:built.notes,bad:names,tot:plan.maxM}`);
    if(r.bad.length)add('UNDEFINED-IN-PAPER',`${c} alp=${alp} ch=${sel}: ${r.bad[0]}`);
    if(r.mcq===0&&r.tot>0)add('EMPTY-MCQ',`${c} alp=${alp} ch=${sel}`);
    if(r.notes&&r.notes.length&&sel.length===chs.length)add('NOTES-FULL-SELECTION',`${c} alp=${alp}: ${r.notes[0].slice(0,70)}`);
   }catch(e){add('EXCEPTION',`${c} alp=${alp} ch=${sel}: ${e.message.slice(0,90)}`)}
  }
 }
}
console.log('scenarios',n,'window errors',errs.length);Object.entries(issues).forEach(([k,v])=>console.log(k,v.length,v.slice(0,4).join(' || ')));
