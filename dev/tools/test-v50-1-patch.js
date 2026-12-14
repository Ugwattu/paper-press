'use strict';
const fs=require('fs');
const read=f=>fs.readFileSync(f,'utf8');
const html=read('index.html'),iface=read('dev/src/app/app-interface.js'),core=read('dev/src/app/app-core.js'),paper=read('dev/src/app/app-paper.js'),docx=read('dev/src/app/app-docx.js'),analysis=read('dev/src/app/app-analysis.js'),runtime=read('dev/src/app/app-runtime.js'),css=read('app.css'),bundle=read('app.bundle.js'),precache=JSON.parse(read('precache.json'));
const tests=[
 ['numeric-only duplicate detection normalizes option values',core.includes('function numericOptionValue')&&core.includes('function sameNumericOption')],
 ['paper print renderer skips repeated numeric Urdu options',paper.includes('bi&&!sameNumericOption(o[0],o[1])?ui(o[1]):\'\'')],
 ['Word export renderer skips repeated numeric Urdu options',docx.includes('bi&&o[1]&&!sameNumericOption(o[0],o[1])')],
 ['reset has a confirmation prompt and Undo notification',iface.includes('Reset the current paper to its defaults?')&&iface.includes("label:'Undo',fn:()=>restoreAppSnapshot(snapshot)")],
 ['reset is separated from the Save Word action group',html.indexOf('id="grpResetPaper"')>html.indexOf('id="grpExportActions"')&&!html.slice(html.indexOf('id="grpExportActions"'),html.indexOf('id="grpResetPaper"')).includes('id="btnReset"')],
 ['release-all-pins has confirmation and Undo',iface.includes('Release all ${n} pinned question')&&iface.includes("label:'Undo',fn:()=>restoreAppSnapshot(snapshot)")],
 ['course, chapter and ALP changes warn before dropping pins and offer Undo',iface.includes('function preparePinDrop')&&iface.includes('function notifyDroppedPins')&&iface.includes("preparePinDrop('course'")&&iface.includes("preparePinDrop('alp'")&&iface.includes("preparePinDrop('chapters'")],
 ['missing MCQ keys are warnings linked to the first affected question',iface.includes("lvl:'warn',t:`${noKey.length} of ${mc.length} MCQs have no answer key`")&&iface.includes('slot:noKey[0].q._key')],
 ['default institute, title and date are flagged with a Header link',iface.includes('government high school, lahore')&&iface.includes('headerIssues')&&iface.includes("pane:'header'")&&iface.includes("actionLabel:'Open Header'")],
 ['page count keeps the last measured height and has no 900px fallback',analysis.includes('let lastMeasuredSheetHeight=0')&&analysis.includes('if(measured>0&&Number.isFinite(measured))lastMeasuredSheetHeight=measured')&&!/offsetHeight\s*\|\|\s*900/.test(analysis)],
 ['dark-mode primary actions use a dedicated higher-contrast fill',css.includes('--primary-fill:#315bd5')&&css.includes('html[data-theme=dark] .act.exp')&&css.includes('color:#fff')],
 ['readability overrides raise small setup labels and counts',css.includes('.gradecard button .grade-name{font-size:11.5px!important')&&css.includes('.chapter-count{white-space:nowrap}')&&css.includes('.tcnt{font-size:11.5px!important')],
 ['OMR student instruction is enlarged in preview and DOCX',paper.includes('sSz=Math.max(11,FS)')&&docx.includes('{sz:Math.max(11,s.enSize),font:AR}')],
 ['search fields and backup button have accessible names',html.includes('id="dSearch"')&&html.includes('aria-label="Search questions in the selected course"')&&html.includes('id="preSearch"')&&html.includes('aria-label="Search saved presets"')&&html.includes('id="btnBackup" aria-label="Back up all Paper Press data"')],
 ['generated bundle contains the numeric-option and pin safeguards',bundle.includes('sameNumericOption')&&bundle.includes('function preparePinDrop')&&bundle.includes('Government High School, Lahore')],
 ['generated bundle has no incorrect 900px page-count fallback',!/offsetHeight\s*\|\|\s*900/.test(bundle)],
 ['logo preview clips oversized source images inside its thumbnail',css.includes('.logothumb{')&&css.includes('overflow:hidden')&&css.includes('.logothumb img{display:block;width:100%;height:100%')&&css.includes('object-fit:contain')],
 ['active Back/Next controls are pinned at the top of the setup pane',html.includes('id="stepNavTop"')&&iface.includes('stepTop.innerHTML=stepSource?stepSource.innerHTML')&&css.includes('.stepnav-sticky{position:sticky;top:0')&&css.includes('.pane .stepnav{display:none!important}')],
 ['offline precache matches the version in version.js',precache.build==='v'+require('fs').readFileSync(require('path').join(__dirname,'..','..', 'version.js'),'utf8').match(/"version"\s*:\s*"([^"]+)"/)[1]&&runtime.includes('PP_VERSION')] 
];
for(const [name,ok] of tests){console.log((ok?'PASS ':'FAIL ')+name);if(!ok)process.exitCode=1;}
console.log(`${tests.filter(x=>x[1]).length}/${tests.length} v50.5.0 patch checks passed`);
