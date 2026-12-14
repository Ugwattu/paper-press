import math,html
W,H=800,460
INK='#1f2937';BLUE='#2563eb';RED='#dc2626';GRN='#059669';GRY='#9ca3af';LIGHT='#f3f4f6';ORG='#d97706';PUR='#7c3aed'
def esc(s): return html.escape(str(s),quote=True)
def svg(title,body,w=W,h=H,sub=None):
    t=f'<text x="{w/2}" y="30" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="21" font-weight="700" fill="{INK}">{esc(title)}</text>'
    if sub: t+=f'<text x="{w/2}" y="52" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="14" fill="#6b7280">{esc(sub)}</text>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><rect width="{w}" height="{h}" fill="#ffffff"/>{t}{body}</svg>'
def L(x1,y1,x2,y2,c=INK,w=2.5,d=None):
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{c}" stroke-width="{w}" stroke-linecap="round"'+(f' stroke-dasharray="{d}"' if d else '')+'/>'
import re as _re
_NARROW=set("iljtfI.,:;'| ()[]!")
def _w(t,sz):
    w=0
    for ch in t:
        if ch in _NARROW: w+=0.28
        elif ch in 'mwMW': w+=0.85
        elif ch.isupper(): w+=0.70
        elif ch.isdigit(): w+=0.56
        else: w+=0.53
    return w*sz
def T(x,y,s,size=16,c=INK,a='middle',b=False,i=False):
    s=str(s);parts=[p for p in _re.split(r'([\^_]\{[^}]*\})',s) if p]
    segs=[]
    for p in parts:
        m=_re.match(r'([\^_])\{([^}]*)\}$',p)
        if m: segs.append((m.group(2),size*0.68,-size*0.38 if m.group(1)=='^' else size*0.22))
        else: segs.append((p,size,0))
    attrs=(' font-weight="700"' if b else '')+(' font-style="italic"' if i else '')
    if len(segs)==1 and segs[0][2]==0:
        return f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{a}" font-family="Arial,Helvetica,sans-serif" font-size="{size}" fill="{c}"{attrs}>{esc(s)}</text>'
    tot=sum(_w(t,sz) for t,sz,_ in segs);cx=x-tot/2 if a=='middle' else (x-tot if a=='end' else x);out=''
    for t,sz,dy in segs:
        out+=f'<text x="{cx:.1f}" y="{y+dy:.1f}" text-anchor="start" font-family="Arial,Helvetica,sans-serif" font-size="{sz:.1f}" fill="{c}"{attrs} xml:space="preserve">{esc(t)}</text>';cx+=_w(t,sz)
    return out
def R(x,y,w,h,f='none',s=INK,sw=2.5,rx=0): return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx}" fill="{f}" stroke="{s}" stroke-width="{sw}"/>'
def C(x,y,r,f='none',s=INK,sw=2.5): return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{f}" stroke="{s}" stroke-width="{sw}"/>'
def E(x,y,rx,ry,f='none',s=INK,sw=2.5,rot=0): return f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{f}" stroke="{s}" stroke-width="{sw}" transform="rotate({rot} {x:.1f} {y:.1f})"/>'
def P(d,f='none',s=INK,sw=2.5,extra=''): return f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'
def POLY(pts,f='none',s=INK,sw=2.5): return f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x,y in pts)}" fill="{f}" stroke="{s}" stroke-width="{sw}" stroke-linejoin="round"/>'
def A(x1,y1,x2,y2,c=INK,w=2.5,head=11):
    a=math.atan2(y2-y1,x2-x1);p=[(x2,y2),(x2-head*math.cos(a-0.4),y2-head*math.sin(a-0.4)),(x2-head*math.cos(a+0.4),y2-head*math.sin(a+0.4))]
    bx,by=x2-head*0.7*math.cos(a),y2-head*0.7*math.sin(a)
    return L(x1,y1,bx,by,c,w)+POLY(p,c,c,1)
def AX(x,y,w,h,xl='',yl='',c=INK):
    return A(x,y,x+w,y,c,2.2)+A(x,y,x,y-h,c,2.2)+T(x+w,y+20,xl,14,a='end')+T(x-8,y-h+4,yl,14,a='end')
def sine(x0,y0,amp,wl,cycles,steps=160,ph=0,c=BLUE,w=3):
    pts=[]
    for i in range(steps*cycles+1):
        x=x0+wl*cycles*i/(steps*cycles);pts.append((x,y0-amp*math.sin(2*math.pi*i/steps+ph)))
    return P('M'+' L'.join(f'{x:.1f},{y:.1f}' for x,y in pts),s=c,sw=w)
# circuit symbols (horizontal unless v=True), centred at (x,y), length ~ l
def res(x,y,l=70,v=False,label='',lc=INK):
    if not v: s=L(x-l/2-25,y,x-l/2,y)+R(x-l/2,y-11,l,22)+L(x+l/2,y,x+l/2+25,y)+(T(x,y-18,label,15,lc) if label else '')
    else: s=L(x,y-l/2-25,x,y-l/2)+R(x-11,y-l/2,22,l)+L(x,y+l/2,x,y+l/2+25)+(T(x+20,y+5,label,15,lc,a='start') if label else '')
    return s
def battery(x,y,v=True,label=''):
    if v: return L(x,y-45,x,y-10)+L(x-18,y-10,x+18,y-10,w=3)+L(x-9,y+2,x+9,y+2,w=3.5)+L(x,y+2,x,y+45)+T(x+26,y-8,'+',14,a='start')+T(x+26,y+16,'−',16,a='start')+(T(x-26,y+4,label,15,a='end') if label else '')
    return L(x-45,y,x-10,y)+L(x-10,y-18,x-10,y+18,w=3)+L(x+2,y-9,x+2,y+9,w=3.5)+L(x+2,y,x+45,y)+(T(x,y+38,label,15) if label else '')
def cap(x,y,v=False,label=''):
    if not v: return L(x-45,y,x-7,y)+L(x-7,y-20,x-7,y+20,w=3.5)+L(x+7,y-20,x+7,y+20,w=3.5)+L(x+7,y,x+45,y)+(T(x,y-30,label,15) if label else '')
    return L(x,y-45,x,y-7)+L(x-20,y-7,x+20,y-7,w=3.5)+L(x-20,y+7,x+20,y+7,w=3.5)+L(x,y+7,x,y+45)+(T(x+30,y+5,label,15,a='start') if label else '')
def ind(x,y,label='',l=90):
    n=4;r=l/(2*n);d=f'M{x-l/2-20},{y} L{x-l/2},{y} '
    for i in range(n): d+=f'a{r},{r} 0 0 1 {2*r},0 '
    d+=f'L{x+l/2+20},{y}'
    return P(d)+(T(x,y-r-8,label,15) if label else '')
def acsrc(x,y,label='',v=False):
    return C(x,y,22)+P(f'M{x-13},{y} q6.5,-12 13,0 t13,0',sw=2)+L(x,y-22,x,y-45)+L(x,y+22,x,y+45)+(T(x-32,y+5,label,15,a='end') if label else '')
def diode(x,y,label=''):
    return L(x-45,y,x-14,y)+POLY([(x-14,y-16),(x-14,y+16),(x+14,y)],INK)+L(x+14,y-16,x+14,y+16,w=3)+L(x+14,y,x+45,y)+(T(x,y-26,label,15) if label else '')
def dot(x,y,c=INK): return C(x,y,4.5,c,c,1)
def switch(x,y,label=''):
    return L(x-35,y,x-14,y)+dot(x-14,y)+L(x-14,y,x+22,y-22)+dot(x+22,y)+L(x+22,y,x+45,y)+(T(x,y-34,label,14) if label else '')
def meter(x,y,sym,c=INK): return C(x,y,18,'#fff',c)+T(x,y+6,sym,18,c,b=True)
