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
 dom.window.eval("setCourse('9-biology')");
 setTimeout(()=>{const cp=d.getElementById('contentPick');console.log('rows',cp.querySelectorAll('.pick-row').length,'|',cp.querySelector('.pick-sum').textContent);
  cp.querySelector('[data-open-topics]').click();
  setTimeout(()=>{const dl=d.getElementById('topicDlg');console.log('dialog open?',!!dl,dl&&dl.hasAttribute('open'),'items',dl&&dl.querySelectorAll('.content-item').length);
   dl.querySelector('input[data-content-kind]').click();
   setTimeout(()=>{const dl2=d.getElementById('topicDlg');console.log('after tick: dialog still there?',!!dl2,'|',d.getElementById('contentPick').querySelector('.pick-sum').textContent,'| row badge:',d.querySelector('.pick-topics.has')&&d.querySelector('.pick-topics.has').textContent);
    dl2.querySelector('[data-dlg-close]').click();
    setTimeout(()=>{console.log('after Done: dialog?',!!d.getElementById('topicDlg'));
     d.querySelector('.pick-main').click();setTimeout(()=>{console.log('row1 toggled ->',d.querySelector('.pick-row').className);console.log('errors',errs.filter(e=>!/scrollIntoView|showModal/.test(e)));process.exit(0);},300);},300);},400);},400);},600);
 },3500);});