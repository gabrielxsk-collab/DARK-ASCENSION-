# Recorta os efeitos da imagem de referência, tira o fundo branco e monta um atlas único
import numpy as np, json, sys
from PIL import Image
from scipy import ndimage as nd
A=np.asarray(Image.open('magias.jpeg').convert('RGB')).astype(float)
H,W,_=A.shape
BG=246.
c2a=np.clip(1-A.min(2)/BG,0,1)             # quanto a cor se afasta do branco
sat=A.max(2)-A.min(2)
# fora = branco/halo ligado à borda; miolos brancos cercados de cor ficam opacos
lum=c2a
fora0=c2a<.42
lab,n=nd.label(fora0)
bordas=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
fora=np.isin(lab,list(bordas))
# bolsões grandes e brancos cercados pelo desenho também são fundo
BURACOS=[(810,410,950,470),(1140,815,1290,960)]  # vãos do anel de fogo e do redemoinho
tam=nd.sum(np.ones_like(lab),lab,range(1,n+1)); claro=nd.mean(A.min(2),lab,range(1,n+1)); 
for i,(t,c) in enumerate(zip(tam,claro),1):
    cy,cx=nd.center_of_mass(lab==i) if t>150 and i not in bordas else (0,0)
    if any(x0<cx<x1 and y0<cy<y1 for x0,y0,x1,y1 in BURACOS): fora|=lab==i
yy,xx=np.mgrid[-4:5,-4:5]; bola=yy**2+xx**2<=20
fresta=fora&~nd.binary_opening(fora,bola)
lf,nf=nd.label(fresta); puro=A[...,1]>249.5      # o miolo do desenho é mais branco que o papel
q=np.r_[0,nd.sum(puro,lf,range(1,nf+1))]/np.maximum(1,np.r_[1,nd.sum(fresta,lf,range(1,nf+1))])
fora&=~((q>.2)[lf]&fresta)
# o que sobrou cercado pelo desenho também é miolo (menos os vãos conhecidos)
l2,n2=nd.label(fora); b2=set(np.unique(np.r_[l2[0],l2[-1],l2[:,0],l2[:,-1]])); c2=nd.center_of_mass(fora,l2,range(1,n2+1))
for i,(cy,cx) in enumerate(c2,1):
    if i not in b2 and not any(x0<cx<x1 and y0<cy<y1 for x0,y0,x1,y1 in BURACOS): fora[l2==i]=False
solido=nd.gaussian_filter((~fora).astype(float),.7)
halo=np.clip((c2a-.035)/.965,0,1)**1.15
alfa=np.maximum(halo,solido)
# cor sem o branco misturado
a=np.clip(c2a,.02,1)[...,None]
cor=np.clip((A-BG*(1-a))/a,0,255)
s=solido[...,None]
rgb=np.clip(cor*(1-s)+A*s,0,255)
R=np.dstack([rgb,alfa*255]).astype(np.uint8)
C={ # nome:(x0,y0,x1,y1)
'raio1':(28,78,112,254),'raio2':(116,82,212,254),'raio3':(214,36,298,254),'raio4':(300,36,398,254),'raio5':(402,40,528,254),
'raioAnel':(545,16,718,254),'raioColuna':(730,4,896,258),'raioLado':(902,84,1142,222),'raioJaula':(1142,36,1262,256),'raioEstrela':(1308,42,1512,254),
'fogoBola':(18,322,207,488),'fogoCorte':(198,296,397,488),'fogoColuna':(396,266,553,488),'fogoExplosao':(554,296,774,488),'fogoAnel':(772,336,988,494),
'fogoTiros':(948,268,1127,444),'fogoFumaca':(1126,272,1318,502),'fogoMet1':(1366,270,1436,462),'fogoMet2':(1444,258,1512,414),'fogoMet3':(1350,270,1384,360),
'geloLanca':(18,568,167,712),'geloCampo':(164,548,358,732),'geloAnel':(356,544,574,732),'geloCristal':(574,494,770,738),'geloTornado':(764,512,944,740),
'geloFloco1':(1030,520,1092,588),'geloFloco2':(958,578,1030,652),'geloFloco3':(1022,658,1068,708),'geloExplosao':(1096,524,1334,754),'geloPrisao':(1334,512,1516,742),
'venBola':(36,814,226,974),'venMonte':(200,800,404,986),'venCaveira':(402,794,570,990),'venNuvem':(566,770,780,990),'venPoca':(770,776,988,992),
'venEspinhos':(992,752,1130,990),'venTornado':(1130,798,1298,984),'venExplosao':(1308,764,1522,988)}
rot,n=nd.label(alfa>.45,structure=np.ones((3,3)))
_,(iy,ix)=nd.distance_transform_edt(rot==0,return_indices=True); dono=rot[iy,ix]
centro=np.array([(0,0)]+nd.center_of_mass(rot>0,rot,range(1,n+1)))
S={}
for k,(x0,y0,x1,y1) in C.items():
    ok=(centro[:,0]>y0)&(centro[:,0]<y1)&(centro[:,1]>x0)&(centro[:,1]<x1); ok[0]=False
    x0,y0,x1,y1=max(0,x0-14),max(0,y0-14),min(W,x1+14),min(H,y1+14)
    p=R[y0:y1,x0:x1].copy(); p[~ok[dono[y0:y1,x0:x1]]]=0
    ys,xs=np.where(p[...,3]>10); p=p[ys.min():ys.max()+1,xs.min():xs.max()+1]; S[k]=p
esc=float(sys.argv[1]) if len(sys.argv)>1 else 1
ims={k:Image.fromarray(p) for k,p in S.items()}
if esc!=1:
    def red(i):
        a=np.asarray(i).astype(float); a[...,:3]*=a[...,3:]/255; w,h=max(1,round(i.width*esc)),max(1,round(i.height*esc))
        b=np.dstack([np.asarray(Image.fromarray(a[...,c].astype(np.float32)).resize((w,h),Image.LANCZOS)) for c in range(4)]); al=np.clip(b[...,3:],1e-3,255); b[...,:3]=np.clip(b[...,:3]*255/al,0,255); b[...,3]=np.clip(b[...,3],0,255); return Image.fromarray(b.astype(np.uint8))
    ims={k:red(i) for k,i in ims.items()}
LA,AL=2048,720
x=y=2; alt=0; pos={}; at=Image.new('RGBA',(LA,AL))
for k,i in sorted(ims.items(),key=lambda q:-q[1].height):
    if x+i.width+3>LA: x=2;y+=alt+3;alt=0
    at.paste(i,(x,y)); pos[k]=[x,y,i.width,i.height]; x+=i.width+3; alt=max(alt,i.height)
print('usado até y=',y+alt)
at.save('atlas.webp',quality=62,alpha_quality=60,method=6); at.save('atlas.png')
json.dump(pos,open('atlas.json','w'))
f=Image.new('RGBA',(LA,AL),(30,26,42,255)); f.alpha_composite(at); f.convert('RGB').save('ver.png')
