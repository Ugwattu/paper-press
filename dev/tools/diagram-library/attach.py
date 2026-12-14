"""Attach library diagrams to questions by topic. Run from repo root after build.py.
 - removes the old generic 'topic-*.svg' figures (they did not match their topics)
 - keeps the hand-made question-specific figures (m*/p* files)
 - a library diagram is attached only if the question names the diagram's topic AND
   (MCQ: refers to a figure/diagram; short/long: mentions a visual cue)
 - 'draw / sketch / construct / give the symbol' questions get NO figure (it would give the answer away);
   they are listed in question-bank-reports/diagram-library-answer-reference.csv
 - 'label / identify the parts' questions get the LETTERED (unlabelled) variant where one exists
Set ATTACH_DRAW=True below to attach the labelled diagram to draw-type questions as well."""
import json,glob,re,os,csv,collections
ATTACH_DRAW=False
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
lib={d['id']:d for d in json.load(open(ROOT+'/diagram-library/library.json',encoding='utf-8'))}
def rx(*p): return re.compile('|'.join(p),re.I)
CUE=rx(r'\b(diagram|figure|graph|circuit|curve|sketch|draw|label|waveform|phasor|profile|illustrat\w*|symbols?|structure|labelled|labeled|define|explain|describe|what is|what are|purpose)\b')
SPECIFIC=rx(r'\b(shown|given (below|above)|following (diagram|figure|graph|circuit|curve)|in the (diagram|figure|graph|circuit)|adjacent|refer to|above|below)\b',r'\b(from|at|point|region|portion|section|part|step|structures?)s? [A-G]\b( to [A-G]\b)?',r'\bidentify the following\b',r'\b(in|of) the [^.?]{0,25}example\b',r'\bA to G\b',r'\bmarked\b')
REFERS=rx(r'\b(shown|given (below|above)|following (diagram|figure|graph|circuit|curve)|in the (diagram|figure|graph|circuit)|diagram (shows|below|above)|figure (shows|below|above)|refer to)\b')
PROD=rx(r'\b(draw|sketch|construct|plot|design|create|prepare|make|build|represent)\b[^.?]{0,70}\b(diagram|sketch|graph|chart|circuit|flow ?chart|profile|curve|model|symbol)',
        r'\b(with|using|by)\b( the help of)?( a| an)?( neat| labelled| labeled| simple| well| clear)* (diagram|sketch|figure)',
        r'\b(labelled|labeled|neat) (diagram|sketch)',r'\b(draw|sketch)\b',r'\b(give|write|state|show)\b[^.?]{0,40}\bsymbols?\b',r'\bdiagram of\b')
LABEL=rx(r'\blabel\b',r'\bidentify the (diagram|structures?|parts?)',r'\bname the parts\b',r'\bmarked (as )?[a-g]\b',r'\bparts? (marked|labelled|shown)\b')
#            diagram id -> (subject, regex on question stem)
NEGALL=rx(r'amphibian|\bfrog\b|\bfish\b|reptile|insect|earthworm|white matter|grey matter|gray matter|radiation|asphyxiant|\breflux\b')
S={
'impedance-triangle':('physics',rx(r'impedance triangle',r'\brlc\b',r'\blcr\b',r'(rl|rc|lcr|rlc)[- ]series',r'series (rl|rc|lcr|rlc)'),rx(r'parallel|power|dissipat')),
'ac-phasors-r-c-l':('physics',rx(r'phasor',r'(current|voltage) (leads|lags)'),rx(r'rectif')),
'rc-charge-discharge':('physics',rx(r'charging and discharging',r'time constant',r'\brc circuit'),rx(r'phase|impedance|\bac\b|series rc|rc series|rc-series')),
'series-circuit':('physics',rx(r'resistors? (connected )?in series',r'series (circuit|combination|connection)'),rx(r'capacit|induct|\brc\b|\brl\b|\brlc\b|\blcr\b|parallel')),
'parallel-circuit':('physics',rx(r'resistors? (connected )?in parallel',r'parallel (circuit|combination|connection)'),rx(r'capacit|induct|\brc\b|\brl\b|\brlc\b|\blcr\b|series')),
'potential-divider':('physics',rx(r'potential divider',r'voltage divider'),None),
'ac-waveform':('physics',rx(r'sinusoidal',r'\brms\b',r'alternating (voltage|current|emf)',r'peak value'),rx(r'rectif|phasor|direct current|magnet|domestic|frequency in')),
'half-wave-rectifier':('physics',rx(r'half[- ]wave rectifi\w+'),None),
'logic-gate-symbols':('physics',rx(r'logic gates?',r'\b(and|or|not|nand|nor|xor) gate'),None),
'free-body-diagram':('physics',rx(r'free[- ]body'),None),
'bar-magnet-field':('physics',rx(r'bar magnet',r'magnetic field lines',r'lines of force'),rx(r'compass|two bar|poles? of|stored')),
'charged-particle-in-magnetic-field':('physics',rx(r'(charged particle|moving charge|electron|proton)[^.?]{0,60}(magnetic field)[^.?]{0,60}(circular|path|radius)'),None),
'electric-field-opposite-charges':('physics',rx(r'electric field lines',r'field lines[^.?]{0,40}charges'),None),
'reflection-of-light':('physics',rx(r'law of reflection',r'reflection of light'),rx(r'image')),
'convex-lens-ray-diagram':('physics',rx(r'convex lens',r'converging lens'),rx(r'concave|diverging|difference|principal focus')),
'transverse-wave':('physics',rx(r'transverse wave'),None),
'wheatstone-bridge':('physics',rx(r'wheatstone'),rx(r'switch|galvanometer reading')),
'maxwell-boltzmann-distribution':('chemistry',rx(r'maxwell',r'boltzmann',r'distribution of (molecular )?(energies|speeds|kinetic)'),None),
'daniell-cell':('chemistry',rx(r'daniell',r'galvanic cell',r'(?<!photo)voltaic cell',r'salt bridge',r'zinc[- ]copper (cell|galvanic)'),None),
'electrolytic-cell':('chemistry',rx(r'electrolytic cell',r'electrolysis process',r'(construction|working|apparatus|set-?up)[^.?]{0,40}electrolysis',r'electrolysis[^.?]{0,40}(construction|working|apparatus|set-?up)'),rx(r'calculat|formula|mass of|amount of|charge passed|faraday')),
'simple-distillation-apparatus':('chemistry',rx(r'(simple )?distillation'),rx(r'fractional|reflux')),
's-and-p-orbital-shapes':('chemistry',rx(r'shapes? of (s|p|atomic)? ?orbitals?',r'dumbbell'),None),
'hazard-warning-symbols':('chemistry',rx(r'hazard (symbols?|signs?|warning)',r'warning (signs?|symbols?)'),None),
'bohr-atom-model':('chemistry',rx(r'\bbohr\b'),rx(r'postulate')),
'molecular-orbital-diagram-h2':('chemistry',rx(r'molecular orbital (diagram|theory)',r'bonding and anti-?bonding',r'\bmo diagram'),rx(r'oxygen|nitrogen|\bO2\b|\bN2\b')),
'heating-curve':('chemistry',rx(r'heating curve',r'cooling curve'),None),
'charles-law-graph':('chemistry',rx(r"charles'? ?s? law",r'absolute zero'),None),
'energy-profile':('chemistry',rx(r'energy (profile|level) diagram',r'reaction profile',r'enthalpy (profile|diagram)',r'energy profile'),None),
'neuron':('biology',rx(r'\bneurons?\b',r'nerve cell'),rx(r'types?\b')),
'mitochondrion':('biology',rx(r'mitochondri\w+'),None),
'animal-cell':('biology',rx(r'animal cell'),None),
'plant-cell':('biology',rx(r'plant cell'),rx(r'golgi|additional substances')),
'heart':('biology',rx(r'\b(human )?heart\b[^.?]{0,60}(chambers?|structure|atrium|atria|ventricle|valve|walls?)',r'(chambers?|structure|atrium|ventricle)[^.?]{0,40}\bheart\b'),None),
'action-potential':('biology',rx(r'action potential',r'hyperpolari[sz]ation',r'depolari[sz]ation'),None),
'use-case-online-banking':('computer',rx(r'use[- ]case diagram',r'identifying use cases',r'use cases? (in|of|for) (a )?(software )?system'),rx(r'business|\bai\b|predictive')),
'sequence-food-delivery':('computer',rx(r'sequence diagram'),None),
'waterfall-model':('computer',rx(r'waterfall'),None),
'flowchart-symbols':('computer',rx(r'flow ?chart symbols?',r'symbols? (used )?(in|of|for) (a )?flow ?chart',r'(diamond|oval|parallelogram|rectangle) symbol'),None),
'activity-diagram':('computer',rx(r'activity diagram'),None),
'stack-and-queue':('computer',rx(r'\bstack\b[^.?]{0,80}\bqueue\b',r'\bqueue\b[^.?]{0,80}\bstack\b',r'\blifo\b',r'\bfifo\b'),None),
'binary-tree':('computer',rx(r'binary tree',r'tree data structure'),None),
'venn-two-sets':('maths',rx(r'venn diagram'),None),
'venn-three-sets':('maths',rx(r'venn diagram[^.?]{0,80}three sets',r'three sets[^.?]{0,80}venn'),None),
'argand-diagram':('maths',rx(r'argand'),None),
'inscribed-angle-theorem':('maths',rx(r'angle at the cent(re|er)',r'inscribed angle',r'angle in a semi-?circle'),None),
'right-triangle-trigonometry':('maths',rx(r'trigonometric ratios? (of|in) (a )?right'),None),
'circle-parts':('maths',rx(r'parts of a circle'),None),
}
NEED={'neuron':rx(r'structure|parts?|components?|diagram|dendrite|axon|myelin|cell body|nissl'),
 'mitochondrion':rx(r'structure|parts?|membrane|cristae|matrix|diagram|outside inward'),
 'animal-cell':rx(r'structure|parts?|organelles?|diagram|components?|centrioles?|lysosomes?'),
 'plant-cell':rx(r'structure|parts?|organelles?|diagram|components?|cell wall|vacuole|chloroplast'),
 'heart':rx(r'structure|chambers?|parts?|valves?|walls?(?! layers)|flow of blood|diagram'),
 'molecular-orbital-diagram-h2':rx(r'diagram|hydrogen|h₂|\bh2\b'),
 'electric-field-opposite-charges':rx(r'origin|end point|terminat|start|begin|pattern|direction'),
 'impedance-triangle':rx(r'impedance|phase angle|phase (difference|relationship)|triangle|phasor'),
 'reflection-of-light':rx(r'reflection|law|normal|angle of')}
def pick(did,text,subject,variant):
    if did=='energy-profile':
        t=text.lower()
        if 'catalyst' in t: return 'catalyst-energy-profile'
        if re.search(r'intermediate|two[- ]step|rate[- ]determining',t): return 'two-step-energy-profile'
        e,n='exothermic' in t,'endothermic' in t
        if n and not e: return 'endothermic-energy-profile'
        if e and not n: return 'exothermic-energy-profile'
        return None
    if did=='venn-two-sets' and re.search(r'three sets|\bA ?∩ ?B ?∩ ?C|a, b and c',text,re.I): return 'venn-three-sets'
    return did
def variant_of(did,label):
    if label:
        for suff in ('lettered',):
            if f'{did}-lettered' in lib: return f'{did}-lettered'
        return None
    return f'{did}-labelled' if f'{did}-labelled' in lib else did
def run(write=True):
    attached=[];ref=[];stripped=[];cnt=collections.Counter()
    for f in sorted(glob.glob(ROOT+'/banks/[0-9]*.json')):
        d=json.load(open(f,encoding='utf-8'));subj=d.get('subjectId') or os.path.basename(f).split('-',1)[1].replace('.json','')
        changed=False
        for ch in d['chapters']:
            for typ in ('mcq','short','long'):
                for q in ch.get(typ,[]):
                    if str(q.get('figure','')).startswith('topic-'):
                        stripped.append((os.path.basename(f),q['id'],typ,q['figure'],q['question'][:100].replace('\n',' ')))
                        del q['figure'];q.pop('figureAlt',None);changed=True
                    if q.get('figure'): continue
                    text=q.get('question','')
                    if not CUE.search(text): continue
                    if NEGALL.search(text): continue
                    isprod=bool(PROD.search(text));spec=bool(SPECIFIC.search(text))
                    for did,(sb,r,neg) in S.items():
                        if sb!=subj or not r.search(text) or (neg and neg.search(text)) or (did in NEED and not NEED[did].search(text)): continue
                        real=pick(did,text,subj,None)
                        if not real: continue
                        if isprod:
                            if not ATTACH_DRAW: ref.append((os.path.basename(f),q['id'],typ,real,text[:110].replace('\n',' '))); break
                        elif spec or typ=='mcq': break          # refers to a specific figure we do not have / MCQ stems stay clean
                        v=f'{real}-labelled' if f'{real}-labelled' in lib else real
                        if v not in lib: break
                        q['figure']=lib[v]['file'];q['figureAlt']=lib[v]['alt'];changed=True
                        attached.append((os.path.basename(f),q['id'],typ,v,text[:110].replace('\n',' ')));cnt[v]+=1;break
        if write and changed: json.dump(d,open(f,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
    return attached,ref,stripped,cnt
if __name__=='__main__':
    a,r,s,c=run(write='--dry' not in os.sys.argv)
    print('attached',len(a),'answer-reference only',len(r),'old generic figures removed',len(s))
    for k,v in c.most_common(): print(' ',k,v)
    os.makedirs(ROOT+'/question-bank-reports',exist_ok=True)
    def dump(name,rows,head):
        with open(ROOT+'/question-bank-reports/'+name,'w',newline='',encoding='utf-8-sig') as fh:
            w=csv.writer(fh);w.writerow(head);w.writerows(rows)
    dump('diagram-library-attached.csv',a,['bank','questionId','type','diagram','question'])
    dump('diagram-library-answer-reference.csv',r,['bank','questionId','type','diagram_for_answer_key','question'])
    A={x[1] for x in a};Rf={x[1]:x[3] for x in r}
    rows=[]
    for b,qid,t,fg,txt in s:
        if qid in A: st='replaced by an accurate library diagram'
        elif qid in Rf: st='asks the student to draw/label - library answer diagram: '+Rf[qid]
        elif SPECIFIC.search(txt) or REFERS.search(txt): st='needs the ORIGINAL textbook figure (question refers to a specific figure)'
        else: st='no figure needed / no matching library diagram'
        rows.append((b,qid,t,fg,st,txt))
    dump('diagram-removed-generic-figures.csv',rows,['bank','questionId','type','removed_generic_figure','status','question'])
