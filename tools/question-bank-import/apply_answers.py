import sys,json,csv
cid=sys.argv[1]; start=int(sys.argv[2]); s=sys.argv[3].replace(' ','')
rows=[l.rstrip('\n').split('\t') for l in open(f'/home/claude/out/reports/answer-queue/{cid}.tsv',encoding='utf-8')][1:]
m={}
for i,ch in enumerate(s):
    if ch in 'ABCD': m[rows[start-1+i][0]]=ch
b=json.load(open(f'/home/claude/out/banks/{cid}.json'))
n=0
for c in b['chapters']:
    for q in c['mcq']:
        if q['id'] in m and not q.get('answer'): q['answer']=m[q['id']];n+=1
json.dump(b,open(f'/home/claude/out/banks/{cid}.json','w'),ensure_ascii=False,indent=1)
print(cid,'applied',n,'of',len(s),'skipped',len(s)-n)
