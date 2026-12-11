'use strict';
const fs=require('fs');
const js=fs.readFileSync('src/app/app-runtime.js','utf8'),iface=fs.readFileSync('src/app/app-interface.js','utf8'),css=fs.readFileSync('app.css','utf8'),html=fs.readFileSync('index.html','utf8');
const steps=[
 ['Course','#selectedCourse','course'],['Chapters','#contentPick','content'],['Marks','#grpSections','structure'],
 ['Header','#iTitle','header'],['Review','#pinN','edit'],['Export','#grpExportActions','library']
];
const targets=[...js.matchAll(/target:'([^']+)'/g)].map(m=>m[1]);
const checks=[
 ['walkthrough contains six steps in the new setup order',targets.length===6&&steps.every((s,i)=>targets[i]===s[1])],
 ['each step targets an existing interface element',steps.every(s=>html.includes(`id="${s[1].slice(1)}"`))],
 ['tour pane names match the six visible setup tabs',steps.every(s=>html.includes(`data-pane="${s[2]}"`))],
 ['tour describes each step and includes a practical tip',steps.every((s,i)=>js.includes(`feature:'${s[0]}'`))&&js.includes('PRACTICAL TIP')&&js.includes('t.tip')],
 ['walkthrough can be started from the Guide button',html.includes('id="btnTutorial"')&&js.includes("btn.addEventListener('click',start)")],
 ['walkthrough does not auto-open for first-time users',js.includes('never interrupt first-run setup')&&!/if\(!localStorage\.getItem\(completionKey\)\)\s*setTimeout/.test(js)],
 ['spotlight uses an SVG mask rather than oversized shadows',css.includes('.tour-shade')&&css.includes('.tour-spotlight')&&js.includes('maskUnits="userSpaceOnUse"')&&!css.includes('9999px')],
 ['tour has Back, Next and End controls',js.includes('tour-skip')&&js.includes('tour-prev')&&js.includes('tour-next')],
 ['navigation exposes an accessible tablist with selected state',html.includes('id="nav" role="tablist"')&&html.includes('aria-selected="true"')&&iface.includes("setAttribute('aria-selected',String(on))")],
 ['mobile navigation has fade scroll cues',css.includes('.nav{mask-image:linear-gradient')&&css.includes('.shead{mask-image:linear-gradient')],
 ['cache and build versions align to v50.4.0',html.includes('app.css?v=50.4.0')&&html.includes('paper.css?v=50.4.0')&&html.includes('bank-loader.js?v=50.4.0')&&html.includes('data-boot="50.4.0"')&&js.includes("APP_BUILD='v50.4.0")]
];
for(const [name,ok] of checks){console.log((ok?'PASS ':'FAIL ')+name);if(!ok)process.exitCode=1;}
console.log(`${checks.filter(x=>x[1]).length}/${checks.length} onboarding checks passed`);
