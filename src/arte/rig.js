// estados no corpo, voxel por voxel: o gelo toma as cores aos poucos, o veneno mancha, o fogo carboniza e o raio pisca
const CORPO=`vec3 pintarCorpo(inout vec3 c,vec4 e,vec3 v,float T){vec3 luz=vec3(0.);if(e.x+e.y+e.z+e.w<.01)return luz;vec3 b=floor(v+.5);float h=fract(sin(dot(b,vec3(12.9898,78.233,37.719)))*43758.5453),g=dot(c,vec3(.35,.5,.15));
if(e.y>0.){float m=step(h*.8+.12*sin(T*2.+b.y*.6),e.y*.85);c=mix(c,vec3(.26,.62,.1)*(.45+g*1.1),m*.72);luz+=vec3(.1,.3,.02)*m*(.35+.35*sin(T*4.+h*6.));}
if(e.z>0.){float m=step(h,e.z*.75);c=mix(c,vec3(.1,.05,.05),m*.55);luz+=vec3(1.,.36,.05)*step(.7,h)*e.z*(.45+.4*sin(T*9.+h*30.));}
if(e.x>0.){float m=smoothstep(h*.92,h*.92+.1,e.x);vec3 k=mix(vec3(.2,.5,.92),vec3(.75,.94,1.),clamp(g*1.3+step(.8,h)*.5,0.,1.));c=mix(c,k,m*.9);luz+=vec3(.05,.16,.26)*m+vec3(.5)*step(.97,h)*m;}
if(e.w>0.){float q=step(.5,fract(sin(floor(T*22.)+h*3.)*43.7));luz+=vec3(.35,.6,1.)*e.w*q*.8;}
return luz;}
`;
// Esqueletos de animação: cada parte em voxels vira uma malha com sombreamento nos cantos
function criarRig(THREE){
const proprio=(M,k)=>{M.est=new THREE.Vector4(0,0,0,0);M.claro={value:0};M.onBeforeCompile=s=>{s.uniforms.uEst={value:M.est};s.uniforms.uClaro=M.claro;s.uniforms.uT=matCristal.uniforms.T;s.vertexShader='varying vec3 vVox;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvVox=position-normal*.5;');s.fragmentShader='varying vec3 vVox;uniform vec4 uEst;uniform float uT,uClaro;\n'+CORPO+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec3 luzE=pintarCorpo(diffuseColor.rgb,uEst,vVox,uT);').replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=diffuseColor.rgb*${k}+luzE+vec3(uClaro);`)};M.customProgramCacheKey=()=>'vox'+k;return M};
const novos=()=>({'':proprio(new THREE.MeshLambertMaterial({vertexColors:true}),'.34'),'~':proprio(new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.86}),'.5'),'*':new THREE.MeshBasicMaterial({vertexColors:true})});
const comuns=novos(),branco=new THREE.MeshBasicMaterial({color:'#ffffff'}),K=new THREE.Color();
const FACES=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].map(n=>{const i=n.findIndex(Boolean),u=[0,0,0],v=[0,0,0];u[(i+1)%3]=1;v[(i+2)%3]=1;return{n,u:n[i]>0?u:v,v:n[i]>0?v:u}});
function malhas(p){if(p.geo)return p.geo;const sai={};
for(const tipo of ['','~','*']){const P3=[],N=[],C=[],I=[];const tem_=(x,y,z)=>p.d.has(x+','+y+','+z);
for(const[k,c]of p.d){const t_=c[0]=='*'||c[0]=='~'?c[0]:'';if(t_!=tipo)continue;const q=k.split(',').map(Number);K.set(t_?c.slice(1):c);
for(const{n,u,v}of FACES){const a=q.map((w,i)=>w+n[i]);if(tem_(...a))continue;const b=P3.length/3;
for(const[s,t]of [[-1,-1],[1,-1],[1,1],[-1,1]]){const e1=tem_(...a.map((w,i)=>w+s*u[i])),e2=tem_(...a.map((w,i)=>w+t*v[i])),e3=tem_(...a.map((w,i)=>w+s*u[i]+t*v[i])),ao=tipo=='*'?1:[1,.82,.68,.56][e1&&e2?3:e1+e2+e3];
for(let i=0;i<3;i++)P3.push(q[i]-p.piv[i]+n[i]*.5+(s*u[i]+t*v[i])*.5);N.push(...n);C.push(K.r*ao,K.g*ao,K.b*ao)}
I.push(b,b+1,b+2,b,b+2,b+3)}}
if(I.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P3,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);sai[tipo]=g}}
return p.geo=sai}
function montar(id,unico,soJuntas){const M=MOD.pega(id),g=new THREE.Group(),eixo=new THREE.Group(),mt=unico?novos():comuns;g.add(eixo);eixo.scale.setScalar(M.u);g.eixo=eixo;g.modelo=M;g.j={};g.pecas=[];g.mats=mt;g.fase=Math.random()*6.28;
for(const p of M.partes){const q=new THREE.Group(),pai=p.pai&&M.partes.find(o=>o.n==p.pai);q.position.set(...p.piv.map((v,i)=>v-(pai?pai.piv[i]:0)));q.y0=q.position.y;
if(!soJuntas)for(const[t,geo]of Object.entries(malhas(p))){const o=new THREE.Mesh(geo,mt[t]);o.castShadow=t!='*';o.normal=mt[t];q.add(o);g.pecas.push(o)}
(pai?g.j[p.pai]:eixo).add(q);g.j[p.n]=q}
if(g.j.olhosX)g.j.olhosX.visible=false;return g}
const piscarBranco=(g,sim)=>{if(g.claro!==sim){g.claro=sim;for(const o of g.pecas)o.material=sim?branco:o.normal}};
const clarear=(g,v)=>{for(const q of [g,g.dono])if(q)for(const k in q.mats)if(q.mats[k].claro)q.mats[k].claro.value=v};   // chefe atingido: clareia sem apagar as cores
// aproxima cada junta da pose pedida, para uma animação passar à outra sem salto
function posar(g,pose,dt,vel=16){const k=1-Math.exp(-dt*vel);for(const n in g.j){const r=g.j[n].rotation,a=pose[n]||[0,0,0];r.set(r.x+((a[0]||0)-r.x)*k,r.y+((a[1]||0)-r.y)*k,r.z+((a[2]||0)-r.z)*k)}
const e=g.eixo;e.position.y+=((pose.alt||0)-e.position.y)*k;e.rotation.x+=((pose.cai||0)-e.rotation.x)*k}
const S_=Math.sin,L_=(v)=>Math.max(0,Math.min(1,v));
function animarHeroi(g,st,now,dt){const r=S_(now*2.4),p={cab:[-.24+r*.03,S_(now*.7)*.08],corpo:[r*.02],bD:[-.4+r*.04,0,-.14],bE:[r*.06,0,.16],cajado:[.4,0,.14],capa:[.08+r*.05]};let vel=16;
g.ciclo=(g.ciclo||0)+dt*14.5*(st.anda?1:0);const c=S_(g.ciclo);
if(st.anda){const f=.9;p.pD=[c*f];p.pE=[-c*f];p.bE=[c*f*.9,0,.2];p.bD=[-.55-c*f*.35,0,-.16];p.cajado=[.55,0,.16];p.capa=[.68+S_(g.ciclo*2)*.1];p.corpo=[.26,c*.1];p.cab=[-.4];p.alt=Math.abs(c)*1.9}
if(st.pulo){p.pD=[-.75];p.pE=[.55];p.bD=[-1.2,0,-.5];p.cajado=[1.0,0,-.15];p.bE=[-.3,0,1.35];p.capa=[1.15];p.corpo=[.18];p.cab=[-.4]}
const a=st.acao;if(a){const k=a.t/a.dur;vel=26;
if(a.n=='atacar'){const v=k<.25;p.corpo=[v?-.12:.3,v?-.55:.4];p.bD=v?[.5,0,-.6]:[-1.35,0,.1];p.cajado=v?[.3,0,0]:[2.85,0,0];p.bE=[.4,0,.5];p.capa=[.8]}
if(a.n=='projetil'){const v=k<.22;p.corpo=[v?-.1:.16,v?.45:-.45];p.bE=v?[-.6,0,.8]:[-1.6,0,-.1];p.bD=[.3,0,-.4];p.cajado=[-.2,0,.3];p.capa=[.55]}
if(a.n=='area'){const s=k<.3?1.2:2.0;p.alt=(p.alt||0)+3*S_(Math.min(1,k*1.2)*3.14);p.bD=[-.5,0,-s];p.bE=[-.5,0,s];p.cajado=[.4,0,s*.95];p.capa=[1.1+S_(now*20)*.12];p.cab=[-.5]}
}
const m=st.morto;if(m!=null){vel=m<.45?9:13;for(const n in p)delete p[n];
if(m<.45){p.alt=-3;p.corpo=[.35,0,.15];p.cab=[.35];p.pD=[-.8];p.pE=[.5];p.bD=[-.5,0,-.3];p.bE=[-.4,0,.3];p.cajado=[.5]}
else{p.cai=-1.42;p.alt=4.6;p.bD=[-.1,0,-1.25];p.bE=[-.1,0,1.35];p.cajado=[.05,0,-.5];p.pD=[.1,0,-.25];p.pE=[.05,0,.3];p.cab=[.12,.3,.12];p.capa=[-.05]}}
g.j.olhos.visible=!(m>.6);g.j.olhosX.visible=m>.6;posar(g,p,dt,vel)}
function animarInimigo(g,o,now,dt,atira=false,parado=false){const t_=g.modelo.tipo,f=g.fase,anda=parado||o.stun>0||o.dash>0?0:1,j=g.j,lento=o.st&&o.st.gelo>0?.5:1;g.ciclo=(g.ciclo||f)+dt*lento*anda*(o.boss?.6:1)*({aranha:15,zumbi:6,golem:6,ogro:7,esqueleto:9}[t_]||8);const c=S_(g.ciclo),p={};
const q_=o.gesto,bate=q_?q_.f?q_.f==1?1:1-q_.k:q_.k:o.hab&&o.hab.length?(o.perto?.3+.3*S_(now*9+f):0):atira?L_(1-(o.cd>1.9?2.6-o.cd:o.cd)/.6):o.prep>0?1:o.perto?.5+.5*S_(now*9+f):0;
if(j.orbe){j.orbe.rotation.y+=dt*.8;j.orbe.position.y=j.orbe.y0+S_(now*2+f)*1.2}
const u=g.modelo.u;
if(t_=='slimeP'){const q=(g.ciclo/3.1)%1,v=S_(q*3.14),a=1+v*.2-(q<.12||q>.9?.28:0);g.eixo.scale.set(u/Math.sqrt(a),u*a,u/Math.sqrt(a));g.eixo.position.y=v*13;return}
if(t_=='slimeM'){const a=1+S_(now*3.4+f)*.07-(bate*.1);j.corpo.scale.set(1/Math.sqrt(a),a,1/Math.sqrt(a));if(j.poca)j.poca.scale.set(1+S_(now*1.7+f)*.07,1,1+S_(now*1.7+f)*.07);return}
if(t_=='morcego'){const b=S_(now*(o.boss?6:15)+f);g.eixo.position.y=5+S_(now*4+f)*3-b*1.5;j.aE.rotation.set(-.45,0,b*.75+.1);j.aD.rotation.set(-.45,0,-b*.75-.1);j.corpo.rotation.x=.12;j.cab.rotation.x=-.2;return}
if(t_=='fantasma'){g.eixo.position.y=2+S_(now*2.6+f)*3;j.corpo.rotation.set(.12-bate*.2,0,S_(now*1.9+f)*.09);j.cauda.rotation.set(.35+S_(now*3+f)*.2,0,S_(now*4+f)*.3);return}
if(t_=='aranha'){for(let i=0;i<8;i++){const l=i<4?1:-1,s=S_(g.ciclo+(i%4+(i<4?0:1))*3.14);j['pt'+i].rotation.set(0,s*.22*anda,Math.max(0,Math.cos(g.ciclo+(i%4+(i<4?0:1))*3.14))*.3*l*anda)}j.corpo.position.y=j.corpo.y0+S_(g.ciclo*2)*.5;j.cab.rotation.x=-.15-bate*.25;return}
p.pD=[c*.6*anda];p.pE=[-c*.6*anda];p.cab=[-.18,c*.05];p.corpo=[.04,c*.05,c*.03];p.alt=Math.abs(c)*.8*anda;
if(t_=='zumbi'){p.bD=[-1.45+c*.12-bate*.25,0,.05];p.bE=[-1.3-c*.12+bate*.25,0,-.05];p.cab=[-.12,0,.14+c*.08];p.corpo=[.14,0,c*.09];p.pD=[c*.45*anda];p.pE=[-c*.45*anda]}
if(t_=='esqueleto'){if(j.arma&&g.modelo.partes.some(q=>q.n=='arma'&&q.pai=='bE')){p.bE=bate>.05?[-1.5,0,-.1]:[-.5+c*.2,0,.15];p.arma=bate>.05?[1.5]:[.5];p.bD=bate>.05?[-1.35,0,.5-bate*.5]:[-c*.5,0,-.1];if(bate>.05)p.corpo=[0,-.35]}else{p.bD=[-.9-bate*1.3,0,-.15];p.bE=[c*.5,0,.15];p.arma=[.5]}}
if(t_=='golem'){p.bD=[-c*.45-bate*1.6,0,-.06];p.bE=[c*.45-bate*1.6,0,.06];p.corpo=[.1,c*.08,c*.05]}
if(t_=='ogro'){p.bD=[-.55+c*.25-bate*1.6,0,-.28];p.arma=[-.75+bate*.9];p.bE=[c*.45,0,.14];p.corpo=[.16-bate*.1,c*.1,c*.05]}
if(t_=='mago'){p.pD=p.pE=[0];p.alt=1+S_(now*2.5+f)*1;p.bD=bate>.05?[-1.3*bate-.3,0,-.2]:[-.35,0,-.12];p.arma=bate>.05?[.3+bate*.7]:[.35,0,.1];p.bE=bate>.05?[-1.4*bate,0,.3]:[S_(now*2+f)*.1,0,.15];p.corpo=[.05+c*.02]}
if(q_&&GESTOS[q_.n])GESTOS[q_.n](p,q_,now,f);else if(!o.boss&&o.st)SOFRE(p,o,now,f);posar(g,p,dt,q_?q_.f==1?30:18:14)}
// o corpo mostra o que está sofrendo: no ar, eletrocutado, pegando fogo ou muito contaminado
const SOFRE=(p,o,now,f)=>{const v=S_(now*22+f);
if(o.ar>0){p.bD=[-2.3+v*.3,0,-.9];p.bE=[-2.3-v*.3,0,.9];p.pD=[v*.7];p.pE=[-v*.7];p.corpo=[-.35];p.cab=[-.3]}
else if(o.stun>0&&o.st.raio>0){const z=S_(now*64+f);p.bD=[z*.4,0,-1.2];p.bE=[-z*.4,0,1.2];p.cab=[-.55,z*.35];p.corpo=[-.18,0,z*.14];p.pD=[z*.2,0,-.2];p.pE=[-z*.2,0,.2]}
else if(o.agonia>t){p.bD=[-2.5+v*.6,0,-.5];p.bE=[-2.5-v*.6,0,.5];p.cab=[-.35,v*.4];p.corpo=[-.05,v*.3]}
else if(o.nv>=4){const z=S_(now*1.8+f);p.corpo=[.38,0,z*.12];p.cab=[.3,0,z*.25];p.bD=[-.35+z*.1,0,-.05];p.bE=[-.35-z*.1,0,.05]}};
// corpo inteiro em cada golpe. f: 0 prepara, 1 golpeia, 2 se recupera; k vai de 0 a 1 dentro de cada parte
const GESTOS={
pancada(p,q){if(!q.f){p.bD=[-2.9*L_(q.k*2),0,-.25];p.bE=[-2.9*L_(q.k*2),0,.25];p.corpo=[-.3*q.k];p.arma=[-.3];p.cab=[-.3];p.alt=2*q.k}else{const s=q.f==2?1-q.k:1;p.bD=[-.7*s,0,0];p.bE=[-.7*s,0,0];p.arma=[.9*s];p.corpo=[.6*s];p.cab=[-.3*s]}},
golpe(p,q){if(!q.f){p.bD=[-2.7*L_(q.k*2),0,-.5];p.corpo=[-.1,-.7*q.k];p.arma=[-.4]}else{const s=q.f==2?1-q.k:1;p.bD=[-.8*s,0,.3*s];p.corpo=[.35*s,.6*s];p.arma=[1.1*s]}},
arremessar(p,q){if(!q.f){p.bE=[-2.9*L_(q.k*2),0,.5];p.corpo=[-.25*q.k,.6*q.k]}else{const s=q.f==2?1-q.k:1;p.bE=[-1.1*s,0,-.2];p.corpo=[.35*s,-.5*s]}},
agarrar(p,q,now){if(!q.f){p.bD=[-.8,0,-1.1*q.k];p.bE=[-.8,0,1.1*q.k];p.corpo=[-.2*q.k];p.cab=[-.3]}else{const s=q.f==2?1-q.k:1;p.bD=[-1.6,0,.35*s];p.bE=[-1.6,0,-.35*s];p.corpo=[.55*s]}},
investir(p,q,now,f){if(!q.f){p.corpo=[.35+.1*S_(now*30)*q.k];p.bD=[.7,0,-.4];p.bE=[.7,0,.4];p.pD=[S_(now*14)*.5];p.pE=[-.2]}else if(q.f==1){const c=S_(now*22+f);p.corpo=[.6];p.cab=[-.5];p.bD=[.9,0,-.5];p.bE=[.9,0,.5];p.pD=[c*1.1];p.pE=[-c*1.1];p.alt=Math.abs(c)*2}else{p.corpo=[.8*(1-q.k)];p.bD=[-.3];p.bE=[-.3];p.cab=[.3*(1-q.k)]}},
conjurar(p,q,now){if(!q.f){const s=L_(q.k*2);p.bD=[-.5,0,-1.7*s];p.bE=[-.5,0,1.7*s];p.alt=1+4*q.k;p.arma=[.2,0,1.2*s];p.cab=[-.35*s];p.corpo=[-.1*s]}else{const s=q.f==2?1-q.k:1;p.bD=[-1.7*s,0,-.1];p.bE=[-1.7*s,0,.1];p.arma=[1.3*s];p.corpo=[.25*s];p.alt=1+3*s}},
guardar(p,q){const s=q.f==2?1-q.k:1;p.bD=[-1.3*s,0,.8*s];p.bE=[-1.3*s,0,-.8*s];p.corpo=[.45*s];p.cab=[.2*s];p.pD=[-.4*s];p.pE=[-.4*s];p.alt=-1.5*s},
girar(p,q){p.bD=[-1.5,0,-1.2];p.arma=[1.4];p.bE=[-.6,0,1.3];p.corpo=[.15]},
salto(p,q){if(!q.f){p.pD=[-.7*q.k];p.pE=[-.7*q.k];p.corpo=[.5*q.k];p.bD=[.8*q.k,0,-.2];p.bE=[.8*q.k,0,.2]}else if(q.f==1){p.pD=[-.5];p.pE=[.4];p.bD=[-2.6,0,-.3];p.bE=[-2.6,0,.3];p.corpo=[.1];p.arma=[-.2]}else{const s=1-q.k;p.corpo=[.7*s];p.bD=[-.7*s];p.bE=[-.7*s];p.pD=[-.6*s];p.pE=[.3*s]}},
puxar(p,q,now){if(!q.f){p.bD=[-1.6,0,-.1];p.bE=[-1.6,0,.1];p.corpo=[.15];p.arma=[1.4]}else{const s=q.f==2?1-q.k:1,v=S_(now*26)*.15*s;p.bD=[-.4+v,0,-.6*s];p.bE=[-.4+v,0,.6*s];p.corpo=[-.5*s];p.pD=[-.4*s];p.pE=[.3*s]}}
};

return{montar,animarHeroi,animarInimigo,piscarBranco,clarear}}
