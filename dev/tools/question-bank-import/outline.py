import re,glob,os
ROOT='/home/claude/qb'
CH_HEAD=re.compile(r'^(?:(?:Chap(?:ter)?|Ch)\.?\s*(?:No\.?|#)?\s*)?(\d+)\s*[:.\-]*\s*[:.]*\s*(.+)$',re.I)
def parse_outline(path):
    chs=[];cur=None
    for raw in open(path,encoding='utf-8').read().split('\n'):
        s=raw.strip()
        if not s or set(s)<=set('-_ '): continue
        if s.startswith('##') and not s.startswith('###'): continue          # file title
        if s.startswith('###'):
            m=CH_HEAD.match(s.lstrip('#').strip())
            if m: cur={'number':int(m.group(1)),'name':m.group(2).strip(' :.'),'items':[]};chs.append(cur)
            continue
        if re.match(r'^\d+\.\s+\S',s) and not s.startswith(('·','•','*')) and not re.match(r'^\d+\.\d+',s):
            m=CH_HEAD.match(s)
            cur={'number':int(m.group(1)),'name':m.group(2).strip(' :.'),'items':[]};chs.append(cur);continue
        if cur is None: continue
        it=re.sub(r'^[·•*\-\s\t]+','',s).strip()
        if it: cur['items'].append(it)
    return chs
if __name__=='__main__':
    for f in sorted(glob.glob(ROOT+'/*/*Chapters and Topics*.txt')):
        o=parse_outline(f)
        print(os.path.basename(f)[:10],[(c['number'],len(c['items'])) for c in o])
