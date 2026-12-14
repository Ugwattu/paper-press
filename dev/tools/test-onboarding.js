'use strict';
const fs=require('fs');
const js=fs.readFileSync('dev/src/app/app-runtime.js','utf8'),iface=fs.readFileSync('dev/src/app/app-interface.js','utf8'),css=fs.readFileSync('app.css','utf8'),html=fs.readFileSync('index.html','utf8');
const steps=[
 ['Course','#selectedCourse','course'],['Chapters','[aria-label="Quick chapter selection"]','content'],['Marks','#grpSections','structure'],
 ['Header','#iTitle','header'],['Layout','#fontCard','layout'],['Review','#pinN','edit'],['Export','#grpExportActions','library']
];
const targets=[...js.matchAll(/target:'([^']+)'/g)].map(m=>m[1]);
const checks=[
 ['walkthrough contains seven steps in setup order',targets.length===7&&steps.every((s,i)=>targets[i]===s[1])],
 ['each step targets an existing interface element',steps.every(s=>s[1][0]==='#'?html.includes(`id="${s[1].slice(1)}"`):html.includes(s[1].slice(1,-1).replace(/"/g,'"')))],
 ['tour pane names match the seven visible setup tabs',steps.every(s=>html.includes(`data-pane="${s[2]}"`))],
 ['tour describes each step with a title and a short text',steps.every((s,i)=>js.includes(`feature:'${s[0]}'`))&&js.includes('t.title')&&js.includes('t.body')&&js.includes('welcome:true')],
 ['walkthrough can be started from the Guide button',html.includes('id="btnTutorial"')&&js.includes("btn.addEventListener('click',start)")],
 ['walkthrough opens once on a first visit, never over saved work',/if\(!saved&&!localStorage\.getItem\(completionKey\)\)\{let tries=0/.test(js)&&js.includes('Replay: More tools')],
 ['spotlight uses an SVG mask rather than oversized shadows',css.includes('.tour-shade')&&css.includes('.tour-spotlight')&&js.includes('maskUnits="userSpaceOnUse"')&&!css.includes('9999px')],
 ['tour has Back, Next and End controls',js.includes('tour-skip')&&js.includes('tour-prev')&&js.includes('tour-next')],
 ['navigation exposes an accessible tablist with selected state',html.includes('id="nav" role="tablist"')&&html.includes('aria-selected="true"')&&iface.includes("setAttribute('aria-selected',String(on))")],
 ['mobile navigation has fade scroll cues',css.includes('.nav{mask-image:linear-gradient')&&css.includes('.shead{mask-image:linear-gradient')],
 ['version comes from the single version.js file',html.includes('<script src="version.js"></script>')&&!/\?v=\d/.test(html)&&!html.includes('data-boot')&&js.includes('PP_VERSION')]
];
for(const [name,ok] of checks){console.log((ok?'PASS ':'FAIL ')+name);if(!ok)process.exitCode=1;}
console.log(`${checks.filter(x=>x[1]).length}/${checks.length} onboarding checks passed`);
