/* === dev/src/app/app-core.js === */
"use strict";
/* ══════════ COURSE BANKS ══════════ */
if(!Array.isArray(PP_COURSES)||!PP_DATA){document.body.innerHTML='<p style="padding:2em;font:16px sans-serif">The course banks failed to load.</p>';throw new Error('course banks missing');}
function hydrate(courseId){
 const d=PP_DATA[courseId],m=d.meta,raw=d.raw,B={courseId,grade:m.classNo,sid:m.subjectId,name:m.classLabel,classLabel:m.classLabel,classUr:m.classUr,
  code:m.code,marks:m.marks,times:m.times,language:m.language,lang:m.language,subject:m.subject,subjectUr:m.subjectUr,alpSummary:m.alpSummary,
  chapters:Object.keys(raw).map(Number),names:{},mcq:{},short:{},long:{},alpCh:m.alpCh.slice(),alpEx:m.alpEx.slice(),exRules:m.exRules,patterns:d.patterns.slice(),contentCatalog:m.contentCatalog||{},questionContent:m.questionContent||{}};
 for(const k in raw){const c=+k,r=raw[k];B.names[c]=r.n;
  B.mcq[c]=(r.m||[]).map((a,i)=>({id:a[22]||`legacy-${courseId}-c${c}-m${i}`,ch:c,en:a[0],ur:a[1],o:[[a[2],a[3]],[a[4],a[5]],[a[6],a[7]],[a[8],a[9]]],of:[a[14],a[16],a[18],a[20]],oa:[a[15],a[17],a[19],a[21]],a:a[10],ex:!!a[11],figure:a[12]||'',figureAlt:a[13]||'',content:(B.questionContent[c]&&B.questionContent[c].mcq&&B.questionContent[c].mcq[a[22]])||(B.questionContent[c]&&B.questionContent[c].mcq&&B.questionContent[c].mcq[i])||{topics:[],exercises:[]}}));
  B.short[c]=(r.s||[]).map((a,i)=>({id:a[5]||`legacy-${courseId}-c${c}-s${i}`,ch:c,en:a[0],ur:a[1],ex:!!a[2],figure:a[3]||'',figureAlt:a[4]||'',content:(B.questionContent[c]&&B.questionContent[c].short&&B.questionContent[c].short[a[5]])||(B.questionContent[c]&&B.questionContent[c].short&&B.questionContent[c].short[i])||{topics:[],exercises:[]}}));
  B.long[c]=(r.l||[]).map((a,i)=>({id:a[6]||`legacy-${courseId}-c${c}-l${i}`,ch:c,en:a[0],ur:a[1],src:a[2]==='c'?'composed':'bank',ex:!!a[3],figure:a[4]||'',figureAlt:a[5]||'',part:a[7]||'',content:(B.questionContent[c]&&B.questionContent[c].long&&B.questionContent[c].long[a[6]])||(B.questionContent[c]&&B.questionContent[c].long&&B.questionContent[c].long[i])||{topics:[],exercises:[]}}));}
 B.hasQuestions=B.chapters.some(c=>(B.mcq[c]||[]).length||(B.short[c]||[]).length||(B.long[c]||[]).length);
 B.questionCount=B.chapters.reduce((n,c)=>n+(B.mcq[c]||[]).length+(B.short[c]||[]).length+(B.long[c]||[]).length,0);
 /* a course whose bank is still downloading: shown in the picker from its summary, selectable once PP_ATTACH replaces it */
 if(m.loading){B.loading=true;B.hasQuestions=true;B.questionCount=m.questionCount||0;B.chapters=(m.chapterNumbers||[]).slice();}
 return B;
}
const BOOKS=Object.fromEntries(PP_COURSES.map(c=>[c.courseId,hydrate(c.courseId)]));
let OFFICIAL=Object.values(BOOKS).flatMap(b=>b.patterns);
const DEFAULT_COURSE=PP_COURSES[0]||{courseId:'1-subject',classNo:1,subjectId:'subject'};const DEFAULT_SUBJECT=DEFAULT_COURSE.subjectId;
const cid=()=>`${state.grade}-${state.sid||DEFAULT_SUBJECT}`;
const ready=b=>b&&!b.loading;
const B=()=>{const b=BOOKS[cid()];return ready(b)?b:(Object.values(BOOKS).find(ready)||b||BOOKS[DEFAULT_COURSE.courseId]);};
const isBilingualCourse=()=>B().lang==='bilingual';
const urduOn=(s=state)=>isBilingualCourse()&&!!(s&&s.showUrdu);
const offFor=courseId=>OFFICIAL.find(s=>s.courseId===courseId)||null;
let ALLCH=Array.from(new Set(Object.values(BOOKS).flatMap(b=>b.chapters))).sort((a,b)=>a-b);
/* progressive loading: the loader hands over each remaining bank here; the stub book is upgraded in place so every reference to it stays valid */
function PP_ATTACH(id,data){const cur=BOOKS[id];if(!cur)return;PP_DATA[id]=data;const full=hydrate(id);Object.keys(cur).forEach(k=>delete cur[k]);Object.assign(cur,full);
 OFFICIAL=Object.values(BOOKS).flatMap(b=>b.patterns);ALLCH=Array.from(new Set(Object.values(BOOKS).flatMap(b=>b.chapters))).sort((a,b)=>a-b);
 if(typeof paintCourseUI==='function')try{paintCourseUI();}catch(e){}}
window.PP_ATTACH=PP_ATTACH;
const GRADE_LABELS=Object.fromEntries([...new Set(PP_COURSES.map(c=>c.classNo))].map(g=>[g,PP_COURSES.find(c=>c.classNo===g)?.classLabel||String(g)]));
const SUBJECT_LABELS=Object.fromEntries([...new Set(PP_COURSES.map(c=>c.subjectId))].map(sid=>[sid,PP_COURSES.find(c=>c.subjectId===sid)?.subject||sid]));

/* ══════════ STATE ══════════ */
const SCOPES={
 syllabus:{label:'Class, subject, ALP, chapters & content',keys:['grade','sid','alp','chapters','contentSelection']},
 scheme:{label:'Pairing scheme & long sources',keys:['schemeId','longPick','pairing']},
 counts:{label:'Question counts & marks',keys:['incMcq','incShort','incLong','mcqCount','mcqMark','shortParts','shortPrinted','shortMark','shortAttempts','longPrinted','longAttempt','longMark']},
 header:{label:'Header, student fields & logo',keys:['institute','title','klass','subject','subjectUr','timeObj','timeSubj','sheetMode','date','sectionVal','showName','showRoll','showSection','showDate','infoPos','hdrStyle','infoStyle','footer','logo','logoName','logoH','logoPos']},
 type:{label:'Fonts, sizes & bold',keys:['enFont','enSize','urFont','urSize','lineH','pad','bHeader','bBar','bInstr','bNum','bStem','bShort','bLong']},
 omr:{label:'OMR layout & position',keys:['omr','omrRule','omrUrdu','omrPos','omrCols','bubSize','omrPad','omrAlign','omrWidth','omrGapT','omrGapB','omrNewPage','answerKey']},
 page:{label:'Page, table & layers',keys:['hideLines','borderW','numW','insSplit','qAuto','barOneLine','showBars','copyStyle','optMode','page','margin','shade','zebra','showUrdu','shuffleOpts','avoidPast','nUp','ansLines']}
};
const ALLSC=Object.keys(SCOPES);
const FIRST_BOOK=Object.values(BOOKS).find(b=>!b.loading)||Object.values(BOOKS)[0];const DEF={grade:FIRST_BOOK.grade,sid:FIRST_BOOK.sid,alp:false,pairing:true,chapters:[],contentSelection:{},contentCatalogCustom:{},contentExcludedOverrides:{},questionTags:{},schemeId:(offFor(FIRST_BOOK.courseId)||{}).id||'',longPick:{},
 mcqCount:10,mcqMark:1,incMcq:true,incShort:true,incLong:true,shortParts:3,shortPrinted:6,shortMark:2,shortAttempts:[4,4,4,4],longPrinted:3,longAttempt:2,longMark:8,
 logo:'',logoName:'',logoH:54,logoPos:'center',
 institute:'Government High School, Lahore',title:'Model Question Paper',klass:FIRST_BOOK.name,subject:FIRST_BOOK.subject,subjectUr:FIRST_BOOK.subjectUr,timeObj:0,timeSubj:0,sheetMode:'single',versions:1,longOverride:null,date:'',sectionVal:'',
 showName:true,showRoll:true,showSection:false,showDate:true,infoPos:'top',hdrStyle:'classic',infoStyle:'table',footer:true,
 enFont:'Times New Roman',enSize:11,urFont:'Jameel Noori Nastaleeq',urSize:11,lineH:1.35,pad:4,
 bHeader:true,bBar:true,bInstr:true,bNum:true,bStem:true,bShort:false,bLong:false,
 omr:true,omrRule:true,omrUrdu:true,omrPos:'front',omrCols:4,bubSize:13,omrPad:4,omrAlign:'center',omrWidth:100,omrGapT:6,omrGapB:8,omrNewPage:false,
 hideLines:false,borderW:.75,numW:10,insSplit:58,qAuto:true,barOneLine:true,showBars:true,copyStyle:'grid',optMode:'auto',page:'a4',margin:24,shade:true,zebra:false,nUp:1,ansLines:false,
 showUrdu:true,showKey:false,answerKey:false,showTags:false,
 qTools:true,noDup:true,shuffleOpts:true,avoidPast:false,showPins:true,zoom:100,autoFit:true,seed:7,presetId:'',dirty:false};
const CFG_KEYS=new Set([].concat(...Object.values(SCOPES).map(s=>s.keys)));
/* Values that are interpolated into style/attribute context must be plain tokens: strip quote/angle/brace/semicolon characters from font names and validate enums. */
const CFG_ENUMS={omrAlign:['left','center','right'],logoPos:['left','center','right'],omrPos:['front','end'],sheetMode:['single','two']};
function cleanToken(k,v,fallback){if(k==='enFont'||k==='urFont'){const t=String(v).replace(/["'<>{};\\`$&]/g,'').replace(/\s+/g,' ').trim().slice(0,80);return t||fallback;}
 if(CFG_ENUMS[k])return CFG_ENUMS[k].includes(v)?v:fallback;return v;}
function cleanCfg(c){const o={};if(!c||typeof c!=='object')return o;CFG_KEYS.forEach(k=>{if(!(k in c)||!(k in DEF))return;const v=c[k],d=DEF[k];
 if(typeof v!==typeof d||Array.isArray(v)!==Array.isArray(d))return;
 if(typeof v==='string'){if(k==='logo'){o[k]=(v===''||(safeImgSrc(v)&&v.length<2e6))?v:'';return;}o[k]=cleanToken(k,v.slice(0,300),d);return;}
 if(typeof v==='number'){if(isFinite(v))o[k]=(k==='timeObj'||k==='timeSubj')?clamp(Math.round(v),0,600):k==='nUp'?([1,2,4].includes(v)?v:1):v;return;}o[k]=JSON.parse(JSON.stringify(v));});return o;}
function cleanScheme(s){if(!s||typeof s!=='object'||!s.mcq||(!Array.isArray(s.long)&&!Array.isArray(s.longGroups))||!Array.isArray(s.short))return null;
 const courseId=s.courseId||(Number(s.grade||DEFAULT_COURSE.classNo)+'-'+(s.sid||DEFAULT_SUBJECT)),book=BOOKS[courseId];if(!book)return null;
 const chs=book.chapters,n=(v,d)=>Number.isFinite(+v)?Math.max(0,Math.min(100,Math.round(+v))):d,
 ob=m=>{const o={};Object.keys(m||{}).forEach(k=>{if(chs.includes(+k))o[+k]=n(m[k],0);});return o;};
 const groups=Array.isArray(s.longGroups)?s.longGroups.slice(0,10).map((g,gi)=>{
  const questions=(g.questions||[]).slice(0,10).map((q,qi)=>({id:String(q.id||`q${qi+1}`),parts:(q.parts||[]).slice(0,6).map((part,pi)=>{
   const rule=part.chapterRule||{},chapters=(rule.chapters||[]).map(Number).filter(c=>chs.includes(c));
   return{label:String(part.label||String.fromCharCode(97+pi)).slice(0,1).toLowerCase(),marks:n(part.marks,1)||1,chapterRule:{type:['fixed','either','any','different-from-a'].includes(rule.type)?rule.type:'any',chapters}};
  })}));
  return{id:String(g.id||`group-${gi+1}`),name:String(g.name||`Long questions ${gi+1}`).slice(0,80),attempt:n(g.attempt,1)||1,questions};
 }):[];
 return{id:String(s.id||uid('s')),courseId,grade:book.grade,sid:book.sid,factory:false,name:String(s.name||'Imported scheme').slice(0,80),note:String(s.note||'').slice(0,200),
  mcq:ob(s.mcq),mcqMark:n(s.mcqMark,1)||1,short:s.short.slice(0,10).map(p=>({ch:ob(p&&p.ch),attempt:n(p&&p.attempt,0)})),shortMark:n(s.shortMark,2)||2,
  long:Array.isArray(s.long)?s.long.slice(0,10).map(a=>(Array.isArray(a)?a:[]).map(Number).filter(c=>chs.includes(c))):[],longGroups:groups,longAttempt:n(s.longAttempt,1),longMark:n(s.longMark,8)||8};}
const COURSE_FACTORY=OFFICIAL.map(s=>{
 const b=BOOKS[s.courseId],cfg=JSON.parse(JSON.stringify(DEF));
 const printed=s.short.map(p=>Object.values(p.ch).reduce((n,v)=>n+Number(v||0),0));
 Object.assign(cfg,{grade:b.grade,sid:b.sid,chapters:[],schemeId:s.id,klass:b.classLabel,subject:b.subject,subjectUr:b.subjectUr,
  timeObj:0,timeSubj:0,mcqCount:Object.values(s.mcq).reduce((n,v)=>n+Number(v||0),0),mcqMark:s.mcqMark,
  shortParts:s.short.length,shortPrinted:Math.max(2,...printed),shortMark:s.shortMark,shortAttempts:s.short.map(p=>p.attempt),
  longPrinted:s.longGroups&&s.longGroups.length?s.longGroups.reduce((n,g)=>n+g.questions.length,0):s.long.length,longAttempt:s.longGroups&&s.longGroups.length?s.longGroups.reduce((n,g)=>n+g.attempt,0):s.longAttempt,longMark:s.longMark,alp:true,longPick:{}});
 return{id:`f-alp-${b.courseId}`,name:`ALP full paper · ${GRADE_LABELS[b.grade]} · ${SUBJECT_LABELS[b.sid]} · ${b.marks}`,
  note:s.note,factory:true,grade:b.grade,sid:b.sid,courseId:b.courseId,scopes:ALLSC.slice(),cfg};
});
const FACTORY=[
 {id:'f-tpl',name:'Template style · Urdu serials',note:'Both-side serials, no marks column, OMR + header on top, 24pt margins, 11pt.',factory:true,grade:9,scopes:['header','type','omr','page'],cfg:{infoPos:'top',showName:true,showRoll:true,enSize:11,urSize:11,lineH:1.35,pad:4,omr:true,omrPos:'front',omrNewPage:false,omrAlign:'center',omrWidth:100,omrGapT:6,omrGapB:8,omrCols:4,bubSize:13,omrPad:4,omrRule:true,omrUrdu:true,margin:24,numW:10,hideLines:false,shade:true,zebra:false,showUrdu:true}},
 ...COURSE_FACTORY,
 {id:'f-unit',name:'Short unit test · 20',note:'Compact 20-mark class check; timing remains course-based.',factory:true,grade:9,scopes:['counts'],cfg:{mcqCount:6,mcqMark:1,shortParts:2,shortPrinted:4,shortMark:2,shortAttempts:[2,2,2,2],longPrinted:1,longAttempt:1,longMark:6}},
 {id:'f-nolines',name:'Borderless question paper',note:'All table lines hidden.',factory:true,grade:9,scopes:['page'],cfg:{hideLines:true,shade:true,zebra:false,numW:10,margin:24}},
 {id:'f-omr-end',name:'OMR on separate sheet',note:'Bubble strip on its own final page, 80% width.',factory:true,grade:9,scopes:['omr'],cfg:{omr:true,omrPos:'end',omrNewPage:true,omrAlign:'center',omrWidth:80,omrGapT:0,omrGapB:0,omrCols:4,bubSize:13,omrPad:4,omrRule:true,omrUrdu:true}},
 {id:'f-nastaliq',name:'Large Nastaliq typography',note:'11pt English / 16pt Urdu, bold stems.',factory:true,grade:9,scopes:['type'],cfg:{enSize:11,urSize:16,lineH:1.5,pad:6,bStem:true,bNum:true,bShort:true,bLong:false,bOpt:false,bHeader:true,bBar:true,bInstr:true}}
];
let state=JSON.parse(JSON.stringify(DEF)),customSchemes=[],overrides={},sticky={},plan=null,built=null,slotMap={};
let hiddenF=[],presets=[],preSel=new Set(),preFilter='all',preQuery='',preSort='new',lastDeleted=null;
let activeSlot=null,drawerMode=null,drawerSlot=null,drawerFilter='all',drawerQuery='',drawerCh='all',drawerEx=false,exporting=false,schDraft=null,schEditId=null,previewSheet='both';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
/* Only inline raster data URLs may reach an <img src>; anything else (javascript:, http:, svg, malformed) is refused. */
const safeImgSrc=v=>typeof v==='string'&&v.length<3e6&&/^data:image\/(?:png|jpe?g|gif|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v);
/* Safe inline authoring syntax: semantic HTML-lite markup, isotope shorthand and restricted TeX math. */
function safeLatex(tex){
 const x=String(tex==null?'':tex).trim();
 if(!x||x.length>4000||/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(x))return false;
 if(/\\(?:require|href|url|class|cssId|style|htmlClass|htmlId|htmlStyle|htmlData|includegraphics|input|include|def|gdef|edef|let|newcommand|renewcommand|write|openout|read|catcode|csname|endcsname|unicode)\b/i.test(x))return false;
 if(/\\begin\s*\{\s*html\s*\}|<\/?[a-z][^>]*>/i.test(x))return false;
 return true;
}
function splitNl(a){const o=[];a.forEach(t=>{if(t.type==='text'&&t.text.includes('\n')){t.text.split('\n').forEach((p,i)=>{if(i)o.push({type:'br'});if(p)o.push({...t,text:p});});}else o.push(t);});return o;}
function inlineTokens(value){return splitNl(inlineTokensRaw(value));}
function inlineTokensRaw(value){
 const src=String(value==null?'':value),re=/(<\s*\/?\s*(?:sup|sub|b|strong|i|em)\s*>|<\s*br\s*\/?>|\^\{([^{}]{1,8})\}_\{([^{}]{1,8})\}([A-Z][a-z]?)|\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$(?:\\.|[^$\\\n])+?\$)/gi;
 const out=[],stack=[];let at=0,m;
 const style=()=>({b:stack.some(x=>x==='b'||x==='strong'),i:stack.some(x=>x==='i'||x==='em'),sup:stack.includes('sup'),sub:stack.includes('sub')});
 while((m=re.exec(src))){
  if(m.index>at)out.push({type:'text',text:src.slice(at,m.index),...style()});
  const token=m[0];
  if(token[0]==='^')out.push({type:'isotope',mass:m[2],atomic:m[3],element:m[4]});
  else if(/^<\s*br/i.test(token))out.push({type:'br'});
  else if(token.startsWith('$$')||token.startsWith('\\[')||token.startsWith('\\(')||token[0]==='$'){
   const display=token.startsWith('$$')||token.startsWith('\\['),tex=token.startsWith('$$')?token.slice(2,-2):token.startsWith('\\[')||token.startsWith('\\(')?token.slice(2,-2):token.slice(1,-1);
   if(safeLatex(tex)&&!(token[0]==='$'&&!token.startsWith('$$')&&/^\s|\s$/.test(tex)))out.push({type:'math',tex:tex.trim(),display});
   else out.push({type:'text',text:token,...style()});
  }
  else{const z=token.match(/^<\s*(\/?)\s*(sup|sub|b|strong|i|em)/i),tag=z[2].toLowerCase();if(z[1]){const i=stack.lastIndexOf(tag);if(i>=0)stack.splice(i,1);}else stack.push(tag);}
  at=re.lastIndex;
 }
 if(at<src.length)out.push({type:'text',text:src.slice(at),...style()});
 return out;
}
function richHtml(value){return inlineTokens(value).map(t=>{
 if(t.type==='br')return '<br>';
 if(t.type==='isotope')return `<span class="pp-isotope"><sup>${esc(t.mass)}</sup><sub>${esc(t.atomic)}</sub><span>${esc(t.element)}</span></span>`;
 if(t.type==='math')return t.display?`<div class="pp-math-source pp-math-block">\\[${esc(t.tex)}\\]</div>`:`<span class="pp-math-source pp-math-inline">\\(${esc(t.tex)}\\)</span>`;
 let x=esc(t.text);if(t.sup)x=`<sup>${x}</sup>`;if(t.sub)x=`<sub>${x}</sub>`;if(t.i)x=`<em>${x}</em>`;if(t.b)x=`<strong>${x}</strong>`;return x;
 }).join('');}
function latexPlain(tex){return String(tex||'').replace(/\\(?:begin|end)\s*\{[^}]+\}/g,' ').replace(/\\[a-zA-Z]+\*?/g,' ').replace(/[{}]/g,' ').replace(/\\[,;!]/g,' ').replace(/\s+/g,' ').trim();}
function plainRichText(value){return inlineTokens(value).map(t=>t.type==='text'?t.text:t.type==='br'?' ':t.type==='math'?latexPlain(t.tex):t.mass+t.atomic+t.element).join('');}
function numericOptionValue(value){
 let s=plainRichText(value).normalize('NFKC').trim();
 if(!s)return null;
 s=s.replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
 s=s.replace(/٫/g,'.').replace(/٬/g,',').replace(/[\s,]/g,'');
 if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(s))return null;
 const n=Number(s);return Number.isFinite(n)?n:null;
}
function sameNumericOption(english,urdu){const a=numericOptionValue(english),b=numericOptionValue(urdu);return a!==null&&b!==null&&a===b;}
let mathJaxPromise=null;const mathTypesetVersion=new WeakMap();
function ensureMathJax(){
 if(window.MathJax&&typeof window.MathJax.typesetPromise==='function'&&typeof window.MathJax.tex2svgPromise==='function')return Promise.resolve(window.MathJax);
 if(mathJaxPromise)return mathJaxPromise;
 window.MathJax={tex:{inlineMath:[['\\(','\\)']],displayMath:[['\\[','\\]']],packages:{'[+]':['ams']}},svg:{fontCache:'none'},options:{enableMenu:false},startup:{typeset:false}};
 mathJaxPromise=new Promise((resolve,reject)=>{
  /* Order: the committed local copy, then cdnjs, then jsDelivr. All three are the identical MathJax 3.2.2 file, so one integrity hash covers each; a tampered or changed file is refused. */
  const SRC=['vendor/mathjax-3.2.2-tex-svg.js','https://cdnjs.cloudflare.com/ajax/libs/mathjax/3.2.2/es5/tex-svg.js','https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-svg.js'],SRI='sha384-KKWa9jJ1MZvssLeOoXG6FiOAZfAgmzsIIfw8BXwI9+kYm0lPCbC6yTQPBC00F1/L';
  const tryLoad=i=>{
   if(i>=SRC.length){mathJaxPromise=null;reject(new Error('MathJax could not load. Check your internet connection and try again.'));return;}
   const script=document.createElement('script');script.async=true;script.src=SRC[i];script.integrity=SRI;script.crossOrigin='anonymous';
   script.onload=()=>{const mj=window.MathJax;if(!mj||!mj.startup||!mj.startup.promise){mathJaxPromise=null;reject(new Error('MathJax did not finish starting'));return;}mj.startup.promise.then(()=>resolve(mj),e=>{mathJaxPromise=null;reject(e);});};
   script.onerror=()=>{script.remove();tryLoad(i+1);};
   document.head.appendChild(script);};
  tryLoad(0);
 });
 return mathJaxPromise;
}
async function typesetMathIn(root){
 if(!root||!root.querySelector||!root.querySelector('.pp-math-source'))return;
 const ver=(mathTypesetVersion.get(root)||0)+1;mathTypesetVersion.set(root,ver);
 try{const mj=await ensureMathJax();if(mathTypesetVersion.get(root)!==ver)return;
  if(mj.typesetClear)mj.typesetClear([root]);await mj.typesetPromise([root]);
 }catch(e){console.warn('Math rendering is unavailable; the original LaTeX source remains visible. Check network access or use the app offline.',e);if(!window.__ppMathWarning){window.__ppMathWarning=true;try{toast('MathJax unavailable — LaTeX source is shown until the CDN is reachable.','warn');}catch(_){}}}
}
function cleanFigureRef(value){let x=String(value==null?'':value).trim();if(!x)return'';x=x.replace(/^figures\//i,'');return /^[a-z0-9][a-z0-9._-]*\.(?:png|svg)$/i.test(x)?'figures/'+x:'';}
function figureHtml(ref,alt,kind){const src=cleanFigureRef(ref);if(!src)return'';const cls=kind==='option'?' option':'';return `<div class="pp-figure${cls}"><img src="${src}" alt="${esc(alt||'Question figure')}" loading="lazy"></div>`;}
function syncSubject(g,sid){const next=BOOKS[`${g}-${sid||state.sid||DEFAULT_SUBJECT}`];if(!next)return;const dflt=k=>Object.values(BOOKS).some(b=>b[k]===state[k]);if(dflt('subject'))state.subject=next.subject;if(dflt('subjectUr'))state.subjectUr=next.subjectUr;}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sum=o=>Object.keys(o).reduce((a,k)=>a+(+o[k]||0),0);
function effectiveTimes(s=state){
 const book=BOOKS[`${s.grade}-${s.sid||DEFAULT_SUBJECT}`]||B(),d=book.times||{objective:15,subjective:105,basis:'stated'};
 const objective=Number(s.timeObj)>0?clamp(Math.round(Number(s.timeObj)),1,600):d.objective;
 const subjective=Number(s.timeSubj)>0?clamp(Math.round(Number(s.timeSubj)),1,600):d.subjective;
 return{objective,subjective,total:objective+subjective,basis:d.basis||'stated'};
}
function formatDuration(minutes){
 const n=Math.max(0,Math.round(Number(minutes)||0));
 if(n<60)return `${n} Min.`;
 const h=Math.floor(n/60),m=n%60;
 return m?`${h}:${String(m).padStart(2,'0')} Hours`:`${h} ${h===1?'Hour':'Hours'}`;
}
function paperDuration(s=state,kind='single'){const t=effectiveTimes(s);return formatDuration(kind==='objective'?t.objective:kind==='subjective'?t.subjective:t.total);}
function paintTimeControls(){
 const t=effectiveTimes();
 if($('iTimeObj'))$('iTimeObj').value=t.objective;
 if($('iTimeSubj'))$('iTimeSubj').value=t.subjective;
 if($('timeSummary'))$('timeSummary').textContent=state.sheetMode==='two'?'Separate sheets: '+formatDuration(t.objective)+' Objective · '+formatDuration(t.subjective)+' Subjective':'Single-paper duration: '+formatDuration(t.total);
 const badge=$('timeBasis');if(badge){const inferred=t.basis==='inferred';badge.textContent=inferred?'Inferred ALP default':'ALP default stated';badge.classList.toggle('inferred',inferred);}
}
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){warnStorage();return false;}}};
function paintSaveStatus(status){
 const el=document.getElementById('saveStatus');if(!el)return;
 const labels={saving:'Saving…',saved:'Saved','error':'Not saved'};
 const messages={saving:'Saving paper settings to this device…',saved:'Paper settings are saved in this browser on this device.',error:'Paper settings could not be saved. Check browser storage and download a backup.'};
 const label=labels[status]||labels.saved;
 el.dataset.state=status in labels?status:'saved';
 const text=el.querySelector('span');if(text)text.textContent=label;
 el.title=messages[el.dataset.state];el.setAttribute('aria-label',messages[el.dataset.state]);
}
let _stW=false;function warnStorage(){if(_stW)return;_stW=true;try{toast('Browser storage is full or blocked — your changes will not be remembered. Export your presets to keep them.','warn');}catch(e){}}
let _persistStatus='unknown',_persistAsked=false,_persistPromise=null;
function updatePersistUI(){
 const info=document.getElementById('persistInfo'),btn=document.getElementById('btnProtectStorage');
 if(info){const row=info.closest('.persist-row');if(row){row.classList.remove('ok','warn');}
  if(_persistStatus==='granted'){info.textContent='Browser storage is protected from automatic cleanup.';if(row)row.classList.add('ok');}
  else if(_persistStatus==='denied'){info.textContent='Storage not guaranteed — the browser may clear saved work. Install the app or keep a backup.';if(row)row.classList.add('warn');}
  else if(_persistStatus==='unsupported'){info.textContent='Persistent storage is unavailable here. Back up regularly to keep your work safe.';}
  else{info.textContent='Browser storage protection is not requested yet.';}}
 if(btn)btn.hidden=!(_persistStatus==='denied'||_persistStatus==='unknown')||!(navigator.storage&&typeof navigator.storage.persist==='function');
}
function requestPersistStorage(force){
 if(!navigator.storage||typeof navigator.storage.persist!=='function'){_persistStatus='unsupported';updatePersistUI();return Promise.resolve(false);}
 if(_persistStatus==='granted')return Promise.resolve(true);
 if(_persistAsked&&!force)return _persistPromise||Promise.resolve(false);
 _persistAsked=true;
 const check=(typeof navigator.storage.persisted==='function'?navigator.storage.persisted().catch(()=>false):Promise.resolve(false));
 _persistPromise=check.then(already=>already?true:navigator.storage.persist().catch(()=>false)).then(ok=>{_persistStatus=ok?'granted':'denied';updatePersistUI();return ok;}).catch(()=>{_persistStatus='denied';updatePersistUI();return false;});
 return _persistPromise;
}
function recordExportCount(){const n=(Number(LS.get('pp.exportCount',0))||0)+1;LS.set('pp.exportCount',n);return n;}
function maybeRemindBackup(){
 const last=Number(LS.get('pp.lastBackup',0))||0,rem=Number(LS.get('pp.backupRemindAt',0))||0,now=Date.now();
 const day=86400000;if(rem&&now-rem<7*day)return false;
 const savedPresets=(Array.isArray(presets)?presets.length:0),savedSchemes=(Array.isArray(customSchemes)?customSchemes.length:0),exports=Number(LS.get('pp.exportCount',0))||0;
 const hasWork=savedPresets>0||savedSchemes>0||exports>=3;
 if(!hasWork)return false;
 const stale=last>0?(now-last>=14*day):(exports>=3||savedPresets>=2||savedSchemes>=1);
 if(!stale)return false;
 LS.set('pp.backupRemindAt',now);
 const msg=last>0?'It has been over 2 weeks since your last backup. Save a copy so your presets and papers stay safe.':'Keep your saved work safe — browsers can clear site data. Download a backup copy.';
 toast(msg,'info',{label:'Back up',fn:()=>{const b=document.getElementById('btnBackup');if(b)b.click();}});
 return true;
}
const IDBN='paper-press',IDBS='kv';
function idbOpen(){return new Promise((res,rej)=>{if(!window.indexedDB)return rej();const r=indexedDB.open(IDBN,1);r.onupgradeneeded=()=>r.result.createObjectStore(IDBS);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}
function idbGet(k){return idbOpen().then(db=>new Promise(res=>{const q=db.transaction(IDBS).objectStore(IDBS).get(k);q.onsuccess=()=>res(q.result||'');q.onerror=()=>res('');})).catch(()=>'');}
function idbSet(k,v){return idbOpen().then(db=>new Promise(res=>{const t=db.transaction(IDBS,'readwrite');t.objectStore(IDBS).put(v,k);t.oncomplete=()=>res(true);t.onerror=()=>res(false);})).catch(()=>false);}
let _saveT=null,_logoLoaded=false,_lastLogo=null,_hT=null,_rest=false;
function saveState(){paintSaveStatus('saving');clearTimeout(_saveT);_saveT=setTimeout(flushState,400);if(!_rest){clearTimeout(_hT);_hT=setTimeout(()=>histPush(),600);}}
function flushState(){clearTimeout(_saveT);_saveT=null;if(window.__ppRestoring)return;const rest=Object.assign({},state),logo=rest.logo||'';
 /* a logo that IndexedDB has not confirmed yet stays inside the saved state, so a reload or a closed tab can never lose it */
 if(logo&&logo!==_lastLogo){const ok=LS.set('pp.state.v7',rest);paintSaveStatus(ok?'saved':'error');idbSet('logo',logo).then(saved=>{if(saved&&state.logo===logo){_lastLogo=logo;saveState();}});requestPersistStorage();return;}
 rest.logo='';const ok=LS.set('pp.state.v7',rest);paintSaveStatus(ok?'saved':'error');
 if(state.dirty||state.chapters.length)requestPersistStorage();
 if(!logo&&_logoLoaded&&_lastLogo){_lastLogo='';idbSet('logo','');}}
window.addEventListener('pagehide',flushState);document.addEventListener('visibilitychange',()=>{if(document.hidden)flushState();});
function downscaleLogo(url,max){return new Promise(res=>{const im=new Image();im.onload=()=>{if(!im.width||!im.height)return res(url);const k=Math.min(1,max/Math.max(im.width,im.height));if(k>=1&&url.length<300000)return res(url);
 const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);try{res(c.toDataURL('image/png'));}catch(e){res(url);}};im.onerror=()=>res(url);im.src=url;});}
const PAGES={a4:{w:595.3,h:841.9,label:'A4'},letter:{w:612,h:792,label:'Letter'},legal:{w:612,h:1008,label:'Legal'}};
const NE=['ZERO','ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE','TEN'];
const NU=['صفر','ایک','دو','تین','چار','پانچ','چھ','سات','آٹھ','نو','دس'];
const ZLABEL={front:'Top of paper',after:'After MCQs',mid:'After short questions',end:'End of paper'};


;
/* === dev/src/app/app-state.js === */
"use strict";
/* ══════════ STATE ACCESSORS ══════════
   First step of reducing shared mutable globals. `state`, `plan`, `built`, `sticky` and `overrides` still live in src/app/app-core.js (older modules use them directly);
   NEW code reads and writes them only through PPState, so a later move to a private store changes this file alone. */
const PPState={
 get:()=>state,
 plan:()=>plan,
 built:()=>built,
 pins:()=>overrides,
 setPins(p){overrides=p&&typeof p==='object'?p:{};},
 clearSticky(){sticky={};},
 patch(o){Object.assign(state,o);},
 course:()=>cid()
};

;
/* === dev/src/app/app-schemes.js === */
"use strict";
/* ══════════ SCHEMES ══════════ */
const allSchemes=()=>OFFICIAL.concat(customSchemes);
const courseSchemes=courseId=>allSchemes().filter(s=>s.courseId===courseId);
function baseScheme(){return allSchemes().find(s=>s.id===state.schemeId&&s.courseId===cid())||offFor(cid());}
/* The scheme in force. A teacher's own long-question numbers (printed, attempt, parts and the marks of each part) sit on top of it. */
function activeScheme(){const s=baseScheme(),o=state.longOverride;return o&&o.schemeId===s.id&&Array.isArray(o.groups)&&o.groups.length?Object.assign({},s,{longGroups:o.groups}):s;}
function schemeTotals(s){
 const mcq=sum(s.mcq),parts=s.short.length;
 const printed=s.short.map(p=>sum(p.ch));
 const sh=s.short.reduce((a,p)=>a+p.attempt*s.shortMark,0),groups=s.longGroups||[],long=groups.length?groups.reduce((n,g)=>n+(g.totalMarks!=null?g.totalMarks:g.attempt*(g.questions[0]||{parts:[]}).parts.reduce((m,p)=>m+p.marks,0)),0):s.longAttempt*s.longMark;
 return{mcq,parts,printed,short:sh,long,longGroups:groups,total:mcq*s.mcqMark+sh+long};
}
function saveSchemes(){LS.set('pp.schemes.v7',customSchemes);if(typeof requestPersistStorage==='function')requestPersistStorage();}
function applySchemeCounts(silent){
 const s=activeScheme(),t=schemeTotals(s);
 state.mcqCount=t.mcq;state.mcqMark=s.mcqMark;
 state.shortParts=t.parts;state.shortPrinted=Math.max(2,...t.printed);
 state.shortAttempts=s.short.map(p=>p.attempt);while(state.shortAttempts.length<4)state.shortAttempts.push(4);
 state.shortMark=s.shortMark;state.longPrinted=s.longGroups&&s.longGroups.length?s.longGroups.reduce((n,g)=>n+g.questions.length,0):s.long.length;state.longAttempt=s.longGroups&&s.longGroups.length?s.longGroups.reduce((n,g)=>n+g.attempt,0):s.longAttempt;state.longMark=s.longMark;
 state.longPick={};
 if(!silent){markDirty();render();toast('Counts synced to “'+s.name+'” — '+t.total+' marks','ok');}
}
function useScheme(id){
 const s=allSchemes().find(x=>x.id===id);if(!s)return;
 state.schemeId=s.id;state.longPick={};
 if(s.courseId!==cid()){state.grade=s.grade;state.sid=s.sid;state.timeObj=0;state.timeSubj=0;state.klass=B().name;syncSubject(state.grade,state.sid);state.chapters=[];overrides={};sticky={};activeSlot=null;buildChips();paintCourseUI();renderPresets();}
 applySchemeCounts(true);markDirty();render();
 toast('Scheme “'+s.name+'” active','ok');
}
function schemeChapters(s){const set=new Set();Object.keys(s.mcq).forEach(c=>{if(s.mcq[c]>0)set.add(+c)});s.short.forEach(p=>Object.keys(p.ch).forEach(c=>{if(p.ch[c]>0)set.add(+c)}));s.long.forEach(a=>a.forEach(c=>set.add(c)));(s.longGroups||[]).forEach(g=>g.questions.forEach(q=>q.parts.forEach(p=>(p.chapterRule.chapters||[]).forEach(c=>set.add(c)))));return[...set].sort((a,b)=>a-b);}


;
/* === dev/src/app/app-long.js === */
"use strict";
/* ══════════ GROUPED LONG-QUESTION PLANNER ══════════ */
/* Kept pure so chapter-rule behavior can be tested without a browser/DOM. */
function planLongGroups(groups, options) {
 options=options||{};
 const active=(options.activeChapters||[]).map(Number), all=(options.allChapters||active).map(Number);
 const strict=!!options.strict&&active.length>0, longCounts=options.longCounts||{}, picks=options.picks||{}, random=typeof options.random==='function'?options.random:Math.random;
 const count=c=>Number(longCounts[c]||0);
 const choose=arr=>arr[Math.min(arr.length-1,Math.floor(random()*arr.length))];
 let nextNo=Number(options.startNo)||5;
 return (groups||[]).map((group,gi)=>{
  const questions=(group.questions||[]).map((question,qi)=>{
   const parts=[];let chapterA=null;
   for(let pi=0;pi<question.parts.length;pi++){
    const part=question.parts[pi],rule=part.chapterRule||{type:'any'},explicit=Array.isArray(rule.chapters)&&rule.chapters.length>0;
    let raw=explicit?rule.chapters.map(Number):active.slice();
    if(rule.type==='any'&&!explicit)raw=active.slice();
    if(rule.type==='different-from-a'&&!explicit)raw=active.slice();
    raw=raw.filter((c,i)=>all.includes(c)&&raw.indexOf(c)===i);
    if(!raw.length)throw new Error(`No chapter from the rule exists in this course for ${group.id}/${question.id} part ${part.label}`);
    if(rule.type==='different-from-a'&&chapterA!=null)raw=raw.filter(c=>c!==chapterA);
    let candidates=raw.filter(c=>active.includes(c));
    /* strict (the app): never leave the user's selected chapters — if none of the rule's chapters is ticked, use any
       ticked chapter. Non-strict (legacy callers/tests): fixed/either rules stay usable with their own chapters. */
    if(!candidates.length&&strict){candidates=active.filter(c=>rule.type!=='different-from-a'||c!==chapterA);if(!candidates.length)candidates=active.slice();}
    if(!candidates.length)candidates=raw.slice();
    if(!candidates.length&&rule.type==='different-from-a')candidates=active.filter(c=>c!==chapterA);
    if(!candidates.length&&!strict)candidates=all.filter(c=>rule.type!=='different-from-a'||c!==chapterA);
    if(!candidates.length)throw new Error(`No eligible chapter remains for ${group.id}/${question.id} part ${part.label}`);
    const withQuestions=candidates.filter(c=>count(c)>0);
    if(withQuestions.length)candidates=withQuestions;
    const key=`lg${gi}.q${qi}.p${pi}`,forced=Number(picks[key]);
    const chapter=candidates.includes(forced)?forced:choose(candidates);
    if(part.label==='a'||pi===0)chapterA=chapter;
    parts.push({label:part.label,marks:part.marks,chapter,chapterRule:rule,candidates,key});
   }
   return{id:question.id,no:nextNo++,marks:parts.reduce((n,p)=>n+p.marks,0),parts};
  });
  const marksEach=questions[0]?questions[0].marks:Number(group.marksEach)||0,attempt=Math.min(Number(group.attempt)||1,questions.length);
  return{id:group.id,name:group.name,attempt,marksEach,totalMarks:attempt*marksEach,questions};
 });
}
if(typeof window!=='undefined')window.PPLongGroups={plan:planLongGroups};
if(typeof module!=='undefined'&&module.exports)module.exports={planLongGroups};

;
/* === dev/src/app/app-planning.js === */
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
 const used=new Set(),byKey={},notes=[];let dupFallback=0,pastFallback=0;
 const pastUsed=(state.avoidPast&&typeof pastUsedSet==='function')?pastUsedSet(cid()):null;
 slots.forEach(s=>{const ov=overrides[s.key];if(!ov)return;const q=findAny(s.type,ov);
  if(!q||(state.noDup&&used.has(q.id))){delete overrides[s.key];return;}byKey[s.key]=q;used.add(q.id);});
 slots.forEach(s=>{if(byKey[s.key])return;const st=sticky[s.key];
  if(st){const q=findAny(s.type,st);if(q&&inScope(s.type,q)&&(!state.noDup||!used.has(q.id))){byKey[s.key]=q;used.add(q.id);}else delete sticky[s.key];}});
 const r=rng(state.seed*2654435761+state.grade*7919);
 slots.forEach(s=>{if(byKey[s.key])return;
  const partOk=q=>{if(s.type!=='long'||!q.part)return true;const L=String(s.partLabel||'').replace(/[^a-z]/gi,'').toLowerCase();return !L||q.part===L;};
  let av=pool(s.type,s.ch).filter(partOk).filter(q=>!state.noDup||!used.has(q.id));
  if(pastUsed&&pastUsed.size&&av.length){const fresh=av.filter(q=>!pastUsed.has(q.id));if(fresh.length)av=fresh;else pastFallback++;}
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
 if(pastFallback)notes.push(`${pastFallback} question${pastFallback===1?' was':'s were'} reused from saved history because no unused questions remain in the selected chapters/topics.`);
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


;
/* === dev/src/app/app-paper.js === */
"use strict";
/* ══════════ BUBBLES ══════════ */
const bubCache={};
function bubblePNG(letter,pt,key){
 const ck=letter+'|'+pt+'|'+(key?1:0);if(bubCache[ck])return bubCache[ck];
 const px=Math.max(8,Math.round(pt*96/72)),S=4;
 const cv=document.createElement('canvas');cv.width=px*S;cv.height=px*S;
 const g=cv.getContext('2d');g.scale(S,S);
 g.beginPath();g.arc(px/2,px/2,px/2-1,0,Math.PI*2);
 if(key){g.fillStyle='#e8f7ee';g.fill();}
 g.lineWidth=key?1.6:1.1;g.strokeStyle=key?'#046a38':'#8a8a8a';g.stroke();
 g.fillStyle=key?'#046a38':'#8a8a8a';
 g.font=(key?'bold ':'')+(px*.55).toFixed(1)+'px Arial, Helvetica, sans-serif';
 g.textAlign='center';g.textBaseline='middle';g.fillText(letter,px/2,px/2+px*.04);
 const url=cv.toDataURL('image/png'),bin=atob(url.split(',')[1]),bytes=new Uint8Array(bin.length);
 for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
 return bubCache[ck]={url,bytes,px,pt};
}
let logoPNG=null;
function rasterizeLogo(dataUrl){return new Promise(res=>{const im=new Image();
 im.onload=()=>{const h=260,w=Math.max(1,Math.round(h*(im.naturalWidth/im.naturalHeight||1)));
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(im,0,0,w,h);
  let url;try{url=cv.toDataURL('image/png');}catch(e){res(null);return;}
  const bin=atob(url.split(',')[1]),bytes=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
  res({url,bytes,w,h,ratio:im.naturalWidth/im.naturalHeight||1});};
 im.onerror=()=>res(null);im.src=dataUrl;});}

/* ══════════ PAPER ══════════ */
function paperInnerSheet(s,mode){
 const screen=(mode==='screen'),bi=urduOn(s),showKey=screen&&s.showKey,showTags=screen&&s.showTags,SN=serials();
 const sheetKind=s._sheetKind||'single',allMarks=plan.marks;
 const mk=sheetKind==='objective'?{mcq:allMarks.mcq,short:0,long:0,total:allMarks.mcq}:sheetKind==='subjective'?{mcq:0,short:allMarks.short,long:allMarks.long,total:allMarks.short+allMarks.long}:allMarks;
 const F=esc(s.enFont),FS=s.enSize,UF=esc(s.urFont),US=s.urSize,BD=`${s.borderW}pt solid #000000`;
 const cb=s.hideLines?'border:0;':`border:${BD};`,bAttr=s.hideLines?'0':'1';
 const base=`font-family:'${F}',serif;font-size:${FS}pt;line-height:${s.lineH};color:#000;`;
 const VA='top',SA='top'; /* text and serial numbers are always top-aligned */
 const cell=`${cb}padding:${s.pad}pt ${s.pad+1.5}pt;vertical-align:${VA};${base}`;
 const cc=`${cb}padding:${s.pad}pt;vertical-align:${SA};text-align:center;${base}`,ch=`${cb}padding:${s.pad}pt;vertical-align:${VA};text-align:center;${base}`;
 const uc=`${cb}padding:${s.pad}pt ${s.pad+1.5}pt;vertical-align:${VA};direction:rtl;text-align:right;font-family:'${UF}','PP Urdu Fallback','Noto Nastaliq Urdu',serif;font-size:${US}pt;line-height:${s.lineH+.35};color:#000;`;
 const uNum=`${cb}padding:${s.pad}pt;vertical-align:${SA};text-align:center;direction:rtl;font-family:'${UF}','PP Urdu Fallback','Noto Nastaliq Urdu',serif;font-size:${US}pt;line-height:${s.lineH+.35};color:#000;`;
 const ui=t=>t?` <span dir="rtl" lang="ur" style="font-family:'${UF}','PP Urdu Fallback','Noto Nastaliq Urdu',serif;font-size:${US}pt;">${richHtml(t)}</span>`:'';
 const sh=s.shade?'#e9e4d6':'#ffffff',zb=i=>s.zebra&&i%2===1?'background:#f7f4ea;':'';
 const tg=t=>showTags?`<span style="font-family:Arial,sans-serif;font-size:${Math.max(6,FS-4)}pt;color:#7a6a45;"> [${t}]</span>`:'';
 const pin=q=>(screen&&s.showPins&&overrides[q._key])?'<span class="pinb">📌</span>':'';
 const cross=q=>{if(!screen)return'';const sl=slotMap[q._key];return sl&&sl.ch!==sl.planCh?'<span class="xch">↔Ch'+q.ch+'</span>':'';};
 const T=x=>`<table border="${bAttr}" cellspacing="0" cellpadding="0" style="border-collapse:collapse;width:100%;${s.hideLines?'':'border:'+BD+';'}${base}${x||''}">`;
 const nw=s.numW,mid=100-2*nw,q4=mid/4;
 const wH=s.bHeader?'bold':'normal',wB=s.bBar?'bold':'normal',wI=s.bInstr?'bold':'normal',wN=s.bNum?'bold':'normal',wS=s.bStem?'bold':'normal',wO='normal',wQ=s.bShort?'bold':'normal',wL=s.bLong?'bold':'normal';
 const dz=z=>screen&&sheetKind!=='subjective'&&built.mcq.length?`<div class="dropzone" data-zone="${z}"><span>Drop OMR — ${ZLABEL[z]}</span></div>`:'';
 const hasM=sheetKind!=='subjective'&&built.mcq.length>0,hasS=sheetKind!=='objective'&&built.short.some(p=>p.items.length>0),hasL=sheetKind!=='objective'&&built.long.length>0,PR=['I','II','III'],PU=['اول','دوم','سوم'];let partNo=0;
 const ansLineH=Math.max(16,Math.round(FS*1.55));
 const ansLinesRow=(count,colspan,partCounts)=>{
  if(!s.ansLines||count<1)return'';
  const rows=[];
  if(Array.isArray(partCounts)&&partCounts.length>1){
   partCounts.forEach(({label,n})=>{for(let k=0;k<n;k++)rows.push(`<div style="height:${ansLineH}pt;border-bottom:0.6pt solid #8a8a8a;box-sizing:border-box;display:flex;align-items:flex-end;font-size:${Math.max(7,FS-3)}pt;color:#555;padding-bottom:1pt;">${k===0?'('+esc(label)+')':''}</div>`);});
  }else{
   for(let k=0;k<count;k++)rows.push(`<div style="height:${ansLineH}pt;border-bottom:0.6pt solid #8a8a8a;box-sizing:border-box;"></div>`);
  }
  return `<tr class="pp-ans-row"><td colspan="${colspan}" style="${cb}padding:0 ${s.pad+2}pt ${Math.max(4,s.pad)}pt;background:#fff;">${rows.join('')}</td></tr>`;
 };
 const omrPos=sheetKind==='single'?s.omrPos:(s.omrPos==='front'?'front':'end');
 const mcqEn=`Q. No. 1: Choose the Best option and fill the Bubble.  (${built.mcq.length} × ${s.mcqMark} = ${mk.mcq})`;
 let QE=qEdges(s,bi,mcqEn,(built.mcq||[]).map(m=>[m.en,m.ur]),'mcq'),GM=mkGrid(QE.mcq,100),GT=mkGrid(QE.two,100),g6=GM.cols,g4=GT.cols;
 const cs=(G,a,b)=>{const n=G.sp(a,b);return n>1?` colspan="${n}"`:'';};
 const cg=grid=>`<colgroup>${grid.map(w=>`<col style="width:${w}%">`).join('')}</colgroup>`;
 const ins=(en,ur,G)=>{
  if(!bi)return `<tr><td colspan="${G.sp(0,100)}" style="${cell}background:${sh};font-weight:${wI};">${esc(en)}</td></tr>`;
  /* Instruction row uses a nested two-cell table. This keeps its English/Urdu split
     independent of the body column grid and prevents phantom empty columns. */
  const split=`<table border="${bAttr}" cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse;table-layout:fixed;"><tr><td style="width:${QE.H}%;${cell}background:${sh};font-weight:${wI};">${esc(en)}</td><td style="width:${100-QE.H}%;${uc}background:${sh};font-weight:${wI};">${esc(ur)}</td></tr></table>`;
  return `<tr><td colspan="${G.sp(0,100)}" style="padding:0;${cb}">${split}</td></tr>`;};
 let h='';
 if(s.footer)h+=`<div style="${base}font-size:${FS-2}pt;text-align:center;margin-bottom:6pt;${s.hideLines?'':'border-bottom:'+BD+';'}padding-bottom:4pt;">Paper ${B().code}-${s.alp?'ALP':'FULL'} / V-${String(s.seed).padStart(2,'0')}${sheetKind==='single'?'':` / ${sheetKind==='objective'?'Objective':'Subjective'}`} &nbsp;·&nbsp; ${esc(plan.sch.name)} &nbsp;·&nbsp; Examiner: ____________________</div>`;
 const logoImg=safeImgSrc(s.logo)?`<img src="${esc(s.logo)}" alt="logo" style="height:${s.logoH}pt;width:auto;display:block;">`:'';
 const titleBlock=()=>{let t='';
  if(s.institute.trim())t+=`<div style="${base}font-size:${FS+5}pt;font-weight:${wH};">${esc(s.institute)}</div>`;
  t+=`<div style="${base}font-size:${FS+1}pt;font-weight:${wH};margin-top:1pt;">${esc(s.title)}</div>`;
  if(bi)t+=`<div dir="rtl" lang="ur" style="font-family:'${UF}','PP Urdu Fallback','Noto Nastaliq Urdu',serif;font-size:${US+1}pt;font-weight:${wH};margin-top:2pt;">${esc(state.subjectUr||'')}${state.subjectUr?' — ':''}${B().classUr||''}</div>`;
  return t;};
 const lt=mb=>{ /* logo + title block */
  if(logoImg&&s.logoPos==='center')return `<div style="text-align:center;margin-bottom:4pt;"><div style="display:inline-block;">${logoImg}</div></div><div style="text-align:center;margin-bottom:${mb}pt;">${titleBlock()}</div>`;
  if(logoImg){const lc=`<td style="border:0;padding:0;width:${s.logoH+16}pt;vertical-align:middle;">${logoImg}</td>`,tc2=`<td style="border:0;padding:0 6pt;vertical-align:middle;text-align:center;">${titleBlock()}</td>`;
   return `<table border="0" cellspacing="0" cellpadding="0" style="border-collapse:collapse;width:100%;margin-bottom:${mb}pt;"><tr>${s.logoPos==='left'?lc+tc2:tc2+lc}</tr></table>`;}
  return `<div style="text-align:center;margin-bottom:${mb}pt;">${titleBlock()}</div>`;};
 const HS=s.hdrStyle||'classic',metaT=[`Class: ${esc(s.klass)}`,`Subject: ${esc(s.subject)}`,`Total Marks: ${mk.total}`,`Time: ${esc(paperDuration(s,sheetKind))}`],MW=[22,38,20,20],
  RULE=s.hideLines?'0':`${Math.max(1.5,s.borderW*2)}pt solid #000`,mcg=`<colgroup>${MW.map(w=>`<col style="width:${w}%">`).join('')}</colgroup>`,TB='cellspacing="0" cellpadding="0" style="border-collapse:collapse;table-layout:fixed;width:100%;';
 if(HS==='banner'){
  h+=`<table ${TB}margin-bottom:6pt;${s.hideLines?'':'border:'+BD+';'}">${mcg}<tr><td colspan="4" style="${s.hideLines?'':'border-bottom:'+BD+';'}padding:${s.pad+3}pt;background:${sh};text-align:center;">${lt(0)}</td></tr><tr>${metaT.map((t,i)=>`<td style="${s.hideLines||!i?'':'border-left:'+BD+';'}padding:${s.pad}pt ${s.pad+1.5}pt;text-align:center;vertical-align:top;${base}font-weight:${wH};">${t}</td>`).join('')}</tr></table>`;
 }else if(HS==='ruled'){
  h+=lt(5)+`<table ${TB}margin-bottom:6pt;">${mcg}<tr>${metaT.map((t,i)=>`<td style="border-top:${RULE};border-bottom:${RULE};padding:${s.pad+1}pt ${s.pad+1.5}pt;text-align:${['left','center','center','right'][i]};vertical-align:top;${base}font-weight:${wH};">${t}</td>`).join('')}</tr></table>`;
 }else if(HS==='split'){
  const sc=`padding:${s.pad}pt ${s.pad+1.5}pt;vertical-align:top;${base}font-weight:${wH};${s.hideLines?'':'border-bottom:'+RULE+';'}`;
  h+=`<table ${TB}margin-bottom:6pt;"><colgroup><col style="width:28%"><col style="width:44%"><col style="width:28%"></colgroup><tr><td style="${sc}text-align:left;">${metaT[0]}<br>${metaT[1]}</td><td style="${sc}text-align:center;">${lt(2)}</td><td style="${sc}text-align:right;">${metaT[3]}<br>${metaT[2]}</td></tr></table>`;
 }else if(HS==='centered'){
  h+=lt(3)+`<table ${TB}margin-bottom:6pt;">${mcg}<tr>${metaT.map(t=>`<td style="${cell}text-align:center;font-weight:${wH};background:#f5f5f5;">${t}</td>`).join('')}</tr></table>`;
 }else if(HS==='minimal'){
  h+=lt(2)+`<div style="${base}text-align:center;font-size:${FS-1}pt;margin:0 0 7pt;">${metaT.map(esc).join(' &nbsp; · &nbsp; ')}</div>`;
 }else if(HS==='boxed'){
  h+=`<table ${TB}margin-bottom:6pt;"><tr><td style="${cb}padding:${s.pad+4}pt;text-align:center;">${lt(0)}</td></tr></table>`+`<table ${TB}margin-bottom:6pt;">${mcg}<tr>${metaT.map(t=>`<td style="${cell}text-align:center;font-weight:${wH};">${t}</td>`).join('')}</tr></table>`;
 }else if(HS==='academy'){
  h+=`<div style="${base}text-align:center;border-top:${RULE};border-bottom:${RULE};padding:3pt 0;margin-bottom:3pt;">${lt(0)}</div>`+`<table ${TB}margin-bottom:6pt;">${mcg}<tr>${metaT.map(t=>`<td style="${cell}text-align:center;font-weight:${wH};">${t}</td>`).join('')}</tr></table>`;
 }else if(HS==='compact'){
  h+=`<table ${TB}margin-bottom:6pt;"><colgroup><col style="width:64%"><col style="width:36%"></colgroup><tr><td style="${cell}text-align:left;">${lt(0)}</td><td style="${cell}text-align:right;font-weight:${wH};">${metaT.map(t=>`<div>${t}</div>`).join('')}</td></tr></table>`;
 }else{
  h+=lt(5)+T('margin-bottom:6pt;')+`<tr><td style="${ch}width:22%;font-weight:${wH};">${metaT[0]}</td><td style="${ch}width:38%;font-weight:${wH};">${metaT[1]}</td><td style="${ch}width:20%;font-weight:${wH};">${metaT[2]}</td><td style="${ch}width:20%;font-weight:${wH};">${metaT[3]}</td></tr></table>`;
 }
 const infoRow=()=>{const f=[];
  if(s.showName)f.push(['Name','____________________________']);
  if(s.showRoll)f.push(['Roll No','____________________']);
  if(s.showSection)f.push(['Section',s.sectionVal.trim()?esc(s.sectionVal):'____________']);
  if(s.showDate!==false)f.push(['Date',s.date.trim()?esc(s.date):'________________']);
  if(!f.length)return'';const w=(100/f.length).toFixed(2);
  return T('margin:0 0 6pt;')+`<tr>${f.map(([k,v])=>`<td style="${cell}width:${w}%;font-weight:${wH};white-space:nowrap;overflow:hidden;">${k}: ${v}</td>`).join('')}</tr></table>`;};
 const infoSpecHTML=rows=>{
  const edges=[0,100];rows.forEach(r=>{if(r!=='spacer')r.forEach(c=>edges.push(c.a,c.b));});const G=mkGrid(edges,100);
  let x=`<table cellspacing="0" cellpadding="0" style="border-collapse:collapse;table-layout:fixed;width:100%;margin:0 0 6pt;"><colgroup>${G.cols.map(w=>`<col style="width:${w.toFixed(3)}%">`).join('')}</colgroup>`;
  rows.forEach(r=>{if(r==='spacer'){x+=`<tr><td colspan="${G.sp(0,100)}" style="height:7pt;border:0;padding:0;line-height:0;font-size:0;"></td></tr>`;return;}
   x+='<tr>'+r.map(c=>{const n=G.sp(c.a,c.b),cs2=n>1?` colspan="${n}"`:'';
    if(c.k==='gap')return `<td${cs2} style="border:0;"></td>`;
    if(c.k==='box')return `<td${cs2} style="border:${BD};height:${FS+8}pt;padding:0;"></td>`;
    return `<td${cs2} style="${c.k==='line'?'border:0;border-bottom:'+BD+';':'border:0;'}padding:${s.pad+5}pt ${s.pad+1.5}pt ${s.pad}pt;vertical-align:bottom;${base}font-weight:${wH};">${esc(c.t)}</td>`;}).join('')+'</tr>';});
  return x+'</table>';};
 const infoRowAny=()=>{if(s.infoStyle&&s.infoStyle!=='table'){const r=infoSpec(s);return r.length?infoSpecHTML(r):'';}return infoRow();};
 if(s.infoPos==='top')h+=infoRowAny();
 const bar=(en,ur)=>{if(s.showBars===false)return'';let x=T('margin-bottom:5pt;')+`<tr><td style="${cb}padding:${s.pad+2}pt;background:${sh};text-align:center;${base}font-size:${FS+1.5}pt;font-weight:${wB};letter-spacing:.5pt;">${esc(en)}`;
  const one=s.barOneLine!==false;if(bi)x+=`<${one?'span':'div'} dir="rtl" lang="ur" style="font-family:'${UF}','PP Urdu Fallback','Noto Nastaliq Urdu',serif;font-size:${US}pt;font-weight:${wB};letter-spacing:0;${one?'unicode-bidi:isolate;margin-left:14pt;':'margin-top:2pt;'}">${esc(ur)}</${one?'span':'div'}>`;
  return x+`</td></tr></table>`;};
 h+=dz('front');
 if(s.omr&&hasM&&sheetKind==='objective'){const noteEn='Four possible answers A, B, C and D are given for each question. Choose the correct answer and fill the corresponding circle on the OMR answer sheet.';
  const noteUr='ہر سوال کے چار ممکنہ جوابات A، B، C اور D دیے گئے ہیں۔ درست جواب منتخب کریں اور جوابی شیٹ پر متعلقہ دائرے کو پُر کریں۔';
  h+=`<div style="${base}${cb}padding:${s.pad+2}pt;margin:0 0 6pt;background:${sh};font-size:${FS-1}pt;"><b>Note:</b> ${noteEn}${bi?`<div dir="rtl" lang="ur" style="${uc}">${noteUr}</div>`:''}</div>`;
 }
 if(s.omr&&hasM&&omrPos==='front')h+=omrHTML(s,showKey,screen);
 if(hasM){const pi=partNo++;h+=bar(`PART-${PR[pi]}  ·  OBJECTIVE  (${mk.mcq} Marks)`,`حصہ ${PU[pi]}: معروضی سوالات`);
 h+=T('margin-bottom:7pt;')+cg(g6);
 h+=ins(mcqEn,'سوال نمبر 1: درست جواب کا انتخاب کریں۔ اور ببل بھریں۔',GM);
 built.mcq.forEach((m,i)=>{
  const lay=layoutFor(m),z=zb(i),sk=screen?` data-slot="${m._key}"`:'',S=SN[m._key];
  let stem=`<tr${sk} style="${z}"><td style="${cc}font-weight:${wN};">${S.no}${pin(m)}${cross(m)}</td>`;
  if(bi)stem+=`<td${cs(GM,QE.nw,QE.rb[i])} style="${cell}font-weight:${wS};">${richHtml(m.en)}${figureHtml(m.figure,m.figureAlt)}${tg('Ch '+m.ch)}</td><td${cs(GM,QE.rb[i],QE.R)} style="${uc}font-weight:${wS};">${richHtml(m.ur)}</td><td style="${uNum}font-weight:${wN};">${S.ur}</td>`;
  else stem+=`<td${cs(GM,QE.nw,100)} style="${cell}font-weight:${wS};">${richHtml(m.en)}${figureHtml(m.figure,m.figureAlt)}${tg('Ch '+m.ch)}</td>`;
  h+=stem+'</tr>';
  const op=k=>{const o=m.o[k];if(!o)return{t:'',st:''};const key=showKey&&k===m.a;
   return{t:`${'ABCD'[k]}. ${richHtml(o[0])}${figureHtml(m.of&&m.of[k],m.oa&&m.oa[k],'option')}${bi&&!sameNumericOption(o[0],o[1])?ui(o[1]):''}${key?` <span style="font-family:Arial,sans-serif;font-size:${FS-2}pt;color:#046a38;font-weight:bold;">&#10003;</span>`:''}`,st:(key?'background:#e6f6ec;':'')+`font-weight:${wO};`};};
  if(lay===4){const o=[0,1,2,3].map(op);
   h+=`<tr${sk} style="${z}"><td style="${cc}"></td>${o.map((x,k)=>`<td${cs(GM,QE.nw+k*QE.q4,QE.nw+(k+1)*QE.q4)} style="${cell}${x.st}">${x.t}</td>`).join('')}<td style="${cc}"></td></tr>`;}
  else if(lay===2){for(let r=0;r<2;r++){const a=op(r*2),b=op(r*2+1);
   h+=`<tr${sk} style="${z}"><td style="${cc}"></td><td${cs(GM,QE.nw,QE.B1)} style="${cell}${a.st}">${a.t}</td><td${cs(GM,QE.B1,QE.R)} style="${cell}${b.st}">${b.t}</td><td style="${cc}"></td></tr>`;}}
  else{for(let k=0;k<4;k++){const a=op(k);
   h+=`<tr${sk} style="${z}"><td style="${cc}"></td><td${cs(GM,QE.nw,QE.R)} style="${cell}${a.st}">${a.t}</td><td style="${cc}"></td></tr>`;}}});
 h+='</table>';}
 h+=dz('after');
 if(s.omr&&hasM&&omrPos==='after')h+=omrHTML(s,showKey,screen);
 if(hasS){const pi=partNo++;h+=bar(`PART-${PR[pi]}  ·  SHORT QUESTIONS  (${mk.short} Marks)`,`حصہ ${PU[pi]}: مختصر سوالات`);
 built.short.forEach(p=>{if(!p.items.length)return;
  const all=p.attempt>=p.items.length;
  const en=all?`Q. No. ${p.q}: Answer ALL ${NE[p.items.length]} (${p.items.length}) short questions.  (${p.items.length} × ${s.shortMark} = ${p.items.length*s.shortMark})`
   :`Q. No. ${p.q}: Write short answers to any ${NE[p.attempt]} (${p.attempt}) questions.  (${p.attempt} × ${s.shortMark} = ${p.attempt*s.shortMark})`;
  const ur=all?`سوال نمبر ${p.q}: تمام ${NU[p.items.length]} مختصر سوالات کے جوابات دیں۔`:`سوال نمبر ${p.q}: کوئی سے ${NU[p.attempt]} مختصر سوالات کے جوابات دیں۔`;
  QE=qEdges(s,bi,en,p.items.map(q=>[q.en,q.ur]));GT=mkGrid(QE.two,100);g4=GT.cols;
  h+=T('margin-bottom:7pt;')+cg(g4)+ins(en,ur,GT);
  p.items.forEach((q,i)=>{const sk=screen?` data-slot="${q._key}"`:'',S=SN[q._key];
   h+=`<tr${sk} style="${zb(i)}"><td style="${cc}font-weight:${wN};">${S.no}${pin(q)}${cross(q)}</td><td${cs(GT,QE.nw,bi?QE.rb[i]:100)} style="${cell}font-weight:${wQ};">${richHtml(q.en)}${figureHtml(q.figure,q.figureAlt)}${tg('Ch '+q.ch)}</td>`;
   if(bi)h+=`<td${cs(GT,QE.rb[i],QE.R)} style="${uc}font-weight:${wQ};">${richHtml(q.ur)}</td><td style="${uNum}font-weight:${wN};">${S.ur}</td>`;
   h+='</tr>';
   if(s.ansLines)h+=ansLinesRow(answerLineCount(s.shortMark),GT.sp(0,100));});
  h+='</table>';});}
 h+=dz('mid');
 if(s.omr&&hasM&&omrPos==='mid')h+=omrHTML(s,showKey,screen);
 if(hasL){const first=longQ0(),last=first+built.long.length-1,pi=partNo++;
 h+=bar(`PART-${PR[pi]}  ·  DETAILED QUESTIONS  (${mk.long} Marks)`,`حصہ ${PU[pi]}: تفصیلی سوالات`);
 if(built.longMode==='groups'){
  built.longGroups.forEach(g=>{
   const qs=g.questions,lo=qs[0]?.no||first,hi=qs[qs.length-1]?.no||lo;
   const en=`Attempt any ${g.attempt} of ${qs.length} detailed questions. Each question carries ${g.marksEach} marks. (${g.attempt} × ${g.marksEach} = ${g.totalMarks})`;
   const ur=`کوئی سے ${NU[g.attempt]||g.attempt} سوالات حل کریں۔ ہر سوال ${g.marksEach} نمبر کا ہے۔`;
   QE=qEdges(s,bi,en,qs.map(q=>[q.parts.map(pt=>pt.en).join(' '),q.parts.map(pt=>pt.ur).join(' ')]));GT=mkGrid(QE.two,100);g4=GT.cols;
   h+=T('margin-bottom:5pt;')+cg(g4)+ins(en,ur,GT);
   qs.forEach((q,qi)=>{
    const S=SN[q._key],z=zb(q.no),partHTML=(pt)=>`<div class="pp-long-part" ${screen?`data-slot="${pt._key}"`:''} style="margin:0 0 4pt;">${pin(pt)}${cross(pt)}<b>(${esc(pt.label)})</b> ${richHtml(pt.en)}${figureHtml(pt.figure,pt.figureAlt)}${tg('Ch '+pt.ch)} <span style="white-space:nowrap;">(${pt.marks} marks)</span></div>`;
    const partUr=(pt)=>`<div style="margin:0 0 4pt;"><b>(${esc(pt.label)})</b> ${richHtml(pt.ur)} (${pt.marks} نمبر)</div>`;
    h+=`<tr style="${z}"><td${cs(GT,0,bi?QE.rb[qi]:100)} style="${cell}font-weight:${wL};"><div>${S.no}:</div>${q.parts.map(partHTML).join('')}</td>`;
    if(bi)h+=`<td${cs(GT,QE.rb[qi],100)} style="${uc}font-weight:${wL};"><div>${S.ur}۔</div>${q.parts.map(partUr).join('')}</td>`;
    h+='</tr>';
    if(s.ansLines){const pc=q.parts.map(pt=>({label:pt.label,n:answerLineCount(pt.marks)}));h+=ansLinesRow(pc.reduce((a,x)=>a+x.n,0),GT.sp(0,100),pc);}
   });
   h+='</table>';
  });
 }else{
  const allL=state.longAttempt>=built.long.length;
  const len=allL?`Attempt ALL ${NE[built.long.length]} (${built.long.length}) detailed questions.  (${built.long.length} × ${s.longMark} = ${mk.long})`
   :`Attempt any ${NE[state.longAttempt]} (${state.longAttempt}) detailed questions.  (${state.longAttempt} × ${s.longMark} = ${mk.long})`;
  const lur=allL?`تمام ${NU[built.long.length]} تفصیلی سوالات کے جوابات دیں۔`:`کوئی سے ${NU[state.longAttempt]} تفصیلی سوالات کے جوابات دیں۔`;
  QE=qEdges(s,bi,len,[]);QE.rb=built.long.map(q=>bi?rowFit(s,'Q. No. 00: '+q.en,'سوال نمبر 00۔ '+q.ur,0,100,53):100);QE.two.push(...QE.rb);GT=mkGrid(QE.two,100);g4=GT.cols;
  h+=T('margin-bottom:5pt;')+cg(g4)+ins(len,lur,GT);
  built.long.forEach((q,i)=>{const sk=screen?` data-slot="${q._key}"`:'',S=SN[q._key];
   h+=`<tr${sk} style="${zb(i)}"><td${cs(GT,0,bi?QE.rb[i]:100)} style="${cell}font-weight:${wL};">${pin(q)}${cross(q)}${S.no}: ${richHtml(q.en)}${figureHtml(q.figure,q.figureAlt)}${tg('Ch '+q.ch)}</td>`;
   if(bi)h+=`<td${cs(GT,QE.rb[i],100)} style="${uc}font-weight:${wL};">${S.ur}۔ ${richHtml(q.ur)}</td>`;
   h+='</tr>';
   if(s.ansLines)h+=ansLinesRow(answerLineCount(s.longMark),GT.sp(0,100));});
  h+='</table>';
 }
 }
 h+=dz('end');
 if(s.omr&&hasM&&omrPos==='end')h+=omrHTML(s,showKey,screen);
 if(s.infoPos==='bottom')h+=infoRowAny();
 return h;
}
/* Answer key: derived from the generated paper (built.mcq), never from stored text. */
function answerKeyRows(){return (built.mcq||[]).map((m,i)=>({no:i+1,letter:'ABCD'[m.a]||'\u2014'}));}
function answerKeyHTML(s,mode){
 const rows=answerKeyRows();if(!s.answerKey||!rows.length)return'';const pg=PAGES[s.page],per=10,trs=[];
 for(let i=0;i<rows.length;i+=per){const chunk=rows.slice(i,i+per);trs.push('<tr>'+chunk.map(r=>`<td style="border:0.75pt solid #000;padding:3pt 6pt;text-align:center;font-weight:bold;">${r.no}</td><td style="border:0.75pt solid #000;padding:3pt 6pt;text-align:center;">${r.letter}</td>`).join('')+'</tr>');}
 const brk=mode==='screen'?'':'page-break-before:always;break-before:page;';
 return `<div class="pp-answer-key" style="${brk}width:100%;box-sizing:border-box;background:#fff;${mode==='screen'?`min-height:${pg.h}pt;padding:${s.margin}pt;margin:0 0 16pt;`:''}font-family:'${esc(s.enFont)}',serif;font-size:${s.enSize}pt;color:#000;"><div style="text-align:center;font-weight:bold;font-size:${s.enSize+3}pt;margin-bottom:8pt;">Answer Key — MCQs (${esc(s.subject)}, ${esc(s.klass)}) · Paper ${esc(B().code)} / V-${String(s.seed).padStart(2,'0')}</div><table style="border-collapse:collapse;margin:0 auto;">${trs.join('')}</table></div>`;}
function paperInner(s,mode,forceBoth=false){
 const nUp=mode==='screen'&&!forceBoth&&s.copyStyle!=='stack'&&([2,4].includes(+s.nUp)?+s.nUp:1);
 if(nUp>1){
  const a4=PAGES.a4,scale=nUp===2?(a4.h/2)/a4.w:0.5,ns=Object.assign({},s,{page:'a4'});
  const mainCopy=paperInnerBody(ns,'screen',false);
  const cloneCopy=paperInnerBody(ns,'export',false);
  const wrapCell=(html,i)=>`<div class="pp-nup-cell${i>0?' pp-nup-clone':''}"${i>0?' aria-hidden="true"':''}><div class="pp-nup-inner"${i===0?' id="nupMeasure"':''} style="width:${a4.w}pt;padding:${s.margin}pt;transform:scale(${scale.toFixed(5)});">${html}</div></div>`;
  const cells=Array.from({length:nUp},(_,i)=>wrapCell(i===0?mainCopy:cloneCopy,i)).join('');
  return `<div class="pp-nup-grid nup-${nUp}">${cells}</div>`+answerKeyHTML(ns,mode);
 }
 const n=s.copyStyle==='stack'&&[2,4].includes(+s.nUp)?+s.nUp:1,body=paperInnerBody(s,mode,forceBoth);
 /* stacked style: repeat the full-width paper under a dashed cut line (clones carry no edit hooks) */
 const clone=n>1?paperInnerBody(s,'export',forceBoth):'';
 return body+('<div style="border-top:1pt dashed #888;margin:10pt 0;"></div>'+clone).repeat(n-1)+answerKeyHTML(s,mode);}
function paperInnerBody(s,mode,forceBoth=false){
 if(s.sheetMode!=='two')return paperInnerSheet(s,mode);
 const pg=PAGES[s.page],chosen=forceBoth||previewSheet==='both'?['objective','subjective']:previewSheet==='objective'?['objective']:['subjective'];
 return chosen.map((kind,i)=>{
  const part=paperInnerSheet(Object.assign({},s,{_sheetKind:kind}),mode);
  const br='';
  const brBefore=mode==='export'&&i>0?'page-break-before:always;break-before:page;':'';
  return `<div class="pp-sheet-page" data-sheet="${kind}" style="width:100%;min-height:${pg.h}pt;padding:${s.margin}pt;box-sizing:border-box;background:#fff;box-shadow:0 0 0 1px rgba(15,23,42,.08),0 1px 3px rgba(15,23,42,.1),0 18px 50px rgba(15,23,42,.12);margin:0 0 16pt;${br}${brBefore}">${part}</div>`;
 }).join('');
}
function omrHTML(s,showKey,screen){
 const n=built.mcq.length;if(!n)return'';
 const cols=clamp(parseInt(s.omrCols,10)||4,1,4),rows=Math.ceil(n/cols),FS=s.enSize,BD=`${s.borderW}pt solid #000000`;
 const base=`font-family:'${esc(s.enFont)}',serif;font-size:${FS}pt;color:#000;`;
 let h='';
 if(s.omrNewPage)h+='<br clear="all" style="mso-special-character:line-break;page-break-before:always">';
 h+=`<div class="omrwrap" ${screen?'data-omr="1"':''} style="margin:${s.omrGapT}pt 0 ${s.omrGapB}pt 0;text-align:${esc(s.omrAlign)};">`;
 if(screen)h+='<div class="omrhandle" id="omrHandle" title="Drag to another position"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 9h14M5 15h14"/></svg>Drag OMR</div>';
   const AR="font-family:Arial,Helvetica,sans-serif;color:#000;",tSz=FS+3,sSz=Math.max(11,FS),nSz=Math.max(9,FS-1),NUMP=18;
  h+=`<div style="display:inline-block;width:${s.omrWidth}%;text-align:left;">`;
  h+=`<div style="text-align:center;margin:0 0 9pt 0;${AR}line-height:1.25;"><span style="font-size:${tSz}pt;font-weight:bold;">MCQs RESPONSE PART</span><span style="font-size:${sSz}pt;"> (TO BE FILLED BY THE STUDENT)</span>`;
  if(s.omrUrdu&&urduOn(s))h+=`<span dir="rtl" lang="ur" style="font-family:'${esc(s.urFont)}','PP Urdu Fallback','Noto Nastaliq Urdu',serif;font-size:${s.urSize+1}pt;"> &nbsp;(اُمیدوار خود پُر کرے)</span>`;
  h+='</div>';
  if(s.omrRule)h+=`<table cellspacing="0" cellpadding="0" style="border-collapse:collapse;width:100%;border:${BD};margin-bottom:6pt;${AR}"><tr><td style="border:${BD};padding:${s.pad+2}pt;text-align:center;font-weight:bold;font-size:${FS-2.5}pt;">PLEASE CAREFULLY READ THE&nbsp; QUESTIONS AND FILL THE ANSWER CORRECTLY</td></tr></table>`;
  h+=`<table cellspacing="0" cellpadding="0" style="border-collapse:collapse;table-layout:fixed;width:100%;border:${BD};${AR}"><colgroup>`;
  for(let c=0;c<cols;c++){h+=`<col style="width:${(NUMP/cols).toFixed(3)}%">`;for(let k=0;k<4;k++)h+=`<col style="width:${((100-NUMP)/4/cols).toFixed(3)}%">`;}
  h+='</colgroup>';
  for(let r=0;r<rows;r++){h+='<tr>';
   for(let c=0;c<cols;c++){const idx=c*rows+r+1,sep=c?`border-left:${BD};`:'';
    h+=`<td style="${sep}border-top:0;border-bottom:0;border-right:0;padding:${s.omrPad}pt 0 ${s.omrPad}pt 3pt;font-weight:bold;font-size:${nSz}pt;vertical-align:middle;white-space:nowrap;">${idx<=n?idx+'.':''}</td>`;
    for(let k=0;k<4;k++){
     if(idx>n){h+='<td style="border:0;"></td>';continue;}
     const on=showKey&&built.mcq[idx-1].a===k,bb=bubblePNG('ABCD'[k],s.bubSize,on);
     h+=`<td style="border:0;padding:${s.omrPad}pt 0;text-align:center;vertical-align:middle;line-height:0;font-size:0;"><img src="${bb.url}" width="${bb.px}" height="${bb.px}" style="width:${s.bubSize}pt;height:${s.bubSize}pt;display:inline-block;" alt="${'ABCD'[k]}"></td>`;}}
   h+='</tr>';}
  h+='</table></div></div>';
 return h;
}
function wordHtmlDoc(s){const pg=PAGES[s.page];
 return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta http-equiv="Content-Type" content="text/html; charset=utf-8"><title>${esc(s.title)}</title>
<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->
<style>@page Section1{size:${pg.w}pt ${pg.h}pt;margin:${s.margin}pt;}div.Section1{page:Section1;}body{font-family:'${esc(s.enFont)}',serif;font-size:${s.enSize}pt;}table{border-collapse:collapse;}p,div{margin:0;}</style>
</head><body><div class="Section1">${paperInner(s,'export',true)}</div></body></html>`;}


;
/* === dev/src/app/app-docx.js === */
"use strict";
/* ══════════ ZIP + DOCX ══════════ */
const CRCT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
function crc32(u8){let c=0xFFFFFFFF;for(let i=0;i<u8.length;i++)c=CRCT[(c^u8[i])&0xFF]^(c>>>8);return(c^0xFFFFFFFF)>>>0;}
const ENC=new TextEncoder();
function zipStore(files){
 const parts=[],central=[];let offset=0;
 const u16=v=>[v&255,(v>>8)&255],u32=v=>[v&255,(v>>8)&255,(v>>16)&255,(v>>>24)&255];
 files.forEach(f=>{const name=ENC.encode(f.name),data=typeof f.data==='string'?ENC.encode(f.data):f.data,crc=crc32(data),pay=f.z||data,meth=f.z?8:0;
  const lh=new Uint8Array([].concat(u32(0x04034b50),u16(20),u16(0x0800),u16(meth),u16(0),u16(0x21),u32(crc),u32(pay.length),u32(data.length),u16(name.length),u16(0)));
  parts.push(lh,name,pay);central.push({name,crc,size:data.length,csize:pay.length,meth,offset});offset+=lh.length+name.length+pay.length;});
 const cdStart=offset,cd=[];
 central.forEach(c=>{cd.push(new Uint8Array([].concat(u32(0x02014b50),u16(20),u16(20),u16(0x0800),u16(c.meth),u16(0),u16(0x21),u32(c.crc),u32(c.csize),u32(c.size),u16(c.name.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(c.offset))),c.name);});
 const cdSize=cd.reduce((a,b)=>a+b.length,0);
 const eo=new Uint8Array([].concat(u32(0x06054b50),u16(0),u16(0),u16(central.length),u16(central.length),u32(cdSize),u32(cdStart),u16(0)));
 const all=parts.concat(cd,[eo]),total=all.reduce((a,b)=>a+b.length,0),out=new Uint8Array(total);let p=0;
 all.forEach(b=>{out.set(b,p);p+=b.length;});return out;
}
async function deflateRaw(u8){const cs=new CompressionStream('deflate-raw'),w=cs.writable.getWriter();w.write(u8);w.close();return new Uint8Array(await new Response(cs.readable).arrayBuffer());}
async function zipPack(files){if(typeof CompressionStream==='undefined')return zipStore(files);
 try{const out=[];for(const f of files){const data=typeof f.data==='string'?ENC.encode(f.data):f.data;let z=null;if(data.length>=200){z=await deflateRaw(data);if(z.length>=data.length)z=null;}out.push({name:f.name,data,z});}return zipStore(out);}
 catch(e){console.warn('deflate unavailable, storing uncompressed',e);return zipStore(files);}}
const X=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const tw=pt=>Math.round(pt*20),emu=pt=>Math.round(pt*12700);
const FIGURE_CACHE=new Map(),MATH_CACHE=new Map();let figureDrawingId=200000,mathDrawingId=400000;
function mathKey(t){return(t.display?'D|':'I|')+t.tex;}
function richTokenRuns(t,o){
 o=o||{};if(t.type==='br')return o.ur?'<w:r><w:rPr><w:rtl/><w:lang w:bidi="ur-PK"/></w:rPr><w:br/></w:r>':'<w:r><w:br/></w:r>';
 if(t.type==='isotope')return run(t.mass,Object.assign({},o,{sup:true}))+run(t.atomic,Object.assign({},o,{sub:true}))+run(t.element,o);
 if(t.type==='math')return mathImageRun(t,o);
 return run(t.text,Object.assign({},o,{b:!!o.b||!!t.b,i:!!o.i||!!t.i,sup:!!t.sup,sub:!!t.sub}));
}
function richRuns(value,o){o=o||{};return inlineTokens(value).map(t=>richTokenRuns(t,o)).join('')||run('',o);}
function richTxtP(value,o){
 o=o||{};const tokens=inlineTokens(value);if(!tokens.some(t=>t.type==='math'&&t.display))return para(tokens.map(t=>richTokenRuns(t,o)).join('')||run('',o),o);
 const parts=[];let inline='';
 tokens.forEach(t=>{if(t.type==='math'&&t.display){if(inline){parts.push(para(inline,o));inline='';}parts.push(para(mathImageRun(t,o),{ur:!!o.ur,align:'center',after:2,lh:1.1}));}else inline+=richTokenRuns(t,o);});
 if(inline||!parts.length)parts.push(para(inline||run('',o),o));return parts.join('');
}
function mathImageRun(token,o){
 const item=MATH_CACHE.get(mathKey(token));if(!item)throw new Error('Math formula is not prepared for Word export: '+token.tex);
 o=o||{};const size=Math.max(2,Number(o.sz||(o.ur?state.urSize:state.enSize))||11),scale=size/item.baseSize;
 let w=item.widthPt*scale,h=item.heightPt*scale;const max=(token.display?440:280)*_nupScale;if(w>max){const k=max/w;w*=k;h*=k;}
 const mm=addMedia(item.bytes,'png'),id=mathDrawingId++;
 return imgXml(mm,emu(w),emu(h),id,'Mathematical formula','LaTeX formula: '+token.tex);
}
async function mathSvgToPng(svg,tex,display){
 if(!svg)throw new Error('MathJax did not produce an SVG for: '+tex);
 const view=String(svg.getAttribute('viewBox')||'').trim().split(/[ ,]+/).map(Number);
 if(view.length!==4||!Number.isFinite(view[2])||!Number.isFinite(view[3])||view[2]<=0||view[3]<=0)throw new Error('MathJax returned invalid formula dimensions: '+tex);
 const baseSize=Math.max(5,Number(state.enSize)||11),widthPt=Math.max(2,view[2]/1000*baseSize),heightPt=Math.max(2,view[3]/1000*baseSize);
 const pxW=Math.max(1,Math.min(2400,Math.ceil(widthPt*96/72*2.5))),pxH=Math.max(1,Math.min(1200,Math.ceil(heightPt*96/72*2.5)));
 const copy=svg.cloneNode(true);copy.setAttribute('xmlns','http://www.w3.org/2000/svg');copy.setAttribute('xmlns:xlink','http://www.w3.org/1999/xlink');copy.setAttribute('color','#000');copy.setAttribute('width',pxW+'px');copy.setAttribute('height',pxH+'px');copy.setAttribute('style','color:#000;');
 const blob=new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml;charset=utf-8'}),url=URL.createObjectURL(blob);
 try{const im=await imageFromUrl(url),cv=document.createElement('canvas');cv.width=pxW;cv.height=pxH;const ctx=cv.getContext('2d');if(!ctx)throw new Error('Canvas is unavailable to convert LaTeX for Word export');ctx.clearRect(0,0,pxW,pxH);ctx.drawImage(im,0,0,pxW,pxH);return{bytes:figureBytes(cv.toDataURL('image/png')),widthPt,heightPt,baseSize,display};}
 finally{URL.revokeObjectURL(url);}
}
async function preloadMathAssets(){
 const formulas=new Map(),add=value=>{inlineTokens(value).forEach(t=>{if(t.type==='math')formulas.set(mathKey(t),t);});},addQ=q=>{if(!q)return;add(q.en);add(q.ur);(q.o||[]).forEach(v=>{if(Array.isArray(v)){add(v[0]);add(v[1]);}});};
 (built.mcq||[]).forEach(addQ);(built.short||[]).forEach(p=>(p.items||[]).forEach(addQ));(built.long||[]).forEach(q=>q.parts&&q.parts.length?q.parts.forEach(addQ):addQ(q));
 if(!formulas.size)return;
 const mj=await ensureMathJax();
 for(const [key,t] of formulas){if(MATH_CACHE.has(key))continue;let node;try{node=await mj.tex2svgPromise(t.tex,{display:!!t.display});}catch(e){throw new Error('Could not render LaTeX formula "'+t.tex+'": '+(e.message||e));}
  MATH_CACHE.set(key,await mathSvgToPng(node&&node.querySelector&&node.querySelector('svg'),t.tex,t.display));}
}
function figureBytes(data){const bin=atob(data.split(',')[1]),bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);return bytes;}
function imageFromUrl(url){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(new Error('Image could not be decoded'));im.src=url;});}
function validateSvgFigure(source,ref){
 if(source.length>2e6)throw new Error('SVG figure is too large: '+ref);
 const unsafe=/<\s*(?:script|foreignObject|iframe|object|embed)\b|<\s*!\s*(?:DOCTYPE|ENTITY)\b|<\?xml-stylesheet|\son[a-z]+\s*=|\b(?:href|xlink:href)\s*=\s*([\"'])\s*(?:https?:|\/\/|data:|javascript:)|url\(\s*[\"']?\s*(?:https?:|\/\/|data:|javascript:)|@import\b/i;
 if(unsafe.test(source))throw new Error('SVG figure must be self-contained and contain no scripts or external resources: '+ref);
 return source;
}
async function preloadFigureAssets(){
 const refs=new Set(),add=q=>{if(!q)return;if(q.figure)refs.add(cleanFigureRef(q.figure));(q.of||[]).forEach(x=>{if(x)refs.add(cleanFigureRef(x));});};
 built.mcq.forEach(add);built.short.forEach(p=>p.items.forEach(add));built.long.forEach(q=>q.parts&&q.parts.length?q.parts.forEach(add):add(q));refs.delete('');
 for(const ref of refs){if(FIGURE_CACHE.has(ref))continue;const response=await fetch(ref,{cache:'no-cache'});if(!response.ok)throw new Error('Figure file not found: '+ref);const blob=await response.blob(),ext=ref.split('.').pop().toLowerCase();let bytes,width,height;
  if(ext==='png'){bytes=new Uint8Array(await blob.arrayBuffer());if(bytes.length<24||bytes[0]!==137||bytes[1]!==80||bytes[2]!==78||bytes[3]!==71)throw new Error('Invalid PNG figure: '+ref);width=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(16);height=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(20);}
  else{const svg=validateSvgFigure(await blob.text(),ref),safeBlob=new Blob([svg],{type:'image/svg+xml'}),url=URL.createObjectURL(safeBlob);try{const im=await imageFromUrl(url),ratio=(im.naturalWidth||300)/(im.naturalHeight||150);width=Math.min(1600,Math.max(240,im.naturalWidth||600));height=Math.max(1,Math.round(width/ratio));if(height>1600){height=1600;width=Math.round(height*ratio);}const cv=document.createElement('canvas');cv.width=width;cv.height=height;const ctx=cv.getContext('2d');if(!ctx)throw new Error('Canvas is unavailable for SVG conversion');ctx.drawImage(im,0,0,width,height);bytes=figureBytes(cv.toDataURL('image/png'));}finally{URL.revokeObjectURL(url);}}
  if(!width||!height)throw new Error('Figure has invalid dimensions: '+ref);FIGURE_CACHE.set(ref,{bytes,width,height});
 }
}
function figureParagraph(ref,alt,maxWidth){const key=cleanFigureRef(ref);if(!key)return'';const item=FIGURE_CACHE.get(key);if(!item)throw new Error('Figure was not prepared for DOCX export: '+key);const maxW=(maxWidth||190)*_nupScale,maxH=130*_nupScale;let w=Math.min(maxW,item.width*0.75*_nupScale),h=w*item.height/item.width;if(h>maxH){h=maxH;w=h*item.width/item.height;}const mediaItem=addMedia(item.bytes,'png'),id=figureDrawingId++;return para(imgXml(mediaItem,emu(w),emu(h),id,alt||key.split('/').pop(),alt||key.split('/').pop()),{align:'center',exact:h+2,after:2*_nupScale});}
let media=[],rid=2,mediaMap=new Map(); /* rId1/rId2 belong to styles & settings, so images start at rId3 */
function addMedia(bytes,ext){if(mediaMap.has(bytes))return mediaMap.get(bytes);rid++;const n='image'+rid+'.'+ext,r={rid:'rId'+rid,href:'media/'+n,name:'word/media/'+n,data:bytes};media.push(r);mediaMap.set(bytes,r);return r;} /* the relationship list reads rid/href from these records */
function imgXml(m,cx,cy,id,name,descr=""){return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="${id}" name="${X(name)}"${descr?` descr="${X(descr)}"`:""}/><wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="${X(name)}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${m.rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;}
function run(t,o){o=o||{};const f=o.font||(o.ur?state.urFont:state.enFont),base=o.sz||(o.ur?state.urSize:state.enSize),scale=(o.sup||o.sub)?0.72:1,sz=Math.max(2,Math.round(base*scale*2));
 let p='<w:rPr>'+`<w:rFonts w:ascii="${X(f)}" w:hAnsi="${X(f)}" w:cs="${X(f)}" w:eastAsia="${X(f)}"/>`;
 if(o.b)p+='<w:b/><w:bCs/>';if(o.i)p+='<w:i/><w:iCs/>';if(o.sup||o.sub)p+=`<w:vertAlign w:val="${o.sup?'superscript':'subscript'}"/>`;p+=`<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/>`;if(o.ur)p+='<w:rtl/><w:lang w:bidi="ur-PK"/>';p+='</w:rPr>';
 return `<w:r>${p}<w:t xml:space="preserve">${X(t)}</w:t></w:r>`;}
function para(inner,o){o=o||{};const src=inner||'';
 const nRun=(src.match(/<w:r>/g)||[]).length,nRtl=(src.match(/<w:rtl\/>/g)||[]).length;
 if(nRun>0&&nRtl===nRun)o=Object.assign({},o,{bidi:true}); /* Urdu-only paragraph = right-to-left */
 /* Line height: the preview uses CSS line-height (a multiple of the font SIZE). Word's "auto" multiplies the font's own
    built-in line height instead (about 1.15 for Times, about 2 for Nastaliq) which adds visible extra space, so every
    paragraph gets an EXACT height computed the same way as the preview. Images are never clipped. */
 let line;
 if(o.exact!=null)line=o.exact;
 else{const lh=o.lh||state.lineH;line=0;
  for(const m of src.matchAll(/<w:r>(?:(?!<\/w:r>)[\s\S])*<\/w:r>/g)){const r=m[0],ex=r.match(/<wp:extent cx="\d+" cy="(\d+)"/),sz=r.match(/<w:sz w:val="(\d+)"/);
   if(ex)line=Math.max(line,ex[1]/12700+1);else if(sz)line=Math.max(line,sz[1]/2*(r.includes('<w:rtl/>')?Math.max(lh+.35,1.5):lh));}
  if(!line)line=state.enSize*lh;}
 line=Math.max(1,line);
 /* Word/OnlyOffice read jc left/right inside a right-to-left paragraph as start/end, so bidi paragraphs carry no jc. Order: bidi, spacing, jc, rPr. */
 let p='<w:pPr>'+(o.bidi?'<w:bidi/>':'')+`<w:spacing w:before="${o.before?tw(o.before):0}" w:after="${o.after?tw(o.after):0}" w:line="${Math.round(line*20)}" w:lineRule="exact"/>`;
 const jc=o.bidi?(o.align==='center'?'center':''):(o.align||'left');if(jc)p+=`<w:jc w:val="${jc}"/>`;
 if(!src)p+='<w:rPr><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr>';
 p+='</w:pPr>';return `<w:p>${p}${src}</w:p>`;}
function txtP(t,o){return para(run(t,o),o);}
function outerBorders(sz){const e=k=>`<w:${k} w:val="single" w:sz="${sz}" w:space="0" w:color="000000"/>`;return `<w:tblBorders>${e('top')}${e('left')}${e('bottom')}${e('right')}<w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders>`;}
function borders(on,sz){if(!on)return '<w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders>';
 const e=k=>`<w:${k} w:val="single" w:sz="${sz}" w:space="0" w:color="000000"/>`;
 return `<w:tblBorders>${e('top')}${e('left')}${e('bottom')}${e('right')}${e('insideH')}${e('insideV')}</w:tblBorders>`;}
function tbl(grid,rows,o){o=o||{};const total=grid.reduce((a,b)=>a+b,0),sz=Math.max(2,Math.round(state.borderW*8)),m=tw(o.pad!=null?o.pad:state.pad),mh=m+Math.round(30*_nupScale);
 let p='<w:tblPr>'+`<w:tblW w:w="${total}" w:type="dxa"/><w:jc w:val="${o.align||'left'}"/>`+(o.outer?outerBorders(sz):borders(o.borders!==false,sz));
 p+=`<w:tblCellMar><w:top w:w="${m}" w:type="dxa"/><w:left w:w="${mh}" w:type="dxa"/><w:bottom w:w="${m}" w:type="dxa"/><w:right w:w="${mh}" w:type="dxa"/></w:tblCellMar><w:tblLayout w:type="fixed"/></w:tblPr>`;
 p+='<w:tblGrid>'+grid.map(w=>`<w:gridCol w:w="${Math.max(1,w)}"/>`).join('')+'</w:tblGrid>';
 return `<w:tbl>${p}${rows.join('')}</w:tbl>`;}
function tc(content,o){o=o||{};let p='<w:tcPr>'+`<w:tcW w:w="${Math.max(1,o.w||1000)}" w:type="dxa"/>`;
 if(o.span&&o.span>1)p+=`<w:gridSpan w:val="${o.span}"/>`;
 p+=`<w:vAlign w:val="${o.valign||'top'}"/>`;
 if(o.shd)p+=`<w:shd w:val="clear" w:color="auto" w:fill="${o.shd}"/>`;
 if(o.bd){const z=Math.max(2,Math.round((o.bdz||state.borderW)*8)),st=o.bdStyle||'single',col=o.bdColor||'000000',e=(k,on)=>on?`<w:${k} w:val="${on===true?st:on}" w:sz="${on===true?z:6}" w:space="0" w:color="${on===true?col:'888888'}"/>`:`<w:${k} w:val="nil"/>`;p+=`<w:tcBorders>${e('top',o.bd.t)}${e('left',o.bd.l)}${e('bottom',o.bd.b)}${e('right',o.bd.r)}</w:tcBorders>`;}
 if(o.noBorder)p+='<w:tcBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/></w:tcBorders>';
 if(o.mar)p+=`<w:tcMar><w:top w:w="${Math.max(0,o.mar.t||0)}" w:type="dxa"/><w:left w:w="${Math.max(0,o.mar.l||0)}" w:type="dxa"/><w:bottom w:w="${Math.max(0,o.mar.b||0)}" w:type="dxa"/><w:right w:w="${Math.max(0,o.mar.r||0)}" w:type="dxa"/></w:tcMar>`;
 p+='</w:tcPr>';let body=content||'';
 if(!body)body=para('',{exact:1});else if(/<\/w:tbl>$/.test(body))body+=para('',{exact:1});
 return `<w:tc>${p}${body}</w:tc>`;}
function tr(cells,o){const h=o&&o.height?`<w:trHeight w:val="${Math.max(1,Math.round(o.height))}" w:hRule="${o.hRule||'atLeast'}"/>`:'';return `<w:tr><w:trPr><w:cantSplit/>${h}</w:trPr>${cells.join('')}</w:tr>`;}
function pageBreak(){return '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr><w:r><w:br w:type="page"/></w:r></w:p>';}
function answerKeyDocxXml(){
 const rows=answerKeyRows();if(!state.answerKey||!rows.length)return'';
 const pg=PAGES[state.page],CW=tw(pg.w)-2*tw(state.margin),per=10,cw=Math.floor(CW/(per*2)),grid=Array(per*2).fill(cw),trs=[];
 for(let i=0;i<rows.length;i+=per){const chunk=rows.slice(i,i+per),cells=[];
  chunk.forEach(r=>{cells.push(tc(txtP(String(r.no),{b:true,align:'center'}),{w:cw}),tc(txtP(r.letter,{align:'center'}),{w:cw}));});
  for(let k=chunk.length;k<per;k++)cells.push(tc('',{w:cw,noBorder:true}),tc('',{w:cw,noBorder:true}));
  trs.push(tr(cells));}
 return pageBreak()+txtP('Answer Key — MCQs ('+state.subject+', '+state.klass+') · Paper '+B().code+' / V-'+String(state.seed).padStart(2,'0')+(state._set?' · Set '+state._set:''),{b:true,align:'center',after:8})+tbl(grid,trs,{pad:2})+para('',{exact:1});}
function withAnswerKey(files){
 const k=answerKeyDocxXml();if(!k)return files;
 return files.map(f=>{if(f.name!=='word/document.xml')return f;const i=f.data.lastIndexOf('<w:sectPr');if(i<0)throw new Error('Missing Word section properties');return{name:f.name,data:f.data.slice(0,i)+k+f.data.slice(i)};});}
/* v50.5: paper versions. Same questions and marks; the order of MCQs and of their options differs per set. */
let _keepMedia=false,_nupScale=1,_drawingSeq=0;
const SET_LETTERS='ABCD';
function versionCount(){const n=+state.versions;return n>=2&&n<=4?n:1;}
function permuteVersion(b,k){
 if(!k)return b;
 const r=rng((Number(state.seed)||1)*7919+k*104729),shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 const fixed=m=>m.o.some(o=>/\b(all|none|both|neither|above|below)\b|\b[a-d]\s*(and|&|,)\s*[a-d]\b/i.test(o[0]||''))||m.o.every(o=>/^\s*[-+]?[\d.,\/\s^²³√π]+\s*[a-zA-Z%°]{0,4}\s*$/.test(o[0]||''));
 const mcq=shuf(b.mcq).map(m=>{
  if(!m||!m.o||m.o.length<2||/^na/.test(m.id||'')||fixed(m))return m;
  const perm=shuf(m.o.map((_,i)=>i)),pick=arr=>Array.isArray(arr)?perm.map(i=>arr[i]):arr;
  return Object.assign({},m,{o:pick(m.o),of:pick(m.of),oa:pick(m.oa),a:m.a>=0?perm.indexOf(m.a):m.a});});
 return Object.assign({},b,{mcq});}
function bodyParts(files){const doc=files.find(x=>x.name==='word/document.xml').data,m=doc.match(/<w:body>([\s\S]*?)(<w:sectPr[\s\S]*?<\/w:sectPr>)<\/w:body>/);if(!m)throw new Error('Could not read a paper version');return{doc,inner:m[1],sect:m[2]};}
function buildDocxVersions(){
 const n=versionCount(),saved=built,inners=[],keys=[];let last=null,sect='';
 try{for(let k=0;k<n;k++){
   built=permuteVersion(saved,k);state._set=SET_LETTERS[k];_keepMedia=k>0;
   const files=buildDocxCore(true),p=bodyParts(files);inners.push(p.inner);sect=p.sect;keys.push(answerKeyDocxXml());last={files,doc:p.doc};}
 }finally{built=saved;delete state._set;_keepMedia=false;}
 const merged=last.doc.replace(/<w:body>[\s\S]*<\/w:body>/,()=>`<w:body>${inners.join(pageBreak())}${keys.join('')}${sect}</w:body>`);
 return last.files.map(x=>x.name==='word/document.xml'?{name:x.name,data:merged}:x);}
function buildDocx(raw){
 const files=versionCount()>1?buildDocxVersions():withAnswerKey(buildDocxCore(true));return raw?files:zipStore(files);}
function scaledDocxState(base,scale){
 const sc=v=>Math.max(0.5,+(Number(v)*scale).toFixed(3));
 return Object.assign({},base,{
  page:'a4',
  enSize:Math.max(2,+(Number(base.enSize)*scale).toFixed(2)),
  urSize:Math.max(2,+(Number(base.urSize)*scale).toFixed(2)),
  pad:Math.max(0.5,sc(base.pad)),
  omrPad:Math.max(0.5,sc(base.omrPad)),
  omrGapT:+(Number(base.omrGapT)*scale).toFixed(2),
  omrGapB:+(Number(base.omrGapB)*scale).toFixed(2),
  bubSize:Math.max(4,sc(base.bubSize)),
  logoH:Math.max(8,sc(base.logoH)),
  borderW:Math.max(0.25,+(Number(base.borderW)*scale).toFixed(2)),
  margin:Math.max(6,Math.round(Number(base.margin)*scale)),
  omrNewPage:false,
  nUp:1
 });
}
function buildDocxNup(raw,nUp){
 const a4=PAGES.a4,is2=nUp===2;
 const W=tw(is2?a4.h:a4.w),H=tw(is2?a4.w:a4.h),scale=is2?(a4.h/2)/a4.w:0.5;
 const halfW=Math.floor(W/2),rightW=W-halfW,safeH=Math.max(1000,H-60),halfH=Math.floor(safeH/2);
 const savedState=state,savedScale=_nupScale,savedKeep=_keepMedia;
 if(!savedKeep){media=[];rid=2;mediaMap=new Map();}
 const sheetKinds=savedState.sheetMode==='two'?['objective','subjective']:['single'];
 const pagesXml=[];
 const buildCell=kind=>{
  const st=scaledDocxState(savedState,scale);
  state=st;_nupScale=scale;_keepMedia=true;_drawingSeq+=10000;
  try{
   const f=buildDocxSheet(true,kind,true,halfW-2*tw(st.margin));
   return bodyParts(f).inner;
  }finally{state=savedState;_nupScale=savedScale;}
 };
 try{
  const scMargin=tw(scaledDocxState(savedState,scale).margin);
  const mar={t:scMargin,b:scMargin,l:scMargin,r:scMargin};
  for(const kind of sheetKinds){
   const cellXmls=Array.from({length:nUp},()=>buildCell(kind));
   let gridTbl='';
   if(is2){
    gridTbl=tbl([halfW,rightW],[tr([
     tc(cellXmls[0],{w:halfW,bd:{t:false,l:false,b:false,r:'dashed'},mar}),
     tc(cellXmls[1],{w:rightW,noBorder:true,mar})
    ],{height:safeH})],{borders:false,pad:0});
   }else{
    gridTbl=tbl([halfW,rightW],[
     tr([
      tc(cellXmls[0],{w:halfW,bd:{t:false,l:false,b:'dashed',r:'dashed'},mar}),
      tc(cellXmls[1],{w:rightW,bd:{t:false,l:false,b:'dashed',r:false},mar})
     ],{height:halfH}),
     tr([
      tc(cellXmls[2],{w:halfW,bd:{t:false,l:false,b:false,r:'dashed'},mar}),
      tc(cellXmls[3],{w:rightW,noBorder:true,mar})
     ],{height:safeH-halfH})
    ],{borders:false,pad:0});
   }
   pagesXml.push(gridTbl+para('',{exact:1}));
  }
 }finally{state=savedState;_nupScale=savedScale;_keepMedia=savedKeep;}
 return docxPackage(pagesXml.join(pageBreak()),savedState,W,H,0,raw);
}
/* Full-size copies one under another, separated by a dashed cut line; each sheet starts on a new page. */
function buildDocxStack(raw,n){
 const saved=state,savedKeep=_keepMedia,pg=PAGES[saved.page];
 if(!savedKeep){media=[];rid=2;mediaMap=new Map();}
 const cut='<w:p><w:pPr><w:pBdr><w:bottom w:val="dashed" w:sz="6" w:space="1" w:color="808080"/></w:pBdr><w:spacing w:before="0" w:after="160" w:line="160" w:lineRule="exact"/></w:pPr></w:p>';
 const pages=[];
 try{
  for(const kind of saved.sheetMode==='two'?['objective','subjective']:['single']){
   const copies=[];
   for(let i=0;i<n;i++){state=Object.assign({},saved,{omrNewPage:false});_keepMedia=true;_drawingSeq+=10000;copies.push(bodyParts(buildDocxSheet(true,kind,true)).inner);}
   pages.push(copies.join(cut));
  }
 }finally{state=saved;_keepMedia=savedKeep;}
 return docxPackage(pages.join(pageBreak()),saved,tw(pg.w),tw(pg.h),tw(saved.margin),raw);
}
function buildDocxCore(raw){
 const nUp=[2,4].includes(+state.nUp)?+state.nUp:1;
 if(nUp>1)return state.copyStyle==='stack'?buildDocxStack(raw,nUp):buildDocxNup(raw,nUp);
 if(state.sheetMode!=='two')return buildDocxSheet(raw,'single');
 const objective=buildDocxSheet(true,'objective'),subjective=buildDocxSheet(true,'subjective',true);
 const get=f=>objective.find(x=>x.name===f).data,doc=get('word/document.xml');
 const bodyRe=/<w:body>([\s\S]*?)<w:sectPr[\s\S]*?<\/w:sectPr><\/w:body>/;
 const a=doc.match(bodyRe),b=subjective.find(x=>x.name==='word/document.xml').data.match(bodyRe);
 if(!a||!b)throw new Error('Could not merge the two paper sheets');
 const sect=a[0].match(/<w:sectPr[\s\S]*?<\/w:sectPr>/);if(!sect)throw new Error('Missing Word section properties');
 const merged=doc.replace(bodyRe,`<w:body>${a[1]}${pageBreak()}${b[1]}${sect[0]}</w:body>`);
 const files=subjective.map(x=>x.name==='word/document.xml'?{name:x.name,data:merged}:x);
 return raw?files:zipStore(files);
}
function buildDocxSheet(raw,sheetKind,keepMedia=false,overrideCW=0){
 if(!keepMedia&&!_keepMedia){media=[];rid=2;mediaMap=new Map();}
 const s=Object.assign({},state,{_sheetKind:sheetKind}),bi=urduOn(s),allMarks=plan.marks,sc=_nupScale;
 const mk=sheetKind==='objective'?{mcq:allMarks.mcq,short:0,long:0,total:allMarks.mcq}:sheetKind==='subjective'?{mcq:0,short:allMarks.short,long:allMarks.long,total:allMarks.short+allMarks.long}:allMarks,pg=PAGES[s.page],SN=serials();
 const W=tw(pg.w),H=tw(pg.h),M=tw(s.margin),CW=overrideCW>0?overrideCW:(W-2*M);
 if(overrideCW>0)s._cwPt=CW/20;
 const hasM=sheetKind!=='subjective'&&built.mcq.length>0,hasS=sheetKind!=='objective'&&built.short.some(p=>p.items.length>0),hasL=sheetKind!=='objective'&&built.long.length>0,PR=['I','II','III'],PU=['اول','دوم','سوم'];let partNo=0;
 const ansLinesDocx=(count,grid,labels)=>{
  if(!s.ansLines||count<1)return'';
  const span=grid.length,wTotal=grid.reduce((a,b)=>a+b,0),innerW=Math.max(200,wTotal-tw(s.pad*2+4*sc));
  const linePt=Math.max(7,Math.round(s.enSize*1.55));
  const total=Array.isArray(labels)&&labels.length?labels.reduce((a,x)=>a+x.n,0):count;
  const lineRows=Array.from({length:total},(_,idx)=>{
   let lbl='';if(Array.isArray(labels)&&labels.length){let off=0;for(const it of labels){if(idx===off){lbl=`(${it.label}) `;break;}off+=it.n;}}
   return tr([tc(para(lbl?run(lbl,{sz:Math.max(3,s.enSize-3*sc),b:true}):'',{exact:Math.max(5,linePt-2*sc)}),{w:innerW,bd:{t:false,l:false,r:false,b:true},bdz:Math.max(0.25,0.5*sc)})]);
  });
  return tr([tc(tbl([innerW],lineRows,{borders:false,pad:Math.max(0.5,1*sc)}),{w:wTotal,span})]);
 };
 const omrPos=sheetKind==='single'?s.omrPos:(s.omrPos==='front'?'front':'end');
 const mcqEn=`Q. No. 1: Choose the Best option and fill the Bubble.  (${built.mcq.length} × ${s.mcqMark} = ${mk.mcq})`;
 let QE=qEdges(s,bi,mcqEn,(built.mcq||[]).map(m=>[m.en,m.ur]),'mcq'),GM=mkGrid(QE.mcq,CW,true),GT=mkGrid(QE.two,CW,true),grid6=GM.cols,grid4=GT.cols;
 const CWX=(G,a,b)=>{const n=G.sp(a,b),o={w:G.w(a,b)};if(n>1)o.span=n;return o;},VA='top',SA='top';
 const shd=s.shade?'E9E4D6':null,zeb=i=>s.zebra&&i%2===1?'F7F4EA':null;
 const Bx=[];const push=x=>Bx.push(x),spacer=pt=>push(para('',{exact:Math.max(1,(pt||4)*sc)}));
 if(s.footer){push(txtP(`Paper ${B().code}-${s.alp?'ALP':'FULL'} / V-${String(s.seed).padStart(2,'0')}${s._set?' / Set '+s._set:''}${sheetKind==='single'?'':` / ${sheetKind==='objective'?'Objective':'Subjective'}`}  ·  ${plan.sch.name}  ·  Examiner: ____________________`,{align:'center',sz:Math.max(2.5,s.enSize-2*sc)}));spacer(4);}
 const titleRuns=()=>{let r='';
  if(s.institute.trim())r+=para(run(s.institute,{b:s.bHeader,sz:s.enSize+5*sc}),{align:'center',after:1*sc,lh:1.1});
  r+=para(run(s.title+(s._set?' — Set '+s._set:''),{b:s.bHeader,sz:s.enSize+1*sc}),{align:'center',after:1*sc,lh:1.1});
  if(bi)r+=para(run((s.subjectUr?s.subjectUr+' — ':'')+(B().classUr||''),{ur:true,b:s.bHeader,sz:s.urSize+1*sc}),{bidi:true,align:'center',after:2*sc,lh:1.5});
  return r;};
 const logoTitle=W=>{
  if(s.logo&&logoPNG){const m=addMedia(logoPNG.bytes,'png'),cy=emu(s.logoH),cx=Math.round(cy*(logoPNG.ratio||1));
   const ip=para(imgXml(m,cx,cy,900+_drawingSeq,'Institute logo'),{align:'center',after:3*sc,lh:1});
   if(s.logoPos==='center')return ip+titleRuns();
   const lw=Math.round(cx/635)+Math.round(240*sc),tw2=W-lw;if(tw2<W*.45)return ip+titleRuns();
   const lc=tc(ip,{w:lw,valign:'center',noBorder:true}),tcell=tc(titleRuns(),{w:tw2,valign:'center',noBorder:true});
   return tbl([lw,tw2],[tr(s.logoPos==='left'?[lc,tcell]:[tcell,lc])],{borders:false,pad:0});}
  return titleRuns();};
 const HS=s.hdrStyle||'classic',metaT=['Class: '+s.klass,'Subject: '+s.subject,'Total Marks: '+mk.total,'Time: '+paperDuration(s,sheetKind)];
 {const a=Math.round(CW*.22),b2=Math.round(CW*.38),c=Math.round(CW*.20),d=CW-a-b2-c,g=[a,b2,c,d],ruleZ=Math.max(1.5,s.borderW*2);
  if(HS==='banner'){
   push(tbl(g,[tr([tc(logoTitle(CW-Math.round((s.pad+4)*40)),{w:CW,span:4,shd:shd})]),tr(metaT.map((t,i)=>tc(txtP(t,{b:s.bHeader,align:'center'}),{w:g[i],valign:VA})))],{borders:!s.hideLines,pad:s.pad+1}));
  }else if(HS==='ruled'){
   push(logoTitle(CW));spacer(4);
   push(tbl(g,[tr(metaT.map((t,i)=>tc(txtP(t,{b:s.bHeader,align:['left','center','center','right'][i]}),{w:g[i],valign:VA,bd:{t:!s.hideLines,b:!s.hideLines,l:false,r:false},bdz:ruleZ})))],{borders:false,pad:s.pad+1}));
  }else if(HS==='split'){
   const w1=Math.round(CW*.28),w3=w1,w2=CW-w1-w3,bdc={t:false,b:!s.hideLines,l:false,r:false},z={bdz:ruleZ,valign:VA};
   push(tbl([w1,w2,w3],[tr([tc(txtP(metaT[0],{b:s.bHeader})+txtP(metaT[1],{b:s.bHeader}),Object.assign({w:w1,bd:bdc},z)),tc(logoTitle(w2-Math.round((s.pad+4)*40)),Object.assign({w:w2,bd:bdc},z)),tc(txtP(metaT[3],{b:s.bHeader,align:'right'})+txtP(metaT[2],{b:s.bHeader,align:'right'}),Object.assign({w:w3,bd:bdc},z))])],{borders:false,pad:s.pad+1}));
  }else if(HS==='centered'){
   push(logoTitle(CW));spacer(3);push(tbl([CW/4,CW/4,CW/4,CW-CW*3/4],[tr(metaT.map((t,i)=>tc(txtP(t,{b:s.bHeader,align:'center'}),{w:CW/4,bd:{t:!s.hideLines,b:!s.hideLines,l:!s.hideLines,r:!s.hideLines},valign:VA})))],{borders:!s.hideLines,pad:s.pad+1}));
  }else if(HS==='minimal'){
   push(logoTitle(CW));spacer(2);push(txtP(metaT.join('   ·   '),{align:'center',sz:s.enSize-1}));spacer(4);
  }else if(HS==='boxed'){
   push(tbl([CW],[tr([tc(logoTitle(CW-Math.round((s.pad+4)*40)),{w:CW,bd:{t:!s.hideLines,l:!s.hideLines,b:!s.hideLines,r:!s.hideLines},pad:s.pad+4})])],{borders:!s.hideLines,pad:s.pad+2}));spacer(3);push(tbl(g,[tr(metaT.map((t,i)=>tc(txtP(t,{b:s.bHeader,align:'center'}),{w:g[i],valign:VA})))],{borders:!s.hideLines,pad:s.pad+1}));
  }else if(HS==='academy'){
   push(tbl([CW],[tr([tc(logoTitle(CW-Math.round((s.pad+4)*40)),{w:CW,bd:{t:!s.hideLines,b:!s.hideLines,l:false,r:false},pad:s.pad+2})])],{borders:false,pad:s.pad+2}));spacer(2);push(tbl([CW/4,CW/4,CW/4,CW-CW*3/4],[tr(metaT.map(t=>tc(txtP(t,{b:s.bHeader,align:'center'}),{w:CW/4,bd:{t:!s.hideLines,b:!s.hideLines,l:false,r:false},valign:VA})))],{borders:false,pad:s.pad+1}));
  }else if(HS==='compact'){
   const w1=Math.round(CW*.64),w2=CW-w1;push(tbl([w1,w2],[tr([tc(logoTitle(w1-Math.round((s.pad+4)*40)),{w:w1,valign:VA,noBorder:true}),tc(metaT.map(t=>txtP(t,{b:s.bHeader,align:'right'})).join(''),{w:w2,valign:VA,noBorder:true})])],{borders:false,pad:s.pad+1}));
  }else{
   push(logoTitle(CW));spacer(4);
   push(tbl(g,[tr(metaT.map((t,i)=>tc(txtP(t,{b:s.bHeader,align:'center'}),{w:g[i],valign:VA})))],{borders:!s.hideLines}));}}
 const infoSpecDocx=rows=>{
  const edges=[0,100];rows.forEach(r=>{if(r!=='spacer')r.forEach(c=>edges.push(c.a,c.b));});const G=mkGrid(edges,CW,true),none={t:false,l:false,b:false,r:false},all={t:true,l:true,b:true,r:true};
  const trs=rows.map(r=>{if(r==='spacer')return tr([tc(para('',{exact:Math.max(1,6*sc)}),Object.assign(CWX(G,0,100),{bd:none}))]);
   return tr(r.map(c=>{const o=CWX(G,c.a,c.b);
    if(c.k==='gap')return tc(para('',{exact:1}),Object.assign(o,{bd:none}));
    if(c.k==='box')return tc(para('',{exact:Math.round((s.enSize+8*sc)*10)/10}),Object.assign(o,{bd:all,valign:'center'}));
    return tc(txtP(c.t,{b:s.bHeader}),Object.assign(o,{bd:c.k==='line'?{t:false,l:false,b:true,r:false}:none,valign:'bottom'}));}));});
  return tbl(G.cols,trs,{borders:false,pad:s.pad+3});};
 const infoTblTable=()=>{const f=[];
  /* underscore fill is sized to the cell so "Name: ____" never wraps onto a second line */
  if(s.showName)f.push(['Name: ',28]);
  if(s.showRoll)f.push(['Roll No: ',20]);
  if(s.showSection)f.push(['Section: ',s.sectionVal.trim()?s.sectionVal:12,s.sectionVal.trim()?0:12]);
  if(s.showDate!==false)f.push(['Date: ',s.date.trim()?s.date:16,s.date.trim()?0:16]);
  if(!f.length)return'';const n=f.length,g=[];let acc=0;
  for(let i=0;i<n;i++){const w=i===n-1?CW-acc:Math.round(CW/n);g.push(w);acc+=w;}
  const fit=(lab,w)=>{const sz=s.enSize,room=w/20-14*sc-lab.length*sz*.62;return '_'.repeat(Math.max(4,Math.floor(room/(sz*.5))));};
  const texts=f.map((x,i)=>typeof x[1]==='string'&&x[2]===0?x[0]+x[1]:x[0]+fit(x[0],g[i]));
  return tbl(g,[tr(texts.map((t,i)=>tc(txtP(t,{b:s.bHeader}),{w:g[i]})))],{borders:!s.hideLines});};
 const infoTbl=()=>{if(s.infoStyle&&s.infoStyle!=='table'){const r=infoSpec(s);return r.length?infoSpecDocx(r):'';}return infoTblTable();};
 if(s.infoPos==='top'){spacer(4);push(infoTbl());}
 spacer(5);
 if(s.omr&&hasM&&sheetKind==='objective'){let note=txtP('Note: Four possible answers A, B, C and D are given for each question. Choose the correct answer and fill the corresponding circle on the OMR answer sheet.',{b:true,sz:s.enSize-1});if(bi)note+=txtP('ہر سوال کے چار ممکنہ جوابات A، B، C اور D دیے گئے ہیں۔ درست جواب منتخب کریں اور جوابی شیٹ پر متعلقہ دائرے کو پُر کریں۔',{ur:true,b:true});push(tbl([CW],[tr([tc(note,{w:CW,shd:shd})])],{borders:!s.hideLines,pad:s.pad+2}));spacer(4);}
 const bar=(en,ur)=>{if(s.showBars===false)return;const one=bi&&s.barOneLine!==false;let c=one?para(run(en+'    ',{b:s.bBar,sz:s.enSize+1.5*sc})+run(ur,{ur:true,b:s.bBar}),{align:'center'}):txtP(en,{b:s.bBar,align:'center',sz:s.enSize+1.5*sc});
  if(bi&&!one)c+=txtP(ur,{ur:true,b:s.bBar,align:'center'});
  push(tbl([CW],[tr([tc(c,{w:CW,shd:shd})])],{borders:!s.hideLines,pad:s.pad+2*sc}));spacer(4);};
 const insRow=(G,en,ur)=>{const sd={shd:shd};
  if(!bi)return tr([tc(txtP(en,{b:s.bInstr}),Object.assign(CWX(G,0,100),sd))]);
  return tr([tc(txtP(en,{b:s.bInstr}),Object.assign(CWX(G,0,QE.H),sd)),tc(txtP(ur,{ur:true,b:s.bInstr}),Object.assign(CWX(G,QE.H,100),sd))]);};
   function omrBlock(){
   const n=built.mcq.length;if(!n)return;
   const cols=clamp(parseInt(s.omrCols,10)||4,1,4),rows=Math.ceil(n/cols),innerW=Math.round(CW*s.omrWidth/100),AR='Arial',nSz=Math.max(7*sc,s.enSize-sc);
   if(s.omrNewPage)push(pageBreak());
   if(s.omrGapT)spacer(s.omrGapT);
   let t=para(run('MCQs RESPONSE PART',{b:true,sz:s.enSize+3*sc,font:AR})+run(' (TO BE FILLED BY THE STUDENT)',{sz:Math.max(11*sc,s.enSize),font:AR})+(s.omrUrdu&&bi?run('  (اُمیدوار خود پُر کرے)',{ur:true,sz:s.urSize+1*sc}):''),{align:'center',after:6*sc,lh:1.25});
   if(s.omrRule){t+=tbl([innerW],[tr([tc(txtP('PLEASE CAREFULLY READ THE  QUESTIONS AND FILL THE ANSWER CORRECTLY',{b:true,align:'center',sz:Math.max(2.5,s.enSize-2.5*sc),font:AR}),{w:innerW,valign:'center'})])],{borders:true,pad:s.pad+2*sc,align:s.omrAlign});t+=para('',{exact:Math.max(1,6*sc)});}
   const blockW=Math.floor(innerW/cols),numW=Math.round(blockW*.18),bubW=Math.floor((blockW-numW)/4),lastW=blockW-numW-3*bubW,grid=[];
   for(let c=0;c<cols;c++)grid.push(numW,bubW,bubW,bubW,lastW);
   const rowsX=[];
   for(let r=0;r<rows;r++){const cells=[];
    for(let c=0;c<cols;c++){const idx=c*rows+r+1,ok=idx<=n;
     cells.push(tc(ok?txtP(idx+'.',{b:true,sz:nSz,font:AR}):'',{w:numW,valign:'center',bd:{t:r===0,b:r===rows-1,l:true,r:false}}));
     for(let k=0;k<4;k++){let body='';
      if(ok){const bp=bubblePNG('ABCD'[k],s.bubSize,false),mm=addMedia(bp.bytes,'png'),cx=emu(s.bubSize);body=para(imgXml(mm,cx,cx,_drawingSeq+1000+idx*10+k,'Bubble '+'ABCD'[k]),{align:'center'});}
      cells.push(tc(body,{w:k===3?lastW:bubW,valign:'center',bd:{t:r===0,b:r===rows-1,l:false,r:k===3&&c===cols-1}}));}}
    rowsX.push(tr(cells));}
   t+=tbl(grid,rowsX,{outer:true,pad:s.omrPad,align:s.omrAlign});
   push(t);if(s.omrGapB)spacer(s.omrGapB);
  }
if(s.omr&&hasM&&omrPos==='front'){omrBlock();spacer(5);}
 if(hasM){const pi=partNo++;bar(`PART-${PR[pi]}  ·  OBJECTIVE  (${mk.mcq} Marks)`,`حصہ ${PU[pi]}: معروضی سوالات`);
 {const rows=[insRow(GM,mcqEn,'سوال نمبر 1: درست جواب کا انتخاب کریں۔ اور ببل بھریں۔')];
  built.mcq.forEach((m,i)=>{const S=SN[m._key],z=zeb(i),cell=(a,b,body,o)=>tc(body,Object.assign(CWX(GM,a,b),{shd:z},o||{}));
   const cells=[cell(0,QE.nw,txtP(S.no,{b:s.bNum,align:'center'}),{valign:SA})];
   if(bi){cells.push(cell(QE.nw,QE.rb[i],richTxtP(m.en,{b:s.bStem})+figureParagraph(m.figure,m.figureAlt,190)));cells.push(cell(QE.rb[i],QE.R,richTxtP(m.ur,{ur:true,b:s.bStem})));cells.push(cell(QE.R,100,txtP(S.ur,{ur:true,b:s.bNum,align:'center'}),{valign:SA}));}
   else cells.push(cell(QE.nw,100,richTxtP(m.en,{b:s.bStem})+figureParagraph(m.figure,m.figureAlt,190)));
   rows.push(tr(cells));
   const optBody=k=>{const o=m.o[k];if(!o)return'';/* v50.5: English and Urdu of an option share one paragraph, so the Urdu follows on the same line (as in the preview) instead of dropping to a new one */
    let body=para(richRuns('ABCD'[k]+'. '+o[0],{})+(bi&&o[1]&&!sameNumericOption(o[0],o[1])?richRuns('  '+o[1],{ur:true}):''));body+=figureParagraph(m.of&&m.of[k],m.oa&&m.oa[k],105);return body;};
   const lay=layoutFor(m);
   if(lay===4){const c=[cell(0,QE.nw,'')];for(let k=0;k<4;k++)c.push(cell(QE.nw+k*QE.q4,QE.nw+(k+1)*QE.q4,optBody(k)));c.push(cell(QE.R,100,''));rows.push(tr(c));}
   else if(lay===2){for(let r=0;r<2;r++)rows.push(tr([cell(0,QE.nw,''),cell(QE.nw,QE.B1,optBody(r*2)),cell(QE.B1,QE.R,optBody(r*2+1)),cell(QE.R,100,'')]));}
   else{for(let k=0;k<4;k++)rows.push(tr([cell(0,QE.nw,''),cell(QE.nw,QE.R,optBody(k)),cell(QE.R,100,'')]));}});
  push(tbl(grid6,rows,{borders:!s.hideLines}));}
 spacer(6);}
 if(s.omr&&hasM&&omrPos==='after'){omrBlock();spacer(5);}
 if(hasS){const pi=partNo++;bar(`PART-${PR[pi]}  ·  SHORT QUESTIONS  (${mk.short} Marks)`,`حصہ ${PU[pi]}: مختصر سوالات`);
 built.short.forEach(p=>{if(!p.items.length)return;
  const all=p.attempt>=p.items.length;
  const en=all?`Q. No. ${p.q}: Answer ALL ${NE[p.items.length]} (${p.items.length}) short questions.  (${p.items.length} × ${s.shortMark} = ${p.items.length*s.shortMark})`
   :`Q. No. ${p.q}: Write short answers to any ${NE[p.attempt]} (${p.attempt}) questions.  (${p.attempt} × ${s.shortMark} = ${p.attempt*s.shortMark})`;
  const ur=all?`سوال نمبر ${p.q}: تمام ${NU[p.items.length]} مختصر سوالات کے جوابات دیں۔`:`سوال نمبر ${p.q}: کوئی سے ${NU[p.attempt]} مختصر سوالات کے جوابات دیں۔`;
  QE=qEdges(s,bi,en,p.items.map(q=>[q.en,q.ur]));GT=mkGrid(QE.two,CW,true);const g=GT.cols,rows=[insRow(GT,en,ur)];
  p.items.forEach((q,i)=>{const S=SN[q._key],z=zeb(i),cell=(a,b,body,o)=>tc(body,Object.assign(CWX(GT,a,b),{shd:z},o||{}));
   const c=[cell(0,QE.nw,txtP(S.no,{b:s.bNum,align:'center'}),{valign:SA}),cell(QE.nw,bi?QE.rb[i]:100,richTxtP(q.en,{b:s.bShort})+figureParagraph(q.figure,q.figureAlt,190))];
   if(bi){c.push(cell(QE.rb[i],QE.R,richTxtP(q.ur,{ur:true,b:s.bShort})));c.push(cell(QE.R,100,txtP(S.ur,{ur:true,b:s.bNum,align:'center'}),{valign:SA}));}
   rows.push(tr(c));
   if(s.ansLines)rows.push(ansLinesDocx(answerLineCount(s.shortMark),g));});
  push(tbl(g,rows,{borders:!s.hideLines}));spacer(6);});}
 if(s.omr&&hasM&&omrPos==='mid'){omrBlock();spacer(5);}
 if(hasL){const first=longQ0(),last=first+built.long.length-1,pi=partNo++;
 bar(`PART-${PR[pi]}  ·  DETAILED QUESTIONS  (${mk.long} Marks)`,`حصہ ${PU[pi]}: تفصیلی سوالات`);
 if(built.longMode==='groups'){
  built.longGroups.forEach(g=>{
   const qs=g.questions,lo=qs[0]?.no||first,hi=qs[qs.length-1]?.no||lo;
   const en=`Attempt any ${g.attempt} of ${qs.length} detailed questions. Each question carries ${g.marksEach} marks. (${g.attempt} × ${g.marksEach} = ${g.totalMarks})`;
   const ur=`کوئی سے ${NU[g.attempt]||g.attempt} سوالات حل کریں۔ ہر سوال ${g.marksEach} نمبر کا ہے۔`;
   QE=qEdges(s,bi,en,qs.map(q=>[q.parts.map(pt=>pt.en).join(' '),q.parts.map(pt=>pt.ur).join(' ')]));GT=mkGrid(QE.two,CW,true);const grid=GT.cols,rows=[insRow(GT,en,ur)];
   qs.forEach((q,i)=>{const S=SN[q._key],z=zeb(i),cell=(a,b,body,o)=>tc(body,Object.assign(CWX(GT,a,b),{shd:z},o||{}));
    const enBody=q.parts.map(pt=>richTxtP(`(${pt.label}) `,{b:s.bLong})+richTxtP(pt.en,{b:s.bLong})+figureParagraph(pt.figure,pt.figureAlt,185)+txtP(`Chapter ${pt.ch} · ${pt.marks} marks`,{sz:s.enSize-2})).join('');
    const urBody=q.parts.map(pt=>richTxtP(`(${pt.label}) `,{ur:true,b:s.bLong})+richTxtP(pt.ur,{ur:true,b:s.bLong})+txtP(`باب ${pt.ch} · ${pt.marks} نمبر`,{ur:true,sz:s.enSize-2})).join('');
    const c=[cell(0,bi?QE.rb[i]:100,txtP(S.no+':',{b:s.bNum})+enBody)];
    if(bi)c.push(cell(QE.rb[i],100,txtP(S.ur+'۔',{ur:true,b:s.bNum})+urBody));
    rows.push(tr(c));
    if(s.ansLines){const pc=q.parts.map(pt=>({label:pt.label,n:answerLineCount(pt.marks)}));rows.push(ansLinesDocx(pc.reduce((a,x)=>a+x.n,0),grid,pc.length>1?pc:null));}
   });
   push(tbl(grid,rows,{borders:!s.hideLines}));spacer(5);
  });
 }else{
  const allL=s.longAttempt>=built.long.length;
  const en=allL?`Attempt ALL ${NE[built.long.length]} (${built.long.length}) detailed questions.  (${built.long.length} × ${s.longMark} = ${mk.long})`
   :`Attempt any ${NE[s.longAttempt]} (${s.longAttempt}) detailed questions.  (${s.longAttempt} × ${s.longMark} = ${mk.long})`;
  const ur=allL?`تمام ${NU[built.long.length]} تفصیلی سوالات کے جوابات دیں۔`:`کوئی سے ${NU[s.longAttempt]} تفصیلی سوالات کے جوابات دیں۔`;
  QE=qEdges(s,bi,en,[]);QE.rb=built.long.map(q=>bi?rowFit(s,'Q. No. 00: '+q.en,'سوال نمبر 00۔ '+q.ur,0,100,53):100);QE.two.push(...QE.rb);GT=mkGrid(QE.two,CW,true);const g=GT.cols,rows=[insRow(GT,en,ur)];
  built.long.forEach((q,i)=>{const S=SN[q._key],z=zeb(i),cell=(a,b,body,o)=>tc(body,Object.assign(CWX(GT,a,b),{shd:z},o||{}));
   const c=[cell(0,bi?QE.rb[i]:100,richTxtP(S.no+': '+q.en,{b:s.bLong})+figureParagraph(q.figure,q.figureAlt,190))];
   if(bi)c.push(cell(QE.rb[i],100,richTxtP(S.ur+'۔ '+q.ur,{ur:true,b:s.bLong})));
   rows.push(tr(c));
   if(s.ansLines)rows.push(ansLinesDocx(answerLineCount(s.longMark),g));});
  push(tbl(g,rows,{borders:!s.hideLines}));
 }
 }
 if(s.omr&&hasM&&omrPos==='end'){spacer(5);omrBlock();}
 if(s.infoPos==='bottom'){spacer(6);push(infoTbl());}
 return docxPackage(Bx.join(''),s,W,H,M,raw);
}
/* Shared .docx packaging: wraps body XML in the section, styles, settings, rels and content-types parts. Used by the paper and the e-sheet. */
function docxPackage(bodyXml,s,W,H,M,raw){
 const orient=W>H?' w:orient="landscape"':'';
 const sect=`<w:sectPr><w:pgSz w:w="${W}" w:h="${H}"${orient}/><w:pgMar w:top="${M}" w:right="${M}" w:bottom="${M}" w:left="${M}" w:header="0" w:footer="0" w:gutter="0"/><w:cols w:space="720"/><w:docGrid w:linePitch="360"/></w:sectPr>`;
 const doc=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>${bodyXml}${sect}</w:body></w:document>`;
 const styles=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${X(s.enFont)}" w:hAnsi="${X(s.enFont)}" w:cs="${X(s.enFont)}"/><w:sz w:val="${Math.round(s.enSize*2)}"/><w:szCs w:val="${Math.round(s.enSize*2)}"/><w:lang w:val="en-US" w:bidi="ur-PK"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="${Math.round(s.lineH*240)}" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style></w:styles>`;
 const settings=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:zoom w:percent="100"/><w:defaultTabStop w:val="720"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>`;
 const rels=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>${media.map(m=>`<Relationship Id="${m.rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="${m.href}"/>`).join('')}</Relationships>`;
 const ct=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>`;
 const rootRels=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>`;
 const now=new Date().toISOString().replace(/\.\d+Z$/,'Z');
 const core=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${X(s.title)} — ${X(B().subject)} ${state.grade}</dc:title><dc:subject>${X(s.subject)}</dc:subject><dc:creator>Paper Press</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created></cp:coreProperties>`;
 const app=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Paper Press</Application><Company>${X(s.institute)}</Company></Properties>`;
 const _files=[{name:'[Content_Types].xml',data:ct},{name:'_rels/.rels',data:rootRels},{name:'docProps/core.xml',data:core},{name:'docProps/app.xml',data:app},{name:'word/document.xml',data:doc},{name:'word/_rels/document.xml.rels',data:rels},{name:'word/styles.xml',data:styles},{name:'word/settings.xml',data:settings}].concat(media.map(m=>({name:m.name,data:m.data})));
 return raw?_files:zipStore(_files);
}


;
/* === dev/src/app/app-esheet.js === */
"use strict";
/* ══════════ E-SHEET · printable answer sheet (.docx) ══════════
   Three ways to describe what the sheet contains:
   · paper  — exactly the paper that is currently built (sections, counts, a/b parts, marks)
   · custom — sections and counts chosen here (e.g. 10 short + 2 long with parts a/b, or only 2 long)
   · full   — every section (MCQ + short + long); counts come from the paper or the scheme defaults
   The settings live in their own storage key so they never disturb paper presets, history or backups. */
const ES_KEY='pp.esheet.v1';
const ES_DEF={mode:'paper',name:'',nameUr:'',title:'ANSWER SHEET',subject:'',useLogo:true,
 cover:true,response:true,rough:true,backPages:true,boardBubbles:true,showMarks:true,
 mcqOn:true,mcqN:24,mcqCols:4,
 shortOn:true,shortN:10,shortAttempt:0,shortPerPage:2,
 longOn:true,longN:2,longAttempt:0,longParts:2,longPages:3,
 pitch:26};
const ES_LIMITS={mcqN:[1,100],mcqCols:[1,6],shortN:[1,40],shortAttempt:[0,40],shortPerPage:[1,4],longN:[1,10],longAttempt:[0,10],longParts:[1,4],longPages:[1,6],pitch:[18,40]};
let ES=Object.assign({},ES_DEF),esLogoUrl='',esLogoPNG=null;
function esClean(o){const c=Object.assign({},ES_DEF);if(!o||typeof o!=='object')return c;
 Object.keys(ES_DEF).forEach(k=>{if(!(k in o))return;const v=o[k],d=ES_DEF[k];if(typeof v!==typeof d)return;
  if(typeof d==='number'){const lim=ES_LIMITS[k];if(isFinite(v))c[k]=lim?clamp(Math.round(v),lim[0],lim[1]):v;}
  else if(typeof d==='string'){c[k]=k==='mode'?(['paper','custom','full'].includes(v)?v:d):v.replace(/[\u0000-\u001f]/g,' ').slice(0,120);}
  else c[k]=!!v;});
 return c;}
function esLoad(){try{ES=esClean(JSON.parse(localStorage.getItem(ES_KEY)||'null'));}catch(e){ES=esClean(null);}
 idbGet('eslogo').then(v=>{if(v&&safeImgSrc(v)){esLogoUrl=v;rasterizeLogo(v).then(p=>{esLogoPNG=p;if(typeof esPaint==='function')esPaint();});}});}
function esSave(){try{localStorage.setItem(ES_KEY,JSON.stringify(ES));}catch(e){}}

/* ── Spec: what the sheet contains ──
   { mcq:{n,mark}|null, short:[{no,count,attempt,mark}], long:[{no,parts:[{label,marks}],note}], marks:number|null } */
function esQ0(){return{mcq:1,short:2};}
function esFromPaper(){
 const sp={mcq:null,short:[],long:[],marks:plan.marks.total,mcqMark:state.mcqMark};
 if(built.mcq.length)sp.mcq={n:built.mcq.length,mark:state.mcqMark};
 built.short.forEach(p=>{if(p.items.length)sp.short.push({no:p.q,count:p.items.length,attempt:Math.min(p.attempt||p.items.length,p.items.length),mark:state.shortMark});});
 if(plan.groupMode){
  built.longGroups.forEach(g=>{const first=sp.long.length;
   g.questions.forEach(q=>sp.long.push({no:q.no,parts:q.parts.map(p=>({label:p.label,marks:p.marks})),note:''}));
   if(g.attempt<g.questions.length&&sp.long.length>first)sp.long[first].note=`Attempt any ${g.attempt} of ${g.questions.length} questions`;});
 }else{
  built.long.forEach((q,i)=>sp.long.push({no:longQ0()+i,parts:[{label:'',marks:state.longMark}],note:i===0&&state.longAttempt<built.long.length?`Attempt any ${state.longAttempt} of ${built.long.length} questions`:''}));
 }
 return sp;}
function esFull(){
 /* every section, using the paper's own numbers where it has them and the scheme / settings defaults where it does not */
 const sp=esFromPaper(),mk=state.mcqMark,sm=state.shortMark;let no=1;
 if(!sp.mcq)sp.mcq={n:Math.max(1,state.mcqCount),mark:mk};
 no=2;
 if(!sp.short.length){for(let i=0;i<state.shortParts;i++)sp.short.push({no:no+i,count:state.shortPrinted,attempt:Math.min(state.shortAttempts[i]||state.shortPrinted,state.shortPrinted),mark:sm});}
 const afterShort=sp.short.length?sp.short[sp.short.length-1].no+1:no;
 if(!sp.long.length){
  const sch=activeScheme();
  if(Array.isArray(sch.longGroups)&&sch.longGroups.length){let n=afterShort;
   sch.longGroups.forEach(g=>{const first=sp.long.length,qs=g.questions||[];
    qs.forEach(q=>sp.long.push({no:n++,parts:(q.parts||[]).map(p=>({label:p.label,marks:p.marks})),note:''}));
    const att=Math.min(Number(g.attempt)||qs.length,qs.length);if(att<qs.length&&sp.long.length>first)sp.long[first].note=`Attempt any ${att} of ${qs.length} questions`;});
  }else{for(let i=0;i<state.longPrinted;i++)sp.long.push({no:afterShort+i,parts:[{label:'',marks:state.longMark}],note:i===0&&state.longAttempt<state.longPrinted?`Attempt any ${state.longAttempt} of ${state.longPrinted} questions`:''});}
 }
 sp.marks=esMarks(sp);return sp;}
function esCustom(){
 const sp={mcq:null,short:[],long:[],marks:null};let no=1;
 if(ES.mcqOn){sp.mcq={n:ES.mcqN,mark:state.mcqMark};no=2;}
 if(ES.shortOn){const att=ES.shortAttempt>0?Math.min(ES.shortAttempt,ES.shortN):ES.shortN;sp.short.push({no,count:ES.shortN,attempt:att,mark:state.shortMark});no++;}
 if(ES.longOn){const labels='abcd'.split('').slice(0,ES.longParts);
  for(let i=0;i<ES.longN;i++)sp.long.push({no:no+i,parts:ES.longParts<2?[{label:'',marks:null}]:labels.map(l=>({label:l,marks:null})),note:i===0&&ES.longAttempt>0&&ES.longAttempt<ES.longN?`Attempt any ${ES.longAttempt} of ${ES.longN} questions`:''});}
 sp.marks=null;return sp;}
function esMarks(sp){let t=0;if(sp.mcq)t+=sp.mcq.n*sp.mcq.mark;sp.short.forEach(s=>t+=s.attempt*s.mark);
 if(plan.groupMode&&sp.long.length&&sp.long.every(q=>q.parts.every(p=>p.marks>0))){const per=sp.long.map(q=>q.parts.reduce((a,p)=>a+p.marks,0));
  /* group attempt notes are carried on the first question of a group; fall back to the scheme total when the paper has it */
  t+=plan.marks.long||per.reduce((a,b)=>a+b,0);}
 else if(sp.long.length)t+=plan.marks.long||state.longAttempt*state.longMark;
 return t;}
function esSpec(){return ES.mode==='custom'?esCustom():ES.mode==='full'?esFull():esFromPaper();}
function esSpecEmpty(sp){return!sp.mcq&&!sp.short.length&&!sp.long.length;}
function esSummary(sp){const bits=[];
 if(sp.mcq)bits.push(sp.mcq.n+' MCQ');
 if(sp.short.length)bits.push(sp.short.reduce((a,s)=>a+s.count,0)+' short');
 if(sp.long.length){const parts=sp.long[0].parts.filter(p=>p.label).map(p=>p.label);bits.push(sp.long.length+' long'+(parts.length?' ('+parts.join(' & ')+')':''));}
 return bits.join(' · ')||'Nothing selected';}

/* ── Word building blocks ── */
const ES_UR={
 ans:'جس سوال کا جواب دینا مطلوب ہے اس کی دی گئی جگہ پر جواب بیرونی نشانات اور سطور کے اندر محدود رکھیں۔',
 hid:['امیدوار کو صرف نیلے یا کالے پین/مارکر استعمال کرنے کی اجازت ہے۔','اس بات کا خاص خیال رکھیں کہ دائرہ مکمل پر ہو اور سیاہی دائرے سے باہر نہ نکلے۔','کاغذ کو موڑنا یا سٹیپل کرنا منع ہے۔','دائروں کے اوپر دی گئی مخصوص جگہ پر Roll No. اور Paper Code لکھیے اور نیچے دیے گئے دائروں کو اس طرح پر کریں کہ ہر خانے میں ایک ہندسہ آئے۔'],
 note:'ایک سے زیادہ دائروں کو پر کرنے/کاٹ کر پر کرنے کی صورت میں مذکورہ جواب/رول نمبر/پیپر کوڈ غلط تصور ہوگا جس کی تمام ذمہ داری طالب علم پر ہوگی۔',
 mcq:'(امیدوار خود پر کرے)',award:'(صرف مرکز جانچ پر کرے)',back:'اس صفحے پر کچھ نہ لکھیں',
 hdr:'ہدایات',note0:'نوٹ:'};
const esRoman=n=>{const m=[[10,'x'],[9,'ix'],[5,'v'],[4,'iv'],[1,'i']];let s='';m.forEach(([v,r])=>{while(n>=v){s+=r;n-=v;}});return s;};
const esPt=()=>Math.max(18,ES.pitch);
function esRuledLine(text,pt,dotted){
 const l=tw(pt),bd=dotted?'<w:bottom w:val="nil"/>':'<w:bottom w:val="single" w:sz="4" w:space="0" w:color="9A9A9A"/><w:between w:val="single" w:sz="4" w:space="0" w:color="9A9A9A"/>';
 return `<w:p><w:pPr><w:pBdr>${bd}</w:pBdr><w:spacing w:before="0" w:after="0" w:line="${l}" w:lineRule="exact"/>${dotted?'<w:jc w:val="center"/>':''}</w:pPr>${text||`<w:r><w:rPr><w:sz w:val="2"/></w:rPr><w:t xml:space="preserve"> </w:t></w:r>`}</w:p>`;}
const esLines=(n,pt)=>esRuledLine('',pt).repeat(Math.max(0,n));
const esBox=(CW,content,h)=>tbl([CW],[`<w:tr><w:trPr><w:cantSplit/>${h?`<w:trHeight w:val="${tw(h)}" w:hRule="atLeast"/>`:''}</w:trPr>${tc(content,{w:CW})}</w:tr>`],{pad:0});
const esBar=(CW,text,shd)=>tbl([CW],[tr([tc(txtP(text,{b:true,align:'center',sz:state.enSize+1}),{w:CW,shd:shd,valign:'center'})])],{pad:3});
const esGap=pt=>para('',{exact:Math.max(1,pt)});
const esUrLine=(t,sz,align)=>para(run(t,{ur:true,sz:sz||state.urSize-2}),{align:align||'center',lh:1.1});
function esGrey(text,sz,ur){const f=ur?state.urFont:state.enFont;return `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="${tw(sz*1.5)}" w:lineRule="exact"/><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="${X(f)}" w:hAnsi="${X(f)}" w:cs="${X(f)}"/><w:b/><w:color w:val="BDBDBD"/><w:sz w:val="${sz*2}"/><w:szCs w:val="${sz*2}"/>${ur?'<w:rtl/>':''}</w:rPr><w:t xml:space="preserve">${X(text)}</w:t></w:r></w:p>`;}
let esImgId=3000;
const esBub=(txt,pt,tag)=>{const bp=bubblePNG(txt,pt,false),m=addMedia(bp.bytes,'png');return imgXml(m,emu(pt),emu(pt),esImgId++,(tag||'Bubble')+' '+txt);};

/* digit-bubble grid: header, a row of write-in boxes, then 0-9 rows. widths are in points */
function esDigitGrid(cols,label,pt,o){o=o||{};
 const cw=pt+7,grid=Array(cols).fill(tw(cw)),rows=[],B1=(t,l,b,r)=>({t,l,b,r});
 rows.push(tr([tc(txtP(label,{b:true,align:'center',sz:state.enSize-2}),{w:tw(cw*cols),span:cols,valign:'center',bd:B1(1,1,1,1)})]));
 rows.push(`<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${tw(o.boxH||21)}" w:hRule="atLeast"/></w:trPr>${Array.from({length:cols},()=>tc('',{w:tw(cw),bd:B1(1,1,1,1)})).join('')}</w:tr>`);
 for(let d=0;d<10;d++)rows.push(tr(Array.from({length:cols},(_,c)=>tc(para(esBub(String(d),pt),{align:'center'}),{w:tw(cw),valign:'center',bd:B1(0,c===0,d===9,c===cols-1)}))));
 return {xml:tbl(grid,rows,{borders:false,pad:.4}),w:cw*cols};}
function esBubbleGrid(n,cols,CW,s){
 cols=Math.max(1,Math.min(cols,n));
 const rows=Math.ceil(n/cols),blockW=Math.floor(CW/cols),numW=Math.round(blockW*.23),bubW=Math.floor((blockW-numW)/4),lastW=blockW-numW-3*bubW,grid=[],nSz=Math.max(6,s.enSize-2),AR='Arial';
 for(let c=0;c<cols;c++)grid.push(numW,bubW,bubW,bubW,lastW);
 const out=[],bs=Math.min(s.bubSize,Math.floor(bubW/20)-1+8);
 for(let r=0;r<rows;r++){const cells=[];
  for(let c=0;c<cols;c++){const idx=c*rows+r+1,ok=idx<=n;
   cells.push(tc(ok?txtP(idx+'.',{b:true,sz:nSz,font:AR,align:'right'}):'',{w:numW,valign:'center',bd:{t:r===0,b:r===rows-1,l:true,r:false}}));
   for(let k=0;k<4;k++)cells.push(tc(ok?para(esBub('ABCD'[k],s.bubSize),{align:'center'}):'',{w:k===3?lastW:bubW,valign:'center',bd:{t:r===0,b:r===rows-1,l:false,r:k===3&&c===cols-1}}));}
  out.push(tr(cells));}
 void bs;return tbl(grid,out,{borders:false,pad:s.omrPad});}

function esAward(items,CW,s){
 /* one column pair (two digits) per item, three for the total; shrinks the bubble when there are many columns */
 const cols=items.reduce((a,x)=>a+x.digits,0),cwTw=Math.floor(CW/cols),cwPt=cwTw/20,pt=Math.max(7,Math.min(11,Math.floor(cwPt-5))),grid=[],B1=(t,l,b,r)=>({t,l,b,r}),rows=[];
 items.forEach(it=>{for(let d=0;d<it.digits;d++)grid.push(cwTw);});grid[grid.length-1]+=CW-cwTw*cols;
 const wOf=i=>{let w=0,pos=0;items.forEach(x=>{});return w;};void wOf;
 const spanW=(idx)=>{let a=0;for(let i=0;i<items.length;i++){if(i===idx)break;a+=items[i].digits;}return grid.slice(a,a+items[idx].digits).reduce((x,y)=>x+y,0);};
 rows.push(tr(items.map((it,i)=>tc(txtP(it.label,{b:true,align:'center',sz:Math.max(6,s.enSize-3)}),{w:spanW(i),span:it.digits,valign:'center',bd:B1(1,1,1,1)}))));
 rows.push(tr(items.map((it,i)=>tc(txtP('Marks',{align:'center',sz:Math.max(6,s.enSize-4)}),{w:spanW(i),span:it.digits,valign:'center',bd:B1(0,1,1,1)}))));
 rows.push(`<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${tw(17)}" w:hRule="atLeast"/></w:trPr>${items.map((it,i)=>{let c='';for(let d=0;d<it.digits;d++){const gi=items.slice(0,i).reduce((a,x)=>a+x.digits,0)+d;c+=tc('',{w:grid[gi],bd:B1(0,1,1,d===it.digits-1)});}return c;}).join('')}</w:tr>`);
 for(let d=0;d<10;d++)rows.push(tr([items.map((it,i)=>{let c='';for(let k=0;k<it.digits;k++){const gi=items.slice(0,i).reduce((a,x)=>a+x.digits,0)+k;c+=tc(para(esBub(String(d),pt),{align:'center'}),{w:grid[gi],valign:'center',bd:B1(0,k===0,d===9,k===it.digits-1)});}return c;}).join('')]));
 return tbl(grid,rows,{borders:false,pad:.3});}

function esCover(CW,s,sp){
 const out=[],logoUse=ES.useLogo?(esLogoPNG||logoPNG):null,instName=(ES.name||'').trim()||(s.institute||'').trim();
 const textBlock=(ES.nameUr.trim()?para(run(ES.nameUr.trim(),{ur:true,sz:s.urSize+2,b:true}),{align:'center',lh:1.1}):'')+(instName?para(run(instName.toUpperCase(),{b:true,sz:s.enSize+5,font:'Arial'}),{align:'center',after:2,lh:1.1}):'');
 if(logoUse){const m=addMedia(logoUse.bytes,'png'),cy=emu(s.logoH*1.3),cx=Math.round(cy*(logoUse.ratio||1)),lw=Math.max(tw(s.logoH*1.3*(logoUse.ratio||1)+10),tw(60));
  out.push(tbl([lw,CW-lw],[tr([tc(para(imgXml(m,cx,cy,1900,'Logo'),{align:'left',lh:1}),{w:lw,valign:'center',noBorder:true}),tc(textBlock||esGap(2),{w:CW-lw,valign:'center',noBorder:true})])],{borders:false,pad:0}));}
 else if(textBlock)out.push(textBlock);
 out.push(esGap(6));
 const subj=(ES.subject||'').trim()||(s.subject||'');const sw=Math.round(CW*.42);
 out.push(tbl([sw],[tr([tc(txtP(subj.toUpperCase(),{b:true,align:'center',sz:s.enSize+2,font:'Arial'}),{w:sw,valign:'center'})])],{align:'center',pad:3}));
 if((ES.title||'').trim())out.push(txtP(ES.title.trim(),{b:true,align:'center',sz:s.enSize-1,before:2,lh:1.1}));
 out.push(esGap(6));
 /* date boxes + shift bubbles */
 const bw=16,db=tw(bw),dlab=tw(36),shiftW=tw(130),dbox=db*8;
 const dateRows=[tr(Array.from({length:8},(_,i)=>tc(txtP('DDMMYYYY'[i],{b:true,align:'center',sz:s.enSize-3}),{w:db,noBorder:true}))),`<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${tw(18)}" w:hRule="atLeast"/></w:trPr>${Array.from({length:8},()=>tc('',{w:db,bd:{t:1,l:1,b:1,r:1}})).join('')}</w:tr>`];
 const dateTbl=tbl(Array(8).fill(db),dateRows,{borders:false,pad:0});
 const shift=para(run('Morning ',{sz:s.enSize-2})+esBub('M',10,'Cover')+run('    Evening ',{sz:s.enSize-2})+esBub('E',10,'Cover'),{lh:1.4});
 out.push(tbl([dlab,dbox+tw(8),CW-dlab-dbox-tw(8)],[tr([tc(txtP('Date:',{b:true,sz:s.enSize}),{w:dlab,valign:'center',noBorder:true}),tc(dateTbl,{w:dbox+tw(8),noBorder:true}),tc(shift,{w:CW-dlab-dbox-tw(8),valign:'center',noBorder:true})])],{borders:false,pad:0}));
 if(ES.boardBubbles){
  const grp=(lab,a,b)=>para(run(lab+':  ',{b:true,sz:s.enSize-2})+run(a[0]+' ',{sz:s.enSize-2})+esBub(a[1],10,'Cover')+run('   '+b[0]+' ',{sz:s.enSize-2})+esBub(b[1],10,'Cover'),{lh:1.4});
  const cw=Math.floor(CW/3);
  out.push(esGap(3));
  out.push(tbl([cw,cw,CW-2*cw],[tr([tc(grp('Level',['Matric','M'],['Inter','I']),{w:cw,noBorder:true}),tc(grp('Part',['1','1'],['2','2']),{w:cw,noBorder:true}),tc(grp('Session',['Annual','A'],['2nd Annual','S']),{w:CW-2*cw,noBorder:true})])],{borders:false,pad:0}));}
 out.push(esGap(6));
 /* roll no / paper code grids beside the Urdu instructions */
 const gpt=12,roll=esDigitGrid(6,'Roll No.',gpt),code=esDigitGrid(3,'Paper Code',gpt),gapW=tw(8),rw=tw(roll.w),cwid=tw(code.w),restW=CW-rw-cwid-2*gapW;
 const hid=[esUrLine(ES_UR.hdr,s.urSize,'right').replace('<w:jc w:val="center"/>','')].join('')+ES_UR.hid.map(t=>para(run('• '+t,{ur:true,sz:s.urSize-3}),{lh:1.05})).join('')+para(run(ES_UR.note0+' ',{ur:true,sz:s.urSize-2,b:true})+run(ES_UR.note,{ur:true,sz:s.urSize-3}),{lh:1.05,before:2});
 out.push(tbl([rw,gapW,cwid,gapW+restW],[tr([tc(roll.xml,{w:rw,noBorder:true}),tc('',{w:gapW,noBorder:true}),tc(code.xml,{w:cwid,noBorder:true}),tc(hid,{w:gapW+restW,noBorder:true})])],{borders:false,pad:0}));
 out.push(esGap(6));
 const inst=['Use BLUE/BLACK ball pen or marker ONLY.','Fill/Shade the circle completely.','Folding, stapling, cutting and putting unnecessary signs and identification on the sheet is strictly NOT allowed.','Please write the Roll No. and Paper Code in the space allocated above the circles and carefully fill/shade the circles.'];
 out.push(esBox(CW,txtP('INSTRUCTIONS',{b:true,align:'center',sz:s.enSize+2,font:'Arial'})+inst.map(t=>txtP('•  '+t,{sz:s.enSize-2,font:'Arial',lh:1.2})).join('')+txtP('DISCLAIMER: IN CASE OF INCOMPLETE/CANCELLATION/MULTIPLE FILLING OF CIRCLES, THE ANSWER SHALL BE DECLARED AS WRONG.',{b:true,sz:s.enSize-3,font:'Arial',lh:1.2,before:2}),0));
 out.push(esGap(2));
 const fl=['Name:','Father\'s Name:','Roll Number (in words):','Signature of Candidate:','Signature of Deputy Superintendent:'];
 out.push(tbl([CW],fl.map(t=>`<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${tw(46)}" w:hRule="atLeast"/></w:trPr>${tc(txtP(t,{sz:s.enSize-2,font:'Arial'}),{w:CW})}</w:tr>`),{pad:2}));
 return out.join('');}

function esResponse(CW,s,sp,UH){
 const out=[];
 const cpt=10,code=esDigitGrid(3,'Paper Code',cpt),sub=esDigitGrid(6,'Sub-Examiner Code',cpt),gw=tw(code.w),sw=tw(sub.w),lw=CW-gw-sw-tw(16);
 const ins=txtP('INSTRUCTIONS',{b:true,align:'center',sz:s.enSize+1,font:'Arial'})+['Use BLUE/BLACK ball pen or marker ONLY.','Fill/Shade the circle completely.','Folding, stapling or cutting the sheet is strictly NOT allowed.','Write the Paper Code in the boxes above the circles and shade the circles carefully.'].map(t=>txtP('•  '+t,{sz:s.enSize-2,font:'Arial',lh:1.15})).join('')+txtP('DISCLAIMER: IN CASE OF INCOMPLETE/CANCELLATION/MULTIPLE FILLING OF CIRCLES, THE ANSWER SHALL BE DECLARED AS WRONG.',{b:true,sz:s.enSize-3,font:'Arial',lh:1.15,before:2})+para(run(ES_UR.note,{ur:true,sz:s.urSize-3}),{lh:1.05,before:2});
 out.push(tbl([lw,tw(8),gw,tw(8),sw],[tr([tc(esBox(lw-tw(4),ins,0),{w:lw,noBorder:true}),tc('',{w:tw(8),noBorder:true}),tc(code.xml,{w:gw,noBorder:true}),tc('',{w:tw(8),noBorder:true}),tc(sub.xml,{w:sw,noBorder:true})])],{borders:false,pad:0}));
 out.push(esGap(6));
 const shd=s.shade?'E9E4D6':null;
 if(sp.mcq){
  out.push(para(run('MCQs RESPONSE PART ',{b:true,sz:s.enSize+4,font:'Arial'})+run('(TO BE FILLED BY THE STUDENT)',{sz:s.enSize-3,font:'Arial'})+run('  ',{sz:s.enSize})+run(ES_UR.mcq,{ur:true,sz:s.urSize}),{align:'center',lh:1.15}));out.push(esGap(3));
  out.push(esBox(CW,txtP('PLEASE CAREFULLY READ THE QUESTIONS AND FILL THE ANSWER CORRECTLY',{b:true,align:'center',sz:s.enSize-2,font:'Arial'}),0));
  out.push(esGap(2));
  out.push(esBubbleGrid(sp.mcq.n,ES.mcqCols,CW,s));out.push(esGap(8));}
 const items=[];if(sp.mcq)items.push({label:'MCQs',digits:2});
 sp.short.forEach(q=>items.push({label:'Q '+q.no,digits:2}));sp.long.forEach(q=>items.push({label:'Q '+q.no,digits:2}));
 if(items.length){items.push({label:'Total',digits:3});
  out.push(esBox(CW,para(run('AWARD SHEET ',{b:true,sz:s.enSize+4,font:'Arial'})+run('(FOR OFFICIAL USE IN MARKING CENTRE)',{sz:s.enSize-3,font:'Arial'})+run('  ',{sz:s.enSize})+run(ES_UR.award,{ur:true,sz:s.urSize}),{align:'center',lh:1.15})+esGap(3)+esAward(items,CW-tw(10),s)+esGap(3),0));}
 out.push(esGap(10));
 const hw=Math.floor(CW/2);
 out.push(tbl([hw,CW-hw],[tr([tc(txtP('Signature of Candidate: ______________________',{sz:s.enSize-2,font:'Arial'}),{w:hw,noBorder:true}),tc(txtP('Signature of Sub-Examiner: ______________________',{sz:s.enSize-2,font:'Arial',align:'right'}),{w:CW-hw,noBorder:true})])],{borders:false,pad:0}));
 void UH;return out.join('');}

function esBackPage(UH){return esGap(UH/2-70)+esGrey("DON'T WRITE ON THIS PAGE",30,false)+esGap(6)+esGrey(ES_UR.back,30,true);}

function esBuildBody(sp,s,CW,UH){
 const pages=[],P=x=>pages.push(x),pt=esPt(),line=pt+.7,Bw=CW;
 const full=ES.mode==='full',cover=full||ES.cover,resp=full||ES.response,rough=full||ES.rough,backs=ES.backPages;
 const shd=s.shade?'E9E4D6':null,SAFE=30,urH=s.urSize*1.15+6;
 if(cover){P(esCover(CW,s,sp));if(backs)P(esBackPage(UH));}
 const hasResp=resp&&(sp.mcq||sp.short.length||sp.long.length);
 if(hasResp){P(esResponse(CW,s,sp,UH));if(backs)P(esBackPage(UH));}
 /* Short answers: k boxes per page, each box sized to fill its share of the page */
 const flat=[];sp.short.forEach(q=>{for(let i=1;i<=q.count;i++)flat.push({no:q.no,i,q});});
 if(flat.length){
  const k=ES.shortPerPage,headH=52,boxH=(UH-urH-headH-SAFE-(k-1)*6)/k,nl=Math.max(3,Math.floor((boxH-3)/line));
  for(let p=0;p<flat.length;p+=k){
   let x=esUrLine(ES_UR.ans,s.urSize-2)+esGap(2);
   if(p===0){x+=esBar(CW,'(Section I) - Short Questions',shd)+esGap(2);
    x+=sp.short.map(q=>q.attempt<q.count?`Q.${q.no}: attempt any ${q.attempt} of ${q.count}`:`Q.${q.no}: attempt all ${q.count}`).join('   ·   ').replace(/^(.*)$/,t=>txtP(t,{i:true,sz:s.enSize-2,align:'center',lh:1.1}))+esGap(2);}
   else x+=esGap(headH);
   flat.slice(p,p+k).forEach((it,j)=>{
    const lab=`Q. No. ${it.no} (${esRoman(it.i)})`;
    x+=esBox(CW,esRuledLine(run(lab,{b:true,sz:s.enSize+1,font:'Arial'}),pt)+esLines(nl-2,pt)+esRuledLine(run('..............................................................................',{sz:s.enSize}),pt,true),0)+(j<k-1?esGap(6):'');});
   P(x);}}
 /* Long answers: every question gets whole ruled pages; with parts, the pages are shared between the parts */
 if(sp.long.length){
  const headH=52,nl=Math.max(5,Math.floor((UH-urH-headH-SAFE-3)/line));let first=true;
  sp.long.forEach(q=>{
   const parts=q.parts.length&&q.parts.some(p=>p.label)?q.parts:[{label:'',marks:q.parts[0]&&q.parts[0].marks}];
   const pp=parts.map((_,i)=>Math.max(1,Math.floor(ES.longPages/parts.length))+(i<ES.longPages%parts.length&&ES.longPages>=parts.length?1:0));
   parts.forEach((part,pi)=>{for(let g=1;g<=pp[pi];g++){
    let x=esUrLine(ES_UR.ans,s.urSize-2)+esGap(2);
    if(first){x+=esBar(CW,'(Section II) - Long Questions',shd)+esGap(2);
     x+=txtP(sp.long.map(l=>l.note).filter(Boolean)[0]||' ',{i:true,sz:s.enSize-2,align:'center',lh:1.1})+esGap(2);first=false;}
    else x+=esGap(headH);
    const mk=ES.showMarks&&part.marks>0?`   (${part.marks} marks)`:'';
    const lab=run(`Q. No. ${q.no}`,{b:true,sz:s.enSize+2,font:'Arial'})+(part.label?run(` (${part.label})`,{b:true,sz:s.enSize+2,font:'Arial'}):'')+run(`  Page ${g} of ${pp[pi]}${mk}`,{sz:s.enSize-1,font:'Arial'});
    x+=esBox(CW,esRuledLine(lab,pt)+esLines(nl-1,pt),0);
    P(x);}});});}
 if(rough){
  const h=UH-urH-SAFE-30;
  P(esUrLine(ES_UR.ans,s.urSize-2)+esGap(4)+esBox(CW,txtP('Rough Work',{b:true,i:true,sz:s.enSize+1,font:'Arial'}),h));}
 void Bw;
 return pages.join(pageBreak());}

function buildEsheetFiles(){
 media=[];rid=2;mediaMap=new Map();
 const sp=esSpec();if(esSpecEmpty(sp))throw new Error('The e-sheet has no sections. Choose at least one section.');
 const s=Object.assign({},state,{title:ES.title||'ANSWER SHEET',institute:(ES.name||'').trim()||state.institute});
 const pg=PAGES[s.page],W=tw(pg.w),H=tw(pg.h),M=tw(s.margin),CW=W-2*M,UH=pg.h-2*s.margin;
 return docxPackage(esBuildBody(sp,s,CW,UH),s,W,H,M,true);}
async function doEsheet(){
 if(typeof exporting!=='undefined'&&exporting)return;
 const btn=$('esExport');if(btn)btn.disabled=true;
 try{
  if(ES.useLogo&&!esLogoPNG&&esLogoUrl)esLogoPNG=await rasterizeLogo(esLogoUrl);
  if(ES.useLogo&&!esLogoPNG&&state.logo&&!logoPNG)logoPNG=await rasterizeLogo(state.logo);
  const bytes=await zipPack(buildEsheetFiles()),sp=esSpec();
  const name=`${B().code}-E-Sheet-${ES.mode==='custom'?'Custom':ES.mode==='full'?'Full':'V'+String(state.seed).padStart(2,'0')}.docx`;
  download(bytes,name,'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  toast('Saved '+name+' · '+esSummary(sp),'ok');
 }catch(err){console.error(err);toast('Could not build the e-sheet — '+(err&&err.message?err.message:'unexpected error'),'err');}
 finally{if(btn)btn.disabled=false;}}

/* ── Panel ── */
const ES_CHECKS=[['esCover','cover'],['esResponse','response'],['esRough','rough'],['esBack','backPages'],['esBoard','boardBubbles'],['esMarks','showMarks'],['esMcqOn','mcqOn'],['esShortOn','shortOn'],['esLongOn','longOn'],['esUseLogo','useLogo']];
const ES_NUMS=[['esMcqN','mcqN'],['esMcqCols','mcqCols'],['esShortN','shortN'],['esShortAttempt','shortAttempt'],['esShortPer','shortPerPage'],['esLongN','longN'],['esLongAttempt','longAttempt'],['esLongParts','longParts'],['esLongPages','longPages'],['esPitch','pitch']];
const ES_TEXTS=[['esName','name'],['esNameUr','nameUr'],['esTitle','title'],['esSubject','subject']];
function esPaint(){
 if(!$('esMode'))return;
 document.querySelectorAll('#esMode button').forEach(b=>{const on=b.dataset.v===ES.mode;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
 $('esCustom').classList.toggle('hidden',ES.mode!=='custom');
 const full=ES.mode==='full';
 ES_CHECKS.forEach(([id,k])=>{$(id).checked=ES[k];});
 ['esCover','esResponse','esRough'].forEach(id=>{$(id).disabled=full;if(full)$(id).checked=true;});
 ES_TEXTS.forEach(([id,k])=>{if(document.activeElement!==$(id))$(id).value=ES[k];});
 $('esName').placeholder=state.institute||'Institute / board name';$('esSubject').placeholder=(typeof B==='function'&&B().subject)||'Subject';
 ES_NUMS.forEach(([id,k])=>{if(document.activeElement!==$(id))$(id).value=ES[k];});
 ['esMcqBox','esShortBox','esLongBox'].forEach((id,i)=>$(id).classList.toggle('off',![ES.mcqOn,ES.shortOn,ES.longOn][i]));
 $('esLogoInfo').textContent=!ES.useLogo?'Logo off':esLogoUrl?'Using the e-sheet logo uploaded here':state.logo?'Using the paper logo (Header → logo)':'No logo yet — upload one';
 $('esLogoClear').classList.toggle('hidden',!esLogoUrl);
 let sp=null,msg='',bad=false;
 try{sp=esSpec();bad=esSpecEmpty(sp);msg=bad?(ES.mode==='paper'?'The current paper has no sections.':'Tick at least one section.'):esSummary(sp)+(sp.marks!=null&&ES.showMarks&&ES.mode!=='custom'?` · ${sp.marks} marks`:'');}catch(e){bad=true;msg='Not ready yet';}
 $('esSummary').textContent=msg;$('esSummary').classList.toggle('warn',bad);$('esExport').disabled=bad;}
function esWire(){
 if(!$('esMode'))return;
 const bump=()=>{esSave();esPaint();};
 document.querySelectorAll('#esMode button').forEach(b=>b.addEventListener('click',()=>{ES.mode=b.dataset.v;bump();}));
 ES_CHECKS.forEach(([id,k])=>$(id).addEventListener('change',e=>{ES[k]=e.target.checked;bump();}));
 ES_TEXTS.forEach(([id,k])=>$(id).addEventListener('input',e=>{ES[k]=e.target.value.slice(0,120);bump();}));
 ES_NUMS.forEach(([id,k])=>{
  $(id).addEventListener('input',e=>{const v=parseInt(e.target.value,10);if(!isFinite(v))return;ES[k]=clamp(v,ES_LIMITS[k][0],ES_LIMITS[k][1]);bump();});
  $(id).addEventListener('change',e=>{e.target.value=ES[k];});});
 $('esLogoPick').addEventListener('click',()=>$('esLogoFile').click());
 $('esLogoFile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f)return;
  if(f.size>3e6){toast('Image is larger than 3 MB — pick a smaller logo.','warn');e.target.value='';return;}
  const r=new FileReader();r.onload=async()=>{esLogoUrl=await downscaleLogo(r.result,520);if(!safeImgSrc(esLogoUrl)){esLogoUrl='';toast('That image type is not supported.','warn');return;}
   esLogoPNG=await rasterizeLogo(esLogoUrl);idbSet('eslogo',esLogoUrl);ES.useLogo=true;bump();toast('E-sheet logo saved','ok');};
  r.readAsDataURL(f);e.target.value='';});
 $('esLogoClear').addEventListener('click',()=>{esLogoUrl='';esLogoPNG=null;idbSet('eslogo','');esPaint();toast('E-sheet logo removed — the paper logo will be used','info');});
 $('esExport').addEventListener('click',doEsheet);
}

;
/* === dev/src/app/app-analysis.js === */
"use strict";
/* ══════════ ANALYSIS ══════════ */
let lastMeasuredSheetHeight=0;
function analyse(){
 const b=B(),sch=plan.sch,all=[];
 built.mcq.forEach(m=>all.push({ch:m.ch,txt:m.en+' '+m.o.map(o=>o[0]).join(' '),ex:m.ex}));
 built.short.forEach(p=>p.items.forEach(q=>all.push({ch:q.ch,txt:q.en,ex:q.ex})));
 built.long.forEach(q=>{if(q.parts&&q.parts.length)q.parts.forEach(p=>all.push({ch:p.ch,txt:p.en,ex:p.ex}));else all.push({ch:q.ch,txt:q.en,ex:q.ex});});
 const hits=b.exRules.map(e=>({e,n:all.filter(a=>e.re.test(a.txt)).length}));
 const exItems=all.filter(a=>a.ex).length,conf=[];
 const am={};built.mcq.forEach(q=>am[q.ch]=(am[q.ch]||0)+1);
 const t=schemeTotals(sch);
 if(secM())conf.push({label:'MCQ spread matches scheme',ok:state.mcqCount===t.mcq&&Object.keys(sch.mcq).every(c=>(am[c]||0)===(sch.mcq[c]||0)||!plan.chs.includes(+c)),got:state.mcqCount+'/'+t.mcq});
 if(secS())conf.push({label:'Short parts × printed',ok:state.shortParts===t.parts&&t.printed.every(p=>p===state.shortPrinted),got:state.shortParts+'×'+state.shortPrinted});
 if(secS())conf.push({label:'Attempt per short part',ok:built.short.every((p,i)=>p.attempt===(sch.short[i%sch.short.length].attempt)),got:built.short.map(p=>p.attempt).join('·')});
 const lok=built.longMode==='groups'?built.longGroups.every(g=>g.questions.every(q=>q.parts.every((p,i)=>p.candidates.includes(p.ch)&&(p.chapterRule.type!=='different-from-a'||p.ch!==q.parts[0].ch)))):built.long.length===sch.long.length&&built.long.every((q,i)=>sch.long[i].includes(q.ch));
 if(secL()&&state.pairing!==false)conf.push({label:built.longMode==='groups'?'Long parts follow chapter rules':'Long chapters follow scheme',ok:lok,got:built.longMode==='groups'?built.longGroups.flatMap(g=>g.questions.flatMap(q=>q.parts.map(p=>p.label+':'+p.ch))).join(' · '):built.long.map(q=>q.ch).join('·')});
 if(secM()&&secS()&&secL())conf.push({label:'Paper totals '+t.total+' marks',ok:plan.marks.total===t.total,got:plan.marks.total+''});
 if(state.alp){conf.push({label:'Excluded unit '+b.alpEx.join(', ')+' absent',ok:!all.some(a=>b.alpEx.includes(a.ch)),got:all.some(a=>b.alpEx.includes(a.ch))?'present':'absent'});
  conf.push({label:'Excluded topics withheld',ok:exItems===0,got:exItems+' items'});}
 const crossN=built.slots.filter(s=>s.ch!==s.planCh).length;
 return{all,hits,exItems,conf,confOk:conf.filter(c=>c.ok).length,items:all.length,crossN};
}
const CHK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>';
const WRN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9.5 17H2.5z"/><path d="M12 9v5M12 17.4v.1"/></svg>';
function paintSections(){
 const on={m:secM(),s:secS(),l:secL()},mk=plan.marks;
 [['grpMcq',on.m],['grpShort',on.s],['grpLong',on.l]].forEach(([id,v])=>{const e=$(id);if(e)e.classList.toggle('off',!v);});
 $('secM').textContent=on.m?built.mcq.length+' questions · '+mk.mcq+' marks':'off — no MCQ part, no OMR';
 $('secS').textContent=on.s?built.short.reduce((n,p)=>n+p.items.length,0)+' questions in '+built.short.filter(p=>p.items.length).length+' parts · '+mk.short+' marks':'off';
 $('secL').textContent=on.l?built.long.length+' printed · '+(built.longMode==='groups'?plan.longGroups.map(g=>'attempt '+g.attempt+'/'+g.questions.length).join(', '):'attempt '+state.longAttempt)+' · '+mk.long+' marks':'off';
 $('secEm').textContent=[on.m&&'MCQ',on.s&&'Short',on.l&&'Long'].filter(Boolean).join(' + ');
 if(!on.m)$('mcqEm').textContent='off';if(!on.s)$('shortEm').textContent='off';if(!on.l)$('longEm').textContent='off';}
function paintLedger(){paintSections();
 const a=analyse(),mk=plan.marks,b=B(),sch=plan.sch,np=Object.keys(overrides).length,t=schemeTotals(sch);
 $('tMarks').textContent=mk.total;$('tItems').textContent=a.items;$('tPins').textContent=np;
 $('ledTotal').textContent=mk.total;
 const ts=built.short.reduce((x,p)=>x+p.items.length,0);
 $('ledStruct').textContent=`${built.mcq.length} MCQ · ${ts} short · ${built.long.length} long`;
 $('barA').style.flexGrow=Math.max(1,mk.mcq);$('barA').textContent=mk.mcq;
 $('barB').style.flexGrow=Math.max(1,mk.short);$('barB').textContent=mk.short;
 $('barC').style.flexGrow=Math.max(1,mk.long);$('barC').textContent=mk.long;
 $('schName').textContent=sch.name;
 const first=longQ0();
 $('schRows').innerHTML=
  (secM()?`<div class="row"><div class="pip"></div><div class="nm">MCQ weighting</div><div class="ct"><b>${Object.keys(sch.mcq).filter(c=>sch.mcq[c]>0).sort((x,y)=>x-y).map(c=>'C'+c+'×'+sch.mcq[c]).join(' ')}</b></div></div>`:'')
  +(secS()?sch.short.map((p,i)=>`<div class="row"><div class="pip"></div><div class="nm">Q.${shortQ0()+i} short</div><div class="ct"><b>${Object.keys(p.ch).filter(c=>p.ch[c]>0).sort((x,y)=>x-y).map(c=>'C'+c+'×'+p.ch[c]).join(' ')}</b> · try ${p.attempt}</div></div>`).join(''):'')
  +(secL()?(sch.longGroups&&sch.longGroups.length?sch.longGroups.map(g=>`<div class="row"><div class="pip mag"></div><div class="nm">${esc(g.name)} · ${g.questions.length} printed</div><div class="ct">try <b>${g.attempt}</b> · ${g.questions[0].parts.map(p=>`(${p.label}) ${p.marks}m`).join(' + ')}</div></div>`).join(''):sch.long.map((al,i)=>`<div class="row"><div class="pip ${al.length>1?'mag':''}"></div><div class="nm">Q.${first+i} long ${al.length>1?'(either)':'(compulsory)'}</div><div class="ct"><b>Ch ${al.join(' or ')}</b></div></div>`).join('')):'')
  +`<div class="row"><div class="pip off"></div><div class="nm">Scheme total</div><div class="ct"><b>${t.total}</b> marks</div></div>`;
 const am={},as={},al={};
 built.mcq.forEach(q=>am[q.ch]=(am[q.ch]||0)+1);
 built.short.forEach(p=>p.items.forEach(q=>as[q.ch]=(as[q.ch]||0)+1));
 built.long.forEach(q=>{if(q.parts&&q.parts.length)q.parts.forEach(p=>al[p.ch]=(al[p.ch]||0)+1);else al[q.ch]=(al[q.ch]||0)+1;});
 const chs=[...new Set([...plan.chs,...Object.keys(am).map(Number),...Object.keys(as).map(Number),...Object.keys(al).map(Number)])].sort((x,y)=>x-y);
 $('allocBody').innerHTML=chs.map(c=>{const m=am[c]||0,s=as[c]||0,l=al[c]||0,k=caps(c);
  return `<tr><td>${c}. ${esc(b.names[c])}</td><td class="${m?'':'zero'}"><b>${m}</b><i>/${k.m}</i></td><td class="${s?'':'zero'}"><s>${s}</s><i>/${k.s}</i></td><td class="${l?'':'zero'}"><u>${l}</u><i>/${k.l}</i></td></tr>`;}).join('')
  +`<tr class="tot"><td>Printed total</td><td>${built.mcq.length}</td><td>${ts}</td><td>${built.long.length}</td></tr>`;
 $('allocEm').textContent=chs.length+' chapters'+(a.crossN?' · '+a.crossN+'↔':'');
 const mx=Math.max(1,...chs.map(c=>am[c]||0));
 $('dist').innerHTML=chs.map(c=>{const v=am[c]||0;return `<div class="dc"><div class="db ${v>=mx&&mx>1?'hi':''}" style="height:${Math.max(5,v/mx*100)}%"><em>${v}</em></div><small>C${c}</small></div>`;}).join('');
 $('spreadEm').textContent=built.mcq.length+' placed';
 $('shortRows').innerHTML=built.short.map(p=>{const g={};p.items.forEach(q=>g[q.ch]=(g[q.ch]||0)+1);
  return `<div class="row"><div class="pip"></div><div class="nm">Q.${p.q} · ${Object.keys(g).sort((x,y)=>x-y).map(c=>'C'+c+'×'+g[c]).join(' + ')}</div><div class="ct">try <b>${p.attempt}</b> = ${p.attempt*state.shortMark}</div></div>`;}).join('');
 $('longRows').innerHTML=built.long.map((q,i)=>q.parts&&q.parts.length?`<div class="row"><div class="pip"></div><div class="nm">Q.${q.no} · ${q.parts.map(p=>`(${esc(p.label)}) Ch ${p.ch} ${esc(b.names[p.ch])}`).join(' · ')}</div><div class="ct"><b>${q.marks} marks</b></div></div>`:`<div class="row"><div class="pip"></div><div class="nm">Q.${first+i} · Ch ${q.ch} ${esc(b.names[q.ch])}</div><div class="ct"><b>${state.longMark}</b></div></div>`).join('');
 $('pinEm').textContent=np;
 const pk=Object.keys(overrides);
 $('pinRows').innerHTML=pk.length?pk.map(k=>{const s=slotMap[k];if(!s)return'';
  return `<div class="row"><div class="pip mag"></div><div class="nm">${esc(s.label)} · Ch ${s.ch}${s.ch!==s.planCh?' ↔':''}</div><button class="xb" data-unpin="${k}">✕</button></div>`;}).join('')
  :'<div class="empty">No pinned questions yet.<br>Click a question on the paper and press 📌.</div>';
 $('confEm').textContent=a.confOk+' / '+a.conf.length;
 $('confRows').innerHTML=a.conf.map(c=>`<div class="row"><div class="pip ${c.ok?'':'warn'}"></div><div class="nm">${esc(c.label)}</div><div class="ct"><b>${c.got}</b></div></div>`).join('')
  +(a.crossN?`<div class="row"><div class="pip warn"></div><div class="nm">Cross-chapter picks</div><div class="ct"><b>${a.crossN}</b></div></div>`:'');
 const good=a.confOk===a.conf.length&&!a.crossN;
 $('ledDot').style.background=good?'var(--green)':'var(--amber)';
 $('ledDot').style.boxShadow='0 0 10px '+(good?'var(--green)':'var(--amber)');
 const th=a.hits.reduce((x,y)=>x+y.n,0);
 $('exEm').textContent=state.alp?(th===0?'clean':th+' hits'):(th+' allowed');
 $('exEm').style.color=state.alp?(th===0?'var(--green)':'var(--red)'):'var(--amber)';
 $('exList').innerHTML=a.hits.map(x=>`<div class="ex ${x.n>0?'hit':''}">${x.n>0?WRN:CHK}<div><b>Unit ${esc(x.e.u)} — ${esc(x.e.name)}</b><span>${esc(x.e.pp)} · ${x.n} ${state.alp?'match':'in play'}</span></div></div>`).join('');
 const nUp=state.copyStyle!=='stack'&&[2,4].includes(+state.nUp)?+state.nUp:1;
 const pg=nUp>1?PAGES.a4:PAGES[state.page],usable=pg.h*96/72-state.margin*2*96/72;
 const nupEl=nUp>1?$('nupMeasure'):null,sheetEl=nupEl||$('sheet');
 const measured=sheetEl?Math.max(sheetEl.offsetHeight||0,sheetEl.scrollHeight||0):0;
 if(measured>0&&Number.isFinite(measured))lastMeasuredSheetHeight=measured;
 let est=lastMeasuredSheetHeight>0?Math.max(1,Math.ceil(lastMeasuredSheetHeight/usable)):null;
 if(est&&state.omr&&built.mcq.length&&state.omrNewPage)est++;
 const smallFont=state.enSize<11||(urduOn()&&state.urSize<11);
 const pgTxt=`${pg.label} · ${est?`${est} page${est>1?'s':''}`:'Measuring…'}${nUp>1?` · ${nUp}/page`:''}${smallFont?` · ${state.enSize}pt!`:''}`;
 const tagEl=$('tagPages');tagEl.textContent=pgTxt;
 const pill=tagEl.closest('.tl');if(pill){pill.classList.remove('ok','am','warn','bad');pill.classList.add(smallFont?'warn':est===1?'ok':'am');}
 const lb=$('layoutPageBadge');if(lb)lb.textContent=est?`${pg.label} · ${est} page${est>1?'s':''}${nUp>1?` (${nUp} per page)`:''}`:'Measuring page count…';
 const ls=$('layoutPageHint');if(ls)ls.textContent=est===1?(smallFont?`Fits 1 page, but font is ${state.enSize} pt (below 11 pt).`:'Fits comfortably on 1 page.'):est>1?`Currently ${est} pages — Fit to one page tightens margins & gaps first, font last (min 10 pt).`:'Live estimate updates as you change layout.';
 $('tagSeed').textContent='Set V-'+String(state.seed).padStart(2,'0');
 $('tagStruct').textContent=`${built.mcq.length} MCQ · ${ts} Short · ${built.long.length} Long`;
 $('tagScheme').textContent=sch.name;
 const imgCount=(state.omr?built.mcq.length*4:0)+(state.logo&&logoPNG?1:0);
 $('srcNote').innerHTML=`<b>.docx ready.</b> ${a.items} questions · ${imgCount} images · ${urduOn()?'Urdu <b>'+state.urSize+'pt</b>, ':''}English <b>${state.enSize}pt</b>.<br><br>Scheme <u>${esc(sch.name)}</u>. Serials on <u>${urduOn()?'both sides':'one side'}</u>, no marks column. Lines <u>${state.hideLines?'hidden':'visible'}</u>. Margin <b>${state.margin}pt</b>. OMR at <b>${ZLABEL[state.omrPos]}</b>.${a.crossN?` <b>${a.crossN}</b> cross-chapter pick${a.crossN>1?'s':''}.`:''}`;
 $('stampTitle').textContent=good?'SCHEME COMPLIANT':'PAPER READY';
 $('stampSub').textContent=`CLASS ${state.grade} · ${mk.total} MARKS · V-${String(state.seed).padStart(2,'0')}`;
 $('modeBadge').classList.toggle('off',!state.alp);
 $('modeTxt').textContent=state.alp?'ALP On':'Full Book';
 $('gBadge').textContent='Class '+b.name;
}


;
/* === dev/src/app/app-presets.js === */
"use strict";
/* ══════════ PRESETS ══════════ */
const saveHidden=()=>LS.set('pp.hiddenFactory.v1',hiddenF);
const allPresets=()=>FACTORY.filter(p=>!hiddenF.includes(p.id)).concat(presets);
function presetMarks(p){const c=p.cfg,on=k=>(c[k]!==undefined?c[k]:state[k])!==false;
 const mc=!on('incMcq')&&(on('incShort')||on('incLong'))?0:(c.mcqCount!=null?c.mcqCount:state.mcqCount)*(c.mcqMark!=null?c.mcqMark:state.mcqMark);
 const att=c.shortAttempts||state.shortAttempts,parts=c.shortParts!=null?c.shortParts:state.shortParts,sm=c.shortMark!=null?c.shortMark:state.shortMark;
 let sh=0;if(on('incShort'))for(let i=0;i<parts;i++)sh+=(att[i]||0)*sm;
 const sid=c.sid||state.sid,grade=c.grade||state.grade,scheme=allSchemes().find(x=>x.id===(c.schemeId||state.schemeId)&&x.courseId===`${grade}-${sid}`),lng=scheme&&scheme.longGroups&&scheme.longGroups.length?scheme.longGroups.reduce((n,g)=>n+(g.totalMarks!=null?g.totalMarks:g.attempt*(g.questions[0]||{parts:[]}).parts.reduce((m,p)=>m+p.marks,0)),0):(c.longAttempt!=null?c.longAttempt:state.longAttempt)*(c.longMark!=null?c.longMark:state.longMark);
 return mc+sh+(on('incLong')?lng:0);}
function savePresets(){LS.set('pp.presets.v7',presets);if(typeof requestPersistStorage==='function')requestPersistStorage();}
function captureConfig(sc){const cfg={};sc.forEach(s=>SCOPES[s].keys.forEach(k=>{cfg[k]=JSON.parse(JSON.stringify(state[k]));}));return cfg;}
function applyPreset(p){if(!p)return;
 const cBefore=cid();
 p.scopes.forEach(s=>SCOPES[s].keys.forEach(k=>{if(p.cfg[k]!==undefined)state[k]=JSON.parse(JSON.stringify(p.cfg[k]));}));
 if(!BOOKS[cid()]||BOOKS[cid()].loading||!B().hasQuestions){const rb=B();state.grade=rb.grade;state.sid=rb.sid;}
 if(cid()!==cBefore){if(!p.cfg||p.cfg.timeObj===undefined)state.timeObj=0;if(!p.cfg||p.cfg.timeSubj===undefined)state.timeSubj=0;state.klass=B().name;syncSubject(state.grade,state.sid);coursePickerGrade=state.grade;overrides={};sticky={};activeSlot=null;paintCourseUI();}
 state.chapters=(state.chapters||[]).filter(c=>B().chapters.includes(c));
 if(!allSchemes().some(s=>s.id===state.schemeId&&s.courseId===cid()))state.schemeId=(offFor(cid())||{}).id||'';
 state.presetId=p.id;state.dirty=false;
 if(state.logo&&!logoPNG)rasterizeLogo(state.logo).then(x=>{logoPNG=x;syncUI();});
 buildChips();render();renderPresets();if(state.autoFit)fitZoom();
 toast('Applied “'+p.name+'”','ok');}
function renderPresets(){
 let list=allPresets().slice();
 if(preFilter==='mine')list=list.filter(p=>!p.factory);
 else if(preFilter==='factory')list=list.filter(p=>p.factory);
 else if(preFilter==='g9')list=list.filter(p=>(p.cfg.grade||p.grade)===9);
 else if(preFilter==='g10')list=list.filter(p=>(p.cfg.grade||p.grade)===10);
 else if(preFilter==='course')list=list.filter(p=>{const g=p.cfg&&p.cfg.grade||p.grade||9,sid=p.cfg&&p.cfg.sid||p.sid;const course=p.courseId||(sid?`${g}-${sid}`:(p.factory?null:`${g}-${DEFAULT_SUBJECT}`));return !course||course===cid();});
 if(preQuery.trim()){const q=preQuery.toLowerCase();list=list.filter(p=>(p.name+' '+(p.note||'')).toLowerCase().includes(q));}
 if(preSort==='name')list.sort((a,b)=>a.name.localeCompare(b.name));
 else if(preSort==='marks')list.sort((a,b)=>presetMarks(b)-presetMarks(a));
 else if(preSort==='grade')list.sort((a,b)=>(a.cfg.grade||a.grade)-(b.cfg.grade||b.grade));
 else list.sort((a,b)=>(b.created||0)-(a.created||0));
 $('preEm').textContent=presets.length+' saved';
 const hf=FACTORY.filter(p=>hiddenF.includes(p.id)).length;$('preRestoreF').classList.toggle('hidden',!hf);$('preRestoreF').textContent='Restore '+hf+' system preset'+(hf>1?'s':'');
 $('preList').innerHTML=list.length?list.map(p=>{const g=p.cfg.grade||p.grade||state.grade,sel=preSel.has(p.id);
  return `<div class="pcard ${state.presetId===p.id?'active':''} ${sel?'sel':''}" data-pid="${p.id}">
   <div class="pr1"><div class="pchk ${sel?'on':''}" data-chk="${p.id}">✓</div><div class="pn">${esc(p.name)}</div><span class="pbadge ${p.factory?'f':'u'}">${p.factory?'Factory':'Mine'}</span><span class="pbadge g${g}">${GRADE_LABELS[g]||g}</span></div>
   <div class="pmeta"><span><b>${presetMarks(p)}</b> marks</span><span>${p.scopes.length}/${ALLSC.length} groups</span></div>
   ${p.note?`<div class="pnote">${esc(p.note)}</div>`:''}
   <div class="pacts"><button class="pab go" data-apply="${p.id}">Apply</button><button class="pab" data-dup="${p.id}">Copy</button><button class="pab" data-edit="${p.id}" ${p.factory?'disabled title="System presets cannot be edited — use Copy"':''}>Edit</button><button class="pab del" data-del="${p.id}" title="${p.factory?'Hide this system preset (you can bring it back)':'Delete'}">${p.factory?'Remove':'Delete'}</button></div>
  </div>`;}).join(''):'<div class="empty">No presets match.<br>Save your current setup to start your library.</div>';
 $('bulkBar').classList.toggle('hidden',preSel.size===0);
 $('bulkTxt').textContent=preSel.size+' selected';}
function deletePresets(ids){
 const mine=presets.filter(p=>ids.includes(p.id)),fac=FACTORY.filter(p=>ids.includes(p.id)&&!hiddenF.includes(p.id));
 if(!mine.length&&!fac.length){toast('Nothing to remove.','warn');return;}
 const undo={mine:mine.map(p=>({p,i:presets.indexOf(p)})),fac:fac.map(p=>p.id)};
 presets=presets.filter(p=>!ids.includes(p.id));hiddenF=hiddenF.concat(undo.fac);ids.forEach(i=>preSel.delete(i));
 if(ids.includes(state.presetId)){state.presetId='';state.dirty=true;}
 savePresets();saveHidden();renderPresets();paintLedger();
 const n=mine.length+fac.length;
 toast(n+' preset'+(n>1?'s':'')+' removed','mag',{label:'Undo',fn(){
  undo.mine.sort((a,b)=>a.i-b.i).forEach(({p,i})=>presets.splice(Math.min(i,presets.length),0,p));hiddenF=hiddenF.filter(id=>!undo.fac.includes(id));
  savePresets();saveHidden();renderPresets();paintLedger();toast('Restored','ok');}});}
$('preRestoreF').addEventListener('click',()=>{hiddenF=[];saveHidden();renderPresets();toast('System presets restored','ok');});

/* ══════════ RENDER ══════════ */
const sheet=$('sheet'),wrap=$('sheetwrap'),stage=$('stage'),qtools=$('qtools');

;
/* === dev/src/app/app-history.js === */
"use strict";
/* ══════════ PAPER HISTORY ══════════
   Keeps the last HIST_MAX generated papers (recorded on .docx export, print, and "Save now") so a paper can be regenerated exactly:
   same course, scheme, chapters, seed (Set V-xx), pinned questions and layout settings. Stored in pp.history.v1, included in backups.
   Question TEXT is never copied; only ids, so edits to the bank show up on regeneration and removed questions are reported. */
const HIST_KEY='pp.history.v1',HIST_MAX=20,HIST_BYTES=400000;
/* Uses PPState accessors only (see src/app/app-state.js); never touches the shared globals directly. */
const HIST_SKIP=new Set(['logo','presetId','dirty']);
function cleanHistory(arr){
 if(!Array.isArray(arr))return[];const out=[];const str=(v,n)=>typeof v==='string'?v.slice(0,n):'';
 for(const e of arr){if(out.length>=HIST_MAX)break;if(!e||typeof e!=='object')continue;
  const course=str(e.course,60);if(!/^\d{1,2}-[a-z0-9-]+$/.test(course))continue;
  const seed=Math.round(+e.seed);if(!(seed>=1&&seed<=99))continue;
  const chapters=Array.isArray(e.chapters)?e.chapters.map(Number).filter(n=>Number.isInteger(n)&&n>0&&n<1000).slice(0,60):[];
  const pins={};if(e.pins&&typeof e.pins==='object'&&!Array.isArray(e.pins))Object.keys(e.pins).slice(0,400).forEach(k=>{const v=e.pins[k];if(k.length<=120&&(typeof v==='string'&&v.length<=80||Number.isFinite(v)))pins[k]=v;});
  const qids=Array.isArray(e.qids)?e.qids.filter(x=>typeof x==='string'&&x.length<=80).slice(0,400):[];
  const scheme=e.scheme?cleanScheme(e.scheme):null;
  out.push({id:str(e.id,40)||('h'+out.length),at:Number.isFinite(+e.at)?+e.at:0,course,seed,schemeId:str(e.schemeId,120),schemeName:str(e.schemeName,120),scheme,chapters,alp:!!e.alp,pins,qids,cfg:cleanCfg(e.cfg)});}
 return out;}
function histLoad(){return cleanHistory(LS.get(HIST_KEY,[]));}
function histSave(list){let l=list.slice(0,HIST_MAX);while(l.length>1&&JSON.stringify(l).length>HIST_BYTES)l.pop();return LS.set(HIST_KEY,l);}
function histSnapshot(){
 const cfg={};const st=PPState.get(),bt=PPState.built();Object.keys(DEF).forEach(k=>{if(!HIST_SKIP.has(k)&&k in st)cfg[k]=st[k];});
 const sc=allSchemes().find(s=>s.id===st.schemeId&&s.courseId===PPState.course())||null;
 return{id:'h'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),at:Date.now(),course:PPState.course(),seed:st.seed,schemeId:st.schemeId,schemeName:sc?sc.name:'',
  scheme:sc&&sc.custom?JSON.parse(JSON.stringify(sc)):null,chapters:(st.chapters||[]).slice(),alp:!!st.alp,pins:JSON.parse(JSON.stringify(PPState.pins())),
  qids:[...(bt.mcq||[]).map(q=>q.id),...(bt.short||[]).flatMap(p=>p.items.map(q=>q.id)),...(bt.long||[]).map(q=>q.id||(q.parts&&q.parts.map(x=>x.id).join('+'))||'')].filter(Boolean),cfg};}
/* Same paper twice in a row (same course, seed, chapters, scheme, pins, qids) is one entry. */
function histSig(e){return JSON.stringify([e.course,e.seed,e.schemeId,e.chapters,e.alp,e.pins,e.qids]);}
function recordHistory(){
 if(!PPState.built()||!PPState.plan()||!B().hasQuestions)return false;
 const e=histSnapshot(),list=histLoad();if(list.length&&histSig(list[0])===histSig(e))return false;
 histSave([e,...list.filter(x=>histSig(x)!==histSig(e))]);paintHistory();if(typeof requestPersistStorage==='function')requestPersistStorage();return true;}
function histRegenerate(id){
 const e=histLoad().find(x=>x.id===id);if(!e)return toast('That history entry is gone.','err');
 const book=BOOKS[e.course];if(book&&book.loading)return toast('That course is still loading — try again in a moment.','info');if(!book||!book.hasQuestions)return toast('That course is no longer available.','err');
 if(e.scheme&&!allSchemes().some(s=>s.id===e.scheme.id)){customSchemes.push(e.scheme);LS.set('pp.schemes.v7',customSchemes);}
 PPState.patch(JSON.parse(JSON.stringify(e.cfg)));const state=PPState.get();
 const m=e.course.match(/^(\d+)-(.+)$/);state.grade=+m[1];state.sid=m[2];coursePickerGrade=state.grade;
 state.alp=e.alp;state.chapters=e.chapters.filter(c=>book.chapters.includes(c));state.seed=e.seed;state.presetId='';
 state.schemeId=allSchemes().some(s=>s.id===e.schemeId&&s.courseId===e.course)?e.schemeId:((offFor(e.course)||{}).id||'');
 PPState.setPins(JSON.parse(JSON.stringify(e.pins)));PPState.clearSticky();activeSlot=null;
 paintCourseUI();buildChips();render();syncUI();markDirty&&markDirty();
 const nb=PPState.built(),have=new Set([...(nb.mcq||[]).map(q=>q.id),...(nb.short||[]).flatMap(p=>p.items.map(q=>q.id)),...(nb.long||[]).map(q=>q.id||(q.parts&&q.parts.map(x=>x.id).join('+'))||'')]);
 const missing=e.qids.filter(q=>!have.has(q)).length;
 toast(missing?'Regenerated Set V-'+String(e.seed).padStart(2,'0')+' — '+missing+' question(s) differ because the bank or scheme changed since.':'Regenerated Set V-'+String(e.seed).padStart(2,'0')+' exactly.',missing?'warn':'ok');}
/* Returns a Set of question IDs used in saved history for the given course (used by past-use avoidance). */
function pastUsedSet(courseId){
 const target=courseId||PPState.course(),out=new Set();
 histLoad().forEach(e=>{
  if(e.course!==target)return;
  (e.qids||[]).forEach(id=>{if(!id)return;out.add(id);if(id.includes('+'))id.split('+').forEach(p=>{if(p)out.add(p);});});
 });
 return out;}
/* Draws a fresh paper (new seed, pins cleared) keeping the exact course, scheme, chapters, marks, and layout. */
function newPaperSameSetup(){
 if(!activeCh().length){toast('Select at least one chapter first.','warn');return;}
 const st=PPState.get(),cur=cid(),usedSeeds=new Set(histLoad().filter(e=>e.course===cur).map(e=>e.seed));
 usedSeeds.add(st.seed);
 let next=0;
 for(let tries=0;tries<40;tries++){const cand=1+Math.floor(Math.random()*99);if(!usedSeeds.has(cand)){next=cand;break;}}
 if(!next)next=(st.seed%99)+1;
 if(next===st.seed)next=(st.seed%99)+1;
 st.seed=next;
 PPState.setPins({});PPState.clearSticky();activeSlot=null;
 const pastCount=st.avoidPast?pastUsedSet(cur).size:0;
 markDirty&&markDirty();render();syncUI();
 toast('New paper (Set V-'+String(next).padStart(2,'0')+') with same setup'+(pastCount?' · avoiding '+pastCount+' past-used question'+(pastCount===1?'':'s'):''),'ok');}
function histUsage(){let total=0,hist=0;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('pp.')){const n=k.length+(localStorage.getItem(k)||'').length;total+=n;if(k===HIST_KEY)hist=n;}}}catch(e){}return{hist,total};}
const fmtKB=n=>n<1024?n+' B':(n/1024).toFixed(1)+' KB';
function paintHistory(){
 const box=document.getElementById('historyList');if(!box)return;const list=histLoad(),u=histUsage();
 box.innerHTML=list.length?list.map(e=>{const bk=BOOKS[e.course],name=bk?bk.name+' · '+bk.subject:e.course;
  return `<div class="hist-row" data-id="${esc(e.id)}"><div><b>${esc(name)}</b><small>Set V-${String(e.seed).padStart(2,'0')} · ${esc(e.schemeName||'scheme')} · ${e.chapters.length} ch · ${e.qids.length} questions${Object.keys(e.pins).length?' · '+Object.keys(e.pins).length+' pinned':''} · ${e.at?esc(new Date(e.at).toLocaleString()):''}</small></div><span><button class="act" data-hist-go="${esc(e.id)}" aria-label="Regenerate this paper">Regenerate</button><button class="act" data-hist-del="${esc(e.id)}" aria-label="Delete this history entry">✕</button></span></div>`;}).join(''):'<div class="hint">No papers saved yet. A paper is recorded when you export or print it, or press “Save now”.</div>';
 const info=document.getElementById('historyUsage');if(info)info.textContent=`History: ${list.length} of ${HIST_MAX} papers · ${fmtKB(u.hist)} (all Paper Press data on this device: ${fmtKB(u.total)} of roughly 5 MB browser storage)`;
 const clr=document.getElementById('btnHistClear');if(clr)clr.disabled=!list.length;}
function initHistory(){
 const box=document.getElementById('historyList');if(!box)return;
 box.addEventListener('click',e=>{const g=e.target.closest('[data-hist-go]'),d=e.target.closest('[data-hist-del]');
  if(g)histRegenerate(g.dataset.histGo);else if(d){histSave(histLoad().filter(x=>x.id!==d.dataset.histDel));paintHistory();}});
 const save=document.getElementById('btnHistSave');if(save)save.addEventListener('click',()=>{toast(recordHistory()?'Saved to paper history.':'This exact paper is already the latest entry.','info');});
 const ns=document.getElementById('btnHistNewSame');if(ns)ns.addEventListener('click',newPaperSameSetup);
 const clr=document.getElementById('btnHistClear');if(clr)clr.addEventListener('click',()=>{if(!histLoad().length)return;if(!confirm('Delete all saved paper history on this device? This cannot be undone (your presets, schemes and current paper are not touched).'))return;try{localStorage.removeItem(HIST_KEY);}catch(x){}paintHistory();toast('Paper history cleared.','ok');});
 paintHistory();}

;
/* === dev/src/app/app-render.js === */
"use strict";
function syncSheetFrame(pg){
 const nUp=state.copyStyle!=='stack'&&[2,4].includes(+state.nUp)?+state.nUp:1;
 if(nUp===2){sheet.style.width=(PAGES.a4.h*96/72)+'px';sheet.style.padding='0';sheet.style.background='#fff';sheet.style.boxShadow='';return;}
 if(nUp===4){sheet.style.width=(PAGES.a4.w*96/72)+'px';sheet.style.padding='0';sheet.style.background='#fff';sheet.style.boxShadow='';return;}
 sheet.style.width=(pg.w*96/72)+'px';if(state.sheetMode==='two'){sheet.style.padding='0';sheet.style.background='transparent';sheet.style.boxShadow='none';}else{sheet.style.padding=(state.margin*96/72)+'px';sheet.style.background='';sheet.style.boxShadow='';}}
function render(){plan=makePlan();built=build();announceBuildNotes();const pg=PAGES[state.page];
 syncSheetFrame(pg);
 sheet.innerHTML=paperInner(state,'screen');
 typesetMathIn(sheet);
 bindSheet();applyZoom();paintLedger();syncUI();updatePrint();saveState();if(typeof esPaint==='function')esPaint();}
function repaint(){plan=makePlan();built=build();announceBuildNotes();const pg=PAGES[state.page];
 syncSheetFrame(pg);sheet.innerHTML=paperInner(state,'screen');
 typesetMathIn(sheet);
 bindSheet();applyZoom();paintLedger();updatePrint();saveState();}
function applyZoom(){const z=state.zoom/100;sheet.style.setProperty('--z',`scale(${z})`);
 sheet.style.transform=`scale(${z})`;wrap.style.width=(sheet.offsetWidth*z)+'px';wrap.style.height=(sheet.offsetHeight*z)+'px';positionTools();}
/* Fit the whole page width into the stage. A phone needs about 40% for an A4 page, so the old 65% floor cut the right-hand (Urdu) column off. */
function fitZoom(){if(stage.clientWidth<50)return;const pad=window.innerWidth<=760?14:40;const z=clamp(Math.floor((stage.clientWidth-pad)/sheet.offsetWidth*100),25,150);
 state.zoom=z;state.autoFit=true;$('rZm').value=z;$('vZm').textContent=z+'%';applyZoom();}
const pStyle=document.createElement('style');document.head.appendChild(pStyle);
function updatePrint(){
 const nUp=state.copyStyle!=='stack'&&[2,4].includes(+state.nUp)?+state.nUp:1;
 if(nUp===2){pStyle.textContent='@media print{@page{size:841.9pt 595.3pt;margin:0;}}';return;}
 if(nUp===4){pStyle.textContent='@media print{@page{size:595.3pt 841.9pt;margin:0;}}';return;}
 const pg=PAGES[state.page];pStyle.textContent=`@media print{@page{size:${pg.w}pt ${pg.h}pt;margin:${state.margin}pt;}}`;}
function markDirty(){if(state.presetId)state.dirty=true;}
function bindSheet(){
 sheet.querySelectorAll('[data-slot]').forEach(t=>t.addEventListener('click',e=>{
  if(!state.qTools)return;e.stopPropagation();
  activeSlot=(activeSlot===t.dataset.slot)?null:t.dataset.slot;highlight();}));
 const hd=$('omrHandle');if(hd)hd.addEventListener('pointerdown',startOmrDrag);}
function highlight(){
 sheet.querySelectorAll('tr.qsel').forEach(t=>t.classList.remove('qsel'));
 if(!activeSlot||!state.qTools){qtools.classList.remove('show');return;}
 sheet.querySelectorAll(`[data-slot="${activeSlot}"]`).forEach(r=>r.classList.add('qsel'));
 const s=slotMap[activeSlot];if(!s){qtools.classList.remove('show');return;}
 $('qtl').textContent=s.label+' · Ch '+s.ch+(s.ch!==s.planCh?' ↔':'');
 qtools.querySelector('[data-a=pin]').classList.toggle('act-on',!!overrides[activeSlot]);
 qtools.classList.add('show');positionTools();}
function positionTools(){
 if(!activeSlot||!qtools.classList.contains('show'))return;
 const t=sheet.querySelector(`[data-slot="${activeSlot}"]`);if(!t)return;
 const r=t.getBoundingClientRect(),w=wrap.getBoundingClientRect(),tw2=qtools.offsetWidth||150,th=qtools.offsetHeight||38;
 let x=r.right-w.left-tw2-6,y=r.top-w.top-th-8;
 if(y<4)y=r.bottom-w.top+8;
 x=clamp(x,4,Math.max(4,w.width-tw2-4));y=clamp(y,4,Math.max(4,w.height-th-4));
 qtools.style.left=x+'px';qtools.style.top=y+'px';}
/* A replacement is not a pin: unpinned slots keep the new question (sticky) until the next shuffle or until it falls
   outside the selected chapters/topics. A slot that was already pinned keeps its pin on the new question. */
function placeInSlot(key,id){if(overrides[key])overrides[key]=id;else{sticky[key]=id;}}
const slotPartOk=s=>q=>{if(s.type!=='long'||!q.part)return true;const L=String(s.partLabel||'').replace(/[^a-z]/gi,'').toLowerCase();return !L||q.part===L;};
function randomReplace(key){
 const s=slotMap[key];if(!s)return;const cur=qById(s),other=usedElsewhere(key);
 const ch=activeCh().includes(s.planCh)?s.planCh:s.ch;
 const cands=pool(s.type,ch).filter(slotPartOk(s)).filter(q=>(!cur||q.id!==cur.id)&&(!state.noDup||!other.has(q.id)));
 if(!cands.length){toast('No other '+s.type+' question in Chapter '+ch+' within your selected topics. Use ☰ to browse.','warn');return;}
 placeInSlot(key,cands[Math.floor(Math.random()*cands.length)].id);
 markDirty();repaint();flash(key);
 toast(s.label+' replaced from Chapter '+ch+(overrides[key]?' (still pinned)':''),'mag');}
function flash(key){requestAnimationFrame(()=>{sheet.querySelectorAll(`[data-slot="${key}"]`).forEach(r=>{r.classList.add('qflash');setTimeout(()=>r.classList.remove('qflash'),1000);});});}
function togglePin(key){
 const s=slotMap[key];if(!s)return;
 if(overrides[key]){sticky[key]=overrides[key];delete overrides[key];toast(s.label+' released','info');}
 else{const q=qById(s);if(!q)return;overrides[key]=q.id;delete sticky[key];toast(s.label+' pinned — survives every shuffle','ok');}
 markDirty();repaint();highlight();}
qtools.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!activeSlot)return;e.stopPropagation();
 if(b.dataset.a==='rand')randomReplace(activeSlot);
 else if(b.dataset.a==='pin')togglePin(activeSlot);
 else openPicker(activeSlot);});
document.addEventListener('click',e=>{
 if(e.target.closest('.qtools')||e.target.closest('[data-slot]')||e.target.closest('.drawer')||e.target.closest('.rail')||e.target.closest('.ledger'))return;
 if(activeSlot){activeSlot=null;highlight();}});
stage.addEventListener('scroll',()=>requestAnimationFrame(positionTools),{passive:true});

/* ══════════ OMR DRAG ══════════ */
let drag=null;
function startOmrDrag(e){e.preventDefault();e.stopPropagation();
 const ghost=document.createElement('div');ghost.className='dragghost';ghost.textContent='OMR RESPONSE PART';
 document.body.appendChild(ghost);document.body.classList.add('dragging');
 drag={ghost,zone:null};moveGhost(e.clientX,e.clientY);
 window.addEventListener('pointermove',onDragMove);window.addEventListener('pointerup',onDragUp,{once:true});}
function moveGhost(x,y){if(!drag)return;drag.ghost.style.left=x+'px';drag.ghost.style.top=(y-26)+'px';}
function onDragMove(e){if(!drag)return;moveGhost(e.clientX,e.clientY);
 drag.ghost.style.display='none';const el=document.elementFromPoint(e.clientX,e.clientY);drag.ghost.style.display='';
 const z=el&&el.closest?el.closest('.dropzone'):null;
 sheet.querySelectorAll('.dropzone').forEach(d=>d.classList.remove('over'));
 if(z){z.classList.add('over');drag.zone=z.dataset.zone;}else drag.zone=null;}
function onDragUp(){window.removeEventListener('pointermove',onDragMove);
 const z=drag&&drag.zone;if(drag){drag.ghost.remove();drag=null;}
 document.body.classList.remove('dragging');
 sheet.querySelectorAll('.dropzone').forEach(d=>d.classList.remove('over'));
 if(z&&z!==state.omrPos){state.omrPos=z;markDirty();repaint();syncUI();toast('OMR moved to '+ZLABEL[z],'mag');}}

/* ══════════ DRAWER ══════════ */
let _retFocus=null;
function openDrawer(){_retFocus=document.activeElement;const d=$('drawer');d.inert=false;d.classList.add('on');$('scrim').classList.add('on');setTimeout(()=>{const f=d.querySelector('input:not(.hidden),select,textarea,.dlist button,.dfoot button');if(f)f.focus();},80);}
function closeDrawer(){$('drawer').classList.remove('on');$('drawer').inert=true;if(_retFocus&&_retFocus.focus&&document.contains(_retFocus))_retFocus.focus();_retFocus=null;$('scrim').classList.remove('on');drawerMode=null;drawerSlot=null;schDraft=null;schEditId=null;}
$('dClose').addEventListener('click',closeDrawer);
$('scrim').addEventListener('click',closeDrawer);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('drawer').classList.contains('on'))closeDrawer();else if(activeSlot){activeSlot=null;highlight();}}});
function drawerShow(kind){
 $('dSearchWrap').classList.toggle('hidden',kind!=='pick');
 $('dList').classList.toggle('hidden',kind!=='pick');
 $('dForm').classList.toggle('hidden',kind==='pick');}
function openPicker(key){
 const s=slotMap[key];if(!s)return;
 drawerMode='pick';drawerSlot=key;drawerQuery='';drawerFilter='all';drawerCh='all';drawerEx=false;
 $('dTitle').innerHTML='Choose any question<small>'+esc(s.label)+' · slot chapter '+s.planCh+' — '+esc(B().names[s.planCh])+'</small>';
 drawerShow('pick');
 $('dSearch').value='';$('dEx').classList.remove('on');
 const b=B();
 $('dChap').innerHTML='<option value="all">All chapters — whole '+esc(b.name)+' book</option><option value="slot">Slot chapter '+s.planCh+' — '+esc(b.names[s.planCh])+'</option>'+b.chapters.map(c=>`<option value="${c}">Ch ${c} — ${esc(b.names[c])}</option>`).join('');
 $('dChap').value='all';
 document.querySelectorAll('#dFilter button').forEach(x=>x.classList.toggle('on',x.dataset.v==='all'));
 $('dFoot').innerHTML='<button id="dpRand" title="Random pick among the shown questions that are inside your selected chapters and topics">Random from shown</button><button class="pri" id="dpPin">'+(overrides[key]?'Release pin':'Pin current')+'</button>';
 $('dpRand').addEventListener('click',()=>{const list=pickerItems().filter(x=>!x._dis);
  if(!list.length){toast('Nothing available in this view.','warn');return;}
  const inSet=scopeSet(slotMap[key].type),ok=list.filter(q=>inSet.has(q.id)&&slotPartOk(slotMap[key])(q));
  if(!ok.length){toast('None of the shown questions is in your selected chapters and topics.','warn');return;}
  const q=ok[Math.floor(Math.random()*ok.length)];
  placeInSlot(key,q.id);markDirty();const k=key;closeDrawer();repaint();flash(k);
  toast(slotMap[k].label+' ← Ch '+q.ch+' (random)','mag');});
 $('dpPin').addEventListener('click',()=>{togglePin(key);closeDrawer();});
 renderPicker();openDrawer();setTimeout(()=>$('dSearch').focus(),320);}
function pickerItems(){
 const s=slotMap[drawerSlot],b=B(),cur=qById(s),other=usedElsewhere(drawerSlot),pinned=new Set(Object.values(overrides));
 let chs=drawerCh==='all'?b.chapters.slice():drawerCh==='slot'?[s.planCh]:[+drawerCh];
 let items=[];chs.forEach(c=>{const cat=contentConfig(c);(b[s.type][c]||[]).forEach(q=>{if(!drawerEx&&(q.ex||alpBlocked(q,c,cat)))return;items.push(q);});});
 if(drawerQuery.trim()){const q=drawerQuery.toLowerCase();items=items.filter(x=>(x.en+(isBilingualCourse()?' '+x.ur:'' )).toLowerCase().includes(q));}
 if(drawerFilter==='free')items=items.filter(x=>(cur&&x.id===cur.id)||!other.has(x.id));
 if(drawerFilter==='pinned')items=items.filter(x=>pinned.has(x.id));
 return items.map(q=>Object.assign({},q,{_cur:cur&&q.id===cur.id,_dis:!(cur&&q.id===cur.id)&&state.noDup&&other.has(q.id)}));}
function renderPicker(){
 if(drawerMode!=='pick')return;
 const s=slotMap[drawerSlot],b=B(),items=pickerItems(),other=usedElsewhere(drawerSlot),inSet=scopeSet(s.type),cfg={},xcl=q=>q.ex||qAlpExcluded(q,q.ch,cfg[q.ch]||(cfg[q.ch]=contentConfig(q.ch)));
 const scope=drawerCh==='all'?'whole book':drawerCh==='slot'?('Ch '+s.planCh):('Ch '+drawerCh);
 $('dMeta').innerHTML=`<b>${items.length}</b> in ${scope} · <b>${other.size}</b> used elsewhere${drawerEx?' · <b>excluded shown</b>':''}`;
 $('dList').innerHTML=items.length?items.map(q=>{
  const cross=q.ch!==s.planCh;let opts='';
  if(s.type==='mcq')opts=`<div class="popts">${q.o.map((o,k)=>`<div class="popt ${k===q.a?'ok':''}">${'ABCD'[k]}. ${richHtml(o[0])}${figureHtml(q.of&&q.of[k],q.oa&&q.oa[k],'option')}${k===q.a?' ✓':''}</div>`).join('')}</div>`;
  return `<div class="qcard ${q._cur?'cur':''} ${q._dis?'dis':''}" data-qid="${q.id}">
   <div class="qtop"><span class="chb ${cross?'other':''}">Ch ${q.ch} · ${esc(b.names[q.ch])}</span></div>
   <div class="en">${richHtml(q.en)}${figureHtml(q.figure,q.figureAlt)}</div>${isBilingualCourse()?`<div class="ur">${richHtml(q.ur)}</div>`:''}${opts}
   <div class="pbadges">${q._cur?'<span class="pbg cur">In this slot</span>':''}${q._dis?'<span class="pbg used">Already on paper</span>':''}${xcl(q)?'<span class="pbg ex">ALP excluded</span>':''}${!q._cur&&!inSet.has(q.id)?'<span class="pbg used">Outside selection</span>':''}${(questionTags(q).topics||[]).map(id=>'<span class="pbg">Topic: '+esc((contentConfig(q.ch).topics.find(x=>x.id===id)||{name:id}).name)+'</span>').join('')}${(questionTags(q).exercises||[]).map(id=>'<span class="pbg">Exercise: '+esc((contentConfig(q.ch).exercises.find(x=>x.id===id)||{name:id}).name)+'</span>').join('')}${overrides[drawerSlot]===q.id?'<span class="pbg cur">Pinned</span>':''}${cross&&!q._cur?'<span class="pbg used">Cross-chapter</span>':''}</div>
  </div><div class="qtag-tools"><button data-tag-topic="${q.id}" data-tag-ch="${q.ch}">Tag topic</button><button data-tag-exercise="${q.id}" data-tag-ch="${q.ch}">Tag exercise</button></div>`;}).join(''):'<div class="empty">Nothing matches this view.<br>Widen the chapter filter, clear the search, or allow excluded items.</div>';typesetMathIn($('dList'));}
$('dSearch').addEventListener('input',e=>{drawerQuery=e.target.value;renderPicker();});
$('dChap').addEventListener('change',e=>{drawerCh=e.target.value;renderPicker();});
$('dEx').addEventListener('click',()=>{drawerEx=!drawerEx;$('dEx').classList.toggle('on',drawerEx);renderPicker();
 if(drawerEx)toast('ALP-excluded questions visible — picking one is flagged in the blueprint.','warn');});
document.querySelectorAll('#dFilter button').forEach(b=>b.addEventListener('click',()=>{
 drawerFilter=b.dataset.v;document.querySelectorAll('#dFilter button').forEach(x=>x.classList.toggle('on',x===b));renderPicker();}));
$('dList').addEventListener('click',e=>{const topic=e.target.closest('[data-tag-topic]'),exercise=e.target.closest('[data-tag-exercise]');if(topic){assignQuestionTag(topic.dataset.tagTopic,+topic.dataset.tagCh,'topics');renderPicker();return;}if(exercise){assignQuestionTag(exercise.dataset.tagExercise,+exercise.dataset.tagCh,'exercises');renderPicker();return;}const c=e.target.closest('.qcard');if(!c||c.classList.contains('dis'))return;
 const k=drawerSlot,sl=slotMap[k],picked=findAny(sl.type,c.dataset.qid),outside=!inScope(sl.type,picked);
 /* an in-scope pick simply replaces the question; one outside the selection can only be kept by pinning it */
 if(outside){overrides[k]=c.dataset.qid;delete sticky[k];}else placeInSlot(k,c.dataset.qid);markDirty();
 closeDrawer();repaint();flash(k);
 const s=slotMap[k];toast(s.label+' ← Chapter '+s.ch+(outside?' — pinned, because it is outside your selected chapters/topics':''),outside?'warn':'ok');});


;
/* === dev/src/app/app-editors.js === */
"use strict";
/* ══════════ PRESET FORM ══════════ */
function openPresetForm(id){
 const p=id?presets.find(x=>x.id===id):null;
 drawerMode='preset';drawerShow('form');
 $('dTitle').innerHTML=(p?'Edit preset':'Save current setup')+'<small>Stored in this browser · applies only the groups you tick</small>';
 const scopes=p?p.scopes:ALLSC.slice(),form=$('dForm');
 form.innerHTML=`
  <div class="fld"><label>Preset name</label><input type="text" id="pfName" value="${p?esc(p.name):''}" placeholder="e.g. Monthly test — 9th — April"></div>
  <div class="fld"><label>Note (optional)</label><textarea id="pfNote" placeholder="What is this paper for?">${p?esc(p.note||''):''}</textarea></div>
  <div class="fld"><label>Groups captured</label>
   <div class="scope">${ALLSC.map(k=>`<div class="tg ${scopes.includes(k)?'on':''}" data-sc="${k}"><div><span>${SCOPES[k].label}</span><small>${SCOPES[k].keys.length} settings</small></div><div class="sw"></div></div>`).join('')}</div>
   <div class="quick" style="margin-top:8px"><button class="qb" id="scAll">Select all</button><button class="qb" id="scNone">Clear</button></div></div>
  <div class="fld"><label>Snapshot</label><div class="hint" id="pfSnap"></div></div>`;
 const upd=()=>{const sc=[...form.querySelectorAll('[data-sc].on')].map(e=>e.dataset.sc);
  $('pfSnap').innerHTML=`Class <b>${state.grade}</b> · ${plan.marks.total} marks · scheme <u>${esc(activeScheme().name)}</u> · capturing <s>${sc.length}</s> group${sc.length===1?'':'s'}.`;};
 upd();
 form.querySelectorAll('[data-sc]').forEach(el=>el.addEventListener('click',()=>{el.classList.toggle('on');upd();}));
 $('scAll').addEventListener('click',()=>{form.querySelectorAll('[data-sc]').forEach(e=>e.classList.add('on'));upd();});
 $('scNone').addEventListener('click',()=>{form.querySelectorAll('[data-sc]').forEach(e=>e.classList.remove('on'));upd();});
 $('dFoot').innerHTML=`<button id="pfCancel">Cancel</button><button class="pri" id="pfSave">${p?'Update preset':'Save preset'}</button>`;
 $('pfCancel').addEventListener('click',closeDrawer);
 $('pfSave').addEventListener('click',()=>{
  const name=$('pfName').value.trim();
  if(!name){toast('Give the preset a name first.','warn');$('pfName').focus();return;}
  const sc=[...form.querySelectorAll('[data-sc].on')].map(e=>e.dataset.sc);
  if(!sc.length){toast('Tick at least one group.','warn');return;}
  const note=$('pfNote').value.trim();
  if(p){p.name=name;p.note=note;p.scopes=sc;p.cfg=captureConfig(sc);p.grade=state.grade;p.sid=state.sid;p.courseId=cid();p.updated=Date.now();toast('Preset updated','ok');}
  else{const np={id:uid('p'),name,note,factory:false,grade:state.grade,sid:state.sid,courseId:cid(),scopes:sc,cfg:captureConfig(sc),created:Date.now(),updated:Date.now()};
   presets.unshift(np);state.presetId=np.id;state.dirty=false;toast('Saved “'+name+'”','ok');}
  savePresets();renderPresets();paintLedger();closeDrawer();});
 openDrawer();setTimeout(()=>$('pfName').focus(),320);}

/* ══════════ SCHEME EDITOR ══════════ */
function openSchemeEditor(id){
 const src=id?allSchemes().find(s=>s.id===id):null;
 schEditId=src&&!src.factory?src.id:null;
 schDraft=src?JSON.parse(JSON.stringify(src)):{id:uid('s'),courseId:cid(),grade:state.grade,sid:state.sid,factory:false,name:'',note:'',
  mcq:Object.fromEntries(B().alpCh.map(c=>[c,1])),mcqMark:1,
  short:[{ch:{[B().alpCh[0]]:3,[B().alpCh[1]||B().alpCh[0]]:3},attempt:4},{ch:{},attempt:4},{ch:{},attempt:4}],shortMark:2,
  long:[[B().alpCh[0]],[B().alpCh[1]||B().alpCh[0]],[B().alpCh[2]||B().alpCh[0]]],longAttempt:2,longMark:8};
 if(!src){const chs=B().alpCh;schDraft.short=[{ch:{[chs[0]]:2,[chs[2]||chs[0]]:4},attempt:4},{ch:{[chs[1]]:1,[chs[3]||chs[1]]:2,[chs[5]||chs[1]]:3},attempt:4},{ch:{[chs[4]||chs[0]]:2,[chs[6]||chs[0]]:3,[chs[7]||chs[0]]:1},attempt:4}];}
 schDraft.courseId=cid();schDraft.grade=state.grade;schDraft.sid=state.sid;
 drawerMode='scheme';drawerShow('form');
 $('dTitle').innerHTML=(src?(src.factory?'Copy official scheme':'Edit scheme'):'New pairing scheme')+'<small>Class '+state.grade+' · '+esc(B().subject)+' · MCQ weighting · short parts · long slots</small>';
 renderSchemeForm();
 $('dFoot').innerHTML=`<button id="sfCancel">Cancel</button><button class="grn" id="sfSaveUse">Save &amp; use</button><button class="pri" id="sfSave">${schEditId?'Update':'Save'}</button>`;
 $('sfCancel').addEventListener('click',closeDrawer);
 $('sfSave').addEventListener('click',()=>saveScheme(false));
 $('sfSaveUse').addEventListener('click',()=>saveScheme(true));
 openDrawer();setTimeout(()=>{const n=$('sfName');if(n)n.focus();},320);}
function renderSchemeForm(){
 const d=schDraft,b=BOOKS[d.courseId]||B(),chs=b.chapters,t=schemeTotals(d);
 const stepper=(act,ch,val,extra)=>`<div class="stepper mini"><button data-act="${act}-" ${extra} data-ch="${ch}">−</button><b>${val}</b><button data-act="${act}+" ${extra} data-ch="${ch}">+</button></div>`;
 $('dForm').innerHTML=`
 <div class="fld"><label>Scheme name</label><input type="text" id="sfName" value="${esc(d.name)}" placeholder="e.g. School scheme · 9th · Term 1"></div>
 <div class="fld"><label>Note (optional)</label><input type="text" id="sfNote" value="${esc(d.note||'')}" placeholder="Q5 Ch1 · Q6 Ch3 · Q7 Ch6 or 9"></div>
 <div class="sx"><h5>Part I · MCQ weighting <em>${t.mcq} MCQs</em></h5>
  <div class="sxg">${chs.map(c=>`<div class="sxr"><div class="lb">Ch ${c} · ${esc(b.names[c])}</div>${stepper('mcq',c,d.mcq[c]||0,'')}</div>`).join('')}</div>
  <div class="fld" style="margin:9px 0 0"><label>Marks per MCQ</label><input type="number" data-set="mcqMark" value="${d.mcqMark}" min="0.25" max="1000" step="0.25" inputmode="decimal"></div>
 </div>
 <div class="sx"><h5>Part II · Short question parts <em>${t.parts} parts</em></h5>
  ${d.short.map((p,i)=>`<div class="slot"><div class="sh"><b>Q. No. ${i+2}</b><span>${sum(p.ch)} printed · attempt ${p.attempt}</span><button class="xb" data-act="delpart" data-p="${i}">✕</button></div>
   <div class="sxg">${chs.map(c=>`<div class="sxr"><div class="lb">Ch ${c}</div>${stepper('sq',c,p.ch[c]||0,`data-p="${i}"`)}</div>`).join('')}</div>
   <div class="sxr" style="margin-top:6px"><div class="lb">Attempt out of ${sum(p.ch)||0}</div>${stepper('att',0,p.attempt,`data-p="${i}"`)}</div></div>`).join('')}
  <button class="qb" data-act="addpart" style="width:100%">+ Add short part</button>
  <div class="fld" style="margin:9px 0 0"><label>Marks per short answer</label><input type="number" data-set="shortMark" value="${d.shortMark}" min="0.25" max="1000" step="0.25" inputmode="decimal"></div>
 </div>
 <div class="sx"><h5>Part III · Long question slots <em>${d.long.length} printed</em></h5>
  <div class="hint" style="margin-bottom:8px">Select <b>one</b> chapter for a compulsory question, or <s>two or more</s> for an “either / or” question.</div>
  ${d.long.map((allow,i)=>`<div class="slot"><div class="sh"><b>Q. No. ${2+d.short.length+i}</b><span>${allow.length>1?'either '+allow.join(' / '):allow.length?'Ch '+allow[0]+' compulsory':'no chapter selected'}</span><button class="xb" data-act="delslot" data-s="${i}">✕</button></div>
   <div class="cchips">${chs.map(c=>`<button class="cchip ${allow.includes(c)?'on':''}" data-act="longtog" data-s="${i}" data-ch="${c}">Ch ${c}</button>`).join('')}</div></div>`).join('')}
  <button class="qb" data-act="addslot" style="width:100%">+ Add long slot</button>
  <div class="row2" style="margin-top:9px">
   <div class="fld" style="margin:0"><label>Attempt</label><select data-set="longAttempt">${Array.from({length:Math.max(1,d.long.length)},(_,i)=>i+1).map(v=>`<option value="${v}" ${d.longAttempt===v?'selected':''}>${v}</option>`).join('')}</select></div>
   <div class="fld" style="margin:0"><label>Marks each</label><input type="number" data-set="longMark" value="${d.longMark}" min="0.25" max="1000" step="0.25" inputmode="decimal"></div>
  </div>
 </div>
 <div class="tot"><div>MCQ <b>${t.mcq*d.mcqMark}</b></div><div>Short <b>${t.short}</b></div><div>Long <b>${t.long}</b></div><div>Paper total <b>${t.total}</b></div></div>`;}
$('dForm').addEventListener('click',e=>{
 if(drawerMode!=='scheme'||!schDraft)return;
 const btn=e.target.closest('[data-act]');if(!btn)return;
 const act=btn.dataset.act,d=schDraft,ch=+btn.dataset.ch,p=+btn.dataset.p,s=+btn.dataset.s;
 const maxCh=8;
 if(act==='mcq+'||act==='mcq-'){d.mcq[ch]=clamp((d.mcq[ch]||0)+(act==='mcq+'?1:-1),0,maxCh);}
 else if(act==='sq+'||act==='sq-'){const o=d.short[p];if(!o)return;o.ch[ch]=clamp((o.ch[ch]||0)+(act==='sq+'?1:-1),0,maxCh);if(!o.ch[ch])delete o.ch[ch];o.attempt=clamp(o.attempt,1,Math.max(1,sum(o.ch)));}
 else if(act==='att+'||act==='att-'){const o=d.short[p];if(!o)return;o.attempt=clamp(o.attempt+(act==='att+'?1:-1),1,Math.max(1,sum(o.ch)));}
 else if(act==='delpart'){if(d.short.length<=1){toast('Keep at least one short part.','warn');return;}d.short.splice(p,1);}
 else if(act==='addpart'){if(d.short.length>=4){toast('Maximum four short parts.','warn');return;}d.short.push({ch:{},attempt:4});}
 else if(act==='longtog'){const a=d.long[s];if(!a)return;const i=a.indexOf(ch);if(i>-1)a.splice(i,1);else a.push(ch);a.sort((x,y)=>x-y);d.longAttempt=clamp(d.longAttempt,1,d.long.length);}
 else if(act==='delslot'){if(d.long.length<=1){toast('Keep at least one long question.','warn');return;}d.long.splice(s,1);d.longAttempt=clamp(d.longAttempt,1,d.long.length);}
 else if(act==='addslot'){if(d.long.length>=6){toast('Maximum six long questions.','warn');return;}d.long.push([(BOOKS[d.courseId]||B()).alpCh[0]]);}
 else return;
 renderSchemeForm();});
$('dForm').addEventListener('change',e=>{
 if(drawerMode!=='scheme'||!schDraft)return;
 const sel=e.target.closest('[data-set]');if(!sel)return;
 {let v=+sel.value;if(/Mark$/.test(sel.dataset.set)){v=Math.min(1000,Math.max(0.25,Math.round((v>0?v:1)*4)/4));sel.value=v;}schDraft[sel.dataset.set]=v;}
 if(sel.dataset.set==='longAttempt')schDraft.longAttempt=clamp(schDraft.longAttempt,1,schDraft.long.length);
 renderSchemeForm();});
$('dForm').addEventListener('input',e=>{
 if(drawerMode!=='scheme'||!schDraft)return;
 if(e.target.id==='sfName')schDraft.name=e.target.value;
 if(e.target.id==='sfNote')schDraft.note=e.target.value;});
function saveScheme(andUse){
 const d=schDraft;if(!d)return;
 d.name=(d.name||'').trim();
 if(!d.name){toast('Give the scheme a name.','warn');const n=$('sfName');if(n)n.focus();return;}
 if(sum(d.mcq)<1){toast('Give at least one chapter an MCQ weight.','warn');return;}
 if(d.short.some(p=>sum(p.ch)<1)){toast('Every short part needs at least one printed question.','warn');return;}
 if(d.long.some(a=>!a.length)){toast('Every long slot needs at least one chapter.','warn');return;}
 d.longAttempt=clamp(d.longAttempt,1,d.long.length);
 d.short.forEach(p=>p.attempt=clamp(p.attempt,1,sum(p.ch)));
 d.courseId=cid();d.grade=state.grade;d.sid=state.sid;d.updated=Date.now();
 if(schEditId){const i=customSchemes.findIndex(s=>s.id===schEditId);
  if(i>-1){d.id=schEditId;customSchemes[i]=JSON.parse(JSON.stringify(d));}
  toast('Scheme “'+d.name+'” updated','ok');}
 else{d.id=uid('s');d.factory=false;d.created=Date.now();customSchemes.unshift(JSON.parse(JSON.stringify(d)));
  toast('Scheme “'+d.name+'” created','ok');}
 saveSchemes();
 const id=d.id;closeDrawer();
 if(andUse)useScheme(id);else{syncUI();paintLedger();}
}


;
/* === dev/src/app/app-interface.js === */
"use strict";
/* ══════════ TOAST / EXPORT ══════════ */
const ICO={ok:CHK,info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.1"/></svg>',warn:WRN,err:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>',mag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 3l2.6 5.6 6.4.8-4.7 4.3 1.2 6.3L12 17l-5.5 3 1.2-6.3L3 9.4l6.4-.8z"/></svg>'};
function toast(m,k,action){
 k=k||'info';const e=document.createElement('div');e.className='toast '+k;e.setAttribute('role',k==='warn'||k==='err'?'alert':'status');e.setAttribute('aria-live',k==='warn'||k==='err'?'assertive':'polite');
 e.insertAdjacentHTML('afterbegin',ICO[k]||ICO.info);
 const msg=document.createElement('span');msg.className='toast-msg';msg.textContent=String(m==null?'':m);e.appendChild(msg);
 let timer=null,remaining=Math.min(10000,Math.max(3000,2200+msg.textContent.length*38+(action?1400:0))),started=0,closed=false;
 const dismiss=()=>{if(closed)return;closed=true;if(timer)clearTimeout(timer);e.classList.add('out');setTimeout(()=>e.remove(),240);};
 const pause=()=>{if(!timer)return;clearTimeout(timer);timer=null;remaining=Math.max(0,remaining-(Date.now()-started));};
 const resume=()=>{if(closed||timer||document.hidden)return;started=Date.now();timer=setTimeout(dismiss,remaining);};
 if(action){const b=document.createElement('button');b.type='button';b.className='toast-action';b.textContent=action.label;b.addEventListener('click',()=>{if(closed)return;action.fn();dismiss();});e.appendChild(b);}
 const close=document.createElement('button');close.type='button';close.className='toast-close';close.setAttribute('aria-label','Dismiss notification');close.title='Dismiss';close.textContent='×';close.addEventListener('click',dismiss);e.appendChild(close);
 e.addEventListener('pointerenter',pause);e.addEventListener('pointerleave',resume);e.addEventListener('focusin',pause);e.addEventListener('focusout',resume);
 $('toasts').appendChild(e);resume();return e;
}
function cloneData(value){return JSON.parse(JSON.stringify(value));}
function captureAppSnapshot(){return{state:cloneData(state),overrides:cloneData(overrides),sticky:cloneData(sticky),activeSlot,coursePickerGrade:typeof coursePickerGrade==='number'?coursePickerGrade:state.grade};}
function restoreAppSnapshot(snapshot){
 if(!snapshot)return;state=cloneData(snapshot.state);overrides=cloneData(snapshot.overrides||{});sticky=cloneData(snapshot.sticky||{});activeSlot=snapshot.activeSlot||null;
 if(typeof coursePickerGrade!=='undefined')coursePickerGrade=snapshot.coursePickerGrade||state.grade;
 buildChips();paintCourseUI();render();renderPresets();if(state.autoFit)fitZoom();
}
function preparePinDrop(kind,nextCourse,nextChapters,nextAlp){
 const keys=Object.keys(overrides);if(!keys.length)return null;
 const dropped=keys.filter(key=>{
  if(kind==='course')return true;
  const sl=slotMap[key];if(!sl)return true;
  if(Array.isArray(nextChapters)&&!nextChapters.includes(sl.ch))return true;
  if(nextAlp===true&&!state.alp&&B().alpEx.includes(sl.ch))return true;
  if(nextAlp===true&&!state.alp&&qAlpExcluded(findAny(sl.type,overrides[key])))return true;
  return false;
 });
 if(!dropped.length)return null;
 const noun=kind==='course'?'changing the course':kind==='alp'?'turning ALP on':'changing the selected chapters';
 const ok=confirm(`${dropped.length} pinned question${dropped.length===1?' will':'s will'} be released by ${noun}. Continue? You can undo this change afterwards.`);
 if(!ok)return false;
 return{snapshot:captureAppSnapshot(),keys:dropped,kind};
}

/* v50.5: choosing topics for a chapter also selects that chapter, so the paper always follows the topic selection */
function autoTickChapter(){const c=+window.__topicCh;if(!c||state.chapters.includes(c)||(state.alp&&B().alpEx.includes(c)))return;
 const chip=$('chGrid').querySelector('.chip[data-ch="'+c+'"]');if(chip)chip.click();}

/* v50.5: build warnings (silent duplicates, part (b) in the same chapter) and pins left outside the topic selection */
let lastNotesSig='';
function announceBuildNotes(){const n=(built&&built.notes)||[],sig=n.join('|');if(sig===lastNotesSig)return;lastNotesSig=sig;n.forEach(m=>toast(m,'warn'));}
function warnPinsOutsideTopics(){let n=0;Object.keys(overrides).forEach(k=>{const sl=slotMap[k];if(!sl)return;const q=findAny(sl.type,overrides[k]);if(q&&!inScope(sl.type,q))n++;});
 if(n)toast(`${n} pinned question${n===1?' is':'s are'} outside the selected topics and will stay on the paper. Unpin ${n===1?'it':'them'} in Review if you do not want ${n===1?'it':'them'}.`,'warn');}
function clearDroppedPins(info){if(!info)return;info.keys.forEach(key=>{delete overrides[key];delete sticky[key];});}
function notifyDroppedPins(info){if(!info)return;const n=info.keys.length;toast(`${n} pinned question${n===1?'':'s'} released.`, 'warn',{label:'Undo',fn:()=>restoreAppSnapshot(info.snapshot)});}
function download(bytes,name,mime){const blob=new Blob([bytes],{type:mime}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);}
function stamp(title,sub){$('stampTitle').textContent=title;$('stampSub').textContent=sub;
 const st=$('stamp');st.classList.remove('go');void st.offsetWidth;st.classList.add('go');}
async function doDocx(){
 if(exporting)return;
 if(!activeCh().length){toast('Select at least one chapter before exporting.','warn');if(window.setPane)window.setPane('content');return;}
 exporting=true;
 if(urduOn()&&!fontInstalled(state.urFont))toast('“'+state.urFont+'” isn’t installed on this device. Word will substitute another font unless it is installed where you open the file.','warn');
 $('busy').classList.add('on');$('topExp').disabled=true;$('btnExp').disabled=true;
 await new Promise(r=>setTimeout(r,60));
 try{
  if(state.logo&&!logoPNG)logoPNG=await rasterizeLogo(state.logo);
  await preloadFigureAssets();
  await preloadMathAssets();
  const bytes=await zipPack(buildDocx(true));
  const name=`${B().code}-${state.alp?'ALP':'FULL'}-V${String(state.seed).padStart(2,'0')}-${plan.marks.total}marks.docx`;
  download(bytes,name,'application/vnd.openxmlformats-officedocument.wordprocessingml.document');recordHistory();if(typeof recordExportCount==='function')recordExportCount();if(typeof requestPersistStorage==='function')requestPersistStorage();
  stamp('DOCX SAVED',`${(bytes.length/1024).toFixed(0)} KB · ${plan.marks.total} MARKS`);
  toast('Saved '+name,'ok');
  if(typeof maybeRemindBackup==='function')setTimeout(maybeRemindBackup,900);
 }catch(err){console.error(err);toast('Could not build .docx — '+(err&&err.message?err.message:'unexpected export error'),'err');}
 finally{$('busy').classList.remove('on');$('topExp').disabled=false;$('btnExp').disabled=false;exporting=false;}}
function doDoc(){if(!confirm('This exports the legacy HTML-based .doc format. It is less reliable than the modern .docx export. Continue?'))return;download('\ufeff'+wordHtmlDoc(state),`${B().code}-V${String(state.seed).padStart(2,'0')}.doc`,'application/msword;charset=utf-8');
 stamp('DOC SAVED',`${plan.marks.total} MARKS · LEGACY`);toast('Legacy .doc saved','info');}

/* ══════════ UI SYNC ══════════ */

function contentItemId(label,prefix){return prefix+'-'+String(label).toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,48);}
function addContentCatalogItem(c,kind,label){const course=cid();state.contentCatalogCustom=state.contentCatalogCustom||{};state.contentCatalogCustom[course]=state.contentCatalogCustom[course]||{};state.contentCatalogCustom[course][c]=state.contentCatalogCustom[course][c]||{topics:[],exercises:[]};const list=state.contentCatalogCustom[course][c][kind],id=contentItemId(label,kind==='topics'?'topic':'exercise');if(!list.some(x=>x.id===id))list.push({id,name:String(label).trim().slice(0,100)});return id;}
function buildContentSelection(){
 const b=B(),course=cid(),openCh=new Set(Array.from($('contentPick').querySelectorAll('details[open]')).map(x=>x.dataset.contentCh)),activeTabs=new Map(Array.from($('contentPick').querySelectorAll('.content-tab.active')).map(x=>[x.dataset.contentCh,x.dataset.contentTab]));
 state.contentSelection=state.contentSelection||{};state.contentSelection[course]=state.contentSelection[course]||{};

 const tagStore=(state.questionTags||{})[course]||{};
 const alpSet={},alpIds=(c,key)=>{const k=c+key;return alpSet[k]||(alpSet[k]=new Set(((contentConfig(c)||{})[key]||[]).filter(x=>x.alpExcluded).map(x=>x.id)));};
 const alpHidden=(c,m)=>{if(!state.alp||!m)return false;const t=m.topics||[],e=m.exercises||[];return t.length?t.every(i=>alpIds(c,'topics').has(i)):(e.length>0&&e.every(i=>alpIds(c,'exercises').has(i)));};
 const tcount=(c,kind,key,id)=>{const m=((b.questionContent||{})[c]||{})[kind]||{};let n=0;Object.keys(m).forEach(q=>{if(((m[q]||{})[key]||[]).includes(id)&&!alpHidden(c,m[q]))n++;});Object.keys(tagStore).forEach(q=>{const t=tagStore[q];if(t&&(t[key]||[]).includes(id)&&!(m[q]&&(m[q][key]||[]).includes(id)))n++;});return n;};
 const cnt=(c,key,id)=>{const m=tcount(c,'mcq',key,id),s2=tcount(c,'short',key,id),l=tcount(c,'long',key,id);return `<span class="tcnt" aria-label="MCQ ${m}, Short ${s2}, Long ${l}" title="MCQ ${m} · Short ${s2} · Long ${l}">${m}·${s2}·${l}</span>`;};
 let totM=0,totS=0,totL=0,nCh=0,nSel=0;

 const chNums=b.chapters.slice().sort((x,y)=>x-y);
 const modeOf=(c,sel)=>(sel.some||((sel.topics||[]).length+(sel.exercises||[]).length)>0)?'some':'all';
 const item=(c,sel,kind,key,x)=>`<label class="content-item ${state.alp&&x.alpExcluded?'is-excluded':''} ${modeOf(c,sel)==='all'?'is-all':''}" data-name="${esc(x.name.toLowerCase())}"><input type="checkbox" data-content-kind="${kind}" data-content-ch="${c}" data-content-id="${esc(x.id)}" ${(modeOf(c,sel)==='all'&&!(state.alp&&x.alpExcluded))||sel[kind].includes(x.id)?'checked':''} ${state.alp&&x.alpExcluded?'disabled aria-disabled="true" title="Excluded by ALP — turn ALP off to use it"':modeOf(c,sel)==='all'?'disabled':''}><span class="item-name">${esc(x.name)}</span>${cnt(c,key,x.id)}${x.alpExcluded?'<span class="alp-pill" title="Excluded in ALP">ALP</span>':''}${state.alp?'':`<button type="button" class="alp-override" data-content-alp="${kind}" data-content-ch="${c}" data-content-id="${esc(x.id)}" title="Mark whether this item is part of the ALP syllabus (takes effect when ALP is on)">${x.alpExcluded?'Allow in ALP':'Exclude in ALP'}</button>`}</label>`;
 const block=(c,sel,kind,key,label,items)=>`<div class="tree-sub"><div class="tree-subhead"><svg class="ind-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><use href="#${kind==='exercises'?'i-exercise':'i-topics'}"></use></svg><b>${label}</b>${modeOf(c,sel)==='all'?`<span>all ${items.length} used</span>`:`<span>${(sel[kind]||[]).length}/${items.length}</span><button class="qb" data-content-all="${kind}" data-content-ch="${c}">Tick all</button><button class="qb" data-content-none="${kind}" data-content-ch="${c}">Untick all</button>`}<button class="qb" data-content-add="${kind}" data-content-ch="${c}">＋ Add</button></div>${items.length?items.map(x=>item(c,sel,kind,key,x)).join(''):'<div class="content-empty">Nothing listed for this chapter yet.</div>'}</div>`;
 const rowsHtml=chNums.map(c=>{
  const cat=contentConfig(c),sel=state.contentSelection[course][c]||{topics:[],exercises:[],includeUntagged:false};state.contentSelection[course][c]=sel;
  const excluded=state.alp&&b.alpEx.includes(c),on=state.chapters.includes(c)&&!excluded,k=caps(c),picked=(sel.topics||[]).length+(sel.exercises||[]).length,hasList=cat.topics.length+cat.exercises.length>0,usable=a=>a.filter(x=>!(state.alp&&x.alpExcluded)).length,tot=usable(cat.topics)+usable(cat.exercises),alpOut=(cat.topics.length+cat.exercises.length)-tot,word=cat.topics.length?'topics':'exercises';
  if(on){nCh++;totM+=k.m;totS+=k.s;totL+=k.l;nSel+=picked;}
  return `<div class="pick-row ${on?'on':''} ${excluded?'excl':''}" data-ch="${c}"><button type="button" class="pick-main" data-chapter-toggle="${c}" aria-pressed="${on}" ${excluded?'disabled':''}><span class="pick-box">${on?'✓':''}</span><span class="pick-no">${c}</span><span class="pick-copy"><span class="pick-name">${esc(b.names[c])}</span>${excluded?'<small class="alp-reason">Excluded by ALP · outside the reduced syllabus</small>':''}</span></button><span class="tcnt" aria-label="MCQ ${k.m}, Short ${k.s}, Long ${k.l}" title="MCQ ${k.m} · Short ${k.s} · Long ${k.l}">${k.m} MCQ · ${k.s} Short · ${k.l} Long</span>${hasList?`<button type="button" class="pick-topics ${picked&&on?'has':''} ${!picked&&alpOut?'alp':''}" data-open-topics="${c}" ${excluded?'disabled':''} title="${picked||sel.some?'Only the ticked items are used. Open to change.':(alpOut?alpOut+' '+word+' removed by the ALP are locked; all other '+word+' are used.':'Every question in this chapter can be used. Open to narrow it down.')}"><svg class="ind-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><use href="#i-topics"></use></svg>${picked||sel.some?picked+' of '+tot+' '+word:(alpOut?tot+' of '+(tot+alpOut)+' '+word+' · ALP':'All '+word)} ›</button>`:'<span class="pick-topics none">—</span>'}</div>`;
 }).join('');
 const dch=window.__topicCh,dcat=dch?contentConfig(+dch):null,dsel=dch?(state.contentSelection[course][dch]||{topics:[],exercises:[],includeUntagged:false}):null;
 const dword=dch&&dcat.topics.length?'topics':'exercises',dm=dch?modeOf(+dch,dsel):'all',dn=dch?(dsel.topics||[]).length+(dsel.exercises||[]).length:0,dmode=dch?`<div class="dlg-mode" role="group" aria-label="Which ${dword} to use"><button type="button" data-dlg-mode="all" class="${dm==='all'?'on':''}" aria-pressed="${dm==='all'}">Use all ${dword}</button><button type="button" data-dlg-mode="some" class="${dm==='some'?'on':''}" aria-pressed="${dm==='some'}">Choose ${dword}</button></div><p class="dlg-note" role="status">${dm==='all'?'Every question in this chapter can be used.':dn?`Only questions linked to the ${dn} ticked item${dn===1?'':'s'} are used.`:'Nothing ticked: no questions are taken from this chapter. Tick what you want.'}</p>`:'';
 const dlg=dch?`<dialog id="topicDlg" class="topic-dlg"><div class="dlg-head"><div><small>Chapter ${dch}</small><h3>${esc(b.names[dch])}</h3></div><button type="button" class="qb" data-dlg-close>Done</button></div>${dmode}<input type="search" id="contentSearch" placeholder="Find a topic…" aria-label="Find a topic"><div class="dlg-body">${dcat.topics.length||!dcat.exercises.length?block(+dch,dsel,'topics','topics','Topics',dcat.topics):''}${dcat.exercises.length?block(+dch,dsel,'exercises','exercises','Exercises',dcat.exercises):''}</div>${modeOf(+dch,dsel)==='some'?`<div class="content-footer"><label class="untagged-opt"><input type="checkbox" data-content-untagged="${dch}" ${dsel.includeUntagged===true?'checked':''}><span>Also include questions that have no topic</span></label></div>`:''}</dialog>`:'';
 $('contentPick').innerHTML=`<div class="pick-sum"><b>${nCh}</b> of ${chNums.length} chapters selected · <b>${totM}</b> MCQ · <b>${totS}</b> short · <b>${totL}</b> long available${nSel?` · <b>${nSel}</b> topic/exercise filters`:''}</div>${nCh?'':'<div class="pick-empty" role="status"><b>No chapters selected yet.</b> Tick the chapters you want questions from, or use <em>Select all</em>, <em>ALP set</em> or <em>Scheme set</em> above. No questions are drawn from unselected chapters.</div>'}<div class="pick-list-head"><span>Chapter</span><span>MCQ · Short · Long</span><span></span></div><div class="pick-list">${rowsHtml}</div><details class="pick-tools"><summary>Tag tools</summary><button class="qb export-tags" data-content-export title="Download chapter topic and exercise tags as a JSON file">Export topic / exercise tags</button></details>${dlg}`;
 $('contentPick').querySelectorAll('[data-chapter-toggle]').forEach(x=>x.addEventListener('click',()=>{const chip=$('chGrid').querySelector('.chip[data-ch="'+x.dataset.chapterToggle+'"]');if(chip)chip.click();}));
 $('contentPick').querySelectorAll('[data-open-topics]').forEach(x=>x.addEventListener('click',()=>{window.__topicCh=x.dataset.openTopics;buildContentSelection();}));
 $('contentPick').querySelectorAll('[data-dlg-mode]').forEach(x=>x.addEventListener('click',()=>{const c=+window.__topicCh;if(x.dataset.dlgMode==='all'){state.contentSelection[course][c]={topics:[],exercises:[],includeUntagged:false};autoTickChapter();markDirty();render();warnPinsOutsideTopics();}else{state.contentSelection[course][c].some=true;markDirty();render();}}));
 const dl=$('topicDlg');if(dl){const close=()=>{window.__topicCh=null;if(dl.close)try{dl.close();}catch(e){}buildContentSelection();};dl.querySelector('[data-dlg-close]').addEventListener('click',close);dl.addEventListener('cancel',e=>{e.preventDefault();close();});dl.addEventListener('click',e=>{if(e.target===dl)close();});if(dl.showModal){try{dl.showModal();}catch(e){dl.setAttribute('open','');}}else dl.setAttribute('open','');}
 const cs=$('contentSearch');if(cs)cs.addEventListener('input',()=>{const q=cs.value.trim().toLowerCase();$('contentPick').querySelectorAll('#topicDlg .content-item').forEach(it=>{it.style.display=!q||it.dataset.name.includes(q)?'':'none';});});
 $('contentPick').querySelectorAll('[data-content-tab]').forEach(x=>x.addEventListener('click',()=>{const c=x.dataset.contentCh,kind=x.dataset.contentTab,details=x.closest('details');details.querySelectorAll('[data-content-tab]').forEach(t=>t.classList.toggle('active',t===x));details.querySelectorAll('[data-content-panel]').forEach(panel=>panel.classList.toggle('active',panel.dataset.contentPanel===kind));}));
 $('contentPick').querySelectorAll('[data-content-kind]').forEach(x=>x.addEventListener('change',()=>{const c=+x.dataset.contentCh,sel=state.contentSelection[course][c],arr=sel[x.dataset.contentKind],id=x.dataset.contentId;sel.some=true;if(x.checked){if(!arr.includes(id))arr.push(id);}else sel[x.dataset.contentKind]=arr.filter(v=>v!==id);autoTickChapter();markDirty();render();warnPinsOutsideTopics();}));
 $('contentPick').querySelectorAll('[data-content-untagged]').forEach(x=>x.addEventListener('change',()=>{state.contentSelection[course][+x.dataset.contentUntagged].includeUntagged=x.checked;autoTickChapter();markDirty();render();warnPinsOutsideTopics();}));
 $('contentPick').querySelectorAll('[data-content-add]').forEach(x=>x.addEventListener('click',()=>{const label=prompt('Name this '+(x.dataset.contentAdd==='topics'?'topic':'exercise')+' in Chapter '+x.dataset.contentCh);if(!label||!label.trim())return;addContentCatalogItem(+x.dataset.contentCh,x.dataset.contentAdd,label);markDirty();render();}));
 $('contentPick').querySelector('[data-content-export]').addEventListener('click',()=>{const out={courseId:course,contentCatalog:{},questionContent:JSON.parse(JSON.stringify(b.questionContent||{}))};b.chapters.forEach(c=>{const cat=contentConfig(c);if(cat.topics.length||cat.exercises.length)out.contentCatalog[c]={topics:cat.topics,exercises:cat.exercises};});const tags=(state.questionTags||{})[course]||{};Object.keys(tags).forEach(qid=>{const q=[...b.chapters.flatMap(c=>[...(b.mcq[c]||[]),...(b.short[c]||[]),...(b.long[c]||[])])].find(x=>x.id===qid);if(!q)return;const c=String(q.ch),type=(b.mcq[c]||[]).some(x=>x.id===qid)?'mcq':(b.short[c]||[]).some(x=>x.id===qid)?'short':'long';out.questionContent[c]=out.questionContent[c]||{};out.questionContent[c][type]=out.questionContent[c][type]||{};out.questionContent[c][type][qid]=tags[qid];});download(JSON.stringify(out,null,2),course+'-content-tags.json','application/json');toast('Topic/exercise metadata exported for '+course,'ok');});
 $('contentPick').querySelectorAll('[data-content-alp]').forEach(x=>x.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(state.alp){toast('Turn ALP off to change which topics ALP excludes.','warn');return;}const course=cid(),ch=x.dataset.contentCh,kind=x.dataset.contentAlp,id=x.dataset.contentId;state.contentExcludedOverrides=state.contentExcludedOverrides||{};state.contentExcludedOverrides[course]=state.contentExcludedOverrides[course]||{};state.contentExcludedOverrides[course][ch]=state.contentExcludedOverrides[course][ch]||{topics:{},exercises:{}};const o=state.contentExcludedOverrides[course][ch][kind],cur=contentConfig(+ch)[kind].find(it=>it.id===id);o[id]=!(cur&&cur.alpExcluded);const sel=state.contentSelection[course][ch];if(o[id])sel[kind]=sel[kind].filter(v=>v!==id);markDirty();render();}));
 $('contentPick').querySelectorAll('[data-content-all]').forEach(x=>x.addEventListener('click',()=>{const c=+x.dataset.contentCh,kind=x.dataset.contentAll,cat=contentConfig(c),sel=state.contentSelection[course][c];sel.some=true;sel[kind]=cat[kind].filter(it=>!(state.alp&&it.alpExcluded)).map(it=>it.id);autoTickChapter();markDirty();render();warnPinsOutsideTopics();}));
 $('contentPick').querySelectorAll('[data-content-none]').forEach(x=>x.addEventListener('click',()=>{const sel=state.contentSelection[course][+x.dataset.contentCh];sel.some=true;sel[x.dataset.contentNone]=[];markDirty();render();}));
 $('contentPick').querySelectorAll('[data-content-clear]').forEach(x=>x.addEventListener('click',()=>{state.contentSelection[course][+x.dataset.contentClear]={topics:[],exercises:[],includeUntagged:false};markDirty();render();}));
}
function assignQuestionTag(qid,ch,kind){const cat=contentConfig(+ch)[kind];const choices=cat.map(x=>x.name+' ['+x.id+']').join('\n');let label=prompt('Enter a '+(kind==='topics'?'topic':'exercise')+' name for this question. Existing items: '+(choices||'none'));if(!label||!label.trim())return;const existing=cat.find(x=>x.name.toLowerCase()===label.trim().toLowerCase()),id=existing?existing.id:addContentCatalogItem(+ch,kind,label);state.questionTags=state.questionTags||{};state.questionTags[cid()]=state.questionTags[cid()]||{};state.questionTags[cid()][qid]=state.questionTags[cid()][qid]||{topics:[],exercises:[]};const tags=state.questionTags[cid()][qid][kind];if(!tags.includes(id))tags.push(id);markDirty();buildContentSelection();toast('Question tagged: '+label,'ok');}

function buildChips(){
 const b=B();
 $('chGrid').innerHTML=b.chapters.slice().sort((a,b)=>a-b).map(c=>{const k=caps(c);
  return `<button type="button" class="chip" data-ch="${c}" data-lock="${state.alp&&B().alpEx.includes(c)?'ALP':'—'}" aria-pressed="${state.chapters.includes(c)&&!(state.alp&&B().alpEx.includes(c))}"><b>${c}</b><small>${esc(b.names[c])}</small><span class="cap">${k.m}·${k.s}·${k.l}</span></button>`;}).join('');
 $('chGrid').querySelectorAll('.chip').forEach(el=>el.addEventListener('click',()=>{
  const c=+el.dataset.ch,b2=B();
  if(!b2.chapters.includes(c)){toast('Chapter '+c+' was not supplied for Class '+state.grade+'.','warn');return;}
  if(state.alp&&B().alpEx.includes(c)){toast('Chapter '+c+' — '+(b2.names[c]||'')+' is fully excluded by ALP. Turn ALP off to use it.','warn');return;}
  const current=state.chapters.slice(),next=current.slice(),i=next.indexOf(c);
  if(i>-1)next.splice(i,1);
  else next.push(c);
  const pinChange=preparePinDrop('chapters',null,next,state.alp);if(pinChange===false)return;
  state.chapters=next;clearDroppedPins(pinChange);markDirty();render();notifyDroppedPins(pinChange);}));}
function buildAttempts(){
 $('attGrid').innerHTML=Array.from({length:state.shortParts},(_,i)=>
  `<div class="attrow"><div class="al">Part ${i+1} → <em>${state.shortAttempts[i]*state.shortMark} marks</em></div>
   <div class="stepper" data-att="${i}"><button data-d="-1">−</button><input type="number" class="stepin" value="${state.shortAttempts[i]}" min="1" max="${state.shortPrinted}" step="1" inputmode="numeric" aria-label="Questions to attempt in part ${i+1}"><button data-d="1">+</button></div></div>`).join('');}
function buildLongSrc(){
 const first=longQ0(),b=B();
 if(plan.groupMode){
  $('longSrc').innerHTML=plan.longGroups.map(g=>g.questions.map(q=>q.parts.map(pt=>`<div class="attrow"><div class="al">Q.${q.no} (${pt.label}) <em>${pt.marks} marks · ${pt.candidates.length>1?'choose chapter':'fixed chapter'}</em></div>
   <select data-long-key="${pt.key}" aria-label="Chapter for long question ${q.no} part (${pt.label})" style="width:170px;flex:none;height:28px;font-size:11px" ${pt.candidates.length<2?'disabled':''}>
   ${pt.candidates.map(c=>`<option value="${c}" ${c===pt.chapter?'selected':''}>Ch ${c} — ${esc(b.names[c]||'')}</option>`).join('')}
   </select></div>`).join('')).join('')).join('');
  $('vLongSrc').textContent=plan.longGroups.flatMap(g=>g.questions.flatMap(q=>q.parts.map(p=>`${q.no}(${p.label}): Ch ${p.chapter}`))).join(' · ');
  $('longSrc').querySelectorAll('[data-long-key]').forEach(sel=>sel.addEventListener('change',()=>{
   state.longPick[sel.dataset.longKey]=+sel.value;markDirty();render();toast('Long-question part will print from Chapter '+sel.value,'ok');}));
  return;
 }
 $('longSrc').innerHTML=Array.from({length:state.longPrinted},(_,i)=>{
  const sl=plan.slots[i%plan.slots.length]||{allow:[],av:[]},cur=plan.longChs[i],opts=sl.allow.length?sl.allow:sl.av;
  return `<div class="attrow"><div class="al">Q.${first+i} <em>${opts.length>1?'either':'fixed'}</em></div>
   <select data-long="${i}" aria-label="Chapter for long question ${first+i}" style="width:150px;flex:none;height:28px;font-size:11px" ${opts.length<2?'disabled':''}>
   ${opts.map(c=>`<option value="${c}" ${c===cur?'selected':''}>Ch ${c} — ${esc(b.names[c]||'')}</option>`).join('')}
   </select></div>`;}).join('');
 $('vLongSrc').textContent=plan.longChs.slice(0,state.longPrinted).join(' · ');
 $('longSrc').querySelectorAll('[data-long]').forEach(sel=>sel.addEventListener('change',()=>{
  state.longPick[+sel.dataset.long]=+sel.value;markDirty();render();
  toast('Q.'+(first+ +sel.dataset.long)+' will print from Chapter '+sel.value,'ok');}));}
let coursePickerGrade=DEF.grade;const COURSE_GRADES=[...new Set(PP_COURSES.map(c=>c.classNo))].sort((a,b)=>a-b);let coursePickerGroup='all';const GROUPS=(typeof PP_GROUPS!=='undefined'&&Array.isArray(PP_GROUPS))?PP_GROUPS:[];const gradeGroups=grade=>GROUPS.filter(g=>PP_COURSES.some(c=>c.classNo===grade&&(c.groups||[]).includes(g.id)));const COURSE_SUBJECTS=grade=>PP_COURSES.filter(c=>c.classNo===grade&&(coursePickerGroup==='all'||!gradeGroups(grade).some(g=>g.id===coursePickerGroup)||(c.groups||[]).includes(coursePickerGroup))).map(c=>c.subjectId);const COURSE_CLASS_LABEL=g=>PP_COURSES.find(c=>c.classNo===g)?.classLabel||String(g);const subjectSvg=n=>`<svg class="subject-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><use href="#i-sub-${n}"></use></svg>`;const SUBJECT_ICON={computer:subjectSvg('computer'),maths:subjectSvg('maths'),physics:subjectSvg('physics'),chemistry:subjectSvg('chemistry'),biology:subjectSvg('biology')};
function buildCourseUI(){
 $('gradeCard').innerHTML=COURSE_GRADES.map(g=>`<button type="button" data-grade="${g}"><span class="grade-number">${g}</span><span class="grade-name">${GRADE_LABELS[g]}</span><span class="grade-check">✓</span></button>`).join('');
 $('gradeCard').addEventListener('click',e=>{const b=e.target.closest('[data-grade]');if(!b)return;coursePickerGrade=+b.dataset.grade;paintCourseUI();});
 $('groupBar').addEventListener('click',e=>{const b=e.target.closest('[data-group]');if(!b)return;coursePickerGroup=b.dataset.group;paintCourseUI();});
 $('courseGrid').addEventListener('click',e=>{const b=e.target.closest('[data-course]');if(!b||b.disabled)return;setCourse(b.dataset.course);});paintCourseUI();
}
function paintCourseUI(){
 if(!$('gradeCard')||!$('courseGrid'))return;
 $('gradeCard').querySelectorAll('[data-grade]').forEach(b=>b.classList.toggle('on',+b.dataset.grade===coursePickerGrade));
 const gg=gradeGroups(coursePickerGrade),bar=$('groupBar');if(coursePickerGroup!=='all'&&!gg.some(g=>g.id===coursePickerGroup))coursePickerGroup='all';
 if(bar){bar.classList.toggle('hidden',!gg.length);bar.innerHTML=gg.length?[{id:'all',label:'All subjects'}].concat(gg).map(g=>`<button type="button" class="chip${g.id===coursePickerGroup?' on':''}" data-group="${esc(g.id)}" aria-pressed="${g.id===coursePickerGroup}">${esc(g.label)}</button>`).join(''):'';}
 $('courseGrid').innerHTML=COURSE_SUBJECTS(coursePickerGrade).map(sid=>{const id=`${coursePickerGrade}-${sid}`,b=BOOKS[id],available=!!(b&&b.hasQuestions),loading=!!(b&&b.loading),active=id===cid();
  return `<button type="button" data-course="${id}" class="${active?'on':''} ${available?'available':'coming'}${loading?' loading':''}" aria-pressed="${active}" ${available&&!loading?'':'disabled'}><span class="subject-symbol">${SUBJECT_ICON[sid]||sid.slice(0,2).toUpperCase()}</span><span class="subject-info"><b>${SUBJECT_LABELS[sid]}</b><small>${available?b.questionCount+' questions available':'Question bank coming soon'}</small></span><span class="subject-state">${active?'✓ Selected':loading?'Loading…':available?'Open':'Soon'}</span></button>`;
 }).join('');
 const current=BOOKS[cid()];$('selectedCourse').innerHTML=current?`<span class="selected-check">✓</span><span><small>Current paper course</small><b>${esc(current.name)} · ${esc(current.subject)}</b></span>`:'';
}
function setCourse(id){
 const b=BOOKS[id];if(!b||!b.hasQuestions){toast('Questions have not been added for this course yet.','info');return;}
 if(b.loading){toast('This course is still loading — one moment.','info');return;}
 if(id===cid())return;
 const pinChange=preparePinDrop('course',id,[],false);if(pinChange===false)return;
 state.grade=b.grade;state.sid=b.sid;state.klass=b.classLabel;state.subject=b.subject;state.subjectUr=b.subjectUr;
 state.chapters=[];state.schemeId=(offFor(id)||{}).id||'';state.timeObj=0;state.timeSubj=0;state.longPick={};overrides={};sticky={};activeSlot=null;
 coursePickerGrade=b.grade;applySchemeCounts(true);state.presetId='';state.dirty=true;
 paintCourseUI();buildChips();render();renderPresets();if(state.autoFit)fitZoom();
 notifyDroppedPins(pinChange);toast(`${b.name} · ${b.subject} course loaded`,'ok');
}

const LOOKS=[
 {id:'classic',name:'Classic board',desc:'Times 11 pt, balanced spacing',patch:{enFont:'Times New Roman',enSize:11,urSize:11,lineH:1.35,pad:4,borderW:.75,numW:10,margin:24,shade:true,zebra:false}},
 {id:'compact',name:'Compact',desc:'10 pt, tight rows, fits more per page',patch:{enFont:'Times New Roman',enSize:10,urSize:10,lineH:1.2,pad:2.5,borderW:.5,numW:8,margin:18,shade:false,zebra:false}},
 {id:'large',name:'Large print',desc:'14 pt, wide spacing, easy to read',patch:{enFont:'Times New Roman',enSize:14,urSize:15,lineH:1.5,pad:5.5,borderW:1,numW:11,margin:28,shade:true,zebra:false}},
 {id:'clean',name:'Clean',desc:'Arial 10.5 pt, light lines, striped rows',patch:{enFont:'Arial',enSize:10.5,urSize:11,lineH:1.4,pad:4,borderW:.5,numW:9,margin:22,shade:true,zebra:true}}
];
const lookActive=()=>{const l=LOOKS.find(l=>Object.keys(l.patch).every(k=>String(state[k])===String(l.patch[k])));return l?l.id:'';};
function paintLooks(){const g=$('lookGrid');if(!g)return;const on=lookActive();g.innerHTML=LOOKS.map(l=>`<button type="button" class="look ${l.id===on?'on':''}" data-look="${l.id}" aria-pressed="${l.id===on}"><strong>${l.name}</strong><small>${l.desc}</small></button>`).join('');g.querySelectorAll('[data-look]').forEach(b=>b.addEventListener('click',()=>{const l=LOOKS.find(x=>x.id===b.dataset.look);Object.assign(state,l.patch);markDirty();syncUI();repaint();if(state.autoFit)fitZoom();toast&&toast('Look applied: '+l.name);}));}

function schemeApplyNeeded(s){
 const t=schemeTotals(s),longPrinted=s.longGroups&&s.longGroups.length?s.longGroups.reduce((n,g)=>n+g.questions.length,0):s.long.length;
 const longAttempt=s.longGroups&&s.longGroups.length?s.longGroups.reduce((n,g)=>n+g.attempt,0):s.longAttempt;
 const attempts=s.short.map(p=>p.attempt);
 return state.mcqCount!==t.mcq||state.mcqMark!==s.mcqMark||state.shortParts!==t.parts||state.shortPrinted!==Math.max(2,...t.printed)||state.shortAttempts.slice(0,t.parts).join(',')!==attempts.join(',')||state.shortMark!==s.shortMark||state.longPrinted!==longPrinted||state.longAttempt!==longAttempt||state.longMark!==s.longMark||Object.keys(state.longPick||{}).length>0;
}
function formatQuickDate(offsetDays){
 const d=new Date();d.setDate(d.getDate()+(offsetDays||0));
 try{return d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});}
 catch(e){return d.toISOString().slice(0,10);}
}
function totalMarksChipTargets(){
 const base=[20,25,30,50,60,75],off=Number(B().marks)||0;
 if(off&&!base.includes(off))base.push(off);
 return base.sort((a,b)=>a-b);
}
function applyTotalMarksPreset(target){
 if(!activeCh().length){toast('Select at least one chapter first.','warn');return;}
 const sch=baseScheme(),t=schemeTotals(sch);
 if(target===t.total&&secM()&&secS()&&secL()){
  state.longOverride=null;applySchemeCounts(false);return;
 }
 const mm=Math.max(0.25,Number(state.mcqMark)||1),sm=Math.max(0.25,Number(state.shortMark)||2);
 const maxM=plan.maxM||0,maxS=plan.maxS||0,maxL=plan.maxL||0;
 const onM=secM(),onS=secS(),onL=secL();
 const groupMode=groupedLong(sch);
 /* Desired share: 20% MCQ, 50% Short, 30% Long (scaled over active sections) */
 const activeW=(onM?0.2:0)+(onS?0.5:0)+(onL?0.3:0)||1;
 let rem=target;
 if(onL&&target>=20){
  const lShare=target*(0.3/activeW);
  if(groupMode){
   const g0=(sch.longGroups||[])[0];
   if(g0){
    const q0=g0.questions[0]||{parts:[{label:'a',marks:4}]};
    const partsN=Math.max(1,q0.parts.length);
    let eachL=Math.max(partsN,Math.round(lShare));
    if(target<=30)eachL=Math.max(partsN,Math.min(Math.round(target*0.3),eachL));
    const att=target>=50&&lShare>=eachL*1.5?2:1;
    const each=Math.max(partsN,Math.round(eachL/att));
    const perPart=Math.floor(each/partsN),extra=each-perPart*partsN;
    const newGroups=[{id:g0.id||'g1',name:g0.name||'Long questions',attempt:att,questions:Array.from({length:Math.min(att+1,Math.max(att,maxL||att))},(_,qi)=>({id:'q'+(qi+1),parts:q0.parts.map((pt,pi)=>({label:pt.label||String.fromCharCode(97+pi),marks:perPart+(pi<extra?1:0),chapterRule:pt.chapterRule||{type:'any',chapters:[]}}))}))}];
    state.longOverride={schemeId:sch.id,groups:newGroups};
    rem-=att*each;
   }
  }else{
   const lm=Math.max(1,Number(state.longMark)||6);
   const att=clamp(Math.round(lShare/lm),1,Math.max(1,Math.min(maxL||1,Math.floor(rem/lm)||1)));
   if(att*lm<=rem){state.longAttempt=att;state.longPrinted=clamp(att+1,att,Math.max(att,maxL||att));rem-=att*lm;}
  }
 }
 if(onM){
  const mTarget=onS?target*(0.2/activeW):rem;
  const wantM=Math.round(mTarget/mm);
  const capM=Math.min(maxM||wantM,Math.max(1,Math.floor(rem/mm)));
  state.mcqCount=clamp(wantM,1,Math.max(1,capM));
  rem-=state.mcqCount*mm;
 }
 if(onS){
  const wantAtt=Math.max(1,Math.round(rem/sm));
  const parts=wantAtt<=6?1:wantAtt<=12?2:3;
  const maxPerPart=Math.max(2,Math.floor((maxS||wantAtt)/parts));
  state.shortParts=parts;
  const baseAtt=Math.floor(wantAtt/parts),extra=wantAtt-baseAtt*parts;
  const atts=[0,1,2,3].map(i=>i<parts?clamp(baseAtt+(i<extra?1:0),1,maxPerPart):1);
  const maxNeed=Math.max(...atts.slice(0,parts));
  state.shortPrinted=clamp(maxNeed+(maxNeed+1<=maxPerPart?1:0),2,Math.max(2,maxPerPart));
  state.shortAttempts=atts.map(a=>clamp(a,1,state.shortPrinted));
 }
 markDirty();render();
 toast(`Updated counts — total is now ${plan.marks.total} marks`+(plan.marks.total!==target?` (closest to ${target})`:''),'ok');
}
function applyQuickTime(total){
 const onM=secM(),onS=secS()||secL();
 if(onM&&onS){
  const obj=total<=45?10:total<=90?15:total<=150?20:Math.min(30,Math.round(total*0.16/5)*5);
  state.timeObj=obj;state.timeSubj=Math.max(1,total-obj);
 }else if(onM){state.timeObj=total;state.timeSubj=0;}
 else{state.timeObj=0;state.timeSubj=total;}
 markDirty();paintTimeControls();repaint();
 toast('Exam time set to '+formatDuration(total),'ok');
}
function measurePageCount(){
 const nUp=state.copyStyle!=='stack'&&[2,4].includes(+state.nUp)?+state.nUp:1,pg=nUp>1?PAGES.a4:PAGES[state.page];
 const usable=Math.max(100,pg.h*96/72-state.margin*2*96/72);
 const el=nUp>1?$('nupMeasure'):$('sheet');
 const h=el?Math.max(el.offsetHeight||0,el.scrollHeight||0):0;
 let est=h>0&&Number.isFinite(h)?Math.max(1,Math.ceil(h/usable)):null;
 if(est&&state.omr&&built&&built.mcq&&built.mcq.length&&state.omrNewPage)est++;
 return est;
}
function fitToOnePage(){
 if(!built||!activeCh().length){toast('Select at least one chapter first.','warn');return;}
 const snap=captureAppSnapshot();
 const curEst=()=>{repaint();return measurePageCount()||1;};
 let est=curEst();
 if(est<=1){toast('This paper already fits on 1 page.','ok');return;}
 /* Progressive steps: margins & gaps FIRST, font size LAST, never below 10 pt */
 const steps=[
  ()=>{if(state.margin>20)state.margin=20;else return false;},
  ()=>{if(state.margin>16)state.margin=16;else return false;},
  ()=>{if(state.margin>14)state.margin=14;else return false;},
  ()=>{if(state.margin>12)state.margin=12;else return false;},
  ()=>{let ch=false;if(state.pad>3){state.pad=3;ch=true;}if(state.omrPad>2.5){state.omrPad=2.5;ch=true;}if(state.omrGapT>2){state.omrGapT=2;ch=true;}if(state.omrGapB>3){state.omrGapB=3;ch=true;}if(!ch)return false;},
  ()=>{let ch=false;if(state.pad>2){state.pad=2;ch=true;}if(state.omrPad>1.5){state.omrPad=1.5;ch=true;}if(state.omrGapT>0){state.omrGapT=0;ch=true;}if(state.omrGapB>2){state.omrGapB=2;ch=true;}if(!ch)return false;},
  ()=>{if(state.pad>1){state.pad=1;}else return false;},
  ()=>{if(state.lineH>1.25)state.lineH=1.25;else return false;},
  ()=>{if(state.lineH>1.18)state.lineH=1.18;else return false;},
  ()=>{if(state.lineH>1.12)state.lineH=1.12;else return false;},
  ()=>{if(state.lineH>1.05)state.lineH=1.05;else return false;}
 ];
 for(const fn of steps){if(fn()===false)continue;est=curEst();if(est<=1)break;}
 while(est>1&&(state.enSize>10||(urduOn()&&state.urSize>10))){
  if(state.enSize>10)state.enSize=Math.max(10,Math.round((state.enSize-0.5)*2)/2);
  if(urduOn()&&state.urSize>10)state.urSize=Math.max(10,Math.round((state.urSize-0.5)*2)/2);
  est=curEst();
 }
 markDirty();syncUI();if(state.autoFit)fitZoom();
 const undoAct={label:'Undo',fn:()=>restoreAppSnapshot(snap)};
 if(est<=1){
  if(state.enSize<11||(urduOn()&&state.urSize<11))toast(`Fits on 1 page, but font is ${state.enSize} pt (below recommended 11 pt). Test-print before copying.`,'warn',undoAct);
  else toast(`Fitted to 1 page by tightening margins and spacing (font stayed ${state.enSize} pt).`,'ok',undoAct);
 }else{
  toast(`Still ${est} pages even at the 10 pt minimum. Try fewer questions or turn off the OMR sheet.`,'warn',undoAct);
 }
}
function paintReadabilityWarn(){
 const w=$('readabilityWarn');if(!w)return;
 const enSmall=state.enSize<11,urSmall=urduOn()&&state.urSize<11;
 if(!enSmall&&!urSmall){w.classList.add('hidden');w.textContent='';return;}
 const parts=[];if(enSmall)parts.push(`English ${state.enSize} pt`);if(urSmall)parts.push(`Urdu ${state.urSize} pt`);
 w.textContent=`Small text warning: ${parts.join(', ')} — below the recommended 11 pt for exam readability. Never print under 10 pt.`;
 w.classList.remove('hidden');
}
function paintQuickChips(){
 const mc=$('marksChips');
 if(mc){
  const targets=totalMarksChipTargets(),cur=plan&&plan.marks?plan.marks.total:0;
  const sig=targets.join(',');
  if(mc.dataset.sig!==sig){
   mc.dataset.sig=sig;
   mc.innerHTML=targets.map(v=>`<button type="button" class="qchip" data-marks-target="${v}" aria-pressed="${cur===v}">${v}</button>`).join('');
  }
  mc.querySelectorAll('[data-marks-target]').forEach(b=>{const on=+b.dataset.marksTarget===cur;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});
  if($('vMarksChip'))$('vMarksChip').textContent=cur+' marks';
 }
 const tc=$('timeChips');
 if(tc){const tot=effectiveTimes().total;tc.querySelectorAll('[data-time-total]').forEach(b=>{const on=+b.dataset.timeTotal===tot;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});}
 const tit=$('titleChips');
 if(tit){const v=String(state.title||'').trim().toLowerCase();tit.querySelectorAll('[data-title-val]').forEach(b=>{const on=b.dataset.titleVal.toLowerCase()===v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});}
 const dc=$('dateChips');
 if(dc){const cur=String(state.date||'').trim(),today=formatQuickDate(0),tom=formatQuickDate(1);
  dc.querySelectorAll('[data-date-mode]').forEach(b=>{const m=b.dataset.dateMode,on=(m==='blank'&&!cur)||(m==='today'&&cur===today)||(m==='tomorrow'&&cur===tom);b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});}
 const sc=$('sectionChips');
 if(sc){const cur=String(state.sectionVal||'').trim().toUpperCase();
  sc.querySelectorAll('[data-section-val]').forEach(b=>{const on=b.dataset.sectionVal===cur;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});}
 const mq=$('marginQuick');
 if(mq){mq.querySelectorAll('[data-margin]').forEach(b=>{const on=+b.dataset.margin===Number(state.margin);b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});}
 if($('vMgQuick'))$('vMgQuick').textContent=state.margin+' pt';
 document.querySelectorAll('#copyStyleChips [data-cs]').forEach(b=>{const on=b.dataset.cs===(state.copyStyle||'grid');b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});
 const nup=$('nUpChips');
 if(nup){const cur=[2,4].includes(+state.nUp)?+state.nUp:1;nup.querySelectorAll('[data-nup]').forEach(b=>{const on=+b.dataset.nup===cur;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});}
 paintReadabilityWarn();
}
function paintRepeatCheck(){
 const card=$('repeatCheckCard');if(!card)return;
 const reps=typeof findPaperRepeats==='function'?findPaperRepeats():[];
 card.classList.toggle('ok',!reps.length);card.classList.toggle('warn',reps.length>0);
 if(!built||!activeCh().length){card.innerHTML='<b><span class="rc-dot"></span>Repeat check</b><span>Select chapters to scan the paper for repeats.</span>';return;}
 if(!reps.length){card.innerHTML='<b><span class="rc-dot"></span>No repeated questions found</b><span>Every question on this paper has a distinct ID and wording.</span>';return;}
 card.innerHTML=`<b><span class="rc-dot"></span>${reps.length} possible repeat${reps.length>1?'s':''} found</b><div class="rc-list">${reps.slice(0,4).map(r=>`<div class="rc-item"><span>${esc(r.labels.join(' & '))} · ${r.kind==='id'?'same question':'matching wording'}</span><button type="button" class="ready-link" data-jump-slot="${esc(r.slots[1])}">View →</button></div>`).join('')}</div>${reps.length>4?`<small>+${reps.length-4} more repeat${reps.length-4>1?'s':''}</small>`:''}`;
}
function paperChecks(){
 const out=[];if(!built)return out;
 if(!activeCh().length)out.push({lvl:'bad',t:'No chapters selected',d:'Choose at least one chapter before building or exporting a paper.',actionLabel:'Choose chapters',pane:'content'});
 const isNa=q=>q&&String(q.id||'').startsWith('na');
 const all=[];built.mcq.forEach(q=>all.push({q,type:'MCQ'}));built.short.forEach(p=>p.items.forEach(q=>all.push({q,type:'Short'})));
 if(built.longMode==='groups')built.longGroups.forEach(g=>g.questions.forEach(qq=>qq.parts.forEach(p=>all.push({q:p,type:'Long',label:`Q.${qq.no} (${p.label})`}))));else built.long.forEach((q,i)=>all.push({q,type:'Long',label:'Q.'+(longQ0()+i)}));
 const empty=all.filter(x=>isNa(x.q)),real=all.filter(x=>!isNa(x.q));
 if(!all.length)out.push({lvl:'bad',t:'The paper is empty',d:'Turn on at least one section and select chapters.'});
 else if(empty.length){const by={};empty.forEach(x=>{const k=x.type;(by[k]=by[k]||[]).push(x.label||((slotMap[x.q._key]||{}).label)||k);});
  out.push({lvl:'bad',t:`${empty.length} slot${empty.length>1?'s have':' has'} no question`,d:Object.keys(by).map(k=>`${k}: ${by[k].slice(0,6).join(', ')}${by[k].length>6?' …':''}`).join(' · ')+' — add chapters or questions for those chapters.'});}
 else out.push({lvl:'ok',t:`All ${all.length} questions are filled`,d:''});
 const mc=real.filter(x=>x.type==='MCQ'),noKey=mc.filter(x=>!(x.q.a>=0&&x.q.a<=3));
 if(noKey.length)out.push({lvl:'warn',t:`${noKey.length} of ${mc.length} MCQs have no answer key`,d:'These questions have no correct option recorded in the bank. The key will show a dash until the bank entry is fixed.',slot:noKey[0].q._key,actionLabel:'Go to first affected question'});
 else if(!state.answerKey&&mc.length)out.push({lvl:'info',t:'Answer key is off',d:'Turn it on in Layout if you want a key page.'});
 const institute=String(state.institute||'').trim(),paperTitle=String(state.title||'').trim(),paperDate=String(state.date||'').trim();
 const headerIssues=[];
 if(institute.toLowerCase()==='government high school, lahore')headerIssues.push('institute name is still the default “Government High School, Lahore”');
 if(!paperTitle||/^(model question paper|model paper)$/i.test(paperTitle))headerIssues.push('test title is still the placeholder');
 if(!paperDate||/^(date|dd[./-]mm[./-]yyyy|mm[./-]dd[./-]yyyy)$/i.test(paperDate))headerIssues.push('date is blank or still a placeholder');
 if(headerIssues.length)out.push({lvl:'warn',t:'Check the paper header before export',d:headerIssues.join('; ')+'.',pane:'header',actionLabel:'Open Header'});
 if(state.showUrdu!==false&&typeof bilingual!=='undefined'&&bilingual){const miss=real.filter(x=>!String(x.q.ur||'').trim());if(miss.length)out.push({lvl:'warn',t:`${miss.length} question${miss.length>1?'s have':' has'} no Urdu text`,d:'They will print with an empty Urdu cell.'});}
 if(state.noDup===false)out.push({lvl:'info',t:'Duplicate questions are allowed',d:'The same question can appear twice.'});
 const repeats=typeof findPaperRepeats==='function'?findPaperRepeats():[];
 if(repeats.length)out.push({lvl:'warn',t:`${repeats.length} possible repeat${repeats.length>1?'s':''} on this paper`,d:repeats.slice(0,3).map(x=>`${x.labels.join(' & ')} (${x.kind==='id'?'same question':'matching wording'})`).join('; ')+(repeats.length>3?' …':'')+'.',slot:repeats[0].slots[1],actionLabel:'Go to repeated question'});
 if(state.enSize<11||(urduOn()&&state.urSize<11))out.push({lvl:'warn',t:`Small font size (${state.enSize} pt${urduOn()&&state.urSize<11?' · Urdu '+state.urSize+' pt':''})`,d:'Readability guidance recommends at least 11–12 pt main text and never under 10 pt.',pane:'layout',actionLabel:'Open Layout'});
 return out;}
function paintReady(){const el=$('readyList');if(!el)return;const r=paperChecks(),worst=r.some(x=>x.lvl==='bad')?'bad':r.some(x=>x.lvl==='warn')?'warn':'ok';
 const icon={ok:'✓',info:'i',warn:'!',bad:'✕'};
 el.innerHTML=r.filter(x=>x.t).map(x=>`<div class="ready-item ${x.lvl}"><span class="ri">${icon[x.lvl]}</span><div><b>${esc(x.t)}</b>${x.d?`<small>${esc(x.d)}</small>`:''}${x.actionLabel?`<button type="button" class="ready-link" ${x.slot?`data-ready-slot="${esc(x.slot)}"`:''} ${x.pane?`data-ready-pane="${esc(x.pane)}"`:''}>${esc(x.actionLabel)} →</button>`:''}</div></div>`).join('');
 el.onclick=e=>{const a=e.target.closest('[data-ready-slot],[data-ready-pane]');if(!a)return;if(a.dataset.readyPane){window.setPane&&window.setPane(a.dataset.readyPane);const field=a.dataset.readyPane==='header'?$('iInst'):null;if(field)field.focus({preventScroll:true});return;}
  const slot=a.dataset.readySlot;if(!slot)return;if(window.innerWidth<=860){const stageTab=document.querySelector('#tabbar [data-tab="stage"]');if(stageTab)stageTab.click();}
  window.setPane&&window.setPane('edit');activeSlot=slot;highlight();requestAnimationFrame(()=>{const target=sheet.querySelector(`[data-slot="${CSS.escape(slot)}"]`);if(target)target.scrollIntoView({behavior:'smooth',block:'center'});});};
 const nr=$('navReady');if(nr)nr.textContent=worst==='bad'?'Fix '+r.filter(x=>x.lvl==='bad').length+' issue(s)':worst==='warn'?'Check warnings':'Ready';const nb=document.querySelector('#nav [data-pane=library]');if(nb){nb.classList.toggle('flag-warn',worst==='warn');nb.classList.toggle('flag-bad',worst==='bad');}}

function paintNav(){const set2=(id,t)=>{const e=$(id);if(e)e.textContent=t;};
 try{const b=B();const pc=PP_COURSES.find(x=>x.courseId===cid())||{};set2('navCourse',((pc.classLabel||'')+' '+(pc.subject||'')).trim());
 const n=state.chapters.filter(c=>!(state.alp&&b.alpEx.includes(c))).length;set2('navChapters',n+' chapter'+(n===1?'':'s'));
 set2('navMarks',plan&&plan.marks?plan.marks.total+' marks':'');}catch(e){}}
function syncUI(){paintLooks();paintReady();paintNav();paintQuickChips();paintRepeatCheck();
 {const none=!activeCh().length,ep=$('emptyPaper'),sw=$('sheetwrap');if(ep)ep.hidden=!none;if(sw)sw.classList.toggle('is-empty',none);}
 const b=B(),sch=activeScheme(),t=schemeTotals(sch);buildContentSelection();
 paintCourseUI();
 $('bookEm').textContent=b.questionCount+' questions · '+b.chapters.length+' chapters';
 $('alpCard').classList.toggle('off',!state.alp);$('alpCard').setAttribute('aria-checked',!!state.alp);
 $('alpTitle').textContent=state.alp?'ALP SMART SYLLABUS':'FULL TEXTBOOK';
 $('alpSub').textContent=state.alp?'Class '+state.grade+' · '+SUBJECT_LABELS[state.sid]+' · ALP rules active':'No exclusions · free chapter choice';
 $('alpDesc').textContent=state.alp?(b.alpSummary||'ALP summary has not been added yet.'):'Every supplied chapter is selectable and the complete question bank is in play.';
 $('schSel').innerHTML=courseSchemes(cid()).map(s=>`<option value="${s.id}" ${s.id===sch.id?'selected':''}>${esc(s.name)}${s.factory?'':' ★'}</option>`).join('');
 $('schEm').textContent=sch.factory?'Official':'Custom';$('schActiveName').textContent=sch.name;
 const applyNeeded=schemeApplyNeeded(sch);$('schApply').disabled=!applyNeeded;$('schApply').textContent=applyNeeded?'Apply scheme counts':'Counts already match';$('schApply').classList.toggle('grn',applyNeeded);
 $('schDel').disabled=sch.factory;$('schEdit').textContent=sch.factory?'View / copy':'Edit';
 $('schDelReason').textContent=sch.factory?'Official schemes are built in and cannot be deleted. Duplicate one to make an editable copy.':'Delete permanently removes this custom scheme; your current paper counts stay as they are until changed.';
 $('schPairing').checked=state.pairing!==false;
 $('schHint').innerHTML=`<b>${t.mcq}</b> MCQ · <b>${t.parts}</b> short parts × <b>${Math.max(...t.printed)}</b> printed · <b>${sch.longGroups&&sch.longGroups.length?sch.longGroups.reduce((n,g)=>n+g.questions.length,0):sch.long.length}</b> long → <b>${t.total}</b> marks.<br>Long: ${sch.longGroups&&sch.longGroups.length?sch.longGroups.map(g=>`${esc(g.name)}: ${g.questions.length} printed, attempt ${g.attempt}; parts ${g.questions[0].parts.map(p=>`(${p.label}) ${p.marks} marks`).join(' + ')}`).join(' · '):sch.long.map((a,i)=>'Q'+(2+t.parts+i)+' <u>Ch '+a.join(' or ')+'</u>').join(' · ')}`;
 buildContentSelection();
 $('chGrid').querySelectorAll('.chip').forEach(el=>{const c=+el.dataset.ch,has=b.chapters.includes(c),k=has?caps(c):{m:0,s:0,l:0};
  el.classList.toggle('on',has&&state.chapters.includes(c)&&!(state.alp&&B().alpEx.includes(c)));
  el.classList.toggle('lock',!has||(state.alp&&B().alpEx.includes(c)));
  el.dataset.lock=!has?'—':'ALP';el.querySelector('.cap').textContent=`${k.m}·${k.s}·${k.l}`;});
 $('chEm').textContent=plan.chs.length+' / '+b.chapters.length;
 setIn('sMcq',state.mcqCount);
 $('selMcqMark').value=String(state.mcqMark);$('mcqEm').textContent=plan.marks.mcq+' marks';
 $('mcqHint').innerHTML=`Scheme wants <b>${t.mcq}</b>. Bank holds <b>${plan.maxM}</b>. Spread: `+plan.chs.map(c=>`C${c}×${plan.mcqAlloc[c]||0}`).join(' · ');
 setIn('sParts',state.shortParts);setIn('sPrint',state.shortPrinted);
 $('selShortMark').value=String(state.shortMark);
 $('vAtt').textContent=state.shortAttempts.slice(0,state.shortParts).join('·');
 $('shortEm').textContent=plan.marks.short+' marks';
 const groupMode=plan.groupMode;
 setIn('sLongP',groupMode?sch.longGroups.reduce((n,g)=>n+g.questions.length,0):state.longPrinted);
 setIn('sLongA',groupMode?sch.longGroups.reduce((n,g)=>n+g.attempt,0):state.longAttempt);
 $('selLongMark').value=String(state.longMark);$('selLongMark').disabled=groupMode;$('longEm').textContent=plan.marks.long+' marks';
 ['sLongP','sLongA','selLongMark'].forEach(id=>{const c=$(id)&&$(id).closest('.ctl');if(c)c.classList.toggle('hidden',groupMode);});
 renderLongEditor(groupMode,sch);
 $('longHint').innerHTML=groupMode?`<b>ALP part-based pattern.</b> ${sch.longGroups.map(g=>`${esc(g.name)}: attempt ${g.attempt} of ${g.questions.length}; each question is ${g.questions[0].parts.map(p=>`${p.marks} marks`).join(' + ')}.`).join('<br>')}<br>Set the number printed, the attempt count, the parts and the marks of each part yourself below; Reset to scheme brings the official numbers back.`:`Scheme slots: <u>${sch.long.map(a=>a.join('/')).join(' · ')}</u>. Bank holds <b>${plan.maxL}</b> long questions.`;
 buildAttempts();buildLongSrc();
 $('omrEm').textContent=state.omr?ZLABEL[state.omrPos]:'off';
 $('omrSub').classList.toggle('hidden',!state.omr);
 document.querySelectorAll('#omap .oz').forEach(z=>z.classList.toggle('on',z.dataset.z===state.omrPos));
 document.querySelectorAll('#segOmrAlign button').forEach(x=>x.classList.toggle('on',x.dataset.v===state.omrAlign));
 document.querySelectorAll('#segOmrCols button').forEach(x=>x.classList.toggle('on',String(x.dataset.v)===String(state.omrCols)));
 $('rOmrW').value=state.omrWidth;$('vOmrW').textContent=state.omrWidth+'%';
 $('rGapT').value=state.omrGapT;$('vGapT').textContent=state.omrGapT+'pt';
 $('rGapB').value=state.omrGapB;$('vGapB').textContent=state.omrGapB+'pt';
 $('rBub').value=state.bubSize;$('vBub').textContent=state.bubSize+' pt';
 $('rOmrPad').value=state.omrPad;$('vOmrPad').textContent=state.omrPad+' pt';
 const np=Object.keys(overrides).length;
 $('pinN').textContent=np;
 $('pinT').textContent=np?np+' question'+(np>1?'s':'')+' locked to your choice.':'Nothing pinned — every slot re-draws on shuffle.';
 $('logoBox').classList.toggle('has',!!state.logo);
 $('logoThumb').classList.toggle('empty',!state.logo);
 $('logoThumb').innerHTML=safeImgSrc(state.logo)?`<img src="${esc(state.logo)}" alt="">`:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>';
 $('logoName').textContent=state.logo?(state.logoName||'Institute logo'):'No logo uploaded';
 $('logoMeta').textContent=state.logo?(logoPNG?'Rasterised · embedded in .docx':'Will embed on export'):'PNG · JPG · SVG · embedded in .docx';
 $('rLogo').value=state.logoH;$('vLogo').textContent=state.logoH+' pt';
 document.querySelectorAll('#segLogo button').forEach(x=>x.classList.toggle('on',x.dataset.v===state.logoPos));
 document.querySelectorAll('#segInfo button').forEach(x=>x.classList.toggle('on',x.dataset.v===state.infoPos));$('infoPosWrap').classList.toggle('hidden',!(state.showName||state.showRoll||state.showSection||state.showDate!==false));
 $('iInst').value=state.institute;$('iTitle').value=state.title;$('iClass').value=state.klass;
 const bilingual=isBilingualCourse();
 $('subjectUrWrap').classList.toggle('hidden',!bilingual);
 $('urduTypeControls').classList.toggle('hidden',!bilingual);$('urduFaceWrap').classList.toggle('hidden',!bilingual);
 $('omrUrduControl').classList.toggle('hidden',!bilingual);
 $('bilingualToggle').classList.toggle('hidden',!bilingual);
 $('numWidthHint').textContent=bilingual?'English and Urdu serial columns are always the same width. No marks column.':'One serial column. No marks column.';
 $('dSearch').placeholder=bilingual?'Search English or Urdu across the whole book…':'Search English across the whole book…';
 paintTimeControls();$('selSheetMode').value=state.sheetMode||'single';if($('selVersions'))$('selVersions').value=String(state.versions||1);$('sheetTabs').classList.toggle('hidden',state.sheetMode!=='two');document.querySelectorAll('#sheetTabs button').forEach(x=>x.classList.toggle('on',x.dataset.sheet===previewSheet));$('iSubject').value=state.subject;$('iSubjectUr').value=state.subjectUr||'';$('iDate').value=state.date;$('iSection').value=state.sectionVal;
 $('selEn').value=state.enFont;$('selUr').value=state.urFont;
 $('rEn').value=state.enSize;$('vEn').textContent=state.enSize+' pt';
 $('rUr').value=state.urSize;$('vUr').textContent=state.urSize+' pt';
 $('rLh').value=state.lineH;$('vLh').textContent=state.lineH.toFixed(2);
 $('rPad').value=state.pad;$('vPad').textContent=state.pad+' pt';
 $('rBw').value=state.borderW;$('vBw').textContent=state.borderW+' pt';
 $('rNumW').value=state.numW;$('vNumW').textContent=state.numW+'%';$('rInsSplit').value=state.insSplit;$('rInsSplit').disabled=true;$('vInsSplit').textContent='Auto';
 document.querySelectorAll('#segHdr button').forEach(x=>x.classList.toggle('on',x.dataset.v===(state.hdrStyle||'classic')));document.querySelectorAll('#segInfoStyle button').forEach(x=>x.classList.toggle('on',x.dataset.v===(state.infoStyle||'table')));
 $('bwWrap').classList.toggle('hidden',state.hideLines);
 $('lineEm').textContent=state.hideLines?'lines hidden':'lines visible';
 $('rMg').value=state.margin;$('vMg').textContent=state.margin+' pt';if($('vMgQuick'))$('vMgQuick').textContent=state.margin+' pt';
 $('rZm').value=state.zoom;$('vZm').textContent=state.zoom+'%';
 document.querySelectorAll('#segOpt button').forEach(x=>x.classList.toggle('on',x.dataset.v===state.optMode));
 document.querySelectorAll('#segPage button').forEach(x=>x.classList.toggle('on',x.dataset.v===state.page));
 document.querySelectorAll('.rail .tg[data-tg]').forEach(t2=>{const on=t2.dataset.tg==='showUrdu'?urduOn():!!state[t2.dataset.tg];t2.classList.toggle('on',on);t2.setAttribute('aria-checked',on);});
 $('boldEm').textContent=['bHeader','bBar','bInstr','bNum','bStem','bShort','bLong'].filter(k=>state[k]).length+' / 7';
 $('miniKey').style.color=state.showKey?'var(--green)':'';
 document.querySelectorAll('.rail .stepper[data-step],.rail .stepper[data-att]').forEach(st=>{
  const isAtt=st.dataset.att!==undefined;let v,min,max;
  if(isAtt){v=state.shortAttempts[+st.dataset.att];min=1;max=state.shortPrinted;}
  else{const k=st.dataset.step;
   if(k==='mcqCount'){v=state.mcqCount;min=1;max=plan.maxM;}
   else if(k==='shortParts'){v=state.shortParts;min=1;max=4;}
   else if(k==='shortPrinted'){v=state.shortPrinted;min=2;max=Math.max(2,Math.min(100,Math.floor(plan.maxS/Math.max(1,state.shortParts))));}
   else if(k==='longPrinted'){v=state.longPrinted;min=1;max=plan.maxL;}
   else if(k==='longAttempt'){v=state.longAttempt;min=1;max=state.longPrinted;}
   else return;}
  const bs=st.querySelectorAll('button');bs[0].disabled=v<=min;bs[1].disabled=v>=max;const inp=st.querySelector('input');if(inp){inp.min=min;inp.max=max;}});
 renderPresets();}
function bump(el){if(!el)return;el.classList.remove('pulse');void el.offsetWidth;el.classList.add('pulse');}

/* ══════════ THEME ══════════ */
function setTheme(t){
 document.documentElement.setAttribute('data-theme',t);LS.set('pp.theme',t);
 const dark=t==='dark';
 $('themeIco').innerHTML=dark?'<path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/>':'<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.4M12 19.6V22M2 12h2.4M19.6 12H22M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M19.1 4.9l-1.7 1.7M6.6 17.4l-1.7 1.7"/>';
 $('themeBtn').title=dark?'Switch to light mode':'Switch to dark mode';
 const meta=document.querySelector('meta[name=theme-color]');if(meta)meta.setAttribute('content',dark?'#05091a':'#f8f4ea');}
$('themeBtn').addEventListener('click',()=>{const cur=document.documentElement.getAttribute('data-theme');
 setTheme(cur==='dark'?'light':'dark');toast(cur==='dark'?'Light mode — the paper stays print-white':'Dark mode on','ok');});

/* ══════════ WIRING ══════════ */
$('alpCard').addEventListener('click',()=>{
 let nextChapters;const nextAlp=!state.alp;nextChapters=nextAlp?state.chapters.filter(c=>!B().alpEx.includes(c)):state.chapters.slice();
 const pinChange=preparePinDrop('alp',null,nextChapters,nextAlp);if(pinChange===false)return;
 state.alp=nextAlp;state.chapters=nextChapters;
 if(state.alp){const cc=(state.contentSelection||{})[cid()]||{};Object.keys(cc).forEach(ch=>{const cat=contentConfig(+ch),sel=cc[ch];sel.topics=(sel.topics||[]).filter(id=>!cat.topics.some(x=>x.id===id&&x.alpExcluded));sel.exercises=(sel.exercises||[]).filter(id=>!cat.exercises.some(x=>x.id===id&&x.alpExcluded));});}
 clearDroppedPins(pinChange);markDirty();buildChips();render();notifyDroppedPins(pinChange);
 toast(state.alp?'ALP on — excluded chapters and topics withheld.':'ALP off — full textbook bank unlocked.',state.alp?'ok':'warn');});
$('schPairing').addEventListener('change',e=>{state.pairing=e.target.checked;markDirty();render();toast(state.pairing?'Pairing scheme on: chapters follow the scheme.':'Pairing scheme off: questions are spread over your selected chapters.','ok');});
$('schSel').addEventListener('change',e=>useScheme(e.target.value));
$('schApply').addEventListener('click',()=>applySchemeCounts(false));
$('schEdit').addEventListener('click',()=>openSchemeEditor(state.schemeId));
$('schNew').addEventListener('click',()=>openSchemeEditor(null));
$('schDup').addEventListener('click',()=>{const s=activeScheme();
 const cp=JSON.parse(JSON.stringify(s));cp.id=uid('s');cp.factory=false;cp.name=s.name+' (copy)';cp.created=Date.now();
 customSchemes.unshift(cp);saveSchemes();useScheme(cp.id);toast('Duplicated as “'+cp.name+'” — edit it freely','ok');});
$('schDel').addEventListener('click',()=>{const s=activeScheme();
 if(s.factory){toast('Official schemes cannot be deleted.','warn');return;}
 const i=customSchemes.findIndex(x=>x.id===s.id);if(i<0)return;
 const removed=customSchemes.splice(i,1)[0];saveSchemes();
 state.schemeId=offFor(cid()).id;applySchemeCounts(true);render();
 toast('Scheme “'+removed.name+'” deleted','mag',{label:'Undo',fn(){customSchemes.splice(Math.min(i,customSchemes.length),0,removed);saveSchemes();useScheme(removed.id);toast('Scheme restored','ok');}});});
$('schOfficial').addEventListener('click',()=>useScheme(offFor(cid()).id));
$('schExport').addEventListener('click',()=>{
 if(!customSchemes.length){toast('No custom schemes to export yet.','warn');return;}
 download(JSON.stringify({app:'PaperPress',kind:'schemes',version:7,schemes:customSchemes},null,2),'paper-press-schemes.json','application/json');
 toast(customSchemes.length+' scheme'+(customSchemes.length>1?'s':'')+' exported','ok');});
$('schImport').addEventListener('click',()=>$('schFile').click());
$('schFile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f)return;
 const r=new FileReader();
 r.onload=()=>{try{const d=JSON.parse(r.result),arr=Array.isArray(d)?d:d.schemes;
  if(!Array.isArray(arr))throw 0;let n=0;
  arr.forEach(s=>{const cs=cleanScheme(s);if(cs){cs.id=uid('s');cs.created=Date.now();customSchemes.unshift(cs);n++;}});
  if(!n)throw 0;saveSchemes();syncUI();toast(n+' scheme'+(n>1?'s':'')+' imported','ok');
 }catch(err){toast('That file is not a Paper Press scheme export.','err');}};
 r.onerror=()=>toast('Could not read that file.','err');r.readAsText(f);e.target.value='';});
document.querySelectorAll('.qb[data-q]').forEach(b=>b.addEventListener('click',()=>{
 const q=b.dataset.q,bk=B();let next;
 if(q==='none'){next=[];Object.keys(state.contentSelection||{}).forEach(k=>{state.contentSelection[k]={};});}
 else if(q==='all')next=(state.alp?bk.alpCh:bk.chapters).slice();
 else if(q==='alp')next=bk.alpCh.slice();
 else next=schemeChapters(activeScheme()).filter(c=>bk.chapters.includes(c)&&!(state.alp&&B().alpEx.includes(c)));
 const pinChange=preparePinDrop('chapters',null,next,state.alp);if(pinChange===false)return;
 state.chapters=next;clearDroppedPins(pinChange);markDirty();buildChips();render();notifyDroppedPins(pinChange);}));
/* Marks can be any positive number (steps of 0.25, up to 1000). */
[['selMcqMark','mcqMark'],['selShortMark','shortMark'],['selLongMark','longMark']].forEach(([id,key])=>$(id).addEventListener('change',e=>{
 let v=parseFloat(e.target.value);if(!(v>0)){e.target.value=state[key];toast('Enter marks greater than 0.','warn');return;}
 v=Math.min(1000,Math.max(0.25,Math.round(v*4)/4));state[key]=v;e.target.value=v;markDirty();render();}));

/* ══════════ LONG QUESTIONS IN PART-BASED SCHEMES: the teacher sets printed, attempt, parts and each part's marks ══════════ */
function renderLongEditor(groupMode,sch){
 const el=$('longGroupEd');if(!el)return;
 el.classList.toggle('hidden',!groupMode);if(!groupMode){el.innerHTML='';return;}
 if(el.contains(document.activeElement))return;
 const o=state.longOverride&&state.longOverride.schemeId===baseScheme().id;
 el.innerHTML=`<div class="lg-title"><b>Long questions</b><button type="button" class="qb" id="lgReset" ${o?'':'disabled'}>Reset to scheme</button></div>`+sch.longGroups.map((g,gi)=>{
  const q0=g.questions[0]||{parts:[]},each=q0.parts.reduce((n,p)=>n+p.marks,0);
  return `<div class="lg" data-gi="${gi}"><div class="lg-name">${esc(g.name)}</div>
   <div class="lg-row"><label>Printed<input type="number" class="lgin" data-lg="printed" min="1" max="10" step="1" inputmode="numeric" value="${g.questions.length}"></label>
    <label>Attempt<input type="number" class="lgin" data-lg="attempt" min="1" max="${g.questions.length}" step="1" inputmode="numeric" value="${g.attempt}"></label>
    <label>Parts<input type="number" class="lgin" data-lg="parts" min="1" max="4" step="1" inputmode="numeric" value="${q0.parts.length}"></label></div>
   <div class="lg-row">${q0.parts.map((p,pi)=>`<label>Part (${p.label}) marks<input type="number" class="lgin" data-lg="marks" data-pi="${pi}" min="0.25" max="1000" step="0.25" inputmode="decimal" value="${p.marks}"></label>`).join('')}</div>
   <div class="lg-sum">Each question ${q0.parts.map(p=>p.marks).join(' + ')} = <b>${each}</b> marks · attempt ${g.attempt} of ${g.questions.length} = <b>${g.attempt*each}</b> marks</div></div>`;}).join('');}
function longEdit(fn){const base=baseScheme();let o=state.longOverride;
 if(!o||o.schemeId!==base.id)o={schemeId:base.id,groups:JSON.parse(JSON.stringify(base.longGroups||[]))};
 fn(o.groups);state.longOverride=o;markDirty();render();}
document.addEventListener('change',e=>{
 const inp=e.target.closest&&e.target.closest('#longGroupEd [data-lg]');if(!inp)return;
 const gi=+inp.closest('.lg').dataset.gi,kind=inp.dataset.lg,raw=parseFloat(inp.value);
 if(!(raw>0)){render();return;}
 longEdit(groups=>{const g=groups[gi];if(!g)return;
  if(kind==='printed'){const v=clamp(Math.round(raw),1,10);while(g.questions.length<v){const last=g.questions[g.questions.length-1],used=new Set(g.questions.map(q=>q.id));let n=g.questions.length+1;while(used.has('q'+n))n++;g.questions.push({id:'q'+n,parts:last.parts.map(p=>({label:p.label,marks:p.marks,chapterRule:{type:'any',chapters:[]}}))});}
   g.questions.length=v;g.attempt=Math.min(g.attempt,v);}
  else if(kind==='attempt')g.attempt=clamp(Math.round(raw),1,g.questions.length);
  else if(kind==='parts'){const v=clamp(Math.round(raw),1,4);g.questions.forEach(q=>{while(q.parts.length<v){const last=q.parts[q.parts.length-1];q.parts.push({label:String.fromCharCode(97+q.parts.length),marks:last?last.marks:1,chapterRule:{type:'any',chapters:[]}});}q.parts.length=v;});}
  else if(kind==='marks'){const m=Math.min(1000,Math.max(0.25,Math.round(raw*4)/4)),pi=+inp.dataset.pi;g.questions.forEach(q=>{if(q.parts[pi])q.parts[pi].marks=m;});}});});
document.addEventListener('click',e=>{if(e.target.id==='lgReset'&&!e.target.disabled){state.longOverride=null;markDirty();render();}});
/* Counts can be typed or stepped. stepTarget() says what a stepper edits and its limits. */
const setIn=(id,v)=>{const e=$(id);if(e&&document.activeElement!==e)e.value=v;};
function stepTarget(st){
 if(st.dataset.att!==undefined){const i=+st.dataset.att;return{get:()=>state.shortAttempts[i],set:v=>{state.shortAttempts[i]=v;},min:1,max:state.shortPrinted,what:'questions to attempt in this part'};}
 const k=st.dataset.step,T={mcqCount:{min:1,max:plan.maxM,what:'MCQs'},shortParts:{min:1,max:4,what:'short-question parts'},shortPrinted:{min:2,max:Math.max(2,Math.min(100,Math.floor(plan.maxS/Math.max(1,state.shortParts)))),what:'short questions per part'},longPrinted:{min:1,max:plan.maxL,what:'long questions'},longAttempt:{min:1,max:state.longPrinted,what:'long questions to attempt'}}[k];
 return T?Object.assign({get:()=>state[k],set:v=>{state[k]=v;}},T):null;}
document.addEventListener('click',e=>{
 const btn=e.target.closest('.rail .stepper[data-step] button, .rail .stepper[data-att] button');if(!btn||btn.disabled)return;
 const T=stepTarget(btn.closest('.stepper'));if(!T)return;
 T.set(clamp(T.get()+(+btn.dataset.d),T.min,T.max));markDirty();render();});
document.addEventListener('change',e=>{
 const inp=e.target.closest&&e.target.closest('.rail .stepper input');if(!inp)return;
 const T=stepTarget(inp.closest('.stepper'));if(!T)return;
 const raw=parseInt(inp.value,10);if(!Number.isFinite(raw)){inp.value=T.get();return;}
 if(raw>T.max)toast(`Only ${T.max} ${T.what} can be used here (that is all the selected chapters and topics hold).`,'warn');else if(raw<T.min)toast(`At least ${T.min} ${T.what}.`,'warn');
 T.set(clamp(raw,T.min,T.max));markDirty();render();});
document.querySelectorAll('#omap .oz').forEach(z=>z.addEventListener('click',()=>{
 state.omrPos=z.dataset.z;markDirty();repaint();syncUI();toast('OMR strip moved to '+ZLABEL[state.omrPos],'mag');}));
function segWire(id,key){document.querySelectorAll('#'+id+' button').forEach(b=>b.addEventListener('click',()=>{
 state[key]=b.dataset.v;markDirty();repaint();syncUI();if(state.autoFit)fitZoom();}));}
segWire('segOmrAlign','omrAlign');segWire('segOpt','optMode');segWire('segPage','page');segWire('segLogo','logoPos');segWire('segInfo','infoPos');segWire('segHdr','hdrStyle');segWire('segInfoStyle','infoStyle');
document.querySelectorAll('#segOmrCols button').forEach(b=>b.addEventListener('click',()=>{state.omrCols=+b.dataset.v;markDirty();repaint();syncUI();}));
[['rOmrW','omrWidth','vOmrW',v=>v+'%'],['rGapT','omrGapT','vGapT',v=>v+'pt'],['rGapB','omrGapB','vGapB',v=>v+'pt'],
 ['rBub','bubSize','vBub',v=>v+' pt'],['rOmrPad','omrPad','vOmrPad',v=>v+' pt'],
 ['rLogo','logoH','vLogo',v=>v+' pt'],['rEn','enSize','vEn',v=>v+' pt'],['rUr','urSize','vUr',v=>v+' pt'],
 ['rLh','lineH','vLh',v=>v.toFixed(2)],['rPad','pad','vPad',v=>v+' pt'],['rBw','borderW','vBw',v=>v+' pt'],
 ['rNumW','numW','vNumW',v=>v+'%'],['rInsSplit','insSplit','vInsSplit',v=>v+'%'],['rMg','margin','vMg',v=>v+' pt']]
.forEach(([id,k,vid,f])=>{$(id).addEventListener('input',e=>{state[k]=parseFloat(e.target.value);$(vid).textContent=f(state[k]);bump($(vid));markDirty();repaintSoon();if(k==='margin'||k==='enSize'||k==='urSize')paintQuickChips();if(state.autoFit&&k==='margin'){_post.add(fitZoom);}});});
$('rZm').addEventListener('input',e=>{state.zoom=+e.target.value;state.autoFit=false;$('vZm').textContent=state.zoom+'%';bump($('vZm'));applyZoom();});
document.querySelectorAll('.rail .tg[data-tg]').forEach(t=>t.addEventListener('click',()=>{
 const k=t.dataset.tg;state[k]=!state[k];markDirty();
 if(k==='qTools'&&!state.qTools){activeSlot=null;highlight();}
 render();}));
[['iInst','institute'],['iTitle','title'],['iClass','klass'],['iSubject','subject'],['iSubjectUr','subjectUr'],['iDate','date'],['iSection','sectionVal']]
.forEach(([id,k])=>$(id).addEventListener('input',e=>{state[k]=e.target.value;markDirty();repaintSoon();}));
[['iTimeObj','timeObj'],['iTimeSubj','timeSubj']].forEach(([id,k])=>{
 $(id).addEventListener('input',e=>{const raw=e.target.value,n=Number(raw);if(raw!==''&&Number.isFinite(n))state[k]=clamp(Math.round(n),1,600);markDirty();paintTimeControls();repaintSoon();});
 $(id).addEventListener('change',e=>{if(e.target.value===''){state[k]=0;paintTimeControls();markDirty();repaint();}});
});
$('btnTimeReset').addEventListener('click',()=>{state.timeObj=0;state.timeSubj=0;markDirty();render();toast('Objective and Subjective timings reset to ALP defaults','ok');});
const _mcEl=$('marksChips');if(_mcEl)_mcEl.addEventListener('click',e=>{const b=e.target.closest('[data-marks-target]');if(b)applyTotalMarksPreset(+b.dataset.marksTarget);});
const _tcEl=$('timeChips');if(_tcEl)_tcEl.addEventListener('click',e=>{const b=e.target.closest('[data-time-total]');if(b)applyQuickTime(+b.dataset.timeTotal);});
const _titEl=$('titleChips');if(_titEl)_titEl.addEventListener('click',e=>{const b=e.target.closest('[data-title-val]');if(!b)return;state.title=b.dataset.titleVal;$('iTitle').value=state.title;markDirty();paintQuickChips();repaint();});
const _dcEl=$('dateChips');if(_dcEl)_dcEl.addEventListener('click',e=>{const b=e.target.closest('[data-date-mode]');if(!b)return;const m=b.dataset.dateMode;state.date=m==='today'?formatQuickDate(0):m==='tomorrow'?formatQuickDate(1):'';if(m!=='blank')state.showDate=true;$('iDate').value=state.date;markDirty();paintQuickChips();repaint();syncUI();});
const _scEl=$('sectionChips');if(_scEl)_scEl.addEventListener('click',e=>{const b=e.target.closest('[data-section-val]');if(!b)return;state.sectionVal=b.dataset.sectionVal;if(state.sectionVal)state.showSection=true;$('iSection').value=state.sectionVal;markDirty();paintQuickChips();repaint();syncUI();});
const _mqEl=$('marginQuick');if(_mqEl)_mqEl.addEventListener('click',e=>{const b=e.target.closest('[data-margin]');if(!b)return;state.margin=+b.dataset.margin;$('rMg').value=state.margin;$('vMg').textContent=state.margin+' pt';if($('vMgQuick'))$('vMgQuick').textContent=state.margin+' pt';markDirty();paintQuickChips();repaint();if(state.autoFit)fitZoom();toast('Margin set to '+state.margin+' pt','info');});
const _csEl=$('copyStyleChips');if(_csEl)_csEl.addEventListener('click',e=>{const b=e.target.closest('[data-cs]');if(!b)return;state.copyStyle=b.dataset.cs;markDirty();paintQuickChips();repaint();});
const _nupEl=$('nUpChips');if(_nupEl)_nupEl.addEventListener('click',e=>{const b=e.target.closest('[data-nup]');if(!b)return;state.nUp=+b.dataset.nup;markDirty();paintQuickChips();repaint();if(state.autoFit)fitZoom();toast(state.nUp>1?`${state.nUp} copies per A4 ready for preview, Print / PDF, and Word .docx`:'Single copy per page','ok');});
const _fit1=$('btnFitOnePage');if(_fit1)_fit1.addEventListener('click',fitToOnePage);
const _mFit1=$('miniFitOne');if(_mFit1)_mFit1.addEventListener('click',fitToOnePage);
const _rcEl=$('repeatCheckCard');if(_rcEl)_rcEl.addEventListener('click',e=>{const b=e.target.closest('[data-jump-slot]');if(!b)return;const slot=b.dataset.jumpSlot;if(window.innerWidth<=860){const stageTab=document.querySelector('#tabbar [data-tab="stage"]');if(stageTab)stageTab.click();}activeSlot=slot;highlight();requestAnimationFrame(()=>{const target=sheet.querySelector(`[data-slot="${CSS.escape(slot)}"]`);if(target)target.scrollIntoView({behavior:'smooth',block:'center'});});});
['iTitle','iDate','iSection'].forEach(id=>{const el=$(id);if(el)el.addEventListener('input',paintQuickChips);});
$('selVersions').addEventListener('change',e=>{state.versions=+e.target.value||1;markDirty();toast(state.versions>1?'Word download will contain Sets '+'ABCD'.slice(0,state.versions).split('').join(', ')+' with a key for each.':'One version per download.','ok');});
$('selSheetMode').addEventListener('change',e=>{state.sheetMode=e.target.value==='two'?'two':'single';previewSheet='both';markDirty();render();if(state.autoFit)fitZoom();toast(state.sheetMode==='two'?'Objective and Subjective sheets enabled in one file':'Single-paper mode enabled','ok');});
document.querySelectorAll('#sheetTabs button').forEach(b=>b.addEventListener('click',()=>{previewSheet=b.dataset.sheet;render();}));
$('selEn').addEventListener('change',e=>{state.enFont=e.target.value;markDirty();repaint();if(state.autoFit)fitZoom();});
$('selUr').addEventListener('change',e=>{state.urFont=e.target.value;markDirty();repaint();if(state.autoFit)fitZoom();});
$('boldAll').addEventListener('click',()=>{['bHeader','bBar','bInstr','bNum','bStem','bShort','bLong'].forEach(k=>state[k]=true);markDirty();render();});
$('boldNone').addEventListener('click',()=>{['bHeader','bBar','bInstr','bNum','bStem','bShort','bLong'].forEach(k=>state[k]=false);markDirty();render();});
$('logoPick').addEventListener('click',()=>$('logoFile').click());
$('logoFile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f)return;
 if(f.size>3e6){toast('Image is larger than 3 MB — pick a smaller logo.','warn');e.target.value='';return;}
 const r=new FileReader();
 r.onload=async()=>{state.logo=await downscaleLogo(r.result,520);state.logoName=f.name;logoPNG=await rasterizeLogo(state.logo);markDirty();render();
  toast(logoPNG?'Logo embedded — it travels with the .docx':'Logo added to preview',logoPNG?'ok':'warn');};
 r.onerror=()=>toast('Could not read that image.','err');r.readAsDataURL(f);e.target.value='';});
$('logoClear').addEventListener('click',()=>{if(!state.logo)return;state.logo='';state.logoName='';logoPNG=null;markDirty();render();toast('Logo removed','info');});
$('btnUnpinAll').addEventListener('click',()=>{const n=Object.keys(overrides).length;
 if(!n){toast('Nothing is pinned.','warn');return;}
 if(!confirm(`Release all ${n} pinned question${n===1?'':'s'}? You can undo this afterwards.`))return;
 const snapshot=captureAppSnapshot();overrides={};sticky={};markDirty();render();
 toast(n+' pin'+(n>1?'s':'')+' released','warn',{label:'Undo',fn:()=>restoreAppSnapshot(snapshot)});});
$('ledger').addEventListener('click',e=>{const b=e.target.closest('[data-unpin]');if(!b)return;
 const k=b.dataset.unpin;sticky[k]=overrides[k];delete overrides[k];markDirty();render();toast('Pin released','info');});
function doShuffle(){state.seed=state.seed%99+1;sticky={};
 sheet.classList.remove('turn');void sheet.offsetWidth;sheet.classList.add('turn');
 setTimeout(()=>{repaint();syncUI();},170);setTimeout(()=>sheet.classList.remove('turn'),640);
 toast('Unpinned questions re-drawn — Set V-'+String(state.seed).padStart(2,'0'),'info');}
/* phone zoom: step the paper preview; the stage scrolls sideways when the paper is wider than the screen */
function stepZoom(d){state.zoom=clamp(Math.round(state.zoom+d),25,200);state.autoFit=false;$('rZm').value=state.zoom;$('vZm').textContent=state.zoom+'%';applyZoom();}
$('miniZoomIn').addEventListener('click',()=>stepZoom(+20));$('miniZoomOut').addEventListener('click',()=>stepZoom(-20));
$('miniZoomFit').addEventListener('click',()=>{state.autoFit=true;fitZoom();});
$('btnShuffle').addEventListener('click',doShuffle);$('miniShuffle').addEventListener('click',doShuffle);
const _miniNewSame=$('miniNewSame');if(_miniNewSame)_miniNewSame.addEventListener('click',()=>{if(typeof newPaperSameSetup==='function')newPaperSameSetup();});
$('miniKey').addEventListener('click',()=>{state.showKey=!state.showKey;render();});
$('btnExp').addEventListener('click',doDocx);$('topExp').addEventListener('click',doDocx);
$('btnDoc').addEventListener('click',doDoc);
$('btnPrint').addEventListener('click',()=>{recordHistory();if(typeof recordExportCount==='function')recordExportCount();if(typeof requestPersistStorage==='function')requestPersistStorage();setTimeout(()=>window.print(),120);if(typeof maybeRemindBackup==='function')setTimeout(maybeRemindBackup,1200);});
$('btnFit').addEventListener('click',fitZoom);
$('btn100').addEventListener('click',()=>{state.zoom=100;state.autoFit=false;syncUI();applyZoom();});
$('btnReset').addEventListener('click',()=>{
 if(!confirm('Reset the current paper to its defaults? This clears its settings and pinned questions. You can undo the reset from the notification afterwards.'))return;
 const snapshot=captureAppSnapshot(),keep={contentCatalogCustom:state.contentCatalogCustom,contentExcludedOverrides:state.contentExcludedOverrides,questionTags:state.questionTags};
 state=cloneData(DEF);Object.assign(state,keep);overrides={};sticky={};activeSlot=null;coursePickerGrade=state.grade;
 buildChips();paintCourseUI();render();fitZoom();
 toast('Paper reset — your schemes and presets are untouched.','warn',{label:'Undo',fn:()=>restoreAppSnapshot(snapshot)});
 });
$('btnSavePreset').addEventListener('click',()=>openPresetForm(null));
$('preSearch').addEventListener('input',e=>{preQuery=e.target.value;renderPresets();});
$('preSort').addEventListener('change',e=>{preSort=e.target.value;renderPresets();});
document.querySelectorAll('#segPreFilter button').forEach(b=>b.addEventListener('click',()=>{
 preFilter=b.dataset.v;document.querySelectorAll('#segPreFilter button').forEach(x=>x.classList.toggle('on',x===b));renderPresets();}));
$('preList').addEventListener('click',e=>{
 const chk=e.target.closest('[data-chk]');
 if(chk){const id=chk.dataset.chk;if(preSel.has(id))preSel.delete(id);else preSel.add(id);renderPresets();return;}
 const ap=e.target.closest('[data-apply]');if(ap){applyPreset(allPresets().find(p=>p.id===ap.dataset.apply));return;}
 const du=e.target.closest('[data-dup]');
 if(du){const src=allPresets().find(p=>p.id===du.dataset.dup);if(!src)return;
  const np={id:uid('p'),name:src.name+' (copy)',note:src.note||'',factory:false,grade:src.cfg.grade||src.grade,sid:src.cfg.sid||src.sid||DEFAULT_SUBJECT,courseId:src.cfg.grade?`${src.cfg.grade}-${src.cfg.sid||src.sid||DEFAULT_SUBJECT}`:(src.courseId||`${src.grade||9}-${src.sid||DEFAULT_SUBJECT}`),scopes:src.scopes.slice(),cfg:JSON.parse(JSON.stringify(src.cfg)),created:Date.now(),updated:Date.now()};
  presets.unshift(np);savePresets();renderPresets();toast('Duplicated as “'+np.name+'”','ok');return;}
 const ed=e.target.closest('[data-edit]');if(ed&&!ed.disabled){openPresetForm(ed.dataset.edit);return;}
 const de=e.target.closest('[data-del]');if(de){deletePresets([de.dataset.del]);return;}
 const card=e.target.closest('.pcard');if(card)applyPreset(allPresets().find(p=>p.id===card.dataset.pid));});
$('bulkDel').addEventListener('click',()=>deletePresets([...preSel]));
$('bulkClr').addEventListener('click',()=>{preSel.clear();renderPresets();});
$('preExport').addEventListener('click',()=>{if(!presets.length){toast('No personal presets to export yet.','warn');return;}
 download(JSON.stringify({app:'PaperPress',version:7,presets,schemes:customSchemes},null,2),'paper-press-presets.json','application/json');
 toast(presets.length+' preset'+(presets.length>1?'s':'')+' exported','ok');});
$('preImport').addEventListener('click',()=>$('preFile').click());
$('preFile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f)return;
 const r=new FileReader();
 r.onload=()=>{try{const d=JSON.parse(r.result),arr=Array.isArray(d)?d:d.presets;
  if(!Array.isArray(arr))throw 0;let n=0;
  if(Array.isArray(d.schemes))d.schemes.forEach(s=>{const cs=cleanScheme(s);if(cs){cs.id=uid('s');customSchemes.unshift(cs);}});
  arr.forEach(p=>{if(!p||!p.name||!p.cfg)return;
   const cfg=cleanCfg(p.cfg),grade=Number(p.grade||cfg.grade||9),sid=String(p.sid||p.courseId?.split('-')[1]||cfg.sid||DEFAULT_SUBJECT);
   presets.unshift({id:uid('p'),name:String(p.name),note:String(p.note||''),factory:false,grade,sid,courseId:`${grade}-${sid}`,
    scopes:Array.isArray(p.scopes)&&p.scopes.length?p.scopes.filter(s=>SCOPES[s]):ALLSC.slice(),cfg,created:Date.now(),updated:Date.now()});n++;});
  if(!n)throw 0;savePresets();saveSchemes();renderPresets();syncUI();toast(n+' preset'+(n>1?'s':'')+' imported','ok');
 }catch(err){toast('That file is not a Paper Press export.','err');}};
 r.onerror=()=>toast('Could not read that file.','err');r.readAsText(f);e.target.value='';});
let rt=null;
window.addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(state.autoFit)fitZoom();else applyZoom();paintLedger();},130);});
if(window.ResizeObserver)new ResizeObserver(()=>applyZoom()).observe(sheet);

/* ══════════ ACCESSIBILITY ══════════ */
(function(){
 const key=el=>e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();el.click();}};
 document.querySelectorAll('.tg,#alpCard').forEach(t=>{t.setAttribute('role','switch');t.tabIndex=0;const l=t.querySelector('span,b');if(l)t.setAttribute('aria-label',l.textContent.trim());t.addEventListener('keydown',key(t));});
 document.querySelectorAll('button[title]').forEach(b=>{if(!b.getAttribute('aria-label'))b.setAttribute('aria-label',b.title);});
 document.querySelectorAll('.stepper button').forEach(b=>b.setAttribute('aria-label',b.dataset.d==='1'?'Increase':'Decrease'));
 document.querySelectorAll('.ctl').forEach(c=>{const l=c.querySelector('.lab span');if(!l)return;c.querySelectorAll('input,select').forEach(el=>{if(!el.getAttribute('aria-label'))el.setAttribute('aria-label',l.textContent.trim());});});
 const dr=$('drawer');dr.setAttribute('role','dialog');dr.setAttribute('aria-modal','true');dr.setAttribute('aria-labelledby','dTitle');dr.inert=true;
 document.addEventListener('keydown',e=>{if(e.key!=='Tab'||!dr.classList.contains('on'))return;
  const f=[...dr.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not(.hidden),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(x=>x.offsetParent!==null);
  if(!f.length)return;const first=f[0],last=f[f.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}});
})();
const _fc=document.createElement('canvas').getContext('2d');
function fontInstalled(f){const s='مرحبا Hamburgefonstiv 0123',w=b=>{_fc.font='40px '+b;return _fc.measureText(s).width;};return['monospace','serif','sans-serif'].some(b=>w('"'+f+'",'+b)!==w(b));}
/* ══════════ RENDER BATCHING ══════════ */
let _rq=0,_rf=0;const _post=new Set();
function _sched(){if(_rf)return;_rf=requestAnimationFrame(()=>{_rf=0;const m=_rq;_rq=0;if(m>=2)render();else if(m)repaint();const fns=[..._post];_post.clear();fns.forEach(f=>{try{f();}catch(e){console.error(e);}});});}
function renderSoon(){_rq=2;_sched();}
function repaintSoon(){_rq=Math.max(_rq,1);_sched();}
/* ══════════ UNDO / REDO ══════════ */
const HMAX=60;let hist=[],hi=-1;
const hsnap=()=>{const s=Object.assign({},state);s.logo='';return JSON.stringify({s,o:overrides,k:sticky});};
function histPush(){clearTimeout(_hT);_hT=null;if(_rest)return;const j=hsnap();if(hist[hi]===j)return;hist=hist.slice(0,hi+1);hist.push(j);if(hist.length>HMAX)hist.shift();hi=hist.length-1;histUI();}
function histUI(){const u=$('btnUndo'),r=$('btnRedo');if(u)u.disabled=hi<=0;if(r)r.disabled=hi>=hist.length-1;}
function histGo(d){if(_hT)histPush();const n=hi+d;if(n<0||n>=hist.length)return;hi=n;const o=JSON.parse(hist[hi]);_rest=true;
 try{const logo=state.logo;state=Object.assign(JSON.parse(JSON.stringify(DEF)),o.s,{logo});overrides=o.o||{};sticky=o.k||{};activeSlot=null;buildChips();render();}finally{_rest=false;}
 histUI();toast(d<0?'Undone':'Redone','info');}
$('btnUndo').addEventListener('click',()=>histGo(-1));$('btnRedo').addEventListener('click',()=>histGo(1));
document.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey)return;const k=e.key.toLowerCase();if(k!=='z'&&k!=='y')return;const t=e.target;
 if(t&&(t.tagName==='TEXTAREA'||t.isContentEditable||(t.tagName==='INPUT'&&!['range','checkbox','button'].includes(t.type))))return;e.preventDefault();histGo(k==='y'||e.shiftKey?1:-1);});
/* ══════════ COLLAPSIBLE RAIL GROUPS ══════════ */
(function(){const GK='pp.groups.v3',gs=[...document.querySelectorAll('.rail .grp')];let open=LS.get(GK,null)||LS.get('pp.groups.v1',null);
 const nm=g=>[...g.querySelector('h3').childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
 if(!open){open={};gs.forEach(g=>open[nm(g)]=!['Bold Emphasis','Type Sizes & Faces','Table & Page'].includes(nm(g)));}
 const apply=(g,on)=>{g.classList.toggle('closed',!on);g.querySelector('h3').setAttribute('aria-expanded',on);open[nm(g)]=on;};
 gs.forEach(g=>{const h=g.querySelector('h3');h.setAttribute('role','button');h.tabIndex=0;
  const tog=()=>{apply(g,g.classList.contains('closed'));LS.set(GK,open);};
  h.addEventListener('click',tog);h.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();tog();}});apply(g,open[nm(g)]!==false);});
 const GROUP_PANES={course:['course','content'],content:['course','content'],structure:['structure'],header:['header','layout'],layout:['header','layout'],edit:['edit'],library:['library']};
 const all=on=>{const keys=GROUP_PANES[document.body.dataset.pane]||[document.body.dataset.pane];const targets=keys.flatMap(k=>{const p=document.querySelector('.pane[data-pane="'+k+'"]');return p?[...p.querySelectorAll('.grp')]:[];});targets.forEach(g=>apply(g,on));LS.set(GK,open);};
 $('grpAll').addEventListener('click',()=>all(true));$('grpNone').addEventListener('click',()=>all(false));})();
/* ══════════ SETTINGS SECTIONS (5-step prototype architecture) & BLUEPRINT PANEL ══════════ */
window.ppTop=()=>{const go=()=>{window.scrollTo(0,0);document.querySelectorAll('body,body *').forEach(e=>{if(e.scrollTop)e.scrollTop=0;});};go();requestAnimationFrame(go);};
(function(){const nav=$('nav');
 const T={course:'1. Content',content:'1. Content',structure:'2. Marks & Time',header:'3. Look & Header',layout:'3. Look & Header',edit:'4. Review',library:'5. Export'};
 const CANON={course:'course',content:'course',structure:'structure',header:'header',layout:'header',edit:'edit',library:'library'};
 const STEPS_LIST=['course','structure','header','edit','library'];
 const tabs=[...nav.querySelectorAll('[role="tab"][data-pane]')];
 const set=p=>{
  if(p==='paper')p='course';if(!T[p])p='course';
  const tabKey=CANON[p]||p;
  document.body.dataset.pane=p;
  $('paneTitle').textContent=T[p];
  tabs.forEach(b=>{const on=b.dataset.pane===tabKey;b.classList.toggle('on',on);b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;});
  const railTools=document.querySelector('.railtools');
  const groupKeys=(tabKey==='course')?['course','content']:(tabKey==='header')?['header','layout']:[tabKey];
  const groupCount=groupKeys.reduce((n,k)=>{const el=document.querySelector('.pane[data-pane="'+k+'"]');return n+(el?el.querySelectorAll('.grp').length:0);},0);
  if(railTools)railTools.style.display=groupCount>1?'flex':'none';
  const stepTop=$('stepNavTop');
  const pane=document.querySelector('.pane[data-pane="'+tabKey+'"]');
  const stepSource=pane&&pane.querySelector('.stepnav');
  if(stepTop){stepTop.innerHTML=stepSource?stepSource.innerHTML:'';stepTop.hidden=!stepSource;stepTop.setAttribute('aria-label',T[p]+' step navigation');}
  LS.set('pp.pane',tabKey);window.ppTop();
  const ps=document.querySelector('#rail .panes');if(ps)ps.scrollTop=0;
 };
 tabs.forEach(b=>b.addEventListener('click',()=>set(b.dataset.pane)));
 nav.addEventListener('keydown',e=>{if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;e.preventDefault();const cur=Math.max(0,tabs.indexOf(document.activeElement));const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(cur+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[next].focus();set(tabs[next].dataset.pane);});
 window.setPane=set;document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('[data-go]');if(g)set(g.dataset.go);});set(LS.get('pp.pane','course'));
 const bp=$('btnBP'),apply=on=>{document.body.classList.toggle('bp-open',on);bp.classList.toggle('on',on);bp.setAttribute('aria-pressed',on);LS.set('pp.bp',on);setTimeout(()=>{if(state.autoFit)fitZoom();},80);};
 bp.addEventListener('click',()=>apply(!document.body.classList.contains('bp-open')));$('btnBPClose').addEventListener('click',()=>apply(false));
 apply(LS.get('pp.bp',window.innerWidth>=1760));})();
/* ══════════ MOBILE TAB BAR ══════════ */
(function(){const tb=$('tabbar');
 const setTab=t=>{document.body.dataset.tab=t;tb.querySelectorAll('[data-tab]').forEach(b=>{const on=b.dataset.tab===t;b.classList.toggle('on',on);b.setAttribute('aria-current',on?'page':'false');});
  window.ppTop();if(t==='stage')setTimeout(()=>{if(state.autoFit)fitZoom();else applyZoom();},40);if(t==='ledger')setTimeout(paintLedger,40);};
 tb.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>setTab(b.dataset.tab)));
 $('tabSave').addEventListener('click',doDocx);setTab('stage');})();

;
/* === dev/src/app/app-runtime.js === */
"use strict";
/* ══════════ BUG REPORTS (every report carries its own ID + diagnostics) ══════════ */
const APP_BUILD=(typeof PP_VERSION==='object'&&PP_VERSION&&PP_VERSION.version)?'v'+PP_VERSION.version+' · '+PP_VERSION.date:'v50.5.0 · 2026-12-12',ISSUES='https://github.com/Ugwattu/paper-press/issues';
function bugReport(){
 const s=state,b=B();
 const sch=(typeof activeScheme==='function'&&activeScheme())||{},mk=plan&&plan.marks||{};
 const diag=['- App build: '+APP_BUILD,'- Browser: '+navigator.userAgent,'- Screen: '+innerWidth+'×'+innerHeight+' @'+(devicePixelRatio||1)+'x, theme '+document.documentElement.dataset.theme,
  '- Class: '+b.name+' · ALP '+(s.alp?'on':'off')+' · scheme: '+(sch.name||s.schemeId),'- Paper: seed '+s.seed+' · '+built.mcq.length+' MCQ / '+built.short.reduce((n,p)=>n+p.items.length,0)+' short / '+built.long.length+' long · '+(mk.total||'?')+' marks',
  '- Bilingual: '+(urduOn(s)?'yes':'no')+' · OMR: '+(s.omr?'yes ('+s.omrPos+')':'no')+' · page '+s.page+', margin '+s.margin+'pt · fonts '+s.enFont+(urduOn(s)?' / '+s.urFont:''),
  '- Opened the .docx in: (Word / OnlyOffice / other?)'].join('\n');
 const body='**What happened?**\n\n\n**What did you expect instead?**\n\n\n**Steps to reproduce**\n1. \n2. \n\n<details><summary>Diagnostics (auto-filled — please keep)</summary>\n\n'+diag+'\n\n</details>\n';
 return{diag,body,url:ISSUES+'/new?title='+encodeURIComponent('Bug report: ')+'&body='+encodeURIComponent(body)};}
(function(){const a=[$('btnBug'),$('bugLink')].filter(Boolean),upd=e=>{try{e.currentTarget.href=bugReport().url;}catch(x){e.currentTarget.href=ISSUES;}};
 a.forEach(el=>['pointerenter','focus','click','auxclick','contextmenu'].forEach(ev=>el.addEventListener(ev,upd)));
 const ht=$('btnHelpTour');if(ht)ht.addEventListener('click',()=>{const t=$('btnTutorial');if(t)t.click();});const hk=$('btnHelpKeys');if(hk)hk.addEventListener('click',()=>{const k=$('btnKeys');if(k)k.click();});const cp=$('btnCopyDiag');if(cp)cp.addEventListener('click',async()=>{const r=bugReport();try{await navigator.clipboard.writeText(r.diag);toast('Diagnostics copied','ok');}catch(e){toast('Could not copy — your browser blocked clipboard access.','warn');}});
 const bi=$('buildInfo');const paintBuild=()=>{if(!bi)return;const all=Object.values(BOOKS),done=all.filter(b=>!b.loading).length,sw=!('serviceWorker' in navigator)||!/^https?:$/.test(location.protocol)?'':(navigator.serviceWorker.controller?' · offline copy ready':' · offline copy preparing…');bi.textContent='Build '+APP_BUILD+' · '+(done===all.length?'all '+all.length+' courses loaded':done+' of '+all.length+' courses loaded')+sw;};paintBuild();window.addEventListener('pp-courses-loaded',paintBuild);if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('controllerchange',paintBuild);if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.ready.then(()=>setTimeout(paintBuild,300));})();
/* ══════════ BACKUP & RESTORE ══════════
*/
(function(){
 const MAGIC='paper-press-backup',info=$('backupInfo'),stamp=()=>{const t=LS.get('pp.lastBackup',null);info.textContent=t?'Last backup from this device: '+new Date(t).toLocaleString():'No backup made from this device yet.';};
 async function collect(){flushState();const data={};
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('pp.')&&!['pp.lastBackup','pp.autobackup','pp.build','pp.exportCount','pp.backupRemindAt'].includes(k)){try{data[k]=JSON.parse(localStorage.getItem(k));}catch(e){data[k]=localStorage.getItem(k);}}}}catch(e){}
  return{app:MAGIC,version:1,created:new Date().toISOString(),data,logo:state.logo||await idbGet('logo')||''};}
 $('btnBackup').addEventListener('click',async()=>{const j=await collect(),n=Object.keys(j.data).length;
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(j)],{type:'application/json'}));a.download='paper-press-backup-'+new Date().toISOString().slice(0,10)+'.json';
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);LS.set('pp.lastBackup',Date.now());stamp();toast('Backup saved ('+n+' items'+(j.logo?' + logo':'')+')','ok');});
 $('btnRestore').addEventListener('click',()=>$('backupFile').click());
 $('backupFile').addEventListener('change',async e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;
  if(f.size>8e6)return toast('That file is too large to be a Paper Press backup.','err');
  let j;try{j=JSON.parse(await f.text());}catch(x){return toast('That file is not valid JSON.','err');}
  if(!j||j.app!==MAGIC||!j.data||typeof j.data!=='object')return toast('This is not a Paper Press backup file.','err');
  const keys=Object.keys(j.data).filter(k=>/^pp\.[\w.\-]+$/.test(k)&&!['pp.lastBackup','pp.autobackup','pp.build','pp.exportCount','pp.backupRemindAt'].includes(k));
  if(!keys.length)return toast('The backup contains no data.','warn');
  if(!confirm('Restore '+keys.length+' saved items from this backup'+(j.created?' (made '+new Date(j.created).toLocaleString()+')':'')+'?\n\nThis replaces the current paper, presets and schemes on this device.'))return;
  window.__ppRestoring=true;
  try{
   const sanitized={...j.data};const pr=sanitized['pp.presets.v7'];if(Array.isArray(pr))sanitized['pp.presets.v7']=pr.map(p=>p&&p.cfg?({...p,cfg:cleanCfg(p.cfg)}):p).filter(p=>p&&(!p.cfg||Object.keys(p.cfg).length));
   const sc=sanitized['pp.schemes.v7'];if(Array.isArray(sc))sanitized['pp.schemes.v7']=sc.map(cleanScheme).filter(Boolean);
   if(sanitized['pp.history.v1']!==undefined)sanitized['pp.history.v1']=cleanHistory(sanitized['pp.history.v1']);
   const st=sanitized['pp.state.v7'];if(st&&typeof st==='object'){const clean=Object.assign({},DEF,cleanCfg(st),{logo:''});['contentSelection','contentCatalogCustom','contentExcludedOverrides','questionTags','longPick'].forEach(k=>{if(st[k]&&typeof st[k]==='object'&&!Array.isArray(st[k]))clean[k]=JSON.parse(JSON.stringify(st[k]));});sanitized['pp.state.v7']=clean;}
   const snapshot={};keys.forEach(k=>snapshot[k]=localStorage.getItem(k));const oldLogo=await idbGet('logo');const lg=typeof j.logo==='string'&&/^data:image\/(png|jpe?g|gif|webp);base64,/.test(j.logo)&&j.logo.length<2e6?j.logo:'';
   try{keys.forEach(k=>localStorage.setItem(k,JSON.stringify(sanitized[k])));if(!await idbSet('logo',lg))throw new Error('IndexedDB logo write failed');}catch(writeErr){keys.forEach(k=>{if(snapshot[k]===null)localStorage.removeItem(k);else localStorage.setItem(k,snapshot[k]);});await idbSet('logo',oldLogo);throw writeErr;}
  }catch(x){window.__ppRestoring=false;return toast('Could not write the backup into browser storage.','err');}
  toast('Backup restored — reloading…','ok');setTimeout(()=>location.reload(),800);});
 stamp();
 const abBtn=$('btnAutoBackup');
 idbGet('autobackup').then(v=>{const ab=(v&&v.raw)?v:LS.get('pp.autobackup',null);if(!(ab&&ab.raw&&abBtn))return;abBtn.classList.remove('hidden');abBtn.textContent='Download the safety copy made before the last update ('+new Date(ab.saved).toLocaleDateString()+')';
  abBtn.addEventListener('click',()=>{const data={};for(const k in ab.raw){try{data[k]=JSON.parse(ab.raw[k]);}catch(e){}}
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:MAGIC,version:1,created:ab.saved,data,logo:''})],{type:'application/json'}));a.download='paper-press-safety-copy-'+ab.saved.slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);});});})();
/* ══════════ PAPER SECTIONS: at least one must stay on ══════════ */
(function(){const K=['incMcq','incShort','incLong'];K.forEach(k=>{const el=document.querySelector('.tg[data-tg="'+k+'"]');if(!el)return;
 el.addEventListener('click',e=>{if(state[k]!==false&&K.filter(x=>x!==k).every(x=>state[x]===false)){e.stopImmediatePropagation();toast('At least one section must stay on.','warn');}},true);});})();
/* ══════════ KEYBOARD SHORTCUTS ══════════ */
const SHORTCUTS=[
 ['Ctrl / ⌘ + S','Save as .docx'],['Ctrl / ⌘ + P','Print / PDF'],['Ctrl / ⌘ + Z','Undo'],['Ctrl / ⌘ + Shift + Z','Redo'],
 ['S','Shuffle the paper'],['K','Show / hide answer key'],['B','Bilingual columns (9th/10th only) on / off'],['O','OMR sheet on / off'],
 ['E','Question edit tools on / off'],['T','Chapter tags on / off'],['+  /  −','Zoom in / out'],['0','Zoom 100%'],['F','Fit paper to width'],
 ['[  /  ]','Collapse / expand all settings groups'],['1 – 7','Step: Course · Content · Structure · Header · Layout · Review · Export'],['L','Show / hide the Blueprint panel'],['1 2 3','Settings · Paper · Blueprint (phone layout)'],['G','Start the guided tour'],['?','Show this list'],['Esc','Close panel / dialog / leave a field']];
(function(){
 const dlg=$('keysDlg');
 $('keysList').innerHTML=SHORTCUTS.map(([k,d])=>`<kbd>${esc(k)}</kbd><span>${esc(d)}</span>`).join('');
 const open=()=>{if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','');};
 $('btnKeys').addEventListener('click',open);$('keysClose').addEventListener('click',()=>dlg.close?dlg.close():dlg.removeAttribute('open'));
 const flip=(k,label)=>{const el=document.querySelector('.tg[data-tg="'+k+'"]');if(!el)return;el.click();toast(label+(state[k]?' on':' off'),'info');};
 const zoomBy=d=>{state.autoFit=false;state.zoom=clamp(state.zoom+d,40,150);applyZoom();syncUI();saveState();};
 /* Shortcuts use the PHYSICAL key (e.code) so they work with any keyboard layout (Urdu, Arabic, …) and with Caps Lock on. */
 const DIG={Digit1:1,Digit2:2,Digit3:3,Digit4:4,Digit5:5,Digit6:6,Digit7:7,Numpad1:1,Numpad2:2,Numpad3:3,Numpad4:4,Numpad5:5,Numpad6:6,Numpad7:7};
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.isComposing)return;const mod=e.ctrlKey||e.metaKey,c=e.code||'';
  if(mod&&!e.altKey&&!e.shiftKey&&c==='KeyS'){e.preventDefault();doDocx();return;}
  if(mod&&!e.altKey&&!e.shiftKey&&c==='KeyP'){e.preventDefault();$('btnPrint').click();return;}
  if(mod||e.altKey||dlg.open)return;
  const t=e.target;if(t&&(t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable||(t.tagName==='INPUT'&&!['range','checkbox','button'].includes(t.type))))return;
  if(t&&t.getAttribute&&t.getAttribute('role')==='switch'&&e.key===' ')return;
  const tabs=getComputedStyle($('tabbar')).display!=='none',n=DIG[c];
  if(c==='KeyS')doShuffle();else if(c==='KeyK')$('miniKey').click();else if(c==='KeyB'){if(isBilingualCourse())flip('showUrdu','Bilingual');else toast('Urdu is not available for this English-only course.','info');}else if(c==='KeyO')flip('omr','OMR sheet');
  else if(c==='KeyE')flip('qTools','Edit tools');else if(c==='KeyT')flip('showTags','Chapter tags');else if(c==='Equal'||c==='NumpadAdd')zoomBy(10);else if(c==='Minus'||c==='NumpadSubtract')zoomBy(-10);
  else if(c==='Digit0'||c==='Numpad0')$('btn100').click();else if(c==='KeyF')$('btnFit').click();else if(c==='BracketLeft')$('grpNone').click();else if(c==='BracketRight')$('grpAll').click();
  else if(c==='KeyL')$('btnBP').click();else if(c==='KeyG'){const tb=$('btnTutorial');if(tb)tb.click();}else if(c==='Slash'&&e.shiftKey||e.key==='?')open();
  else if(n){if(tabs){if(n<4)$('tabbar').querySelectorAll('[data-tab]')[n-1].click();else return;}else window.setPane(['course','content','structure','header','layout','edit','library'][n-1]);}else return;
  e.preventDefault();});
})();
/* ══════════ LIBRARY DRAWER: presets, history, backup, help and reset live here, not in the Export step ══════════ */
(function(){const dr=$('libDrawer'),btn=$('btnLibrary');if(!dr||!btn)return;let ret=null;
 const tabs=[...dr.querySelectorAll('.libtabs button')],panes=[...dr.querySelectorAll('.libpane')];
 const show=name=>{tabs.forEach(t=>t.setAttribute('aria-selected',String(t.dataset.lib===name)));panes.forEach(p=>p.classList.toggle('hidden',p.dataset.lib!==name));try{sessionStorage.setItem('pp.lib.tab',name);}catch(e){}};
 const last=()=>{try{return sessionStorage.getItem('pp.lib.tab');}catch(e){return null;}};
 const open=name=>{ret=document.activeElement;if($('drawer').classList.contains('on'))closeDrawer();dr.inert=false;dr.classList.add('on');$('scrim').classList.add('on');show(name||last()||'presets');setTimeout(()=>$('libClose').focus(),60);};
 const close=()=>{if(!dr.classList.contains('on'))return;dr.classList.remove('on');dr.inert=true;if(!$('drawer').classList.contains('on'))$('scrim').classList.remove('on');if(ret&&ret.focus&&document.contains(ret))ret.focus();ret=null;};
 btn.addEventListener('click',()=>dr.classList.contains('on')?close():open());
 $('libClose').addEventListener('click',close);$('scrim').addEventListener('click',close);
 tabs.forEach(t=>t.addEventListener('click',()=>show(t.dataset.lib)));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dr.classList.contains('on')){e.preventDefault();close();}});
 window.openLibrary=open;window.closeLibrary=close;})();
/* Single-key shortcuts are ignored while a field has focus. Hand focus back when the user clicks elsewhere, picks from a dropdown or presses Esc. */
(function(){const isField=a=>a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName);
 document.addEventListener('pointerdown',e=>{const a=document.activeElement;if(isField(a)&&!(e.target.closest&&e.target.closest('input,select,textarea,label,button,summary')))a.blur();},true);
 document.addEventListener('change',e=>{const t=e.target;if(t&&t.tagName==='SELECT')t.blur();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&isField(document.activeElement))document.activeElement.blur();});})();
/* The "More tools" menu closes on any outside click, on Esc, after choosing an item, and when the window loses focus. */
(function(){const m=document.querySelector('.topbar-overflow');if(!m)return;const close=()=>{if(m.open)m.open=false;};
 document.addEventListener('pointerdown',e=>{if(m.open&&!m.contains(e.target))close();},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&m.open){close();const s=m.querySelector('summary');if(s)s.focus();}});
 m.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('button,a'))setTimeout(close,0);});
 window.addEventListener('blur',close);})();
/* ══════════ BOOT ══════════ */
/* When a new build opens existing data, keep a raw copy of it first (downloadable from Library → Backup & restore). */
try{if(LS.get('pp.build',null)!==APP_BUILD){const raw={};['pp.state.v7','pp.presets.v7','pp.schemes.v7','pp.theme'].forEach(k=>{const v=localStorage.getItem(k);if(v!==null)raw[k]=v;});
 if(raw['pp.state.v7']||raw['pp.presets.v7']||raw['pp.schemes.v7']){try{if(raw['pp.state.v7']){const st=JSON.parse(raw['pp.state.v7']);st.logo='';raw['pp.state.v7']=JSON.stringify(st);}
  const full={build:LS.get('pp.build','an earlier version'),saved:new Date().toISOString(),raw:Object.assign({},raw)};
  /* The full safety copy lives in IndexedDB (it does not count against the 5 MB localStorage quota). If IndexedDB is unavailable, fall back to a size-capped localStorage copy. */
  const lsCopy=()=>{try{const slim={build:full.build,saved:full.saved,raw:Object.assign({},raw)};let payload=JSON.stringify(slim);if(payload.length>180000){delete slim.raw['pp.presets.v7'];payload=JSON.stringify(slim);}if(payload.length>180000){delete slim.raw['pp.schemes.v7'];payload=JSON.stringify(slim);}
    if(payload.length<=180000)LS.set('pp.autobackup',slim);else LS.set('pp.autobackup',{build:slim.build,saved:slim.saved,raw:{'pp.state.v7':raw['pp.state.v7']}});}catch(e){}};
  if(window.indexedDB)idbSet('autobackup',full).then(ok=>{if(ok){try{localStorage.removeItem('pp.autobackup');}catch(e){}}else lsCopy();});else lsCopy();}catch(e){}}LS.set('pp.build',APP_BUILD);}}catch(e){}
setTheme(LS.get('pp.theme',null)||(window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'));
customSchemes=(LS.get('pp.schemes.v7',[])||[]).map(cleanScheme).filter(Boolean);
presets=LS.get('pp.presets.v7',[]);
/* Legacy presets stored one free-text duration. Drop that obsolete field and inherit the course ALP split. */
let migratedPresetTimes=false;presets.forEach(p=>{if(p&&p.cfg&&Object.prototype.hasOwnProperty.call(p.cfg,'time')){migratedPresetTimes=true;delete p.cfg.time;if(Array.isArray(p.scopes)&&p.scopes.includes('header')){if(p.cfg.timeObj===undefined)p.cfg.timeObj=0;if(p.cfg.timeSubj===undefined)p.cfg.timeSubj=0;}}});
if(migratedPresetTimes)LS.set('pp.presets.v7',presets);
hiddenF=LS.get('pp.hiddenFactory.v1',[]);if(!Array.isArray(hiddenF))hiddenF=[];hiddenF=hiddenF.map(id=>id==='f-alp9'?'f-alp-9-computer':id==='f-alp10'?'f-alp-10-computer':id);LS.set('pp.hiddenFactory.v1',hiddenF);
const saved=LS.get('pp.state.v7',null);
if(saved&&typeof saved==='object'){
 state=Object.assign(JSON.parse(JSON.stringify(DEF)),saved);
 /* defence in depth: stored data is untrusted. Only raster data URLs may be a logo and free-text fields are length-capped (normal values are far shorter). */
 if(!safeImgSrc(state.logo)||state.logo.length>=2e6)state.logo='';
 Object.keys(state).forEach(k=>{if(typeof state[k]==='string'&&k!=='logo'){if(state[k].length>2000)state[k]=state[k].slice(0,2000);if(k in DEF&&typeof DEF[k]==='string')state[k]=cleanToken(k,state[k],DEF[k]);}});
 ['contentSelection','contentCatalogCustom','contentExcludedOverrides','questionTags'].forEach(k=>{if(!state[k]||typeof state[k]!=='object'||Array.isArray(state[k]))state[k]={};});
 delete state.time; /* legacy free-text duration replaced by objective/subjective minutes */
 state.timeObj=Number.isFinite(+state.timeObj)?clamp(Math.round(+state.timeObj),0,600):0;state.timeSubj=Number.isFinite(+state.timeSubj)?clamp(Math.round(+state.timeSubj),0,600):0;
 state.sheetMode=state.sheetMode==='two'?'two':'single';state.versions=[1,2,3,4].includes(+state.versions)?+state.versions:1;state.nUp=[1,2,4].includes(+state.nUp)?+state.nUp:1;state.ansLines=!!state.ansLines;state.avoidPast=!!state.avoidPast;state.longOverride=state.longOverride&&Array.isArray(state.longOverride.groups)&&state.longOverride.schemeId?state.longOverride:null;
 if(!state.sid)state.sid=DEFAULT_SUBJECT;
 if(!BOOKS[cid()]||BOOKS[cid()].loading){const rb=Object.values(BOOKS).find(ready)||BOOKS[DEFAULT_COURSE.courseId];state.grade=rb.grade;state.sid=rb.sid;}
 state.chapters=(state.chapters||[]).filter(c=>B().chapters.includes(c));
 state.longPick=state.longPick||{};
 for(const course in state.questionTags||{}){const book=BOOKS[course];if(!book||book.loading)continue;const tags=state.questionTags[course]||{},migrated={};for(const oldId in tags){const m=oldId.match(/-c(\d+)-(m|s|l)(\d+)$/);if(!m){migrated[oldId]=tags[oldId];continue;}const ch=+m[1],type={m:'mcq',s:'short',l:'long'}[m[2]],q=(book[type][ch]||[])[+m[3]];if(q)migrated[q.id]=tags[oldId];}state.questionTags[course]=migrated;}
}
if(!allSchemes().some(s=>s.id===state.schemeId&&s.courseId===cid()))state.schemeId=(offFor(cid())||{}).id||'';
coursePickerGrade=state.grade;buildCourseUI();
document.querySelectorAll('#segPreFilter button').forEach(x=>x.classList.toggle('on',x.dataset.v==='all'));
buildChips();render();histPush();
idbGet('logo').then(d=>{_logoLoaded=true;_lastLogo=d||'';if(d&&!state.logo&&state.logoName){state.logo=d;rasterizeLogo(d).then(p=>{logoPNG=p;render();});}else saveState();});
if(state.logo)rasterizeLogo(state.logo).then(p=>{logoPNG=p;syncUI();});
requestAnimationFrame(()=>{if(state.autoFit!==false)fitZoom();else applyZoom();paintLedger();renderPresets();
 setTimeout(()=>toast('Long scheme: 9th Ch1 · Ch3 · Ch6/9 — 10th Ch1 · Ch4 · Ch6/8. Edit or add your own in Pairing Scheme.','ok'),800);});
/* v36 professional onboarding: anchored feature tour with a clear, unblurred spotlight. */
(()=>{
 const tour=[
  {welcome:true,feature:'Welcome',title:'Welcome to Paper Press',body:'Build a board-pattern question paper in a few minutes. This short tour shows the seven steps, and you can leave it at any time. Your courses finish loading in the background, so you can start right away.'},
  {feature:'Course',title:'Choose the class and subject',body:'Pick the grade, then the subject. The question bank and the ALP syllabus change with it.',target:'#selectedCourse',pane:'course'},
  {feature:'Chapters',title:'Pick chapters or topics',body:'Tick the chapters to draw questions from. Open a chapter to narrow it to specific topics. With ALP on, deleted topics are locked for you.',target:'[aria-label="Quick chapter selection"]',pane:'content'},
  {feature:'Marks',title:'Set the paper structure',body:'Type how many questions you want and the marks for each, any value you like. For part-based long questions you can also set the parts and the marks of part (a), (b) and so on.',target:'#grpSections',pane:'structure'},
  {feature:'Header',title:'Add your school details',body:'Enter the institute, test title, class, date and time, then choose a header style that suits your paper.',target:'#iTitle',pane:'header'},
  {feature:'Layout',title:'Choose fonts and the look',body:'Pick the English and Urdu fonts from the lists, start from a quick look, then fine-tune sizes and spacing.',target:'#fontCard',pane:'layout'},
  {feature:'Review',title:'Review the questions',body:'Pin the questions you want to keep, swap any single question, or shuffle for a fresh draw. Pinned questions stay in place.',target:'#pinN',pane:'edit'},
  {feature:'Export',title:'Check and download',body:'Fix any warnings, then save as Word or print to PDF. You can also download several versions (Sets A to D) in one file. Presets, history and backups are in the Library, in the top bar.',target:'#grpExportActions',pane:'library'}
 ];
 const completionKey='pp.tutorial.v5';
 let at=0,overlay=null,target=null,previousFocus=null,layoutQueued=false;
 const reducedMotion=()=>window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 function clearTarget(){if(target){target.classList.remove('tour-spotlight');target=null;}}
 function ensureOverlay(){
  if(overlay)return;
  overlay=document.createElement('div');overlay.className='tour-backdrop';
  overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
  overlay.setAttribute('aria-label','Paper Press product walkthrough');
  document.body.appendChild(overlay);document.body.classList.add('tour-on');
  window.addEventListener('scroll',scheduleLayout,true);
  window.addEventListener('resize',scheduleLayout);
  document.addEventListener('keydown',onTourKeydown,true);
 }
 function close(){
  clearTarget();
  if(overlay)overlay.remove();overlay=null;document.body.classList.remove('tour-on');
  window.removeEventListener('scroll',scheduleLayout,true);
  window.removeEventListener('resize',scheduleLayout);
  document.removeEventListener('keydown',onTourKeydown,true);
  localStorage.setItem(completionKey,'done');
  if(previousFocus&&typeof previousFocus.focus==='function')previousFocus.focus({preventScroll:true});
  previousFocus=null;
 }
 function move(delta){const next=at+delta;if(next<0||next>=tour.length)return;at=next;draw();}
 function onTourKeydown(e){
  if(!overlay)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return;}
  if(e.key==='ArrowRight'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();move(1);return;}
  if(e.key==='ArrowLeft'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();move(-1);return;}
  if(e.key==='Tab'){
   const items=[...overlay.querySelectorAll('button:not(:disabled)')];if(!items.length)return;
   const first=items[0],last=items[items.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }
 }
 function updateSpotlight(){
  if(!overlay)return;
  const shade=overlay.querySelector('.tour-shade');if(!shade)return;
  const w=Math.max(1,window.innerWidth),h=Math.max(1,window.innerHeight);
  let box=null;
  if(target){const r=target.getBoundingClientRect();if(r.width>0&&r.height>0){
   const x=clamp(r.left-9,2,w-2),y=clamp(r.top-9,2,h-2);
   const right=clamp(r.right+9,x+1,w-2),bottom=clamp(r.bottom+9,y+1,h-2);
   box={x,y,width:right-x,height:bottom-y,rx:Math.min(15,(right-x)/5,(bottom-y)/5)};
  }}
  shade.setAttribute('viewBox',`0 0 ${w} ${h}`);shade.setAttribute('width',w);shade.setAttribute('height',h);
  const maskId='paperPressTourMask';
  const hole=box?`<rect x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" rx="${box.rx}" fill="#000"/>`:'';
  const ring=box?`<rect x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" rx="${box.rx}" fill="none" stroke="#fff" stroke-width="5"/><rect x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" rx="${box.rx}" fill="none" stroke="var(--accent)" stroke-width="2.5"/>`:'';
  shade.innerHTML=`<defs><mask id="${maskId}" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}"><rect x="0" y="0" width="${w}" height="${h}" fill="#fff"/>${hole}</mask></defs><rect x="0" y="0" width="${w}" height="${h}" fill="rgba(13,20,35,.22)" mask="url(#${maskId})"/>${ring}`;
  positionCard(box);
 }
 function positionCard(box){
  const card=overlay&&overlay.querySelector('.tour-card');if(!card)return;
  const w=window.innerWidth,h=window.innerHeight,margin=14,gap=18;
  card.style.width=`${Math.max(200,Math.min(408,w-24))}px`;
  card.style.maxHeight=`${Math.max(220,w<=760?Math.min(h*.62,h-24):h-28)}px`;
  const cr=card.getBoundingClientRect(),cw=cr.width,ch=cr.height;
  if(!box){card.style.left=`${Math.round((w-cw)/2)}px`;card.style.top=`${Math.round((h-ch)/2)}px`;card.dataset.side='center';return;}
  const r=target.getBoundingClientRect();
  const candidates=[
   {side:'right',left:r.right+gap,top:r.top+r.height/2-ch/2},
   {side:'left',left:r.left-gap-cw,top:r.top+r.height/2-ch/2},
   {side:'bottom',left:r.left+r.width/2-cw/2,top:r.bottom+gap},
   {side:'top',left:r.left+r.width/2-cw/2,top:r.top-gap-ch}
  ];
  let best=null;
  for(const c of candidates){
   const left=clamp(c.left,margin,Math.max(margin,w-cw-margin));
   const top=clamp(c.top,margin,Math.max(margin,h-ch-margin));
   const overflow=Math.max(0,margin-c.left)+Math.max(0,c.left+cw-(w-margin))+Math.max(0,margin-c.top)+Math.max(0,c.top+ch-(h-margin));
   const ix=Math.max(0,Math.min(left+cw,r.right)-Math.max(left,r.left));
   const iy=Math.max(0,Math.min(top+ch,r.bottom)-Math.max(top,r.top));
   const overlap=ix*iy;
   const distance=Math.hypot((left+cw/2)-(r.left+r.width/2),(top+ch/2)-(r.top+r.height/2));
   const score=overflow*30+overlap*5+distance*.025;
   if(!best||score<best.score)best={left,top,side:c.side,score};
  }
  card.style.left=`${Math.round(best.left)}px`;card.style.top=`${Math.round(best.top)}px`;card.dataset.side=best.side;
 }
 function scheduleLayout(){if(layoutQueued)return;layoutQueued=true;requestAnimationFrame(()=>{layoutQueued=false;updateSpotlight();});}
 function focusStep(){
  clearTarget();const step=tour[at];
  if(step.pane){const navBtn=document.querySelector(`#nav button[data-pane="${step.pane}"]`);if(navBtn&&!navBtn.classList.contains('on'))navBtn.click();}
  target=step.target?document.querySelector(step.target):null;
  if(target){const group=target.closest('.grp');if(group?.classList.contains('closed'))group.querySelector('h3')?.click();
   if(target.tagName==='DETAILS')target.open=true;
   target.classList.add('tour-spotlight');
   target.scrollIntoView({behavior:reducedMotion()?'auto':'smooth',block:'center',inline:'nearest'});
  }
  scheduleLayout();
 }
 function draw(){
  ensureOverlay();const t=tour[at],steps=tour.length-1,last=at===tour.length-1;
  const dots=tour.slice(1).map((_,i)=>`<i class="${i+1===at?'on':i+1<at?'done':''}"></i>`).join('');
  const body=t.welcome?`<span class="tour-logo" aria-hidden="true">P</span><h2>${t.title}</h2><p>${t.body}</p>
    <ul class="tour-points"><li><b>1</b><span>Choose the class, subject and chapters</span></li><li><b>2</b><span>Set the marks, header and look</span></li><li><b>3</b><span>Review the questions and download the paper</span></li></ul>`
   :`<div class="tour-step">Step ${at} of ${steps}</div><h2>${t.title}</h2><p>${t.body}</p>`;
  overlay.innerHTML=`<svg class="tour-shade" aria-hidden="true" focusable="false"></svg>
   <section class="tour-card${t.welcome?' welcome':''}" aria-live="polite" aria-label="${t.feature}">${body}
    <footer class="tour-foot">${t.welcome?'<span></span>':`<div class="tour-dots" role="progressbar" aria-label="Tour progress" aria-valuemin="1" aria-valuemax="${steps}" aria-valuenow="${at}">${dots}</div>`}
     <div class="tour-actions"><button type="button" class="tour-skip">${t.welcome?'Skip for now':last?'Close':'Skip tour'}</button>${at>0?'<button type="button" class="tour-prev">Back</button>':''}<button type="button" class="tour-next">${t.welcome?'Start the tour':last?'Done':'Next'}</button></div></footer>
   </section>`;
  overlay.querySelector('.tour-skip').addEventListener('click',close);
  const pv=overlay.querySelector('.tour-prev');if(pv)pv.addEventListener('click',()=>move(-1));
  overlay.querySelector('.tour-next').addEventListener('click',()=>at<tour.length-1?move(1):close());
  focusStep();
 }
 function start(){at=0;previousFocus=document.activeElement;draw();requestAnimationFrame(()=>overlay?.querySelector('.tour-next')?.focus({preventScroll:true}));}
 const btn=document.getElementById('btnTutorial');if(btn)btn.addEventListener('click',start);
 /* First visit: offer the walkthrough once (never again after it was finished or skipped, and never over existing saved work). Replay: More tools → Guided tour, or press G. */
 if(!saved&&!localStorage.getItem(completionKey)){let tries=0;const tick=()=>{if(overlay||localStorage.getItem(completionKey))return;if(document.querySelector('dialog[open]')){if(++tries<8)setTimeout(tick,900);return;}start();};setTimeout(tick,1400);}
})();
initHistory();
esLoad();esWire();esPaint();
/* Storage protection, install prompt & Safari home-screen guidance */
(function(){
 let installEvt=null;
 const btnProtect=$('btnProtectStorage'),btnInstall=$('btnInstallApp'),installHint=$('installHint');
 const isStandalone=()=>!!(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true);
 const isIOS=()=>{const ua=navigator.userAgent||'';return /iPad|iPhone|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);};
 const isSafari=()=>{const ua=navigator.userAgent||'';return /Safari/.test(ua)&&!/CriOS|FxiOS|EdgiOS|Chrome|Chromium|Android/.test(ua);};
 const paintInstall=()=>{
  if(!btnInstall&&!installHint)return;
  if(isStandalone()){
   if(btnInstall)btnInstall.hidden=true;
   if(installHint){installHint.textContent='Installed on this device — works offline and avoids 7-day browser cleanup.';installHint.classList.remove('hidden');}
   return;
  }
  if(btnInstall)btnInstall.hidden=!installEvt;
  if(installHint){
   if(installEvt){installHint.textContent='Install Paper Press for faster offline access and better storage protection.';installHint.classList.remove('hidden');}
   else if(isIOS()||isSafari()){installHint.textContent='On Safari, browser storage can be cleared after 7 days without use. Add Paper Press to your Home Screen (Share → Add to Home Screen) to protect saved work.';installHint.classList.remove('hidden');}
   else{installHint.classList.add('hidden');}
  }
 };
 if(btnProtect)btnProtect.addEventListener('click',async()=>{
  const ok=await requestPersistStorage(true);
  toast(ok?'Browser storage is now protected from automatic cleanup.':'The browser did not grant persistent storage. Install the app or keep a backup file.','info');
 });
 if(btnInstall)btnInstall.addEventListener('click',async()=>{
  if(!installEvt)return;const ev=installEvt;installEvt=null;paintInstall();
  try{ev.prompt();await ev.userChoice;}catch(e){}
 });
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;paintInstall();});
 window.addEventListener('appinstalled',()=>{installEvt=null;paintInstall();toast('Paper Press installed — offline copy and saved work are better protected.','ok');});
 if(navigator.storage&&typeof navigator.storage.persisted==='function'){
  navigator.storage.persisted().then(ok=>{_persistStatus=ok?'granted':'unknown';updatePersistUI();}).catch(()=>{_persistStatus='unknown';updatePersistUI();});
 }else{_persistStatus='unsupported';updatePersistUI();}
 paintInstall();
 setTimeout(()=>{if(typeof maybeRemindBackup==='function')maybeRemindBackup();},3500);
})();
/* Offline support: sw.js?v=<build> gives each release its own cache names. Needs https or localhost; failures are harmless. */
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){const hadController=!!navigator.serviceWorker.controller;let announced=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!hadController||announced)return;announced=true;toast('Paper Press was updated to '+APP_BUILD.split(' ')[0]+'. Reload to use it.','ok',{label:'Reload',fn:()=>location.reload()});});
 /* The app script is loaded after the page's own load event, so waiting for 'load' would never fire. Register straight away when the page has already loaded. */
 /* The offline copy is made only after the other courses have finished loading, so the two never compete for bandwidth. */
 let swDone=false;const registerSW=()=>{if(swDone)return;swDone=true;navigator.serviceWorker.register('sw.js?v='+encodeURIComponent(APP_BUILD.split(' ')[0])).catch(e=>console.warn('Service worker not registered:',e&&e.message));};
 const whenIdle=()=>{if(window.PP_ALL_LOADED||!(window.PP_PENDING&&window.PP_PENDING.length))setTimeout(registerSW,400);else{window.addEventListener('pp-courses-loaded',()=>setTimeout(registerSW,600),{once:true});setTimeout(registerSW,30000);}};
 if(document.readyState==='complete')whenIdle();else window.addEventListener('load',whenIdle);}

/* ── Paper Press v1.1.5 UX Refresh: Marks jump strip & inline section toggles ── */
(function(){
  if (window.__ppUxRefreshInit) return;
  window.__ppUxRefreshInit = true;

  function initUxRefresh() {
    // 1. Prevent clicking inline section toggle inside card header from collapsing the card
    document.querySelectorAll('.grp > h3 .tg-inline').forEach(function(tg){
      tg.addEventListener('click', function(e){
        e.stopPropagation();
      });
    });

    // 2. Wire Marks tab sticky jump pills
    var jumpNav = document.querySelector('.marks-jump');
    if (!jumpNav) return;

    var pills = Array.prototype.slice.call(jumpNav.querySelectorAll('.mj-pill'));
    pills.forEach(function(pill){
      pill.addEventListener('click', function(){
        var targetId = pill.getAttribute('data-jump');
        var target = targetId ? document.getElementById(targetId) : null;
        if (!target) return;
        if (target.classList.contains('closed')) {
          var h3 = target.querySelector('h3');
          if (h3) h3.click();
        }
        pills.forEach(function(p){ p.classList.toggle('active', p === pill); });
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    // 3. Keep jump-pill badges synced with live Marks tab readouts
    function syncJumpBadges() {
      var pairs = [
        ['mjTotal', 'vMarksChip', 'grpQuick'],
        ['mjMcq', 'mcqEm', 'grpMcq'],
        ['mjShort', 'shortEm', 'grpShort'],
        ['mjLong', 'longEm', 'grpLong']
        
      ];
      pairs.forEach(function(pair){
        var badge = document.getElementById(pair[0]);
        var src = document.getElementById(pair[1]);
        var grp = document.getElementById(pair[2]);
        if (!badge || !src) return;
        var raw = (src.textContent || '').trim();
        if (pair[0] === 'mjTime') {
          raw = raw.replace(/^Single-paper duration:\s*/i, '').replace(/\s*Hours?/i, 'h').replace(/\s*Minutes?/i, 'm').replace(/\s*min/i, 'm');
        } else {
          raw = raw.replace(/\s*marks?/i, '');
        }
        /* pure nav pill — no duplicate numbers */
        var pill = badge.closest('.mj-pill');
        if (pill && grp) pill.classList.toggle('is-off', grp.classList.contains('off'));
      });
    }

    var obsTargets = ['vMarksChip', 'mcqEm', 'shortEm', 'longEm', 'timeSummary'];
    if (window.MutationObserver) {
      var mo = new MutationObserver(syncJumpBadges);
      obsTargets.forEach(function(id){
        var el = document.getElementById(id);
        if (el) mo.observe(el, { childList: true, characterData: true, subtree: true });
      });
      ['grpMcq', 'grpShort', 'grpLong'].forEach(function(id){
        var el = document.getElementById(id);
        if (el) mo.observe(el, { attributes: true, attributeFilter: ['class'] });
      });
    }
    syncJumpBadges();
    setTimeout(syncJumpBadges, 400);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUxRefresh);
  } else {
    initUxRefresh();
  }
})();

/* ── Custom test title chips (stored in localStorage under pp.customTitleChips) ── */
(function(){
  if (window.__ppCustomTitleChipsInit) return;
  window.__ppCustomTitleChipsInit = true;

  var KEY = 'pp.customTitleChips';
  function loadChips() {
    try {
      var raw = localStorage.getItem(KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter(function(s){ return typeof s === 'string' && s.trim(); }) : [];
    } catch (e) { return []; }
  }
  function saveChips(arr) {
    try { localStorage.setItem(KEY, JSON.stringify(arr)); } catch (e) {}
  }

  function initCustomTitleChips() {
    var wrap = document.getElementById('titleChips');
    var addBtn = document.getElementById('btnAddTitleChip');
    var row = document.getElementById('customTitleChipRow');
    var input = document.getElementById('iNewTitleChip');
    var saveBtn = document.getElementById('btnSaveTitleChip');
    var cancelBtn = document.getElementById('btnCancelTitleChip');
    if (!wrap || !addBtn || !row || !input || !saveBtn || !cancelBtn) return;

    function renderCustom() {
      wrap.querySelectorAll('.qchip-custom').forEach(function(el){ el.remove(); });
      var list = loadChips();
      var cur = (document.getElementById('iTitle') && document.getElementById('iTitle').value || '').trim().toLowerCase();
      list.forEach(function(label, idx){
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'qchip qchip-custom' + (label.toLowerCase() === cur ? ' on' : '');
        btn.setAttribute('data-title-val', label);
        btn.setAttribute('aria-pressed', String(label.toLowerCase() === cur));

        var txt = document.createElement('span');
        txt.textContent = label;
        btn.appendChild(txt);

        var del = document.createElement('span');
        del.className = 'qchip-del';
        del.setAttribute('role', 'button');
        del.setAttribute('tabindex', '0');
        del.setAttribute('aria-label', 'Remove ' + label);
        del.setAttribute('title', 'Remove chip');
        del.textContent = '×';
        del.addEventListener('click', function(e){
          e.stopPropagation();
          e.preventDefault();
          var next = loadChips();
          next.splice(idx, 1);
          saveChips(next);
          renderCustom();
          if (typeof toast === 'function') toast('Removed "' + label + '"');
        });
        btn.appendChild(del);

        wrap.insertBefore(btn, addBtn);
      });
    }

    function openRow() {
      row.classList.remove('hidden');
      input.value = '';
      input.focus();
    }
    function closeRow() {
      row.classList.add('hidden');
      input.value = '';
    }
    function submitChip() {
      var val = (input.value || '').trim();
      if (!val) { input.focus(); return; }
      var existing = Array.prototype.slice.call(wrap.querySelectorAll('[data-title-val]'))
        .map(function(b){ return (b.getAttribute('data-title-val') || '').trim().toLowerCase(); });
      if (existing.indexOf(val.toLowerCase()) !== -1) {
        if (typeof toast === 'function') toast('That chip already exists.');
        closeRow();
        return;
      }
      var list = loadChips();
      list.push(val);
      saveChips(list);
      closeRow();
      renderCustom();
      var added = wrap.querySelector('[data-title-val="' + val.replace(/"/g, '\\"') + '"]');
      if (added) added.click();
      if (typeof toast === 'function') toast('Added "' + val + '"');
    }

    addBtn.addEventListener('click', function(){
      if (row.classList.contains('hidden')) openRow();
      else closeRow();
    });
    saveBtn.addEventListener('click', submitChip);
    cancelBtn.addEventListener('click', closeRow);
    input.addEventListener('keydown', function(e){
      if (e.key === 'Enter') { e.preventDefault(); submitChip(); }
      else if (e.key === 'Escape') { e.preventDefault(); closeRow(); }
    });

    renderCustom();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCustomTitleChips);
  } else {
    initCustomTitleChips();
  }
})();

/* ── Custom Quick Looks, Section Chips & Duration Chips ── */
(function(){
  if (window.__ppCustomPresetsInit) return;
  window.__ppCustomPresetsInit = true;

  function loadArr(key) {
    try {
      var raw = localStorage.getItem(key);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function saveArr(key, arr) {
    try { localStorage.setItem(key, JSON.stringify(arr)); } catch (e) {}
  }

  function formatMinChip(m) {
    if (m < 60) return m + ' min';
    var h = Math.floor(m / 60), r = m % 60;
    return r ? (h + 'h ' + r + 'm') : (h + ' hr');
  }

  function initCustomPresets() {
    // A) Custom Section Chips (pp.customSectionChips)
    (function(){
      var wrap = document.getElementById('sectionChips');
      var addBtn = document.getElementById('btnAddSectionChip');
      var row = document.getElementById('customSectionChipRow');
      var input = document.getElementById('iNewSectionChip');
      var saveBtn = document.getElementById('btnSaveSectionChip');
      var cancelBtn = document.getElementById('btnCancelSectionChip');
      if (!wrap || !addBtn || !row || !input || !saveBtn || !cancelBtn) return;
      var KEY = 'pp.customSectionChips';

      function render() {
        wrap.querySelectorAll('.qchip-custom').forEach(function(el){ el.remove(); });
        var list = loadArr(KEY).filter(function(s){ return typeof s === 'string' && s.trim(); });
        var cur = (document.getElementById('iSection') && document.getElementById('iSection').value || '').trim().toLowerCase();
        list.forEach(function(label, idx){
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'qchip qchip-custom' + (label.toLowerCase() === cur ? ' on' : '');
          btn.setAttribute('data-section-val', label);
          btn.setAttribute('aria-pressed', String(label.toLowerCase() === cur));
          var txt = document.createElement('span'); txt.textContent = label; btn.appendChild(txt);
          var del = document.createElement('span'); del.className = 'qchip-del'; del.setAttribute('role','button'); del.setAttribute('tabindex','0'); del.setAttribute('title','Remove chip'); del.textContent = '×';
          del.addEventListener('click', function(e){
            e.stopPropagation(); e.preventDefault();
            var next = loadArr(KEY); next.splice(idx, 1); saveArr(KEY, next); render();
            if (typeof toast === 'function') toast('Removed "' + label + '"');
          });
          btn.appendChild(del);
          wrap.insertBefore(btn, addBtn);
        });
      }
      function submit() {
        var val = (input.value || '').trim();
        if (!val) { input.focus(); return; }
        var exists = Array.prototype.slice.call(wrap.querySelectorAll('[data-section-val]'))
          .some(function(b){ return (b.getAttribute('data-section-val') || '').trim().toLowerCase() === val.toLowerCase(); });
        if (exists) { if (typeof toast === 'function') toast('That section chip already exists.'); row.classList.add('hidden'); return; }
        var list = loadArr(KEY); list.push(val); saveArr(KEY, list);
        row.classList.add('hidden'); input.value = ''; render();
        var added = wrap.querySelector('[data-section-val="' + val.replace(/"/g, '\\"') + '"]');
        if (added) added.click();
        if (typeof toast === 'function') toast('Added section "' + val + '"');
      }
      addBtn.addEventListener('click', function(){ row.classList.toggle('hidden'); if (!row.classList.contains('hidden')) { input.value=''; input.focus(); } });
      saveBtn.addEventListener('click', submit);
      cancelBtn.addEventListener('click', function(){ row.classList.add('hidden'); input.value=''; });
      input.addEventListener('keydown', function(e){ if (e.key==='Enter'){ e.preventDefault(); submit(); } else if (e.key==='Escape'){ e.preventDefault(); row.classList.add('hidden'); } });
      render();
    })();

    // B) Custom Time Chips (pp.customTimeChips)
    (function(){
      var wrap = document.getElementById('timeChips');
      var addBtn = document.getElementById('btnAddTimeChip');
      var row = document.getElementById('customTimeChipRow');
      var input = document.getElementById('iNewTimeChip');
      var saveBtn = document.getElementById('btnSaveTimeChip');
      var cancelBtn = document.getElementById('btnCancelTimeChip');
      if (!wrap || !addBtn || !row || !input || !saveBtn || !cancelBtn) return;
      var KEY = 'pp.customTimeChips';

      function render() {
        wrap.querySelectorAll('.qchip-custom').forEach(function(el){ el.remove(); });
        var list = loadArr(KEY).map(Number).filter(function(n){ return isFinite(n) && n >= 5 && n <= 600; });
        list.forEach(function(mins, idx){
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'qchip qchip-custom';
          btn.setAttribute('data-time-total', String(mins));
          btn.setAttribute('aria-pressed', 'false');
          var txt = document.createElement('span'); txt.textContent = formatMinChip(mins); btn.appendChild(txt);
          var del = document.createElement('span'); del.className = 'qchip-del'; del.setAttribute('role','button'); del.setAttribute('tabindex','0'); del.setAttribute('title','Remove chip'); del.textContent = '×';
          del.addEventListener('click', function(e){
            e.stopPropagation(); e.preventDefault();
            var next = loadArr(KEY); next.splice(idx, 1); saveArr(KEY, next); render();
            if (typeof toast === 'function') toast('Removed ' + formatMinChip(mins));
          });
          btn.appendChild(del);
          wrap.insertBefore(btn, addBtn);
        });
      }
      function submit() {
        var mins = Math.round(Number(input.value));
        if (!isFinite(mins) || mins < 5 || mins > 600) {
          if (typeof toast === 'function') toast('Enter 5–600 minutes.');
          input.focus(); return;
        }
        var exists = Array.prototype.slice.call(wrap.querySelectorAll('[data-time-total]'))
          .some(function(b){ return Number(b.getAttribute('data-time-total')) === mins; });
        if (exists) { if (typeof toast === 'function') toast('That duration chip already exists.'); row.classList.add('hidden'); return; }
        var list = loadArr(KEY); list.push(mins); saveArr(KEY, list);
        row.classList.add('hidden'); input.value = ''; render();
        var added = wrap.querySelector('[data-time-total="' + mins + '"]');
        if (added) added.click();
        if (typeof toast === 'function') toast('Added ' + formatMinChip(mins));
      }
      addBtn.addEventListener('click', function(){ row.classList.toggle('hidden'); if (!row.classList.contains('hidden')) { input.value=''; input.focus(); } });
      saveBtn.addEventListener('click', submit);
      cancelBtn.addEventListener('click', function(){ row.classList.add('hidden'); input.value=''; });
      input.addEventListener('keydown', function(e){ if (e.key==='Enter'){ e.preventDefault(); submit(); } else if (e.key==='Escape'){ e.preventDefault(); row.classList.add('hidden'); } });
      render();
    })();

    // C) Custom Quick Looks (pp.customLooks)
    (function(){
      var grid = document.getElementById('lookGrid');
      var addBtn = document.getElementById('btnAddLook');
      var row = document.getElementById('customLookRow');
      var input = document.getElementById('iNewLookName');
      var saveBtn = document.getElementById('btnSaveLook');
      var cancelBtn = document.getElementById('btnCancelLook');
      if (!grid || !addBtn || !row || !input || !saveBtn || !cancelBtn) return;
      var KEY = 'pp.customLooks';
      var LOOK_FIELDS = ['enFont','urFont','enSize','urSize','lineH','pad','borderW','numW','margin','shade','zebra'];

      function paintCustomLooks() {
        grid.querySelectorAll('.look-custom').forEach(function(el){ el.remove(); });
        var list = loadArr(KEY).filter(function(item){ return item && item.name && item.patch; });
        list.forEach(function(item, idx){
          var active = typeof state === 'object' && Object.keys(item.patch).every(function(k){ return String(state[k]) === String(item.patch[k]); });
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'look look-custom' + (active ? ' on' : '');
          btn.setAttribute('aria-pressed', String(active));
          var st = document.createElement('strong'); st.textContent = item.name; btn.appendChild(st);
          var sm = document.createElement('small'); sm.textContent = (item.patch.enFont || '') + ' ' + (item.patch.enSize || '') + ' pt'; btn.appendChild(sm);

          var del = document.createElement('span');
          del.className = 'look-del';
          del.setAttribute('role', 'button');
          del.setAttribute('tabindex', '0');
          del.setAttribute('title', 'Delete saved look');
          del.textContent = '×';
          del.addEventListener('click', function(e){
            e.stopPropagation(); e.preventDefault();
            var next = loadArr(KEY); next.splice(idx, 1); saveArr(KEY, next); paintCustomLooks();
            if (typeof toast === 'function') toast('Deleted look "' + item.name + '"');
          });
          btn.appendChild(del);

          btn.addEventListener('click', function(){
            if (typeof state === 'object') {
              Object.assign(state, item.patch);
              if (typeof markDirty === 'function') markDirty();
              if (typeof syncUI === 'function') syncUI();
              if (typeof repaint === 'function') repaint();
              if (state.autoFit && typeof fitZoom === 'function') fitZoom();
              if (typeof toast === 'function') toast('Look applied: ' + item.name);
            }
            paintCustomLooks();
          });
          grid.appendChild(btn);
        });
      }

      // Keep custom looks visible whenever built-in paintLooks() re-renders #lookGrid
      if (window.MutationObserver) {
        var obs = new MutationObserver(function(){
          if (!grid.querySelector('.look-custom') && loadArr(KEY).length) {
            paintCustomLooks();
          }
        });
        obs.observe(grid, { childList: true });
      }

      function submitLook() {
        var name = (input.value || '').trim();
        if (!name) { input.focus(); return; }
        var patch = {};
        if (typeof state === 'object') {
          LOOK_FIELDS.forEach(function(k){ if (state[k] !== undefined) patch[k] = state[k]; });
        }
        var list = loadArr(KEY);
        list.push({ name: name, patch: patch });
        saveArr(KEY, list);
        row.classList.add('hidden');
        input.value = '';
        paintCustomLooks();
        if (typeof toast === 'function') toast('Saved look "' + name + '"');
      }

      addBtn.addEventListener('click', function(){ row.classList.toggle('hidden'); if (!row.classList.contains('hidden')) { input.value=''; input.focus(); } });
      saveBtn.addEventListener('click', submitLook);
      cancelBtn.addEventListener('click', function(){ row.classList.add('hidden'); input.value=''; });
      input.addEventListener('keydown', function(e){ if (e.key==='Enter'){ e.preventDefault(); submitLook(); } else if (e.key==='Escape'){ e.preventDefault(); row.classList.add('hidden'); } });
      paintCustomLooks();
    })();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCustomPresets);
  } else {
    initCustomPresets();
  }
})();
