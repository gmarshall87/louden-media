from PIL import Image, ImageDraw, ImageFilter
import numpy as np, sys
R='/home/claude/louden-media/'
base=Image.open(R+'generated/2026-12-11-bg-front-angle-disc-ai.jpg').convert('RGBA')
lg=Image.open(R+'tools/logo_crop.png').convert('RGBA')
S=1200; C=S//2; RAD=590
def flat(variant):
    f=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(f)
    def circ(r,fill): d.ellipse([C-r,C-r,C+r,C+r],fill=fill)
    if variant=='pale':
        circ(RAD,(255,255,255,255)); circ(RAD-26,(24,62,160,255)); circ(RAD-70,(255,255,255,255)); circ(RAD-82,(238,242,251,255))
        inner=RAD-82
    else:
        circ(RAD,(255,255,255,255)); circ(RAD-30,(30,74,184,255))
        inner=RAD-30
    import math
    s=(inner*0.90*2)/math.hypot(lg.width,lg.height)
    l2=lg.resize((int(lg.width*s),int(lg.height*s)),Image.LANCZOS)
    pos=(C-l2.width//2, C-l2.height//2+6)
    if variant=='blue':
        a=l2.split()[3].filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(1.2))
        key=Image.new('RGBA',l2.size,(255,255,255,0)); key.putalpha(a)
        f.alpha_composite(key,pos)
    f.alpha_composite(l2,pos)
    return f
def coeffs(dst,src):
    A=[];B=[]
    for (x,y),(u,v) in zip(dst,src):
        A.append([x,y,1,0,0,0,-u*x,-u*y]); A.append([0,0,0,x,y,1,-v*x,-v*y]); B+= [u,v]
    return np.linalg.solve(np.array(A,float),np.array(B,float)).tolist()
T=lambda x: 575+0.161*(x-440); Bm=lambda x: 925-0.218*(x-440)
def place(variant,xl=592,xr=742,f0=0.05,f1=0.95,out='out.jpg'):
    K=3; W,H=base.width*K,base.height*K
    q=[(xl,T(xl)+f0*(Bm(xl)-T(xl))),(xr,T(xr)+f0*(Bm(xr)-T(xr))),(xr,T(xr)+f1*(Bm(xr)-T(xr))),(xl,T(xl)+f1*(Bm(xl)-T(xl)))]
    dst=[(x*K,y*K) for x,y in q]; src=[(0,0),(S,0),(S,S),(0,S)]
    layer=flat(variant).transform((W,H),Image.PERSPECTIVE,coeffs(dst,src),Image.BICUBIC)
    # soft shadow down-left
    sh=Image.new('RGBA',(W,H),(0,0,0,0)); sa=layer.split()[3].filter(ImageFilter.GaussianBlur(10))
    sh.putalpha(sa.point(lambda v:int(v*0.45))); sh=sh.transform((W,H),Image.AFFINE,(1,0,10,0,1,-12))
    comp=base.resize((W,H),Image.LANCZOS); comp.alpha_composite(sh); comp.alpha_composite(layer)
    o=comp.resize(base.size,Image.LANCZOS).convert('RGB'); o.save(out,quality=94); return o
if __name__=='__main__':
    a=place('pale',out='front-pale.jpg'); b=place('blue',out='front-blue.jpg')
    box=(470,520,880,940)
    s=Image.new('RGB',(830*1+820,840),'white'); s.paste(a.crop(box).resize((820,840)),(0,0)); s.paste(b.crop(box).resize((820,840)),(830,0)); s.save('cmp.jpg',quality=90)
