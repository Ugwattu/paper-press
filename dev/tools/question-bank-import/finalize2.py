import json,re,glob,os,pickle
OUT='/home/claude/out'
missing=json.load(open('/home/claude/work/missing_ur.json')); ids={m['id'] for m in missing}
MANUAL={
 'c3731a':('In genetic engineering, "recombinant DNA" means:','جینیاتی انجینئرنگ میں "ری کمبی نینٹ ڈی این اے" سے مراد ہے:'),
 '15bccc':('a² = b² + c² – 2bc cos α is called:','a² = b² + c² – 2bc cos α کہلاتا ہے:'),
 '1c6f04':('$\\sqrt{2}$ is equal to: ______','$\\sqrt{2}$ کے برابر ہے: ______'),
 '366259':None,
 'c63f67':('Find the value of x in the equation.','مساوات میں x کی قیمت معلوم کریں۔'),
 '7dd9c3':("15° 15′ is equal to ______",'15° 15′ برابر ہے: ______'),
}
TYPO={'Prependicular':'Perpendicular','Prepandicular':'Perpendicular'}
MIRR=re.compile(r'^(?P<l>.+?)\s*=?\s*[_\s\.\?:]{4,}\s*=\s*(?P<r>.+)$',re.S)
def fix_stem(s):
    t=s.strip()
    if t.startswith('$') and t.endswith('$'): inner=t[1:-1];wrap=True
    else: inner=t;wrap=False
    m=MIRR.match(inner)
    if m:
        l=m.group('l').strip()
        inner=l+' = ______'
    inner=re.sub(r'\s*=\s*=\s*',' = ______ ',inner) if '=' in inner and '______' not in inner and re.search(r'=\s*=',inner) else inner
    inner=re.sub(r'\s{2,}',' ',inner).strip()
    return ('$'+inner+'$') if wrap else inner
flag=[];fixed=0
for f in sorted(glob.glob(OUT+'/banks/[0-9]*.json')):
    b=json.load(open(f)); ch_=False
    for ch in b['chapters']:
        for t in ('mcq','short','long'):
            for q in ch.get(t,[]):
                for k,v in TYPO.items():
                    for fld in ('question','questionUr'):
                        if v and k in (q.get(fld) or ''): q[fld]=q[fld].replace(k,v); ch_=True
                    for o in q.get('options',[]):
                        for fl in ('en','ur'):
                            if k in (o.get(fl) or ''): o[fl]=o[fl].replace(k,v); ch_=True
                short=q['id'][2:8]
                if q['id'] in ids:
                    if short in MANUAL and MANUAL[short]:
                        q['question'],q['questionUr']=MANUAL[short]
                    else:
                        before=q['question']; q['question']=fix_stem(q['question']); q['questionUr']=q['question']
                        if re.search(r'=\s*\w.*=|=\s*$',before) and '______' not in q['question']: flag.append((os.path.basename(f)[:-5],q['id'],before))
                    fixed+=1;ch_=True
    if ch_: json.dump(b,open(f,'w'),ensure_ascii=False,indent=1)
print('fixed',fixed,'flagged unclear stems',len(flag))
json.dump(flag,open('/home/claude/work/unclear_stems.json','w'),ensure_ascii=False)
for x in flag[:6]: print(x)
