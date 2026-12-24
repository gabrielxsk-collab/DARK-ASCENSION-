// efeitos das magias: partículas, raios, cristais e ondas de choque
const sorteio=(a,b)=>a+Math.random()*(b-a);
function sistema(max,mistura){const geo=new THREE.BufferGeometry(),P3=new Float32Array(max*3),C=new Float32Array(max*3),T_=new Float32Array(max),A_=new Float32Array(max);
for(const[n,a,k]of [['position',P3,3],['cor',C,3],['tam',T_,1],['alfa',A_,1]])geo.setAttribute(n,new THREE.BufferAttribute(a,k).setUsage(THREE.DynamicDrawUsage));
const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:mistura,uniforms:{escala:{value:500},nucleo:{value:mistura==THREE.AdditiveBlending?.55:0}},
vertexShader:'attribute vec3 cor;attribute float tam,alfa;uniform float escala;varying vec3 c;varying float a;void main(){c=cor;a=alfa;vec4 v=modelViewMatrix*vec4(position,1.);gl_PointSize=tam*escala/-v.z;gl_Position=projectionMatrix*v;}',
fragmentShader:'uniform float nucleo;varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(c+nucleo*pow(max(0.,1.-d*1.8),2.),pow(1.-d,1.4)*a);}'});
const obj=new THREE.Points(geo,mat);obj.frustumCulled=false;sc.add(obj);const l=[],cores={};
return{mat,limpar(){l.length=0},emitir(x,y,z,vx,vy,vz,vida,tam,cor,cresce=0,grav=0,alfa=1){if(l.length<max)l.push({x,y,z,vx,vy,vz,v:vida,m:vida,tam,c:cores[cor]||(cores[cor]=new THREE.Color(cor)),cresce,grav,alfa})},
passo(dt){for(let i=l.length-1;i>=0;i--){const q=l[i];q.v-=dt;if(q.v<=0){l[i]=l[l.length-1];l.pop();continue}q.vy-=q.grav*dt;q.x+=q.vx*dt;q.y=Math.max(2,q.y+q.vy*dt);q.z+=q.vz*dt}
let n=0,j=0;for(const q of l){const k=q.v/q.m;P3[j]=q.x;P3[j+1]=q.y;P3[j+2]=q.z;C[j]=q.c.r;C[j+1]=q.c.g;C[j+2]=q.c.b;j+=3;T_[n]=Math.max(0,q.tam*(1+q.cresce*(1-k)));A_[n]=q.alfa*Math.min(1,k*1.8);n++}
geo.setDrawRange(0,n);for(const a of Object.values(geo.attributes)){a.updateRange.count=n*a.itemSize;a.needsUpdate=true}}}}
const luz=sistema(celular?700:2000,THREE.AdditiveBlending),fumo=sistema(celular?160:400,THREE.NormalBlending);
const aditivo={};const feixe=(cor,op)=>aditivo[cor+op]||(aditivo[cor+op]=new THREE.MeshBasicMaterial({color:cor,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false}));
const qtd=v=>Math.floor(v+Math.random());
const PARTES={fogo:['#ffe890','#ff8a14','#e8390a'],gelo:['#ffffff','#a8e8ff','#4aa8ff'],raio:['#ffffff','#8fe0ff','#6a7dff'],veneno:['#d8ff7a','#7dff3a','#2f9a10']};
// faíscas, brasas, cristais e gotas que acompanham os desenhos
function rastro(e,x,y,z,r,dt){const j=()=>sorteio(-r,r)*.6;for(let i=qtd((celular?22:45)*dt);i>0;i--)luz.emitir(x+j(),y+j(),z+j(),sorteio(-14,14),e=='fogo'?sorteio(10,50):sorteio(-18,14),sorteio(-14,14),sorteio(.25,.5),r*sorteio(1.2,2.6),rnd(PARTES[e]),-.6)}
function impacto(e,x,z,forte){const c=PARTES[e],n=(forte?14:7)*(celular?.6:1);for(let i=0;i<n;i++){const a=Math.random()*TAU,u=sorteio(30,e=='raio'?220:130);luz.emitir(x,20,z,Math.cos(a)*u,sorteio(20,130),Math.sin(a)*u,sorteio(.2,.45),sorteio(5,11),rnd(c),-.4,e=='fogo'?60:360)}
if(e=='fogo'&&forte)for(let i=0;i<3;i++)fumo.emitir(x+sorteio(-8,8),20,z+sorteio(-8,8),sorteio(-20,20),sorteio(30,60),sorteio(-20,20),.7,16,'#241815',1.8,0,.45)}
const E=Object.fromEntries(ESCOLAS.map(k=>[k,[MAGIAS[k].nome,MAGIAS[k].cor]])),ARCANO='#2ff5dc';
const elementoDe=c=>Object.keys(E).find(k=>E[k][1]==c)||({'#ffb02e':'fogo','#ff7a1f':'fogo','#8ee05a':'veneno'})[c];
function anelDeFogo(f){const e=elementoDe(f.c);if(e){if(!f.tt)f.tt=f.t;for(const o of EFEITOS[EXPLODE[e]](f,lim(1-f.t/f.tt),0))lote.quadro(o,f.x);return}
const k=lim(1-f.t/.3),r=f.r*(.25+.75*k);if(!f.visto){f.visto=1;const n=Math.min(celular?20:44,Math.ceil(f.r*.3));for(let i=0;i<n;i++){const a=i/n*TAU+Math.random()*.2,v=f.r*sorteio(2.2,3.2);luz.emitir(f.x,10,f.y,Math.cos(a)*v,20,Math.sin(a)*v,.25,9,f.c.length==4||f.c.length==7?f.c:'#ffffff')}}
choque(f.x,f.y,r,f.c,1-k*.7)}
// com muita gente, cada um solta menos partículas para o total caber no limite
let fartura=1;
function estados(o,dt,now){const x=()=>o.x+sorteio(-o.r,o.r)*.7,z=()=>o.y+sorteio(-o.r,o.r)*.7;
if(o.st.fogo>0){lote.quadro({arte:'fogoColuna',x:o.x,y:o.y,h:o.r*1.9*pulsa(now+o.r,9,.08),a:.72,luz:1.1},o.x);for(let i=qtd(5*dt*fartura);i>0;i--)luz.emitir(x(),sorteio(8,o.r*2),z(),0,sorteio(25,55),0,.4,sorteio(5,10),rnd(PARTES.fogo),-.5)}
if(o.st.gelo>0&&!(o.cong>0))lote.quadro({arte:'geloAnel',x:o.x,y:o.y+2,h:o.r*1.5,a:.75},o.x);
if(o.nv){for(let i=qtd((4+o.nv)*dt*fartura);i>0;i--)luz.emitir(x(),sorteio(6,o.r*1.5),z(),0,sorteio(14,30),0,.6,sorteio(4,8),rnd(PARTES.veneno));if(o.nv>=5)lote.quadro({arte:'venCaveira',x:o.x,y:o.y,z:o.r*2.6+Math.sin(now*4)*3,h:o.r*1.5,a:.75},o.x)}
if(o.stun>0&&o.st.raio>0)lote.quadro({arte:quadroRaio(now,o.x),x:o.x,y:o.y,h:o.r*3.2,a:.8,luz:1.4},o.x)}
let antesFx=0;
function efeitos(now){const dt=paused?0:Math.min(.05,now-antesFx);antesFx=now;
for(const f of faiscas)impacto(f.e,f.x,f.y,f.forte);faiscas.length=0;
fartura=Math.min(1,45/(en.length+1));for(const o of en)if(!(o.surge>0)&&naTela(o.x,o.y,40))estados(o,dt,now);
const esc=R3.domElement.height*cam.zoom/(2*Math.tan(cam.fov*Math.PI/360));luz.mat.uniforms.escala.value=fumo.mat.uniforms.escala.value=esc;
return dt}
// círculo arcano, partículas e esquiva do personagem
const cubinho=(x,y,z,s,cor,g_)=>{const q=m(tmp,'cubo',cor,x,y,z,s,s,s,1);q.rotation.set(g_,g_*1.3,0);return q};
function arcano(now,dt){if(P.morto){const k=P.morto.t;for(let i=0;i<4;i++){const q=(k*.5+i/4)%1;cubinho(P.x+Math.sin(i*2.3)*16,14+q*60,P.y+Math.cos(i*2.3)*12,4*(1-q)+.5,'#2ff0b4',now*2+i)}return}
if(cena!='jogo'||tr)return;const z=P.pulo?Math.sin(Math.PI*(1-P.pulo/PULO))*26:0;
circulo(P.x,P.y,17,'#1fb8a8',P.parado>.25&&en.length?.8:.35,now*.4);
if(P.pulo>0)for(let i=0;i<3;i++)cubinho(P.x-Math.cos(P.angPulo)*(12+i*13),16+i*2,P.y-Math.sin(P.angPulo)*(12+i*13),6-i*1.6,'#27f2f2',now*5+i);
for(let i=0;i<3;i++){const a=now*.9+i*2.1;cubinho(P.x+Math.cos(a)*21,z+26+Math.sin(now*1.7+i*2)*9,P.y+Math.sin(a)*21,2.2,i%2?'#2ff0b4':'#27f2f2',now+i)}
if(P.anda&&!(P.pulo>0))for(let i=qtd((celular?5:10)*dt);i>0;i--)fumo.emitir(P.x+sorteio(-6,6),4,P.y+sorteio(-6,6),sorteio(-12,12),sorteio(8,20),sorteio(-12,12),.5,10,'#8a84a0',1.4,0,.4);
const a=P.acao;if(a){const k=a.t/a.dur;
if(a.n=='area')circulo(P.x,P.y,34,ARCANO,(1-k)*.5,now*2);
if((a.n=='atacar'||a.n=='projetil')&&k<.5)brilho(P.x+Math.cos(a.ang)*26,24+z,P.y+Math.sin(a.ang)*26,46*(1-k),ARCANO)}
}
