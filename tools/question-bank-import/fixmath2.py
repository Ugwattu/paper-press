import re,json,glob,os
URD=re.compile(r'[\u0600-\u06FF\u0750-\u077F]')
URDRUN=re.compile(r'[\u0600-\u06FF\u0750-\u077F\u200c\u200d]+')
STOPMATH={'sin','cos','tan','cot','sec','csc','log','ln','lim','det','max','min','exp','mod','sinh','cosh','tanh','arg','dx','dy','dt','cis'}
SHORTTEXT={'if','is','of','in','to','or','an','at','by','as','on','it','be','we','so','no','do','up','us','he','me','my'}
VALID=set(json.load(open('/home/claude/work/validcmds.json')))
FUNCS={'sin','cos','tan','cot','sec','csc','log','ln','lim'}
def cmd_split(name):
    if name in VALID: return name,''
    for k in range(len(name)-1,1,-1):
        if name[:k] in VALID: return name[:k],name[k:]
    return None,name
def balanced(s,i,o,c):
    d=0
    for j in range(i,len(s)):
        if s[j]==o: d+=1
        elif s[j]==c:
            d-=1
            if d==0: return j+1
    return None
def tokenize(s):
    T=[];i=0;n=len(s)
    while i<n:
        ch=s[i]
        if s.startswith('\\begin{',i):
            m=re.match(r'\\begin\{([A-Za-z*]+)\}',s[i:]);name=m.group(1)
            e=s.find('\\end{'+name+'}',i)
            if e>=0: j=e+len('\\end{'+name+'}');T.append(('M',s[i:j]));i=j;continue
        if s.startswith('\\left',i) and not re.match(r'\\left[a-zA-Z]',s[i:i+6]) or s.startswith('\\left',i):
            d=0;j=i
            while j<n:
                if s.startswith('\\left',j): d+=1;j+=5
                elif s.startswith('\\right',j):
                    d-=1;j+=6
                    if d==0:
                        if j<n and s[j]=='\\' and j+1<n: j+=2 if not s[j+1].isalpha() else len(re.match(r'\\[a-zA-Z]+',s[j:]).group(0))
                        elif j<n: j+=1
                        break
                else: j+=1
            if d==0:
                at=s[i:j]
                if at.endswith('\\right'): at+='.'
                T.append(('M',at));i=j;continue
        if ch=='\\':
            m=re.match(r'\\[a-zA-Z]+',s[i:])
            if m:
                nm=m.group(0)[1:];good,rest=cmd_split(nm)
                if good is None: T.append(('T','\\'));i+=1;continue
                if rest: T.append(('M','\\'+good));T.append(('S',' '));T.append(('m',rest));i+=1+len(nm);continue
                j=i+m.end()
                while True:
                    k=j
                    while k<n and s[k]==' ': k+=1
                    if k<n and s[k]=='{':
                        e=balanced(s,k,'{','}')
                        if e: j=e;continue
                    if j<n and s[j]=='[':
                        e=s.find(']',j)
                        if e>0 and ('{' in s[j:e] or e-j<40): j=e+1;continue
                    if j<n and s[j] in '_^':
                        if j+1<n and s[j+1]=='{':
                            e=balanced(s,j+1,'{','}')
                            if e: j=e;continue
                        elif j+1<n and re.match(r'[A-Za-z0-9]',s[j+1]): j+=2;continue
                    break
                T.append(('M',s[i:j]));i=j;continue
            T.append(('M',s[i:i+2]));i+=2;continue
        if ch=='_' and s.startswith('__',i):
            m=re.match(r'_+',s[i:]);T.append(('T',m.group(0)));i+=m.end();continue
        if ch in '_^':
            if i+1<n and s[i+1]=='{':
                e=balanced(s,i+1,'{','}')
                if e: T.append(('M',s[i:e]));i=e;continue
            if i+1<n and re.match(r'[A-Za-z0-9]',s[i+1]): T.append(('M',s[i:i+2]));i+=2;continue
        if ch=='{':
            e=balanced(s,i,'{','}')
            if e: T.append(('m',s[i:e]));i=e;continue
        m=URDRUN.match(s,i)
        if m: T.append(('T',m.group(0)));i=m.end();continue
        m=re.match(r'[A-Za-z]+',s[i:])
        if m:
            w=m.group(0)
            if (len(w)>=3 and w.lower() not in STOPMATH) or w.lower() in SHORTTEXT: T.append(('T',w))
            elif w.lower() in FUNCS and w==w.lower(): T.append(('M','\\'+w))
            else: T.append(('m',w))
            i+=len(w);continue
        if ch.isspace() or ch in ',;:.?!\u060c\u06d4\u061f': T.append(('S',ch));i+=1;continue
        T.append(('m',ch));i+=1
    return T
def wrap_line(line):
    if not re.search(r'\\[a-zA-Z\\]|[_^]',line): return line
    toks=tokenize(line);out=[];seg=[]
    def flush():
        nonlocal seg
        if not seg: return
        a=0;b=len(seg)
        while a<b and seg[a][0]=='S': a+=1
        while b>a and seg[b-1][0]=='S': b-=1
        lead=''.join(t for _,t in seg[:a]);core=seg[a:b];trail=''.join(t for _,t in seg[b:])
        text=''.join(t for _,t in core)
        if any(k=='M' for k,_ in core):
            tc=re.sub(r'\\[{}]','',text);k=tc.count('{')-tc.count('}')
            if k>0: text+='}'*k
            out.append(lead+'$'+text+'$'+trail)
        else: out.append(lead+text+trail)
        seg=[]
    for k,t in toks:
        if k=='T': flush();out.append(t)
        else: seg.append((k,t))
    flush()
    return ''.join(out)
def fix(s):
    if not s: return s
    if not (re.search(r'\\[a-zA-Z\\]|[_^]\{',s) or '$' in s): return s
    t=re.sub(r'\\l(?![a-zA-Z])','l',s.replace('$',''))
    return '\n'.join(wrap_line(l) for l in t.split('\n'))
def degfix(s):
    def r(m):
        n=int(m.group(2)); return m.group(1)+f'{n//10}°' if n//10 in (15,30,45,60,75,90,120,135,150) else m.group(0)
    return re.sub(r'(∠\s*[A-Za-z]{1,3}\s*=\s*)(\d{2,4})(?!\d)(?!\.\d)(?!°)',r,s)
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
    import sys
    for t in ['A field is in the form of a triangle LMN with m$\\overline{LM} = 69 m, m∠L = 600, and m∠M = 450. Construct ΔLMN$',
      'ایک میدان LMN میں $m\\overline{LM} = 69 m, اور 0\\leq x\\leq5 کے لیے$','A = \\begin{bmatrix}1 & 0\\\\a & 1\\end{bmatrix} then find','If $\\left(\\frac{1}{2}\\right)^{3}$ is equal to','2H2(g) $\\xrightarrow[\\Delta ]{pt}$ 2H2 O(1) this is']:
        print(chem(degfix(fix(t))))
