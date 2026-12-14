import sys,os,cairosvg,glob
from PIL import Image
def sheet(items,out,cols=3,tw=520):
    ims=[]
    for it in items:
        cairosvg.svg2png(bytestring=it['svg'].encode(),write_to='/tmp/_t.png',output_width=tw)
        ims.append(Image.open('/tmp/_t.png').convert('RGB'))
    rows=(len(ims)+cols-1)//cols;rh=max(i.height for i in ims)
    S=Image.new('RGB',(cols*tw+10*(cols+1),rows*(rh+10)+10),'#e5e7eb')
    for k,im in enumerate(ims): S.paste(im,(10+(k%cols)*(tw+10),10+(k//cols)*(rh+10)))
    S.save(out,quality=88)
