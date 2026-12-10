import re,os,sys,json,glob,hashlib,collections,unicodedata
sys.path.insert(0,'/home/claude/work')
from qparse import split_sections,parse_mcqs,has_ur,URDU
from outline import parse_outline
ROOT='/home/claude/qb'
SUBJ={'Bio':'biology','Chemistry':'chemistry','Computer':'computer','Math':'maths','Physics':'physics'}
ROM={'i':1,'v':5,'x':10,'l':50,'c':100,'d':500,'m':1000}
def r2i(s):
    s=s.lower();t=0
    for i,ch in enumerate(s):
        v=ROM.get(ch)
        if v is None: return None
        t+= -v if i+1<len(s) and ROM.get(s[i+1],0)>v else v
    return t
def lab_val(lab):
    return int(lab) if lab.isdigit() else r2i(lab)
LAB=re.compile(r'^\s*\(?([ivxlcdm]+|\d+)\)\s*-?\s*',re.I)
def blocks(lines):
    out=[];exp=1
    for ln in lines:
        m=LAB.match(ln)
        if m and ln.strip():
            v=lab_val(m.group(1))
            if v==exp or (v is not None and exp<v<=exp+3 and len(ln.strip())>12 and out):
                out.append({'lab':m.group(1),'v':v,'lines':[ln]});exp=v+1;continue
        if out and ln.strip(): out[-1]['lines'].append(ln)
    return out
def split_lang(b,bilingual):
    lines=[l.rstrip() for l in b['lines']]
    txt='\n'.join(lines)
    if not bilingual:
        t=LAB.sub('',txt,count=1).strip();return t,''
    lab=re.escape(b['lab'])
    # second occurrence of the label followed by (optional space) Urdu
    m=None
    for mm in re.finditer(r'(?:(?<=\S)|(?<=\n)|(?<=\s))'+lab+r'\)\s*-?\s*(?=\S)',txt[2:]):
        pos=mm.start()+2
        nxt=txt[mm.end()+2:mm.end()+10]
        if URDU.search(nxt) or has_ur(txt[pos:pos+14]): m=pos;break
    first=LAB.sub('',txt,count=1)
    if m is not None:
        en=LAB.sub('',txt[:m],count=1).strip(); ur=re.sub(r'^\s*'+lab+r'\)\s*-?\s*','',txt[m:]).strip()
    else:
        mu=URDU.search(first)
        if mu: en=first[:mu.start()].strip();ur=first[mu.start():].strip()
        else: en=first.strip();ur=''
    # shared expression lines (math/physics): EN lines after the first that hold no Urdu
    en_lines=[x.strip() for x in en.split('\n') if x.strip()]
    if ur and len(en_lines)>1:
        expr=[x for x in en_lines[1:] if not has_ur(x)]
        for x in expr:
            if x not in ur: ur=ur.rstrip()+'\n'+x
    return '\n'.join(en_lines),ur
WS=re.compile(r'[ \t\u00a0]+')
def clean(s):
    if not s: return s
    s=unicodedata.normalize('NFC',s).replace('\u200b','').replace('\ufeff','')
    s=s.replace('\r','')
    s=re.sub(r'[ \t\u00a0]+',' ',s)
    s=re.sub(r' *\n+ *','\n',s).strip()
    s=re.sub(r'\s+([?.,;:!؟،۔])',r'\1',s) if not re.search(r'\\[a-zA-Z]+',s) else s
    return s
def sid(kind,en,opts=None):
    k=norm(en)+('|'+'|'.join(norm(o) for o in opts) if opts else '')
    return 'q-'+hashlib.sha1((kind+'|'+k).encode()).hexdigest()[:14]
def norm(s):
    s=unicodedata.normalize('NFKC',s or '').lower()
    s=re.sub(r'<[^>]+>','',s); s=re.sub(r'[\s\u200b]+',' ',s)
    s=re.sub(r'[^\w\u0600-\u06FF\\^_{}+\-*/=<>.%°√∫π]+',' ',s)
    return re.sub(r'\s+',' ',s).strip()
def split_opt(txt,letter,bil):
    # 'English a) اردو' -> en,ur
    if not bil: return txt.strip(),''
    m=re.search(r'\s'+letter+r'\)\s*(?=\S)',' '+txt)
    if m:
        en=(' '+txt)[:m.start()].strip(); ur=(' '+txt)[m.end():].strip(); return en,ur
    mu=URDU.search(txt)
    if mu: return txt[:mu.start()].strip(),txt[mu.start():].strip()
    return txt.strip(),''
def load_course(path,bil):
    secs=split_sections(open(path,encoding='utf-8').read())
    res={'mcq':[],'short':[],'long':[],'num':[]}
    for s in secs:
        if s['n']==1:
            for q in parse_mcqs(s['lines']):
                ro=q['raw_opts']
                if len(ro)!=4: res['mcq'].append({'bad':True,'num':q['num'],'en':q['en']});continue
                opts=[]
                for L in 'abcd':
                    e,u=split_opt(ro[L],L,bil); opts.append((clean(e),clean(u)))
                res['mcq'].append({'num':q['num'],'en':clean(q['en']),'ur':clean(q['ur']) if bil else '','opts':opts})
        else:
            head=s['head'].lower()
            kind='short' if 'short' in head else 'long' if 'long' in head else 'num' if 'numer' in head else 'long'
            for b in blocks(s['lines']):
                e,u=split_lang(b,bil); res[kind].append({'lab':b['lab'],'en':clean(e),'ur':clean(u),'sec':s['n']})
    return res
if __name__=='__main__':
    f=sys.argv[1]; bil=int(sys.argv[2]); r=load_course(f,bool(bil))
    print({k:len(v) for k,v in r.items()}, 'badmcq',sum(1 for q in r['mcq'] if q.get('bad')))
    for k in ('mcq','short','long','num'):
        for q in r[k][:2]: print(k,json.dumps(q,ensure_ascii=False)[:420])
