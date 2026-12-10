const {mathjax}=require('mathjax-full/js/mathjax.js');
const {TeX}=require('mathjax-full/js/input/tex.js');
const {SVG}=require('mathjax-full/js/output/svg.js');
const {liteAdaptor}=require('mathjax-full/js/adaptors/liteAdaptor.js');
const {RegisterHTMLHandler}=require('mathjax-full/js/handlers/html.js');
for(const m of ['ams','newcommand','configmacros','mathtools','extpfeil','boldsymbol','cancel','upgreek','textmacros','color']){try{require('mathjax-full/js/input/tex/'+m+'/'+m[0].toUpperCase()+m.slice(1)+'Configuration.js');}catch(e){console.log('no cfg',m)}}
const adaptor=liteAdaptor();RegisterHTMLHandler(adaptor);
const doc=mathjax.document('',{InputJax:new TeX({packages:['base','ams','newcommand','configmacros','mathtools','extpfeil','boldsymbol','cancel','upgreek','textmacros','color']}),OutputJax:new SVG({fontCache:'none'})});
const fs=require('fs');
const spans=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const bad={};
for(const s of spans){ try{ const h=adaptor.outerHTML(doc.convert(s,{display:false})); if(/data-mjx-error/.test(h)){const m=h.match(/data-mjx-error="([^"]*)"/); bad[s]=m?m[1]:'error';} }catch(e){bad[s]=String(e.message||e).slice(0,80);} }
fs.writeFileSync(process.argv[3],JSON.stringify(bad));
console.log('checked',spans.length,'bad',Object.keys(bad).length);
