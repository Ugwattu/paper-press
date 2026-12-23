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
 state.sheetMode=state.sheetMode==='two'?'two':'single';state.versions=[1,2,3,4].includes(+state.versions)?+state.versions:1;state.nUp=[1,2,4].includes(+state.nUp)?+state.nUp:1;state.ansLines=!!state.ansLines;state.longOverride=state.longOverride&&Array.isArray(state.longOverride.groups)&&state.longOverride.schemeId?state.longOverride:null;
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
