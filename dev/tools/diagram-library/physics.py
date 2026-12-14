from common import *
import math
def D(id,title,body,alt,kw,sub=None,w=W,h=H,mode='concept'): return dict(id=id,title=title,svg=svg(title,body,w,h,sub),alt=alt,kw=kw,subject='physics',mode=mode)
def series():
    b=battery(130,240,True,'V')+L(130,195,130,110)+L(130,110,215,110)
    b+=L(215,110,240,110)+L(360,110,390,110)+L(510,110,540,110)+L(660,110,690,110)+res(300,110,70,False,'R₁')+res(450,110,70,False,'R₂')+res(600,110,70,False,'R₃')
    b+=L(690,110,690,370)+L(690,370,130,370)+L(130,370,130,285)
    b+=A(230,150,330,150,BLUE,2)+T(280,172,'I',16,BLUE,i=True)+T(400,420,'Req = R₁ + R₂ + R₃     (same current I through every resistor)',16,GRY)
    return D('series-circuit','Resistors in Series',b,'Circuit with a battery and three resistors R1, R2 and R3 connected one after another in a single loop, with the same current I through each.',['series','resistors in series','combination of resistance','equivalent resistance'])
def parallel():
    b=battery(110,240,True,'V')+L(110,195,110,120)+L(110,120,640,120)+L(110,285,110,360)+L(110,360,640,360)
    for x,l in ((260,'R₁'),(400,'R₂'),(540,'R₃')):
        b+=L(x,120,x,150)+R(x-11,150,22,100,s=INK)+L(x,250,x,360)+dot(x,120)+dot(x,360)+T(x+22,205,l,15,a='start')
    b+=T(400,420,'1/Req = 1/R₁ + 1/R₂ + 1/R₃     (same potential difference V across every branch)',16,GRY)
    return D('parallel-circuit','Resistors in Parallel',b,'Circuit with a battery connected to three resistors R1, R2 and R3 in separate parallel branches, each having the same potential difference.',['parallel','resistors in parallel','combination of resistance','equivalent resistance'])
def divider():
    b=battery(150,240,True,'Vin')+L(150,195,150,90)+L(150,90,420,90)+res(420,160,90,True,'R₁')+dot(420,230)+L(420,230,600,230)+T(612,236,'Vout',16,a='start')
    b+=res(420,300,90,True,'R₂')+L(420,350+0,420,395)+L(420,395,150,395)+L(150,395,150,285)
    b+=T(560,330,'Vout = Vin × R₂ / (R₁ + R₂)',16,PUR,a='middle')
    return D('potential-divider','Potential Divider',b,'Two resistors R1 and R2 in series across a battery; the output voltage Vout is taken across R2.',['potential divider','voltage divider','divider'])
def rc():
    b=battery(110,250,True,'V')+L(110,205,110,110)+L(110,110,150,110)+switch(185,110,'S')+L(230,110,260,110)+res(305,110,60,False,'R')+L(360,110,400,110)+L(400,110,400,215)+cap(400,250,True,'C')+L(400,295,400,380)+L(400,380,110,380)+L(110,380,110,295)
    # curves
    ox,oy=500,360
    b+=AX(ox,oy,270,260,'t','V / Q')
    pts=' L'.join(f'{ox+i*2.4:.1f},{oy-230*(1-math.exp(-i/30)):.1f}' for i in range(0,111))
    b+=P('M'+pts,s=BLUE,sw=3)+L(ox,oy-230,ox+270,oy-230,GRY,1.5,'6 4')+T(ox-8,oy-226,'V₀',14,a='end')
    pts=' L'.join(f'{ox+i*2.4:.1f},{oy-230*math.exp(-i/30):.1f}' for i in range(0,111))
    b+=P('M'+pts,s=RED,sw=3)
    b+=T(740,oy-240,'charging',14,BLUE,a='end')+T(600,oy-80,'discharging',14,RED,a='start')
    b+=L(ox+72,oy,ox+72,oy-145,GRY,1.3,'4 4')+T(ox+72,oy+34,'τ = RC',14,PUR)+T(ox+150,oy-150,'63 % of V₀ at t = RC',13,BLUE,a='start')
    return D('rc-charge-discharge','RC Circuit: Charging and Discharging a Capacitor',b,'An RC circuit with battery, switch, resistor and capacitor, and graphs of charge against time showing exponential charging towards V0 and exponential discharging, with time constant RC marked.',['rc circuit','time constant','charging and discharging','capacitor'],w=800,h=440)
def acwave():
    ox,oy=100,250;b=A(ox,oy,ox+620,oy,INK,2.2)+T(ox+628,oy+5,'t',16,a='start',i=True)+L(ox,80,ox,400,INK,2.2)+T(ox-8,92,'V',16,a='end',i=True)
    b+=sine(ox,oy,120,300,2,200)
    b+=L(ox,130,ox+620,130,GRY,1.3,'6 4')+T(ox+630,134,'V₀ (peak)',14,a='start')+L(ox,365,ox+620,365,GRY,1.3,'6 4')+T(ox+630,369,'−V₀',14,a='start')
    b+=L(ox,oy-85,ox+620,oy-85,GRN,1.3,'3 4')+T(ox+630,oy-80,'Vrms = 0.707 V₀',14,GRN,a='start')
    b+=A(ox,410,ox+300,410,PUR,2)+A(ox+300,410,ox,410,PUR,2)+T(ox+150,402,'one period T',14,PUR)
    return D('ac-waveform','Alternating Voltage (Sinusoidal AC)',b,'Sine wave of voltage against time with peak value V0, negative peak, rms value of 0.707 V0, and one period T marked.',['ac waveform','alternating current','rms','peak value','instantaneous','sinusoidal','frequency','period'],w=860)
def phasors():
    b=''
    def panel(cx,title,ivec,note):
        s=T(cx,95,title,16,b=True)+L(cx-90,260,cx+95,260,GRY,1.2)+L(cx,150,cx,350,GRY,1.2)
        s+=A(cx,260,cx+95,260,RED,3.5)+T(cx+100,256,'V',17,RED,a='start',i=True)
        dx,dy=ivec
        if dy==0: s+=A(cx,244,cx+dx*0.8,244,BLUE,3.5)+T(cx+dx*0.8+8,236,'I',17,BLUE,a='start',i=True)
        else: s+=A(cx,260,cx+dx,260+dy,BLUE,3.5)+T(cx+10,260+dy+(-4 if dy<=0 else 18),'I',17,BLUE,a='start',i=True)
        return s+T(cx,395,note,14,GRY)
    b+=panel(135,'Resistor',(85,0),'I in phase with V (φ = 0°)')
    b+=panel(400,'Capacitor',(0,-95),'I leads V by 90°')+panel(665,'Inductor',(0,95),'I lags V by 90°')
    return D('ac-phasors-r-c-l','Phasor Diagrams for R, C and L',b,'Three phasor diagrams: for a resistor current is in phase with voltage; for a capacitor the current leads the voltage by 90 degrees; for an inductor the current lags the voltage by 90 degrees.',['phasor','phase difference','phase of ac','purely resistive','purely capacitive','purely inductive','ac through a capacitor','ac through inductor','ac through a resistor','leads','lags'],w=800)
def impedance():
    b=A(180,330,560,330,INK,3)+A(560,330,560,130,GRN,3)+A(180,330,560,130,PUR,3.5)
    b+=T(370,358,'R (resistance)',16)+T(590,235,'XL − XC',16,GRN,a='start')+T(330,215,'Z',20,PUR,b=True,i=True)
    b+=P('M 250,330 A 70 70 0 0 0 243,298',s=ORG,sw=2.5)+T(280,315,'φ',18,ORG,i=True)
    b+=T(400,410,'Z = √(R² + (XL − XC)²)      tan φ = (XL − XC) / R',17,INK)
    b+=T(140,60+10,'',1)
    return D('impedance-triangle','Impedance Triangle for a Series RLC / RL / RC Circuit',b,'Right-angled impedance triangle with resistance R along the base, net reactance XL minus XC as the height, impedance Z as the hypotenuse and phase angle phi.',['impedance','rl series','rc series','rlc','reactance','z ='],h=440)
def rectifier():
    b=acsrc(120,230,'AC')+L(120,185,120,120)+L(120,120,190,120)+diode(235,120,'D')+L(280,120,520,120)+L(520,120,520,165)+res(520,230,80,True,'RL')+L(520,295,520,370)+L(520,370,120,370)+L(120,370,120,275)
    ox,oy=580,330
    b+=T(660,95,'Output across RL',15,b=True)+L(ox,oy,ox+190,oy,INK,1.8)+L(ox,oy,ox,150,INK,1.8)
    pts=[]
    for i in range(0,181):
        x=ox+10+i*0.95;v=max(0,math.sin(2*math.pi*i/90));pts.append((x,oy-v*95))
    b+=P('M'+' L'.join(f'{x:.1f},{y:.1f}' for x,y in pts),s=BLUE,sw=3)
    b+=T(400,425,'Half-wave rectifier: the diode conducts only in the positive half-cycles',16,GRY)
    return D('half-wave-rectifier','Half-Wave Rectifier',b,'AC source in series with a diode and load resistor, with the output waveform showing only the positive half cycles.',['rectif','half wave','diode','half-wave','rectifier'])
def gates():
    def box(x,y,kind):
        s=''
        if kind=='AND': s=P(f'M{x},{y-28} L{x+30},{y-28} A28 28 0 0 1 {x+30},{y+28} L{x},{y+28} Z')+L(x-30,y-14,x,y-14)+L(x-30,y+14,x,y+14)+L(x+58,y,x+88,y)
        if kind=='NAND': s=gates_and(x,y)+C(x+63,y,5,'#fff')+L(x+68,y,x+92,y)
        if kind=='OR': s=P(f'M{x},{y-28} Q{x+40},{y-28} {x+66},{y} Q{x+40},{y+28} {x},{y+28} Q{x+16},{y} {x},{y-28} Z')+L(x-30,y-14,x+8,y-14)+L(x-30,y+14,x+8,y+14)+L(x+66,y,x+96,y)
        if kind=='NOR': s=P(f'M{x},{y-28} Q{x+40},{y-28} {x+66},{y} Q{x+40},{y+28} {x},{y+28} Q{x+16},{y} {x},{y-28} Z')+L(x-30,y-14,x+8,y-14)+L(x-30,y+14,x+8,y+14)+C(x+71,y,5,'#fff')+L(x+76,y,x+100,y)
        if kind=='XOR': s=P(f'M{x+8},{y-28} Q{x+46},{y-28} {x+70},{y} Q{x+46},{y+28} {x+8},{y+28} Q{x+24},{y} {x+8},{y-28} Z')+P(f'M{x-2},{y-28} Q{x+14},{y} {x-2},{y+28}')+L(x-30,y-14,x+4,y-14)+L(x-30,y+14,x+4,y+14)+L(x+70,y,x+100,y)
        if kind=='NOT': s=POLY([(x,y-26),(x,y+26),(x+52,y)])+C(x+58,y,5,'#fff')+L(x-30,y,x,y)+L(x+63,y,x+90,y)
        return s
    def gates_and(x,y): return P(f'M{x},{y-28} L{x+30},{y-28} A28 28 0 0 1 {x+30},{y+28} L{x},{y+28} Z')+L(x-30,y-14,x,y-14)+L(x-30,y+14,x,y+14)
    b=''
    for (x,y,k,e) in ((90,130,'AND','A·B'),(330,130,'OR','A+B'),(570,130,'NOT','Ā'),(90,300,'NAND','(A·B)′'),(330,300,'NOR','(A+B)′'),(570,300,'XOR','A XOR B')):
        b+=box(x,y,k)+T(x+30,y+60,k+'  ('+e+')',15,b=True)
    return D('logic-gate-symbols','Logic Gate Symbols',b,'Standard symbols for AND, OR, NOT, NAND, NOR and XOR logic gates with two inputs (one for NOT) and one output each.',['logic gate','gate','and gate','or gate','not gate','nand','nor','xor','truth table'],w=760,h=440)
def fbd():
    b=R(330,200,140,90,LIGHT,INK,3)+T(400,252,'m',22,i=True)+A(400,200,400,95,GRN,3.5)+T(412,98,'N (normal reaction)',15,GRN,a='start')+A(400,290,400,395,RED,3.5)+T(412,395,'W = mg',16,RED,a='start')
    b+=A(470,245,640,245,BLUE,3.5)+T(640,232,'F (applied)',15,BLUE,a='end')+A(330,245,190,245,ORG,3.5)+T(190,232,'f (friction)',15,ORG,a='start')
    b+=L(120,292,680,292,GRY,1.5)
    return D('free-body-diagram','Free-Body Diagram of a Block',b,'A block on a horizontal surface with arrows for weight down, normal reaction up, applied force to the right and friction to the left.',['free body','free-body','forces on','weight','normal reaction','friction'])
def magnet():
    b=R(320,218,80,44,'#93c5fd',INK,2.5)+R(400,218,80,44,'#fca5a5',INK,2.5)+T(360,247,'S',20,b=True)+T(440,247,'N',20,b=True)
    for k in (1,2,3):
        cxo=60*k+20;cy=60*k+20;ap=232-0.75*cy
        b+=P(f'M 480,228 C {480+cxo},{232-cy} {320-cxo},{232-cy} 320,228',s=BLUE,sw=2)
        b+=P(f'M 480,252 C {480+cxo},{248+cy} {320-cxo},{248+cy} 320,252',s=BLUE,sw=2)
        b+=A(410,ap,392,ap,BLUE,2,9)+A(410,480-ap,392,480-ap,BLUE,2,9)
    b+=T(400,420,'Magnetic field lines leave the N pole and enter the S pole; they are closest together where the field is strongest.',14,GRY)
    return D('bar-magnet-field','Magnetic Field Lines of a Bar Magnet',b,'Bar magnet with S pole on the left and N pole on the right and closed curved field lines emerging from N and entering S.',['bar magnet','magnetic field','field lines','lines of force','compass','magnetic lines'])
def charge_b():
    b=''
    for x in range(110,700,70):
        for y in range(90,420,70): b+=T(x,y+6,'×',22,GRY)
    b+=P('M 150,330 A 130 130 0 1 1 150.1,330',s='none',sw=0)
    cx,cy,r=400,250,110
    b+=C(cx,cy,r,'none',BLUE,3)+C(cx,cy+r,8,BLUE,BLUE,1)+T(cx,cy+r+28,'positive charge +q moving with velocity v',14,BLUE)
    b+=A(cx-20,cy+r,cx+60,cy+r,RED,3)+T(cx+70,cy+r+4,'v',16,RED,a='start',i=True)
    b+=A(cx,cy+r,cx,cy+r-70,GRN,3)+T(cx+8,cy+r-60,'F = qvB',14,GRN,a='start')
    b+=T(690,70,'B into page (×)',15,GRY,a='end')+T(cx,cy-4,'r = mv / (qB)',16,PUR)
    return D('charged-particle-in-magnetic-field','Charged Particle in a Uniform Magnetic Field',b,'A positively charged particle moving perpendicular to a magnetic field directed into the page follows a circular path; the magnetic force F = qvB points towards the centre.',['charged particle','magnetic field','circular path','motion of a charged particle','electron','lorentz'],h=470)
def efield():
    b=C(260,240,18,'#fecaca',RED,3)+T(260,248,'+',24,RED,b=True)+C(540,240,18,'#bfdbfe',BLUE,3)+T(540,247,'−',26,BLUE,b=True)
    for dy in (0,):
        b+=L(278,240,522,240,INK,2)+A(395,240,410,240,INK,2,9)
    for k,h in ((1,55),(2,105),(3,150)):
        b+=P(f'M 272,{240-14*k} C 335,{240-1.33*h} 465,{240-1.33*h} 528,{240-14*k}',s=INK,sw=2)+A(392,240-h,410,240-h,INK,2,9)
        b+=P(f'M 272,{240+14*k} C 335,{240+1.33*h} 465,{240+1.33*h} 528,{240+14*k}',s=INK,sw=2)+A(392,240+h,410,240+h,INK,2,9)
    b+=T(400,430,'Electric field lines start on the positive charge and end on the negative charge.',14,GRY)
    return D('electric-field-opposite-charges','Electric Field Lines: Two Opposite Charges',b,'Field lines of an electric dipole running from the positive charge on the left to the negative charge on the right.',['electric field lines','opposite charges','dipole','field around two','electric field'])
def reflect():
    b=L(120,330,680,330,INK,4)+''.join(L(x,330,x-18,350,GRY,1.5) for x in range(140,680,28))
    b+=L(400,330,400,90,INK,2,'7 5')+T(400,80,'normal',15)
    b+=A(210,130,400,330,BLUE,3)+T(215,120,'incident ray',15,BLUE,a='middle')+A(400,330,590,130,RED,3)+T(590,120,'reflected ray',15,RED)
    b+=P('M 400,255 A 75 75 0 0 0 346,276',s=BLUE,sw=2)+T(360,245,'i',18,BLUE,i=True)+P('M 400,255 A 75 75 0 0 1 454,276',s=RED,sw=2)+T(440,245,'r',18,RED,i=True)
    b+=T(400,380,'plane mirror',15,GRY)+T(400,425,'Law of reflection: angle of incidence i = angle of reflection r',15,GRY)
    return D('reflection-of-light','Reflection of Light at a Plane Mirror',b,'Incident ray, reflected ray and normal at a plane mirror, with angle of incidence i and angle of reflection r measured from the normal.',['reflection of light','normal','angle of incidence','angle of reflection','plane mirror','law of reflection'])
def lens(convex=True):
    cy=240;b=L(60,cy,740,cy,GRY,1.5)+P('M 400,110 Q 440,240 400,370 Q 360,240 400,110 Z','#e0f2fe',BLUE,2.5)
    b+=dot(280,cy)+T(280,cy+22,'F',14)+dot(520,cy)+T(520,cy+22,'F',14)+dot(160,cy)+T(160,cy+22,'2F',14)+dot(640,cy)+T(640,cy+22,'2F',14)
    b+=A(130,cy,130,160,GRN,3.5)+T(130,148,'object',14,GRN)
    b+=L(130,160,400,160,RED,2)+A(400,160,616,304,RED,2)+A(130,160,616,304,PUR,2)
    b+=A(616,cy,616,304,GRN,3.5)+T(616,326,'real, inverted image',14,GRN)
    return b
def lens_convex():
    b=lens(True)+T(400,420,'Convex lens: object beyond 2F gives a real, inverted, diminished image between F and 2F',14,GRY)
    return D('convex-lens-ray-diagram','Image Formation by a Convex Lens',b,'Ray diagram for a convex lens with object beyond 2F producing a real inverted image on the other side.',['convex lens','ray diagram','image formation','converging lens','lens','focal'])
def wave():
    ox,oy=100,240;b=L(ox,oy,ox+620,oy,GRY,1.5)+sine(ox,oy,90,310,2,160)
    b+=L(ox+78,oy,ox+78,oy-90,RED,1.8)+T(ox+55,oy-45,'a',16,RED,i=True)+T(ox+78,oy-100,'crest',14,RED)
    b+=T(ox+233,oy+112,'trough',14,BLUE)
    b+=A(ox,150,ox+310,150,PUR,2)+A(ox+310,150,ox,150,PUR,2)+T(ox+155,140,'wavelength λ',15,PUR)
    b+=A(ox+700,oy+50,ox+660,oy+50,INK,2)+T(ox+640,oy+74,'direction of travel',13,GRY,a='middle')
    b+=T(400,425,'v = fλ        amplitude a = maximum displacement from the equilibrium position',15,GRY)
    return D('transverse-wave','Transverse Wave: Amplitude and Wavelength',b,'A transverse wave with crest, trough, amplitude a and wavelength lambda labelled.',['transverse wave','wavelength','amplitude','crest','trough','wave'],w=860)
def wheatstone():
    b=battery(110,240,True,'E')+L(110,195,110,90)+L(110,90,400,90)+L(110,285,110,390)+L(110,390,400,390)
    b+=L(400,90,400,115)+res(400,160,80,True,'P')+L(400,235,400,215)+L(400,90,400,90)
    # diamond: top (400,90) left (260,240) right (540,240) bottom (400,390)
    b=battery(90,240,True,'E')+L(90,195,90,90)+L(90,90,400,90)+L(90,285,90,390)+L(90,390,400,390)
    b+=L(400,90,300,165)+L(400,90,500,165)+L(300,315,400,390)+L(500,315,400,390)
    b+=res(263,215,80,True,'P').replace(f'x="252.0" y="175"','')+''
    b=b.replace(res(263,215,80,True,'P'),'')
    # simple resistors on diamond edges (boxes)
    def edge(x1,y1,x2,y2,lab,dx,dy):
        mx,my=(x1+x2)/2,(y1+y2)/2;a=math.degrees(math.atan2(y2-y1,x2-x1))
        return f'<g transform="rotate({a:.1f} {mx} {my})">'+R(mx-30,my-10,60,20,'#fff')+'</g>'+T(mx+dx,my+dy,lab,15)
    b+=edge(400,90,300,165,'P',-22,-16)+edge(400,90,500,165,'Q',22,-16)+edge(300,315,400,390,'R',-22,26)+edge(500,315,400,390,'S',22,26)
    b+=L(300,165,300,315)+L(500,165,500,315)
    b+=L(300,240,342,240)+meter(360,240,'G')+L(378,240,500,240)+dot(300,240)+dot(500,240)
    b+=T(400,440,'Balanced when P/Q = R/S (galvanometer reads zero)',15,GRY)
    return D('wheatstone-bridge','Wheatstone Bridge',b,'Four resistors P, Q, R and S arranged in a diamond with a battery across one diagonal and a galvanometer across the other.',['wheatstone','bridge circuit'],h=470)
ALL=[series,parallel,divider,rc,acwave,phasors,impedance,rectifier,gates,fbd,magnet,charge_b,efield,reflect,lens_convex,wave,wheatstone]
def build(): return [f() for f in ALL]
