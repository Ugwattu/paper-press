from common import *
import math
def D(id,title,body,alt,kw,sub=None,w=W,h=H): return dict(id=id,title=title,svg=svg(title,body,w,h,sub),alt=alt,kw=kw,subject='chemistry',mode='concept')
def profile(kind):
    ox,oy=110,380;b=A(ox,oy,ox+600,oy,INK,2.2)+A(ox,oy,ox,90,INK,2.2)+T(ox+600,oy+24,'Reaction progress',14,a='end')+T(ox-10,84,'Energy',14,a='end')
    if kind=='exo': r,p,top=250,320,150
    elif kind=='endo': r,p,top=320,250,150
    else: r,p,top=290,290,150
    pts=f'M{ox+20},{r} L{ox+150},{r} C{ox+230},{r} {ox+230},{top} {ox+310},{top} C{ox+390},{top} {ox+390},{p} {ox+470},{p} L{ox+580},{p}'
    b+=P(pts,s=BLUE,sw=3.5)
    b+=L(ox+20,r,ox+580,r,GRY,1,'6 4')
    b+=T(ox+85,r-10,'Reactants',15,b=True)+T(ox+490,p-12,'Products',15,b=True)
    b+=A(ox+310,r,ox+310,top+4,RED,2)+T(ox+322,(r+top)/2+5,'Ea',17,RED,a='start',b=True)
    dh=(p-r);b+=A(ox+556,r+2,ox+556,p-2,GRN,2.5) if abs(dh)>10 else ''
    lab={'exo':'ΔH < 0  (energy released)','endo':'ΔH > 0  (energy absorbed)'}.get(kind,'')
    if lab: b+=T(ox+550,(r+p)/2+5,lab,14,GRN,a='start') if False else T(ox+566,(r+p)/2+5,lab.split('  ')[0],15,GRN,a='start',b=True)
    return b
def exo(): return D('exothermic-energy-profile','Energy Profile: Exothermic Reaction',profile('exo'),'Energy profile with products lower than reactants, activation energy Ea as the barrier and a negative enthalpy change.',['exothermic','energy profile','activation energy','enthalpy change','reaction profile','energy level diagram','enthalpy diagram'])
def endo(): return D('endothermic-energy-profile','Energy Profile: Endothermic Reaction',profile('endo'),'Energy profile with products higher than reactants, activation energy Ea as the barrier and a positive enthalpy change.',['endothermic','energy profile','activation energy','enthalpy change','reaction profile','energy level diagram'])
def catalyst():
    ox,oy=110,380;b=A(ox,oy,ox+600,oy,INK,2.2)+A(ox,oy,ox,90,INK,2.2)+T(ox+600,oy+24,'Reaction progress',14,a='end')+T(ox-10,84,'Energy',14,a='end')
    b+=P(f'M{ox+20},290 L{ox+150},290 C{ox+230},290 {ox+230},130 {ox+310},130 C{ox+390},130 {ox+390},330 {ox+470},330 L{ox+580},330',s=RED,sw=3.5)
    b+=P(f'M{ox+20},290 L{ox+150},290 C{ox+230},290 {ox+230},210 {ox+310},210 C{ox+390},210 {ox+390},330 {ox+470},330 L{ox+580},330',s=GRN,sw=3.5)
    b+=T(ox+440,120,'without catalyst (higher Ea)',14,RED,a='middle')+T(ox+440,205,'with catalyst (lower Ea)',14,GRN,a='middle')
    b+=A(ox+310,290,ox+310,136,RED,1.8)+A(ox+345,290,ox+345,216,GRN,1.8)
    b+=T(ox+85,282,'Reactants',15,b=True)+T(ox+520,322,'Products',15,b=True)+T(400,430,'A catalyst provides an alternative pathway with lower activation energy; ΔH is unchanged.',14,GRY)
    return D('catalyst-energy-profile','Effect of a Catalyst on Activation Energy',b,'Two energy profiles for the same reaction; the catalysed pathway has a lower activation energy peak but the same reactant and product energies.',['catalyst','catalysis','lower activation energy','activation energy','alternative pathway'])
def maxwell():
    ox,oy=100,380;b=A(ox,oy,ox+560,oy,INK,2.2)+A(ox,oy,ox,100,INK,2.2)+T(ox+560,oy+24,'Kinetic energy (E)',14,a='end')+T(ox+8,92,'Number of molecules',14,a='start')
    xs=[ox+i*5 for i in range(0,101)]
    def f(x,k,s_): t=(x-ox)/s_;return oy-k*t*math.exp(-t)
    b+=P('M'+' L'.join(f'{x},{f(x,460,60):.1f}' for x in xs),s=BLUE,sw=3.2)
    b+=P('M'+' L'.join(f'{x},{f(x,166,100):.1f}' for x in xs),s=RED,sw=3.2)
    b+=L(ox+300,oy,ox+300,150,PUR,2,'6 4')+T(ox+308,168,'Ea',17,PUR,a='start',b=True)
    b+=T(ox+70,oy-190,'lower T',14,BLUE,a='start')+T(ox+190,oy-85,'higher T',14,RED,a='start')
    b+=T(400,430,'At higher temperature more molecules have energy ≥ Ea, so the rate increases.',14,GRY)
    return D('maxwell-boltzmann-distribution','Maxwell–Boltzmann Distribution',b,'Distribution of molecular energies at two temperatures with an activation energy line; at the higher temperature the curve is flatter and shifted right so more molecules exceed Ea.',['maxwell','boltzmann','distribution of energies','rate of reaction','temperature on rate'],w=800,h=450)
def daniell():
    b=R(110,230,230,150,'#dbeafe',INK,2.5)+R(460,230,230,150,'#fde68a',INK,2.5)
    b+=R(190,150,26,180,'#9ca3af')+R(560,150,26,180,'#fbbf80')+T(172,200,'Zn',16,b=True)+T(600,200,'Cu',16,b=True)
    b+=L(203,150,203,100)+L(203,100,300,100)+meter(400,100,'V')+L(300,100,382,100)+L(418,100,573,100)+L(573,100,573,150)
    b+=P('M 280,180 L 280,260 Q 280,285 305,285 L 495,285 Q 520,285 520,260 L 520,180',s=INK,sw=2.5)+T(400,320,'salt bridge',14,GRY)+T(225,405,'ZnSO_{4}(aq)',15)+T(575,405,'CuSO_{4}(aq)',15)
    b+=T(225,445,'Anode (−): Zn → Zn^{2+} + 2e^{-}',14,RED)+T(575,445,'Cathode (+): Cu^{2+} + 2e^{-} → Cu',14,GRN)
    b+=A(260,88,340,88,BLUE,2)+T(300,80,'e^{-} flow',13,BLUE)
    return D('daniell-cell','Daniell Cell (Zn–Cu Galvanic Cell)',b,'Galvanic cell with zinc electrode in zinc sulphate, copper electrode in copper sulphate, a salt bridge between the half-cells and a voltmeter in the external circuit; electrons flow from zinc to copper.',['daniell','galvanic cell','electrochemical cell','voltaic cell','salt bridge','zinc copper cell','anode','cathode'],h=470)
def electrolysis():
    b=R(190,200,420,190,'#e0f2fe',INK,2.5)+R(250,120,24,200,'#4b5563')+R(526,120,24,200,'#4b5563')
    b+=L(262,120,262,80)+L(262,80,392,80)+L(392,64,392,96,w=4)+L(406,52,406,108,w=2.5)+L(406,80,538,80)+L(538,80,538,120)+T(380,60,'−',18,GRN,a='end',b=True)+T(418,60,'+',18,RED,a='start',b=True)
    b+=T(262,70,'Cathode (−)',14,GRN,a='middle')+T(538,70,'Anode (+)',14,RED)+T(262,350,'reduction',14,GRN)+T(538,350,'oxidation',14,RED)
    for x,y in ((228,300),(305,330),(500,300),(575,330)): b+=C(x,y,6,'none',INK,1.5)
    b+=T(400,375,'electrolyte (molten or aqueous)',14,GRY)
    return D('electrolytic-cell','Electrolytic Cell',b,'Two inert electrodes dipping in an electrolyte connected to a battery; the cathode connected to the negative terminal gives reduction and the anode connected to the positive terminal gives oxidation.',['electrolysis','electrolytic cell','electrolyte','anode','cathode','electrode'],h=430)
def distill():
    def rot(dx,dy,ang=25,cx=410,cy=230):
        t=math.radians(ang);return cx+dx*math.cos(t)-dy*math.sin(t),cy+dx*math.sin(t)+dy*math.cos(t)
    b=C(170,355,68,'#e0f2fe',INK,2.5)+R(150,225,40,75,'#e0f2fe',INK,2.5)+T(170,360,'mixture',14)
    b+=L(150,225,150,170)+L(190,225,190,185)+L(150,170,262,148)+L(190,185,262,172)
    b+=L(176,120,176,238,GRY,2.5)+C(176,244,6,RED,RED,1)+T(176,108,'thermometer',14)
    b+=f'<g transform="rotate(25 410 230)">'+R(245,212,330,36,'#dbeafe',INK,2.5)+L(240,230,580,230,INK,2)+'</g>'
    x1,y1=rot(120,18);x2,y2=rot(120,48);b+=L(x1,y1,x2,y2+6,BLUE,3)+A(x2,y2+6+22,x2,y2+6+2,BLUE,2.5,9) if False else ''
    xi,yi=rot(105,18);xo,yo=rot(-105,-18)
    b+=A(445,352,xi-4,yi+10,BLUE,2.5,10)+T(440,372,'water in',14,BLUE,a='end')+A(xo-4,yo-14,xo-34,yo-48,BLUE,2.5,10)+T(xo-40,yo-56,'water out',14,BLUE,a='end')
    ex,ey=rot(165,0);b+=L(ex,ey,ex+8,ey+30,INK,2.2)
    b+=POLY([(530,380),(610,380),(626,445),(514,445)],'#bbf7d0',INK,2.5)+R(550,350,40,32,'none',INK,2.5)+T(570,430,'distillate',13)
    b+=L(95,430,245,430,INK,4)+T(170,452,'heat',15,RED)+T(300,300,'condenser',15,GRY,a='middle')
    return D('simple-distillation-apparatus','Simple Distillation Apparatus',b,'Flask of mixture on a heat source with thermometer in the still head, a sloping Liebig condenser with water entering at the lower end and leaving at the upper end, and a receiver collecting the distillate.',['distillation','simple distillation','condenser','distil','apparatus','separation'],h=470)
def hexagon_orbitals():
    b=''
    b+=L(150,300,350,300,GRY,1.5)+L(250,200,250,400,GRY,1.5)+E(250,300,70,70,'#bfdbfe',BLUE,2.5)+T(250,452,'s orbital (spherical)',15,b=True)
    b+=L(450,300,750,300,GRY,1.5)+L(600,150,600,430,GRY,1.5)
    for x,y,rx,ry in ((600,240,38,62),(600,360,38,62)): b+=E(x,y,rx,ry,'#fecaca',RED,2.5)
    for x,y,rx,ry in ((538,300,62,36),(662,300,62,36)): b+=E(x,y,rx,ry,'#bbf7d0',GRN,2.5)
    b+=T(600,452,'p orbitals: px, py, pz (dumbbell)',15,b=True)
    return D('s-and-p-orbital-shapes','Shapes of s and p Orbitals',b,'A spherical s orbital and the three dumbbell-shaped p orbitals aligned along perpendicular axes.',['orbital','s orbital','p orbital','shape of orbital','atomic orbital','shapes of'],h=490)
def hazards():
    def sign(x,y,name,g):
        return POLY([(x,y-52),(x+52,y),(x,y+52),(x-52,y)],'#fff',RED,4.5)+g+T(x,y+78,name,15,b=True)
    flame=P('M0,22 C-24,8 -14,-14 0,-32 C2,-14 20,-10 20,6 C20,16 12,22 0,22 Z',INK,INK,1)
    corr=f'<g transform="rotate(-35 -8 -14)">'+R(-34,-26,34,12,'#fff',INK,2.5)+'</g>'+''.join(C(x,y,3.5,INK,INK,1) for x,y in ((-6,-2),(-2,8),(-9,16)))+L(-26,26,26,26,INK,4)+P('M-4,26 L2,20 L8,26',s=INK,sw=2)
    skull=C(0,-8,16,'#fff',INK,3)+C(-6,-9,3.5,INK,INK,1)+C(6,-9,3.5,INK,INK,1)+R(-8,6,16,12,'#fff',INK,2.5)+L(-26,26,26,34,INK,3.5)+L(26,26,-26,34,INK,3.5)
    oxid=C(0,12,14,'none',INK,3.5)+P('M0,-2 C-12,-12 -7,-24 0,-34 C7,-24 12,-12 0,-2 Z',INK,INK,1)
    expl=C(0,0,9,INK,INK,1)+''.join(L(0,0,26*math.cos(a),26*math.sin(a),INK,3.5) for a in [i*math.pi/4 for i in range(8)])
    exc=L(0,-28,0,6,INK,6)+C(0,24,4.5,INK,INK,1)
    b=''
    for (x,y,n,g) in ((130,165,'Flammable',flame),(330,165,'Corrosive',corr),(530,165,'Toxic',skull),(130,345,'Oxidising',oxid),(330,345,'Explosive',expl),(530,345,'Harmful / Irritant',exc)):
        b+=sign(x,y,n,f'<g transform="translate({x} {y})">{g}</g>')
    return D('hazard-warning-symbols','Laboratory Hazard Symbols',b,'Six hazard pictograms in red-bordered diamonds: flammable flame, corrosive tube dripping on a surface, toxic skull and crossbones, oxidising flame over a circle, explosive burst and harmful or irritant exclamation mark.',['hazard','hazard symbol','warning sign','safety symbol','laboratory safety','lab safety','precaution'],w=660,h=470)
def bohr():
    b=C(400,240,22,'#fecaca',RED,3)+T(400,246,'p⁺ n',13,INK)
    for r,n,l in ((55,2,'K (n=1)'),(105,8,'L (n=2)'),(155,8,'M (n=3)')):
        b+=C(400,240,r,'none',GRY,1.8)
        for k in range(n): a=2*math.pi*k/n+0.3;b+=C(400+r*math.cos(a),240+r*math.sin(a),7,BLUE,BLUE,1)
        b+=T(400+r*0.72+8,240-r*0.72-4,l,13,GRY,a='start')
    b+=T(400,447,'Example: argon (2, 8, 8). Electrons occupy shells K, L, M around the nucleus of protons and neutrons.',14,GRY)
    return D('bohr-atom-model','Bohr Model of an Atom',b,'Nucleus with three concentric electron shells K, L and M holding 2, 8 and 8 electrons.',['bohr','shell','electron configuration','atomic structure','atom','energy levels','electronic arrangement'],h=470)
def mo_h2():
    b=L(90,430,710,430,INK,1.5)+A(90,430,90,70,INK,2)+T(78,80,'Energy',14,a='end')
    b+=L(150,230,250,230,INK,3.5)+T(200,255,'1s',15)+T(200,278,'H',15,GRY)+L(550,230,650,230,INK,3.5)+T(600,255,'1s',15)+T(600,278,'H',15,GRY)
    b+=L(330,320,470,320,INK,3.5)+T(400,350,'σ₁s (bonding)',15,GRN,b=True)+L(330,140,470,140,INK,3.5)+T(400,125,'σ*₁s (antibonding)',15,RED,b=True)
    for (x1,y1,x2,y2) in ((250,230,330,140),(250,230,330,320),(550,230,470,140),(550,230,470,320)): b+=L(x1,y1,x2,y2,GRY,1.5,'5 4')
    b+=A(385,306,385,288,BLUE,2,8)+A(415,288,415,306,BLUE,2,8)+A(185,244,185,216,BLUE,2,8)+A(615,216,615,244,BLUE,2,8)
    b+=T(400,405,'Two electrons occupy σ₁s: bond order = (2 − 0)/2 = 1',15,GRY)
    return D('molecular-orbital-diagram-h2','Molecular Orbital Diagram of H₂',b,'Molecular orbital energy-level diagram for hydrogen: two 1s atomic orbitals combine to give a lower-energy bonding sigma orbital holding both electrons and a higher-energy antibonding sigma-star orbital left empty.',['molecular orbital','bonding and antibonding','mo diagram','sigma','bond order'],h=450)
ALL=[exo,endo,catalyst,maxwell,daniell,electrolysis,distill,hexagon_orbitals,hazards,bohr,mo_h2]
def build(): return [f() for f in ALL]
