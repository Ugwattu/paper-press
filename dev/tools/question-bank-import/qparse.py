import re,glob,os,json,collections,unicodedata
ROOT='/home/claude/qb'
SEC=re.compile(r'^Q\.\s?NO\.?\s?(\d)\.?\s*(.*)$')
URDU=re.compile(r'[\u0600-\u06FF]')
OPT=re.compile(r'(?:^|\t)\s*([a-d])\)\s')
def has_ur(s): return bool(URDU.search(s))
def split_sections(text):
    secs=[];cur=None
    for ln in text.split('\n'):
        m=SEC.match(ln.strip())
        if m: cur={'n':int(m.group(1)),'head':m.group(2),'lines':[]};secs.append(cur);continue
        if cur is not None: cur['lines'].append(ln)
    return secs
def parse_mcqs(lines):
    """returns list of dict(num,en,ur,opts_en[4],opts_ur[4])"""
    out=[];i=0;n=len(lines)
    while i<n:
        m=re.match(r'^\s*(\d+)\)\s*(.*)$',lines[i])
        if not m: i+=1;continue
        num=int(m.group(1));en=m.group(2).strip();ur=''
        j=i+1
        # blank lines then possibly urdu duplicate of number
        buf=[]
        while j<n and not re.match(r'^\s*a\)',lines[j]):
            if re.match(r'^\s*\d+\)\s',lines[j]) and not buf and False: break
            if lines[j].strip(): buf.append(lines[j].strip())
            j+=1
            if j-i>12: break
        if j>=n or not re.match(r'^\s*a\)',lines[j]):
            i+=1;continue
        for b in buf:
            mm=re.match(r'^(\d+)\)\s*(.*)$',b)
            txt=mm.group(2) if mm else b
            if has_ur(txt) and not ur: ur=txt
            elif mm and int(mm.group(1))==num and not has_ur(txt): en+=' '+txt
            else: en+=' '+txt if not has_ur(txt) else ''
        optline=lines[j]; 
        # options may wrap to next lines until blank
        k=j+1
        while k<n and lines[k].strip() and not re.match(r'^\s*\d+\)\s',lines[k]) : optline+='\t'+lines[k]; k+=1
        parts=re.split(r'(?:^|\t)\s*([a-d])\)\s',optline)
        # parts: ['',a,txt,b,txt...]
        opts={}
        for p in range(1,len(parts)-1,2): opts[parts[p]]=parts[p+1].strip()
        out.append({'num':num,'en':en.strip(),'ur':ur,'raw_opts':opts})
        i=k
    return out
def parse_items(lines):
    items=[];cur=None
    pat=re.compile(r'^\s*(?:\(?([ivxlcdm]+|\d+)\)?[\)\.\-]+)\s*(.*)$',re.I)
    for ln in lines:
        if not ln.strip(): continue
        m=pat.match(ln)
        if m and (m.group(1).lower()==m.group(1) or m.group(1).isdigit()):
            cur={'lab':m.group(1),'text':m.group(2).strip()};items.append(cur)
        elif cur is not None:
            cur['text']+='\n'+ln.strip()
        else:
            pass
    return items
if __name__=='__main__':
    tot=collections.Counter()
    for f in sorted(glob.glob(ROOT+'/*/*.txt')):
        if 'Chapters and Topics' in f: continue
        secs=split_sections(open(f,encoding='utf-8').read())
        name=os.path.basename(f)[:9]
        s1=[s for s in secs if s['n']==1][0]
        mq=parse_mcqs(s1['lines'])
        bad=[q for q in mq if len(q['raw_opts'])!=4]
        urc=sum(1 for q in mq if q['ur'])
        print(name,'mcq',len(mq),'bad-opts',len(bad),'with-urdu',urc,'last num',mq[-1]['num'] if mq else None)
        for s in secs[1:]:
            it=parse_items(s['lines']); print('   sec',s['n'],len(it), 'urdu' ,sum(1 for x in it if has_ur(x['text'])))
