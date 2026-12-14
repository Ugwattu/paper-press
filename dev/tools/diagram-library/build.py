"""Generate the topic diagram library: figures/lib-<id>.svg + diagram-library/library.json + gallery.
Run from repo root:  python3 tools/diagram-library/build.py"""
import sys,os,json,re
here=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,here)
import physics,chem,chem2,bio,comp,maths
ROOT=os.path.abspath(os.path.join(here,'..','..'))
def all_items():
    items=physics.build()+chem.build()+chem2.build()+bio.build()+comp.build()+maths.build()
    seen=set()
    for it in items:
        assert it['id'] not in seen,it['id'];seen.add(it['id'])
        assert '<script' not in it['svg'] and 'http://' not in it['svg'].replace('http://www.w3.org/2000/svg','')
    return items
if __name__=='__main__':
    items=all_items();os.makedirs(ROOT+'/figures',exist_ok=True)
    for f in os.listdir(ROOT+'/figures'):
        if f.startswith('lib-') or f.startswith('topic-'): os.remove(os.path.join(ROOT,'figures',f))
    lib=[]
    for it in items:
        fn=f"lib-{it['subject']}-{it['id']}.svg";open(f"{ROOT}/figures/{fn}",'w',encoding='utf-8').write(it['svg'])
        lib.append(dict(id=it['id'],file=fn,title=it['title'],subject=it['subject'],variant=it['mode'],alt=it['alt'],keywords=it['kw']))
    os.makedirs(ROOT+'/diagram-library',exist_ok=True)
    json.dump(lib,open(ROOT+'/diagram-library/library.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
    print(len(lib),'diagrams written')
