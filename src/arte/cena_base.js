// Renderizacao 3D (se falhar, o jogo continua em 2D)
(()=>{if(!window.THREE)return;let R3;try{R3=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'})}catch(e){return}
// qualidade automática: se o aparelho não acompanha, a resolução desce um degrau
const celular=matchMedia('(pointer:coarse)').matches;let nivelAuto=0,soma=0,quadros=0;
// teto de inimigos pela folga real do aparelho: desce quando a multidão derruba o ritmo e volta a subir quando sobra tempo
let tetoMedido=CONFIG.limites.inimigos,ritmoCalmo=1/60,somaT=0,nT=0;function medirTeto(dt){if(dt>.25)return;somaT+=dt;if(++nT<45)return;const m=somaT/nT,n=en.length,L=CONFIG.limites;somaT=nT=0;if(n<15){ritmoCalmo=m;return}
if(n>40&&m>Math.max(1/38,ritmoCalmo*1.25))tetoMedido=Math.max(L.inimigosMinimo,Math.min(tetoMedido,n)*.85);else if(m<1/50&&n>tetoMedido*.8)tetoMedido=Math.min(L.inimigos,tetoMedido*1.12)}
window.medirQuadro=dt=>{medirTeto(dt);if(cfg.qualidade!='auto'||nivelAuto>3||dt>.25)return;soma+=dt;if(++quadros<40)return;if(soma/quadros>1/50){nivelAuto++;aplicarQualidade()}soma=quadros=0};
// modo leve: a sombra do cenário é calculada uma vez por sala e os personagens usam uma sombra simples
const modoLeve=()=>cfg.qualidade=='pixel'||cfg.qualidade=='auto'&&(celular||nivelAuto>0);let sombraSala=true;
const el=R3.domElement;el.style.cssText='position:fixed;inset:0';document.body.insertBefore(el,cv);el.id='cena3d';const qualidade=()=>{const d=devicePixelRatio||1,q=cfg.qualidade;R3.setPixelRatio(q=='pixel'?.5:q=='nitida'?Math.min(d,1.25):q=='alta'?Math.min(d,2):Math.min(d,(celular?[1.5,1.25,1,.8,.65]:[2,1.5,1.1,.9,.7])[nivelAuto]));el.style.imageRendering=q=='pixel'?'pixelated':'auto';R3.setSize(innerWidth,innerHeight);sombraSala=true;R3.shadowMap.autoUpdate=!modoLeve()};window.aplicarQualidade=qualidade;R3.shadowMap.enabled=true;qualidade();
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(45,1,10,9000),V=new THREE.Vector3();
const ceu=new THREE.HemisphereLight(0xc9c4d8,0x0c0a14,.5);sc.add(ceu);const sun=new THREE.DirectionalLight(0xd8d4ff,.62);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-500,right:500,top:500,bottom:-500,far:1500});sun.shadow.mapSize.set(2048,2048);sc.add(sun,sun.target);
const G={bola:new THREE.SphereGeometry(1,16,12),cone:new THREE.ConeGeometry(1,1,12),cil:new THREE.CylinderGeometry(1,1,1,10),cubo:new THREE.BoxGeometry(1,1,1),gema:new THREE.OctahedronGeometry(1),anel:new THREE.TorusGeometry(1,.04,6,40)},mats={};
const texs={};
function tex(k){if(texs[k])return texs[k];const a=document.createElement('canvas');a.width=a.height=128;const x=a.getContext('2d'),R=n=>Math.random()*n,tom=(v,o=1)=>`rgba(${v},${v},${v},${o})`,line=(c,w,...p)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()},circ=(c,px,py,r,f)=>{x[f?'fillStyle':'strokeStyle']=c;x.lineWidth=3;x.beginPath();x.arc(px,py,r,0,f?6.3:3.15);x[f?'fill':'stroke']()};
x.fillStyle=tom(235);x.fillRect(0,0,128,128);for(let i=0;i<900;i++){x.fillStyle=tom(R(255)|0,.18);x.fillRect(R(128),R(128),3,3)}
if(k=='tecido'){for(let i=0;i<128;i+=8){line(tom(90,.3),2,i,0,i,128);line(tom(90,.3),2,0,i,128,i)}for(let i=16;i<128;i+=32)line(tom(255),5,i,100,i+8,112,i,124,i-8,112,i,100)}
if(k=='escama')for(let j=0;j<10;j++)for(let i=0;i<9;i++)circ(tom(80,.6),i*16+(j%2)*8,j*14,9);
if(k=='pedra'){for(let i=0;i<14;i++)circ(tom(120,.3),R(128),R(128),5+R(14),1);for(let i=0;i<9;i++){const px=R(128),py=R(128);line(tom(50,.7),2,px,py,px+R(30)-15,py+R(30),px+R(40)-20,py+R(50))}}
if(k=='madeira')for(let i=4;i<128;i+=11)line(tom(80,.6),2+R(3),i,0,i+R(8)-4,64,i,128);
if(k=='metal')for(let i=0;i<128;i+=16){line(tom(255),6,i,0,i+30,128);line(tom(110,.5),3,i+8,0,i+38,128)}
if(k=='energia')for(let i=0;i<22;i++){const py=R(128);line(tom(i%2?255:110,.8),2+R(5),0,py,32,py+R(30)-15,64,py+R(30)-15,128,py)}
if(k=='couro'||k=='escama')for(let i=0;i<260;i++){const px=R(128),py=R(128);line(tom(45,.4),1,px,py,px+R(12)-6,py+R(8)-4,px+R(20)-10,py+R(16)-8)}
const b=document.createElement('canvas');b.width=b.height=64;b.getContext('2d').drawImage(a,0,0,64,64);const t=new THREE.CanvasTexture(b);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;return texs[k]=t}
const kinds={'#3d4fa8':'tecido','#2b3780':'tecido','#f1e9d2':'madeira','#8a5a33':'madeira','#4a3527':'madeira','#e8b84a':'metal','#e9dcc0':'madeira','#ffffff':'','#330008':'','#f2c9a0':'pele'};
const tipoTextura=(c,geo)=>kinds[c]??(['cubo','cil','pedra'].includes(geo)?'pedra':geo=='corpo'||geo=='osso'?'couro':'escama');
const mat=(c,glow,geo,forma)=>{const k=forma=='liso'?'':forma??(glow?'energia':tipoTextura(c,geo)),id=c+glow+k;return mats[id]||(mats[id]=glow?new THREE.MeshBasicMaterial({color:c,map:k&&c!='#ffffff'&&c!='#330008'?tex(k):null}):new THREE.MeshStandardMaterial({color:c,map:k?tex(k):null,bumpMap:k?tex(k):null,bumpScale:1.2,flatShading:geo=='pedra',roughness:k=='metal'?.3:.7,metalness:k=='metal'?.4:0}))};
