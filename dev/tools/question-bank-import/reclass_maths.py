import sys,json,pickle,re,collections
sys.path.insert(0,'/home/claude/work')
import numpy as np
from maths_rules import RULES
from convert import sid
from stage2 import dp_monotone
data,_=pickle.load(open('/home/claude/work/stage2.pkl','rb'))
def run(cls):
    rules=RULES[cls]; chs=sorted(rules); idx={c:i for i,c in enumerate(chs)}
    r=data[(cls,'maths')]
    path=f'/home/claude/out/banks/{cls}-maths.json'; b=json.load(open(path))
    loc={}
    for ch in b['chapters']:
        for t in ('mcq','short','long'):
            for q in ch[t]: loc[q['id']]=(ch['number'],t,q)
    def scores(txt):
        t=txt.lower()
        return np.array([min(len(rules[c].findall(t)),3) for c in chs],float)
    new={}
    # ordered sections
    groups=collections.defaultdict(list)
    for kind in ('short','long','num'):
        for q in r[kind]:
            if q.get('bad'): continue
            groups[(kind,q.get('sec',0))].append(q)
    for (kind,sec),items in groups.items():
        S=np.array([scores(q['en']) for q in items])
        path_=dp_monotone(S,lam=1.2)
        for q,p in zip(items,path_):
            i=sid('long'+('n' if kind=='num' else '') if kind!='short' else 'short',q['en'])
            new[i]=chs[p]
    for q in r['mcq']:
        if q.get('bad'): continue
        s=scores(q['en']+' '+' '.join(o[0] for o in q['opts']))
        i=sid('mcq',q['en'],[o[0] for o in q['opts']])
        if s.max()>=1 and (s==s.max()).sum()==1: new[i]=chs[int(s.argmax())]
    moved=0
    bych={c['number']:c for c in b['chapters']}
    for i,c in new.items():
        if i in loc and loc[i][0]!=c and c in bych:
            n,t,q=loc[i]
            bych[n][t]=[x for x in bych[n][t] if x['id']!=i]; bych[c][t].append(q); moved+=1
    b['questionContent']={}
    json.dump(b,open(path,'w'),ensure_ascii=False,indent=1)
    print(cls,'moved',moved,{c['number']:(len(c['mcq']),len(c['short']),len(c['long'])) for c in b['chapters']})
for c in (9,10,11,12): run(c)
