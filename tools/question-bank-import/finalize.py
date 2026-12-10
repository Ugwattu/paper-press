import json,re,glob,os,pickle,collections
OUT='/home/claude/out'; REPO='/home/claude/pp/paper-press'
norm=lambda s:re.sub(r'\s+',' ',re.sub(r'<[^>]*>',' ',s or '')).strip().lower()
PRI={'long':0,'short':1,'mcq':2}
removed=[];missing=[]
for f in sorted(glob.glob(OUT+'/banks/[0-9]*.json')):
    b=json.load(open(f)); cid=os.path.basename(f)[:-5]
    orig=json.load(open(f'{REPO}/banks/{cid}.json'))
    oldids={q['id'] for ch in orig['chapters'] for t in ('mcq','short','long') for q in ch.get(t,[])}
    for ch in b['chapters']:
        groups=collections.defaultdict(list)
        for t in ('mcq','short','long'):
            for q in ch.get(t,[]): groups[norm(q['question'])].append((t,q))
        for k,items in groups.items():
            if len(items)<2 or not k: continue
            items.sort(key=lambda x:(0 if x[1]['id'] in oldids else 1,PRI[x[0]]))
            for t,q in items[1:]:
                ch[t]=[x for x in ch[t] if x['id']!=q['id']]
                removed.append((cid,ch['number'],t,q['id'],items[0][0],q['question'][:100]))
    # drop dangling tags
    ids={q['id'] for ch in b['chapters'] for t in ('mcq','short','long') for q in ch.get(t,[])}
    for c,kinds in list(b['questionContent'].items()):
        for t,m in list(kinds.items()):
            for qid in list(m):
                if qid not in ids: del m[qid]
    if b['language']=='bilingual':
        for ch in b['chapters']:
            for t in ('mcq','short','long'):
                for q in ch.get(t,[]):
                    if not (q.get('questionUr') or '').strip(): missing.append((cid,t,q['id'],q['question']))
    json.dump(b,open(f,'w'),ensure_ascii=False,indent=1)
print('removed cross/same-stem duplicates:',len(removed)); print('missing Urdu:',len(missing),collections.Counter((m[0],m[1]) for m in missing))
pickle.dump((removed,missing),open('/home/claude/work/final1.pkl','wb'))
json.dump([{'id':m[2],'course':m[0],'type':m[1],'en':m[3]} for m in missing],open('/home/claude/work/missing_ur.json','w'),ensure_ascii=False,indent=0)
