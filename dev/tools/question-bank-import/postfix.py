import json,glob,re
n=0
for p in sorted(glob.glob('/home/claude/out/banks/[0-9]*.json')):
    b=json.load(open(p))
    for ch in b['chapters']:
        for t in ('mcq','short','long'):
            for q in ch[t]:
                def f(o,k):
                    global n
                    v=o.get(k)
                    if isinstance(v,str) and v:
                        w=re.sub('\u0640{2,}','________',v)
                        if k in('question','en'): w=w.replace('\u06d4','.')
                        if w!=v: o[k]=w;n+=1
                f(q,'question')
                for o in q.get('options',[]): f(o,'en')
    json.dump(b,open(p,'w'),ensure_ascii=False,indent=1)
print('postfix',n)
