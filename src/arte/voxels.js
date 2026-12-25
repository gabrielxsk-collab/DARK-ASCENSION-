// ===== Blocos soltos: cada tipo sai em um único desenho por quadro, sem criar objetos durante a luta =====
const COR3 = {}; const cor3d = c => COR3[c] || (COR3[c] = (q => [q.r, q.g, q.b])(new THREE.Color(c)));
class Blocos {
  constructor(geo, material, max) { this.max = max; this.n = 0; const o = this.obj = new THREE.InstancedMesh(geo, material, max); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3).setUsage(THREE.DynamicDrawUsage); o.frustumCulled = false; this.M = o.instanceMatrix.array; this.C = o.instanceColor.array; sc.add(o); }
  // giro em volta do eixo em pé (ry) e inclinação para esse lado (rx)
  por(x, y, z, sx, sy, sz, ry, rx, c, luz_ = 1) { if (this.n >= this.max) return; const i = this.n++ * 16, M = this.M, a = Math.sin(ry), b = Math.cos(ry), s = Math.sin(rx), q = Math.cos(rx);
    M[i] = b * sx; M[i + 1] = 0; M[i + 2] = -a * sx; M[i + 4] = a * s * sy; M[i + 5] = q * sy; M[i + 6] = b * s * sy; M[i + 8] = a * q * sz; M[i + 9] = -s * sz; M[i + 10] = b * q * sz; M[i + 12] = x; M[i + 13] = y; M[i + 14] = z; M[i + 15] = 1;
    const j = i / 16 * 3; this.C[j] = c[0] * luz_; this.C[j + 1] = c[1] * luz_; this.C[j + 2] = c[2] * luz_; }
  fim(sombra_) { const o = this.obj, n = this.n; o.count = n; o.visible = n > 0; o.castShadow = !!sombra_; if (n) { o.instanceMatrix.updateRange.count = n * 16; o.instanceMatrix.needsUpdate = true; o.instanceColor.updateRange.count = n * 3; o.instanceColor.needsUpdate = true; } this.n = 0; }
}
// cristal facetado: ponta clara, base funda e veios em degraus
const geoCristal = (() => { const L = 5, P3 = [], anel_ = (y, r, tor) => Array.from({ length: L }, (_, i) => { const a = i / L * TAU + tor, k = r * (1 + Math.sin(i * 2.7) * .14); return [Math.cos(a) * k, y, Math.sin(a) * k]; }), a = anel_(0, .72, 0), b = anel_(.24, 1, .2), topo = [.1, 1, -.06]; for (let i = 0; i < L; i++) { const j = (i + 1) % L; P3.push(...a[i], ...b[i], ...a[j], ...b[i], ...b[j], ...a[j], ...b[i], ...topo, ...b[j]); } const g_ = new THREE.BufferGeometry(); g_.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); g_.computeVertexNormals(); return g_; })();
const matCristal = new THREE.ShaderMaterial({ uniforms: { T: { value: 0 } }, vertexShader: `varying vec3 n,cr;varying float h;varying vec2 p;void main(){mat4 m=instanceMatrix;h=position.y;p=vec2(atan(position.z,position.x),position.y);cr=instanceColor;n=normalize(mat3(m)*(normal/vec3(dot(m[0].xyz,m[0].xyz),dot(m[1].xyz,m[1].xyz),dot(m[2].xyz,m[2].xyz))));gl_Position=projectionMatrix*modelViewMatrix*m*vec4(position,1.);}`,
  fragmentShader: `uniform float T;varying vec3 n,cr;varying float h;varying vec2 p;void main(){float lz=dot(normalize(n),normalize(vec3(-.5,.75,.55)))*.5+.5;float v=lz*.75+h*.45;v+=.16*step(.8,fract(h*4.+p.x*.8))+.2*step(.965,fract(h*.5-T*.35+p.x*.16));v=floor(v*7.)/7.;vec3 k=mix(cr*.22,cr,smoothstep(.1,.72,v));k=mix(k,vec3(1.),smoothstep(.72,1.15,v));gl_FragColor=vec4(k,1.);}`, side: THREE.DoubleSide });
const matSolido = new THREE.MeshLambertMaterial({ color: '#ffffff' }); matSolido.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*.34;'); };
const solido = new Blocos(G.cubo, matSolido, celular ? 900 : 2600), aceso = new Blocos(G.cubo, new THREE.MeshBasicMaterial({ color: '#ffffff' }), celular ? 900 : 2600), cristal = new Blocos(geoCristal, matCristal, celular ? 360 : 1000);
// espinho com a base no chão, inclinado para o lado 'ang'
const ponta = (x, y, z, larg, alt, ang, incl, c, luz_) => cristal.por(x, y, z, larg, alt, larg, Math.PI / 2 - ang, incl, c, luz_);
const terminarBlocos = now => { matCristal.uniforms.T.value = now % 1000; const s = !modoLeve(); solido.fim(s); aceso.fim(false); cristal.fim(s); };

// ===== Estilhaços com peso: gravidade, giro, quique no chão e batida nos obstáculos =====
const destrocos = (() => {
  const MAX = celular ? 380 : 1100, l = Array.from({ length: MAX }, () => ({ v: 0 })); let prox = 0, vivos = 0;
  return {
    // tipo: 0 pedra ou corpo, 1 brasa, 2 gelo
    lancar(x, y, z, vx, vy, vz, tam, c, tipo = 0, vida = 1.6, alto = 1) { const q = l[prox]; prox = (prox + 1) % MAX; q.x = x; q.y = y; q.z = z; q.vx = vx; q.vy = vy; q.vz = vz; q.s = tam; q.alto = alto; q.c = c; q.tipo = tipo; q.v = q.m = vida * sorteio(.75, 1.25); q.a = Math.random() * TAU; q.b = Math.random() * TAU; q.wa = sorteio(-7, 7); q.wb = sorteio(-9, 9); q.solo = false; },
    explodir(x, y, z, n, vel, sobe, tam, cores, tipo = 0, vida = 1.6, raio_ = 6) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, u = vel * sorteio(.35, 1.1); this.lancar(x + Math.cos(a) * raio_ * Math.random(), y + sorteio(0, 8), z + Math.sin(a) * raio_ * Math.random(), Math.cos(a) * u, sobe * sorteio(.45, 1.15), Math.sin(a) * u, tam * sorteio(.55, 1.35), cor3d(rnd(cores)), tipo, vida, tipo == 2 ? sorteio(1.4, 2.6) : 1); } },
    // uma nova explosão também joga longe o que já estava no chão
    soprar(x, z, r, f) { for (const q of l) if (q.v > 0) { const dx = q.x - x, dz = q.z - z, d = Math.hypot(dx, dz); if (d < r) { const k = (1 - d / r) * f / (d || 1); q.vx += dx * k; q.vz += dz * k; q.vy += f * .7 * (1 - d / r); q.solo = false; q.v = Math.max(q.v, q.m * .5); } } },
    passo(dt) { vivos = 0; for (const q of l) { if (!(q.v > 0)) continue; q.v -= dt; if (q.v <= 0) continue; vivos++;
      if (!q.solo) { q.vy -= 640 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.a += q.wa * dt; q.b += q.wb * dt; const c = q.s * .45;
        if (q.y < c && q.vy < 0) { q.y = c; q.vy *= -.36; q.vx *= .55; q.vz *= .55; q.wa *= .5; q.wb *= .4; if (q.vy < 26) { q.solo = true; q.b = q.tipo == 2 ? 1.5 : 0; } }
        if (q.y < 46 && (q.vx || q.vz)) for (const p of pedrasEm(q.x, q.z)) { const dx = q.x - p.x, dz = q.z - p.y, d = Math.hypot(dx, dz), m_ = p.r * .8; if (d < m_ && d > .1) { q.x = p.x + dx / d * m_; q.z = p.y + dz / d * m_; const u = (q.vx * dx + q.vz * dz) / d; if (u < 0) { q.vx -= 1.5 * u * dx / d; q.vz -= 1.5 * u * dz / d; } } }
        if (Math.abs(q.x) > S - 4) { q.x = Math.sign(q.x) * (S - 4); q.vx *= -.4; } if (Math.abs(q.z) > S - 4) { q.z = Math.sign(q.z) * (S - 4); q.vz *= -.4; } }
      if (!naTela(q.x, q.z, 30)) continue; const k = q.v / q.m, s = q.s * Math.min(1, k * 3.2);
      if (q.tipo == 1) aceso.por(q.x, q.y, q.z, s, s, s, q.a, q.b, q.c, .35 + .75 * k); else if (q.tipo == 2) cristal.por(q.x, q.y, q.z, s * .55, s * q.alto, s * .55, q.a, q.b, q.c); else solido.por(q.x, q.y, q.z, s, s * q.alto, s, q.a, q.b, q.c); } },
    limpar() { for (const q of l) q.v = 0; }, get n() { return vivos; }, get livre() { return MAX - vivos; },
  };
})();

// ===== Cenário que sofre: crateras, entulho que quebra e marcas nas estruturas. Tudo volta ao normal depois =====
const crateras = []; let miudos = []; const REFAZ = 14;
const impactos = { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 1, 0)) }; let impN = 0;
const pedraDoChao = () => { const b = BIOMAS[TORRE.b]; return [...b.piso, ...b.parede]; };
// explosão perto de coisas: quebra o entulho, lasca as colunas e empurra os destroços
function abalar(x, z, r, f = 1) {
  destrocos.soprar(x, z, r * 1.6, 150 * f); for (const q of miudos) if (!q.quebrado && Math.hypot(q.x - x, q.z - z) < r + q.r) { q.quebrado = REFAZ + Math.random() * 6; for (const p of q.p) { const dx = q.x + p.x - x, dz = q.z + p.z - z, d = Math.hypot(dx, dz) || 1, u = sorteio(70, 170) * f; destrocos.lancar(q.x + p.x, p.y, q.z + p.z, dx / d * u, sorteio(90, 210) * f, dz / d * u, p.s, p.c, 0, 2.2, p.h / p.s); } }
  let n = 0; for (const p of props) { const d = Math.hypot(p.x - x, p.y - z); if (d > r + p.r + 14 || n > 2) continue; n++; const cor = pedraDoChao(), a = Math.atan2(z - p.y, x - p.x); for (let i = 0; i < (celular ? 5 : 11); i++) { const b = a + sorteio(-.9, .9), u = sorteio(50, 150); destrocos.lancar(p.x + Math.cos(b) * p.r * .8, sorteio(10, 52), p.y + Math.sin(b) * p.r * .8, Math.cos(b) * u, sorteio(40, 170), Math.sin(b) * u, sorteio(3, 7), cor3d(rnd(cor)), 0, 2); }
    const v = impactos.value[impN = (impN + 1) % 6]; v.set(p.x, p.y, p.r + 18, 1); }
}
function cratera(x, z, r, fria) { if (crateras.length >= (celular ? 6 : 14)) crateras.shift(); crateras.push({ x, z, r, t: 0, dura: sorteio(6, 8), fria, s: Math.random() * 50 }); }
function desenharCrateras(dt, now) {
  const b = BIOMAS[TORRE.b]; for (let i = crateras.length - 1; i >= 0; i--) { const q = crateras[i]; q.t += dt; if (q.t > q.dura) { crateras.splice(i, 1); continue; } if (!naTela(q.x, q.z, q.r)) continue; const fim = some(q.t / q.dura, .72), calor = q.fria ? 0 : Math.max(0, 1 - q.t / 3.4) * (.8 + .2 * Math.sin(now * 9 + q.s));
    lote.deitado(11, q.x, 1.6, q.z, q.r, b.piso[1], 1, { p1: fim, p2: calor, s: q.s }); if (calor > .1) brilho(q.x, 8, q.z, q.r * 2.2, '#ff5a10', calor * .3);
    const n = celular ? 8 : 15; for (let j = 0; j < n; j++) { const a = j / n * TAU + sorteado(q.s + j) * .4, d = q.r * (.68 + sorteado(q.s + j * 3) * .16), s = q.r * (.09 + sorteado(q.s + j * 5) * .11) * (1 - fim) * Math.min(1, q.t * 9); solido.por(q.x + Math.cos(a) * d, s * .3, q.z + Math.sin(a) * d, s * 1.2, s, s, a + j, .35, cor3d(b.piso[j % 3]), 1.25); }
    if (q.t < 2.4) for (let j = qtd((celular ? 4 : 9) * dt); j > 0; j--) fumo.emitir(q.x + sorteio(-.5, .5) * q.r, 6, q.z + sorteio(-.5, .5) * q.r, sorteio(-8, 8), sorteio(20, 42), sorteio(-8, 8), 1.3, q.r * .4, '#1c1518', 1.6, 0, .4); }
}
// entulho espalhado pela sala: pedras, caixotes, vasos e ossos. Não atrapalha o caminho de ninguém
const matMiudo = new THREE.MeshLambertMaterial({ color: '#ffffff' }); matMiudo.onBeforeCompile = matSolido.onBeforeCompile; let miudoObj = null;
function espalharMiudos(R) {
  crateras.length = 0; destrocos.limpar(); for (const v of impactos.value) v.w = 0; if (miudoObj) { sc.remove(miudoObj); miudoObj.dispose(); miudoObj = null; } miudos = []; if (cena == 'titulo') return;
  const b = BIOMAS[TORRE.b], n = Math.round((celular ? 34 : 62) * Math.min(1, (S / 1000) ** 2)), clara = b.piso.map(c => mistura(c, '#ffffff', .1)), tipos = { catacumbas: ['pedra', 'osso', 'vaso', 'pedra'], floresta: ['pedra', 'tronco', 'pedra'], forja: ['caixa', 'pedra', 'caixa'], abismo: ['pedra', 'pedra', 'osso'], santuario: ['vaso', 'pedra', 'osso'] }[b.id];
  for (let i = 0; i < n * 3 && miudos.length < n; i++) { const x = (R() * 2 - 1) * (S - 60), z = (R() * 2 - 1) * (S - 60); if (Math.hypot(x - P.x, z - P.y) < 70 || props.some(q => Math.hypot(q.x - x, q.y - z) < q.r + 20) || arm.some(q => Math.hypot(q.x - x, q.y - z) < q.r + 14) || objetos.some(q => Math.hypot(q.x - x, q.y - z) < 60)) continue;
    const t_ = tipos[R() * tipos.length | 0], p = [], g_ = R() * TAU, B = (a, y, c, s, h, cor) => { const k = Math.cos(g_), q = Math.sin(g_); p.push({ x: a * k + c * q, y, z: -a * q + c * k, s, h, c: cor3d(cor) }); };
    if (t_ == 'pedra') for (let j = 0; j < 4 + R() * 3; j++) { const s = 4 + R() * 7; B((R() - .5) * 18, s * .4, (R() - .5) * 18, s, s * .8, clara[j % 3]); }
    if (t_ == 'caixa') for (const y of [0, 1]) for (const a of [-1, 1]) for (const c of [-1, 1]) B(a * 4, 4 + y * 8, c * 4, 7.6, 7.6, (a + c + y) % 2 ? '#6a4628' : '#7d5432');
    if (t_ == 'vaso') { for (const a of [-1, 1]) for (const c of [-1, 1]) B(a * 3, 4, c * 3, 6, 8, a + c ? '#7a4a34' : '#8c5840'); B(0, 10, 0, 6, 4, '#a06a4a'); B(0, 13, 0, 8, 2, '#8c5840'); }
    if (t_ == 'osso') { B(0, 3.5, 0, 7, 7, '#b8b0a4'); B(-1.6, 4, 3.4, 2, 2, '#14101a'); B(1.6, 4, 3.4, 2, 2, '#14101a'); for (let j = 0; j < 3; j++) B(-10 + j * 9, 1.2, -7 + j * 3, 5, 2, '#a89f92'); }
    if (t_ == 'tronco') for (let j = 0; j < 4; j++) B(-10 + j * 7, 4, 0, 7.4, 8, j % 2 ? '#4a3826' : '#584430');
    miudos.push({ x, z, r: 13, p, g: g_, quebrado: 0, i0: 0, cheio: 0 }); }
  let k = 0; for (const q of miudos) { q.i0 = k; k += q.p.length; } if (!k) return; miudoObj = new THREE.InstancedMesh(G.cubo, matMiudo, k); miudoObj.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(k * 3), 3); miudoObj.frustumCulled = false; miudoObj.castShadow = true; miudoObj.receiveShadow = true; for (const q of miudos) q.p.forEach((p, i) => miudoObj.instanceColor.array.set(p.c, (q.i0 + i) * 3)); sc.add(miudoObj);
}
function passoMiudos(dt) {
  for (const v of impactos.value) if (v.w > 0) v.w = Math.max(0, v.w - dt * (v.w > .85 ? .05 : .16)); if (!miudoObj) return; let mudou = false;
  for (const q of miudos) { const alvo = q.quebrado > 0 ? 0 : 1; if (q.quebrado > 0) q.quebrado -= dt; if (q.cheio === alvo && q.feito) continue; q.cheio = alvo ? Math.min(1, q.feito ? q.cheio + dt * 1.6 : 1) : 0; q.feito = true; mudou = true; const c = Math.cos(q.g), s = Math.sin(q.g), M = miudoObj.instanceMatrix.array;
    q.p.forEach((p, i) => { const j = (q.i0 + i) * 16, k = q.cheio, a = p.s * k; M.fill(0, j, j + 16); M[j] = c * a; M[j + 2] = -s * a; M[j + 5] = p.h * k; M[j + 8] = s * a; M[j + 10] = c * a; M[j + 12] = q.x + p.x; M[j + 13] = p.y * k; M[j + 14] = q.z + p.z; M[j + 15] = 1; }); }
  if (mudou) miudoObj.instanceMatrix.needsUpdate = true;
}
// colunas e estátuas atingidas racham em blocos, escurecem e se recompõem
const danificar = M => { const q = M.clone(); q.onBeforeCompile = s => { M.onBeforeCompile(s); s.uniforms.impactos = impactos; s.vertexShader = 'uniform vec4 impactos[6];varying float vDano;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
vDano=0.;for(int i=0;i<6;i++){vec4 v=impactos[i];if(v.w>.001){float d=distance(transformed.xz,v.xy);vDano=max(vDano,v.w*smoothstep(v.z,v.z*.4,d));}}
if(vDano>.001){vec3 b=floor(transformed/8.),h=fract(sin(vec3(dot(b,vec3(12.98,78.23,37.71)),dot(b,vec3(39.34,11.13,83.15)),dot(b,vec3(73.15,52.23,9.15))))*43758.54);transformed+=(h-.5)*vec3(7.,3.,7.)*vDano*step(.45,h.x);transformed.y-=vDano*4.*step(.7,h.y);}`); s.fragmentShader = 'varying float vDano;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=1.-vDano*.45;'); }; q.customProgramCacheKey = () => 'dano' + M.customProgramCacheKey(); return q; };
const danificados = new Map(), comDano = M => danificados.get(M) || (danificados.set(M, danificar(M)), danificados.get(M));

// ===== Morte: o corpo vira blocos feitos do próprio modelo =====
const cacos = {}; function cacosDe(id) {
  if (cacos[id]) return cacos[id]; const M = MOD.pega(id), quer = 46; let g_ = 2, l; do { const C = new Map(); for (const p of M.partes) for (const [k, c] of p.d) { const q = k.split(',').map(Number), id_ = q.map(v => Math.floor(v / g_)).join(); let b = C.get(id_); if (!b) C.set(id_, b = { x: 0, y: 0, z: 0, n: 0, r: 0, g: 0, b: 0 }); const k3 = cor3d('*~'.includes(c[0]) ? c.slice(1) : c); b.x += q[0]; b.y += q[1]; b.z += q[2]; b.r += k3[0]; b.g += k3[1]; b.b += k3[2]; b.n++; } l = [...C.values()].filter(b => b.n > g_).map(b => ({ x: b.x / b.n * M.u, y: b.y / b.n * M.u, z: b.z / b.n * M.u, s: Math.cbrt(b.n) * M.u * 1.15, c: [b.r / b.n, b.g / b.n, b.b / b.n] })); g_++; } while (l.length > quer && g_ < 9);
  return cacos[id] = embaralhar(l);
}
const GELO3 = cor3d('#a8e4ff'), CARVAO = cor3d('#2a1a16'), LODO = cor3d('#5fb41c'), ELET = cor3d('#a8c8ff'), mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
// id: modelo; modo: gelo (estoura em cristais), fogo, raio, veneno
function despedacar(id, x, z, giro, esc, modo, dx, dz, forte) {
  const l = cacosDe(id), folga = destrocos.livre / (celular ? 380 : 1100), n = Math.min(l.length, Math.round((modo == 'gelo' ? celular ? 18 : 40 : celular ? 6 : 13) * (forte ? 2 : 1) * Math.max(.3, folga))), c = Math.cos(giro), s = Math.sin(giro), gelo = modo == 'gelo', tom = { gelo: [GELO3, .62], fogo: [CARVAO, .6], veneno: [LODO, .6], raio: [ELET, .25] }[modo] || [CARVAO, 0], v = gelo ? 150 : 85;
  for (let i = 0; i < n; i++) { const p = l[i], px = (p.x * c + p.z * s) * esc, pz = (-p.x * s + p.z * c) * esc, d = Math.hypot(px, pz) || 1; destrocos.lancar(x + px, p.y * esc + 2, z + pz, px / d * v * sorteio(.3, 1) + dx * v * .9, sorteio(60, gelo ? 230 : 150), pz / d * v * sorteio(.3, 1) + dz * v * .9, p.s * esc * (n < l.length * .6 ? 1.3 : 1), mix3(p.c, tom[0], tom[1] * sorteio(.7, 1.2)), 0, gelo ? 2 : 1.3); }
  if (gelo) { destrocos.explodir(x, 14, z, celular ? 5 : 12, 170, 210, 6 * Math.max(1, esc), ['#dff6ff', '#8fd8ff', '#5ab8ff'], 2, 1.5); for (let i = 0; i < 5; i++) fumo.emitir(x + sorteio(-8, 8), 14, z + sorteio(-8, 8), sorteio(-30, 30), sorteio(8, 34), sorteio(-30, 30), .9, 20, '#cfeeff', 1.6, 0, .4); }
  if (modo == 'fogo') destrocos.explodir(x, 14, z, celular ? 3 : 6, 70, 150, 3.4, PARTES.fogo, 1, .9); if (modo == 'veneno') destrocos.explodir(x, 10, z, celular ? 3 : 7, 60, 110, 4, PARTES.veneno, 1, .8); if (modo == 'raio') destrocos.explodir(x, 16, z, celular ? 3 : 6, 130, 130, 2.8, PARTES.raio, 1, .5);
}
