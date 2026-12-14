import re,json,glob,os,collections
URDU=re.compile(r'[\u0600-\u06FF]')
BR=r'\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}'
CMD=r'(?:\\[a-zA-Z]+(?:\s*(?:'+BR+r'|\[[^\[\]]*\]))*(?:[_^](?:'+BR+r'|[A-Za-z0-9]))*|[A-Za-z0-9]+(?:[_^](?:'+BR+r'|[A-Za-z0-9]))+)'
RUN=re.compile(r'[A-Za-z0-9.]*'+CMD+r'(?:\s?[A-Za-z0-9.]{0,3}'+CMD+r')*[A-Za-z0-9.]{0,3}')
HASCMD=re.compile(r'\\[a-zA-Z]+|[A-Za-z0-9][_^]\{')
stats=collections.Counter()
def degfix(s):
    def r(m):
        n=int(m.group(2))
        return m.group(1)+f'{n//10}°' if n//10 in (15,30,45,60,75,90,120,135,150) else m.group(0)
    return re.sub(r'(∠\s*[A-Za-z]{1,3}\s*=\s*)(\d{2,4})(?!\d)(?!\.\d)(?!°)',r,s)
def fix(s):
    if not s: return s
    odd=s.count('$')%2==1
    if not (HASCMD.search(s) or odd): return s
    t=s.replace('$','')
    t=re.sub(r'\\\\(?=[A-Za-z])',r'\\',t)
    t=re.sub(r'\\\\\s*','\\\\\\\\ ',t) if False else t
    lines=[]
    for ln in t.split('\n'):
        if not HASCMD.search(ln): lines.append(ln);continue
        rest=re.sub(BR,'',re.sub(r'\\[a-zA-Z]+','',ln))
        words=[w for w in re.findall(r'[A-Za-z]{3,}',rest) if w.lower() not in ('sin','cos','tan','log','sec','cot','lim','det','max','min','exp','mod','dx','dy','sinh','cosh','tanh')]
        if not words and not URDU.search(ln):
            body=ln.strip(); tail=''
            m=re.search(r'[.,;]$',body)
            if m: tail=m.group(0); body=body[:-1]
            lines.append('$'+body+'$'+tail)
        else:
            lines.append(RUN.sub(lambda m:'$'+m.group(0)+'$',ln))
    out='\n'.join(lines)
    out=re.sub(r'\$\s*\$','',out)
    return out
def chem(s):
    if re.search(r'\((?:g|aq|s)\)',s): s=re.sub(r'(?<=[A-Za-z0-9\)\s])\(1\)','(l)',s)
    return s
def process(b):
    n=0
    def f(o,k):
        nonlocal n
        v=o.get(k)
        if isinstance(v,str) and v:
            w=chem(degfix(fix(v)))
            if w!=v: o[k]=w;n+=1
    for ch in b['chapters']:
        for t in ('mcq','short','long'):
            for q in ch[t]:
                f(q,'question');f(q,'questionUr')
                for o in q.get('options',[]): f(o,'en');f(o,'ur')
    return n
if __name__=='__main__':
    tot=0
    for p in sorted(glob.glob('/home/claude/out/banks/[0-9]*.json')):
        b=json.load(open(p)); n=process(b); tot+=n
        json.dump(b,open(p,'w'),ensure_ascii=False,indent=1); print(os.path.basename(p),n)
    print('fields changed',tot)
