import sys,pickle,re,json,collections,os
sys.path.insert(0,'/home/claude/work')
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_predict
from convert import *
from outline import parse_outline
data=pickle.load(open('/home/claude/work/stage1.pkl','rb'))
TOK=r"(?u)\b[a-zA-Z][a-zA-Z\-']{2,}\b"
def qtext(q,kind):
    t=q['en']
    if kind=='mcq': t+=' '+' '.join(o[0] for o in q['opts'])
    return re.sub(r'\\[a-zA-Z]+',' ',t)
def dp_monotone(S,lam=0.04):
    n,C=S.shape; best=np.full((n,C),-1e9); back=np.zeros((n,C),int)
    best[0]=S[0]
    for i in range(1,n):
        run_max=-1e9;arg=0
        for c in range(C):
            if best[i-1,c]>run_max: run_max=best[i-1,c];arg=c
            stay=best[i-1,c]; move=run_max-lam
            if stay>=move: best[i,c]=stay+S[i,c];back[i,c]=c
            else: best[i,c]=move+S[i,c];back[i,c]=arg
    c=int(best[-1].argmax());path=[c]
    for i in range(n-1,0,-1):
        c=back[i,c];path.append(int(c))
    return path[::-1]
def outline_for(cls,sub):
    folder=[k for k,v in SUBJ.items() if v==sub][0]
    nm={'biology':'Bio','chemistry':'Chem','computer':'Comp','maths':'Math','physics':'Phy'}[sub]
    return parse_outline(f'{ROOT}/{folder}/{cls}th {nm} (Chapters and Topics).txt')
results={}
for (cls,sub),r in sorted(data.items()):
    ol=outline_for(cls,sub); nums=[c['number'] for c in ol]
    docs=[]
    for c in ol:
        items=[re.sub(r'^\d+(\.\d+)*\.?\s*','',i) for i in c['items'] if not re.match(r'(exercise|numerical|review)',i,re.I)]
        docs.append((c['name']+' ')*3+' '.join(items))
    allq=[]; idx=[]
    for kind in ('mcq','short','long','num'):
        for i,q in enumerate(r[kind]):
            if q.get('bad'): continue
            allq.append(qtext(q,kind)); idx.append((kind,i))
    vec=TfidfVectorizer(token_pattern=TOK,sublinear_tf=True,ngram_range=(1,2),stop_words='english',min_df=1)
    vec.fit(docs+allq); D=vec.transform(docs); Q=vec.transform(allq)
    S=(Q@D.T).toarray()
    # ordered sections
    lab=np.zeros(len(allq),int)-1; pos=0; sec_slices=[]
    grp=collections.defaultdict(list)
    for j,(kind,i) in enumerate(idx):
        if kind!='mcq': grp[(kind,r[kind][i].get('sec',0))].append(j)
    dp=np.zeros(len(allq),int)-1
    for key,js in grp.items():
        path=dp_monotone(S[js]); 
        for j,p in zip(js,path): dp[j]=p
    S2=S.copy()
    for j in range(len(allq)):
        if dp[j]>=0: S2[j,dp[j]]+=0.25
    # supervised on ordered items
    tr=[j for j in range(len(allq)) if dp[j]>=0]
    from sklearn.pipeline import make_pipeline,make_union
    agree=np.mean([S[j].argmax()==dp[j] for j in tr]) if tr else 0
    cvacc=None
    mk=lambda:make_pipeline(make_union(TfidfVectorizer(token_pattern=TOK,sublinear_tf=True,ngram_range=(1,2),stop_words='english'),TfidfVectorizer(analyzer='char_wb',ngram_range=(3,5),sublinear_tf=True)),LogisticRegression(max_iter=500,C=10))
    P=np.zeros((len(allq),len(ol)))
    if len(tr)>50 and len(set(dp[tr]))>2:
        Xtr=[allq[j] for j in tr]+docs*2; ytr=list(dp[tr])+list(range(len(ol)))*2
        clf=mk().fit(Xtr,ytr); P[:,clf.classes_]=clf.predict_proba(allq)
    elif len(ol)>1:   # no ordered items (10th Chemistry): outline text only
        clf=mk().fit(docs*3,list(range(len(ol)))*3); P[:,clf.classes_]=clf.predict_proba(allq)
    Sn=S/(S.max(1,keepdims=True)+1e-9)
    F=S2.copy()
    mc=[j for j in range(len(allq)) if dp[j]<0]
    for j in mc: F[j]=P[j]+0.1*Sn[j]
    final=F.argmax(1)
    srt=np.sort(F,1); conf=srt[:,-1]-srt[:,-2]
    for j,(kind,i) in enumerate(idx):
        q=r[kind][i]; q['ch']=nums[final[j]]; q['conf']=float(conf[j]); q['dpch']=nums[dp[j]] if dp[j]>=0 else None
    mcq_low=np.mean([conf[j]<0.08 for j in mc]) if mc else 0
    pass
    results[(cls,sub)]=(ol,)
pickle.dump((data,results),open('/home/claude/work/stage2.pkl','wb'))
