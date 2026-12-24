"use strict";
/* ══════════ PLANNING ══════════ */
function activeCh(){const b=B();return state.chapters.filter(c=>b.chapters.includes(c)).filter(c=>!state.alp||!b.alpEx.includes(c)).sort((a,b2)=>a-b2);}
function contentConfig(c){const course=cid(),b=B(),base=b.contentCatalog[c]||{},custom=(state.contentCatalogCustom&&state.contentCatalogCustom[course]&&state.contentCatalogCustom[course][c])||{},ov=(state.contentExcludedOverrides&&state.contentExcludedOverrides[course]&&state.contentExcludedOverrides[course][c])||{};
 const mark=(list,o)=>list.map(x=>Object.assign({},x,{alpExcluded:o&&Object.prototype.hasOwnProperty.call(o,x.id)?!!o[x.id]:(!!x.alpExcluded||alpRuleExcludes(c,x.name))}));
 const out={topics:mark([...(base.topics||[]),...(custom.topics||[])],ov.topics),exercises:mark([...(base.exercises||[]),...(custom.exercises||[])],ov.exercises)};
 return out;}
/* ALP topic exclusions: a catalog item is excluded if the bank flags it, or if one of the chapter's ALP exclusionRules
   matches its name (the banks encode topic-level ALP deletions as rules); a local Allow/Exclude override wins. */
function alpRuleExcludes(c,name){const rules=(B().exRules||[]);for(const r of rules){if(+r.u!==+c||!r.re)continue;r.re.lastIndex=0;if(r.re.test(String(name||'')))return true;}return false;}
/* A question is outside the ALP syllabus when the bank flags it, or when every topic it is tagged with is ALP-excluded
   (questions with no topic tag are judged by their exercise tags the same way). Independent of state.alp. */
function qAlpExcluded(q,c,cat){if(!q)return false;if(q.ex)return true;cat=cat||contentConfig(c==null?q.ch:c);const t=questionTags(q),ex=(list,ids)=>ids.length>0&&ids.every(id=>list.some(x=>x.id===id&&x.alpExcluded));
 return (t.topics||[]).length?ex(cat.topics,t.topics):ex(cat.exercises,t.exercises||[]);}
const alpBlocked=(q,c,cat)=>!!state.alp&&qAlpExcluded(q,c,cat);
function contentSelection(c){return((state.contentSelection||{})[cid()]||{})[c]||{topics:[],exercises:[],includeUntagged:true};}
function questionTags(q){const base=q.content||{},custom=(((state.questionTags||{})[cid()]||{})[q.id]||{});return{topics:[...new Set([...(base.topics||[]),...(custom.topics||[])])],exercises:[...new Set([...(base.exercises||[]),...(custom.exercises||[])])]};}
function contentMatches(q,c,cat){const sel=contentSelection(c),catalog=cat||contentConfig(c),topics=(sel.topics||[]).filter(id=>!state.alp||!catalog.topics.some(x=>x.id===id&&x.alpExcluded)),exercises=(sel.exercises||[]).filter(id=>!state.alp||!catalog.exercises.some(x=>x.id===id&&x.alpExcluded));if(!topics.length&&!exercises.length)return !sel.some&&!(state.alp&&((sel.topics||[]).length||(sel.exercises||[]).length));const tags=questionTags(q),qt=tags.topics||[],qe=tags.exercises||[];if(sel.includeUntagged===true&&!qt.length&&!qe.length)return true;return topics.some(id=>qt.includes(id))||exercises.some(id=>qe.includes(id));}
function pool(t,c){const a=(B()[t][c]||[]),cat=contentConfig(c);return a.filter(q=>!alpBlocked(q,c,cat)&&contentMatches(q,c,cat));}
/* In scope = from a selected (and, under ALP, allowed) chapter, inside the ticked topics/exercises and not ALP-excluded.
   Random draws and unpinned replacements must always be in scope; only an explicit pin may sit outside it. */
function scopeSet(t){return new Set(activeCh().flatMap(c=>pool(t,c).map(q=>q.id)));}
function inScope(t,q){if(!q||q.ch==null||!activeCh().includes(+q.ch))return false;return pool(t,+q.ch).some(x=>x.id===q.id);}
function caps(c){return{m:pool('mcq',c).length,s:pool('short',c).length,l:pool('long',c).length};}
function findAny(t,id){const b=B();for(const c of b.chapters){const q=(b[t][c]||[]).find(x=>x.id===id);if(q)return q;}return null;}
function alloc(total,chs,w,cap){const out={};chs.forEach(c=>out[c]=0);if(!chs.length)return{out,placed:0};
 const ws=chs.reduce((a,c)=>a+(w[c]||0),0)||chs.length;let p=0,g=0;
 while(p<total&&g++<900){let best=null,bs=-Infinity;
  for(const c of chs){if(out[c]>=(cap[c]||0))continue;const sc=total*((w[c]||0)||.35)/ws-out[c];if(sc>bs+1e-9){bs=sc;best=c;}}
  if(best===null)break;out[best]++;p++;}
 return{out,placed:p};}
function groupedLong(s=activeScheme()){return Array.isArray(s.longGroups)&&s.longGroups.length>0;}
function longSlots(){
 const s=activeScheme(),chs=activeCh();
 if(!chs.length)return s.long.map(allow=>({allow,av:[]}));
 return s.long.map((allow,i)=>{
  /* only selected chapters: scheme slot chapters first, then any selected chapter with long questions */
  let av=allow.filter(c=>chs.includes(c)&&caps(c).l>0);
  if(!av.length)av=chs.filter(c=>caps(c).l>0);
  if(!av.length)av=chs.slice();
  return{allow,av};});
}
/* Pairing off: chapter rules are ignored and long parts take turns over the selected chapters, so (a) and (b) differ. */
function unpairedGroups(groups){return groups.map(g=>Object.assign({},g,{questions:g.questions.map(q=>Object.assign({},q,{parts:q.parts.map((pt,i)=>Object.assign({},pt,{chapterRule:{type:i?'different-from-a':'any',chapters:[]}}))}))}));}
function spreadPicks(groups,chs){const out={};if(!chs.length)return out;let n=state.seed;
 groups.forEach((g,gi)=>g.questions.forEach((q,qi)=>{q.parts.forEach((pt,pi)=>{out[`lg${gi}.q${qi}.p${pi}`]=chs[(n+pi)%chs.length];});n++;}));return out;}
/* Paper sections: any of MCQ / short / long can be switched off (never all three). Numbering follows what is printed. */
const secM=()=>state.incMcq!==false||(state.incShort===false&&state.incLong===false);
const secS=()=>state.incShort!==false,secL=()=>state.incLong!==false;
const shortQ0=()=>1+(secM()?1:0),longQ0=()=>shortQ0()+(secS()?state.shortParts:0);
/* v50.5: requested counts survive narrowing. 'want' holds what the teacher asked for; state holds what is printed after clamping to the pool. */
const wantCnt={},lastClamp={};let wantAtt=null,lastAtt=null;
function restoreWanted(){['mcqCount','shortPrinted','longPrinted','longAttempt'].forEach(k=>{
 if(lastClamp[k]===undefined||state[k]!==lastClamp[k])wantCnt[k]=state[k];/* changed by the user, a preset or a scheme */
 else state[k]=wantCnt[k];});
 const cur=JSON.stringify(state.shortAttempts);if(lastAtt===null||cur!==lastAtt)wantAtt=(state.shortAttempts||[]).slice();else state.shortAttempts=wantAtt.slice();}
function rememberAtt(){lastAtt=JSON.stringify(state.shortAttempts);}
function rememberClamp(){['mcqCount','shortPrinted','longPrinted','longAttempt'].forEach(k=>lastClamp[k]=state[k]);}
function makePlan(inner){
 if(!inner)restoreWanted();
 const b=B(),sch=activeScheme(),chs=activeCh(),cm={},cs={},cl={};
 chs.forEach(c=>{const k=caps(c);cm[c]=k.m;cs[c]=k.s;cl[c]=k.l;});
 const maxM=sum(cm),maxS=sum(cs),maxL=sum(cl),groupMode=groupedLong(sch);
 const none=chs.length===0; /* nothing ticked: keep the user's counts untouched and draw from no chapter */
 if(!none){state.mcqCount=clamp(state.mcqCount,1,Math.max(1,maxM));
 state.shortParts=clamp(state.shortParts,1,4);
 state.shortPrinted=clamp(state.shortPrinted,2,Math.max(2,Math.min(100,Math.floor(maxS/state.shortParts)||2)));
 if(!groupMode){state.longPrinted=clamp(state.longPrinted,1,Math.max(1,maxL));state.longAttempt=clamp(state.longAttempt,1,state.longPrinted);}}
 rememberClamp();
 while(state.shortAttempts.length<4)state.shortAttempts.push(state.shortPrinted);
 for(let i=0;i<4;i++)state.shortAttempts[i]=clamp(state.shortAttempts[i],1,state.shortPrinted);
 rememberAtt();
 const paired=state.pairing!==false;
 const wM={};chs.forEach(c=>wM[c]=paired?(sch.mcq[c]||0):1);
 if(!chs.some(c=>wM[c]>0))chs.forEach(c=>wM[c]=1);
 const mA=secM()?alloc(state.mcqCount,chs,wM,cm):{out:{},placed:0};
 const parts=[];
 for(let p=0;p<(secS()?state.shortParts:0);p++){
  const src=sch.short[p%sch.short.length]||{ch:{},attempt:4};
  let group=Object.keys(src.ch).map(Number).filter(c=>paired&&chs.includes(c)&&src.ch[c]>0);
  /* Partial syllabus: a part left with one chapter is mixed with the other selected chapters. A full-syllabus paper keeps the scheme. */
  const widen=paired&&group.length===1&&chs.length>1&&sch.short.some(x=>Object.keys(x.ch).some(c=>x.ch[c]>0&&!chs.includes(+c)));
  if(widen)group=group.concat(chs.filter(c=>c!==group[0]));
  if(!paired&&chs.length)group=chs.map((_,i)=>chs[(i+p)%chs.length]);
  if(!group.length)group=chs.slice();
  const w={};group.forEach(c=>w[c]=paired&&!widen?(src.ch[c]||1):1);
  parts.push({group,w});}
 const rem=Object.assign({},cs);let minP=state.shortPrinted;
 parts.forEach(pt=>{const a=alloc(state.shortPrinted,pt.group,pt.w,rem);pt.alloc=a.out;pt.placed=a.placed;
  pt.group.forEach(c=>rem[c]-=a.out[c]);minP=Math.min(minP,a.placed);});
 if(minP<state.shortPrinted&&minP>=2){state.shortPrinted=minP;lastClamp.shortPrinted=minP;for(let i=0;i<4;i++)state.shortAttempts[i]=clamp(state.shortAttempts[i],1,minP);rememberAtt();return makePlan(true);}
 parts.forEach((pt,i)=>{pt.q=i+shortQ0();pt.attempt=clamp(state.shortAttempts[i],1,state.shortPrinted);});
 const r=rng(state.seed*7919+state.grade*104729),slots=[],lch=[],lslot=[];
 let longGroups=[];
 if(groupMode){
  longGroups=(secL()&&!none)?PPLongGroups.plan(paired?sch.longGroups:unpairedGroups(sch.longGroups),{activeChapters:chs,allChapters:b.chapters,strict:true,longCounts:cl,picks:paired?state.longPick:Object.assign(spreadPicks(sch.longGroups,chs.filter(c=>cl[c]>0)),state.longPick),random:r,startNo:longQ0()}):[];
  longGroups.forEach((g,gi)=>g.questions.forEach((q,qi)=>q.parts.forEach((pt,pi)=>{
   slots.push({key:pt.key,type:'long',ch:pt.chapter,planCh:pt.chapter,label:`Q.${q.no} (${pt.label})`,groupIndex:gi,questionIndex:qi,partIndex:pi});lch.push(pt.chapter);
  })));
 }else{
  const old=longSlots();
  for(let i=0;i<((secL()&&!none)?state.longPrinted:0);i++){
   const sl=old[i%old.length]||{allow:chs,av:chs},forced=state.longPick[i];
   const pool_=paired?sl.av:(chs.some(x=>cl[x]>0)?chs.filter(x=>cl[x]>0):chs);
    const c=(forced&&pool_.includes(forced))?forced:pool_[paired?Math.floor(r()*pool_.length):(i+state.seed)%pool_.length];
   lch.push(c);lslot.push(i%old.length);slots.push({key:'l'+i,type:'long',ch:c,planCh:c,label:'Q.'+(longQ0()+i),legacyIndex:i});
  }
 }
 const sT=parts.reduce((a,p)=>a+p.attempt*state.shortMark,0),longMarks=groupMode?longGroups.reduce((n,g)=>n+g.totalMarks,0):(secL()?state.longAttempt*state.longMark:0);
 const marks={mcq:mA.placed*state.mcqMark,short:sT,long:longMarks};marks.total=marks.mcq+marks.short+marks.long;
 return{chs,cm,cs,cl,maxM,maxS,maxL,mcqAlloc:mA.out,parts,longChs:lch,longSlot:lslot,slots:groupMode?[]:longSlots(),longGroups,groupMode,marks,sch};
}
function hashStr(s){let h=2166136261;const x=String(s||'');for(let i=0;i<x.length;i++){h^=x.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
const OPT_LETTER_REF_RE=/\bboth\s+\(?[a-d]\)?\s*(?:and|&|,)\s*\(?[a-d]\)?\b|\b\(?[a-d]\)?\s*(?:and|&)\s*\(?[a-d]\)?\b|\boption\s+[a-d]\b/i;
const OPT_PIN_LAST_RE=/\b(?:all|none|both|neither)\s+of\s+(?:the\s+)?(?:above|these|them|the\s+following)\b|\b(?:all|none|both)\s+(?:are|is)\s+correct\b|\b(?:all|none|both)\s+(?:above|below)\b|^\s*(?:all|none|both|neither)\s*[.!?]?\s*$|یہ\s*سب|تمام\s*درست|ان\s*میں\s*سے\s*تمام|ان\s*میں\s*سے\s*کوئی\s*(?:بھی\s*)?نہیں|^\s*کوئی\s*(?:بھی\s*)?نہیں\s*[.۔!؟]?\s*$|مندرجہ\s*بالا\s*(?:تمام|سب|دونوں|میں\s*سے\s*کوئی\s*(?:بھی\s*)?نہیں)|اوپر\s*والے\s*سب|^\s*دونوں\s*(?:درست(?:\s*ہیں)?)?\s*[.۔!؟]?\s*$/i;
const OPT_NUMERIC_RE=/^\s*[-+]?[\d.,\/\s^²³√π°%]+\s*[a-zA-Z%°]{0,4}\s*$/;
function shuffleMcqOptions(m,rand){
 if(!m||!Array.isArray(m.o)||m.o.length<2||/^na/.test(m.id||''))return m;
 const texts=m.o.map(o=>String((o&&o[0])||''));
 if(texts.some(t=>OPT_LETTER_REF_RE.test(t)))return m;
 if(texts.every(t=>OPT_NUMERIC_RE.test(t)))return m;
 const movable=[],pinned=[];
 m.o.forEach((o,i)=>{const en=String((o&&o[0])||''),ur=String((o&&o[1])||'');if(OPT_PIN_LAST_RE.test(en)||OPT_PIN_LAST_RE.test(ur))pinned.push(i);else movable.push(i);});
 if(movable.length<2)return m;
 for(let i=movable.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[movable[i],movable[j]]=[movable[j],movable[i]];}
 const perm=movable.concat(pinned),pick=arr=>Array.isArray(arr)?perm.map(i=>arr[i]):arr;
 const nextA=(m.a>=0&&m.a<m.o.length)?perm.indexOf(m.a):m.a;
 return Object.assign({},m,{o:pick(m.o),of:pick(m.of),oa:pick(m.oa),a:nextA});
}
function normRepeatKey(q){
 if(!q)return'';
 let s=String(q.en||'').replace(/<[^>]+>/g,' ').toLowerCase().replace(/\s+/g,' ').trim();
 s=s.replace(/[_\s.,;:!?]+$/,'').replace(/\s+_{2,}\s*/g,' _ ');
 const fig=q.figure?('|fig:'+String(q.figure).trim().toLowerCase()):'';
 return s.length>=12?(s+fig):'';
}
function answerLineCount(marks){const m=Math.max(0.5,Number(marks)||1);return clamp(Math.ceil(m*1.5),2,24);}
function findPaperRepeats(b){
 b=b||built;if(!b)return[];
 const entries=[];
 (b.mcq||[]).forEach((q,i)=>{if(q&&!/^na/.test(q.id||''))entries.push({q,label:'MCQ '+(i+1)});});
 (b.short||[]).forEach(p=>(p.items||[]).forEach((q,i)=>{if(q&&!/^na/.test(q.id||''))entries.push({q,label:`Q.${p.q} (${i+1})`});}));
 (b.long||[]).forEach((q,i)=>{
  if(q&&q.parts&&q.parts.length)q.parts.forEach(pt=>{if(pt&&!/^na/.test(pt.id||''))entries.push({q:pt,label:`Q.${q.no} (${pt.label})`});});
  else if(q&&!/^na/.test(q.id||''))entries.push({q,label:'Q.'+(longQ0()+i)});
 });
 const byId=new Map(),byText=new Map(),out=[],pairSeen=new Set();
 const add=(kind,a,bItem)=>{const pair=[a.q._key,bItem.q._key].sort().join('|');if(pairSeen.has(pair))return;pairSeen.add(pair);
  out.push({kind,labels:[a.label,bItem.label],slots:[a.q._key,bItem.q._key],chs:[a.q.ch,bItem.q.ch],preview:plainRichText(a.q.en||'').trim().slice(0,70)});};
 for(const item of entries){
  if(byId.has(item.q.id))add('id',byId.get(item.q.id),item);
  else byId.set(item.q.id,item);
  const tk=normRepeatKey(item.q);
  if(tk){if(byText.has(tk)){const prev=byText.get(tk);if(prev.q.id!==item.q.id)add('text',prev,item);}else byText.set(tk,item);}
 }
 return out;
}
function build(){
 const slots=[];let mi=0;
 plan.chs.forEach(c=>{for(let i=0;i<(plan.mcqAlloc[c]||0);i++){slots.push({key:'m'+mi,type:'mcq',ch:c,planCh:c,label:'MCQ '+(mi+1)});mi++;}});
 plan.parts.forEach((p,pi)=>{let ii=0;p.group.forEach(c=>{for(let i=0;i<(p.alloc[c]||0);i++){slots.push({key:'s'+pi+'.'+ii,type:'short',ch:c,planCh:c,label:'Q.'+p.q+' ('+(ii+1)+')',part:pi});ii++;}});});
 if(!plan.groupMode)plan.longChs.forEach((c,i)=>slots.push({key:'l'+i,type:'long',ch:c,planCh:c,label:'Q.'+(longQ0()+i),legacyIndex:i}));
 else plan.longGroups.forEach(g=>g.questions.forEach(q=>q.parts.forEach(p=>slots.push({key:p.key,type:'long',ch:p.chapter,planCh:p.chapter,label:`Q.${q.no} (${p.label})`,groupId:g.id,questionNo:q.no,partLabel:p.label}))));
 const keys=new Set(slots.map(s=>s.key));
 Object.keys(overrides).forEach(k=>{if(!keys.has(k))delete overrides[k];});
 Object.keys(sticky).forEach(k=>{if(!keys.has(k))delete sticky[k];});
 slotMap={};slots.forEach(s=>slotMap[s.key]=s);
 const used=new Set(),byKey={},notes=[];let dupFallback=0;
 slots.forEach(s=>{const ov=overrides[s.key];if(!ov)return;const q=findAny(s.type,ov);
  if(!q||(state.noDup&&used.has(q.id))){delete overrides[s.key];return;}byKey[s.key]=q;used.add(q.id);});
 slots.forEach(s=>{if(byKey[s.key])return;const st=sticky[s.key];
  if(st){const q=findAny(s.type,st);if(q&&inScope(s.type,q)&&(!state.noDup||!used.has(q.id))){byKey[s.key]=q;used.add(q.id);}else delete sticky[s.key];}});
 const r=rng(state.seed*2654435761+state.grade*7919);
 slots.forEach(s=>{if(byKey[s.key])return;
  const partOk=q=>{if(s.type!=='long'||!q.part)return true;const L=String(s.partLabel||'').replace(/[^a-z]/gi,'').toLowerCase();return !L||q.part===L;};
  let av=pool(s.type,s.ch).filter(partOk).filter(q=>!state.noDup||!used.has(q.id));
  if(!av.length){av=pool(s.type,s.ch).filter(partOk);if(av.length&&state.noDup)dupFallback++;}
  if(!av.length)av=pool(s.type,s.ch).slice();
  if(!av.length){byKey[s.key]={id:'na'+s.key,ch:s.ch,en:'—',ur:'',o:[['—',''],['—',''],['—',''],['—','']],a:0,src:'bank'};return;}
  const q=av[Math.floor(r()*av.length)];byKey[s.key]=q;used.add(q.id);});
 const mcq=[],short=plan.parts.map(p=>({q:p.q,attempt:p.attempt,items:[],alloc:p.alloc,group:p.group})),legacyLong=[];
 slots.forEach(s=>{const q=Object.assign({},byKey[s.key]);q._key=s.key;s.ch=q.ch;
  if(s.type==='mcq'){const m=state.shuffleOpts!==false?shuffleMcqOptions(q,rng(hashStr(q.id+'|'+state.seed+'|'+state.grade))):q;mcq.push(m);}else if(s.type==='short')short[s.part].items.push(q);else if(!plan.groupMode)legacyLong.push(q);});
 short.forEach(p=>{if(!p.items.length)p.attempt=0;});
 let long=legacyLong,longGroups=[];
 if(plan.groupMode){
  longGroups=plan.longGroups.map(g=>Object.assign({},g,{questions:g.questions.map(q=>{
   const parts=q.parts.map(p=>Object.assign({},byKey[p.key],{_key:p.key,label:p.label,marks:p.marks,chapterRule:p.chapterRule,planCh:p.chapter,candidates:p.candidates}));
   return Object.assign({},q,{_key:parts[0]?parts[0]._key:'',ch:parts[0]?parts[0].ch:0,parts});
  })}));
  long=longGroups.flatMap(g=>g.questions);
 }
 if(dupFallback)notes.push(`${dupFallback} question${dupFallback===1?' is':'s are'} repeated: the selected chapters/topics have too few different questions for “no duplicates”. Tick more chapters or topics.`);
 if(plan.groupMode){let same=0;longGroups.forEach(g=>g.questions.forEach(q=>{const a=q.parts[0];q.parts.forEach((pt,i)=>{if(i>0&&pt.chapterRule&&pt.chapterRule.type==='different-from-a'&&a&&pt.ch===a.ch)same++;});}));
  if(same)notes.push(`${same} long-question part${same===1?'':'s'} (b) come from the same chapter as part (a), because only one chapter is selected for that rule.`);}
 return{mcq,short,long,longGroups,longMode:plan.groupMode?'groups':'legacy',slots,notes};
}
function qById(sl){const k=sl.key;
 if(sl.type==='mcq')return built.mcq.find(q=>q._key===k);
 if(sl.type==='long')return built.long.find(q=>q._key===k)||built.long.flatMap(q=>q.parts||[]).find(q=>q._key===k);
 for(const p of built.short){const f=p.items.find(q=>q._key===k);if(f)return f;}return null;}
function usedElsewhere(key){const s=new Set();built.slots.forEach(sl=>{if(sl.key===key)return;const q=qById(sl);if(q)s.add(q.id);});return s;}
const wordsOf=s=>plainRichText(s).trim().split(/\s+/).filter(Boolean).length;
function layoutFor(m){if(state.optMode!=='auto')return parseInt(state.optMode,10);
 const s=state,bi=s.showUrdu!==false&&m.o.some(o=>o[1]),W=s._cwPt||(PAGES[s.page].w-2*s.margin),mid=100-2*s.numW,pad=2*(s.pad+1.5)+4;
 const need=Math.max(...m.o.map((o,k)=>{const en=textPt(plainQ('ABCD'[k]+'. '+o[0]),false,s.enSize,s.enFont);return en*1.04+(bi&&o[1]&&!sameNumericOption(o[0],o[1])?textPt('  '+plainQ(o[1]),false,s.urSize,s.urFont)*1.12:0);}));
 if(!need){const mx=Math.max(...m.o.map(o=>wordsOf(o[0])));return mx<=1?4:(mx===2?2:1);}
 return need+pad<=W*mid/400?4:(need+pad<=W*mid/200?2:1);}
function serials(){const map={};
 built.mcq.forEach((q,i)=>map[q._key]={no:String(i+1),ur:String(i+1)});
 built.short.forEach(p=>p.items.forEach((q,i)=>map[q._key]={no:String(i+1),ur:String(i+1)}));
 const first=longQ0();
 built.long.forEach((q,i)=>{const no=q.no||first+i;if(q.parts&&q.parts.length){map[q._key]={no:'Q. No. '+no,ur:'سوال نمبر '+no};q.parts.forEach(p=>map[p._key]={no:'Q. No. '+no,ur:'سوال نمبر '+no});}else map[q._key]={no:'Q. No. '+(first+i),ur:'سوال نمبر '+(first+i)};});
 return map;}
/* Column grids. "Edges" are % positions where a cell may start or end; every row is built from cells between two edges, so a
   cell simply spans however many narrow columns it needs. That is how the "Q. No." instruction row can split at a different
   place than the stems below it (like the Word template): the English side is a bit wider than half. */
function mkGrid(edges,total,round){
 const e=[...new Set(edges.map(v=>+(+v).toFixed(3)))].sort((a,b)=>a-b);
 const at=v=>{const i=e.findIndex(x=>Math.abs(x-v)<.01);if(i<0)throw new Error('grid edge '+v);return i;};
 const pos=e.map(v=>round?Math.round(total*v/100):total*v/100);
 return{edges:e,cols:pos.slice(1).map((p,i)=>p-pos[i]),sp:(a,b)=>at(b)-at(a),w:(a,b)=>pos[at(b)]-pos[at(a)]};}
/* Student-field layouts other than the boxed table. Rows of cells with start/end edges in %, shared by preview and .docx. */
function infoSpec(s){
 const F=[];if(s.showName)F.push({lab:'Name:',pre:''});if(s.showRoll)F.push({lab:'Roll No:',pre:'',roll:true});
 if(s.showSection)F.push({lab:'Section:',pre:(s.sectionVal||'').trim()});if(s.showDate!==false)F.push({lab:'Date:',pre:(s.date||'').trim()});
 if(!F.length)return[];
 const GAP=3,r3=v=>+v.toFixed(3),text=f=>f.pre?f.lab+' '+f.pre:f.lab;
 const place=cells=>{let x=0;return cells.map(c=>{const a=r3(x);x+=c.w;return Object.assign({},c,{a,b:r3(x)});});};
 const lineRow=list=>{const n=list.length,w=(100-GAP*(n-1))/n,c=[];list.forEach((f,i)=>{if(i)c.push({k:'gap',w:GAP});c.push({k:'line',w,t:text(f)});});return place(c);};
 if(s.infoStyle==='stacked'){const rows=[],nm=F.find(f=>f.lab==='Name:'),rest=F.filter(f=>f!==nm);
  if(nm)rows.push(place([{k:'line',w:100,t:text(nm)}]));if(rest.length){if(rows.length)rows.push('spacer');rows.push(lineRow(rest));}return rows;}
 if(s.infoStyle==='boxes'){const BOX=3.2,LAB=15,RW=LAB+6*BOX,others=F.filter(f=>!f.roll).length,n=F.length,w=others?(100-GAP*(n-1)-(F.some(f=>f.roll)?RW:0))/others:0,c=[];
  F.forEach((f,i)=>{if(i)c.push({k:'gap',w:GAP});if(f.roll){c.push({k:'plain',w:LAB,t:'Roll No:'});for(let b=0;b<6;b++)c.push({k:'box',w:BOX});}else c.push({k:'line',w,t:text(f)});});
  return[place(c)];}
 return[lineRow(F)];}
let _mc=null;
function textPt(txt,bold,pt,font){try{_mc=_mc||document.createElement('canvas').getContext('2d');_mc.font=`${bold?'bold ':''}${pt}pt \"${font}\",serif`;return _mc.measureText(txt).width*0.75;}catch(e){return 0;}}
/* share of the table width (in %) the English instruction needs to stay on one line: text + cell padding + a little safety */
function fitSplit(s,txt){const avail=s._cwPt||(PAGES[s.page].w-2*s.margin),need=textPt(txt,s.bInstr,s.enSize,s.enFont)+2*(s.pad+1.5)+9,pct=Math.ceil(need/avail*100);return clamp(pct||58,45,76);}
function plainQ(t){return String(t||'').replace(/\$/g,'').replace(/\\[a-zA-Z]+/g,'x').replace(/[{}]/g,'');}
/* Auto-fit for one question row: share of the table (in %) where the English cell ends and the Urdu cell begins,
   so both sides stay on as few lines as possible. Falls back to the fixed split when text cannot be measured. */
function rowFit(s,en,ur,nw,R,def){
 if(!s.qAuto)return def;
 const W=s._cwPt||(PAGES[s.page].w-2*s.margin),pad=2*(s.pad+1.5)+6,mid=R-nw;
 const wid=(t,f,sz)=>Math.max(0,...plainQ(t).split('\n').map(l=>textPt(l,false,sz,f)));
 const a=wid(en,s.enFont,s.enSize),b=wid(ur,s.urFont,s.urSize);
 if(!a||!b)return def;
 const nE=(a*1.04+pad)/W*100,nU=(b*1.12+pad)/W*100;
 /* both fit: share only the spare room. Otherwise keep the shorter side on one line. */
 let e=nE+nU<=mid?nw+nE+(mid-nE-nU)/2:nU<mid/2?R-nU:nE<mid/2?nw+nE:nw+clamp(mid*nE/(nE+nU),mid*.3,mid*.7);
 return +e.toFixed(1);}
function qEdges(s,bi,enText,rows,kind){
 const nw=s.numW,mid=100-2*nw,q4=mid/4,H=enText?fitSplit(s,enText):clamp(+s.insSplit||58,45,76),R=100-nw,B1=nw+mid/2,B2=nw+mid*.53;
 const def=kind==='mcq'?B1:B2,rb=(rows||[]).map(r=>bi?rowFit(s,r[0],r[1],nw,R,def):def),ex=bi?rb:[];
 return{nw,q4,H,R,B1,B2,rb,
  mcq:bi?[0,nw,nw+q4,B1,nw+3*q4,H,R,100,...ex]:[0,nw,nw+q4,B1,nw+3*q4,R,100],
  two:bi?[0,nw,B2,H,R,100,...ex]:[0,nw,100]};}

