import re,json,glob,collections
SUP={'2':'²','3':'³'}
TRIG=re.compile(r'\b(sin|cos|tan|cot|sec|cosec|csc)([23])(?=\s*[θαβγφA-Za-z(])')
DEG=re.compile(r'\b(sin|cos|tan|cot|sec|cosec)\s*(15|30|45|60|75|90|120|135|150)0\b')
VAR=re.compile(r'(?<![A-Za-z0-9_\\.])(\d*[xyzabcmnpqrtuvw])([23])(?![\d_A-Za-z(])(?=\s|[+\-−=)\]},.:;²]|$)')
cnt=collections.Counter()
def fixseg(t):
    t=TRIG.sub(lambda m:(cnt.update(['trig']),m.group(1)+SUP[m.group(2)])[1],t)
    t=DEG.sub(lambda m:(cnt.update(['deg']),f'{m.group(1)} {m.group(2)}°')[1],t)
    if not re.search(r'(?<![A-Za-z])[a-z][01](?![\d])',t):
        t=VAR.sub(lambda m:(cnt.update(['var']),m.group(1)+SUP[m.group(2)])[1],t)
    return t
def fix(s):
    if not s: return s
    parts=re.split(r'(\$[^$]+\$)',s)
    return ''.join(p if p.startswith('$') else fixseg(p) for p in parts)
if __name__=='__main__':
    for p in sorted(glob.glob('/home/claude/out/banks/[0-9]*-maths.json')):
        b=json.load(open(p))
        for ch in b['chapters']:
            for t in ('mcq','short','long'):
                for q in ch[t]:
                    for k in ('question','questionUr'): q[k]=fix(q.get(k,''))
                    for o in q.get('options',[]):
                        for k in ('en','ur'): o[k]=fix(o.get(k,''))
        json.dump(b,open(p,'w'),ensure_ascii=False,indent=1)
    print(dict(cnt))
