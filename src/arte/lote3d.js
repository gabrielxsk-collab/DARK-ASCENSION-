// ===== Lote de efeitos: magias, brilhos, círculos e sombras em um único desenho por quadro =====
// Cada quadro é um retângulo com movimento feito na placa de vídeo (chama, faísca, redemoinho...).
const lote = (() => {
  const MAX = 1800, geo = new THREE.BufferGeometry(), attrs = {}; for (const [n, k] of [['position', 3], ['loc', 2], ['caixa', 4], ['cor', 4], ['fx', 4], ['ex', 3]]) { const a = new THREE.BufferAttribute(new Float32Array(MAX * 4 * k), k).setUsage(THREE.DynamicDrawUsage); geo.setAttribute(n, a); attrs[n] = a; }
  const idx = new Uint16Array(MAX * 6); for (let i = 0; i < MAX; i++) idx.set([0, 1, 2, 0, 2, 3].map(v => v + i * 4), i * 6); geo.setIndex(new THREE.BufferAttribute(idx, 1)); const LOC = attrs.loc.array; for (let i = 0; i < MAX; i++) LOC.set([0, 0, 1, 0, 1, 1, 0, 1], i * 8);
  const tex = new THREE.CanvasTexture(atlas); tex.premultiplyAlpha = true; tex.generateMipmaps = false; tex.minFilter = tex.magFilter = THREE.LinearFilter;
  { const k = atlas.getContext('2d'); k.fillStyle = '#fff'; for (let i = 0; i < 64; i++) for (let j = 0; j < 64; j++) { const d = Math.hypot(i - 31.5, j - 31.5), q = Math.atan2(j - 31.5, i - 31.5); if (d > 28 && d < 31.5 || d > 20 && d < 22 || d > 22 && d < 28 && Math.sin(q * 12) > .75 || d > 9 && d < 20 && Math.abs(Math.sin(q * 3)) < .09) k.fillRect(i * 2, 740 + j * 2, 2, 2); } }
  tex.needsUpdate = true; if (!atlasPronto) aoCarregarAtlas.push(() => tex.needsUpdate = true);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, side: THREE.DoubleSide, uniforms: { map: { value: tex }, T: { value: 0 } },
    // fx: tipo, revela, dissolve, semente | ex: soma de luz, avanço para a câmera, direção em que revela
    vertexShader: `attribute vec2 loc;attribute vec4 caixa,cor,fx;attribute vec3 ex;varying vec2 l;varying vec4 cx,c,f;varying vec2 e;
void main(){l=loc;cx=caixa;c=cor;f=fx;e=ex.xz;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;v.z+=ex.y;vec4 q=projectionMatrix*v;gl_Position.z=q.z/q.w*gl_Position.w;}`,
    fragmentShader: `precision highp float;uniform sampler2D map;uniform float T;varying vec2 l;varying vec4 cx,c,f;varying vec2 e;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){float tp=floor(f.x+.5),s=f.w;vec2 p=l;float luz=1.;
if(tp>5.5){vec2 q=(l-.5)*2.;float d=length(q),a=0.;vec3 k=c.rgb;
if(tp<6.5){if(d>1.)discard;a=d<.25?1.:1.-(d-.25)/.75;k=mix(vec3(1.),k,min(1.,d*4.));a*=.8;}
else if(tp<7.5){if(d>1.)discard;a=d<.55?d*.09:d<.82?mix(.05,.5,(d-.55)/.27):d<.9?mix(.5,1.,(d-.82)/.08):1.-(d-.9)/.1;}
else if(tp<8.5){if(d>1.)discard;a=1.;}
else if(tp<9.5){a=1.-abs(q.y);k=mix(k,vec3(1.),a*a*.7);}
else{if(d>1.)discard;a=(1.-d)*(1.-d*.4);}
a*=c.a;gl_FragColor=vec4(k*a,a*(1.-e.x));return;}
if(tp==1.){float v=T*9.+s;p.x+=(sin(p.y*10.-v)*.026+sin(p.y*23.-v*1.7)*.012)*p.y;p.y+=sin(p.x*14.+v)*.012*p.y;luz=.95+.14*sin(v*1.9+p.y*6.);}
else if(tp==2.){float q=floor(T*22.+s);p.x+=(h1(floor(p.y*12.)+q*7.)-.5)*.06;luz=.85+.45*h1(q);}
else if(tp==3.){float g=fract((p.x+p.y)*.5-T*.55+s);luz=1.+.55*smoothstep(.06,0.,abs(g-.5));}
else if(tp==4.){p+=vec2(sin(p.y*8.+T*3.+s),cos(p.x*8.+T*3.6+s))*.016;luz=.95+.12*sin(T*5.+s+p.x*7.);}
else if(tp==5.){p.x+=sin(p.y*9.+T*8.+s)*.035;luz=1.+.28*sin(p.x*13.+p.y*24.-T*17.);}
if(p.x<0.||p.y<0.||p.x>1.||p.y>1.)discard;
vec2 bl=floor(l*cx.zw*vec2(410.,205.));float n=h2(bl+floor(s*9.)),r=e.y>.5?1.-l.y:l.y;
if(r>f.y*1.08-.08*n)discard;if(n<f.z)discard;
vec4 t=texture2D(map,cx.xy+p*cx.zw);
if(f.z>0.&&n<f.z+.12)luz+=.7;if(f.y<1.&&r>f.y-.1)luz+=.9;
gl_FragColor=vec4(t.rgb*c.rgb*luz*c.a,t.a*c.a*(1.-e.x));}` });
  const obj = new THREE.Mesh(geo, mat); obj.frustumCulled = false; obj.renderOrder = 5; sc.add(obj);
  const lista = []; let usados = 0; const dir = new THREE.Vector3(), cima = new THREE.Vector3(), frente = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), K = {}; const cor3 = c => K[c] || (K[c] = new THREE.Color(c));
  const pega = () => { const q = lista[usados] || (lista[usados] = {}); usados++; return q; };
  // centro + dois meios-lados
  function por(tipo, x, y, z, ux, uy, uz, vx, vy, vz, c, luz, a, op) { if (usados >= MAX || a <= .004) return; const q = pega(), k = cor3(c || '#ffffff'); q.t = tipo; q.x = x; q.y = y; q.z = z; q.ux = ux; q.uy = uy; q.uz = uz; q.vx = vx; q.vy = vy; q.vz = vz; q.r = k.r * luz; q.g = k.g * luz; q.b = k.b * luz; q.a = a; q.arte = op && op.arte; q.rev = op && op.rev != null ? op.rev : 1; q.dis = op && op.dis || 0; q.s = op && op.s || 0; q.soma = op && op.soma || 0; q.prof = op && op.prof || 0; q.inv = op && op.inv ? 1 : 0; q.ordem = op && op.chao ? -1e5 + z * .01 : op && op.frente ? 1e5 : z; }
  const opA = { soma: 1, prof: 120, frente: 1 }, opA2 = { prof: 90, frente: 1 }; const opB = { soma: 1, prof: 22 }, opC = { soma: 1, prof: 6, chao: 1 }, opD = { prof: 5, chao: 1 }, opR = { arte: '@runa', soma: 1, prof: 7, chao: 1 };
  return {
    comecar() { usados = 0; dir.setFromMatrixColumn(cam.matrixWorld, 0); cima.setFromMatrixColumn(cam.matrixWorld, 1); frente.setFromMatrixColumn(cam.matrixWorld, 2); },
    brilho(x, y, z, s, c, a = 1) { const h = s / 2; por(6, x, y, z, dir.x * h, dir.y * h, dir.z * h, cima.x * h, cima.y * h, cima.z * h, c, 1, a, opB); },
    chao(tipo, x, y, z, r, c, a, giro = 0) { const co = Math.cos(giro) * r, si = Math.sin(giro) * r; por(tipo, x, y, z, co, 0, si, si, 0, -co, c, 1, a, tipo == 0 ? opR : tipo == 8 || tipo == 10 ? opD : opC); },
    // perigos dos inimigos ficam por cima das magias, para nunca sumirem no meio dos efeitos
    aviso(x, y, s, c) { const h = s / 2; por(6, x, 18, y, dir.x * h, dir.y * h, dir.z * h, cima.x * h, cima.y * h, cima.z * h, c, 1, 1, opA); },
    avisoChao(tipo, x, y, r, c, a) { por(tipo, x, 3, y, r, 0, 0, 0, 0, -r, c, 1, a, opA2); },
    linha(x1, y1, z1, x2, y2, z2, larg, c, a, arte, op) { A.set(x2 - x1, y2 - y1, z2 - z1); B.crossVectors(frente, A).normalize().multiplyScalar(larg / 2 * (op && op.vira ? -1 : 1)); A.multiplyScalar(.5); por(arte ? op.tipo : 9, x1 + A.x, y1 + A.y, z1 + A.z, A.x, A.y, A.z, B.x, B.y, B.z, c, op && op.luz ? 1 + (op.luz - 1) * .4 : 1, a, arte ? { arte, dis: op.dis, s: op.s, soma: .16, prof: 40 } : { soma: 1, prof: 30 }); },
    // um quadro vindo de magias_arte.js
    quadro(o, s = 0) {
      if (o.brilho) { if (o.chao) this.chao(6, o.x, o.z, o.y, o.h / 2, o.cor, o.a * .55); else this.brilho(o.x, o.z, o.y, o.h, o.cor, o.a); return; }
      if (!atlasPronto) return; const e = elementoDaArte(o.arte), tipo = o.estilo || ESTILO[e], soma = e == 'raio' ? .16 : e == 'fogo' ? .12 : .05;
      if (o.de) { this.linha(o.de[0], o.z, o.de[1], o.ate[0], o.z, o.ate[1], o.h, o.cor, o.a ?? 1, o.arte, { ...o, tipo, s }); return; }
      const p = ATLAS_POS[o.arte], h = o.h / 2, w = h * p[2] / p[3] * (o.vira ? -1 : 1); let g = o.giro || 0;
      if (o.voo != null || o.gira != null) { const v = o.voo ?? o.gira; g = Math.atan2(-Math.sin(v) * .79, Math.cos(v)) - (o.aponta || 0); }
      const c = Math.cos(g), n = Math.sin(g), sobe = o.meio ? 0 : h * .76, x = o.x + cima.x * sobe, y = (o.z || 0) + cima.y * sobe, z = o.y + cima.z * sobe;
      por(tipo, x, y, z, (dir.x * c + cima.x * n) * w, (dir.y * c + cima.y * n) * w, (dir.z * c + cima.z * n) * w, (cima.x * c - dir.x * n) * h, (cima.y * c - dir.y * n) * h, (cima.z * c - dir.z * n) * h, o.cor, o.luz ? 1 + (o.luz - 1) * .4 : 1, o.a ?? 1, { arte: o.arte, rev: o.desce ?? o.sobe, inv: o.desce != null, dis: o.dis, s, soma, prof: 55 });
    },
    terminar(now) {
      const l = lista.slice(0, usados).sort((a, b) => a.ordem - b.ordem), P3 = attrs.position.array, CX = attrs.caixa.array, C = attrs.cor.array, F = attrs.fx.array, X = attrs.ex.array; mat.uniforms.T.value = now % 1000;
      for (let i = 0; i < l.length; i++) { const q = l[i], r = q.arte ? q.arte == '@runa' ? [0, 740, 128, 128] : ATLAS_POS[q.arte] : null; for (let v = 0; v < 4; v++) { const j = i * 4 + v, a = v == 1 || v == 2 ? 1 : -1, b = v > 1 ? 1 : -1; P3[j * 3] = q.x + q.ux * a + q.vx * b; P3[j * 3 + 1] = q.y + q.uy * a + q.vy * b; P3[j * 3 + 2] = q.z + q.uz * a + q.vz * b; if (r) { CX[j * 4] = r[0] / 2048; CX[j * 4 + 1] = 1 - (r[1] + r[3]) / 1024; CX[j * 4 + 2] = r[2] / 2048; CX[j * 4 + 3] = r[3] / 1024; } C[j * 4] = q.r; C[j * 4 + 1] = q.g; C[j * 4 + 2] = q.b; C[j * 4 + 3] = q.a; F[j * 4] = q.t; F[j * 4 + 1] = q.rev; F[j * 4 + 2] = q.dis; F[j * 4 + 3] = q.s; X[j * 3] = q.soma; X[j * 3 + 1] = q.prof; X[j * 3 + 2] = q.inv; } }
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
