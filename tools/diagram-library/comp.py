from common import *
import math
def D(id,title,body,alt,kw,w=W,h=H): return dict(id=id,title=title,svg=svg(title,body,w,h),alt=alt,kw=kw,subject='computer',mode='labelled')
def actor(x,y,name):
    return C(x,y-34,11,'#fff',INK,2.5)+L(x,y-23,x,y+10)+L(x-20,y-12,x+20,y-12)+L(x,y+10,x-16,y+36)+L(x,y+10,x+16,y+36)+T(x,y+56,name,15,b=True)
def usecase():
    b=R(230,70,340,360,'#f9fafb',INK,2.5)+T(400,95,'Online Banking System',16,b=True,i=True)
    ucs=[('Login',130),('View balance',185),('Transfer funds',240),('Pay bills',295),('View statement',350),('Manage accounts',405)]
    for n,y in ucs: b+=E(400,y,95,24,'#dbeafe',BLUE,2.2)+T(400,y+5,n,14)
    b+=actor(110,250,'Customer')+actor(690,250,'Bank Staff')
    for n,y in ucs[:5]: b+=L(130,235,305,y,GRY,1.6)
    for n,y in (ucs[0],ucs[5],ucs[2]): b+=L(670,235,495,y,GRY,1.6)
    b+=L(130,235,305,405,GRY,1.6) if False else ''
    return D('use-case-online-banking','Use Case Diagram: Online Banking System',b,'Use case diagram with actors Customer and Bank Staff outside a system boundary and use cases Login, View balance, Transfer funds, Pay bills, View statement and Manage accounts inside it, joined by association lines.',['use case','online banking','actor','use-case'],h=460)
def sequence(parts,msgs,title,id_,alt,kw,h=470):
    n=len(parts);xs=[100+i*(600/(n-1)) for i in range(n)];b=''
    for x,p in zip(xs,parts): b+=R(x-70,70,140,36,'#dbeafe',BLUE,2.2,6)+T(x,94,p,14,b=True)+L(x,106,x,h-30,GRY,1.6,'6 4')
    y=140
    for a,bb,t,ret in msgs:
        x1,x2=xs[a],xs[bb]
        b+=A(x1,y,x2+(-0 if x2<x1 else 0),y,RED if ret else INK,2.2) if not ret else (L(x1,y,x2,y,RED,2,'7 4')+A(x1+(x2-x1)*0.88,y,x2,y,RED,2.2))
        b+=T((x1+x2)/2,y-7,t,13,RED if ret else INK)
        y+=46
    return D(id_,title,b,alt,kw,h=h)
def seq_food():
    return sequence(['Customer','Food App','Restaurant','Payment','Rider'],[(0,1,'1: browse menu',False),(0,1,'2: place order',False),(1,3,'3: process payment',False),(3,1,'4: payment confirmed',True),(1,2,'5: send order',False),(2,1,'6: order accepted',True),(1,4,'7: assign delivery',False),(4,0,'8: deliver food',True)],'Sequence Diagram: Placing a Food Order','sequence-food-delivery','Sequence diagram with Customer, Food App, Restaurant, Payment and Rider lifelines: the customer browses and places an order, the app takes payment, sends the order to the restaurant, assigns a rider and the rider delivers the food.',['sequence diagram','food delivery','placing an order','lifeline','sequence'],h=520)
def waterfall():
    b='';names=['Requirements','Design','Implementation','Testing','Deployment','Maintenance']
    for i,n in enumerate(names):
        x=70+i*104;y=100+i*50;b+=R(x,y,170,40,'#dbeafe',BLUE,2.2,6)+T(x+85,y+26,n,15,b=True)
        if i<5: b+=A(x+120,y+40,x+120,y+50,INK,2,8) if False else A(x+85,y+40,x+85,y+50,INK,2,8)
    return D('waterfall-model','Waterfall Model of Software Development',b.replace('<svg',''),'Six stages Requirements, Design, Implementation, Testing, Deployment and Maintenance arranged as a descending staircase, each stage flowing into the next.',['waterfall','sdlc','software development life cycle','stages of sdlc','software development'],w=820,h=420)
def flowchart():
    b=R(80,70,150,44,'#bbf7d0',GRN,2.5,22)+T(155,98,'Start / End',15,b=True)
    b+=POLY([(80,200),(230,200),(215,250),(65,250)],'#dbeafe',BLUE,2.5).replace('65,250','95,250').replace('215,250','215,250')+T(150,232,'Input / Output',15,b=True)
    b+=R(80,300,150,50,'#fef3c7',ORG,2.5)+T(155,330,'Process',15,b=True)
    b+=POLY([(500,70),(590,115),(500,160),(410,115)],'#fecaca',RED,2.5)+T(500,121,'Decision',15,b=True)
    b+=C(500,230,26,'#e9d5ff',PUR,2.5)+T(500,236,'A',16,b=True)+T(620,235,'Connector',15,a='start')
    b+=A(500,330,500,380,INK,2.5)+T(500,405,'Flow line',15,b=True)
    b+=T(260,98,'terminator',13,GRY,a='start')+T(260,232,'data entry / display',13,GRY,a='start')+T(260,330,'an operation or calculation',13,GRY,a='start')+T(610,120,'Yes / No branch',13,GRY,a='start')
    return D('flowchart-symbols','Flowchart Symbols',b,'Standard flowchart symbols: oval terminator, parallelogram input/output, rectangle process, diamond decision, circle connector and an arrowed flow line.',['flowchart','flow chart','symbols','algorithm','decision','terminator'],h=440)
def activity():
    b=C(400,80,12,INK,INK,1)+A(400,92,400,125,INK,2.2)+R(320,125,160,36,'#dbeafe',BLUE,2.2,18)+T(400,149,'Receive order',14)+A(400,161,400,192,INK,2.2)
    b+=POLY([(400,192),(430,222),(400,252),(370,222)],'#fff',INK,2.5)+T(300,226,'stock available?',13,a='end')
    b+=A(430,222,540,222,INK,2.2)+T(485,214,'yes',13)+R(540,204,150,36,'#dbeafe',BLUE,2.2,18)+T(615,228,'Pack items',14)
    b+=A(400,252,400,300,INK,2.2)+T(412,282,'no',13,a='start')+R(320,300,160,36,'#fee2e2',RED,2.2,18)+T(400,324,'Notify customer',14)
    b+=L(615,240,615,368,INK,2.2)+L(400,336,400,368,INK,2.2)+L(400,368,615,368,INK,2.2)+A(508,368,508,392,INK,2.2) 
    b+=C(508,412,12,'#fff',INK,2.5)+C(508,412,6,INK,INK,1)
    return D('activity-diagram','Activity Diagram: Processing an Order',b,'Activity diagram with start node, action Receive order, a decision on stock availability leading to Pack items or Notify customer, merging into an end node.',['activity diagram','activity-diagram','workflow','uml'],h=450)
def stack_queue():
    b=T(200,90,'Stack (LIFO)',18,b=True)+R(140,130,120,40,'#dbeafe',BLUE,2.2)+R(140,170,120,40,'#dbeafe',BLUE,2.2)+R(140,210,120,40,'#dbeafe',BLUE,2.2)+R(140,250,120,40,'#dbeafe',BLUE,2.2)
    for i,v in enumerate(('D','C','B','A')): b+=T(200,157+i*40,v,17,b=True)
    b+=A(200,102,200,125,RED,2.5)+T(300,120,'push / pop at the top',14,RED,a='start')+T(200,320,'last in, first out',14,GRY)
    b+=T(570,90,'Queue (FIFO)',18,b=True)
    for i,v in enumerate(('A','B','C','D')): b+=R(430+i*62,170,62,50,'#dcfce7',GRN,2.2)+T(461+i*62,202,v,17,b=True)
    b+=A(405,195,428,195,GRN,2.5)+T(410,160,'enqueue (rear)',14,GRN,a='start') if False else ''
    b+=A(690,246,690,226,GRN,2,8) if False else ''
    b+=T(430,150,'front',14,RED,a='start')+T(630,150,'rear',14,RED,a='end')+A(400,250,430+0,205,GRN,2) if False else ''
    b+=A(380,195,428,195,RED,2.5)+T(375,175,'dequeue',14,RED,a='end')+A(740,195,680,195,GRN,2.5) if False else ''
    b+=A(740,195,682,195,GRN,2.5)+T(745,175,'enqueue',14,GRN,a='end')+A(428,195,380,195,RED,2.5)+T(374,185,'dequeue',14,RED,a='end')+T(570,260,'first in, first out',14,GRY)
    return D('stack-and-queue','Stack and Queue',b,'A stack with push and pop at the top following last-in first-out, and a queue with enqueue at the rear and dequeue at the front following first-in first-out.',['stack','queue','lifo','fifo','push','pop','enqueue','dequeue','data structure'],h=380)
def tree():
    b=''
    nodes={'Root':(400,90),'B':(250,200),'C':(550,200),'D':(170,320),'E':(330,320),'F':(470,320),'G':(630,320)}
    for a,c in (('Root','B'),('Root','C'),('B','D'),('B','E'),('C','F'),('C','G')): b+=L(nodes[a][0],nodes[a][1]+22,nodes[c][0],nodes[c][1]-22,INK,2.2)
    for n,(x,y) in nodes.items(): b+=C(x,y,24,'#dbeafe',BLUE,2.4)+T(x,y+5,n if n!='Root' else 'R',16,b=True)
    b+=T(462,95,'root node',14,GRY,a='start')+T(170,368,'leaf',14,GRY)+T(630,368,'leaf',14,GRY)+T(150,200,'parent / child',14,GRY)
    return D('binary-tree','Tree Data Structure',b,'A tree with a root node, two children and four leaf nodes at the bottom level.',['tree','binary tree','root','leaf','node','hierarchical'],h=400)
ALL=[usecase,seq_food,waterfall,flowchart,activity,stack_queue,tree]
def build(): return [f() for f in ALL]
