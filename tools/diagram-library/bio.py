from common import *
import math
def D(id,title,body,alt,kw,w=W,h=H,variant='labelled'): return dict(id=id,title=title,svg=svg(title,body,w,h),alt=alt,kw=kw,subject='biology',mode=variant)
def lab(items,lettered,side_x=None):
    """items: list of (name, (px,py), (tx,ty), anchor). lettered -> letters A.. in order."""
    s=''
    for n,(name,(px,py),(tx,ty),anc) in enumerate(items):
        t=chr(65+n) if lettered else name
        s+=L(px,py,tx,ty,'#6b7280',1.4)+dot(px,py,'#6b7280')+(T(tx+(-6 if anc=='end' else 6 if anc=='start' else 0),ty+5,t,18 if lettered else 14,INK,anc,b=lettered))
    return s
def neuron(lettered):
    b=''
    # dendrites
    for a in (-60,-25,10,45,80):
        t=math.radians(a+180);x2=170+90*math.cos(t);y2=240+90*math.sin(t)
        b+=L(205,240,x2,y2,INK,3)+L(x2,y2,x2+ -28*math.cos(math.radians(a+150)),y2+ -28*math.sin(math.radians(a+150)),INK,2)+L(x2,y2,x2-28*math.cos(math.radians(a+210)),y2-28*math.sin(math.radians(a+210)),INK,2)
    b+=E(230,240,38,34,'#fde68a',INK,3)+C(228,240,13,'#fb923c',INK,2)
    b+=P('M 262,238 L 300,232 L 300,248 L 262,246 Z','#fde68a',INK,2.5)
    b+=L(300,240,640,240,INK,3.5)
    for x in (320,410,500):
        b+=R(x,222,72,36,'#bfdbfe',INK,2.5,14)
    b+=P('M 640,240 L 690,200 M 640,240 L 700,240 M 640,240 L 690,280',s=INK,sw=3)
    for x,y in ((695,198),(706,240),(695,282)): b+=C(x,y,9,'#fca5a5',INK,2.5)
    items=[('Dendrites',(150,170),(110,120),'end'),('Cell body',(215,262),(190,330),'end'),('Nucleus',(228,240),(225,110),'end'),('Axon hillock',(280,240),(310,150),'start'),('Myelin sheath',(446,224),(470,150),'middle'),('Node of Ranvier',(398,240),(400,335),'middle'),('Axon terminals',(704,236),(704,140),'middle')]
    b+=lab(items,lettered)
    return D('neuron-labelled' if not lettered else 'neuron-lettered','Structure of a Motor Neuron' if not lettered else 'Neuron: Identify and Label the Parts (A–G)',b,'A neuron with dendrites, cell body containing a nucleus, axon hillock, long axon wrapped in myelin sheath segments separated by nodes of Ranvier, and axon terminals.' if not lettered else 'Unlabelled neuron with seven parts marked by letters A to G for students to name.',['neuron','nerve cell','myelin','node of ranvier','axon','dendrite','motor neuron','sensory neuron','structure of a neuron'],w=820,variant='lettered' if lettered else 'labelled')
def mito(lettered):
    b=E(400,250,230,130,'#fed7aa',INK,3.5)+E(400,250,210,112,'#fef3c7',INK,2.5)
    # cristae folds
    for x in (260,330,400,470,540):
        up=(x//10)%2==0
        if up: b+=P(f'M {x},138 C {x},190 {x+22},190 {x+22},235 C {x+22},190 {x+44},190 {x+44},138',s=INK,sw=2.3)
        else: b+=P(f'M {x},362 C {x},310 {x+22},310 {x+22},265 C {x+22},310 {x+44},310 {x+44},362',s=INK,sw=2.3)
    b+=P('M 355,250 C 340,225 385,215 400,240 C 415,265 440,262 440,245 C 440,230 420,228 425,240',s=GRN,sw=2.5)
    for x,y in ((320,262),(470,268),(375,282),(505,240)): b+=C(x,y,4,INK,INK,1)
    import math as m
    po=(400+230*m.cos(m.radians(205)),250+130*m.sin(m.radians(205)));pi_=(400+210*m.cos(m.radians(190)),250+112*m.sin(m.radians(190)));ps=(400+220*m.cos(m.radians(160)),250+121*m.sin(m.radians(160)))
    items=[('Outer membrane',po,(150,120),'end'),('Inner membrane',pi_,(150,190),'end'),('Cristae',(282,170),(260,92),'middle'),('Matrix',(430,230),(560,120),'start'),('Intermembrane space',ps,(150,340),'end'),('Mitochondrial DNA',(405,248),(520,425),'middle'),('Ribosomes',(375,282),(290,425),'middle')]
    b+=lab(items,lettered)
    return D('mitochondrion-labelled' if not lettered else 'mitochondrion-lettered','Structure of a Mitochondrion' if not lettered else 'Mitochondrion: Name Structures A–G',b,'Mitochondrion showing outer membrane, inner membrane folded into cristae, matrix, intermembrane space, circular mitochondrial DNA and ribosomes.' if not lettered else 'Unlabelled mitochondrion with seven structures marked by letters A to G.',['mitochondri','cristae','matrix','inner membrane','powerhouse','organelle'],h=470,variant='lettered' if lettered else 'labelled')
def animal_cell(lettered):
    b=E(400,250,255,150,'#fef9c3',INK,3.5)+E(330,235,70,58,'#c4b5fd',INK,3)+C(325,232,20,'#8b5cf6',INK,2)
    for x,y in ((500,170),(520,310),(260,340)): b+=E(x,y,34,18,'#fecaca',INK,2.5,-20)+P(f'M{x-22},{y} q8,-10 12,0 t12,0',s=INK,sw=1.5)
    for k in range(3): b+=P(f'M 450,{255+k*14} q50,-16 100,0',s=INK,sw=2.5)
    for k in range(4): b+=P(f'M 430,{110+k*0} ',s=INK,sw=0)
    for k in range(4): b+=P(f'M 560,{230+k*12} q30,-14 56,0',s=BLUE,sw=2.6)
    for x,y in ((420,330),(445,345),(470,330),(300,340),(380,150),(470,130)): b+=C(x,y,3.5,INK,INK,1)
    b+=C(560,300,14,'#bbf7d0',INK,2.2)+C(300,150,12,'none',INK,2.2)+L(300,138,300,162,INK,1.5)
    items=[('Cell membrane',(609,164),(700,110),'start'),('Nucleus',(330,235),(310,70),'middle'),('Nucleolus',(325,232),(120,235),'end'),('Mitochondrion',(500,170),(540,70),'middle'),('Rough ER',(500,255),(640,335),'start'),('Golgi body',(590,236),(690,250),'start'),('Lysosome',(560,300),(600,405),'middle'),('Centrioles',(300,150),(190,110),'end'),('Ribosomes',(445,345),(380,425),'middle')]
    b+=lab(items,lettered)
    return D('animal-cell-labelled' if not lettered else 'animal-cell-lettered','Animal Cell' if not lettered else 'Animal Cell: Label the Parts',b,'Animal cell showing cell membrane, nucleus with nucleolus, mitochondria, rough endoplasmic reticulum, Golgi body, lysosome, centrioles and ribosomes.' if not lettered else 'Unlabelled animal cell with parts marked by letters.',['animal cell','cell diagram','parts of the cell','cell membrane','nucleus','organelle','eukaryotic cell','structure of a cell','cell structure'],h=470,variant='lettered' if lettered else 'labelled')
def plant_cell(lettered):
    b=R(150,100,500,300,'#dcfce7','#166534',6,28)+R(160,110,480,280,'#f0fdf4',INK,2.5,22)
    b+=R(300,150,260,190,'#bfdbfe',INK,2.5,40)+E(235,230,36,30,'#c4b5fd',INK,3)+C(232,228,11,'#8b5cf6',INK,2)
    for x,y in ((200,340),(250,125+10),(600,160),(605,330),(430,365)): b+=E(x,y,26,14,'#86efac',INK,2.3,-15)
    b+=E(215,150,16,9,'#fecaca',INK,2.2,20)
    items=[('Cell wall',(150,250),(125,330),'end'),('Cell membrane',(160,300),(125,380),'end'),('Nucleus',(235,230),(110,200),'end'),('Large central vacuole',(430,245),(430,432),'middle'),('Chloroplast',(600,162),(690,110),'start'),('Mitochondrion',(215,150),(150,80),'end'),('Cytoplasm',(270,300),(240,432),'middle')]
    b+=lab(items,lettered)
    return D('plant-cell-labelled' if not lettered else 'plant-cell-lettered','Plant Cell' if not lettered else 'Plant Cell: Label the Parts',b,'Plant cell with a rigid cell wall, cell membrane, nucleus, large central vacuole, chloroplasts, mitochondrion and cytoplasm.' if not lettered else 'Unlabelled plant cell with parts marked by letters.',['plant cell','cell wall','chloroplast','vacuole','cell diagram','parts of the cell','structure of a cell'],h=470,variant='lettered' if lettered else 'labelled')
def heart(lettered):
    b=''
    # vessels
    b+=R(318,105,34,95,'#93c5fd',INK,2.5)+P('M 392,200 L 392,150 Q 392,112 428,112 L 450,112',s=INK,sw=0)
    b+=P('M 395,200 L 395,150 Q 395,105 440,105 Q 470,105 470,140',s='#2563eb',sw=22)+P('M 470,140 L 520,118',s='#2563eb',sw=18)
    b+=P('M 455,205 L 455,130 Q 455,70 520,70 Q 585,70 585,150 L 585,215',s='#dc2626',sw=26)
    b+=P('M 535,205 L 560,160 L 640,150',s='#dc2626',sw=14)+P('M 445,240 L 380,170',s='none',sw=0)
    # chambers
    b+=R(300,200,95,85,'#93c5fd',INK,3,18)+R(405,200,110,85,'#fca5a5',INK,3,18)
    b+=P('M300,292 L515,292 Q520,385 410,430 Q305,385 300,292 Z','#fecaca',INK,3.2)+P('M300,292 L405,292 L408,430 Q305,385 300,292 Z','#bfdbfe',INK,3)+L(405,292,408,430,INK,3)
    b+=L(300,287,395,287,INK,2)+L(405,287,515,287,INK,2)
    b+=R(318,105,34,95,'#2563eb',INK,2.5)
    items=[('Vena cava',(335,150),(240,95),'end'),('Right atrium',(345,245),(210,235),'end'),('Right ventricle',(345,350),(215,360),'end'),('Pulmonary artery',(500,125),(620,100),'start'),('Aorta',(585,180),(650,200),'start'),('Left atrium',(460,245),(600,255),'start'),('Left ventricle',(465,350),(600,360),'start')]
    b+=lab(items,lettered)
    b+=T(400,452,'Blue = deoxygenated blood (right side); red = oxygenated blood (left side)',14,GRY)
    return D('heart-labelled' if not lettered else 'heart-lettered','Structure of the Human Heart' if not lettered else 'Human Heart: Label the Parts',b,'Schematic of the human heart in front view with right atrium and ventricle in blue and left atrium and ventricle in red, with vena cava, pulmonary artery and aorta.' if not lettered else 'Unlabelled schematic heart with seven parts marked by letters.',['heart','cardiac','chambers of the heart','atrium','ventricle','blood circulatory','circulatory system','structure of the heart','blood flow'],h=470,variant='lettered' if lettered else 'labelled')
def action_potential():
    ox,oy=110,380;b=A(ox,oy,ox+600,oy,INK,2.2)+A(ox,oy+20,ox,90,INK,2.2)+T(ox+600,oy+24,'Time (ms)',14,a='end')+T(ox+8,86,'Membrane potential (mV)',14,a='start')
    y=lambda mv:300-(mv+70)*1.6   # -70 -> 300 ; +40 -> 124
    pts=[(ox,y(-70)),(ox+80,y(-70)),(ox+100,y(-55)),(ox+130,y(40)),(ox+170,y(-60)),(ox+205,y(-80)),(ox+260,y(-72)),(ox+300,y(-70)),(ox+590,y(-70))]
    d='M'+f'{pts[0][0]},{pts[0][1]} L{pts[1][0]},{pts[1][1]} C{ox+95},{y(-60)} {ox+105},{y(-30)} {ox+130},{y(40)} C{ox+150},{y(40)} {ox+160},{y(-40)} {ox+185},{y(-78)} C{ox+200},{y(-90)} {ox+230},{y(-85)} {ox+260},{y(-72)} L{ox+300},{y(-70)} L{ox+590},{y(-70)}'
    b+=P(d,s=BLUE,sw=3.5)
    for v,t in ((-70,'−70  resting'),(-55,'−55  threshold'),(40,'+40')): b+=L(ox,y(v),ox+590,y(v),GRY,1,'6 4')+T(ox-8,y(v)+5,t,13,a='end')
    b+=T(ox+112,y(40)-12,'1  Depolarisation (Na⁺ in)',13,RED,a='start') if False else ''
    b+=T(ox+150,y(40)-12,'Depolarisation',14,RED,a='end')+T(ox+225,y(40)+20,'Repolarisation',14,GRN,a='start')+T(ox+240,y(-85)+26,'Hyperpolarisation',14,PUR,a='start')+T(ox+440,y(-70)-12,'Resting potential',14,GRY,a='middle')
    return D('action-potential','Action Potential of a Neuron',b,'Graph of membrane potential against time showing resting potential at minus 70 millivolts, threshold at minus 55, rapid depolarisation to plus 40, repolarisation, a hyperpolarisation undershoot and return to resting potential.',['action potential','hyperpolarization','hyperpolarisation','depolarization','depolarisation','repolarization','resting potential','nerve impulse','threshold'],w=800,h=470)
ALL=[lambda:neuron(False),lambda:neuron(True),lambda:mito(False),lambda:mito(True),lambda:animal_cell(False),lambda:animal_cell(True),lambda:plant_cell(False),lambda:plant_cell(True),lambda:heart(False),lambda:heart(True),action_potential]
def build(): return [f() for f in ALL]
