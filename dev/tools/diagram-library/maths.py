from common import *
import math
def D(id,title,body,alt,kw,w=W,h=H): return dict(id=id,title=title,svg=svg(title,body,w,h),alt=alt,kw=kw,subject='maths',mode='labelled')
def venn2():
    b=R(110,80,580,340,'#f9fafb',INK,2.5)+T(135,108,'U',20,b=True,i=True)
    b+=C(335,250,115,'#bfdbfe',BLUE,3).replace('fill="#bfdbfe"','fill="#bfdbfe" fill-opacity="0.55"')+C(465,250,115,'#fbcfe8',RED,3).replace('fill="#fbcfe8"','fill="#fbcfe8" fill-opacity="0.55"')
    b+=T(280,255,'A only',17)+T(520,255,'B only',17)+T(400,250,'A ∩ B',17,b=True)+T(260,170,'A',22,BLUE,b=True,i=True)+T(540,170,'B',22,RED,b=True,i=True)+T(150,400,'outside both: (A ∪ B)′',15,GRY,a='start')
    return D('venn-two-sets','Venn Diagram: Two Sets',b,'Venn diagram of two overlapping sets A and B inside a universal set U with regions A only, intersection A and B, B only and the outside region.',['venn diagram','venn','union','intersection','sets a and b','set operations'],h=450)
def venn3():
    b=R(90,70,620,380,'#f9fafb',INK,2.5)+T(115,98,'U',20,b=True,i=True)
    for x,y,f,c in ((335,225,'#bfdbfe',BLUE),(465,225,'#fbcfe8',RED),(400,325,'#bbf7d0',GRN)):
        b+=C(x,y,110,f,c,3).replace(f'fill="{f}"',f'fill="{f}" fill-opacity="0.5"')
    b+=T(285,185,'A',22,BLUE,b=True,i=True)+T(515,185,'B',22,RED,b=True,i=True)+T(400,420,'C',22,GRN,b=True,i=True)+T(400,215,'A ∩ B',14)+T(345,295,'A ∩ C',13)+T(455,295,'B ∩ C',13)+T(400,265,'A∩B∩C',12,b=True)
    return D('venn-three-sets','Venn Diagram: Three Sets',b,'Venn diagram of three overlapping sets A, B and C inside a universal set U, showing pairwise intersections and the triple intersection.',['three sets','venn diagram','a ∩ b ∩ c','de morgan','distributive law of sets'],h=470)
def trig():
    b=POLY([(180,360),(620,360),(620,140)],'#eff6ff',INK,3)+POLY([(600,360),(600,340),(620,340)],'none',INK,2)
    b+=P('M 280,360 A 100 100 0 0 0 267,320',s=ORG,sw=2.5)+T(300,345,'θ',20,ORG,i=True)
    b+=T(400,390,'adjacent',16,BLUE)+T(648,255,'opposite',16,RED,a='start')+T(370,235,'hypotenuse',16,PUR,a='middle')
    b+=T(400,430,'sin θ = opposite / hypotenuse     cos θ = adjacent / hypotenuse     tan θ = opposite / adjacent',15,GRY)
    return D('right-triangle-trigonometry','Right-Angled Triangle and Trigonometric Ratios',b,'Right-angled triangle with angle theta, the side adjacent to theta, the side opposite theta and the hypotenuse labelled.',['trigonometric ratio','sin','cos','tan','right angled triangle','right-angled','adjacent','opposite','hypotenuse'],h=460)
def circle_parts():
    cx,cy,r=400,250,150;b=C(cx,cy,r,'#f0f9ff',INK,3)+dot(cx,cy)+T(cx-12,cy+22,'O',16,i=True)
    b+=L(cx,cy,cx+r*math.cos(-0.5),cy+r*math.sin(-0.5),RED,2.5)+T(cx+60,cy-62,'radius',15,RED)
    b+=L(cx-r,cy,cx+r,cy,BLUE,2.5)+T(cx-60,cy+20,'diameter',15,BLUE)
    p1=(cx+r*math.cos(2.2),cy+r*math.sin(2.2));p2=(cx+r*math.cos(0.7),cy+r*math.sin(0.7))
    b+=L(p1[0],p1[1],p2[0],p2[1],GRN,2.5)+T(cx-5,cy+r*0.8+22,'chord',15,GRN)
    b+=P(f'M {cx+r*math.cos(-2.4)},{cy+r*math.sin(-2.4)} A {r} {r} 0 0 1 {cx+r*math.cos(-1.5)},{cy+r*math.sin(-1.5)}',s=PUR,sw=5)+T(cx-70,cy-r-8,'arc',16,PUR)
    tx,ty=cx+r*math.cos(-0.5),cy+r*math.sin(-0.5);ux,uy=-math.sin(-0.5),math.cos(-0.5)
    b+=L(tx-110*ux,ty-110*uy,tx+110*ux,ty+110*uy,ORG,2.5)+dot(tx,ty,ORG)+T(tx+112*ux+6,ty+112*uy+14,'tangent',15,ORG,a='start')
    b+=T(cx,447,'tangent at the endpoint of a radius is perpendicular to it',14,GRY)
    return D('circle-parts','Parts of a Circle',b,'Circle with centre O showing a radius, diameter, chord, arc and a tangent line touching the circle.',['chord','radius','diameter','tangent','arc','circle','segment','sector','parts of a circle'],h=470)
def central_angle():
    cx,cy,r=400,260,150;pa=(cx+r*math.cos(3.5),cy+r*math.sin(3.5));pb=(cx+r*math.cos(5.9),cy+r*math.sin(5.9));pc=(cx+r*math.cos(1.4),cy+r*math.sin(1.4))
    b=C(cx,cy,r,'#f8fafc',INK,3)+dot(cx,cy)+T(cx+14,cy+22,'O',16,i=True)
    b+=L(*pa,cx,cy,RED,2.5)+L(cx,cy,*pb,RED,2.5)+L(*pa,*pc,BLUE,2.5)+L(*pc,*pb,BLUE,2.5)
    for p,n,dx,dy in ((pa,'A',-14,-8),(pb,'B',14,-6),(pc,'C',0,24)): b+=dot(*p,INK)+T(p[0]+dx,p[1]+dy,n,17,b=True)
    b+=T(cx,cy-60,'2θ',18,RED,b=True)+T(pc[0]+30,pc[1]-30,'θ',18,BLUE,b=True)
    b+=T(400,450,'The angle at the centre is twice the angle at the circumference on the same arc AB.',14,GRY)
    return D('inscribed-angle-theorem','Angle at the Centre and at the Circumference',b,'Circle with centre O and points A, B and C; angle AOB at the centre equals twice angle ACB at the circumference standing on the same arc AB.',['angle at the centre','inscribed angle','angle at the circumference','circle theorem','angle in a semicircle','central angle'],h=475)
def argand():
    ox,oy=400,260;b=A(160,oy,660,oy,INK,2.2)+A(ox,430,ox,90,INK,2.2)+T(660,oy+22,'Real axis',14,a='end')+T(ox+8,90,'Imaginary axis',14,a='start')
    b+=A(ox,oy,ox+170,oy-130,PUR,3.2)+L(ox+170,oy,ox+170,oy-130,GRY,1.4,'5 4')+L(ox,oy-130,ox+170,oy-130,GRY,1.4,'5 4')+dot(ox+170,oy-130,PUR)+T(ox+182,oy-136,'z = a + bi',16,PUR,a='start',b=True)
    b+=T(ox+170,oy+20,'a',16)+T(ox-12,oy-126,'b',16,a='end')+T(ox+95,oy-85,'|z|',16,PUR)+P(f'M {ox+60},{oy} A 60 60 0 0 0 {ox+48},{oy-35}',s=ORG,sw=2.2)+T(ox+78,oy-14,'θ',16,ORG,i=True)
    return D('argand-diagram','Argand Diagram',b,'Complex plane with real and imaginary axes and the complex number z = a + bi plotted as a vector with modulus |z| and argument theta.',['argand','complex plane','modulus','argument','complex number'],h=460)
ALL=[venn2,venn3,trig,circle_parts,central_angle,argand]
def build(): return [f() for f in ALL]
