import re,json,glob,os
URD=re.compile(r'[\u0600-\u06FF]')
VAL=re.compile(r'\d+(?:\.\d+)?(?:\s*-\s*\d+(?:\.\d+)?)?|Total')
def vals(s): return ' | '.join(re.sub(r'\s*-\s*','–',v) for v in VAL.findall(s))
def rows_from(lines):
    rows=[];buf='';un=[]
    for ln in lines:
        ln=ln.strip()
        if not ln: continue
        buf=(buf+' '+ln).strip()
        m=re.match(r'^(?P<en>[^\u0600-\u06FF]*?)\s*(?P<ur>[\u0600-\u06FF][^\d]*?)\s*(?P<v>(?:\d|Total).*)$',buf)
        if m and VAL.search(m.group('v')) and not re.search(r'[A-Za-z]{4,}',m.group('v').replace('Total','')):
            en=re.sub(r'[\s:]+$','',m.group('en')); ur=re.sub(r'[\s:]+$','',m.group('ur'))
            rows.append((en,ur,vals(m.group('v'))));buf=''
        elif not URD.search(buf) and re.search(r'\d',buf) and re.match(r'^[A-Za-z][A-Za-z .()=]{0,30}[\[\s]*[\d\-]',buf):
            m2=re.match(r'^(?P<en>[A-Za-z][A-Za-z .()=]*?)\s*(?P<v>[\[\d\-].*)$',buf)
            if m2: rows.append((m2.group('en').strip(),'',vals(m2.group('v')) if '[' not in m2.group('v') else m2.group('v')));buf=''
    if buf: un.append(buf)
    return rows,un
def fix_q(q,report):
    s=q['question']
    if not URD.search(s): return False
    lines=s.split('\n'); stem=lines[0]
    if URD.search(stem) and '\n' not in s:
        q['question']=re.sub(r'\s+',' ',re.sub(r'[\u0600-\u06FF\u06D4]+',' ',s)).strip(); report.append((q['id'],'urdu stripped from english field',q['question'][:120]));return True
    rows,un=rows_from(lines[1:])
    if un or not rows:
        t=re.sub(r'[\u0600-\u06FF\u06D4\u060C\u061F]+',' ',s); t=re.sub(r'[ \t]+',' ',t); t=re.sub(r'\s*\n\s*',' ',t).strip()
        q['question']=t; report.append((q['id'],'urdu stripped from english field',t[:140])); return True
    en_lines=[(f'{e} {v}' if e.endswith('=') else f'{e}: {v}') if e else v for e,u,v in rows]
    ur_old=q.get('questionUr','')
    q['question']=stem.rstrip()+'\n'+'\n'.join(en_lines)
    nums=' '.join(v for _,_,v in rows)
    if not (ur_old and re.search(re.escape(rows[0][2].split(' | ')[0])+r'.*'+re.escape(rows[0][2].split(' | ')[-1]),ur_old)):
        ltr=lambda v:' | '.join('\u202a'+x+'\u202c' for x in v.split(' | '))
        ur_lines=[(f'{e} {v}' if e.endswith('=') else f'{u or e}: {ltr(v)}') for e,u,v in rows]
        keep=[l for l in ur_old.split('\n') if URD.search(l) or not re.search(r'\d',l)]
        keep=[l for i,l in enumerate(keep) if i==0 or URD.search(l)]
        q['questionUr']=('\n'.join(keep).rstrip()+'\n'+'\n'.join(ur_lines)).strip()
    return True
if __name__=='__main__':
    rep=[];n=0;shown=0
    for p in sorted(glob.glob('/home/claude/out/banks/[0-9]*.json')):
        b=json.load(open(p));ch_=False
        for ch in b['chapters']:
            for t in ('short','long'):
                for q in ch[t]:
                    if fix_q(q,rep):
                        n+=1;ch_=True
                        if shown<4 and 'Biology' in q['question'] or shown<2: print(repr(q['question'][:260]));print(repr(q['questionUr'][-160:]));shown+=1
        if ch_: json.dump(b,open(p,'w'),ensure_ascii=False,indent=1)
    print('fixed',n,'unparsed',len(rep))
    json.dump(rep,open('/home/claude/work/table_unparsed.json','w'),ensure_ascii=False)
    for r in rep[:12]: print(r)
