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
 const all=on=>{const p=document.querySelector('.pane[data-pane="'+document.body.dataset.pane+'"]'),targets=p?[...p.querySelectorAll('.grp')]:[];targets.forEach(g=>apply(g,on));LS.set(GK,open);};
 $('grpAll').addEventListener('click',()=>all(true));$('grpNone').addEventListener('click',()=>all(false));})();
/* ══════════ SETTINGS SECTIONS (accessible step tabs) & BLUEPRINT PANEL ══════════ */
window.ppTop=()=>{const go=()=>{window.scrollTo(0,0);document.querySelectorAll('body,body *').forEach(e=>{if(e.scrollTop)e.scrollTop=0;});};go();requestAnimationFrame(go);};
(function(){const nav=$('nav'),T={course:'Course',content:'Chapters',structure:'Marks',header:'Header',layout:'Layout',edit:'Review',library:'Export'};
 const tabs=[...nav.querySelectorAll('[role="tab"][data-pane]')];
 const set=p=>{
  if(p==='paper')p='course';if(!T[p])p='course';
  const tabKey=p;document.body.dataset.pane=p;$('paneTitle').textContent=T[p];
  tabs.forEach(b=>{const on=b.dataset.pane===tabKey;b.classList.toggle('on',on);b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;});
  const railTools=document.querySelector('.railtools'),pane=document.querySelector('.pane[data-pane="'+p+'"]'),groupCount=pane?pane.querySelectorAll('.grp').length:0;
  if(railTools)railTools.style.display=groupCount>1?'flex':'none';
  const stepTop=$('stepNavTop'),stepSource=pane&&pane.querySelector('.stepnav');
  if(stepTop){stepTop.innerHTML=stepSource?stepSource.innerHTML:'';stepTop.hidden=!stepSource;stepTop.setAttribute('aria-label',T[p]+' step navigation');}
  LS.set('pp.pane',p);window.ppTop();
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
