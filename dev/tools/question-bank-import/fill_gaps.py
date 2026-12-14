import json,re
RUL={ (10,9):('short long',r'tangent|semicircle|alternate segment|cyclic|secant|point of contact|inscribed angle|angle in a|touch'),
      (10,10):('short',r'construct|circumscribe|incircle|inscribe|draw a circle|draw the circle'),
      (11,3):('short long',r'quadratic|discriminant|nature of the roots|symmetric function|roots of the equation|sum and product of'),
      (12,9):('short',r'inverse trig|sin\s?[-−]1|cos\s?[-−]1|tan\s?[-−]1|sin\^\{?-1|arcsin|arccos|arctan'),
      (9,10):('short long',r'graph of|plot the graph|draw the graph|sketch the graph|graph the|table of values|graph of the'),
      (9,13):('long',r'probabilit|dice|\bdie\b|coin|cards?\b|favourable')}
for (cls,target),(kinds,rx) in RUL.items():
    p=f'/home/claude/out/banks/{cls}-maths.json'; b=json.load(open(p)); by={c['number']:c for c in b['chapters']}
    rg=re.compile(rx,re.I); moved=0
    for kind in kinds.split():
        for n,c in by.items():
            if n==target: continue
            keep=[]
            for q in c[kind]:
                if rg.search(q['question']) and len(by[target][kind])<25 and not (cls==9 and target==10 and n in (6,7,12)):
                    by[target][kind].append(q);moved+=1
                else: keep.append(q)
            c[kind]=keep
    json.dump(b,open(p,'w'),ensure_ascii=False,indent=1)
    print(cls,target,'moved',moved,{k:len(by[target][k]) for k in ('short','long')})
