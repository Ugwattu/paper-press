#!/usr/bin/env node
/* Static guards for the phone layout (the real-device checks live in e2e/smoke.spec.js, project "mobile"). */
const fs=require('fs'),path=require('path'),root=path.join(__dirname, '..', '..');
const css=fs.readFileSync(path.join(root,'app.css'),'utf8'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),js=fs.readFileSync(path.join(root,'dev/src/app/app-interface.js'),'utf8');
let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++;};
ok((css.match(/\{/g)||[]).length===(css.match(/\}/g)||[]).length,'app.css braces balance');
ok(!/\*\/[^\n{}]*\*\/\s*$/m.test(css.split('v49 mobile fit')[1]||''),'mobile block comment is closed once');
const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]),dup=ids.filter((x,i)=>ids.indexOf(x)!==i);
ok(!dup.length,'index.html has no duplicate ids'+(dup.length?': '+dup.join(','):''));
ok(/name="viewport"[^>]*viewport-fit=cover/.test(html),'viewport meta uses viewport-fit=cover');
const tail=css.split('v49 mobile fit')[1]||'';
ok(/\.stamp\{position:fixed/.test(tail)&&/\.stamp:not\(\.show\)\{display:none\}/.test(tail),'hidden DOCX stamp cannot widen the page on phones');
ok(/\.toasts\{bottom:calc\(76px/.test(tail),'toasts sit above the tab bar');
ok(/input,select,textarea\{font-size:16px\}/.test(tail),'form fields are 16px on phones (no iOS focus zoom)');
for(const id of ['miniZoomIn','miniZoomOut','miniZoomFit']){ok(html.includes(`id="${id}"`),id+' button exists');ok(js.includes(`$('${id}').addEventListener`),id+' is wired once');}
ok((js.match(/function stepZoom/g)||[]).length===1,'single stepZoom implementation');
ok(/id="rZm"[^>]*max="200"/.test(html),'zoom slider allows 200%');
console.log(fail?fail+' mobile check(s) failed':'mobile guards passed');process.exit(fail?1:0);
