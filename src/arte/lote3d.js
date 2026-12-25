// ===== Lote de efeitos: magias, brilhos, círculos e sombras em um único desenho por quadro =====
// Cada quadro é um retângulo com movimento feito na placa de vídeo (chama, faísca, redemoinho...).
// em volta do mago os efeitos ficam translúcidos, para ele nunca sumir no meio da luta: centro na tela, raio e proporção
const HEROI_TELA = { value: new THREE.Vector4(0, 0, .1, 1) }, SOBRE_HEROI = 'uniform vec4 H;float sobreHeroi(vec2 p){return smoothstep(H.z*.8,H.z*2.1,length((p-H.xy)*vec2(H.w,1.)));}\n';
const lote = (() => {
  const MAX = 4200, geo = new THREE.BufferGeometry(), attrs = {}; for (const [n, k] of [['position', 3], ['loc', 2], ['caixa', 4], ['cor', 4], ['fx', 4], ['ex', 3]]) { const a = new THREE.BufferAttribute(new Float32Array(MAX * 4 * k), k).setUsage(THREE.DynamicDrawUsage); geo.setAttribute(n, a); attrs[n] = a; }
  const idx = new Uint16Array(MAX * 6); for (let i = 0; i < MAX; i++) idx.set([0, 1, 2, 0, 2, 3].map(v => v + i * 4), i * 6); geo.setIndex(new THREE.BufferAttribute(idx, 1)); const LOC = attrs.loc.array; for (let i = 0; i < MAX; i++) LOC.set([0, 0, 1, 0, 1, 1, 0, 1], i * 8);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, side: THREE.DoubleSide, uniforms: { T: { value: 0 }, H: HEROI_TELA },
    // fx: tipo, -, -, semente | caixa: pontos por lado, e três valores que cada tipo usa do seu jeito | ex: soma de luz, avanço para a câmera
    vertexShader: `attribute vec2 loc;attribute vec4 caixa,cor,fx;attribute vec3 ex;varying vec2 l;varying vec4 cx,c,f;varying vec2 e;varying vec3 sp;
void main(){l=loc;cx=caixa;c=cor;f=fx;e=ex.xz;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;sp=gl_Position.xyw;v.z+=ex.y;vec4 q=projectionMatrix*v;gl_Position.z=q.z/q.w*gl_Position.w;}`,
    fragmentShader: SOBRE_HEROI + `precision highp float;uniform float T;varying vec2 l;varying vec4 cx,c,f;varying vec2 e;varying vec3 sp;
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h2(i),h2(i+vec2(1.,0.)),q.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),q.x),q.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}
vec3 brasa(float v){return v<.32?vec3(.26,.05,.05):v<.44?vec3(.6,.1,.03):v<.58?vec3(.92,.27,.04):v<.74?vec3(1.,.52,.08):v<.9?vec3(1.,.8,.28):vec3(1.,.97,.8);}
vec3 toxico(float v){return v<.32?vec3(.06,.18,.03):v<.46?vec3(.14,.38,.04):v<.62?vec3(.3,.66,.07):v<.8?vec3(.55,.9,.15):vec3(.86,1.,.5);}
void main(){float tp=floor(f.x+.5),s=f.w,a=0.;vec3 k=c.rgb;
if(tp<10.5){vec2 q=(l-.5)*2.;float d=length(q);
if(tp<.5){if(d>1.)discard;float g=atan(q.y,q.x);a=d>.88||d>.63&&d<.7||d>.7&&d<.88&&sin(g*12.)>.75||d>.28&&d<.63&&abs(sin(g*3.))<.09?1.:0.;}
else if(tp<6.5){if(d>1.)discard;a=d<.25?1.:1.-(d-.25)/.75;k=mix(vec3(1.),k,min(1.,d*4.));a*=.8;}
else if(tp<7.5){if(d>1.)discard;a=d<.55?d*.09:d<.82?mix(.05,.5,(d-.55)/.27):d<.9?mix(.5,1.,(d-.82)/.08):1.-(d-.9)/.1;}
else if(tp<8.5){if(d>1.)discard;a=1.;}
else if(tp<9.5){a=1.-abs(q.y);k=mix(k,vec3(1.),a*a*.7);}
else{if(d>1.)discard;a=(1.-d)*(1.-d*.4);}
a*=c.a;if(e.y>.5)a*=mix(.015,1.,sobreHeroi(sp.xy/sp.z));gl_FragColor=vec4(k*a,a*(1.-e.x));return;}
// daqui em diante tudo é calculado em pontos grandes, como a pixel art do cenário
vec2 u=(floor(l*cx.x)+.5)/cx.x,q=(u-.5)*2.;float d=length(q),g=atan(q.y,q.x),p1=cx.y,p2=cx.z;a=1.;
if(tp<11.5){ // cratera: p1 some, p2 calor
float n=fb(q*3.+s),r=d+(n-.5)*.4;if(r>1.||h2(u*91.+s)<p1)discard;float fundo=1.-smoothstep(.2,.66,r),rac=smoothstep(.075,.03,abs(vn(vec2(g*2.6+s,r*2.2))-.5))*step(.15,r);
k=mix(c.rgb*.55,vec3(.035,.025,.035),fundo);k=mix(k,c.rgb*1.35,smoothstep(.6,.68,r)*(1.-smoothstep(.74,.82,r))*.8);k*=.8+.4*step(.5,n);k=mix(k,vec3(.02),rac*.7);
k+=brasa(.4+n*.6)*p2*(rac+fundo*step(.52,fb(q*4.-s+T*.15))*.8);a=.94*(1.-smoothstep(.8,1.,r));}
else if(tp<12.5){ // poça que ondula e borbulha: p1 some
float bo=.8+.14*vn(vec2(g*1.6+s,T*.5))+.06*sin(g*5.+T*1.4+s);if(d>bo||h2(u*91.+s)<p1)discard;float v=.36+.17*sin(d*17.-T*4.2+vn(q*3.+s)*4.)+.24*(vn(q*3.4+vec2(T*.5,-T*.35)+s)-.5);
vec2 w=q*3.6+s,id=floor(w);float ph=h2(id)+T*(.35+.4*h2(id+9.)),ci=floor(ph);ph-=ci;vec2 ce=id+.5+(vec2(h2(id+ci),h2(id-ci))-.5)*.36;float ra=ph*.36,dd=length(w-ce);if(ph<.9&&dd<ra)v=dd>ra-.12?.95:.66;
if(d>bo-.09)v=.85;k=toxico(v);a=.92;}
else if(tp<13.5){ // geada no chão
float n=fb(q*3.6+s),r=d+(n-.5)*.6;if(r>1.||h2(u*91.+s)<p1)discard;float li=smoothstep(.06,.02,abs(vn(q*5.+s)-.5));k=mix(vec3(.24,.5,.85),vec3(.72,.92,1.),step(.5,n)*.6);k=mix(k,vec3(1.),li*.8);a=(1.-r)*1.5;a=a>.8?.72:a>.45?.52:.3;a*=1.+li*.3;}
else if(tp<14.5){ // campo elétrico: p1 some
float z=floor(T*13.);if(d>1.)discard;float n=fb(q*2.3+vec2(z*3.7+s,s)),ar=smoothstep(.045,.012,abs(n-.5)),be=smoothstep(.07,.02,abs(d-.93+(vn(vec2(g*4.,z))-.5)*.1));k=mix(vec3(.1,.22,.85),vec3(.85,.96,1.),max(ar,be));a=(.24+.14*h2(vec2(z,s)))*(1.-d*.4);a=max(a,max(ar*(1.-d*.5),be))*(1.-p1);}
else if(tp<15.5){ // nuvem ou fumaça: p1 dissolve, p2 agitação
float n=fb(q*1.6+vec2(s,s*.7)+vec2(sin(T*.5+s)*.4,-T*.35)*p2),v=n*1.5-d*d*.8-p1*1.1+.02;if(v<.14||d>1.)discard;v+=q.y*.2;k=c.rgb*(v<.3?.42:v<.46?.68:v<.64?1.:1.35);a=v<.24?.7:1.;}
else if(tp<17.5){ // onda de choque
float r=abs(d-.84+(vn(vec2(g*5.+s,s))-.5)*.12);a=1.-r/.15;if(a<=0.)discard;a=a>.66?1.:a>.33?.6:.25;k=mix(c.rgb,vec3(1.),step(.8,a)*.5);}
else if(tp<18.5){ // meia-lua de fogo: p1 dissolve
float n=fb(q*3.+vec2(-T*4.+s,s)),v=min((.97-d)*2.6,(length(q-vec2(-.5,0.))-.86)*2.2)+(n-.5)*.5-p1*.9;if(v<.06)discard;k=brasa(.3+v*1.1);}
else if(tp<19.5){ // bola de explosão: p1 idade, p2 1 = tóxica
float n=fb(q*2.4+vec2(s,s-T*.7)),v=1.3-d*1.05-p1*.95+(n-.5)*1.1;if(v<.24||d>1.)discard;k=p2>.5?toxico(v):brasa(v);if(p1>.3&&n<p1*.62)k=mix(vec3(.13,.09,.1),k,.2);}
else if(tp<20.5){ // chama em pé: p1 dissolve, p2 1 = tóxica
float n=fb(vec2(q.x*1.7+s,u.y*2.4-T*2.7)),v=1.04-abs(q.x+(n-.5)*.7*u.y)/max(.06,(1.-u.y*u.y)*(.55+.45*smoothstep(0.,.16,u.y)))*.8-u.y*.5+(n-.5)*.75-p1;if(v<.24)discard;k=p2>.5?toxico(v):brasa(v);}
else if(tp<23.5){ // avisos de ataque: 21 linha (p2 comprimento, s largura), 22 cone (p2 abertura, s raio), 23 círculo ou anel (p2 miolo, s raio). p1: quanto falta
float bo,fi;vec2 w;if(tp<21.5){vec2 z=vec2(p2,s);w=min(floor(l*z/4.)*4.+2.,z-1.);bo=min(min(w.x,z.x-w.x),min(w.y,z.y-w.y));fi=w.x/z.x;a=.16+.24*step(fract((w.x-abs(w.y-z.y*.5)*.8)/30.-T*1.6),.3);if(z.y<12.){bo=9.;a=.2+.5*step(fract(w.x/26.-T*2.),.55);}}
else{w=(floor((l-.5)*2.*s/4.)+.5)*4.;float D=length(w),G=atan(w.y,w.x);if(D>s)discard;bo=s-D;fi=D/s;
if(tp<22.5){if(abs(G)>p2)discard;if(p2<3.1)bo=min(bo,(p2-abs(G))*D);a=.16+.22*step(fract(D/30.-T*1.6),.3);}
else{if(D<p2*s)discard;if(p2>0.)bo=min(bo,D-p2*s);a=.17+.16*step(.5,fract(G*1.90986+T*.35))*step(s*.7,D);}}
a+=step(fi,p1)*.28;k=mix(c.rgb,vec3(1.,.2,.18),.4);if(bo<4.5){a=.95;k=mix(vec3(1.,.34,.28),vec3(1.),step(.78,p1)*step(.5,fract(T*8.)));}}
else if(tp<24.5){ // corte em meia-lua: p1 dissolve, p2 abertura
float G=abs(g)/max(.01,p2),v=1.-abs(d-.8+G*G*.12)/(.2*(1.-G*G)+.001)-p1*1.2+(vn(q*7.+s)-.5)*.5;if(G>1.||v<.05)discard;k=mix(c.rgb*.7,vec3(1.),step(.62,v));a=v<.25?.55:1.;}
else{ // poço de gravidade: p1 some, p2 sentido
float D=d+.02,G=g+p2*(1.2/D+T*1.5);if(d>1.)discard;float te=step(.72,fract(G*.95493))+step(.8,fract(log(D)*2.2+p2*T*.9));k=mix(c.rgb*.5,c.rgb*1.3,min(1.,te));k=mix(k,vec3(.01,0.,.03),smoothstep(.34,.2,D));if(abs(D-.35)<.03)k=vec3(1.);a=(D<.33?.95:min(1.,te)*.7+.18)*(1.-smoothstep(.75,1.,D))*(1.-p1);}
a*=c.a;if(e.y>.5)a*=mix(.015,1.,sobreHeroi(sp.xy/sp.z));gl_FragColor=vec4(k*a,a*(1.-e.x));}` });
  const obj = new THREE.Mesh(geo, mat); obj.frustumCulled = false; obj.renderOrder = 5; sc.add(obj);
  const lista = []; let usados = 0; const dir = new THREE.Vector3(), cima = new THREE.Vector3(), frente = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), K = {}; const cor3 = c => K[c] || (K[c] = new THREE.Color(c));
  const pega = () => { const q = lista[usados] || (lista[usados] = {}); usados++; return q; };
  // centro + dois meios-lados
  function por(tipo, x, y, z, ux, uy, uz, vx, vy, vz, c, luz, a, op) { if (usados >= MAX || a <= .004) return; const q = pega(), k = cor3(c || '#ffffff'); q.t = tipo; q.x = x; q.y = y; q.z = z; q.ux = ux; q.uy = uy; q.uz = uz; q.vx = vx; q.vy = vy; q.vz = vz; q.r = k.r * luz; q.g = k.g * luz; q.b = k.b * luz; q.a = a; q.px = op && op.px || 16; q.p1 = op && op.p1 || 0; q.p2 = op && op.p2 || 0; q.s = op && op.s || 0; q.soma = op && op.soma || 0; q.prof = op && op.prof || 0; q.ordem = op && op.chao ? -1e5 + z * .01 : op && op.frente ? 1e5 : z; }
  const opA = { soma: 1, prof: 120, frente: 1 }, opA2 = { prof: 90, frente: 1 }, opT = { prof: 88, frente: 1, p1: 0, p2: 0, s: 0 }; const opL = { soma: 1, prof: 30 }, opB = { soma: 1, prof: 22 }, opC = { soma: 1, prof: 6, chao: 1 }, opD = { prof: 5, chao: 1 }, opR = { soma: 1, prof: 7, chao: 1 };
  return {
    comecar() { usados = 0; dir.setFromMatrixColumn(cam.matrixWorld, 0); cima.setFromMatrixColumn(cam.matrixWorld, 1); frente.setFromMatrixColumn(cam.matrixWorld, 2); },
    brilho(x, y, z, s, c, a = 1) { const h = s / 2; por(6, x, y, z, dir.x * h, dir.y * h, dir.z * h, cima.x * h, cima.y * h, cima.z * h, c, 1, a, opB); },
    chao(tipo, x, y, z, r, c, a, giro = 0) { const co = Math.cos(giro) * r, si = Math.sin(giro) * r; por(tipo, x, y, z, co, 0, si, si, 0, -co, c, 1, a, tipo == 0 ? opR : tipo == 8 || tipo == 10 ? opD : opC); },
    // perigos dos inimigos ficam por cima das magias, para nunca sumirem no meio dos efeitos
    aviso(x, y, s, c) { const h = s / 2; por(6, x, 18, y, dir.x * h, dir.y * h, dir.z * h, cima.x * h, cima.y * h, cima.z * h, c, 1, 1, opA); },
    avisoChao(tipo, x, y, r, c, a) { por(tipo, x, 3, y, r, 0, 0, 0, 0, -r, c, 1, a, opA2); },
    // aviso de ataque no chão, por cima de tudo. k: de 0 (começou) a 1 (vai acontecer)
    mostrar(f, x, z, ang, a1, a2, k, c, a = 1) { const co = Math.cos(ang), si = Math.sin(ang); opT.p1 = k;
      if (f == 'linha') { opT.p2 = a1; opT.s = a2; por(21, x + co * a1 / 2, 3, z + si * a1 / 2, co * a1 / 2, 0, si * a1 / 2, -si * a2 / 2, 0, co * a2 / 2, c, 1, a, opT); }
      else { opT.p2 = a2; opT.s = a1; por(f == 'cone' ? 22 : 23, x, 3, z, co * a1, 0, si * a1, si * a1, 0, -co * a1, c, 1, a, opT); } },
    linha(x1, y1, z1, x2, y2, z2, larg, c, a) { A.set(x2 - x1, y2 - y1, z2 - z1); B.crossVectors(frente, A).normalize().multiplyScalar(larg / 2); A.multiplyScalar(.5); por(9, x1 + A.x, y1 + A.y, z1 + A.z, A.x, A.y, A.z, B.x, B.y, B.z, c, 1, a, opL); },
    // desenhos calculados na placa de vídeo. deitado: no chão; em pé: virado para a câmera, com a base (ou o meio) em y
    deitado(tipo, x, y, z, r, c, a, op, giro = 0) { const co = Math.cos(giro) * r, si = Math.sin(giro) * r; op.chao = !op.alto; op.prof = op.alto ? 30 : 5; op.px = Math.max(12, Math.min(72, r * .8)); por(tipo, x, y, z, co, 0, si, si, 0, -co, c, 1, a, op); },
    empe(tipo, x, y, z, w, h, c, a, op) { const sobe = op.meio ? 0 : h * .42; op.prof = op.prof || 26; op.px = Math.max(10, Math.min(56, Math.max(w, h) * .4)); por(tipo, x + cima.x * sobe, y + cima.y * sobe, z + cima.z * sobe, dir.x * w / 2, dir.y * w / 2, dir.z * w / 2, cima.x * h / 2, cima.y * h / 2, cima.z * h / 2, c, 1, a, op); },
    terminar(now) {
      A.set(P.x, 24, P.y).project(cam); B.set(P.x, 58, P.y).project(cam); HEROI_TELA.value.set(A.x, A.y, Math.abs(B.y - A.y) || .1, cam.aspect);
      const l = lista.slice(0, usados).sort((a, b) => a.ordem - b.ordem), P3 = attrs.position.array, CX = attrs.caixa.array, C = attrs.cor.array, F = attrs.fx.array, X = attrs.ex.array; mat.uniforms.T.value = now % 1000;
      for (let i = 0; i < l.length; i++) { const q = l[i]; for (let v = 0; v < 4; v++) { const j = i * 4 + v, a = v == 1 || v == 2 ? 1 : -1, b = v > 1 ? 1 : -1; P3[j * 3] = q.x + q.ux * a + q.vx * b; P3[j * 3 + 1] = q.y + q.uy * a + q.vy * b; P3[j * 3 + 2] = q.z + q.uz * a + q.vz * b; CX[j * 4] = q.px; CX[j * 4 + 1] = q.p1; CX[j * 4 + 2] = q.p2; C[j * 4] = q.r; C[j * 4 + 1] = q.g; C[j * 4 + 2] = q.b; C[j * 4 + 3] = q.a; F[j * 4] = q.t; F[j * 4 + 3] = q.s; X[j * 3] = q.soma; X[j * 3 + 1] = q.prof; X[j * 3 + 2] = q.ordem > -5e4 && !(q.soma && q.prof == 120) && (q.t >= 13 && !(q.t > 20 && q.t < 24) || q.t == 9 || q.t == 6 && Math.abs(q.ux) > 20) ? 1 : 0; } }
      for (const n in attrs) if (n != 'loc') { attrs[n].updateRange.count = l.length * 4 * attrs[n].itemSize; attrs[n].needsUpdate = true; } geo.setDrawRange(0, l.length * 6);
    },
    get n() { return usados; },
  };
})();
const brilho = (x, y, z, s, c, a) => lote.brilho(x, y, z, s, c, a), choque = (x, z, r, cor, op) => lote.chao(7, x, 4, z, r, cor, op), circulo = (x, z, r, cor, op, giro) => lote.chao(0, x, 3.5, z, r, cor, op, giro), disco = (x, y, z, r, cor, op) => lote.chao(8, x, y + .6, z, r, cor, op);
// peças soltas (moedas, barras de vida, armadilhas): cada quadro pede as suas, e as iguais saem juntas em um desenho só
const pecas = [], gruposPecas = new Map(); let usoPecas = 0; const BRANCO = new THREE.Color('#ffffff'), coresPeca = {};
function peca(geo, chave, material, cor) { let o = pecas[usoPecas]; if (!o) pecas.push(o = new THREE.Object3D()); usoPecas++; o.rotation.set(0, 0, 0); o.geo = geo; o.chave = chave; o.mt = material; o.cor = cor; return o; }
function m(p, geo, c, x, y, z, sx, sy = sx, sz = sx, glow) {
  let o; if (p === tmp) { const liso = glow && (c == '#ffffff' || c == '#330008'), tx = glow ? liso ? 'liso' : 'energia' : tipoTextura(c, geo); o = peca(geo, geo + '|' + (glow ? 1 : 0) + tx, () => mat('#fffffe', !!glow, geo, tx), coresPeca[c] || (coresPeca[c] = new THREE.Color(c))); }
  else { o = new THREE.Mesh(G[geo], mat(c, !!glow, geo)); o.castShadow = !glow && !modoLeve(); p.add(o); }
  o.position.set(x, y, z); o.scale.set(sx, sy, sz); return o;
}
// peça com material próprio (feixes, escudos, miras)
const solta = (geo, material) => peca(geo, geo + '|' + material.uuid, () => material, BRANCO);
function guardarPecas() {
  for (const g_ of gruposPecas.values()) g_.n = 0;
  for (let i = 0; i < usoPecas; i++) { const o = pecas[i]; let g_ = gruposPecas.get(o.chave); if (!g_ || g_.n >= g_.cap) { const cap = g_ ? g_.cap * 2 : 32, mt = g_ ? g_.obj.material : o.mt(), obj = new THREE.InstancedMesh(G[o.geo], mt, cap); obj.instanceMatrix.setUsage(THREE.DynamicDrawUsage); obj.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3).setUsage(THREE.DynamicDrawUsage); obj.frustumCulled = false; obj.sombra = o.chave.includes('|0'); if (g_) { obj.instanceMatrix.array.set(g_.obj.instanceMatrix.array); obj.instanceColor.array.set(g_.obj.instanceColor.array); sc.remove(g_.obj); g_.obj.dispose(); } sc.add(obj); const novo = { obj, cap, n: g_ ? g_.n : 0 }; gruposPecas.set(o.chave, g_ = novo); }
    o.updateMatrix(); o.matrix.toArray(g_.obj.instanceMatrix.array, g_.n * 16); o.cor.toArray(g_.obj.instanceColor.array, g_.n * 3); g_.n++; }
  const leve = modoLeve(); for (const { obj, n } of gruposPecas.values()) { obj.count = n; obj.visible = n > 0; obj.castShadow = obj.sombra && !leve; if (n) { obj.instanceMatrix.updateRange.count = n * 16; obj.instanceMatrix.needsUpdate = true; obj.instanceColor.updateRange.count = n * 3; obj.instanceColor.needsUpdate = true; } } usoPecas = 0;
}
