import sys,pickle,re,json,collections,os,copy,csv
sys.path.insert(0,'/home/claude/work')
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from convert import *
from outline import parse_outline
data,_=pickle.load(open('/home/claude/work/stage2.pkl','rb'))
REPO='/home/claude/pp/paper-press'
OUT='/home/claude/out'; os.makedirs(OUT+'/banks',exist_ok=True); os.makedirs(OUT+'/reports',exist_ok=True)
NM={'biology':'Bio','chemistry':'Chem','computer':'Comp','maths':'Math','physics':'Phy'}
FOLD={'biology':'Bio','chemistry':'Chemistry','computer':'Computer','maths':'Math','physics':'Physics'}
CMD=re.compile(r'\\[a-zA-Z]+|\^\{|_\{')
def wrap_latex(s):
    if not s or not CMD.search(s) or '$' in s: return s
    out=[]
    for ln in s.split('\n'):
        m=CMD.search(ln)
        if not m: out.append(ln);continue
        rest=CMD.sub('',ln)
        words=re.findall(r'[A-Za-z]{4,}',re.sub(r'\{[^}]*\}','',rest))
        if len(words)<=1 and not re.search(r'[\u0600-\u06FF]',ln): out.append('$'+ln.strip().rstrip('.')+'$'+('.' if ln.strip().endswith('.') else ''))
        else:
            st=m.start(); out.append(ln[:st]+'$'+ln[st:].strip().rstrip('.')+'$')
    return '\n'.join(out)
FIGRE=re.compile(r'(in the (?:given |following )?(?:figure|diagram|circuit|graph|table)|figure (?:below|shown|given)|(?:shown|given) (?:in|below)|(?:given|following) (?:figure|diagram|graph|circuit)|as shown|diagram below|shown below|from the (?:graph|figure|diagram)|refer to the)',re.I)
DIG=lambda s: sorted(re.findall(r'\d+(?:\.\d+)?',s))
reports={'dups':[],'defective':[],'figure':[],'lowconf':[],'variants':[]}
summary=[]
for (cls,sub),r in sorted(data.items()):
    bil=cls in (9,10); cid=f'{cls}-{sub}'
    shell=json.load(open(f'{REPO}/banks/{cid}.json'))
    ol=parse_outline(f'{ROOT}/{FOLD[sub]}/{cls}th {NM[sub]} (Chapters and Topics).txt')
    # existing authored questions (computer) -> reuse ids/answers
    exist={}
    for ch in shell['chapters']:
        for kind in ('mcq','short','long'):
            for q in ch.get(kind,[]):
                k=(kind,norm(q['question'])+('|'+'|'.join(sorted(norm(o['en']) for o in q['options'])) if kind=='mcq' else ''))
                exist[k]=(q,ch['number'])
    kept={'mcq':[],'short':[],'long':[]}
    # ---------- MCQs
    seen={}
    for q in r['mcq']:
        if q.get('bad'): reports['defective'].append((cid,'mcq',q['num'],'not exactly 4 options',q['en'][:90]));continue
        on=[norm(o[0]) for o in q['opts']]
        if any(not x for x in on): reports['defective'].append((cid,'mcq',q['num'],'empty option',q['en'][:90]));continue
        if len(set(on))<4: reports['defective'].append((cid,'mcq',q['num'],'two identical options',q['en'][:90]));continue
        k=norm(q['en'])+'|'+'|'.join(sorted(on))
        if k in seen:
            reports['dups'].append((cid,'mcq','exact',q['en'][:90],seen[k]['en'][:90]));
            if bil and not seen[k]['ur'] and q['ur']: seen[k]['ur']=q['ur']
            continue
        seen[k]=q; kept['mcq'].append(q)
    # same stem different options -> variants (kept)
    stems=collections.Counter(norm(q['en']) for q in kept['mcq'])
    for q in kept['mcq']:
        if stems[norm(q['en'])]>1: reports['variants'].append((cid,q['en'][:90]))
    # ---------- short / long / num : exact + near duplicates
    for kind in ('short','long','num'):
        seen={};lst=[]
        for q in r[kind]:
            if not q['en'].strip(): continue
            k=norm(q['en'])
            if k in seen:
                reports['dups'].append((cid,kind,'exact',q['en'][:90],seen[k]['en'][:90]))
                if bil and not seen[k]['ur'] and q['ur']: seen[k]['ur']=q['ur']
                continue
            seen[k]=q;lst.append(q)
        # near-dups
        if len(lst)>2:
            v=TfidfVectorizer(analyzer='char_wb',ngram_range=(3,5),sublinear_tf=True).fit_transform([norm(x['en']) for x in lst])
            drop=set()
            for a in range(0,len(lst),600):
                sim=(v[a:a+600]@v.T).toarray()
                for ii in range(sim.shape[0]):
                    i=a+ii
                    if i in drop: continue
                    for j in np.where(sim[ii]>=0.93)[0]:
                        if j<=i or j in drop: continue
                        if DIG(lst[i]['en'])!=DIG(lst[j]['en']): continue
                        if lst[i]['en'] and re.sub(r'\W','',lst[i]['en'])==re.sub(r'\W','',lst[j]['en']) or sim[ii,j]>=0.96:
                            drop.add(j); reports['dups'].append((cid,kind,f'near {sim[ii,j]:.2f}',lst[j]['en'][:90],lst[i]['en'][:90]))
            lst=[x for i,x in enumerate(lst) if i not in drop]
        if kind=='num':
            for q in lst: q['isnum']=True
            kept['long'].extend(lst)
        else: kept[kind].extend(lst)
    # ---------- build bank
    chmap={c['number']:c for c in ol}
    nums=[c['number'] for c in ol]
    bank=copy.deepcopy(shell)
    have={c['number'] for c in bank['chapters']}
    for c in ol:
        if c['number'] not in have:
            bank['chapters'].append({'number':c['number'],'name':c['name'],'mcq':[],'short':[],'long':[]})
            if c['number'] not in bank['alp']['excludedChapters'] and c['number'] not in bank['alp']['chapters']: bank['alp']['excludedChapters'].append(c['number'])
    bank['chapters'].sort(key=lambda c:c['number'])
    for c in bank['chapters']: c['mcq']=[];c['short']=[];c['long']=[]
    bychap={c['number']:c for c in bank['chapters']}
    # catalog
    cat={};tid={}
    for c in ol:
        tps=[];exs=[]
        for it in c['items']:
            if re.match(r'^(exercise|numerical|review)',it,re.I) or sub=='maths':
                exs.append({'id':f'ex{c["number"]}-{len(exs)+1}','name':it})
            else:
                nm=re.sub(r'^\d+(\.\d+)*\.?\s*','',it)
                tps.append({'id':f't{c["number"]}-{len(tps)+1}','name':nm,'_full':it})
        cat[c['number']]=(tps,exs)
    # topic vectorizer per course
    allt=[(ch,t) for ch,(tp,ex) in cat.items() for t in tp]
    tv=None
    if allt:
        tv=TfidfVectorizer(token_pattern=r"(?u)\b[a-zA-Z][a-zA-Z\-']{2,}\b",sublinear_tf=True,ngram_range=(1,2),stop_words='english')
        tv.fit([t['name'] for _,t in allt]+[x['en'] for k in kept for x in kept[k]])
    qc={}
    def topic_for(q,ch,txt):
        if tv is None or not cat.get(ch) or not cat[ch][0]: return None
        tps=cat[ch][0]
        s=(tv.transform([txt])@tv.transform([t['name'] for t in tps]).T).toarray()[0]
        j=int(s.argmax())
        if s[j]>=0.18: return tps[j]['id']
        return None
    figcount=0; 
    def add(kind,q,bankkind):
        global figcount
        ch=q['ch']
        if ch not in bychap: ch=nums[0]
        c=bychap[ch]
        if kind=='mcq':
            opts=[{'en':wrap_latex(o[0])} for o in q['opts']]
            if bil:
                for o,(e,u) in zip(opts,q['opts']): o['ur']=wrap_latex(u)
            obj={'question':wrap_latex(q['en'])}
            if bil: obj['questionUr']=wrap_latex(q['ur'])
            obj['options']=opts
            key=('mcq',norm(q['en'])+'|'+'|'.join(sorted(norm(o[0]) for o in q['opts'])))
            old=exist.get(key)
            obj['answer']=old[0]['answer'] if old else ''
            obj['id']=old[0]['id'] if old else sid('mcq',q['en'],[o[0] for o in q['opts']])
            txt=q['en']+' '+' '.join(o[0] for o in q['opts'])
            c['mcq'].append(obj); lst='mcq'
        else:
            obj={'question':wrap_latex(q['en'])}
            if bil: obj['questionUr']=wrap_latex(q['ur'])
            key=(bankkind,norm(q['en']))
            old=exist.get(key)
            obj['id']=old[0]['id'] if old else sid(bankkind+('n' if q.get('isnum') else ''),q['en'])
            if bankkind=='long':
                obj['source']='bank'
                if sub=='physics': obj['part']='b' if q.get('isnum') else 'a'
            txt=q['en']; c[bankkind].append(obj); lst=bankkind
        if FIGRE.search(q['en']) : reports['figure'].append((cid,lst,ch,obj['id'],q['en'][:140]))
        t=topic_for(q,ch,txt)
        if t: qc.setdefault(str(ch),{}).setdefault(lst,{})[obj['id']]={'topics':[t]}
        if q['conf']<0.08: reports['lowconf'].append((cid,lst,ch,obj['id'],round(q['conf'],3),q['en'][:100]))
    for q in kept['mcq']: add('mcq',q,'mcq')
    for q in kept['short']: add('short',q,'short')
    for q in kept['long']: add('long',q,'long')
    # keep previously authored questions that the txt did not contain
    kn=collections.Counter()
    for kind in ('mcq','short','long'):
        have_ids={x['id'] for c in bank['chapters'] for x in c[kind]}
        for k,(q,chn) in exist.items():
            if k[0]==kind and q['id'] not in have_ids and chn in bychap:
                bychap[chn][kind].append(q); kn[kind]+=1
    bank['contentCatalog']={str(ch):{'topics':[{'id':t['id'],'name':t['name']} for t in tp],'exercises':ex} for ch,(tp,ex) in cat.items() if tp or ex}
    bank['questionContent']=qc
    bank['alp']['summary']=bank['alp'].get('summary','')
    json.dump(bank,open(f'{OUT}/banks/{cid}.json','w'),ensure_ascii=False,indent=1)
    tot={k:sum(len(c[k]) for c in bank['chapters']) for k in ('mcq','short','long')}
    tagged=sum(len(v) for ch in qc.values() for v in ch.values())
    summary.append((cid,len(r['mcq']),tot['mcq'],len(r['short'])+0,tot['short'],len(r['long'])+len(r['num']),tot['long'],tagged,dict(kn)))
    print(cid,'mcq',len(r['mcq']),'->',tot['mcq'],'| short',len(r['short']),'->',tot['short'],'| long+num',len(r['long'])+len(r['num']),'->',tot['long'],'| topic-tagged',tagged,'| kept-old',dict(kn))
pickle.dump((summary,reports),open('/home/claude/work/stage3.pkl','wb'))
for k,v in reports.items(): print(k,len(v))
