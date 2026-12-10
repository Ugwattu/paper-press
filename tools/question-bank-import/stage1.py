import sys,glob,os,re,json,collections,pickle
sys.path.insert(0,'/home/claude/work')
from convert import *
COURSES=[]
for f in sorted(glob.glob(ROOT+'/*/*mcqs*.txt')):
    base=os.path.basename(f); cls=int(base.split('th')[0]); sub=SUBJ[f.split('/')[-2]]
    COURSES.append((cls,sub,f))
FIG=re.compile(r'\b(figure|fig\.|diagram|shown|given below|below|graph|circuit|sketch|draw|map|table|picture|image|following figure)\b',re.I)
data={}
for cls,sub,f in COURSES:
    bil=cls in (9,10)
    r=load_course(f,bil); data[(cls,sub)]=r
    mc=[q for q in r['mcq'] if not q.get('bad')]
    dupopt=[q for q in mc if len({norm(o[0]) for o in q['opts']})<4]
    emptyo=[q for q in mc if any(not o[0].strip() for o in q['opts'])]
    figq=[q for q in mc if FIG.search(q['en']) and re.search(r'(figure|diagram|shown|graph|circuit|below|picture|image)',q['en'],re.I)]
    noUr=[q for q in mc if bil and not q['ur']]
    print(f'{cls:>2} {sub:9} mcq {len(mc):5} bad {len(r["mcq"])-len(mc):3} dupopt {len(dupopt):3} emptyopt {len(emptyo):3} figmention {len(figq):4} noUrdu {len(noUr):3} | short {len(r["short"]):5} long {len(r["long"]):4} num {len(r["num"]):4}')
pickle.dump(data,open('/home/claude/work/stage1.pkl','wb'))
