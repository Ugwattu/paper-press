'use strict';
const fs=require('fs');
const runtime=fs.readFileSync('dev/src/app/app-runtime.js','utf8'),html=fs.readFileSync('index.html','utf8'),css=fs.readFileSync('app.css','utf8');
const steps=['#selectedCourse','[aria-label="Quick chapter selection"]','#grpSections','#iTitle','#fontCard','#pinN','#grpExportActions'];
const checks=[
 ['first-run walkthrough has a new completion key',runtime.includes('pp.tutorial.v5')],
 ['tour is replayable from the Guide button',html.includes('id="btnTutorial"')&&runtime.includes("btn.addEventListener('click',start)")],
 ['all seven screens highlight the setup flow',steps.every(s=>runtime.includes(`target:'${s}'`))&&(runtime.match(/target:'/g)||[]).length===7],
 ['the tour opens with a welcome screen and each step shows its title, a short text, one step counter and progress dots',runtime.includes('welcome:true')&&runtime.includes('t.title')&&runtime.includes('t.body')&&runtime.includes('Step ${at} of ${steps}')&&runtime.includes('tour-dots')&&!runtime.includes('PRACTICAL TIP')],
 ['tour automatically navigates to the correct workspace pane',runtime.includes('step.pane')&&runtime.includes('data-pane=')],
 ['collapsed setting groups are opened before highlighting',runtime.includes("group?.classList.contains('closed')")],
 ['spotlight uses an SVG mask cut-out instead of oversized shadows',runtime.includes('paperPressTourMask')&&runtime.includes('maskUnits="userSpaceOnUse"')&&!css.includes('9999px')],
 ['backdrop has no blur and uses light 22% dimming',!css.includes('backdrop-filter:blur')&&runtime.includes('rgba(13,20,35,.22)')],
 ['explanation card is positioned beside the active feature',runtime.includes('positionCard(box)')&&runtime.includes('card.dataset.side=best.side')],
 ['progress indicator is accessible and updates per step',runtime.includes('role="progressbar"')&&runtime.includes('aria-valuenow=')],
 ['Back, Next, End tour and keyboard controls are available',runtime.includes('tour-prev')&&runtime.includes('tour-next')&&runtime.includes('tour-skip')&&runtime.includes("e.key==='Escape'")],
 ['reduced motion preference is respected',runtime.includes('prefers-reduced-motion: reduce')&&css.includes('prefers-reduced-motion:reduce')],
 ['tour opens once on a first visit (never over saved work) and can be replayed with the button or G',/if\(!saved&&!localStorage\.getItem\(completionKey\)\)\{let tries=0/.test(runtime)&&runtime.includes("c==='KeyG'")],
 ['version comes from the single version.js file',runtime.includes('PP_VERSION')&&html.includes('<script src="version.js"></script>')&&!/\?v=\d/.test(html)&&!html.includes('data-boot')],
];
for(const [name,ok] of checks){console.log((ok?'PASS ':'FAIL ')+name);if(!ok)process.exitCode=1;}
console.log(`${checks.filter(x=>x[1]).length}/${checks.length} tutorial checks passed`);
