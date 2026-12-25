// ===== Golpes dos inimigos em 3D: avisos, elos, ossos, pedras e energia, tudo feito de blocos =====
// peças com forma própria (elo de corrente, osso): cada tipo sai em um desenho só
function molde(caixas) { const P3 = [], N = [], I = []; for (const [x, y, z, a, b, c] of caixas) { const q = new THREE.BoxGeometry(a, b, c), p = q.attributes.position, n = q.attributes.normal, k = P3.length / 3; for (let i = 0; i < p.count; i++) { P3.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); N.push(n.getX(i), n.getY(i), n.getZ(i)); } for (const i of q.index.array) I.push(i + k); } const g_ = new THREE.BufferGeometry(); g_.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); g_.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g_.setIndex(I); return g_; }
const osso3 = new Blocos(molde([[0, 0, 0, .3, .3, 1], [-.17, 0, .55, .32, .34, .3], [.17, 0, .55, .32, .34, .3], [-.17, 0, -.55, .32, .34, .3], [.17, 0, -.55, .32, .34, .3]]), matSolido, celular ? 160 : 420);
const terminarMoldes = () => { osso3.fim(!modoLeve()); };
const intensa = () => CONFIG.golpes.efeitos * (celular ? .5 : 1), OSSOS = ['#e8e4df', '#cfc8bc', '#f4f0ea'].map(cor3d);
// luz e partículas que se juntam no corpo enquanto o golpe carrega
function carregar(o, alto, now, dt) {
  const q = o.gesto; if (q.f || !q.cor) return; const k = q.k, r = o.r; brilho(o.x, alto * .55 + (o.alto || 0), o.y, r * (1.6 + k * 2.6), q.cor, .25 + k * .4); luz3d(o.x, o.y, r * (1.2 + k), q.cor, k * .7);
  for (let i = qtd((o.boss ? 60 : 14) * dt * intensa()); i > 0; i--) { const a = Math.random() * TAU, d = r * sorteio(1.8, 3), h = sorteio(4, alto * 1.3); luz.emitir(o.x + Math.cos(a) * d, h, o.y + Math.sin(a) * d, -Math.cos(a) * d * 2.4, (alto * .55 - h) * 2.4, -Math.sin(a) * d * 2.4, .4, o.boss ? 9 : 6, q.cor, -.3); }
}
// cada desenho recebe: a (ataque), v (0 aviso, 1 golpe, 2 rastro), k (0 a 1 dentro desse momento), now, dt
const ARTE = {
  // pancada no chão: racha, levanta pedras e poeira
  sismo(a, v, k) { if (v == 0) return; const u = a.dura ? k : v == 1 ? 0 : k; if (!a.nasceu) { a.nasceu = 1; cratera(a.x, a.y, a.r * .7); abalar(a.x, a.y, a.r, .8); clarao(a.x, 30, a.y, a.cor, 2, .25); destrocos.explodir(a.x, 4, a.y, Math.ceil(12 * intensa()), a.r * 1.6, 230, 6, pedraDoChao(), 0, 1.6, a.r * .5); for (let i = 0; i < 6 * intensa(); i++) fumo.emitir(a.x + sorteio(-a.r, a.r) * .6, 8, a.y + sorteio(-a.r, a.r) * .6, sorteio(-30, 30), sorteio(16, 40), sorteio(-30, 30), .8, a.r * .5, '#5a5260', 1.4, 0, .4); } onda3d(a.x, a.y, a.r * (.5 + chega(u, .5) * .8), a.cor, 1 - u);
    for (let i = 0; i < 10; i++) { const b = i / 10 * TAU + a.s, d = a.r * .78, h = a.r * .4 * Math.sin(Math.PI * Math.min(1, .25 + u)) * (.6 + sn(a.s, i) * .6), s = a.r * .16; if (h > 1) solido.por(a.x + Math.cos(b) * d, h * .4, a.y + Math.sin(b) * d, s, h, s, b, .3, cor3d(BIOMAS[TORRE.b].piso[i % 3]), 1.3); } },
  // anel de choque que corre pelo chão: blocos sobem na crista
  choque(a, v, k, now, dt) { if (v != 1) return; const n = Math.min(celular ? 26 : 56, Math.ceil(a.raio * .32)); for (let i = 0; i < n; i++) { const b = i / n * TAU + a.s; if ((a.vaos || []).some(q => Math.abs(angulo(b - q)) < (a.vao || .42))) continue; const x = a.x + Math.cos(b) * a.raio, z = a.y + Math.sin(b) * a.raio, h = 12 + sn(a.s + Math.floor(a.raio / 14), i) * 12; if (naTela(x, z, 20)) solido.por(x, h * .35, z, 11, h, 9, -b, .25, cor3d(BIOMAS[TORRE.b].piso[i % 3]), 1.35); } lote.avisoChao(7, a.x, a.y, a.raio * 1.13, a.cor, a.vaos ? .25 : .7); },
  rastro() {},
  // círculo de invocação: runas giram e uma coluna de energia sobe
  portal(a, v, k, now) { const o = v ? 1 - k : k; circulo(a.x, a.y, a.r * (v ? 1 + k * .3 : 1), a.cor, o, now * 2); luz3d(a.x, a.y, a.r * 1.8, a.cor, o); for (let i = 0; i < 8; i++) { const q = (sn(a.s, i) + now * 1.4) % 1, b = i * 2.4 + now * 3; aceso.por(a.x + Math.cos(b) * a.r * .8, q * 46 * o, a.y + Math.sin(b) * a.r * .8, 3.4 * (1 - q), 5 * (1 - q), 3.4 * (1 - q), b, 0, cor3d(a.cor)); } },
};
const TIRO3D = {
  osso(h, now, dt) { const a = Math.atan2(h.vx, h.vy); osso3.por(h.x, 20, h.y, 11, 11, 17, now * 13 + (h.fase || 0), Math.PI / 2 * 0 + .35, OSSOS[0], 1.25); lote.aviso(h.x, h.y, 34, '#ff6a3a'); lote.linha(h.x, 20, h.y, h.x - Math.sin(a) * 30, 20, h.y - Math.cos(a) * 30, 9, '#ffb08a', .5); },
  arcano(h, now, dt) { const c = h.cor || '#c85cff', k3 = cor3d(c); for (let i = 0; i < 5; i++) { const b = now * 6 + i * 1.26; aceso.por(h.x + Math.cos(b) * 8, 18 + Math.sin(b * 1.4) * 6, h.y + Math.sin(b) * 8, 4, 4, 4, b, b, k3); } aceso.por(h.x, 18, h.y, 8, 8, 8, now * 5, now * 4, cor3d('#ffffff')); lote.aviso(h.x, h.y, 42, c); for (let i = qtd(18 * dt * intensa()); i > 0; i--) luz.emitir(h.x, 18, h.y, sorteio(-14, 14), sorteio(-8, 16), sorteio(-14, 14), .4, 8, c, -.5); },
};
function desenharAtaques(now, dt) {
  const muitos = Math.max(1, Math.sqrt(ataques.length / 8));
  for (const a of ataques) {
    const alc = a.forma == 'linha' ? a.comp : a.forma == 'anel' ? a.raio : a.r; if (!naTela(a.x, a.y, alc + 60)) continue;
    const v = a.t > 0 ? 0 : a.idade < a.dura || a.idade == 0 ? 1 : 2, k = v == 0 ? 1 - a.t / a.tt : v == 1 ? lim(a.idade / (a.dura || 1)) : lim((a.idade - a.dura) / a.some);
    if (v == 0 && !a.mudo) { const op = 1 / (a.d ? 1 : muitos); if (a.forma == 'linha') lote.mostrar('linha', a.x, a.y, a.ang, a.comp, a.larg, k, a.cor, op); else if (a.forma == 'cone') lote.mostrar('cone', a.x, a.y, a.ang, a.r, a.abre, k, a.cor, op); else if (a.forma == 'circulo') lote.mostrar('circulo', a.x, a.y, 0, a.r, a.dentro ? a.dentro / a.r : 0, k, a.cor, op); }
    if (a.arte) ARTE[a.arte](a, v, k, now, dt);
  }
}
