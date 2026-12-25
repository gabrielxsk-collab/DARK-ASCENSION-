// Modelos em voxels: personagem e inimigos (usados no 3D, no 2D e nos cards)
// Prefixo da cor: '*' brilha, '~' é gelatina translúcida
const MOD=(()=>{
const hs=(x,y,z)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1440662683)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const lerp=(a,b,k)=>a+(b-a)*k;
const ruido=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),i=x-X,j=y-Y,k=z-Z,f=(c)=>lerp(lerp(hs(X,Y,Z+c),hs(X+1,Y,Z+c),i),lerp(hs(X,Y+1,Z+c),hs(X+1,Y+1,Z+c),i),j);return lerp(f(0),f(1),k)};
const cor=(c,x,y,z)=>{while(typeof c=='function')c=c(x,y,z);return Array.isArray(c)?c[Math.floor((hs(x>>1,y>>1,z>>1)*.65+hs(x,y,z)*.35)*c.length)]:c};
const mancha=(a,b,lim=.6,esc=4,sem=0)=>(x,y,z)=>ruido(x/esc+sem,y/esc+7,z/esc+3)>lim?b:a;
class Parte{constructor(n,piv,pai){this.n=n;this.piv=piv;this.pai=pai;this.d=new Map()}
p(x,y,z,c){c=cor(c,x,y,z);const k=x+','+y+','+z;c?this.d.set(k,c):this.d.delete(k);return this}
b(x0,y0,z0,x1,y1,z1,c){for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)this.p(x,y,z,c);return this}
// bloco com os cantos chanfrados
r(x0,y0,z0,x1,y1,z1,c){for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)if((x==x0||x==x1)+(y==y0||y==y1)+(z==z0||z==z1)<2)this.p(x,y,z,c);return this}
e(cx,cy,cz,rx,ry,rz,c,f){for(let x=Math.floor(cx-rx);x<=cx+rx;x++)for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let z=Math.floor(cz-rz);z<=cz+rz;z++)if(((x-cx)/rx)**2+((y-cy)/ry)**2+((z-cz)/rz)**2<=1&&(!f||f(x,y,z)))this.p(x,y,z,c);return this}
l(a,b,r,c){const n=Math.ceil(Math.max(...a.map((v,i)=>Math.abs(b[i]-v))))||1;for(let i=0;i<=n;i++){const q=a.map((v,j)=>Math.round(lerp(v,b[j],i/n)));this.b(q[0],q[1],q[2],q[0]+r-1,q[1]+r-1,q[2]+r-1,c)}return this}}
const bolhas=(P,c,l)=>{for(const[x,y,z,r]of l)r>1?P.r(x-1,y-1,z-1,x+1,y+1,z+1,c):P.p(x,y,z,c)};
// ---- personagem principal ----
function heroi(){
const capuz=['#5a3594','#6a40a8','#4f2d84','#7347b4'],borda=['#a65fd8','#b970ea','#9a55cc'],manto=['#3d2c78','#483488','#352569'],luva=['#a98fce','#bba2dc'],couro=['#8a5838','#9c6844'],rosto='#0a0716',olho='*#27f2f2',gema='*#2ff0b4',bota=['#46304f','#3a2744'],pedra=['#8c7f78','#a0938a','#776b66'];
const L=[];const parte=(n,piv,pai)=>{const q=new Parte(n,piv,pai);L.push(q);return q};
for(const i of [-1,1])parte(i<0?'pD':'pE',[i*3,7,0]).b(i*3-1,3,-1,i*3+1,7,1,manto).r(i*3-2,0,-2,i*3+2,3,3,bota).b(i*3-1,0,-1,i*3+1,0,2,bota);
const c=parte('corpo',[0,7,0]);
for(let y=2;y<=15;y++){const w=y<9?7.6-(y-2)*.38:y<11?4.9:5.2,d=y<9?5.6-(y-2)*.26:3.7;for(let x=-8;x<=8;x++)for(let z=-6;z<=6;z++){const q=(x/w)**4+(z/d)**4;if(q>1)continue;const frente=z>d-2.2,ax=Math.abs(x);
if(y<9&&frente&&ax<=(9-y)*.22){if(z>d-3)continue}
c.p(x,y,z,y<=2||frente&&y<9&&ax<=(9-y)*.22+1.6&&ax<4?borda:manto)}}
c.b(-5,9,-4,5,10,4,couro).b(-1,9,5,1,10,5,'#d8cbb8').p(0,9,5,'#8fb8c8');
for(const i of [-1,1])c.b(i*2,11,4,i*2,15,4,borda);c.b(-1,13,4,1,14,5,gema).p(0,15,5,gema).p(0,12,5,gema);
const h=parte('cab',[0,16,0],'corpo');
h.e(0,22,-.5,8.3,7.4,7.8,capuz).e(0,17.5,-.5,7.6,2.6,6.6,capuz);
h.e(0,28.5,-3,4.2,3,4.2,capuz).e(0,30.5,-5,2.6,2,2.8,capuz).b(-1,31,-8,1,31,-6,capuz);
const vao=(x,y)=>Math.abs(x)<=(y<=21?5:5-(y-21)*1.05)&&y>=16&&y<=25;
for(let x=-8;x<=8;x++)for(let y=14;y<=28;y++){if(vao(x,y)){for(let z=5;z<=9;z++)h.p(x,y,z,null);h.b(x,y,3,x,y,4,rosto)}
else if(vao(x-1,y)||vao(x+1,y)||vao(x,y-1)||vao(x-1,y-1)||vao(x+1,y-1))h.b(x,y,4,x,y,8-(y>24?1:0),borda)}
const o1=parte('olhos',[0,20,0],'cab'),o2=parte('olhosX',[0,20,0],'cab');for(const i of [-1,1]){o1.b(i*3-(i<0?0:1),19,5,i*3+(i<0?1:0),21,5,olho);for(let q=-1;q<=1;q++)o2.p(i*3+q,20+q,5,olho).p(i*3+q,20-q,5,olho)}
for(const i of [-1,1]){const a=parte(i<0?'bD':'bE',[i*6,14,0],'corpo');
a.r(i*8-2,12,-2,i*8+2,15,2,capuz).b(i*8-2,12,-2,i*8+2,12,2,borda).b(i*8-1,8,-1,i*8+1,11,1,manto).r(i*8-2,6,-2,i*8+2,8,2,manto).b(i*8-2,6,-1,i*8+2,6,1,borda).r(i*8-1,3,-1,i*8+1,5,2,luva).b(i*8-1,4,0,i*8+1,4,1,luva)}
const k=parte('capa',[0,15,-4],'corpo');
for(let y=1;y<=15;y++){const w=Math.round(4.5+(15-y)*.27);for(let x=-w;x<=w;x++)k.p(x,y,-5,y<=1||Math.abs(x)==w?borda:capuz)}
for(let y=5;y<=11;y++)for(let x=-2;x<=2;x++)if(Math.abs(x)*1.6+Math.abs(y-8)<=3.4)k.p(x,y,-6,gema);
const s=parte('cajado',[-8,4,1],'bD');
s.b(-8,-5,3,-8,19,3,couro).b(-9,8,3,-9,8,3,couro).b(-9,18,2,-7,19,4,pedra);
for(let i=0;i<=11;i++){const a=-2.55+i*.355-1.57+3.14159/2-.18;const x=Math.round(-8+Math.sin(a)*4.4),y=Math.round(24-Math.cos(a)*4.4);if(y<28)s.b(x,y,2,x,y,4,pedra)}
s.b(-9,23,2,-7,26,4,gema).p(-8,27,3,gema).p(-8,22,3,gema).b(-10,24,3,-6,25,3,gema).b(-8,24,1,-8,25,5,gema).p(-8,24,5,'*#c8fff2');
return{u:1.55,r0:11,partes:L}}
// ---- inimigos ----
const GEL=['~#2fd89c','~#3deaae','~#29c48e'],LUZ=['*#35f5b4','*#5dffcb'],PEDRA=['#77718c','#85809a','#69637e','#938ea6'],MUSGO=['#5f7a3c','#73904a'],NOITE=['#3c2f57','#473866','#33284b'],ROSA='*#ff4fa8',OSSO=['#d8d3cf','#e8e4df','#c5bfc0'],MADEIRA=['#6b4a36','#7c5840','#593c2c'],PELEOGRO=['#7a5488','#8a6199','#6c4a7a'];
const LAVA=['*#ff7a1f','*#ffb02e'];
const novo=()=>{const L=[];return[L,(n,piv,pai)=>{const q=new Parte(n,piv,pai);L.push(q);return q}]};
const M_={
slimeP(p){const[L,k]=novo(),gel=p.gel||GEL,claro=p.claro||['*#7dffd2'],c=k('corpo',[0,0,0]);
c.b(-5,0,-5,5,9,5,gel);for(let i=-5;i<=5;i++)for(const a of [-5,5])for(const b of [-5,5]){if(i>=-5)c.p(i,9,a,claro).p(a,9,i,claro).p(a,Math.max(0,i+4),b,claro)}
c.b(-3,9,-3,3,9,3,p.fundo||['~#1fa87c','~#25b487']);
for(const i of [-1,1])c.b(i*2-(i<0?1:0),4,6,i*2+(i<0?0:1),6,6,'#0c1f28');c.b(-1,2,6,1,2,6,'#0c1f28').p(-3,7,6,'#e8fff6');
bolhas(k('orbe',[0,6,0]),LUZ[0],[[9,10,1,2],[-9,5,3,2],[-7,13,-4,1],[7,3,-6,1],[2,15,-3,1]]);return{u:1.55,r0:9,partes:L}},
slimeM(p){const[L,k]=novo(),gel=p.gel||GEL,roxo=p.roxo||['~#5b4a7c','~#6a5890','~#4e3f6c'],c=k('corpo',[0,0,0]);
k('poca',[0,0,0]).e(0,0,1,14,.9,11,gel,(x,y,z)=>hs(x>>1,1,z>>1)>.12||x*x+z*z<90);
c.e(0,2,0,10,14,9,mancha(roxo,gel,.5,5),(x,y)=>y>=0);
c.e(-5,13,2,4,3.4,4,gel).e(5,12,3,4,4,3.6,gel).e(-9,4,2,3,3,3,gel).e(9,5,1,2.6,3,3,gel).e(1,15.5,-1,3,1.6,3,gel);
c.e(0,8,5.5,5,5,4.4,['#4a3a66','#54436f']);
for(const i of [-1,1]){c.b(i*2-(i<0?1:0),8,10,i*2+(i<0?0:1),9,10,ROSA);c.p(i*3,10,10,'#2a1d3e')}c.b(-1,5,10,1,5,10,'#2a1d3e');
for(const[x,z]of [[-11,5],[11,3]])c.r(x-2,0,z-2,x+2,4,z+2,PEDRA);c.p(-6,15,4,'#d8fff0').p(5,15,4,'#d8fff0');
bolhas(k('orbe',[0,8,0]),LUZ[0],[[-12,14,2,2],[8,20,-2,2],[13,10,-3,1],[-6,21,-3,1]]);return{u:1.6,r0:17,partes:L}},
morcego(p){const[L,k]=novo(),pele=p.pele||NOITE,memb=p.memb||['#a83f86','#b94c96','#8c3478'],osso=p.osso||['#2c2142','#352850'],olho=p.olho||ROSA;
const c=k('corpo',[0,12,0]);c.e(0,12,-1,3.4,4,3.2,pele).e(0,11,1.6,2,2.6,1.4,memb);for(const i of [-1,1])c.b(i*2,7,-1,i*2,8,0,osso);
const h=k('cab',[0,16,1],'corpo');h.r(-4,14,-1,4,20,6,pele);for(const i of [-1,1]){h.b(i*3-1,20,1,i*3+1,22,3,pele).b(i*3,23,2,i*3,24,2,pele).b(i*3,20,4,i*3,22,4,memb);h.b(i*2-(i<0?1:0),17,7,i*2+(i<0?0:1),18,7,olho).p(i*2,14,7,'#f4eef8')}
for(const i of [-1,1]){const a=k(i<0?'aD':'aE',[i*3,14,-1],'corpo');
for(let x=0;x<=20;x++){const topo=Math.round(16+(x<8?x*1.05:8.4-(x-8)*.6)),base=Math.round([13,12,12,13,12,11,10,10,11,13,12,11,10,10,11,13,13,12,13,15,16][x]);
for(let y=base;y<=topo;y++)a.p(i*(3+x),y,-1,y>=topo-1||x==8||x==14&&y>base+1?osso:memb)}
a.b(i*11,24,-1,i*11,26,-1,osso)}
return{u:1.5,r0:9,partes:L}},
golem(p){const[L,k]=novo(),pd=p.pedra||PEDRA,luz=p.luz||LUZ,mus=p.musgo||MUSGO,c=k('corpo',[0,10,0]);
c.r(-8,13,-5,8,23,6,pd).r(-6,10,-4,6,13,4,pd).r(-4,8,-3,4,10,3,['#4f4a60','#5a546c']).r(-6,22,-7,6,26,-2,pd);
for(const[x,y]of [[-5,20],[-4,20],[-3,19],[-2,19],[-1,18],[0,18],[1,18],[2,19],[3,20],[4,21],[5,21],[-3,18],[0,17],[1,17],[-2,18],[2,18],[3,19],[-1,17],[1,16],[-4,19]])c.p(x,y,6,luz).p(x,y,7,luz);
c.r(4,25,-7,8,27,-3,mus).b(-7,24,-5,-4,24,-2,mus);
const h=k('cab',[0,22,2],'corpo');h.r(-5,22,-1,5,31,8,pd).b(-4,25,8,4,27,9,'#0b0d16').b(-5,28,8,5,28,9,pd);for(const i of [-1,1])h.b(i*2-(i<0?1:0),25,10,i*2+(i<0?0:1),26,10,luz);
for(const i of [-1,1]){const a=k(i<0?'bD':'bE',[i*10,21,0],'corpo');a.r(i*12-4,17,-4,i*12+4,25,4,pd).b(i*13-1,14,-1,i*13+1,17,1,['#4f4a60']).r(i*14-4,3,-3,i*14+4,14,6,pd).b(i*14-3,1,0,i*14+3,3,6,pd);
a.b(i*14-2,9,7,i*14,11,7,luz).p(i*14+1,8,7,luz);if(i>0)a.b(9,25,-3,14,25,1,mus);
k(i<0?'pD':'pE',[i*5,9,0]).b(i*5-2,4,-2,i*5+2,9,2,['#5a546c','#4f4a60']).r(i*5-3,0,-3,i*5+3,5,4,pd)}
bolhas(k('orbe',[0,28,0]),pd,[[-11,31,-2,2],[9,34,-3,2],[-6,35,-4,1],[13,30,2,1]]);return{u:1.45,r0:18,partes:L}},
aranha(p){const[L,k]=novo(),pele=p.pele||NOITE,man=p.mancha||LUZ,olho=p.olho||ROSA,c=k('corpo',[0,8,0]);
c.e(0,12,-8,7.4,6.6,7.8,(x,y,z)=>y>14&&ruido(x/3+2,1,z/3+5)>.5?man:pele).r(-4,6,-2,4,11,4,pele);
const h=k('cab',[0,9,4],'corpo');h.r(-4,5,3,4,12,10,pele);for(const i of [-1,1]){h.b(i*2-(i<0?1:0),8,11,i*2+(i<0?0:1),9,11,olho).p(i*4,10,10,olho).p(i,11,11,olho);h.b(i*2,3,10,i*2,5,11,p.presa||['#5a4a7c'])}
for(let i=0;i<8;i++){const l=i<4?1:-1,j=i%4,z=[4,1,-1,-4][j],f=[8,3,-3,-9][j];const a=k('pt'+i,[l*4,9,z],'corpo');a.l([l*4,9,z],[l*10,16,z+f*.5],2,pele).l([l*11,15,z+f*.55],[l*15,0,z+f],2,p.pata||['#33284b','#3c2f57'])}
return{u:1.45,r0:15,partes:L}},
esqueleto(p){const[L,k]=novo(),os=p.osso||OSSO,luz=p.luz||LUZ,vazio='#241f30',c=k('corpo',[0,9,0]);
c.b(-3,9,-1,3,10,1,os).b(0,10,0,0,18,0,os).b(-4,18,-1,4,18,1,os);for(const y of [12,14,16]){c.b(-3,y,-2,3,y,2,os).b(-2,y,-1,2,y,1,vazio).p(0,y,2,os)}c.b(-2,13,-1,2,13,1,vazio).b(-2,15,-1,2,15,1,vazio);
if(p.armadura)c.r(-5,13,-3,5,19,3,p.armadura).b(-1,15,4,1,17,4,luz);
const h=k('cab',[0,19,0],'corpo');h.r(-5,20,-4,5,29,5,os).b(-3,19,-2,3,20,5,os).b(-4,23,5,4,25,5,vazio);for(const i of [-1,1])h.b(i*2-(i<0?1:0),23,6,i*2+(i<0?0:1),24,6,luz);for(const x of [-2,0,2])h.p(x,20,6,vazio);h.p(0,22,6,vazio);
for(const i of [-1,1]){const a=k(i<0?'bD':'bE',[i*5,18,0],'corpo');a.r(i*6-1,16,-1,i*6+1,19,1,p.armadura||os).b(i*6,12,0,i*6,16,0,os).b(i*6-(i<0?1:0),7,0,i*6+(i<0?0:1),11,1,os).b(i*6-1,5,0,i*6+1,7,2,os);
k(i<0?'pD':'pE',[i*2,9,0]).b(i*2,5,0,i*2+(i<0?-1:1),9,1,os).b(i*2,1,0,i*2,5,0,os).b(i*2-1,0,-1,i*2+1,1,2,os)}
if(p.espada)k('arma',[-6,6,1],'bD').b(-6,5,1,-6,7,3,MADEIRA).b(-8,6,4,-4,6,4,'#e8b84a').b(-7,6,5,-5,6,24,['#cfd6e6','#e4e9f4','#b8c0d4']).b(-6,6,25,-6,6,26,'#e4e9f4');
else{const a=k('arma',[6,6,1],'bE');for(let i=-9;i<=9;i++){const z=Math.round(5-(i*i)*.055);a.b(6,6+i,z,7,6+i,z+(Math.abs(i)<3?1:0),MADEIRA)}for(let i=-8;i<=8;i++)a.p(6,6+i,0,'#b9b3c6')}
return{u:1.4,r0:12,partes:L}},
zumbi(p){const[L,k]=novo(),pele=p.pele||mancha(['#6f7488','#7d8296','#636679'],['#4fae92','#5cc4a4'],.52,4),roupa=p.roupa||['#2a2436','#332c42','#231e2e'],luz=p.luz||LUZ,c=k('corpo',[0,9,0]);
c.r(-5,9,-3,5,19,3,roupa).b(-1,12,3,1,19,3,pele).b(-5,10,-3,5,10,3,'#1c1826');
const h=k('cab',[0,20,0],'corpo');h.r(-5,20,-5,5,30,5,pele).b(-4,24,5,4,26,5,'#0a0b14').b(-3,21,5,3,21,6,'#2f3a46');for(const i of [-1,1])h.b(i*2-(i<0?1:0),24,6,i*2+(i<0?0:1),25,6,luz);
for(const i of [-1,1]){k(i<0?'bD':'bE',[i*7,17,0],'corpo').b(i*7-2,8,-2,i*7+2,19,2,pele).b(i*7-2,15,-2,i*7+2,19,2,mancha(roupa,pele,.55,3)).b(i*7-2,6,-2,i*7-1,7,0,pele).b(i*7+1,6,-1,i*7+1,7,1,pele);
k(i<0?'pD':'pE',[i*3,9,0]).b(i*3-2,3,-2,i*3+1,9,2,roupa).b(i*3-2,0,-2,i*3+1,3,3,pele)}
return{u:1.5,r0:13,partes:L}},
fantasma(p){const[L,k]=novo(),br=p.claro||['~#d9f3ea','~#e9fbf4','~#c4e6dc'],vd=p.gel||GEL,c=k('corpo',[0,12,0]);
for(let y=9;y<=26;y++){const q=y>17?Math.sqrt(Math.max(0,1-((y-17)/9.5)**2)):1,w=7.4*q+(y<13?(13-y)*.5:0),g=(y-9)/9;for(let x=-10;x<=10;x++)for(let z=-7;z<=7;z++)if((x/w)**2+(z/(w*.8))**2<=1&&!(y<12&&hs(x>>1,3,z>>1)>.35+(y-9)*.3))c.p(x,y,z,hs(x,y,z)*.35+g>.75?br:vd)}
for(const i of [-1,1]){c.b(i*3-1,18,4,i*3+1,22,7,'#101c2a').e(i*9,12,1,2.6,2.4,2.4,vd)}c.b(-1,14,5,1,16,7,'#101c2a');
const r1=k('cauda',[0,10,0],'corpo');for(let y=-2;y<=9;y++){const w=1+(y+2)*.38,x0=Math.round(Math.sin(y*.55)*2.2);r1.e(x0,y,0,w+.2,.9,w*.8+.2,vd)}
bolhas(k('orbe',[0,14,0]),LUZ[0],[[-11,18,2,1],[11,20,0,2],[-9,25,-3,1],[10,7,3,2],[-10,8,0,1]]);return{u:1.45,r0:12,partes:L}},
ogro(p){const[L,k]=novo(),pele=p.pele||mancha(PELEOGRO,['#5a4a78','#4fae98'],.66,4),pano=p.pano||['#a8935c','#b9a468','#93804e'],luz=p.luz||LUZ,c=k('corpo',[0,9,0]);
c.r(-7,9,-5,7,15,5,pele).r(-10,14,-6,10,24,5,pele).r(-7,22,-7,7,26,2,pele).b(-1,14,5,0,21,6,['#6a4878']).b(-6,18,6,-2,20,6,pele).b(1,18,6,5,20,6,pele);
c.b(-8,9,-6,8,11,6,pano).b(-3,4,6,3,9,6,pano).b(-1,2,6,1,4,6,pano).b(-3,5,-6,3,9,-6,pano);
const h=k('cab',[0,24,3],'corpo');h.r(-4,23,1,4,31,9,pele).b(-3,26,9,3,28,9,['#4a3558']).b(-3,24,9,3,24,10,'#2a1d30');for(const i of [-1,1]){h.b(i*2-(i<0?1:0),27,10,i*2+(i<0?0:1),27,10,luz).p(i*2,25,10,'#f0e8d8').b(i*4,30,4,i*5,32,5,'#8f9a94').b(i*5,33,4,i*5,35,4,'#b6c4bc').b(i*5,27,4,i*6,28,5,pele)}
for(const i of [-1,1]){const a=k(i<0?'bD':'bE',[i*11,22,0],'corpo');a.r(i*13-3,15,-4,i*13+3,25,4,pele).r(i*14-3,6,-2,i*14+3,16,5,pele).r(i*14-3,2,-2,i*14+3,7,6,pele);
k(i<0?'pD':'pE',[i*4,9,0]).r(i*4-3,2,-3,i*4+3,10,3,pele).b(i*4-3,0,-3,i*4+3,2,5,pele)}
const t=k('arma',[-14,4,2],'bD');for(let i=0;i<=20;i++){const w=i<6?1:i<10?2:3;t.r(-14-w,4-w+1,i+2,-14+w,4+w+1,i+2,p.clava||MADEIRA).b(-14-w+1,4-w+2,i+2,-14+w-1,4+w,i+2,p.clava||MADEIRA)}
return{u:1.5,r0:19,partes:L}},
mago(p){const[L,k]=novo(),capa=p.capa||['#3a2850','#432f5e','#312243'],bd=p.borda||['#7b4a90','#8a559f'],luz=p.luz||LUZ,rosto='#07060f',c=k('corpo',[0,8,0]);
for(let y=1;y<=20;y++){const w=y<13?7.2-(y-1)*.28:4.6,d=y<13?5.4-(y-1)*.18:3.4;for(let x=-8;x<=8;x++)for(let z=-6;z<=6;z++){if((x/w)**2+(z/d)**2>1||y<3&&hs(x>>1,y,z>>1)>.55)continue;const ax=Math.abs(x),fr=z>1;c.p(x,y,z,fr&&ax<=2&&y<19?(ax==2?bd:['#241833','#2b1d3d']):y==3&&ax>3?bd:capa)}}
c.b(-1,16,4,1,17,4,luz).p(0,15,4,luz).b(-3,12,4,3,12,4,'#6b5138');
const h=k('cab',[0,20,0],'corpo');h.e(0,25,0,6,6.4,6,capa).e(0,31,-2,3.3,3,3.3,capa).b(-1,33,-4,1,35,-2,capa).b(-1,35,-7,1,36,-4,bd);
const vao=(x,y)=>Math.abs(x)<=(y<=24?3:3-(y-24))&&y>=20&&y<=27;for(let x=-6;x<=6;x++)for(let y=18;y<=29;y++){if(vao(x,y)){for(let z=4;z<=7;z++)h.p(x,y,z,null);h.p(x,y,3,rosto)}else if(vao(x-1,y)||vao(x+1,y)||vao(x,y-1))h.b(x,y,3,x,y,6,bd)}
for(const i of [-1,1])h.b(i*2-(i<0?0:1),23,4,i*2+(i<0?1:0),24,4,luz);
for(const i of [-1,1]){const a=k(i<0?'bD':'bE',[i*5,18,0],'corpo');a.r(i*7-2,15,-3,i*7+2,20,3,capa).b(i*7-1,10,-1,i*7+1,15,2,capa).r(i*7-2,7,-2,i*7+2,11,3,capa).b(i*7-2,7,-1,i*7+2,7,2,bd).b(i*7-1,5,0,i*7+1,6,2,['#8d6ea6'])}
const s=k('arma',[-7,6,1],'bD');s.b(-7,-4,3,-7,24,3,MADEIRA).b(-8,14,3,-8,17,3,MADEIRA).b(-9,24,2,-5,25,4,MADEIRA).b(-10,26,3,-10,30,3,MADEIRA).b(-4,26,3,-4,30,3,MADEIRA).b(-9,30,3,-9,31,3,MADEIRA).b(-5,30,3,-5,31,3,MADEIRA).b(-8,27,2,-6,30,4,luz).b(-7,31,3,-7,33,3,luz);
bolhas(k('orbe',[0,8,0]),luz,[[-11,5,3,1],[10,3,2,1],[8,1,-5,1],[-6,2,6,1],[11,15,-2,1],[3,1,7,1]]);return{u:1.45,r0:12,partes:L}}};
// ---- cenário e objetos (1 voxel = 2,2 unidades) ----
const PED=['#5a5668','#676378','#4c485a'],OURO=['#c8a04a','#e8c060','#a8843a'],MAD=['#5a3e2a','#6b4b34','#493222'],FERRO=['#4a4a58','#585868','#3c3c48'];
const cena_=(f)=>p=>{const[L,k]=novo();f(k,p);return{u:2.2,r0:22,partes:L}};
Object.assign(M_,{
coluna:cena_((k,p)=>{const c=k('base',[0,0,0]),q=p.pedra||PED;c.r(-8,0,-8,8,3,8,q);for(let y=4;y<=24;y++)for(let x=-6;x<=6;x++)for(let z=-6;z<=6;z++)if(x*x+z*z<=34&&(y<19||hs(x>>1,7,z>>1)*8>y-19)&&!((x*x+z*z>28)&&(x+z)%3==0))c.p(x,y,z,q);c.r(8,0,3,12,3,7,q)}),
pilar:cena_((k,p)=>{const c=k('base',[0,0,0]),q=p.pedra||PED;c.r(-7,0,-7,7,3,7,q).r(-5,4,-5,5,5,5,q);for(const[x,z]of [[-3,-3],[3,-3],[-3,3],[3,3],[0,0]])c.b(x-1,6,z-1,x+1,28,z+1,q);c.r(-6,29,-6,6,31,6,q).r(-4,32,-4,4,34,4,q).b(-1,12,4,1,20,4,p.brilho||'*#c03bff').p(0,21,4,p.brilho||'*#c03bff')}),
muro:cena_((k,p)=>{const c=k('base',[0,0,0]),q=p.pedra||PED;c.r(-10,0,-5,10,2,5,q);for(let x=-10;x<=10;x++){const h=11+Math.floor(hs(x>>1,3,9)*6)-(Math.abs(x)>8?2:0);for(let y=3;y<=h;y++)for(let z=-4;z<=4;z++)if(!((Math.abs(z)==4)&&((y%5==2)||((x+(Math.floor(y/5)%2)*4)%8==0))))c.p(x,y,z,q)}}),
estatua:cena_((k,p)=>{const c=k('base',[0,0,0]),q=p.pedra||PED;c.r(-9,0,-9,9,3,9,q).r(-7,4,-7,7,7,7,q);for(let y=8;y<=26;y++){const w=y<20?6-(y-8)*.22:4.4;for(let x=-7;x<=7;x++)for(let z=-7;z<=7;z++)if(x*x+z*z<=w*w)c.p(x,y,z,q)}c.e(0,29,0,4.4,5,4.4,q).b(-2,28,4,2,30,4,'#0a0812').p(-1,29,4,p.brilho||'*#c03bff').p(1,29,4,p.brilho||'*#c03bff').b(7,8,3,7,33,3,q).r(6,33,2,8,36,4,p.brilho||'*#c03bff').b(4,20,2,7,21,4,q)}),
sarcofago:cena_(k=>{const c=k('base',[0,0,0]);c.r(-6,0,-11,6,8,11,PED).b(-4,8,-9,4,8,9,'#14101c');const t=k('tampa',[0,9,0]);t.r(-4,9,-12,8,11,8,['#6a6578','#777288']).b(1,12,-8,3,12,4,['#8a8498']).b(-1,12,-4,5,12,-2,['#8a8498'])}),
lapide:cena_(k=>{const c=k('base',[0,0,0]);c.r(-7,0,-3,7,2,4,['#3c3a2e','#474536']).r(-5,2,-2,5,14,1,PED).b(-3,15,-2,3,16,1,PED).b(0,6,2,0,12,2,'#2a2736').b(-2,10,2,2,10,2,'#2a2736')}),
ossos:cena_(k=>{const c=k('base',[0,0,0]);c.e(0,0,0,9,4,8,['#8d8580','#a59c96','#77706c'],(x,y)=>y>=0);for(const[x,z,a]of [[-4,4,1],[5,2,0],[0,-5,1]]){c.r(x-3,3,z-3,x+3,9,z+3,OSSO).b(x-2,5,z+3,x-1,6,z+3,'#1c1626').b(x+1,5,z+3,x+2,6,z+3,'#1c1626')}c.l([-9,2,-2],[-3,7,-6],1,OSSO).l([8,2,-4],[3,8,-7],1,OSSO)}),
arvore:cena_(k=>{const c=k('base',[0,0,0]),q=['#2e2620','#3a3028','#241d18'];c.l([0,0,0],[1,14,0],4,q).l([1,12,0],[-7,24,2],3,q).l([2,13,0],[9,26,-3],3,q).l([-5,20,1],[-12,24,-2],2,q).l([7,20,-1],[13,21,4],2,q).l([0,8,0],[4,19,7],2,q);for(const[x,z]of [[-6,3],[7,2],[1,-7],[2,7]])c.l([1,2,1],[x,0,z],2,q);c.b(0,7,3,2,9,4,'#0a0808').p(1,8,4,'*#9dff5c').e(-10,24,-1,4,2,4,['#4a5a24','#5c6e2c'],(x,y,z)=>hs(x,y,z)>.4)}),
raiz:cena_(k=>{const c=k('base',[0,0,0]),q=['#4a2f3a','#5a3a46','#3a242e'];for(const[a,b,d]of [[[-9,0,-4],[-3,14,0],[4,2,6]],[[8,0,-6],[4,18,-2],[-4,3,-8]],[[0,0,8],[2,11,4],[9,0,3]]]){c.l(a,b,3,q).l(b,d,2,q);c.p(b[0]+1,b[1]+3,b[2]+1,'*#c8ff4a')}}),
cogumelo:cena_(k=>{const c=k('base',[0,0,0]);for(const[x,z,h,r]of [[-3,0,13,7],[7,4,7,5],[4,-6,9,4]]){c.b(x-1,0,z-1,x+1,h,z+1,['#c4b89a','#d4c8aa']);c.e(x,h,z,r,4,r,mancha(['#6a2f6a','#7c3a7c'],['*#9dff5c'],.68,2),(X,Y)=>Y>=h)}}),
maquina:cena_(k=>{const c=k('base',[0,0,0]);c.r(-9,0,-7,9,12,7,FERRO).b(-6,3,8,2,8,8,'#1a0c08').b(-5,4,8,1,7,8,LAVA).r(3,13,-4,7,24,0,FERRO).b(-7,13,-2,-1,14,4,MAD);const e=k('roda',[6,6,9]);for(let a=0;a<8;a++)e.b(6+Math.round(Math.cos(a*.785)*4),6+Math.round(Math.sin(a*.785)*4),8,6+Math.round(Math.cos(a*.785)*4),6+Math.round(Math.sin(a*.785)*4),9,OURO);e.r(4,4,8,8,8,9,['#8a5a2a'])}),
caldeira:cena_(k=>{const c=k('base',[0,0,0]);c.e(0,7,0,9,8,9,FERRO,(x,y,z)=>y>=0&&!(y>9&&x*x+z*z<46)).b(-5,10,-5,5,10,5,LAVA);for(const[x,z]of [[-7,-5],[7,-5],[-7,5],[7,5]])c.b(x,0,z,x+1,3,z+1,FERRO)}),
bigorna:cena_(k=>{const c=k('base',[0,0,0]);c.r(-6,0,-5,6,5,5,MAD).r(-3,6,-3,3,9,3,FERRO).r(-9,10,-4,8,14,4,FERRO).b(9,12,-2,12,13,2,FERRO).b(-4,15,-1,3,15,1,LAVA)}),
cristal:cena_(k=>{const c=k('base',[0,0,0]),q=['~#6fc8f0','~#8fdcff','~#54b0e0'];for(const[x,z,h,r,i]of [[0,0,26,5,.05],[-7,3,14,3,-.3],[6,4,17,3,.3],[3,-6,12,3,.15]])for(let y=0;y<=h;y++){const w=r*(y<h*.65?1:(h-y)/(h*.35));for(let X=-r;X<=r;X++)for(let Z=-r;Z<=r;Z++)if(Math.abs(X)+Math.abs(Z)<=w*1.2)c.p(Math.round(x+X+y*i),y,z+Z,Math.abs(X)<1&&Z>0?'*#d8f6ff':q)}}),
altarzinho:cena_(k=>{const c=k('base',[0,0,0]);c.r(-9,0,-6,9,3,6,PED).r(-7,4,-4,7,10,4,['#4a3a54','#584664']).b(-8,11,-5,8,12,5,['#7a1a30','#8c2238']).b(-2,11,6,2,7,6,['#7a1a30']).r(-2,13,-2,2,17,2,OSSO).b(-1,14,3,-1,15,3,'*#ff4a6a').b(1,14,3,1,15,3,'*#ff4a6a')}),
candelabro:cena_(k=>{const c=k('base',[0,0,0]);c.r(-4,0,-4,4,1,4,OURO).b(0,2,0,0,20,0,OURO).b(-7,16,0,7,16,0,OURO);for(const x of [-7,0,7]){const y=x?17:21;c.b(x,y,0,x,y+3,0,['#e8dcc0']).b(x,y+4,0,x,y+5,0,'*#ff8a4a')}}),
tocha:cena_(k=>{k('base',[0,0,0]).b(-1,0,-2,1,1,1,FERRO).b(0,1,0,0,9,1,MAD).r(-2,9,-1,2,12,2,FERRO).b(-1,13,0,1,14,1,'*#ffb02e')}),
bau:cena_(k=>{const c=k('base',[0,0,0]);c.b(-8,0,-5,8,7,5,MAD).b(-7,7,-4,7,7,4,'*#ffd23c');for(const x of [-8,-4,4,8])c.b(x,0,-6,x,7,6,OURO);const t=k('tampa',[0,8,-5]);t.r(-8,8,-5,8,12,5,MAD);for(const x of [-8,-4,4,8])t.b(x,8,-6,x,12,6,OURO);t.b(-1,6,6,1,9,7,OURO).p(0,8,8,'*#fff0a8')}),
mercador:cena_(k=>{const c=k('base',[0,0,0]);c.r(-12,0,4,12,8,9,MAD).b(-12,9,3,12,9,10,['#7a1a30','#2f6f5a']);for(const[x,q]of [[-9,'*#ff5d7a'],[-4,'*#5aa8ff'],[4,'*#c06bff'],[9,'*#ffd23c']])c.r(x-1,10,5,x+1,12,7,q);c.b(-13,0,3,-13,24,3,MAD).b(13,0,3,13,24,3,MAD);for(let x=-14;x<=14;x++)c.b(x,24-(Math.abs(x)>11?1:0),-5,x,25,7,(x+14)%6<3?['#2f6f5a','#3a8068']:['#d8c8a0','#e8d8b0']);const h=k('corpo',[0,0,-2]);h.r(-5,0,-6,5,14,1,['#2f4a44','#3a5850']).e(0,17,-2,5,5,5,['#2f4a44','#3a5850']).b(-3,15,2,3,18,3,'#07060f').p(-2,17,4,'*#ffd23c').p(2,17,4,'*#ffd23c')}),
altar:cena_(k=>{const c=k('base',[0,0,0]);c.r(-10,0,-8,10,2,8,PED).r(-7,3,-5,7,5,5,PED).r(-4,6,-3,4,14,3,['#6a6578','#777288']).r(-6,14,-5,6,15,5,PED);const o=k('orbe',[0,20,0]);o.r(-2,18,-2,2,22,2,'*#c79bff').p(0,24,0,'*#ffffff').p(0,16,0,'*#ffffff')}),
fogueira:cena_(k=>{const c=k('base',[0,0,0]);for(let a=0;a<8;a++){const x=Math.round(Math.cos(a*.785)*7),z=Math.round(Math.sin(a*.785)*7);c.r(x-1,0,z-1,x+1,2,z+1,PED)}c.l([-5,1,-3],[4,4,2],2,MAD).l([5,1,-3],[-4,4,2],2,MAD).l([0,1,5],[0,5,-3],2,MAD).b(-2,2,-2,2,2,2,LAVA)})});
// guardiões: os mesmos corpos em versão gigante, com cores próprias e coroa
const VAR={
carcereiro:['ogro',{pano:['#8a4a2c','#9c5836'],clava:['#7d4b34','#8f5a40','#6a6470']}],
leviata:['esqueleto',{osso:['#a9cfd6','#c2e2e4','#8fb8c4'],luz:['*#4fc3ff'],armadura:['#2f6f86','#3a7f96'],espada:1}],
ignis:['golem',{pedra:['#4a3f48','#584b52','#3d333c'],luz:LAVA,musgo:['#c0461c','#e05a22']}],
serafim:['morcego',{pele:['#d8d2ea','#e8e4f4','#c2bad8'],memb:['#e8c76a','#f2d784','#d4b050'],osso:['#f4f0ff','#d8d2ea'],olho:'*#ffd23c'}],
raiz:['aranha',{pele:['#4a3a2c','#584634','#3c2f24'],mancha:['#6fae5f','*#8ee05a'],pata:['#3f5a32','#4c6b3c'],olho:'*#b6ff5c'}],
arquivista:['mago',{capa:['#6a4a2e','#7a5838','#583c24'],borda:['#e8b84a','#d0a03c'],luz:['*#c79bff']}],
malakor:['slimeM',{gel:['~#8fae2a','~#a5c43a','~#7a9622'],roxo:['~#4a5220','~#58602a']}],
vaelgor:['esqueleto',{luz:['*#ff4a3a'],armadura:['#3a2f42','#4a3c52','#7a2430'],espada:1}],
montaria:['aranha',{pele:['#33262e','#40303a','#281e26'],mancha:LAVA,olho:'*#ff4a3a',pata:['#281e26','#33262e']}],
observador:['fantasma',{claro:['~#b9a8ff','~#cdbfff'],gel:['~#6a4dff','~#7d62ff','~#5a40e0']}],
solar:['mago',{capa:['#8a4a1c','#a05a24','#743c14'],borda:['#ffd76a','#ffc23c'],luz:['*#ffd23c']}],
lunar:['mago',{capa:['#2c3f78','#36508f','#243464'],borda:['#a9cdff','#c8e0ff'],luz:['*#8ab8ff']}],
eclipse:['mago',{capa:['#2a0c1c','#38122a','#1c0812'],borda:['#e0406a','#c02f56'],luz:['*#ff3b6b']}],
// aparências por bioma dos inimigos comuns (sem coroa)
slimeToxico:['slimeP',{gel:['~#8fc42a','~#a5d83a','~#7aac22'],claro:['*#d8ff6a'],fundo:['~#5c8a1c']}],zumbiInfectado:['zumbi',{pele:mancha(['#6a7a4a','#788a54','#5c6c40'],['#a8d83a','*#c8ff4a'],.6,3),roupa:['#3a3324','#463e2c'],luz:['*#c8ff4a']}],
mutanteToxico:['slimeM',{gel:['~#8fc42a','~#a5d83a','~#7aac22'],roxo:['~#4a5a24','~#58682a']}],ogroMusgo:['ogro',{pele:mancha(['#5c6a4a','#6a7a56','#4e5c3e'],['#7fae3a','#6a9430'],.55,4),pano:['#4a3a2a','#5a4834'],luz:['*#c8ff4a']}],
golemLava:['golem',{pedra:['#3a2c2c','#473636','#2e2222'],luz:['*#ff7a1f','*#ffb02e'],musgo:['#8a3010','#c0461c']}],esqueletoBrasa:['esqueleto',{osso:['#6a5450','#7c645e','#584440'],luz:['*#ff7a1f']}],morcegoBrasa:['morcego',{pele:['#3a2624','#48302c'],memb:['#c0461c','#e05a22','#a03814'],osso:['#241614'],olho:'*#ffb02e'}],
slimeLava:['slimeP',{gel:['*#e8520f','*#ff7a1f','*#d0420a'],claro:['*#ffd25a'],fundo:['*#ffb02e']}],ogroForja:['ogro',{pele:['#7a4a3a','#8a5846','#683e30'],pano:['#3a3440','#484250'],clava:['#5a5a68','#6c6c7c'],luz:['*#ffb02e']}],magoBrasa:['mago',{capa:['#5a1e14','#6c281a','#48160e'],borda:['#e8803a','#ff9a4c'],luz:['*#ff9a2e']}],
fantasmaGelo:['fantasma',{claro:['~#e8f8ff','~#ffffff'],gel:['~#5ab8e8','~#7accf4','~#48a4d8']}],esqueletoGelo:['esqueleto',{osso:['#a8d0e4','#c4e4f2','#8cbcd4'],luz:['*#4fc3ff']}],aranhaGelo:['aranha',{pele:['#3a5878','#486a8c','#2e4a66'],mancha:['*#8fe0ff','#c8f0ff'],pata:['#5a86ac','#6c9ac0'],olho:'*#e8fbff'}],
morcegoGelo:['morcego',{pele:['#c4d8e8','#dceaf4'],memb:['#6a9cc8','#7cb0dc'],osso:['#e8f4fc'],olho:'*#4fc3ff'}],golemGelo:['golem',{pedra:['#6aa0c4','#84b8d8','#5a8cb0','#a8d4ec'],luz:['*#e0faff','*#a8ecff'],musgo:['#e4f4fc','#ffffff']}],magoGelo:['mago',{capa:['#24466c','#2e5680','#1c3858'],borda:['#a8dcf8','#c8ecff'],luz:['*#7fdcff']}],
cultista:['mago',{capa:['#4a0f24','#5a162e','#3a0a1a'],borda:['#c8a04a','#dcb45c'],luz:['*#ff4a6a']}],fantasmaProfano:['fantasma',{claro:['~#f0c8d8','~#ffe0ea'],gel:['~#a02f6a','~#b83c7c','~#8a2458']}],morcegoDemonio:['morcego',{pele:['#6a1a24','#7e222e'],memb:['#2a1018','#381620'],osso:['#c8a04a'],olho:'*#ffd23c'}],
esqueletoProfano:['esqueleto',{osso:['#b8a8a0','#ccbcb4'],luz:['*#ff4a6a'],armadura:['#4a0f24','#5a162e']}],ogroDemonio:['ogro',{pele:mancha(['#8a2230','#9c2a3a','#741a26'],['#4a1018','*#ff7a3d'],.7,4),pano:['#2a1a2e','#38243c'],clava:['#3a3040','#c8a04a'],luz:['*#ffd23c']}],golemProfano:['golem',{pedra:['#4a3a54','#584664','#3c2e44'],luz:['*#ff4a8a'],musgo:['#c8a04a','#a8843a']}]};
const REIS=new Set(['carcereiro','leviata','ignis','serafim','raiz','arquivista','malakor','vaelgor','observador','solar','lunar','eclipse']);
for(const b of BIOMAS.slice(0,N_BIOMAS))for(const n of ['coluna','pilar','muro','estatua'])VAR[n+'@'+b.id]=[n,{pedra:b.parede,brilho:'*'+b.brilho}];
const memo={};
function pega(id){if(memo[id])return memo[id];const v=VAR[id],m=id=='heroi'?heroi():M_[v?v[0]:id](v?v[1]:{});m.id=id;m.tipo=v?v[0]:id;
if(REIS.has(id)){let c=m.partes.find(p=>p.n=='cab')||m.partes.find(p=>p.n=='corpo'),y=-99;for(const k of c.d.keys()){const q=k.split(',');if(Math.abs(q[0])<=3&&+q[1]>y)y=+q[1]}
if(m.tipo=='mago')y-=6;let z0=0,n=0;for(const k of c.d.keys()){const q=k.split(',');if(+q[1]>=y-2&&+q[1]<=y){z0+=+q[2];n++}}z0=Math.round(z0/n);
for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++){const b=Math.max(Math.abs(x),Math.abs(z));if(b==4||b==3&&0){c.b(x,y-1,z+z0,x,y+1,z+z0,['#e8b84a','#f5cf6a']);if((x+z)%4==0)c.b(x,y+2,z+z0,x,y+3,z+z0,'#ffe08a')}}}
let y1=0;for(const p of m.partes)if(p.n!='orbe')for(const k of p.d.keys())y1=Math.max(y1,+k.split(',')[1]);m.alt=y1;return memo[id]=m}
// vista frontal em pixels, para o modo 2D e os cards
const spr={};function sprite(id){if(spr[id])return spr[id];const m=pega(id),f=new Map();let a=99,b=-99,c=99,d=-99;
for(const p of m.partes)if(p.n!='olhosX')for(const[k,v]of p.d){const[x,y,z]=k.split(',').map(Number),q=x+','+y,o=f.get(q);if(!o||z>o[0])f.set(q,[z,v]);a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y)}
const t=document.createElement('canvas');t.width=b-a+1;t.height=d-c+1;const g2=t.getContext('2d');for(const[k,[z,v]]of f){const[x,y]=k.split(',').map(Number);g2.fillStyle=v.replace(/^[*~]/,'');g2.fillRect(x-a,d-y,1,1);if(z<0&&v[0]!='*'){g2.fillStyle='#0004';g2.fillRect(x-a,d-y,1,1)}}
return spr[id]={c:t,x:a,pe:d+1,u:m.u,r0:m.r0}}
return{pega,sprite}})();
