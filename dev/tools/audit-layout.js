/* Layout audit: opens the app in a real Chromium at desktop/laptop/tablet/phone sizes, visits all 7 steps and reports overlaps, text spilling out of boxes,
   sideways page scroll, touching cards and tiny controls; screenshots go to the output folder.
   Usage: node tools/audit-layout.js [outputFolder] [course]   (needs: npx playwright install chromium) */
const {chromium:pw}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname, '..', '..'),out=process.argv[2]||path.join(root,'dev','layout-audit');fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const analyse=()=>{
 const vis=e=>{const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||+s.opacity===0)return false;const r=e.getBoundingClientRect();return r.width>1&&r.height>1};
 const path=e=>{const p=[];while(e&&e.nodeType===1&&p.length<4){let s=e.tagName.toLowerCase();if(e.id)s+='#'+e.id;else if(e.className&&typeof e.className==='string')s+='.'+e.className.trim().split(/\s+/).slice(0,2).join('.');p.unshift(s);if(e.id)break;e=e.parentElement}return p.join('>')};
 const res={overlap:[],spill:[],clip:[],touch:[],hscroll:document.documentElement.scrollWidth>innerWidth+1?document.documentElement.scrollWidth-innerWidth:0,tiny:[]};
 const all=[...document.querySelectorAll('body *')].filter(e=>vis(e)&&!e.closest('svg,#paper,.paper,.sheet,.page'));
 const inRoot=e=>!e.closest('dialog:not([open]),[hidden],.hidden');
 const els=all.filter(inRoot);
 // sibling overlap & touching
 const seen=new Set();
 for(const p of new Set(els.map(e=>e.parentElement))){if(!p)continue;const kids=[...p.children].filter(k=>els.includes(k)&&!['absolute','fixed'].includes(getComputedStyle(k).position)&&!/^(SCRIPT|STYLE|LINK|OPTION)$/.test(k.tagName));
  for(let i=0;i<kids.length;i++)for(let j=i+1;j<kids.length;j++){const a=kids[i].getBoundingClientRect(),b=kids[j].getBoundingClientRect();
   const ox=Math.min(a.right,b.right)-Math.max(a.left,b.left),oy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
   if(ox>3&&oy>3){const k=path(kids[i])+'|'+path(kids[j]);if(!seen.has(k)){seen.add(k);res.overlap.push(`${path(kids[i])} × ${path(kids[j])} (${Math.round(ox)}×${Math.round(oy)})`)}}
   else if(Math.abs(oy)<=0&&ox>20||false){}
  }
  // touching bordered cards (same row/col, gap < 2px)
  const card=k=>{const s=getComputedStyle(k);return (parseFloat(s.borderTopWidth)>0||s.backgroundColor!=='rgba(0, 0, 0, 0)')&&k.getBoundingClientRect().height>24&&k.getBoundingClientRect().width>60};
  const cs=kids.filter(card);
  for(let i=0;i<cs.length;i++)for(let j=i+1;j<cs.length;j++){const a=cs[i].getBoundingClientRect(),b=cs[j].getBoundingClientRect();
   const vgap=Math.max(a.top,b.top)-Math.min(a.bottom,b.bottom),hov=Math.min(a.right,b.right)-Math.max(a.left,b.left);
   const hgap=Math.max(a.left,b.left)-Math.min(a.right,b.right),vov=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
   if((hov>20&&vgap>=-0.5&&vgap<2)||(vov>20&&hgap>=-0.5&&hgap<2)){res.touch.push(`${path(cs[i])} ~ ${path(cs[j])} gap ${Math.round(Math.min(Math.abs(vgap),Math.abs(hgap)))}px`)}}
 }
 for(const e of els){const s=getComputedStyle(e),r=e.getBoundingClientRect();
  const hasText=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
  if(hasText&&['visible'].includes(s.overflowX)&&e.scrollWidth>e.clientWidth+2&&s.display!=='inline'&&e.clientWidth>0)res.spill.push(`${path(e)} text ${e.scrollWidth}>${e.clientWidth}`);
  if(hasText&&(s.overflowX==='hidden'||s.textOverflow==='ellipsis')&&e.scrollWidth>e.clientWidth+2&&s.textOverflow!=='ellipsis')res.clip.push(`${path(e)} clipped ${e.scrollWidth}>${e.clientWidth}`);
  if(hasText&&(s.overflowY==='hidden')&&e.scrollHeight>e.clientHeight+3&&e.clientHeight>0)res.clip.push(`${path(e)} clipped-y ${e.scrollHeight}>${e.clientHeight}`);
  const p=e.parentElement;if(p&&s.position!=='absolute'&&s.position!=='fixed'){const ps=getComputedStyle(p),pr=p.getBoundingClientRect();if(ps.overflowX==='visible'&&r.right>pr.right+2&&pr.width>0&&!p.closest('svg'))res.spill.push(`${path(e)} sticks out of ${path(p)} by ${Math.round(r.right-pr.right)}px`);}
  if(/^(BUTTON|A|SELECT|INPUT)$/.test(e.tagName)&&e.type!=='hidden'&&(r.height<22||r.width<22)&&!e.closest('.chip,.tg'))res.tiny.push(`${path(e)} ${Math.round(r.width)}×${Math.round(r.height)}`);
 }
 return res};
(async()=>{await new Promise(r=>srv.listen(8765,r));
 const b=await pw.launch({headless:true});
 const sizes=JSON.parse('[["desk",1440,900],["lap",1100,760],["tab",768,1024],["phone",390,844]]');
 const course=process.argv[3]||'9-computer';const summary={};
 for(const [name,w,h] of sizes){
  const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,serviceWorkers:'block'});
  await ctx.addInitScript(()=>{try{localStorage.setItem('pp.tutorial.v5','1')}catch(e){}});
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8765/index.html');await p.waitForFunction(()=>typeof state!=='undefined'&&typeof BOOKS!=='undefined',null,{timeout:30000}).catch(()=>{});
  await p.evaluate(c=>{const bk=BOOKS[c];state.grade=bk.grade;state.sid=bk.sid;state.alp=true;state.chapters=bk.alpCh.slice();state.schemeId=(offFor(c)||{}).id||'';state.showUrdu=true;overrides={};applySchemeCounts(true);render();},course);
  await p.waitForTimeout(600);
  for(const pane of ['course','content','structure','header','layout','edit','library']){
   await p.evaluate(()=>{const t=document.querySelector('.tabbar [data-tab="rail"],.tabbar button');if(t&&getComputedStyle(document.getElementById('tabbar')).display!=='none'){const r=[...document.querySelectorAll('.tabbar button')].find(b=>/setting|control|rail/i.test(b.textContent+(b.dataset.tab||'')));if(r)r.click();}});
   await p.evaluate(pn=>window.setPane(pn),pane);await p.waitForTimeout(350);
   const r=await p.evaluate(analyse);summary[`${name}/${pane}`]=r;
   await p.screenshot({path:`${out}/${name}-${pane}.png`});
  }
  summary[name+'/errors']=errs;await ctx.close();
 }
 fs.writeFileSync(out+'/summary.json',JSON.stringify(summary,null,1));
 await b.close();srv.close();
 for(const [k,v] of Object.entries(summary)){if(Array.isArray(v)){if(v.length)console.log(k,v);continue}
  const n=['overlap','spill','clip','touch','tiny'].map(t=>t+':'+v[t].length).join(' ');console.log(k.padEnd(16),n,'hscroll:'+v.hscroll)}
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});
