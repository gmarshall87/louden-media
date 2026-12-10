"""Place the Louden logo on the frontage illustrations as a royal blue roundel with a white rim.
Usage: python3 front-logo-place.py   (run from the repo root; writes the two -logo files)
The logo gets a thin white outline and the tagline is reversed to white so it reads on blue."""
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, os
R=os.environ.get('LOUDEN_REPO','.')+'/'
lg=Image.open(R+'tools/logo_crop.png').convert('RGBA')
S=1200; C=S//2; RAD=590
def roundel():
    f=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(f)
    def circ(r,fill): d.ellipse([C-r,C-r,C+r,C+r],fill=fill)
    circ(RAD,(255,255,255,255)); circ(RAD-30,(30,74,184,255)); inner=RAD-30
    a=np.asarray(lg).copy(); split=int(0.924*lg.height)
    low=a[split:]; low[low[...,3]>0,:3]=255; a[split:]=low
    L=Image.fromarray(a,'RGBA')
    ys,xs=np.nonzero(a[...,3]>40); cx=(xs.min()+xs.max())/2; cy=(ys.min()+ys.max())/2
    s=(inner*0.90)/np.sqrt((xs-cx)**2+(ys-cy)**2).max()
    l2=L.resize((int(L.width*s),int(L.height*s)),Image.LANCZOS); pos=(int(C-cx*s),int(C-cy*s))
    al=np.asarray(l2.split()[3]).copy(); al[int(split*s)-2:]=0
    key=Image.fromarray(al).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(1.0))
    k=Image.new('RGBA',l2.size,(255,255,255,0)); k.putalpha(key)
    f.alpha_composite(k,pos); f.alpha_composite(l2,pos); return f
def coeffs(dst,src):
    A=[];B=[]
    for (x,y),(u,v) in zip(dst,src):
        A.append([x,y,1,0,0,0,-u*x,-u*y]); A.append([0,0,0,x,y,1,-v*x,-v*y]); B+=[u,v]
    return np.linalg.solve(np.array(A,float),np.array(B,float)).tolist()
def place(src,out,quad):
    base=Image.open(R+src).convert('RGBA'); K=3; W,H=base.width*K,base.height*K
    dst=[(x*K,y*K) for x,y in quad]; sq=[(0,0),(S,0),(S,S),(0,S)]
    layer=roundel().transform((W,H),Image.PERSPECTIVE,coeffs(dst,sq),Image.BICUBIC)
    sh=Image.new('RGBA',(W,H),(0,0,0,0)); sh.putalpha(layer.split()[3].filter(ImageFilter.GaussianBlur(10)).point(lambda v:int(v*0.45)))
    sh=sh.transform((W,H),Image.AFFINE,(1,0,10,0,1,-12))
    comp=base.resize((W,H),Image.LANCZOS); comp.alpha_composite(sh); comp.alpha_composite(layer)
    comp.resize(base.size,Image.LANCZOS).convert('RGB').save(R+out,quality=94)
if __name__=='__main__':
    # angled frontage: the quad follows the wall's top and bottom edges
    T=lambda x: 575+0.161*(x-440); B=lambda x: 925-0.218*(x-440)
    q=lambda xl,xr,f0,f1:[(xl,T(xl)+f0*(B(xl)-T(xl))),(xr,T(xr)+f0*(B(xr)-T(xr))),(xr,T(xr)+f1*(B(xr)-T(xr))),(xl,T(xl)+f1*(B(xl)-T(xl)))]
    place('generated/2026-12-11-bg-front-angle-disc-ai.jpg','generated/2026-12-11-bg-front-angle-logo-v2-ai.jpg',q(590,744,0.04,0.96))
    # square-on frontage: a plain circle centred on the old disc
    cx,cy,r=551,646,112
    place('generated/2026-12-11-bg-front-ai.jpg','generated/2026-12-11-bg-front-logo-v2-ai.jpg',[(cx-r,cy-r),(cx+r,cy-r),(cx+r,cy+r),(cx-r,cy+r)])
