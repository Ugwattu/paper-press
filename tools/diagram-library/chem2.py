from common import *
from chem import D as _D
import math
def D(*a,**k): return _D(*a,**k)
def heating():
    ox,oy=110,380;b=A(ox,oy,ox+600,oy,INK,2.2)+A(ox,oy,ox,90,INK,2.2)+T(ox+600,oy+24,'Heat added / time',14,a='end')+T(ox-8,86,'Temperature',14,a='end')
    pts=f'M{ox+20},350 L{ox+110},270 L{ox+230},270 L{ox+330},170 L{ox+470},170 L{ox+570},105'
    b+=P(pts,s=BLUE,sw=3.5)+T(ox+55,330,'solid',14,GRY,a='middle')+T(ox+170,258,'melting (solid + liquid)',14,RED,a='middle')+T(ox+385,205,'liquid',14,GRY,a='end')+T(ox+400,158,'boiling (liquid + gas)',14,RED,a='middle')+T(ox+530,150,'gas',14,GRY)
    b+=L(ox,270,ox+230,270,GRY,1,'5 4')+L(ox,170,ox+330,170,GRY,1,'5 4')+T(ox-8,275,'m.p.',13,a='end')+T(ox-8,175,'b.p.',13,a='end')
    return D('heating-curve','Heating Curve of a Pure Substance',b,'Temperature against heat added showing solid warming, a flat melting plateau, liquid warming, a flat boiling plateau and gas warming.',['heating curve','melting point','boiling point','change of state','states of matter','cooling curve','latent heat'],h=440)
def charles():
    ox,oy=330,320;b=A(110,oy,720,oy,INK,2.2)+A(ox,oy+0,ox,100,INK,2.2)+T(720,oy+24,'Temperature (°C)',14,a='end')+T(ox+8,96,'Volume (V)',14,a='start')
    b+=L(150,oy-0,150,oy+0,INK,0)+L(ox-180,oy,ox+330,oy-230,BLUE,3.2)+L(ox-180,oy,ox-110,oy-30,BLUE,3.2,'6 4') if False else L(ox-180,oy,ox+330,oy-215,BLUE,3.2)
    b+=L(ox-180,oy-12,ox-180,oy+12,RED,2.5)+T(ox-180,oy+34,'−273 °C',14,RED)+T(ox+6,oy+20,'0',14,a='start')+T(560,160,'V is proportional to T (constant P, n)',15,BLUE)
    b+=T(400,430,'Extrapolated line meets the temperature axis at −273 °C (absolute zero, 0 K).',14,GRY)
    return D('charles-law-graph','Charles’ Law: Volume against Temperature',b,'Straight-line graph of gas volume against temperature in degrees Celsius that extrapolates to zero volume at minus 273 degrees Celsius.',['charles','volume and temperature','absolute zero','gas laws','-273'],h=450)
def twostep():
    ox,oy=110,380;b=A(ox,oy,ox+600,oy,INK,2.2)+A(ox,oy,ox,90,INK,2.2)+T(ox+600,oy+24,'Reaction progress',14,a='end')+T(ox-10,84,'Energy',14,a='end')
    b+=P(f'M{ox+20},300 L{ox+90},300 C{ox+130},300 {ox+130},140 {ox+190},140 C{ox+250},140 {ox+250},230 {ox+300},230 C{ox+350},230 {ox+350},120 {ox+410},120 C{ox+470},120 {ox+470},330 {ox+520},330 L{ox+580},330',s=BLUE,sw=3.5)
    b+=T(ox+55,290,'Reactants',14,b=True)+T(ox+540,322,'Products',14,b=True)+T(ox+300,255,'intermediate',14,PUR)+T(ox+190,125,'TS₁',14,RED)+T(ox+410,105,'TS₂',14,RED)
    b+=T(400,430,'Two-step mechanism: the step with the higher peak (TS₂) is the slow, rate-determining step.',14,GRY)
    return D('two-step-energy-profile','Energy Profile of a Two-Step Reaction',b,'Energy profile with two peaks and an intermediate in between, reactants on the left and lower-energy products on the right.',['intermediate','rate determining','two step','transition state','mechanism','multi-step'],h=450)
def dotcross():
    def atom(x,y,s,c='#fff'): return C(x,y,22,c,INK,2.3)+T(x,y+6,s,17,b=True)
    def e(x,y,cross=False): return (L(x-4,y-4,x+4,y+4,RED,2)+L(x-4,y+4,x+4,y-4,RED,2)) if cross else C(x,y,3.6,BLUE,BLUE,1)
    b=''
    # H2O
    b+=atom(190,150,'O')+atom(120,215,'H')+atom(260,215,'H')+e(170,127)+e(210,127,True)+e(170,173)+e(210,173,True)+e(145,170,True)+e(142,190)+e(235,170,True)+e(238,190)
    b+=T(190,270,'H₂O',16,b=True)
    # CO2
    b+=atom(520,150,'C')+atom(440,150,'O')+atom(600,150,'O')+e(474,142)+e(474,158,True)+e(486,142,True)+e(486,158)+e(554,142)+e(554,158,True)+e(566,142,True)+e(566,158)
    b+=T(520,215,'CO₂',16,b=True)+T(520,245,'(two double bonds)',13,GRY)
    # CH4
    b+=atom(190,360,'C')+atom(190,300,'H')+atom(190,420,'H')+atom(130,360,'H')+atom(250,360,'H')+e(185,327)+e(195,327,True)+e(185,393)+e(195,393,True)+e(157,355)+e(157,365,True)+e(223,355)+e(223,365,True)
    b+=T(190,455,'CH₄',16,b=True)
    # N2
    b+=atom(480,360,'N')+atom(560,360,'N')+e(518,345)+e(518,360,True)+e(518,375)+e(522,345,True)+e(522,360)+e(522,375,True)+e(452,350)+e(452,370,True)+e(588,350)+e(588,370,True)
    b+=T(520,415,'N₂ (triple bond)',16,b=True)+T(400,478,'● and ✕ show electrons from different atoms; shared pairs sit in the overlap.',13,GRY)
    return D('dot-and-cross-diagrams','Dot-and-Cross Diagrams of Covalent Molecules',b,'Dot and cross bonding diagrams for water, carbon dioxide, methane and nitrogen showing shared electron pairs between atoms.',['dot and cross','dot-and-cross','covalent bond','lewis structure','electron sharing','covalent compound','bonding diagram'],h=500)
ALL=[heating,charles,twostep]
def build(): return [f() for f in ALL]
