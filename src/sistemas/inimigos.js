// ===== Criação, comportamentos e morte dos inimigos =====
function criarInimigo(linha, x, y, op = {}) {
  const [tipo, , pele, nome, res = {}, extra] = linha, b = INIMIGOS[tipo], n = TORRE.n - 1, k = CONFIG.escala, a = CONFIG.ascensao, dif = P.dif ? CONFIG.dificil : { vida: 1, dano: 1 };
  const o = { vez: en.length & 1, tipo, visual: pele || tipo, nome: nome || b.nome, x, y, r: b.r, v: b.v * (1 + n * k.veloc) * (P.pressa == TORRE.n ? CONFIG.eventos.pressa.inimigo : 1) * regra('veloc'), hp: b.vida * k.base * crescer(k.vida, n + 1, CONFIG.alem.vida) * aliviar('vida') * regra('vida') * dif.vida * (1 + P.asc * a.vida), dm: b.dano * (1 + n * k.dano) * danoAlem() * aliviar('dano') * regra('dano') * dif.dano * (1 + P.asc * a.dano), xp: b.xp * (1 + n * k.xp),
    res: { ...res }, faz: extra ? [...b.faz, extra] : b.faz, hab: golpesDe(tipo, op.elite), ia: null, st: {}, stun: 0, fl: 0, cd: entre(1.2, 2.6), cdA: entre(.8, 2.4), cdG: entre(3, 6), prep: 0, dash: 0, surge: .75, ...op };
  if (op.elite) { const f = rnd(Object.keys(AFIXOS)); o.hp *= CONFIG.elite.vida; o.dm *= CONFIG.elite.dano; o.r *= CONFIG.elite.raio; o.xp *= 3; o.nome += ' ' + AFIXOS[f].nome; AFIXOS[f].aplica(o); }
  o.max = o.hp; en.push(o); return o;
}
function pontoLivre(min = 170) { for (let i = 0; i < 40; i++) { const x = entre(-S + 50, S - 50), y = entre(-S + 50, S - 50); if (Math.hypot(x - P.x, y - P.y) > min && !props.some(q => Math.hypot(q.x - x, q.y - y) < q.r + 22)) return [x, y]; } return [0, 0]; }
// ponto a uma distância do herói, na direção pedida, sempre dentro da arena e fora dos obstáculos
function pontoSurgir(ang, perto_ = CONFIG.surgir.perto, longe = CONFIG.surgir.longe) {
  let melhor = null, nota = -1; for (let i = 0; i < 30; i++) { const a = ang + entre(-.5, .5) * (1 + i * .22), d = entre(perto_, longe), x = lim(P.x + Math.cos(a) * d, -S + 45, S - 45), y = lim(P.y + Math.sin(a) * d, -S + 45, S - 45); if (props.some(q => Math.hypot(q.x - x, q.y - y) < q.r + 24)) continue; const r = Math.hypot(x - P.x, y - P.y); if (r >= perto_ * .92) return [x, y]; if (r > nota) { nota = r; melhor = [x, y]; } }
  return melhor || pontoLivre();
}
// ponto livre em volta do herói (baús, prêmios)
function pontoPerto(de, ate, folga) { for (let i = 0; i < 60; i++) { const a = Math.random() * TAU, d = entre(de, ate), x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d; if (Math.abs(x) < S - 60 && Math.abs(y) < S - 60 && !props.some(q => Math.hypot(q.x - x, q.y - y) < q.r + folga)) return [x, y]; } return [lim(P.x, -S + 80, S - 80), lim(P.y - 90, -S + 80, S - 80)]; }
const atira = o => o.faz.includes('atira');
function tiro(o, a, v, op = {}) { if (hz.length < CONFIG.limites.tiros) hz.push({ x: o.x, y: o.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 4, dm: o.dm * .85, tipo: o.boss ? 'chefe' : o.tipo, dono: o, ...op }); }
const marca = (x, y, r, espera, d, apos) => marcas.push({ x, y, r, t: espera, tt: espera, d, apos });
const mirar = o => Math.atan2(P.y - o.y, P.x - o.x);
// comportamento simples, para as cópias que alguns chefes criam (os golpes das famílias ficam em sistemas/golpes.js)
// recebe o inimigo, o tempo e a distância; devolve o fator de velocidade
let mirando = 0;
const COMPORTAMENTOS = {
  atira(o, dt, d) { o.cd -= dt; if (o.cd < .55 && d < 420) { if (o.mira == null) { if (mirando >= CONFIG.limites.miras && !o.elite) { o.cd = .56 + Math.random() * .7; return d > 240 ? 1 : 0; } mirando++; o.mira = mirar(o); } if (o.cd <= 0) { o.cd = entre(2.2, 3) / (1 + (TORRE.n - 1) * CONFIG.escala.cadencia); const a = o.mira; o.mira = null; tiro(o, a, o.tipo == 'mago' ? 185 : 270); if (o.elite || TORRE.n > 5) for (const k of [-.25, .25]) tiro(o, a + k, 230); } return 0; } o.mira = null; if (o.cd < .55) o.cd = .55; return d > 240 ? 1 : d < 130 ? -.7 : 0; },
};
let passoN = 0;
function passoInimigos(dtQ) {
  passoN++; mirando = golpeando = 0; porFamilia = {}; for (const o of en) { if (o.mira != null && !o.boss) mirando++; if (!o.boss && o.ia && (o.ia.fase == 'prepara' || o.ia.fase == 'golpe')) { golpeando++; porFamilia[o.tipo] = (porFamilia[o.tipo] || 0) + 1; } }
  for (const o of en) {
    // quem está bem fora da tela pensa em passos alternados, com o tempo dobrado
    let dt = dtQ; if (o.longe) { if (passoN + o.vez & 1) continue; dt *= 2; }
    if (o.surge > 0) { o.surge -= dt; continue; }
    passoReacoes(o, dt); o.fl -= dt; o.stun -= dt; if (o.quebra > 0) o.quebra -= dt; if (o.tm > 0 && (o.tm -= dt) <= 0) o.nm = 0;
    for (const k in o.st) if (o.st[k] > 0) o.st[k] -= dt;
    if (!(o.st.fogo > 0)) o.nq = 0; if (!(o.st.veneno > 0)) o.nv = 0;
    // dano contínuo a cada meio segundo
    o.tique = (o.tique ?? Math.random() * .5) - dt;
    if (o.tique <= 0) { o.tique += .5; const s = CONFIG.status;
      if (o.nq) { ferir(o, s.queimaDps * .5 * o.nq * forca('fogo'), 'fogo', { dot: true }); if (grau('fogo', 'inferno') >= 4) for (const q of vizinhos(o, 62, 2)) if (!q.nq) queimar(q); }
      if (o.nv) { const d = ferir(o, s.venenoDps * .5 * o.nv * forca('veneno'), 'veneno', { dot: true }); if (grau('veneno', 'alquimia') >= 4) P.fonteCura = Math.min(1.2, (P.fonteCura || 0) + d * .04); }
      if (o.cong > 0 && grau('gelo', 'permafrost') >= 4) ferir(o, 5 * forca('gelo'), 'gelo', { dot: true }); }
    if (o.cong > 0) { o.cong -= dt; if (o.cong <= 0) descongelar(o); continue; }
    if (o.dorme) continue; if (o.atraido) { passoAtraido(o, dt); if (o.atraido) { if (dist(o, P) < o.r + CONFIG.jogador.raio) ferirHeroi(o.dm, o); continue; } }
    const d = dist(o, P) || 1; if (d > CONFIG.horda.longe && !o.boss && !o.clone) { reaparecer(o); continue; } o.perto = d < o.r + 34; o.longe = d > 760 && !o.boss && !o.clone;
    if (o.boss) passoChefe(o, dt, d);
    if (o.stun <= 0) {
      let f = 1; if (o.hab && o.hab.length) f = passoGolpes(o, dt, d); else if (!o.boss) for (const c of o.faz) if (COMPORTAMENTOS[c]) { const k = COMPORTAMENTOS[c](o, dt, d); f = k == 0 || f == 0 ? 0 : Math.abs(k) < Math.abs(f) || k < 0 ? k : f; }
      if (!(o.dash > 0) && !(o.prep > 0 && o.boss)) { const v = o.v * f * (d > 380 ? 1 + lim((d - 380) / 260) * (o.boss ? 2 : CONFIG.surgir.pressa) : 1) * (o.boss ? 1 : TORRE.furia) * (o.st.gelo > 0 ? .55 : 1) * (o.gelando > 0 ? o.gelando / CONFIG.combate.congelando * .6 : 1) * (o.recuo > t ? .5 : 1), a = (f > 0 ? rumo(o, dt) : mirar(o)) + (o.tipo == 'morcego' ? Math.sin(t * 5 + o.max) * .7 : 0); if (d > o.r + 6 || f < 0) { o.x += Math.cos(a) * v * dt; o.y += Math.sin(a) * v * dt; } }
    }
    if (d < o.r + CONFIG.jogador.raio && !(o.alto > 14) && !(o.ar > 14) && !(o.sumido > .3)) ferirHeroi(o.dm, o);
  }
  // separação leve, obstáculos e limites
  montarMalha(); const M = MALHA;
  const afasta = (o, q) => { const dx = q.x - o.x, dy = q.y - o.y, m = (o.r + q.r) * .85, d2 = dx * dx + dy * dy; if (d2 < m * m && d2 > 0) { const d = Math.sqrt(d2), k = (m - d) / d * .5; if (!o.boss) { o.x -= dx * k; o.y -= dy * k; } if (!q.boss) { q.x += dx * k; q.y += dy * k; } } };
  for (let i = 0; i < M.l.length; i++) { const o = M.l[i]; if (o.r > 34) { for (const q of M.l) if (q != o) afasta(o, q); } else { const a = celMalha(o.x), b = celMalha(o.y); for (let y = Math.max(0, b - 1); y <= b + 1 && y < M.n; y++) for (let x = Math.max(0, a - 1); x <= a + 1 && x < M.n; x++) for (let k = M.cab[y * M.n + x]; k >= 0; k = M.prox[k]) if (k > i) afasta(o, M.l[k]); }
    limitar(o, o.r, !o.boss && !o.faz.includes('atravessa')); }
  const mortos = en.filter(o => o.hp <= 0); if (mortos.length) { en = en.filter(o => o.hp > 0); for (const o of mortos) morreu(o); }
}
function limitar(o, r, colide = true) {
  if (colide) for (const q of pedrasEm(o.x, o.y)) { const d = Math.hypot(o.x - q.x, o.y - q.y), m = r + q.r; if (d < m && d > 0) { o.x = q.x + (o.x - q.x) / d * m; o.y = q.y + (o.y - q.y) / d * m; } }
  o.x = lim(o.x, -S + r, S - r); o.y = lim(o.y, -S + r, S - r);
}
function morreu(o) {
  if (o.clone) return; P.abates++; tocar('morte');
  if (tem('devoradora')) curar(.35); if (tem('vazio')) for (const e of ESCOLAS) P.cd[e] -= .05; if (tem('vazio')) for (const k in P.cdH) P.cdH[k] -= .05;
  if (o.st.fogo > 0 && grau('fogo', 'detonacao') >= 3) agendar(.08, () => explosao(o.x, o.y, 1));
  if (o.cong > 0 && grau('gelo', 'cristalizacao') >= 4) agendar(.05, () => cristais(o));
  if (o.nv > 0) { const c = grau('veneno', 'contagio'), n = o.nv; if (c >= 2) zona('nuvem', o.x, o.y, 46 * raioArea(), 2.5 * duracao()); if (c >= 4) for (const q of vizinhos(o, 140)) { envenenar(q, n, true); fx.push({ x: o.x, y: o.y, x2: q.x, y2: q.y, c: '#7dff3a', t: .25, fio: 1 }); } }
  restosDe(o); golpeDeMorte(o); const e_ = CONFIG.golpes.estouro; if (o.faz.includes('explode') && (o.elite || marcas.length < e_.juntos)) { const c = o.visual.includes('Lava') ? '#ff7a1f' : '#7dff3a'; marca(o.x, o.y, e_.raio, e_.aviso, o.dm * e_.dano, m => anel(m.x, m.y, m.r, c)); }
  if (o.faz.includes('divide')) for (const l of [-1, 1]) criarInimigo(BIOMAS[TORRE.b].inimigos.find(q => q[0] == 'slimeP') || ['slimeP', 1], o.x + l * 16, o.y, { filho: true, surge: .25 });
  if (!o.filho) { soltarItem('xp', o.x, o.y, o.xp); if (Math.random() < CONFIG.ouro.chance / (1 + (TORRE.n - 1) * CONFIG.ouro.menos) || o.elite) soltarItem('ouro', o.x, o.y, o.elite ? CONFIG.ouro.elite : 1 + Math.floor(Math.random() * 3)); if (Math.random() < CONFIG.itens.cura) soltarItem('vida', o.x, o.y, .12); }
  if (o.boss) { chefeMorreu(o); impactar(.5); } else if (o.elite) { P.elites = (P.elites || 0) + 1; impactar(.3); }
}
// com muitos cristais no chão, os novos se somam ao mais próximo
function soltarItem(tipo, x, y, v) { if (tipo == 'xp' && gems.length >= CONFIG.itens.juntar) { let b = null, m = 1e9; for (const q of gems) if (q.tipo == 'xp') { const d = Math.hypot(q.x - x, q.y - y); if (d < m) { m = d; b = q; } } if (b) { b.v += v; return; } } gems.push({ tipo, x: x + entre(-12, 12), y: y + entre(-12, 12), v, n: 0 }); }
function passoItens(dt) {
  const limpa = hordaVencida(); for (const q of gems) { q.n += dt; const d = dist(q, P); if (d < 95 || limpa && q.n > .5) { const v = limpa ? 9 : 7; q.x += (P.x - q.x) * Math.min(1, dt * v); q.y += (P.y - q.y) * Math.min(1, dt * v); }
    if (d < 20) { q.pego = 1; if (q.tipo == 'xp') P.xp += q.v; if (q.tipo == 'ouro') { P.ouro += Math.max(1, Math.round(q.v * (1 + P.st.ouro) * (P.dif ? CONFIG.dificil.ouro : 1))); tocar('ouro'); } if (q.tipo == 'vida') { curar(P.max * q.v); tocar('cura'); } } }
  gems = gems.filter(q => !q.pego);
}
function passoTiros(dt) {
  for (const h of hz) {
    if (h.espera > 0) { h.espera -= dt; if (h.gira && h.dono && h.dono.hp > 0) { h.fase += h.gira * dt; h.x = h.dono.x + Math.cos(h.fase) * h.orbita; h.y = h.dono.y + Math.sin(h.fase) * h.orbita; } if (h.espera <= 0) { const v = Math.hypot(h.vx, h.vy), a = Math.atan2(P.y - h.y, P.x - h.x) + (h.erro || 0); h.vx = Math.cos(a) * v; h.vy = Math.sin(a) * v; } continue; }
    if (h.guia > 0 && (h.tGuia -= dt) > 0) { const v = Math.hypot(h.vx, h.vy), a = Math.atan2(h.vy, h.vx), n = a + lim(angulo(Math.atan2(P.y - h.y, P.x - h.x) - a), -h.guia * dt, h.guia * dt); h.vx = Math.cos(n) * v; h.vy = Math.sin(n) * v; }
    if (h.curva) { const v = Math.hypot(h.vx, h.vy), a = Math.atan2(h.vy, h.vx) + h.curva * dt; h.vx = Math.cos(a) * v; h.vy = Math.sin(a) * v; } if (h.acel) { const k = Math.exp(h.acel * dt); h.vx *= k; h.vy *= k; }
    h.x += h.vx * dt; h.y += h.vy * dt; h.life -= dt; if (Math.abs(h.x) > S || Math.abs(h.y) > S || !h.fura && pedrasEm(h.x, h.y).some(q => dist(q, h) < q.r)) h.life = 0;
    if (h.life > 0 && dist(h, P) < 7 + (h.r || 9) && !(P.intang > 0)) { h.life = 0; if (ferirHeroi(h.dm, h)) afetarHeroi(h.efeito, h.x - h.vx, h.y - h.vy); } if (h.life <= 0 && h.apos) h.apos(h); }
  hz = hz.filter(h => h.life > 0); passoAtaques(dt);
  const agora = marcas; for (const m of agora) { m.t -= dt; if (m.t <= 0) { anel(m.x, m.y, m.r, '#ff4444'); if (m.d > 1 && dist(m, P) < m.r) ferirHeroi(m.d, m); if (m.apos) m.apos(m); } } marcas = marcas.filter(m => m.t > 0);
  for (const w of ondas) { const antes = w.r; w.r += 210 * dt; const d = dist(w, P), a = Math.atan2(P.y - w.y, P.x - w.x), dif = Math.abs(Math.atan2(Math.sin(a - w.vao), Math.cos(a - w.vao))); if (d >= antes - 10 && d < w.r + 10 && dif > .45 && !(P.pulo > 0)) { if (ferirHeroi(w.d) && w.frio) P.lento = 1.5; } } ondas = ondas.filter(w => w.r < 900);
}
