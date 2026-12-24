// ===== Tropa: todos os inimigos comuns de uma espécie saem em um único desenho =====
// O modelo em voxels vira poucas faces grandes com as cores em textura; a pose de cada inimigo vai em uma textura de ossos.
const tropa = (() => {
  if (!R3.capabilities.isWebGL2) return null;
  const especies = new Map(), K = new THREE.Color(), MI = new THREE.Matrix4(), QI = new THREE.Quaternion(), PI = new THREE.Vector3(), EI = new THREE.Vector3(), CIMA = new THREE.Vector3(0, 1, 0), QX = new THREE.Quaternion(), EX = new THREE.Vector3();
  const DIR6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const LARG = 256;
  function construir(M) {
    // junta faces vizinhas no mesmo plano e guarda a cor de cada voxel em um retângulo da textura
    const quadros = [], lotes = { '': [], '~': [] };
    M.partes.forEach((p, osso) => {
      const pega = new Map(); for (const [k, c] of p.d) pega.set(k, c);
      for (const n of DIR6) {
        const e = n.findIndex(Boolean), u = (e + 1) % 3, v = (e + 2) % 3, planos = new Map();
        for (const [k, c] of pega) { const q = k.split(',').map(Number), a = [q[0] + n[0], q[1] + n[1], q[2] + n[2]]; if (pega.has(a.join())) continue; const tipo = c[0] == '~' ? '~' : '', id = tipo + '|' + q[e]; let pl = planos.get(id); if (!pl) planos.set(id, pl = { tipo, w: q[e], f: new Map() });
          let ao = 1; if (c[0] != '*') { ao = 0; const tem_ = (s, t) => { const b = a.slice(); b[u] += s; b[v] += t; return pega.has(b.join()) ? 1 : 0; }; for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = tem_(s, 0), y = tem_(0, t); ao += [1, .82, .68, .56][x && y ? 3 : x + y + tem_(s, t)] / 4; } }
          pl.f.set(q[u] + ',' + q[v], { u: q[u], v: q[v], c, ao }); }
        for (const pl of planos.values()) {
          const l = [...pl.f.values()].sort((a, b) => a.v - b.v || a.u - b.u), usado = new Set();
          for (const f of l) { if (usado.has(f)) continue; let w = 1, h = 1; const livre = (a, b) => { const q = pl.f.get(a + ',' + b); return q && !usado.has(q); }; while (livre(f.u + w, f.v)) w++; for (;;) { let ok = true; for (let i = 0; i < w && ok; i++) ok = livre(f.u + i, f.v + h); if (!ok) break; h++; }
            const t_ = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = pl.f.get((f.u + i) + ',' + (f.v + j)); usado.add(q); t_.push(q); }
            const r = { w, h, t: t_, n, e, u, v, p, osso, plano: pl.w, a: f.u, b: f.v }; quadros.push(r); lotes[pl.tipo].push(r); } }
      } });
    quadros.sort((a, b) => b.h - a.h); let x = 0, y = 0, alt = 0; for (const r of quadros) { if (x + r.w > LARG) { x = 0; y += alt; alt = 0; } r.x = x; r.y = y; x += r.w; alt = Math.max(alt, r.h); } const H_ = Math.max(1, y + alt), px = new Uint8Array(LARG * H_ * 4);
    for (const r of quadros) r.t.forEach((q, i) => { const j = ((r.y + (i / r.w | 0)) * LARG + r.x + i % r.w) * 4, brilha = q.c[0] == '*'; K.set(brilha || q.c[0] == '~' ? q.c.slice(1) : q.c); px[j] = K.r * q.ao * 255; px[j + 1] = K.g * q.ao * 255; px[j + 2] = K.b * q.ao * 255; px[j + 3] = brilha ? 0 : 255; });
    const cores = new THREE.DataTexture(px, LARG, H_, THREE.RGBAFormat); cores.magFilter = cores.minFilter = THREE.NearestFilter; cores.needsUpdate = true;
    const geo = l => { const A = [], N = [], U = [], O = [], I = []; for (const r of l) { const b = A.length / 3, s = r.n[r.e]; for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const c = [0, 0, 0]; c[r.e] = r.plano + s * .5; c[r.u] = r.a - .5 + i * r.w; c[r.v] = r.b - .5 + j * r.h; A.push(c[0] - r.p.piv[0], c[1] - r.p.piv[1], c[2] - r.p.piv[2]); N.push(...r.n); U.push((r.x + (i ? r.w - .02 : .02)) / LARG, (r.y + (j ? r.h - .02 : .02)) / H_); O.push(r.osso); } I.push(...(s > 0 ? [b, b + 1, b + 2, b, b + 2, b + 3] : [b, b + 2, b + 1, b, b + 3, b + 2])); }
      const g_ = new THREE.BufferGeometry(); g_.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); g_.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g_.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g_.setAttribute('osso', new THREE.Float32BufferAttribute(O, 1)); g_.setIndex(I); return g_; };
    return { cores, geos: ['', '~'].filter(k => lotes[k].length).map(k => [k, geo(lotes[k])]) };
  }
  const OSSO = `attribute float osso;uniform highp sampler2D ossos;
mat4 pegaOsso(){int i=int(osso+.5)*3;vec4 a=texelFetch(ossos,ivec2(i,gl_InstanceID),0),b=texelFetch(ossos,ivec2(i+1,gl_InstanceID),0),c=texelFetch(ossos,ivec2(i+2,gl_InstanceID),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}`;
  function vestir(mat, u, clarao) {
    mat.onBeforeCompile = s => { s.uniforms.ossos = u; s.vertexShader = OSSO + (clarao ? 'attribute float claro;attribute vec4 est;varying float vClaro;varying vec4 vEst;varying vec3 vVox;' : '') + '\n' + s.vertexShader.replace('#include <beginnormal_vertex>', clarao ? '#include <beginnormal_vertex>\nobjectNormal=mat3(pegaOsso())*objectNormal;' : '#include <beginnormal_vertex>').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed=(pegaOsso()*vec4(transformed,1.)).xyz;' + (clarao ? 'vClaro=claro;vEst=est;vVox=position-normal*.5;' : ''));
      if (clarao) s.uniforms.uT = matCristal.uniforms.T, s.fragmentShader = 'varying float vClaro;varying vec4 vEst;varying vec3 vVox;uniform float uT;\n' + CORPO + s.fragmentShader.replace('#include <map_fragment>', 'vec4 cor_=texture2D(map,vUv);vec3 luzE=pintarCorpo(cor_.rgb,vEst,vVox,uT);diffuseColor.rgb*=cor_.rgb;').replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=diffuseColor.rgb*${clarao}+luzE;`).replace('#include <fog_fragment>', 'gl_FragColor.rgb=mix(mix(cor_.rgb,gl_FragColor.rgb,cor_.a),vec3(1.),vClaro);\n#include <fog_fragment>'); };
    mat.customProgramCacheKey = () => 'tropa' + clarao; return mat;
  }
  class Especie {
    constructor(id) {
      const M = this.M = MOD.pega(id); this.n = 0; this.cap = 0; this.nOssos = M.partes.length; this.u = { value: null }; const { cores, geos } = construir(M);
      this.malhas = geos.map(([k, geo]) => ({ geo, mat: vestir(new THREE.MeshLambertMaterial(k ? { map: cores, transparent: true, opacity: .86 } : { map: cores }), this.u, k ? '.5' : '.34'), prof: vestir(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), this.u, ''), obj: null })); this.crescer(16);
    }
    crescer(cap) {
      const pose = new Float32Array(cap * this.nOssos * 12); if (this.pose) pose.set(this.pose); this.pose = pose; if (this.u.value) this.u.value.dispose(); const t_ = this.u.value = new THREE.DataTexture(pose, this.nOssos * 3, cap, THREE.RGBAFormat, THREE.FloatType); t_.magFilter = t_.minFilter = THREE.NearestFilter; t_.generateMipmaps = false;
      const claro = new THREE.InstancedBufferAttribute(new Float32Array(cap), 1).setUsage(THREE.DynamicDrawUsage), mat = new THREE.InstancedBufferAttribute(new Float32Array(cap * 16), 16).setUsage(THREE.DynamicDrawUsage); if (this.claro) { claro.array.set(this.claro.array); mat.array.set(this.mat.array); } this.claro = claro; this.mat = mat; const est = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(THREE.DynamicDrawUsage); if (this.est) est.array.set(this.est.array); this.est = est;
      for (const q of this.malhas) { if (q.obj) { sc.remove(q.obj); q.obj.dispose(); q.geo.dispose(); } q.geo.setAttribute('claro', claro); q.geo.setAttribute('est', est); const o = q.obj = new THREE.InstancedMesh(q.geo, q.mat, 0); o.instanceMatrix = mat; o.frustumCulled = false; o.customDepthMaterial = q.prof; sc.add(o); } this.cap = cap;
    }
    // est: [gelo, veneno, fogo, raio] de 0 a 1; ix, iz: inclinação do corpo para esse lado, em radianos
    por(pose, x, y, z, giro, sx, sy, sz, claro, est, ix = 0, iz = 0) { if (this.n >= this.cap) this.crescer(this.cap * 2); const i = this.n++; this.pose.set(pose, i * this.nOssos * 12); this.claro.array[i] = claro; for (let j = 0; j < 4; j++) this.est.array[i * 4 + j] = est ? est[j] : 0; QI.setFromAxisAngle(CIMA, giro); const inc = Math.hypot(ix, iz); if (inc > .01) QI.premultiply(QX.setFromAxisAngle(EX.set(iz / inc, 0, -ix / inc), inc)); MI.compose(PI.set(x, y, z), QI, EI.set(sx, sy, sz)).toArray(this.mat.array, i * 16); }
    terminar(sombra_) { const n = this.n; for (const q of this.malhas) { q.obj.count = n; q.obj.visible = n > 0; q.obj.castShadow = sombra_; } if (n) { this.u.value.needsUpdate = true; this.claro.updateRange.count = n; this.claro.needsUpdate = true; this.est.updateRange.count = n * 4; this.est.needsUpdate = true; this.mat.updateRange.count = n * 16; this.mat.needsUpdate = true; } this.n = 0; }
  }
  const pega = id => especies.get(id) || (especies.set(id, new Especie(id)), especies.get(id));
  // boneco: só as juntas, sem malhas, para animar e ler a pose
  function boneco(id) { const g_ = rig.montar(id, false, true); g_.esp = pega(id); g_.pose = new Float32Array(g_.esp.nOssos * 12); g_.ordem = g_.modelo.partes.map(p => [g_.j[p.n], p.pai ? g_.j[p.pai] : g_.eixo]); return g_; }
  function lerPose(g_) { const e = g_.eixo; e.updateMatrix(); e.matrixWorld.copy(e.matrix); const P_ = g_.pose; let k = 0; for (const [j, pai] of g_.ordem) { j.updateMatrix(); j.matrixWorld.multiplyMatrices(pai.matrixWorld, j.matrix); const m_ = j.matrixWorld.elements, s = j.visible ? 1 : 0; P_[k] = m_[0] * s; P_[k + 1] = m_[4] * s; P_[k + 2] = m_[8] * s; P_[k + 3] = m_[12]; P_[k + 4] = m_[1] * s; P_[k + 5] = m_[5] * s; P_[k + 6] = m_[9] * s; P_[k + 7] = m_[13]; P_[k + 8] = m_[2] * s; P_[k + 9] = m_[6] * s; P_[k + 10] = m_[10] * s; P_[k + 11] = m_[14]; k += 12; } }
  return { boneco, lerPose, terminar(s) { for (const e of especies.values()) e.terminar(s); }, preparar(ids) { for (const id of ids) pega(id); }, get especies() { return especies; } };
})();
