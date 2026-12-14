const {JSDOM,VirtualConsole}=require('/home/claude/repo3/node_modules/jsdom');
const fs=require('fs'),path=require('path');
const vc=new VirtualConsole();const errs=[];vc.on('jsdomError',e=>errs.push(String(e.message||e).slice(0,160)));vc.on('error',e=>errs.push('console.error '+String(e).slice(0,160)));
JSDOM.fromFile('/home/claude/repo3/index.html',{runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,virtualConsole:vc,
 beforeParse(w){const ls={};Object.defineProperty(w,'localStorage',{value:{getItem:k=>k in ls?ls[k]:null,setItem:(k,v)=>{ls[k]=String(v)},removeItem:k=>{delete ls[k]},clear(){},key:()=>null,length:0}});w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.structuredClone=w.structuredClone||structuredClone;w.crypto=w.crypto||require('crypto').webcrypto;w.fetch=async(u)=>{const p=path.join('/home/claude/repo3',String(u).replace(/^file:\/\/\/home\/claude\/repo3\//,'').split('?')[0]);if(!fs.existsSync(p))return{ok:false,status:404,json:async()=>({}),text:async()=>''};const t=fs.readFileSync(p,'utf8');return{ok:true,status:200,json:async()=>JSON.parse(t),text:async()=>t};};
  w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({font:''},{get:(t,p)=>p==='measureText'?(x=>({width:String(x).length*5})):(p in t?t[p]:()=>({}))});w.matchMedia=w.matchMedia||(()=>({matches:false,addListener(){},addEventListener(){}}));w.scrollTo=()=>{};w.HTMLCanvasElement.prototype.toDataURL=()=>'data:image/png;base64,AAAA';}
}).then(dom=>{setTimeout(()=>{const d=dom.window.document;const cp=d.getElementById('contentPick');
 console.log('tree chapters',cp.querySelectorAll('details.tree-ch').length,'| sum:',(cp.querySelector('.tree-sum')||{}).textContent);
 console.log('panes',[...d.querySelectorAll('.pane')].map(p=>p.dataset.pane).join(','),'| body pane',d.body.dataset.pane);
 const first=cp.querySelector('details.tree-ch');console.log('first row:',first&&first.querySelector('summary').textContent.replace(/\s+/g,' ').slice(0,120));
 // exercise the chapter tick toggle
 const nav=d.getElementById('nav');console.log('nav buttons',[...nav.querySelectorAll('button')].map(b=>b.dataset.pane).join(','));
 console.log('summaries:',['navCourse','navChapters','navMarks','navReady'].map(i=>d.getElementById(i).textContent).join(' | '));
 d.querySelector('[data-pane=layout]').click();setTimeout(()=>{console.log('pane',d.body.dataset.pane,'more open',d.getElementById('navMore').open);
  d.querySelector('.pane[data-pane=layout] [data-go=structure]').click();setTimeout(()=>{console.log('back ->',d.body.dataset.pane);
   d.querySelector('.pane[data-pane=structure] [data-go=library]').click();setTimeout(()=>{console.log('export ->',d.body.dataset.pane,'| ready:',d.querySelector('#readyList').textContent.slice(0,60));
   const L=dom.window.eval("(()=>{const m=serials();return Object.values(m).filter(x=>x.no.startsWith('Q. No.')).slice(-3).map(x=>x.no+' / '+x.ur)})()");console.log('long labels',L);
   console.log('errors',errs.filter(e=>!/scrollIntoView|showModal/.test(e)));process.exit(0);},300);},300);},300);
 },3500);});