import json,csv,os,re,math,hashlib,html,collections
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPORT=os.path.join(ROOT,'question-bank-reports','diagram-request-list-detailed.csv')
FIG=os.path.join(ROOT,'figures')
rows=list(csv.DictReader(open(REPORT,encoding='utf-8-sig')))
banks={}
for p in sorted(os.listdir(os.path.join(ROOT,'banks'))):
 if p.endswith('.json'):
  d=json.load(open(os.path.join(ROOT,'banks',p),encoding='utf-8'));
  if 'courseId' in d:banks[d['courseId']]=d

def norm(s):return re.sub(r'[^a-z0-9]+',' ',(s or '').lower()).strip()
def category(row):
 s=row['subject'].lower(); txt=norm(row['topic']+' '+row['chapterName']+' '+row['questionText']); topic=norm(row['topic']); chapter=norm(row['chapterName']); stem=norm(row['questionText'])
 if s=='maths':
  if any(k in txt for k in ['circle','chord','arc','tangent']):return 'circle'
  if 'venn diagram' in stem or ('sets and functions' in chapter and any(k in stem for k in ['set','union','intersection','de morgan'])):return 'venn'
  if any(k in chapter for k in ['graphical representation of function','graph of function','coordinate geometry','analytical geometry','conics']) or any(k in topic for k in ['graph','coordinate','conic']):return 'graph'
  if any(k in txt for k in ['matrix','determinant']):return 'matrix'
  if any(k in chapter for k in ['trigonometry','similar figures','similar triangles','geometry']) or any(k in txt for k in ['bearing','prism','pyramid','cuboid','triangle']):return 'geometry'
  if any(k in txt for k in ['probability','information handling','statistic']):return 'chart'
  if 'function' in txt:return 'function'
  return 'math-concept'
 if s=='physics':
  if any(k in topic+' '+chapter for k in ['magnet','magnetic','electromagnetic induction']) or 'charged particle in a magnetic field' in stem:return 'magnet'
  if any(k in topic+' '+chapter for k in ['alternating current','ac circuit','capacitor','inductor','impedance','rectification','phase']):return 'ac'
  if any(k in topic+' '+chapter for k in ['circuit','resist','electricity','potential divider','current','electrostatic','electromotive','cell']):return 'circuit'
  if any(k in topic+' '+chapter for k in ['force','equilibrium','torque','turning','moment','free body','stability','tension']):return 'forces'
  if any(k in topic+' '+chapter for k in ['light','reflection','refraction','lens','mirror','optics']):return 'optics'
  if any(k in topic+' '+chapter for k in ['wave','sound','resonance','simple harmonic','oscillation']):return 'wave'
  if any(k in topic+' '+chapter for k in ['motion','kinematic','distance','displacement','velocity','acceleration','graph']):return 'motion'
  return 'physics-concept'
 if s=='biology':
  if any(k in txt for k in ['cell','organelle']):return 'cell'
  if any(k in txt for k in ['heart','blood','circulat']):return 'heart'
  if any(k in txt for k in ['kidney','urinary','nephron']):return 'kidney'
  if any(k in txt for k in ['neuron','nervous','spinal','coordination']):return 'neuron'
  if any(k in txt for k in ['gene','genetic','inherit','mendel','biotechnology','dna']):return 'genetics'
  if any(k in txt for k in ['respir','lung']):return 'lungs'
  if any(k in txt for k in ['digest']):return 'digestive'
  if any(k in txt for k in ['plant','photosynthesis','flower']):return 'plant'
  return 'bio-concept'
 if s=='chemistry':
  if any(k in txt for k in ['energy profile','enthalpy','energetic','exotherm','endotherm','reaction progress','transition state','free energy']):return 'energy'
  if any(k in txt for k in ['hazard sign','hazards signs','fire extinguisher','chemical hazard','laboratory safety','lab safety','ppe']):return 'lab'
  if any(k in txt for k in ['atom','orbital','electron','atomic structure']):return 'atom'
  if any(k in txt for k in ['bond','molecular','covalent','ionic','molecule']):return 'bonding'
  if any(k in txt for k in ['electrochem','electroly','daniel','galvanic','cell']):return 'electrochem'
  if any(k in txt for k in ['gas law','phase','matter','heating curve']):return 'phases'
  if any(k in chapter for k in ['laboratory','practical skills']):return 'lab'
  return 'chem-concept'
 if s=='computer':
  if any(k in txt for k in ['life cycle','data science','data lifecycle']):return 'dataflow'
  if any(k in txt for k in ['software development','project planning','sdlc']):return 'sdlc'
  if any(k in txt for k in ['flowchart','algorithm','program']):return 'flowchart'
  if any(k in txt for k in ['web','html','javascript','css']):return 'web'
  return 'computer-concept'
 return 'generic'

# SVG helper primitives; all figures are original, offline-safe, vector artwork.
def esc(x):return html.escape(str(x),quote=True)
def base(title,subtitle,content,caption='Conceptual schematic; not to scale'):
 title=esc(title[:95]);subtitle=esc(subtitle[:115]);caption=esc(caption)
 return f'''<svg xmlns="http://www.w3.org/2000/svg" width="960" height="560" viewBox="0 0 960 560"><rect width="960" height="560" rx="18" fill="#fff"/><rect x="16" y="16" width="928" height="528" rx="14" fill="none" stroke="#374151" stroke-width="2.5"/><text x="480" y="54" text-anchor="middle" font-family="Arial,sans-serif" font-size="26" font-weight="700" fill="#111827">{title}</text><text x="480" y="83" text-anchor="middle" font-family="Arial,sans-serif" font-size="17" fill="#4b5563">{subtitle}</text>{content}<line x1="44" y1="500" x2="916" y2="500" stroke="#d1d5db"/><text x="480" y="527" text-anchor="middle" font-family="Arial,sans-serif" font-size="14" fill="#6b7280">{caption} · Paper Press topic diagram</text></svg>'''
def line(x1,y1,x2,y2,c='#374151',w=4,dash=''):
 return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{c}" stroke-width="{w}" stroke-linecap="round" {f"stroke-dasharray={dash}" if dash else ""}/>'
def text(x,y,t,size=20,c='#111827',weight='normal',anchor='middle'):
 return f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-family="Arial,sans-serif" font-size="{size}" font-weight="{weight}" fill="{c}">{esc(t)}</text>'
def circle(x,y,r,fill='#eef2ff',stroke='#374151',w=3):return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{w}"/>'
def rect(x,y,w,h,fill='#f3f4f6',stroke='#374151',sw=3,rx=10):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
def arrow(x1,y1,x2,y2,c='#2563eb',w=4):
 ang=math.atan2(y2-y1,x2-x1); a1=ang+2.6;a2=ang-2.6
 p1=(x2+14*math.cos(a1),y2+14*math.sin(a1));p2=(x2+14*math.cos(a2),y2+14*math.sin(a2))
 return line(x1,y1,x2,y2,c,w)+f'<polygon points="{x2},{y2} {p1[0]:.1f},{p1[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}" fill="{c}"/>'
def axes(x=170,y=410,w=600,h=270):
 s=line(x,y,x+w,y,'#111827',3)+line(x,y,x,y-h,'#111827',3)
 s+=arrow(x+w-20,y,x+w,y,'#111827',3)+arrow(x,y-h+20,x,y-h,'#111827',3)
 return s

def draw(cat,title,topic,chapter):
 sub=topic or chapter
 if cat=='circle':
  cx,cy,r=480,290,170; a=-35*math.pi/180;b=130*math.pi/180
  A=(cx+r*math.cos(a),cy+r*math.sin(a));B=(cx+r*math.cos(b),cy+r*math.sin(b));O=(cx,cy)
  content=circle(cx,cy,r,'#f8fafc')+line(cx,cy,A[0],A[1],'#2563eb',4)+line(cx,cy,B[0],B[1],'#2563eb',4)+line(A[0],A[1],B[0],B[1],'#b91c1c',4)+circle(*O,6,'#111827','#111827')+circle(*A,7,'#dc2626','#dc2626')+circle(*B,7,'#dc2626','#dc2626')+text(cx+20,cy+25,'O',20,anchor='start')+text(A[0]+18,A[1]-12,'A',22,'#b91c1c',anchor='start')+text(B[0]-20,B[1]+28,'B',22,'#b91c1c')+text(cx+100,cy-95,'radius',17,'#2563eb')+text(cx-10,cy+195,'Chord / arc / central angle',18)
 elif cat=='venn':
  content=rect(145,160,670,280,'#f9fafb','#6b7280',2,8)+text(185,190,'Universal set U',18,anchor='start')+circle(405,300,120,'#dbeafe','#1d4ed8',3)+circle(555,300,120,'#fce7f3','#be185d',3)+text(360,260,'A',26,'#1d4ed8')+text(600,260,'B',26,'#be185d')+text(480,310,'A ∩ B',18)+text(325,380,'A − B',18)+text(650,380,'B − A',18)+text(480,430,'Overlap represents elements common to both sets',16)
 elif cat=='geometry':
  content=line(230,390,700,390,'#374151',4)+line(480,390,480,180,'#2563eb',4)+line(230,390,480,180,'#374151',4)+line(700,390,480,180,'#374151',4)+line(480,390,700,390,'#374151',4)+circle(480,390,6,'#111827')+text(215,410,'A',22)+text(710,410,'B',22)+text(480,160,'C',22)+text(500,420,'base',18)+text(300,300,'side',18,'#2563eb')+text(620,300,'side',18,'#2563eb')+text(480,470,'Triangle / geometric construction',18)
 elif cat=='graph':
  content=axes(170,410,620,280)+line(190,390,350,300,'#2563eb',4)+line(350,300,480,270,'#2563eb',4)+line(480,270,760,130,'#2563eb',4)+text(800,415,'x',20)+text(150,125,'y',20)+text(470,455,'Coordinate plane / graph',18)
 elif cat=='function':
  content=rect(190,190,200,230,'#dbeafe','#1d4ed8',3,8)+rect(570,190,200,230,'#dcfce7','#15803d',3,8)+text(290,225,'Domain X',22,'#1d4ed8')+text(670,225,'Codomain Y',22,'#15803d')+circle(270,280,12,'#2563eb','#2563eb')+circle(270,340,12,'#2563eb','#2563eb')+circle(270,390,12,'#2563eb','#2563eb')+circle(670,280,12,'#16a34a','#16a34a')+circle(670,340,12,'#16a34a','#16a34a')+circle(670,390,12,'#16a34a','#16a34a')+arrow(285,280,655,280,'#7c3aed',3)+arrow(285,340,655,390,'#7c3aed',3)+arrow(285,390,655,340,'#7c3aed',3)+text(480,455,'Function mapping: each input has exactly one output',18)
 elif cat=='matrix':
  content=rect(350,180,260,220,'#eff6ff','#1d4ed8',3,2)+line(435,180,435,400,'#1d4ed8',2)+line(525,180,525,400,'#1d4ed8',2)+line(350,253,610,253,'#1d4ed8',2)+line(350,326,610,326,'#1d4ed8',2)+text(390,225,'a',32)+text(480,225,'b',32)+text(570,225,'c',32)+text(390,295,'d',32)+text(480,295,'e',32)+text(570,295,'f',32)+text(390,370,'g',32)+text(480,370,'h',32)+text(570,370,'i',32)+text(480,450,'Matrix representation',18)
 elif cat=='chart':
  content=axes(190,410,600,260)+rect(270,300,75,110,'#bfdbfe','#1d4ed8',2,2)+rect(400,230,75,180,'#bfdbfe','#1d4ed8',2,2)+rect(530,170,75,240,'#bfdbfe','#1d4ed8',2,2)+rect(660,270,75,140,'#bfdbfe','#1d4ed8',2,2)+text(310,440,'A',18)+text(440,440,'B',18)+text(570,440,'C',18)+text(700,440,'D',18)+text(480,460,'Data / frequency visualization',18)
 elif cat=='ac':
  content=axes(150,390,660,270)+f'<path d="M170 270 Q230 150 290 270 T410 270 T530 270 T650 270 T770 270" fill="none" stroke="#2563eb" stroke-width="4"/>'+line(170,270,770,270,'#9ca3af',2,'8 8')+text(800,400,'t',18)+text(180,180,'V or I',18,anchor='start')+text(480,455,'Sinusoidal AC waveform',18)
 elif cat=='circuit':
  content=line(260,200,700,200)+line(700,200,700,400)+line(700,400,260,400)+line(260,400,260,200)+rect(440,185,90,30,'#fef3c7','#b45309',3,4)+text(485,176,'R',20)+rect(245,270,30,70,'#dcfce7','#15803d',3,5)+text(290,310,'Source',18,anchor='start')+line(520,200,620,200)+circle(620,200,6,'#111827')+text(480,455,'Simple closed electric circuit',18)+text(260,180,'+',18,'#15803d')+text(260,425,'−',18,'#15803d')
 elif cat=='wave':
  content=axes(170,390,620,270)+f'<path d="M180 280 C230 160 280 160 330 280 S430 400 480 280 S580 160 630 280 S730 400 780 280" fill="none" stroke="#2563eb" stroke-width="5"/>'+line(480,390,480,180,'#9ca3af',2,'7 6')+text(800,400,'t',18)+text(185,175,'Amplitude',18,anchor='start')+text(480,455,'Wave: amplitude, wavelength, period',18)
 elif cat=='magnet':
  content=rect(390,205,180,90,'#fee2e2','#b91c1c',3,8)+text(435,260,'N',38,'#b91c1c')+text(525,260,'S',38,'#1d4ed8')+f'<path d="M340 250 C340 80 620 80 620 250 M340 250 C340 430 620 430 620 250" fill="none" stroke="#2563eb" stroke-width="3" stroke-dasharray="8 7"/>'+arrow(450,100,500,100,'#2563eb',3)+text(480,455,'Magnetic field lines (schematic)',18)
 elif cat=='optics':
  content=line(220,320,760,320,'#111827',3)+line(480,180,480,440,'#16a34a',4)+line(220,320,480,220,'#2563eb',4)+line(480,220,700,320,'#2563eb',4)+line(220,320,480,320,'#b91c1c',3)+line(480,320,700,320,'#b91c1c',3,'8 6')+text(250,295,'incident',18,'#2563eb')+text(600,295,'reflected',18,'#2563eb')+text(500,200,'Normal',18,'#16a34a',anchor='start')+text(480,455,'Ray diagram: incident, normal, reflected',18)
 elif cat=='forces':
  content=rect(420,285,120,100,'#fef3c7','#b45309',3,8)+arrow(480,285,480,160,'#dc2626',4)+arrow(420,335,270,335,'#2563eb',4)+arrow(510,335,690,335,'#16a34a',4)+arrow(480,385,480,470,'#7c3aed',4)+text(510,155,'Weight',20,'#dc2626',anchor='start')+text(260,315,'F₁',20,'#2563eb')+text(700,315,'F₂',20,'#16a34a')+text(510,475,'Normal force',18,'#7c3aed',anchor='start')+text(480,455,'Free-body force vectors',18)
 elif cat=='motion':
  content=axes(170,410,620,270)+line(190,390,360,330,'#2563eb',4)+line(360,330,500,230,'#2563eb',4)+line(500,230,760,170,'#2563eb',4)+text(800,415,'t',18)+text(180,140,'s or v',18,anchor='start')+text(480,455,'Motion graph: slope indicates rate of change',18)
 elif cat=='cell':
  content=f'<ellipse cx="480" cy="300" rx="260" ry="145" fill="#dcfce7" stroke="#15803d" stroke-width="4"/><ellipse cx="480" cy="300" rx="90" ry="65" fill="#ddd6fe" stroke="#6d28d9" stroke-width="3"/>'+circle(330,255,27,'#fef3c7','#b45309',2)+circle(590,340,30,'#fee2e2','#b91c1c',2)+circle(630,260,20,'#dbeafe','#1d4ed8',2)+circle(375,365,16,'#fde68a','#b45309',2)+text(480,305,'Nucleus',18,'#6d28d9')+text(250,180,'Cell membrane',18,'#15803d')+text(650,390,'Organelle',17,'#b91c1c')+text(480,455,'Cell overview (schematic)',18)
 elif cat=='heart':
  content=f'<path d="M480 220 C420 150 320 190 340 285 C360 360 480 420 480 420 C480 420 600 360 620 285 C640 190 540 150 480 220Z" fill="#fee2e2" stroke="#b91c1c" stroke-width="4"/><path d="M480 220 C480 270 470 320 480 420 M390 230 C420 250 435 285 435 330 M570 230 C540 250 525 285 525 330" fill="none" stroke="#7f1d1d" stroke-width="3"/><path d="M420 190 L400 125 M540 190 L560 125" stroke="#b91c1c" stroke-width="14" stroke-linecap="round"/><text x="350" y="300" font-family="Arial" font-size="18" fill="#7f1d1d">Right</text><text x="600" y="300" font-family="Arial" font-size="18" fill="#7f1d1d">Left</text>'+text(480,455,'Heart chambers and blood-flow pathway',18)
 elif cat=='kidney':
  content=f'<path d="M440 170 C320 130 300 260 350 360 C390 420 455 390 455 330 C450 280 490 245 440 170Z" fill="#fee2e2" stroke="#b91c1c" stroke-width="4"/><path d="M520 170 C640 130 660 260 610 360 C570 420 505 390 505 330 C510 280 470 245 520 170Z" fill="#fee2e2" stroke="#b91c1c" stroke-width="4"/><path d="M440 310 L460 390 L480 440 M520 310 L500 390 L480 440" fill="none" stroke="#d97706" stroke-width="8"/><text x="350" y="260" font-family="Arial" font-size="18">Kidney</text><text x="610" y="260" font-family="Arial" font-size="18">Kidney</text>'+text(480,455,'Kidneys and urinary pathway',18)
 elif cat=='neuron':
  content=f'<circle cx="310" cy="300" r="52" fill="#fef3c7" stroke="#b45309" stroke-width="4"/><path d="M260 275 L200 225 L160 235 M270 300 L190 300 L150 330 M275 330 L210 385 L160 380 M350 300 L690 300" fill="none" stroke="#b45309" stroke-width="5" stroke-linecap="round"/><path d="M430 280 Q460 250 490 280 Q520 250 550 280 Q580 250 610 280" fill="none" stroke="#16a34a" stroke-width="20"/><path d="M430 320 Q460 350 490 320 Q520 350 550 320 Q580 350 610 320" fill="none" stroke="#16a34a" stroke-width="20"/><text x="310" y="305" font-family="Arial" font-size="19">Cell body</text><text x="480" y="240" font-family="Arial" font-size="19">Myelin sheath</text><text x="680" y="340" font-family="Arial" font-size="18">Axon</text>'+text(480,455,'Neuron and signal direction',18)
 elif cat=='genetics':
  content=rect(210,210,150,100,'#dbeafe','#1d4ed8',3,10)+rect(600,210,150,100,'#dcfce7','#15803d',3,10)+text(285,270,'Gene / DNA',22,'#1d4ed8')+text(675,270,'Recipient cell',20,'#15803d')+arrow(360,260,600,260,'#7c3aed',4)+rect(430,230,100,60,'#f3e8ff','#7c3aed',3,8)+text(480,268,'Vector',20,'#7c3aed')+text(480,370,'Transfer → expression → trait',20)+text(480,455,'Genetic information flow',18)
 elif cat=='lungs':
  content=f'<path d="M480 160 L480 245 M480 245 L390 275 M480 245 L570 275" stroke="#b91c1c" stroke-width="12" fill="none"/><path d="M390 275 C320 240 270 300 290 390 C310 450 410 420 420 350Z M570 275 C640 240 690 300 670 390 C650 450 550 420 540 350Z" fill="#fee2e2" stroke="#b91c1c" stroke-width="4"/><text x="350" y="350" font-family="Arial" font-size="18">Lung</text><text x="610" y="350" font-family="Arial" font-size="18">Lung</text>'+text(480,455,'Airway branching and lungs',18)
 elif cat=='digestive':
  content=f'<path d="M420 170 L420 245 Q420 270 460 270 Q540 270 520 350 Q510 400 450 390 Q390 380 400 330" fill="none" stroke="#d97706" stroke-width="24" stroke-linecap="round"/><path d="M430 310 C380 340 400 380 450 390 C500 410 540 370 520 340" fill="none" stroke="#16a34a" stroke-width="18"/><text x="570" y="240" font-family="Arial" font-size="18">Stomach</text>'+text(480,455,'Digestive tract overview',18)
 elif cat=='plant':
  content=line(480,390,480,200,'#15803d',12)+f'<path d="M480 280 Q350 180 300 260 Q380 340 480 280Z M480 320 Q620 200 670 270 Q590 350 480 320Z" fill="#dcfce7" stroke="#15803d" stroke-width="4"/><circle cx="480" cy="180" r="35" fill="#fef3c7" stroke="#d97706" stroke-width="3"/><text x="480" y="455">Plant structure / photosynthesis</text>'
 elif cat=='atom':
  content=circle(480,300,38,'#fca5a5','#b91c1c',3)+f'<ellipse cx="480" cy="300" rx="210" ry="100" fill="none" stroke="#2563eb" stroke-width="3" transform="rotate(25 480 300)"/><ellipse cx="480" cy="300" rx="210" ry="100" fill="none" stroke="#16a34a" stroke-width="3" transform="rotate(-25 480 300)"/><ellipse cx="480" cy="300" rx="210" ry="100" fill="none" stroke="#7c3aed" stroke-width="3" transform="rotate(90 480 300)"/>'+circle(650,335,10,'#2563eb','#2563eb')+circle(300,250,10,'#16a34a','#16a34a')+circle(480,100,10,'#7c3aed','#7c3aed')+text(480,455,'Nucleus and electron probability shells',18)
 elif cat=='energy':
  content=axes(190,410,600,260)+f'<path d="M210 390 Q270 390 340 300 Q430 160 520 200 Q600 230 750 280" fill="none" stroke="#b91c1c" stroke-width="5"/>'+line(340,300,340,410,'#6b7280',2,'6 5')+line(520,200,520,410,'#6b7280',2,'6 5')+text(350,285,'Activation energy',17,'#b91c1c')+text(730,265,'Products',18)+text(240,385,'Reactants',18)+text(480,455,'Energy profile and reaction progress',18)
 elif cat=='bonding':
  content=circle(380,300,55,'#dbeafe','#1d4ed8',3)+circle(580,300,55,'#fee2e2','#b91c1c',3)+circle(480,300,30,'#fef3c7','#b45309',3)+line(435,300,450,300,'#111827',4)+line(510,300,525,300,'#111827',4)+text(380,310,'A',28,'#1d4ed8')+text(580,310,'B',28,'#b91c1c')+text(480,365,'shared / transferred electrons',17)+text(480,455,'Bonding representation (schematic)',18)
 elif cat=='electrochem':
  content=rect(260,190,160,230,'#dbeafe','#1d4ed8',3,8)+rect(540,190,160,230,'#dcfce7','#15803d',3,8)+line(340,190,340,130,'#6b7280',5)+line(620,190,620,130,'#6b7280',5)+line(340,130,620,130,'#111827',4)+rect(450,220,60,170,'#fef3c7','#b45309',3,6)+text(340,240,'Anode',20,'#1d4ed8')+text(620,240,'Cathode',20,'#15803d')+text(480,310,'Salt bridge',17,'#b45309')+arrow(390,130,570,130,'#2563eb',3)+text(480,455,'Electrochemical cell and electron flow',18)
 elif cat=='phases':
  content=axes(190,410,600,260)+f'<path d="M210 390 L310 340 L410 340 L520 220 L620 220 L750 120" fill="none" stroke="#dc2626" stroke-width="5"/>'+line(310,340,410,340,'#6b7280',2,'7 5')+line(620,220,700,220,'#6b7280',2,'7 5')+text(360,320,'Melting',18)+text(660,200,'Boiling',18)+text(480,455,'Heating curve: temperature vs heat supplied',18)
 elif cat=='lab':
  content=rect(360,180,240,230,'#fef3c7','#b45309',3,12)+rect(400,230,160,120,'#fee2e2','#b91c1c',3,5)+text(480,275,'LAB SAFETY',22,'#b91c1c','bold')+text(480,315,'Hazard • PPE • Procedure',17)+circle(280,270,52,'#fee2e2','#b91c1c',3)+text(280,280,'!',42,'#b91c1c','bold')+circle(680,270,52,'#dcfce7','#15803d',3)+text(680,280,'✓',42,'#15803d','bold')+text(480,455,'Hazard recognition and safe practice',18)
 elif cat=='dataflow':
  content=rect(150,220,160,80,'#dbeafe','#1d4ed8',3)+rect(400,220,160,80,'#fef3c7','#b45309',3)+rect(650,220,160,80,'#dcfce7','#15803d',3)+text(230,270,'Collect',22)+text(480,270,'Process',22)+text(730,270,'Analyze',22)+arrow(310,260,400,260)+arrow(560,260,650,260)+arrow(730,300,730,370)+rect(650,370,160,70,'#f3e8ff','#7c3aed',3)+text(730,415,'Communicate',18)+text(480,455,'Data science workflow',18)
 elif cat=='sdlc':
  content=rect(170,220,140,80,'#dbeafe','#1d4ed8',3)+rect(400,220,140,80,'#fef3c7','#b45309',3)+rect(630,220,140,80,'#dcfce7','#15803d',3)+text(240,270,'Plan',22)+text(470,270,'Design',22)+text(700,270,'Build',22)+arrow(310,260,400,260)+arrow(540,260,630,260)+arrow(700,300,700,370)+rect(630,370,140,70,'#f3e8ff','#7c3aed',3)+text(700,415,'Test / Release',18)+text(480,455,'Software development stages',18)
 elif cat=='flowchart':
  content=rect(390,150,180,70,'#dbeafe','#1d4ed8',3,18)+text(480,195,'Start / Input',20)+arrow(480,220,480,260)+f'<polygon points="480,260 590,320 480,380 370,320" fill="#fef3c7" stroke="#b45309" stroke-width="3"/>'+text(480,325,'Decision?',20)+arrow(480,380,480,420)+rect(390,420,180,55,'#dcfce7','#15803d',3,10)+text(480,455,'Action / Output',18)+text(650,330,'Yes / No',17)
 elif cat=='web':
  content=rect(240,170,480,270,'#f9fafb','#374151',3,10)+rect(240,170,480,45,'#dbeafe','#1d4ed8',2,10)+text(480,200,'Browser / page',20)+rect(290,250,180,150,'#dcfce7','#15803d',2,8)+rect(500,250,180,150,'#fef3c7','#b45309',2,8)+text(380,320,'HTML structure',20)+text(590,320,'CSS + JS',20)+arrow(470,325,500,325,'#7c3aed',3)+text(480,455,'Web page structure and behavior',18)
 else:
  content=rect(230,180,500,250,'#f9fafb','#6b7280',3,12)+circle(480,300,80,'#dbeafe','#1d4ed8',3)+text(480,295,'Concept',25,'#1d4ed8','bold')+text(480,340,'Topic relationship',18)+arrow(340,260,400,260)+arrow(560,260,620,260)+text(310,240,'Input',18)+text(650,240,'Output',18)+text(480,455,'Concept model for the chapter topic',18)
 return base(title,sub,content)

# Topic files and metadata
key_to_file={};meta=[];assigned=0;miss=[]
for row in rows:
 course=row['courseId']; bank=banks.get(course)
 if not bank:miss.append(('course',course,row['questionId']));continue
 chapter=next((ch for ch in bank['chapters'] if str(ch['number'])==str(row['chapter'])),None)
 if chapter is None:miss.append(('chapter',course,row['chapter'],row['questionId']));continue
 qid=row['questionId']; qobj=None; qtype=row['questionType'].lower()
 types={'mcq':'mcq','short':'short','long':'long'}
 for t in ['mcq','short','long']:
  for q in chapter.get(t,[]):
   if q.get('id')==qid:qobj=q;break
  if qobj:break
 # For long structured parts, find nested part by id too
 if not qobj:
  for q in chapter.get('long',[]):
   for part in q.get('parts',[]):
    if part.get('id')==qid:qobj=part;break
   if qobj:break
 if not qobj:miss.append(('question',course,row['chapter'],qid));continue
 cat=category(row)
 key=(row['class'],row['subject'],row['chapterName'],row['topic'],cat)
 if key not in key_to_file:
  slug=re.sub(r'[^a-z0-9]+','-',norm(row['class']+'-'+row['subject']+'-'+row['chapterName']+'-'+(row['topic'] or cat)+'-'+cat)).strip('-')[:80]
  fn='topic-'+slug+'.svg'
  key_to_file[key]=fn
  title=f"Class {row['class']} · {row['subject'].title()} · {row['chapterName']}"
  svg=draw(cat,title,row['topic'],row['chapterName'])
  open(os.path.join(FIG,fn),'w',encoding='utf-8').write(svg)
  meta.append({'filename':fn,'class':row['class'],'subject':row['subject'],'chapter':row['chapterName'],'topic':row['topic'],'diagram_type':cat,'source_basis':'Original vector schematic informed by open educational diagram references; not copied. See ONLINE-SOURCES.md.'})
 ref='figures/'+key_to_file[key]
 qobj['figure']=key_to_file[key]
 qobj['figureAlt']=f"{row['chapterName']} — {row['topic'] or cat} diagram; schematic for study and question illustration."
 assigned+=1

for course,b in banks.items():
 with open(os.path.join(ROOT,'banks',course+'.json'),'w',encoding='utf-8') as f:json.dump(b,f,ensure_ascii=False,indent=2);f.write('\n')
# manifest
audit=os.path.join(ROOT,'question-bank-reports','22-topic-diagram-assignment.csv')
with open(audit,'w',newline='',encoding='utf-8') as f:
 w=csv.writer(f);w.writerow(['filename','class','subject','chapter','topic','diagram_type','source_basis']);w.writerows([[m[k] for k in ['filename','class','subject','chapter','topic','diagram_type','source_basis']] for m in meta])
print('questions rows',len(rows),'assigned',assigned,'misses',len(miss),'unique SVGs',len(meta),'miss detail',miss[:20])
print('categories',collections.Counter(m['diagram_type'] for m in meta))
