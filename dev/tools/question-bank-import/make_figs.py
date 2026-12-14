import math,os
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Arc,Circle,Polygon,Rectangle
matplotlib.rcParams['svg.fonttype']='path'
matplotlib.rcParams['font.size']=10
matplotlib.rcParams['font.family']='DejaVu Sans'
OUT='/home/claude/repo3/figures'
LW=1.3
def fig(w=4.2,h=3.2):
    f,ax=plt.subplots(figsize=(w,h));ax.set_aspect('equal');ax.axis('off');return f,ax
def save(f,name):
    f.savefig(f'{OUT}/{name}.svg',format='svg',bbox_inches='tight',pad_inches=0.12)
    import re as _re
    _p=f'{OUT}/{name}.svg';_t=open(_p,encoding='utf-8').read();_t=_re.sub(r'<!DOCTYPE[^>]*>\s*','',_t);_t=_re.sub(r'<metadata>.*?</metadata>\s*','',_t,flags=_re.S);open(_p,'w',encoding='utf-8').write(_t)
    f.savefig(f'/home/claude/work/figs/{name}.png',format='png',dpi=110,bbox_inches='tight',pad_inches=0.12,facecolor='white')
    plt.close(f)
def seg(ax,p,q,ls='-',c='k',lw=LW):ax.plot([p[0],q[0]],[p[1],q[1]],ls,color=c,lw=lw,solid_capstyle='round')
def lab(ax,p,t,dx=0,dy=0,ha='center',va='center',fs=10,c='k'):ax.text(p[0]+dx,p[1]+dy,t,ha=ha,va=va,fontsize=fs,color=c)
def arrow(ax,p,q,c='k',lw=1.6):ax.annotate('',xy=q,xytext=p,arrowprops=dict(arrowstyle='-|>',color=c,lw=lw,shrinkA=0,shrinkB=0,mutation_scale=12))
def ang(ax,v,a0,a1,r,t,tr=None,c='k'):
    ax.add_patch(Arc(v,2*r,2*r,theta1=a0,theta2=a1,color=c,lw=1.0));m=math.radians((a0+a1)/2);tr=tr or r*1.6
    lab(ax,(v[0]+tr*math.cos(m),v[1]+tr*math.sin(m)),t,fs=9,c=c)
def proj(x,y,z,k=.5,a=38):
    r=math.radians(a);return (x+k*y*math.cos(r),z+k*y*math.sin(r))
def box(ax,w,d,h,names='ABCDEFGH'):
    A,B,C,D,E,F,G,H=names
    V={A:proj(0,0,0),B:proj(w,0,0),C:proj(w,d,0),D:proj(0,d,0),E:proj(0,0,h),F:proj(w,0,h),G:proj(w,d,h),H:proj(0,d,h)}
    for a,b in [(A,B),(B,C),(A,E),(B,F),(C,G),(E,F),(F,G),(G,H),(E,H)]:seg(ax,V[a],V[b])
    for a,b in [(A,D),(D,C),(D,H)]:seg(ax,V[a],V[b],'--')
    off={A:(-.35,-.3),B:(.3,-.3),C:(.35,-.1),D:(-.3,.15),E:(-.3,.25),F:(.2,.45),G:(.3,.25),H:(-.2,.35)}
    for n,p in V.items():lab(ax,p,n,*off[n])
    return V
def dim(ax,p,q,t,off=(0,0)):
    m=((p[0]+q[0])/2+off[0],(p[1]+q[1])/2+off[1]);lab(ax,m,t,fs=9)
def f_cuboid(name,ang_plane=False):
    f,ax=fig(4.4,3.4);V=box(ax,5,7,3)
    seg(ax,V['A'],V['G'],'--','#c0392b',1.6)
    dim(ax,V['A'],V['B'],'5 cm',(0,-.45));dim(ax,V['B'],V['C'],'7 cm',(.5,-.25));dim(ax,V['A'],V['E'],'3 cm',(-.55,0))
    lab(ax,((V['A'][0]+V['G'][0])/2,(V['A'][1]+V['G'][1])/2),'AG',.35,.1,c='#c0392b')
    if ang_plane:
        seg(ax,V['A'],V['C'],'--','#2e5eaa',1.3);ang(ax,V['A'],0,math.degrees(math.atan2(V['G'][1]-V['A'][1],V['G'][0]-V['A'][0]))*.9,1.0,'θ',1.5,'#c0392b')
    ax.set_xlim(-1.2,9.2);ax.set_ylim(-1.0,6.5);save(f,name)
def f_pyr(name,w,d,h,lab_w,lab_d,lab_h,names,apex,ang_at=True):
    f,ax=plt.subplots(figsize=(4.4,3.6));ax.set_aspect('equal');ax.axis('off')
    P,Q,R,S=names;V={P:proj(0,0,0),Q:proj(w,0,0),R:proj(w,d,0),S:proj(0,d,0)}
    Mx=proj(w/2,d/2,0);T=proj(w/2,d/2,h)
    for a,b in [(P,Q),(Q,R)]:seg(ax,V[a],V[b])
    for a,b in [(P,S),(S,R)]:seg(ax,V[a],V[b],'--')
    for n in (P,Q,R):seg(ax,V[n],T)
    seg(ax,V[S],T,'--');seg(ax,V[P],V[R],'--');seg(ax,Mx,T,'--','#2e5eaa')
    off={P:(-.3,-.3),Q:(.3,-.3),R:(.35,-.05),S:(-.3,.15)}
    for n,p in V.items():lab(ax,p,n,*off[n])
    lab(ax,Mx,'M',.55,-.4);lab(ax,T,apex,0,.5)
    lab(ax,((V[P][0]+V[Q][0])/2,V[P][1]),lab_w,0,-.7);lab(ax,((V[Q][0]+V[R][0])/2,(V[Q][1]+V[R][1])/2),lab_d,.8,-.1)
    lab(ax,((Mx[0]+T[0])/2,(Mx[1]+T[1])/2),lab_h,.75,0,c='#2e5eaa')
    ang(ax,V[P],0,math.degrees(math.atan2(T[1]-V[P][1],T[0]-V[P][0]))*.9,1.4,'θ',2.1)
    ax.set_xlim(-1,w+d*.6+1.5);ax.set_ylim(-1.3,h+1.4);save(f,name)
def f_prism():
    f,ax=fig(4.6,3.4)
    Q=(0,0);Rr=(17.3,0);P=(0,10);d=(6.5,5)
    L=(Q[0]+d[0],Q[1]+d[1]);N=(Rr[0]+d[0],Rr[1]+d[1]);M=(P[0]+d[0],P[1]+d[1])
    for a,b in [(P,Q),(Q,Rr),(P,Rr),(P,M),(Rr,N),(M,N)]:seg(ax,a,b)
    for a,b in [(Q,L),(L,N),(L,M)]:seg(ax,a,b,'--')
    seg(ax,M,Rr,'-','#c0392b',1.7)
    for n,p,o in [('P',P,(-.9,.2)),('Q',Q,(-.8,-.6)),('R',Rr,(.9,-.6)),('M',M,(.1,.9)),('L',L,(-.8,.1)),('N',N,(.9,.2))]:lab(ax,p,n,*o)
    lab(ax,((P[0]+M[0])/2,(P[1]+M[1])/2),'12 cm',.4,1.0);lab(ax,((P[0]+Rr[0])/2,(P[1]+Rr[1])/2),'20 cm',1.4,1.0)
    ax.add_patch(Rectangle((0,0),1.1,1.1,fill=False,lw=1));ang(ax,Rr,150,180,2.2,'30°',3.9)
    ax.set_xlim(-2,26);ax.set_ylim(-2.5,17);save(f,'m10-prism-pqr-mr')
def f_bearing(name,A,B,deg,note):
    f,ax=fig(3.2,3.6);a=(0,0);r=math.radians(deg);b=(3.2*math.sin(r),3.2*math.cos(r))
    arrow(ax,a,(0,1.8));arrow(ax,b,(b[0],b[1]+1.4));seg(ax,a,b,'-','#c0392b',1.6)
    seg(ax,(0,0),(0,0));lab(ax,(0,2.05),'N');lab(ax,(b[0],b[1]+1.65),'N')
    ang(ax,a,90-deg,90,.9,f'{deg:03d}°',1.45)
    ax.plot(*a,'ko');ax.plot(*b,'ko');lab(ax,a,A,-.3,-.3);lab(ax,b,B,.3,-.3)
    ax.set_xlim(-1.2,5);ax.set_ylim(-1,5.2);save(f,name)
def f_lamp():
    f,ax=fig(3.8,3.8);ax.add_patch(Circle((0,0),10,fill=False,lw=LW))
    d=math.sqrt(100-49);A=(-7,-d);B=(7,-d);M=(0,-d);O=(0,0)
    seg(ax,A,B);seg(ax,O,M,'--','#2e5eaa',1.5);seg(ax,O,A,'-','#555')
    ax.plot(*O,'ko');ax.plot(*A,'ko');ax.plot(*B,'ko')
    lab(ax,O,'O',.8,.8);lab(ax,A,'lamp post',-1.2,-1.5,fs=8);lab(ax,B,'lamp post',1.4,-1.5,fs=8)
    lab(ax,(0,-d),'14 m',0,-1.3);lab(ax,(-3.4,-3.6),'10 m',-.2,.6);lab(ax,(0,-d/2),'?',.9,0,c='#2e5eaa')
    ax.add_patch(Rectangle((-.6,-d),.6,.6,fill=False,lw=1))
    ax.set_xlim(-11.5,11.5);ax.set_ylim(-12.5,11.5);save(f,'m10-chord-lamp-posts')
def f_adj74():
    f,ax=fig(3.8,3.8);ax.add_patch(Circle((0,0),1,fill=False,lw=LW))
    pt=lambda a:(math.cos(math.radians(a)),math.sin(math.radians(a)))
    B=pt(196);C=pt(344);D=pt(75);A=pt(135);O=(0,0)
    for p,q in [(B,C),(D,B),(D,C),(A,B),(A,C)]:seg(ax,p,q)
    seg(ax,O,B,'-','#555');seg(ax,O,C,'-','#555')
    for n,p,o in [('A',A,(-.14,.1)),('B',B,(-.14,-.08)),('C',C,(.14,-.08)),('D',D,(.1,.13)),('O',O,(0,.12))]:lab(ax,p,n,*o)
    ax.plot(*O,'ko',ms=3);ang(ax,D,-135,-45,.16,'74°',.34)
    ax.set_xlim(-1.35,1.35);ax.set_ylim(-1.3,1.3);save(f,'m10-circle-angle-bdc-74')
def f_sim():
    f,ax=fig(5.0,3.0)
    A=(0,12);B=(0,0);C=(16,0);D=(22,6);E=(22,0);F=(30,0)
    for p,q in [(A,B),(B,C),(A,C),(D,E),(E,F),(D,F)]:seg(ax,p,q)
    for n,p,o in [('A',A,(-.9,.2)),('B',B,(-.9,-.6)),('C',C,(.9,-.6)),('D',D,(-.9,.2)),('E',E,(-.9,-.6)),('F',F,(.9,-.6))]:lab(ax,p,n,*o)
    lab(ax,(0,6),'12 cm',-2.4,0,fs=9);lab(ax,(8,0),'16 cm',0,-1.2,fs=9);lab(ax,(8,6),'20 cm',1.6,1.2,fs=9)
    lab(ax,(22,3),'6 cm',-2.0,0,fs=9);lab(ax,(26,0),'?',0,-1.2,c='#2e5eaa');lab(ax,(26,3),'?',1.4,1.2,c='#2e5eaa')
    ax.add_patch(Rectangle((0,0),1,1,fill=False,lw=1));ax.add_patch(Rectangle((22,0),1,1,fill=False,lw=1))
    ax.set_xlim(-5,33);ax.set_ylim(-3,14.5);save(f,'m9-similar-triangles-abc-def')
def f_ball():
    f,ax=fig(3.8,3.8);L=3.0
    ax.add_patch(Rectangle((-2.2,0),6.4,.22,color='#888'))
    for x in [i*.4-2.2 for i in range(17)]:seg(ax,(x,0),(x-.25,.3),'-','#888',.8)
    O=(0,0);b=(L*math.cos(math.radians(60)),-L*math.sin(math.radians(60)))
    seg(ax,O,b);ax.add_patch(Circle(b,.22,color='#444'));ang(ax,O,-60,0,.7,'60°',1.15)
    arrow(ax,b,(b[0]+1.7,b[1]),'#c0392b');lab(ax,(b[0]+1.9,b[1]),'F',0,.0,c='#c0392b')
    arrow(ax,b,(b[0],b[1]-1.5),'#2e5eaa');lab(ax,(b[0],b[1]-1.75),'5 N',c='#2e5eaa')
    arrow(ax,(b[0]*.55,b[1]*.55),(b[0]*.55-.5*math.cos(math.radians(60)),b[1]*.55+.5*math.sin(math.radians(60))),'#2a7d3f');lab(ax,(b[0]*.3,b[1]*.55+.35),'T',-.2,0,c='#2a7d3f')
    ax.set_xlim(-2.5,4.6);ax.set_ylim(-5.3,.9);save(f,'p9-ball-rope-force')
def f_charges():
    f,ax=fig(4.4,1.9);a=(0,0);b=(6,0);seg(ax,a,b)
    ax.add_patch(Circle(a,.28,color='#c0392b'));ax.add_patch(Circle(b,.28,color='#c0392b'))
    lab(ax,a,'+',0,0,c='w',fs=11);lab(ax,b,'+',0,0,c='w',fs=11)
    lab(ax,a,'q₁ = 16.0 μC',0,-.9,fs=9);lab(ax,b,'q₂ = 4.0 μC',0,-.9,fs=9)
    arrow(ax,(3,.7),(0,.7),'#555',1.0);arrow(ax,(3,.7),(6,.7),'#555',1.0);lab(ax,(3,1.15),'3.0 m',fs=9)
    ax.set_xlim(-1.8,7.8);ax.set_ylim(-1.5,1.7);save(f,'p11-two-charges-3m')
def f_door():
    f,ax=fig(4.0,3.0);H=(0,0);L=3.0;th=math.radians(35);K=(L*math.cos(th),L*math.sin(th))
    seg(ax,(-.6,0),(-.6,-1.2),'-','#888',4);seg(ax,(-.6,0),(.2,0),'-','#888',4)
    seg(ax,H,K,'-','#444',5);ax.add_patch(Circle(H,.12,color='k'));ax.add_patch(Circle(K,.1,color='#c0392b'))
    lab(ax,H,'hinge',-.2,.45,fs=9);lab(ax,K,'knob',.55,-.35,fs=9)
    n=(-math.sin(th),math.cos(th));arrow(ax,K,(K[0]+1.4*n[0],K[1]+1.4*n[1]),'#c0392b');lab(ax,(K[0]+1.7*n[0],K[1]+1.7*n[1]),'F = 300 N',.9,.2,fs=9,c='#c0392b')
    arrow(ax,(.05,-1.0),(K[0]+.05,K[1]-1.0),'#555',1.0);lab(ax,(K[0]/2+.9,K[1]/2-1.0),'1.2 m',fs=9)
    ax.set_xlim(-1.6,5.4);ax.set_ylim(-1.9,3.3);save(f,'p9-door-torque')
def f_stick():
    f,ax=fig(5.2,2.8);L=10
    seg(ax,(0,0),(L,0),'-','#444',5);ax.add_patch(Polygon([(0,-.15),(-.5,-1),(.5,-1)],color='#888'));lab(ax,(0,0),'O',-.4,.5)
    arrow(ax,(L,0),(L,2.4),'#c0392b');lab(ax,(L,2.8),'18 N',fs=9,c='#c0392b');lab(ax,(L,0),'1 m',0,-.7,fs=9)
    x=5.5;th=math.radians(30);arrow(ax,(x-2.6*math.cos(th),2.6*math.sin(th)),(x,0),'#2e5eaa')
    lab(ax,(x-3.4*math.cos(th)+.6,3.0*math.sin(th)+.5),'60 N',fs=9,c='#2e5eaa');ang(ax,(x,0),150,180,1.0,'30°',1.9)
    arrow(ax,(0,-1.6),(x,-1.6),'#555',1.0);arrow(ax,(x,-1.6),(0,-1.6),'#555',1.0);lab(ax,(x/2,-2.0),'d = ?',fs=9)
    ax.set_xlim(-1.5,11.8);ax.set_ylim(-2.6,4.2);save(f,'p9-metre-stick-forces')
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True)
    f_cuboid('m10-cuboid-ag');f_cuboid('m10-cuboid-ag-plane',True)
    f_pyr('m10-pyramid-square-vpm',10,10,12,'10 cm','10 cm','12 cm','PQRS','V')
    f_pyr('m10-pyramid-rect-tp',16,10,15,'16 cm','10 cm','15 cm','PQRS','T')
    f_prism();f_bearing('m10-bearing-q-from-p','P','Q',60,'');f_bearing('m10-bearing-y-from-x','x','y',45,'')
    f_lamp();f_adj74();f_sim();f_ball();f_charges();f_door();f_stick()
    print(sorted(os.listdir('/home/claude/work/figs')))
