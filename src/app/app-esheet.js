"use strict";
/* ══════════ E-SHEET · printable answer sheet (.docx) ══════════
   Three ways to describe what the sheet contains:
   · paper  — exactly the paper that is currently built (sections, counts, a/b parts, marks)
   · custom — sections and counts chosen here (e.g. 10 short + 2 long with parts a/b, or only 2 long)
   · full   — every section (MCQ + short + long); counts come from the paper or the scheme defaults
   The settings live in their own storage key so they never disturb paper presets, history or backups. */
const ES_KEY='pp.esheet.v1';
const ES_DEF={mode:'paper',name:'',nameUr:'',title:'ANSWER SHEET',subject:'',useLogo:true,
 cover:true,response:true,rough:true,backPages:true,boardBubbles:true,showMarks:true,
 mcqOn:true,mcqN:24,mcqCols:4,
 shortOn:true,shortN:10,shortAttempt:0,shortPerPage:2,
 longOn:true,longN:2,longAttempt:0,longParts:2,longPages:3,
 pitch:26};
const ES_LIMITS={mcqN:[1,100],mcqCols:[1,6],shortN:[1,40],shortAttempt:[0,40],shortPerPage:[1,4],longN:[1,10],longAttempt:[0,10],longParts:[1,4],longPages:[1,6],pitch:[18,40]};
let ES=Object.assign({},ES_DEF),esLogoUrl='',esLogoPNG=null;
function esClean(o){const c=Object.assign({},ES_DEF);if(!o||typeof o!=='object')return c;
 Object.keys(ES_DEF).forEach(k=>{if(!(k in o))return;const v=o[k],d=ES_DEF[k];if(typeof v!==typeof d)return;
  if(typeof d==='number'){const lim=ES_LIMITS[k];if(isFinite(v))c[k]=lim?clamp(Math.round(v),lim[0],lim[1]):v;}
  else if(typeof d==='string'){c[k]=k==='mode'?(['paper','custom','full'].includes(v)?v:d):v.replace(/[\u0000-\u001f]/g,' ').slice(0,120);}
  else c[k]=!!v;});
 return c;}
function esLoad(){try{ES=esClean(JSON.parse(localStorage.getItem(ES_KEY)||'null'));}catch(e){ES=esClean(null);}
 idbGet('eslogo').then(v=>{if(v&&safeImgSrc(v)){esLogoUrl=v;rasterizeLogo(v).then(p=>{esLogoPNG=p;if(typeof esPaint==='function')esPaint();});}});}
function esSave(){try{localStorage.setItem(ES_KEY,JSON.stringify(ES));}catch(e){}}

/* ── Spec: what the sheet contains ──
   { mcq:{n,mark}|null, short:[{no,count,attempt,mark}], long:[{no,parts:[{label,marks}],note}], marks:number|null } */
function esQ0(){return{mcq:1,short:2};}
function esFromPaper(){
 const sp={mcq:null,short:[],long:[],marks:plan.marks.total,mcqMark:state.mcqMark};
 if(built.mcq.length)sp.mcq={n:built.mcq.length,mark:state.mcqMark};
 built.short.forEach(p=>{if(p.items.length)sp.short.push({no:p.q,count:p.items.length,attempt:Math.min(p.attempt||p.items.length,p.items.length),mark:state.shortMark});});
 if(plan.groupMode){
  built.longGroups.forEach(g=>{const first=sp.long.length;
   g.questions.forEach(q=>sp.long.push({no:q.no,parts:q.parts.map(p=>({label:p.label,marks:p.marks})),note:''}));
   if(g.attempt<g.questions.length&&sp.long.length>first)sp.long[first].note=`Attempt any ${g.attempt} of ${g.questions.length} questions`;});
 }else{
  built.long.forEach((q,i)=>sp.long.push({no:longQ0()+i,parts:[{label:'',marks:state.longMark}],note:i===0&&state.longAttempt<built.long.length?`Attempt any ${state.longAttempt} of ${built.long.length} questions`:''}));
 }
 return sp;}
function esFull(){
 /* every section, using the paper's own numbers where it has them and the scheme / settings defaults where it does not */
 const sp=esFromPaper(),mk=state.mcqMark,sm=state.shortMark;let no=1;
 if(!sp.mcq)sp.mcq={n:Math.max(1,state.mcqCount),mark:mk};
 no=2;
 if(!sp.short.length){for(let i=0;i<state.shortParts;i++)sp.short.push({no:no+i,count:state.shortPrinted,attempt:Math.min(state.shortAttempts[i]||state.shortPrinted,state.shortPrinted),mark:sm});}
 const afterShort=sp.short.length?sp.short[sp.short.length-1].no+1:no;
 if(!sp.long.length){
  const sch=activeScheme();
  if(Array.isArray(sch.longGroups)&&sch.longGroups.length){let n=afterShort;
   sch.longGroups.forEach(g=>{const first=sp.long.length,qs=g.questions||[];
    qs.forEach(q=>sp.long.push({no:n++,parts:(q.parts||[]).map(p=>({label:p.label,marks:p.marks})),note:''}));
    const att=Math.min(Number(g.attempt)||qs.length,qs.length);if(att<qs.length&&sp.long.length>first)sp.long[first].note=`Attempt any ${att} of ${qs.length} questions`;});
  }else{for(let i=0;i<state.longPrinted;i++)sp.long.push({no:afterShort+i,parts:[{label:'',marks:state.longMark}],note:i===0&&state.longAttempt<state.longPrinted?`Attempt any ${state.longAttempt} of ${state.longPrinted} questions`:''});}
 }
 sp.marks=esMarks(sp);return sp;}
function esCustom(){
 const sp={mcq:null,short:[],long:[],marks:null};let no=1;
 if(ES.mcqOn){sp.mcq={n:ES.mcqN,mark:state.mcqMark};no=2;}
 if(ES.shortOn){const att=ES.shortAttempt>0?Math.min(ES.shortAttempt,ES.shortN):ES.shortN;sp.short.push({no,count:ES.shortN,attempt:att,mark:state.shortMark});no++;}
 if(ES.longOn){const labels='abcd'.split('').slice(0,ES.longParts);
  for(let i=0;i<ES.longN;i++)sp.long.push({no:no+i,parts:ES.longParts<2?[{label:'',marks:null}]:labels.map(l=>({label:l,marks:null})),note:i===0&&ES.longAttempt>0&&ES.longAttempt<ES.longN?`Attempt any ${ES.longAttempt} of ${ES.longN} questions`:''});}
 sp.marks=null;return sp;}
function esMarks(sp){let t=0;if(sp.mcq)t+=sp.mcq.n*sp.mcq.mark;sp.short.forEach(s=>t+=s.attempt*s.mark);
 if(plan.groupMode&&sp.long.length&&sp.long.every(q=>q.parts.every(p=>p.marks>0))){const per=sp.long.map(q=>q.parts.reduce((a,p)=>a+p.marks,0));
  /* group attempt notes are carried on the first question of a group; fall back to the scheme total when the paper has it */
  t+=plan.marks.long||per.reduce((a,b)=>a+b,0);}
 else if(sp.long.length)t+=plan.marks.long||state.longAttempt*state.longMark;
 return t;}
function esSpec(){return ES.mode==='custom'?esCustom():ES.mode==='full'?esFull():esFromPaper();}
function esSpecEmpty(sp){return!sp.mcq&&!sp.short.length&&!sp.long.length;}
function esSummary(sp){const bits=[];
 if(sp.mcq)bits.push(sp.mcq.n+' MCQ');
 if(sp.short.length)bits.push(sp.short.reduce((a,s)=>a+s.count,0)+' short');
 if(sp.long.length){const parts=sp.long[0].parts.filter(p=>p.label).map(p=>p.label);bits.push(sp.long.length+' long'+(parts.length?' ('+parts.join(' & ')+')':''));}
 return bits.join(' · ')||'Nothing selected';}

/* ── Word building blocks ── */
const ES_UR={
 ans:'جس سوال کا جواب دینا مطلوب ہے اس کی دی گئی جگہ پر جواب بیرونی نشانات اور سطور کے اندر محدود رکھیں۔',
 hid:['امیدوار کو صرف نیلے یا کالے پین/مارکر استعمال کرنے کی اجازت ہے۔','اس بات کا خاص خیال رکھیں کہ دائرہ مکمل پر ہو اور سیاہی دائرے سے باہر نہ نکلے۔','کاغذ کو موڑنا یا سٹیپل کرنا منع ہے۔','دائروں کے اوپر دی گئی مخصوص جگہ پر Roll No. اور Paper Code لکھیے اور نیچے دیے گئے دائروں کو اس طرح پر کریں کہ ہر خانے میں ایک ہندسہ آئے۔'],
 note:'ایک سے زیادہ دائروں کو پر کرنے/کاٹ کر پر کرنے کی صورت میں مذکورہ جواب/رول نمبر/پیپر کوڈ غلط تصور ہوگا جس کی تمام ذمہ داری طالب علم پر ہوگی۔',
 mcq:'(امیدوار خود پر کرے)',award:'(صرف مرکز جانچ پر کرے)',back:'اس صفحے پر کچھ نہ لکھیں',
 hdr:'ہدایات',note0:'نوٹ:'};
const esRoman=n=>{const m=[[10,'x'],[9,'ix'],[5,'v'],[4,'iv'],[1,'i']];let s='';m.forEach(([v,r])=>{while(n>=v){s+=r;n-=v;}});return s;};
const esPt=()=>Math.max(18,ES.pitch);
function esRuledLine(text,pt,dotted){
 const l=tw(pt),bd=dotted?'<w:bottom w:val="nil"/>':'<w:bottom w:val="single" w:sz="4" w:space="0" w:color="9A9A9A"/><w:between w:val="single" w:sz="4" w:space="0" w:color="9A9A9A"/>';
 return `<w:p><w:pPr><w:pBdr>${bd}</w:pBdr><w:spacing w:before="0" w:after="0" w:line="${l}" w:lineRule="exact"/>${dotted?'<w:jc w:val="center"/>':''}</w:pPr>${text||`<w:r><w:rPr><w:sz w:val="2"/></w:rPr><w:t xml:space="preserve"> </w:t></w:r>`}</w:p>`;}
const esLines=(n,pt)=>esRuledLine('',pt).repeat(Math.max(0,n));
const esBox=(CW,content,h)=>tbl([CW],[`<w:tr><w:trPr><w:cantSplit/>${h?`<w:trHeight w:val="${tw(h)}" w:hRule="atLeast"/>`:''}</w:trPr>${tc(content,{w:CW})}</w:tr>`],{pad:0});
const esBar=(CW,text,shd)=>tbl([CW],[tr([tc(txtP(text,{b:true,align:'center',sz:state.enSize+1}),{w:CW,shd:shd,valign:'center'})])],{pad:3});
const esGap=pt=>para('',{exact:Math.max(1,pt)});
const esUrLine=(t,sz,align)=>para(run(t,{ur:true,sz:sz||state.urSize-2}),{align:align||'center',lh:1.1});
function esGrey(text,sz,ur){const f=ur?state.urFont:state.enFont;return `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="${tw(sz*1.5)}" w:lineRule="exact"/><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="${X(f)}" w:hAnsi="${X(f)}" w:cs="${X(f)}"/><w:b/><w:color w:val="BDBDBD"/><w:sz w:val="${sz*2}"/><w:szCs w:val="${sz*2}"/>${ur?'<w:rtl/>':''}</w:rPr><w:t xml:space="preserve">${X(text)}</w:t></w:r></w:p>`;}
let esImgId=3000;
const esBub=(txt,pt,tag)=>{const bp=bubblePNG(txt,pt,false),m=addMedia(bp.bytes,'png');return imgXml(m,emu(pt),emu(pt),esImgId++,(tag||'Bubble')+' '+txt);};

/* digit-bubble grid: header, a row of write-in boxes, then 0-9 rows. widths are in points */
function esDigitGrid(cols,label,pt,o){o=o||{};
 const cw=pt+7,grid=Array(cols).fill(tw(cw)),rows=[],B1=(t,l,b,r)=>({t,l,b,r});
 rows.push(tr([tc(txtP(label,{b:true,align:'center',sz:state.enSize-2}),{w:tw(cw*cols),span:cols,valign:'center',bd:B1(1,1,1,1)})]));
 rows.push(`<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${tw(o.boxH||21)}" w:hRule="atLeast"/></w:trPr>${Array.from({length:cols},()=>tc('',{w:tw(cw),bd:B1(1,1,1,1)})).join('')}</w:tr>`);
 for(let d=0;d<10;d++)rows.push(tr(Array.from({length:cols},(_,c)=>tc(para(esBub(String(d),pt),{align:'center'}),{w:tw(cw),valign:'center',bd:B1(0,c===0,d===9,c===cols-1)}))));
 return {xml:tbl(grid,rows,{borders:false,pad:.4}),w:cw*cols};}
function esBubbleGrid(n,cols,CW,s){
 cols=Math.max(1,Math.min(cols,n));
 const rows=Math.ceil(n/cols),blockW=Math.floor(CW/cols),numW=Math.round(blockW*.23),bubW=Math.floor((blockW-numW)/4),lastW=blockW-numW-3*bubW,grid=[],nSz=Math.max(6,s.enSize-2),AR='Arial';
 for(let c=0;c<cols;c++)grid.push(numW,bubW,bubW,bubW,lastW);
 const out=[],bs=Math.min(s.bubSize,Math.floor(bubW/20)-1+8);
 for(let r=0;r<rows;r++){const cells=[];
  for(let c=0;c<cols;c++){const idx=c*rows+r+1,ok=idx<=n;
   cells.push(tc(ok?txtP(idx+'.',{b:true,sz:nSz,font:AR,align:'right'}):'',{w:numW,valign:'center',bd:{t:r===0,b:r===rows-1,l:true,r:false}}));
   for(let k=0;k<4;k++)cells.push(tc(ok?para(esBub('ABCD'[k],s.bubSize),{align:'center'}):'',{w:k===3?lastW:bubW,valign:'center',bd:{t:r===0,b:r===rows-1,l:false,r:k===3&&c===cols-1}}));}
  out.push(tr(cells));}
 void bs;return tbl(grid,out,{borders:false,pad:s.omrPad});}

function esAward(items,CW,s){
 /* one column pair (two digits) per item, three for the total; shrinks the bubble when there are many columns */
 const cols=items.reduce((a,x)=>a+x.digits,0),cwTw=Math.floor(CW/cols),cwPt=cwTw/20,pt=Math.max(7,Math.min(11,Math.floor(cwPt-5))),grid=[],B1=(t,l,b,r)=>({t,l,b,r}),rows=[];
 items.forEach(it=>{for(let d=0;d<it.digits;d++)grid.push(cwTw);});grid[grid.length-1]+=CW-cwTw*cols;
 const wOf=i=>{let w=0,pos=0;items.forEach(x=>{});return w;};void wOf;
 const spanW=(idx)=>{let a=0;for(let i=0;i<items.length;i++){if(i===idx)break;a+=items[i].digits;}return grid.slice(a,a+items[idx].digits).reduce((x,y)=>x+y,0);};
 rows.push(tr(items.map((it,i)=>tc(txtP(it.label,{b:true,align:'center',sz:Math.max(6,s.enSize-3)}),{w:spanW(i),span:it.digits,valign:'center',bd:B1(1,1,1,1)}))));
 rows.push(tr(items.map((it,i)=>tc(txtP('Marks',{align:'center',sz:Math.max(6,s.enSize-4)}),{w:spanW(i),span:it.digits,valign:'center',bd:B1(0,1,1,1)}))));
 rows.push(`<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${tw(17)}" w:hRule="atLeast"/></w:trPr>${items.map((it,i)=>{let c='';for(let d=0;d<it.digits;d++){const gi=items.slice(0,i).reduce((a,x)=>a+x.digits,0)+d;c+=tc('',{w:grid[gi],bd:B1(0,1,1,d===it.digits-1)});}return c;}).join('')}</w:tr>`);
 for(let d=0;d<10;d++)rows.push(tr([items.map((it,i)=>{let c='';for(let k=0;k<it.digits;k++){const gi=items.slice(0,i).reduce((a,x)=>a+x.digits,0)+k;c+=tc(para(esBub(String(d),pt),{align:'center'}),{w:grid[gi],valign:'center',bd:B1(0,k===0,d===9,k===it.digits-1)});}return c;}).join('')]));
 return tbl(grid,rows,{borders:false,pad:.3});}

function esCover(CW,s,sp){
 const out=[],logoUse=ES.useLogo?(esLogoPNG||logoPNG):null,instName=(ES.name||'').trim()||(s.institute||'').trim();
 const textBlock=(ES.nameUr.trim()?para(run(ES.nameUr.trim(),{ur:true,sz:s.urSize+2,b:true}),{align:'center',lh:1.1}):'')+(instName?para(run(instName.toUpperCase(),{b:true,sz:s.enSize+5,font:'Arial'}),{align:'center',after:2,lh:1.1}):'');
 if(logoUse){const m=addMedia(logoUse.bytes,'png'),cy=emu(s.logoH*1.3),cx=Math.round(cy*(logoUse.ratio||1)),lw=Math.max(tw(s.logoH*1.3*(logoUse.ratio||1)+10),tw(60));
  out.push(tbl([lw,CW-lw],[tr([tc(para(imgXml(m,cx,cy,1900,'Logo'),{align:'left',lh:1}),{w:lw,valign:'center',noBorder:true}),tc(textBlock||esGap(2),{w:CW-lw,valign:'center',noBorder:true})])],{borders:false,pad:0}));}
 else if(textBlock)out.push(textBlock);
 out.push(esGap(6));
 const subj=(ES.subject||'').trim()||(s.subject||'');const sw=Math.round(CW*.42);
 out.push(tbl([sw],[tr([tc(txtP(subj.toUpperCase(),{b:true,align:'center',sz:s.enSize+2,font:'Arial'}),{w:sw,valign:'center'})])],{align:'center',pad:3}));
 if((ES.title||'').trim())out.push(txtP(ES.title.trim(),{b:true,align:'center',sz:s.enSize-1,before:2,lh:1.1}));
 out.push(esGap(6));
 /* date boxes + shift bubbles */
 const bw=16,db=tw(bw),dlab=tw(36),shiftW=tw(130),dbox=db*8;
 const dateRows=[tr(Array.from({length:8},(_,i)=>tc(txtP('DDMMYYYY'[i],{b:true,align:'center',sz:s.enSize-3}),{w:db,noBorder:true}))),`<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${tw(18)}" w:hRule="atLeast"/></w:trPr>${Array.from({length:8},()=>tc('',{w:db,bd:{t:1,l:1,b:1,r:1}})).join('')}</w:tr>`];
 const dateTbl=tbl(Array(8).fill(db),dateRows,{borders:false,pad:0});
 const shift=para(run('Morning ',{sz:s.enSize-2})+esBub('M',10,'Cover')+run('    Evening ',{sz:s.enSize-2})+esBub('E',10,'Cover'),{lh:1.4});
 out.push(tbl([dlab,dbox+tw(8),CW-dlab-dbox-tw(8)],[tr([tc(txtP('Date:',{b:true,sz:s.enSize}),{w:dlab,valign:'center',noBorder:true}),tc(dateTbl,{w:dbox+tw(8),noBorder:true}),tc(shift,{w:CW-dlab-dbox-tw(8),valign:'center',noBorder:true})])],{borders:false,pad:0}));
 if(ES.boardBubbles){
  const grp=(lab,a,b)=>para(run(lab+':  ',{b:true,sz:s.enSize-2})+run(a[0]+' ',{sz:s.enSize-2})+esBub(a[1],10,'Cover')+run('   '+b[0]+' ',{sz:s.enSize-2})+esBub(b[1],10,'Cover'),{lh:1.4});
  const cw=Math.floor(CW/3);
  out.push(esGap(3));
  out.push(tbl([cw,cw,CW-2*cw],[tr([tc(grp('Level',['Matric','M'],['Inter','I']),{w:cw,noBorder:true}),tc(grp('Part',['1','1'],['2','2']),{w:cw,noBorder:true}),tc(grp('Session',['Annual','A'],['2nd Annual','S']),{w:CW-2*cw,noBorder:true})])],{borders:false,pad:0}));}
 out.push(esGap(6));
 /* roll no / paper code grids beside the Urdu instructions */
 const gpt=12,roll=esDigitGrid(6,'Roll No.',gpt),code=esDigitGrid(3,'Paper Code',gpt),gapW=tw(8),rw=tw(roll.w),cwid=tw(code.w),restW=CW-rw-cwid-2*gapW;
 const hid=[esUrLine(ES_UR.hdr,s.urSize,'right').replace('<w:jc w:val="center"/>','')].join('')+ES_UR.hid.map(t=>para(run('• '+t,{ur:true,sz:s.urSize-3}),{lh:1.05})).join('')+para(run(ES_UR.note0+' ',{ur:true,sz:s.urSize-2,b:true})+run(ES_UR.note,{ur:true,sz:s.urSize-3}),{lh:1.05,before:2});
 out.push(tbl([rw,gapW,cwid,gapW+restW],[tr([tc(roll.xml,{w:rw,noBorder:true}),tc('',{w:gapW,noBorder:true}),tc(code.xml,{w:cwid,noBorder:true}),tc(hid,{w:gapW+restW,noBorder:true})])],{borders:false,pad:0}));
 out.push(esGap(6));
 const inst=['Use BLUE/BLACK ball pen or marker ONLY.','Fill/Shade the circle completely.','Folding, stapling, cutting and putting unnecessary signs and identification on the sheet is strictly NOT allowed.','Please write the Roll No. and Paper Code in the space allocated above the circles and carefully fill/shade the circles.'];
 out.push(esBox(CW,txtP('INSTRUCTIONS',{b:true,align:'center',sz:s.enSize+2,font:'Arial'})+inst.map(t=>txtP('•  '+t,{sz:s.enSize-2,font:'Arial',lh:1.2})).join('')+txtP('DISCLAIMER: IN CASE OF INCOMPLETE/CANCELLATION/MULTIPLE FILLING OF CIRCLES, THE ANSWER SHALL BE DECLARED AS WRONG.',{b:true,sz:s.enSize-3,font:'Arial',lh:1.2,before:2}),0));
 out.push(esGap(2));
 const fl=['Name:','Father\'s Name:','Roll Number (in words):','Signature of Candidate:','Signature of Deputy Superintendent:'];
 out.push(tbl([CW],fl.map(t=>`<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${tw(46)}" w:hRule="atLeast"/></w:trPr>${tc(txtP(t,{sz:s.enSize-2,font:'Arial'}),{w:CW})}</w:tr>`),{pad:2}));
 return out.join('');}

function esResponse(CW,s,sp,UH){
 const out=[];
 const cpt=10,code=esDigitGrid(3,'Paper Code',cpt),sub=esDigitGrid(6,'Sub-Examiner Code',cpt),gw=tw(code.w),sw=tw(sub.w),lw=CW-gw-sw-tw(16);
 const ins=txtP('INSTRUCTIONS',{b:true,align:'center',sz:s.enSize+1,font:'Arial'})+['Use BLUE/BLACK ball pen or marker ONLY.','Fill/Shade the circle completely.','Folding, stapling or cutting the sheet is strictly NOT allowed.','Write the Paper Code in the boxes above the circles and shade the circles carefully.'].map(t=>txtP('•  '+t,{sz:s.enSize-2,font:'Arial',lh:1.15})).join('')+txtP('DISCLAIMER: IN CASE OF INCOMPLETE/CANCELLATION/MULTIPLE FILLING OF CIRCLES, THE ANSWER SHALL BE DECLARED AS WRONG.',{b:true,sz:s.enSize-3,font:'Arial',lh:1.15,before:2})+para(run(ES_UR.note,{ur:true,sz:s.urSize-3}),{lh:1.05,before:2});
 out.push(tbl([lw,tw(8),gw,tw(8),sw],[tr([tc(esBox(lw-tw(4),ins,0),{w:lw,noBorder:true}),tc('',{w:tw(8),noBorder:true}),tc(code.xml,{w:gw,noBorder:true}),tc('',{w:tw(8),noBorder:true}),tc(sub.xml,{w:sw,noBorder:true})])],{borders:false,pad:0}));
 out.push(esGap(6));
 const shd=s.shade?'E9E4D6':null;
 if(sp.mcq){
  out.push(para(run('MCQs RESPONSE PART ',{b:true,sz:s.enSize+4,font:'Arial'})+run('(TO BE FILLED BY THE STUDENT)',{sz:s.enSize-3,font:'Arial'})+run('  ',{sz:s.enSize})+run(ES_UR.mcq,{ur:true,sz:s.urSize}),{align:'center',lh:1.15}));out.push(esGap(3));
  out.push(esBox(CW,txtP('PLEASE CAREFULLY READ THE QUESTIONS AND FILL THE ANSWER CORRECTLY',{b:true,align:'center',sz:s.enSize-2,font:'Arial'}),0));
  out.push(esGap(2));
  out.push(esBubbleGrid(sp.mcq.n,ES.mcqCols,CW,s));out.push(esGap(8));}
 const items=[];if(sp.mcq)items.push({label:'MCQs',digits:2});
 sp.short.forEach(q=>items.push({label:'Q '+q.no,digits:2}));sp.long.forEach(q=>items.push({label:'Q '+q.no,digits:2}));
 if(items.length){items.push({label:'Total',digits:3});
  out.push(esBox(CW,para(run('AWARD SHEET ',{b:true,sz:s.enSize+4,font:'Arial'})+run('(FOR OFFICIAL USE IN MARKING CENTRE)',{sz:s.enSize-3,font:'Arial'})+run('  ',{sz:s.enSize})+run(ES_UR.award,{ur:true,sz:s.urSize}),{align:'center',lh:1.15})+esGap(3)+esAward(items,CW-tw(10),s)+esGap(3),0));}
 out.push(esGap(10));
 const hw=Math.floor(CW/2);
 out.push(tbl([hw,CW-hw],[tr([tc(txtP('Signature of Candidate: ______________________',{sz:s.enSize-2,font:'Arial'}),{w:hw,noBorder:true}),tc(txtP('Signature of Sub-Examiner: ______________________',{sz:s.enSize-2,font:'Arial',align:'right'}),{w:CW-hw,noBorder:true})])],{borders:false,pad:0}));
 void UH;return out.join('');}

function esBackPage(UH){return esGap(UH/2-70)+esGrey("DON'T WRITE ON THIS PAGE",30,false)+esGap(6)+esGrey(ES_UR.back,30,true);}

function esBuildBody(sp,s,CW,UH){
 const pages=[],P=x=>pages.push(x),pt=esPt(),line=pt+.7,Bw=CW;
 const full=ES.mode==='full',cover=full||ES.cover,resp=full||ES.response,rough=full||ES.rough,backs=ES.backPages;
 const shd=s.shade?'E9E4D6':null,SAFE=30,urH=s.urSize*1.15+6;
 if(cover){P(esCover(CW,s,sp));if(backs)P(esBackPage(UH));}
 const hasResp=resp&&(sp.mcq||sp.short.length||sp.long.length);
 if(hasResp){P(esResponse(CW,s,sp,UH));if(backs)P(esBackPage(UH));}
 /* Short answers: k boxes per page, each box sized to fill its share of the page */
 const flat=[];sp.short.forEach(q=>{for(let i=1;i<=q.count;i++)flat.push({no:q.no,i,q});});
 if(flat.length){
  const k=ES.shortPerPage,headH=52,boxH=(UH-urH-headH-SAFE-(k-1)*6)/k,nl=Math.max(3,Math.floor((boxH-3)/line));
  for(let p=0;p<flat.length;p+=k){
   let x=esUrLine(ES_UR.ans,s.urSize-2)+esGap(2);
   if(p===0){x+=esBar(CW,'(Section I) - Short Questions',shd)+esGap(2);
    x+=sp.short.map(q=>q.attempt<q.count?`Q.${q.no}: attempt any ${q.attempt} of ${q.count}`:`Q.${q.no}: attempt all ${q.count}`).join('   ·   ').replace(/^(.*)$/,t=>txtP(t,{i:true,sz:s.enSize-2,align:'center',lh:1.1}))+esGap(2);}
   else x+=esGap(headH);
   flat.slice(p,p+k).forEach((it,j)=>{
    const lab=`Q. No. ${it.no} (${esRoman(it.i)})`;
    x+=esBox(CW,esRuledLine(run(lab,{b:true,sz:s.enSize+1,font:'Arial'}),pt)+esLines(nl-2,pt)+esRuledLine(run('..............................................................................',{sz:s.enSize}),pt,true),0)+(j<k-1?esGap(6):'');});
   P(x);}}
 /* Long answers: every question gets whole ruled pages; with parts, the pages are shared between the parts */
 if(sp.long.length){
  const headH=52,nl=Math.max(5,Math.floor((UH-urH-headH-SAFE-3)/line));let first=true;
  sp.long.forEach(q=>{
   const parts=q.parts.length&&q.parts.some(p=>p.label)?q.parts:[{label:'',marks:q.parts[0]&&q.parts[0].marks}];
   const pp=parts.map((_,i)=>Math.max(1,Math.floor(ES.longPages/parts.length))+(i<ES.longPages%parts.length&&ES.longPages>=parts.length?1:0));
   parts.forEach((part,pi)=>{for(let g=1;g<=pp[pi];g++){
    let x=esUrLine(ES_UR.ans,s.urSize-2)+esGap(2);
    if(first){x+=esBar(CW,'(Section II) - Long Questions',shd)+esGap(2);
     x+=txtP(sp.long.map(l=>l.note).filter(Boolean)[0]||' ',{i:true,sz:s.enSize-2,align:'center',lh:1.1})+esGap(2);first=false;}
    else x+=esGap(headH);
    const mk=ES.showMarks&&part.marks>0?`   (${part.marks} marks)`:'';
    const lab=run(`Q. No. ${q.no}`,{b:true,sz:s.enSize+2,font:'Arial'})+(part.label?run(` (${part.label})`,{b:true,sz:s.enSize+2,font:'Arial'}):'')+run(`  Page ${g} of ${pp[pi]}${mk}`,{sz:s.enSize-1,font:'Arial'});
    x+=esBox(CW,esRuledLine(lab,pt)+esLines(nl-1,pt),0);
    P(x);}});});}
 if(rough){
  const h=UH-urH-SAFE-30;
  P(esUrLine(ES_UR.ans,s.urSize-2)+esGap(4)+esBox(CW,txtP('Rough Work',{b:true,i:true,sz:s.enSize+1,font:'Arial'}),h));}
 void Bw;
 return pages.join(pageBreak());}

function buildEsheetFiles(){
 media=[];rid=2;mediaMap=new Map();
 const sp=esSpec();if(esSpecEmpty(sp))throw new Error('The e-sheet has no sections. Choose at least one section.');
 const s=Object.assign({},state,{title:ES.title||'ANSWER SHEET',institute:(ES.name||'').trim()||state.institute});
 const pg=PAGES[s.page],W=tw(pg.w),H=tw(pg.h),M=tw(s.margin),CW=W-2*M,UH=pg.h-2*s.margin;
 return docxPackage(esBuildBody(sp,s,CW,UH),s,W,H,M,true);}
async function doEsheet(){
 if(typeof exporting!=='undefined'&&exporting)return;
 const btn=$('esExport');if(btn)btn.disabled=true;
 try{
  if(ES.useLogo&&!esLogoPNG&&esLogoUrl)esLogoPNG=await rasterizeLogo(esLogoUrl);
  if(ES.useLogo&&!esLogoPNG&&state.logo&&!logoPNG)logoPNG=await rasterizeLogo(state.logo);
  const bytes=await zipPack(buildEsheetFiles()),sp=esSpec();
  const name=`${B().code}-E-Sheet-${ES.mode==='custom'?'Custom':ES.mode==='full'?'Full':'V'+String(state.seed).padStart(2,'0')}.docx`;
  download(bytes,name,'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  toast('Saved '+name+' · '+esSummary(sp),'ok');
 }catch(err){console.error(err);toast('Could not build the e-sheet — '+(err&&err.message?err.message:'unexpected error'),'err');}
 finally{if(btn)btn.disabled=false;}}

/* ── Panel ── */
const ES_CHECKS=[['esCover','cover'],['esResponse','response'],['esRough','rough'],['esBack','backPages'],['esBoard','boardBubbles'],['esMarks','showMarks'],['esMcqOn','mcqOn'],['esShortOn','shortOn'],['esLongOn','longOn'],['esUseLogo','useLogo']];
const ES_NUMS=[['esMcqN','mcqN'],['esMcqCols','mcqCols'],['esShortN','shortN'],['esShortAttempt','shortAttempt'],['esShortPer','shortPerPage'],['esLongN','longN'],['esLongAttempt','longAttempt'],['esLongParts','longParts'],['esLongPages','longPages'],['esPitch','pitch']];
const ES_TEXTS=[['esName','name'],['esNameUr','nameUr'],['esTitle','title'],['esSubject','subject']];
function esPaint(){
 if(!$('esMode'))return;
 document.querySelectorAll('#esMode button').forEach(b=>{const on=b.dataset.v===ES.mode;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
 $('esCustom').classList.toggle('hidden',ES.mode!=='custom');
 const full=ES.mode==='full';
 ES_CHECKS.forEach(([id,k])=>{$(id).checked=ES[k];});
 ['esCover','esResponse','esRough'].forEach(id=>{$(id).disabled=full;if(full)$(id).checked=true;});
 ES_TEXTS.forEach(([id,k])=>{if(document.activeElement!==$(id))$(id).value=ES[k];});
 $('esName').placeholder=state.institute||'Institute / board name';$('esSubject').placeholder=(typeof B==='function'&&B().subject)||'Subject';
 ES_NUMS.forEach(([id,k])=>{if(document.activeElement!==$(id))$(id).value=ES[k];});
 ['esMcqBox','esShortBox','esLongBox'].forEach((id,i)=>$(id).classList.toggle('off',![ES.mcqOn,ES.shortOn,ES.longOn][i]));
 $('esLogoInfo').textContent=!ES.useLogo?'Logo off':esLogoUrl?'Using the e-sheet logo uploaded here':state.logo?'Using the paper logo (Header → logo)':'No logo yet — upload one';
 $('esLogoClear').classList.toggle('hidden',!esLogoUrl);
 let sp=null,msg='',bad=false;
 try{sp=esSpec();bad=esSpecEmpty(sp);msg=bad?(ES.mode==='paper'?'The current paper has no sections.':'Tick at least one section.'):esSummary(sp)+(sp.marks!=null&&ES.showMarks&&ES.mode!=='custom'?` · ${sp.marks} marks`:'');}catch(e){bad=true;msg='Not ready yet';}
 $('esSummary').textContent=msg;$('esSummary').classList.toggle('warn',bad);$('esExport').disabled=bad;}
function esWire(){
 if(!$('esMode'))return;
 const bump=()=>{esSave();esPaint();};
 document.querySelectorAll('#esMode button').forEach(b=>b.addEventListener('click',()=>{ES.mode=b.dataset.v;bump();}));
 ES_CHECKS.forEach(([id,k])=>$(id).addEventListener('change',e=>{ES[k]=e.target.checked;bump();}));
 ES_TEXTS.forEach(([id,k])=>$(id).addEventListener('input',e=>{ES[k]=e.target.value.slice(0,120);bump();}));
 ES_NUMS.forEach(([id,k])=>{
  $(id).addEventListener('input',e=>{const v=parseInt(e.target.value,10);if(!isFinite(v))return;ES[k]=clamp(v,ES_LIMITS[k][0],ES_LIMITS[k][1]);bump();});
  $(id).addEventListener('change',e=>{e.target.value=ES[k];});});
 $('esLogoPick').addEventListener('click',()=>$('esLogoFile').click());
 $('esLogoFile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f)return;
  if(f.size>3e6){toast('Image is larger than 3 MB — pick a smaller logo.','warn');e.target.value='';return;}
  const r=new FileReader();r.onload=async()=>{esLogoUrl=await downscaleLogo(r.result,520);if(!safeImgSrc(esLogoUrl)){esLogoUrl='';toast('That image type is not supported.','warn');return;}
   esLogoPNG=await rasterizeLogo(esLogoUrl);idbSet('eslogo',esLogoUrl);ES.useLogo=true;bump();toast('E-sheet logo saved','ok');};
  r.readAsDataURL(f);e.target.value='';});
 $('esLogoClear').addEventListener('click',()=>{esLogoUrl='';esLogoPNG=null;idbSet('eslogo','');esPaint();toast('E-sheet logo removed — the paper logo will be used','info');});
 $('esExport').addEventListener('click',doEsheet);
}
