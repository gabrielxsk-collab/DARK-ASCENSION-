// ===== Golpes dos chefes: como cada um escolhe, emenda e executa os seus (números em dados/golpes_chefes.js) =====
const HABS_CHEFE = {}, naFase = (o, v) => Array.isArray(v) ? v[Math.min(o.fase, v.length) - 1] : v;   // campo com lista: um valor por fase
const DISTANTES = new Set(['observador', 'arquivista', 'serafim', 'leviata']);                         // estes recuam se o herói cola neles
function golpesDoChefe(id) {
  if (HABS_CHEFE[id]) return HABS_CHEFE[id]; const c = CONFIG.golpes, l = [], junta = (de, faz, k) => { const g_ = ajustarGolpe({ ...de, id: k, faz }); g_.dano *= c.chefe.dano; g_.recarga = g_.recarga.map(v => v * c.chefe.recarga); g_.chefe = 1; if (Array.isArray(g_.quantas)) g_.quantas = g_.quantas.map(v => Math.max(1, Math.round(v * c.projeteis))); l.push(g_); };
  for (const k in GOLPES_CHEFE[id]) junta(GOLPES_CHEFE[id][k], ACOES_CHEFE[id][k], k); for (const k of CHEFES[id].golpes) junta(GOLPES_SIMPLES[k], ACOES_SIMPLES[k], '_' + k); return HABS_CHEFE[id] = l;
}
Object.assign(QUANDO, { poucos: () => en.length < 12, espelhos: o => (o.clones || 0) < o.fase, contaminado: () => zonas.filter(z => CONTAMINA.has(z.tipo) && z.hostil).length > 1 });
const CONTAMINA = new Set(['peconha', 'esporos', 'corrupcao']);
// em que situação o herói está: cada golpe tem a sua preferida
const SITUACAO = { perto: d => d < 190, longe: d => d > 290, parado: () => P.parado > .25, andando: () => P.anda && !(P.parado > 0), borda: () => Math.max(Math.abs(P.x), Math.abs(P.y)) > S - 170 };
const cabeNaFase = (o, g_) => !g_.fases || g_.fases.includes(o.fase);
function escolherChefe(o, d, i) {
  if (P.morto || t < (i.respiro || 0) || o.escudo > t) return null; const l = o.hab.filter(g_ => cabeNaFase(o, g_) && (!g_.quando || QUANDO[g_.quando](o, d)));
  if (i.abre) { const g_ = l.find(q => q.id == i.abre); i.abre = null; if (g_) return g_; }
  if (i.emenda) { const g_ = l.find(q => q.id == i.emenda); i.emenda = null; if (g_ && d - o.r >= g_.alcance[0] && d - o.r <= g_.alcance[1]) return g_; }
  let b = null, m = 0; for (const g_ of l) { if (i.rec[g_.id] === undefined) i.rec[g_.id] = Math.random() * 2; if (i.rec[g_.id] > 0 || d - o.r < g_.alcance[0] || d - o.r > g_.alcance[1]) continue;
    const espera = Math.min(2.4, .6 + (t - (i.usado && i.usado[g_.id] || t - 14)) / 12), v = (g_.peso || 1) * espera * (i.ultimo == g_.id ? .25 : 1) * (g_.gosta && SITUACAO[g_.gosta](d) ? 1.8 : 1) * entre(.85, 1.15); if (v > m) { m = v; b = g_; } }
  return b;
}
// anúncio: o nome aparece nos golpes marcantes e na primeira vez de cada um
function anunciar(o, g_, i) { i.usado = i.usado || {}; if (g_.grita || i.usado[g_.id] == null) avisar(o, g_.nome); i.usado[g_.id] = t; tocar('aviso'); }
// depois de cada golpe o chefe respira; nas fases seguintes ele pode emendar outro sem pausa
function depoisDoGolpe(o, g_, i) {
  const c = CONFIG.golpes.chefe, pausa = [entre(.9, 1.4), entre(.5, .9), entre(.4, .7)][o.fase - 1] * c.folga / Math.sqrt(aliviar('golpes')), segue = o.fase > 1 && g_.depois && !i.emendou && Math.random() < .65 ? rnd(g_.depois) : null;
  i.emenda = segue; i.emendou = !!segue; i.respiro = t + (g_.recupera || .3) * (segue ? .5 : 1) + (segue ? 0 : pausa); if (segue) i.t = i.tt = Math.max(.25, i.t * .5);
}
const recuoChefe = (o, d) => DISTANTES.has(o.id) && d < o.r + 130 ? -.8 : 1;
// o golpe que abre a fase, quando existe
const abrirFase = o => { const g_ = o.hab.find(q => q.abre === 1 && cabeNaFase(o, q)); return g_ ? g_.id : null; };

// ---------- peças que vários golpes usam ----------
const dano_ = (o, g_, k = 1) => o.dm * g_.dano * k;
// chama fn(j) para cada parte de um golpe em sequência, espalhadas pelo tempo dele
const cada = (i, k, n, fn) => { while (i.n1 < n && k >= i.n1 / n) fn(i.n1++); };
const puxarHeroi = (x, y, f, dt) => { if (P.intang > 0) return; const d = Math.hypot(x - P.x, y - P.y); if (d < 8 && f > 0) return; P.x += (x - P.x) / (d || 1) * f * dt; P.y += (y - P.y) / (d || 1) * f * dt; };
const dentroArena = (x, y, r = 30) => [lim(x, -S + r, S - r), lim(y, -S + r, S - r)];
const adiante = (s = .25) => [P.x + P.vx * s, P.y + P.vy * s];
const cai = (o, g_, x, y, op = {}) => { [x, y] = dentroArena(x, y); return ataque(o, 'circulo', { x, y, r: g_.area, aviso: .8, d: dano_(o, g_), cor: g_.cor, solto: 1, ...op }); };
// linha que atravessa a arena passando por um ponto
const risco = (o, g_, x, y, ang, op = {}) => { const L = op.comp || g_.comp; return ataque(o, 'linha', { x: x - Math.cos(ang) * L / 2, y: y - Math.sin(ang) * L / 2, ang, comp: L, larg: g_.area, d: dano_(o, g_), cor: g_.cor, dura: .3, uma: 1, solto: 1, ...op }); };
const aneis = (o, g_, i, arte, n = naFase(o, g_.quantas), vaos = 2) => { const a = Math.random() * TAU; for (let j = 0; j < n; j++) ataque(o, 'anel', { aviso: i.tt + j * .85, de: o.r, r: g_.area, v: g_.veloc, larg: 20, dura: g_.area / g_.veloc, vaos: Array.from({ length: vaos }, (_, q) => a + j * .95 + q * TAU / vaos), vao: .46, d: dano_(o, g_), continua: 1, chao: 1, cor: g_.cor, arte, some: .3, solto: 1 }); };
const cacadores = (o, g_, i, arte) => { const n = naFase(o, g_.quantas); for (let j = 0; j < n; j++) ataque(o, 'rastro', { ang: i.ang + (j - (n - 1) / 2) * .85, v: g_.veloc * entre(.92, 1.06), giro: g_.giro, dura: g_.vida, larg: 11, corpo: 12, cauda: 46, d: dano_(o, g_), continua: 1, uma: 1, solto: 1, cor: g_.cor, arte, some: .7, acertou: a => { a.idade = a.dura; } }); };
const avisarCacadores = (o, g_, i) => { const n = naFase(o, g_.quantas); for (let j = 0; j < n; j++) ataque(o, 'linha', { ang: i.ang + (j - (n - 1) / 2) * .85, comp: 130, larg: 20, aviso: i.tt, cor: g_.cor, some: .01 }); };
// muro circular com uma saída; o miolo explode quando o tempo acaba
function cerco(o, g_, i, arte, op = {}) {
  const [x, y] = dentroArena(P.x, P.y, g_.area + 20), saida = Math.random() * TAU, seg = g_.duracao; i.cerco = [x, y];
  ataque(o, 'anel', { x, y, de: g_.area, r: 1e4, v: 0, larg: 18, aviso: i.tt, dura: seg, vaos: [saida], vao: .62, d: dano_(o, g_, .5), continua: 1, cor: g_.cor, arte, some: .5, ...op });
  ataque(o, 'circulo', { x, y, r: g_.area - 8, aviso: i.tt + seg, d: dano_(o, g_), cor: g_.cor, arte: op.miolo || 'grito', som: 'arcano', treme: .2 });
}
// braços que giram em volta do chefe
function bracos(o, g_, n, arte) { const s = Math.random() < .5 ? 1 : -1, a = mirar(o) + Math.PI / n; for (let j = 0; j < n; j++) ataque(o, 'linha', { ang: a + j * TAU / n, comp: g_.comp, larg: g_.area, aviso: .9, dura: g_.duracao - .9, junto: 1, d: dano_(o, g_), cor: g_.cor, arte, some: .35, mexe: (q, dt) => { q.ang += g_.giro * s * dt; } }); }
const lancar_ = (o, a, v, dm, op) => tiro(o, a, v, { dm, ...op });
const voleio = (o, g_, n, abre, op = {}, a = mirar(o)) => { for (let j = 0; j < n; j++) lancar_(o, a + (j - (n - 1) / 2) * abre, g_.veloc, dano_(o, g_), op); };
// atrai (e estoura junto do corpo) ou repele (e o perigo fica do lado de fora)
const MARE_GRAV = { prepara(o, g_, i) { i.sinal = o.sinal = o.sinal == 1 ? -1 : 1; const T = i.tt + g_.duracao; if (i.sinal > 0) ataque(o, 'circulo', { r: g_.area, junto: 1, aviso: T, d: dano_(o, g_), cor: g_.cor, arte: 'implosao', treme: .3, som: 'arcano' }); else ataque(o, 'circulo', { r: g_.area * 2.7, dentro: g_.area * 1.15, junto: 1, aviso: T, d: dano_(o, g_), cor: g_.cor, arte: 'implosao', treme: .3, som: 'arcano' }); ataque(o, 'circulo', { r: 60, junto: 1, aviso: i.tt, dura: g_.duracao, cor: g_.cor, arte: 'poco', mudo: 1, sentido: i.sinal, some: .3 }); avisar(o, i.sinal > 0 ? 'Atração!' : 'Repulsão!'); },
  durante(o, g_, dt, k, i) { puxarHeroi(o.x, o.y, g_.puxa * i.sinal, dt); } };
// junta tudo num ponto, estoura e depois racha o chão em volta
const COLAPSO = { prepara(o, g_, i) { const [x, y] = dentroArena(...adiante(.4), g_.area); i.centro = [x, y]; ataque(o, 'circulo', { x, y, r: g_.area, aviso: i.tt, d: dano_(o, g_), cor: g_.cor, arte: 'colapso', treme: .5, som: 'pedra' }); }, mira(o, g_, k) { if (k > .25) puxarHeroi(...o.ia.centro, g_.puxa, passadaChefe); } };
let passadaChefe = .016;   // duração do passo atual, para o que puxa o herói durante o preparo
const SALTO_REI = { prepara(o, g_, i) { SALTO.prepara(o, g_, i); }, durante: SALTO.durante, fim: SALTO.fim };

const ACOES_CHEFE = {
  carcereiro: {
    perseguidoras: { prepara: avisarCacadores, golpe: (o, g_, i) => { cacadores(o, g_, i, 'corrente'); tocar('osso'); } },
    prisao: { prepara(o, g_, i) { for (let j = 0; j < o.fase; j++) { const [x, y] = j ? adiante(.7) : [P.x, P.y]; if (j && Math.hypot(x - P.x, y - P.y) < 60) break; ataque(o, 'circulo', { x, y, r: g_.area, aviso: i.tt + j * .35, d: dano_(o, g_), cor: g_.cor, arte: 'jaulaFerro', som: 'osso', treme: .15, some: .7, efeito: { preso: g_.preso, por: 'corrente' } }); } } },
    puxao: { prepara(o, g_, i) { mirarLinha(o, g_, i, 520, 14); ataque(o, 'circulo', { r: g_.area, junto: 1, aviso: i.tt + g_.duracao, d: dano_(o, g_), cor: g_.cor, arte: 'sismo', treme: .25, som: 'pedra' }); }, golpe(o, g_, i) { tocar('osso'); i.fio = ataque(o, 'linha', { junto: 1, ang: mirar(o), comp: dist(o, P), larg: 8, dura: g_.duracao, cor: g_.cor, arte: 'fioCorrente', mexe: a => { a.ang = mirar(o); a.comp = dist(o, P); } }); }, durante: (o, g_, dt, k, i) => { puxarHeroi(o.x, o.y, g_.puxa * Math.min(1, k * 5), dt); i.ang = mirar(o); } },
    atravessam: { prepara(o, g_, i) { const n = naFase(o, g_.quantas), a = Math.random() * Math.PI; for (let j = 0; j < n; j++) { const b = a + j * Math.PI / n, d = j ? entre(-90, 90) : 0; risco(o, g_, P.x - Math.sin(b) * d, P.y + Math.cos(b) * d, b, { comp: 1000, aviso: i.tt + j * .16, dura: .4, arte: 'correnteReta', som: 'osso' }); } } },
    // três tempos: chicotada reta, varrida em arco e o pilão no chão
    execucao: { golpe(o, g_, i) { ataque(o, 'linha', { ang: mirar(o), comp: g_.comp, larg: 40, aviso: .55, dura: .2, uma: 1, segue: .5, d: dano_(o, g_), cor: g_.cor, arte: 'correnteReta', som: 'osso' }); }, durante(o, g_, dt, k, i) { i.ang = i.fio2 ? i.fio2.ang : mirar(o); cada(i, k, 3, j => { if (o.gesto) { o.gesto.n = ['golpe', 'golpe', 'pancada'][j]; } if (j == 1) i.fio2 = ataque(o, 'cone', { ang: mirar(o), abre: 1.25, r: 210, aviso: .6, segue: .3, d: dano_(o, g_), cor: g_.cor, arte: 'corte', som: 'osso', treme: .15 }); if (j == 2) { i.fio2 = null; const d = Math.min(150, dist(o, P)), a = mirar(o); ataque(o, 'circulo', { x: o.x + Math.cos(a) * d, y: o.y + Math.sin(a) * d, r: g_.area, aviso: .75, d: dano_(o, g_, 1.25), cor: g_.cor, arte: 'sismo', som: 'pedra', treme: .4 }); } }); }, fim(o, g_, i) { i.fio2 = null; } },
  },
  leviata: {
    mare: { prepara: (o, g_, i) => aneis(o, g_, i, 'mareOssos'), golpe: () => tocar('osso') },
    espinhos: { durante(o, g_, dt, k, i) { cada(i, k, naFase(o, g_.quantas), j => { const [x, y] = j % 3 == 2 ? [P.x + entre(-60, 60), P.y + entre(-60, 60)] : adiante(.3); cai(o, g_, x, y, { aviso: .7, arte: 'espinhoOsso', som: 'osso', some: .6 }); }); } },
    // os ossos abrem em lascas no fim do caminho
    fragmentos: { prepara: (o, g_, i) => mirarLinha(o, g_, i, 420, 11), golpe(o, g_, i) { i.a0 = anguloMira(o, i); i.lado = Math.random() < .5 ? 1 : -1; }, durante(o, g_, dt, k, i) { cada(i, k, g_.tiros, j => { lancar_(o, i.a0 + i.lado * (j - (g_.tiros - 1) / 2) * g_.abre, g_.veloc, dano_(o, g_), { arte: 'osso', fase: j, life: 1.5, r: 10, apos: h => { if (dist(h, P) < 60) return; for (let q = 0; q < 3; q++) lancar_({ ...o, x: h.x, y: h.y }, Math.atan2(h.vy, h.vx) + (q - 1) * .7, 170, dano_(o, g_, .6), { arte: 'estilhaco', life: .9, r: 6, fase: q }); } }); tocar('osso'); }); } },
    chamado: { prepara(o, g_, i) { i.pontos = Array.from({ length: g_.quantos + o.fase - 1 }, (_, j) => { const [x, y] = dentroArena(...pontoSurgir(mirar(o) + Math.PI + j * 1.7, 190, 280)); ataque(o, 'circulo', { x, y, r: 26, aviso: i.tt, cor: g_.cor, arte: 'portal', some: .4 }); return [x, y]; }); }, golpe(o, g_, i) { const l = BIOMAS[TORRE.b].inimigos.find(q => q[0] == 'esqueleto') || ['esqueleto', 1]; for (const [x, y] of i.pontos) criarInimigo(l, x, y, { filho: true, surge: .3 }); tocar('osso'); } },
    tempestade: { golpe(o, g_, i) { i.a0 = Math.random() * TAU; ataque(o, 'circulo', { r: 74, junto: 1, aviso: .55, dura: g_.duracao - .55, d: dano_(o, g_), cor: g_.cor, arte: 'redemoinhoOsso' }); }, durante(o, g_, dt, k, i) { cada(i, k, 22, j => { const f = j % 3 == 0; cai(o, g_, ...(f ? adiante(.35) : [P.x + entre(-230, 230), P.y + entre(-230, 230)]), { aviso: .9, arte: 'queda', projetil: 'osso', som: 'osso' }); if (j % 2 == 0) for (const q of [0, 1]) lancar_(o, i.a0 + j * .42 + q * Math.PI, g_.veloc, dano_(o, g_), { arte: 'osso', fase: j }); }); } },
  },
  malakor: {
    tentaculos: { prepara(o, g_, i) { const n = naFase(o, g_.quantas), a = Math.random() * TAU; for (let j = 0; j < n; j++) { const b = a + j * TAU / n, [x, y] = dentroArena(P.x + Math.cos(b) * 105, P.y + Math.sin(b) * 105); ataque(o, 'linha', { x, y, ang: b + Math.PI + entre(-.3, .3), comp: g_.comp, larg: g_.area, aviso: i.tt + j * .14, dura: .18, uma: 1, d: dano_(o, g_), cor: g_.cor, arte: 'tentaculo', som: 'veneno', some: .7, efeito: { praga: [2, o.dm * .12] } }); } } },
    esporos: { golpe(o, g_) { for (let j = 0, n = naFase(o, g_.quantas); j < n; j++) { const [x, y] = j ? [P.x + entre(-150, 150), P.y + entre(-150, 150)] : [P.x, P.y]; arremesso(o, x, y, { r: g_.area, aviso: .85, cor: g_.cor, arte: 'gosma', veneno: 1, apos: a => deixar(o, 'esporos', a.x, a.y, a.r, g_.dura, { d: dano_(o, g_), lento: 1, deriva: 26, praga: [1.5, o.dm * .1] }) }); } } },
    pocas: { golpe(o, g_) { const n = naFase(o, g_.quantas); for (let j = 0; j < n; j++) { const [x, y] = j ? [P.x + Math.cos(j * 2.4) * (70 + j * 16), P.y + Math.sin(j * 2.4) * (70 + j * 16)] : adiante(.2); arremesso(o, x, y, { r: g_.area, aviso: .75 + j * .08, d: dano_(o, g_), cor: g_.cor, arte: 'gosma', veneno: 1, apos: a => deixar(o, 'peconha', a.x, a.y, a.r, g_.dura, { d: dano_(o, g_, .8) }) }); } } },
    // tudo o que já está contaminado borbulha e explode
    quimica: { prepara(o, g_, i) { const l = zonas.filter(z => z.hostil && CONTAMINA.has(z.tipo)).sort((a, b) => dist(a, P) - dist(b, P)).slice(0, 4 + o.fase); l.forEach((z, j) => { z.ferve = 1; z.deriva = 0; z.t = Math.max(z.t, i.tt + j * .1 + .1); ataque(o, 'circulo', { x: z.x, y: z.y, r: Math.min(130, z.r * g_.area), aviso: i.tt + j * .1, d: dano_(o, g_), cor: g_.cor, arte: 'quimica', treme: .12, som: 'veneno', solto: 1, apos: () => { z.t = Math.min(z.t, .2); } }); }); } },
    corrupcao: { golpe(o, g_) { if (!nevoa) { nevoa = S * 1.35; avisar(o, 'A praga fecha a sala!'); } const [x, y] = dentroArena(P.x, P.y, 90); deixar(o, 'corrupcao', x, y, 26, g_.dura, { d: dano_(o, g_), cresce: g_.area * (o.fase > 1 ? 1.2 : 1), ritmo: 62, lento: 1, arma: .5, praga: [1, o.dm * .08] }); }, prepara(o, g_, i) { const [x, y] = dentroArena(P.x, P.y, 90); ataque(o, 'circulo', { x, y, r: 60, aviso: i.tt, segue: .8, cor: g_.cor, arte: 'portal' }); } },
  },
  raiz: {
    espelhos: { fim(o, g_, i) { if (o.clones >= o.fase) return; o.clones++; const pos = embaralhar([0, 1, 2, 3].map(j => { const [x, y] = dentroArena(P.x + Math.cos(j * 1.571 + .4) * 210, P.y + Math.sin(j * 1.571 + .4) * 210, 40); return { x, y }; })); for (const q of pos) anel(q.x, q.y, 70, g_.cor); Object.assign(o, pos[0]);
      for (const q of pos.slice(1)) en.push({ ...o, ...q, boss: false, clone: true, faz: ['atira'], tipo: 'mago', hab: null, hp: o.max * .03, max: o.max * .03, piso: 0, st: {}, nv: 0, nq: 0, ia: null, gesto: null, alto: 0, sumido: 0, cd: entre(1, 3), v: 50, dm: o.dm * .7 }); }, mira: (o, g_, k) => { o.sumido = lim(k * 1.3) * .95; }, durante(o) { o.sumido = 0; } },
    perseguidoras: { prepara: avisarCacadores, golpe: (o, g_, i) => { cacadores(o, g_, i, 'raizViva'); tocar('pedra'); } },
    espinheiro: { prepara(o, g_, i) { const n = naFase(o, g_.quantas), a = Math.random() * Math.PI; for (let j = 0; j < n; j++) risco(o, g_, P.x, P.y, a + j * Math.PI / n, { aviso: i.tt + j * .12, dura: .35, arte: 'raizes', som: 'pedra', some: .7, efeito: { preso: g_.preso, por: 'raiz' } }); } },
    // cada flor fica parada e dá o bote em quem passa perto, sempre com aviso
    flores: { golpe(o, g_) { const n = naFase(o, g_.quantas), a = Math.random() * TAU; for (let j = 0; j < n; j++) { const p = pontoEmVolta(a + j * TAU / n, j ? 105 : 58, 24); if (!p) continue; ataque(o, 'circulo', { x: p[0], y: p[1], r: 26, aviso: .7, dura: g_.dura, cor: g_.cor, arte: 'flor', solto: 1, some: .5, bote: .5, mexe: (f, dt) => { if (!(o.hp > 0)) f.idade = f.dura; f.ang = Math.atan2(P.y - f.y, P.x - f.x); if (f.morde > 0) f.morde -= dt; if ((f.bote -= dt) > 0 || dist(f, P) > g_.area * 1.5 || f.idade > f.dura - 1) return; f.bote = 2.1; f.morde = 1; ataque(o, 'circulo', { x: f.x, y: f.y, r: g_.area, aviso: .75, d: dano_(o, g_), cor: g_.cor, arte: 'mordida', solto: 1, som: 'veneno' }); } }); } } },
    prisao: { prepara: (o, g_, i) => cerco(o, g_, i, 'muroRaiz', { miolo: 'espinhoRaiz' }) },
    floresta: { prepara(o, g_, i) { i.pontos = Array.from({ length: naFase(o, g_.quantas) }, (_, j) => { const a = Math.random() + j * 2.1, [x, y] = dentroArena(P.x + Math.cos(a) * (j ? 210 : 40), P.y + Math.sin(a) * (j ? 210 : 40), 60); ataque(o, 'circulo', { x, y, r: 55, aviso: i.tt, cor: g_.cor, arte: 'portal' }); return [x, y]; }); }, golpe(o, g_, i) { for (const [x, y] of i.pontos) deixar(o, 'floresta', x, y, 20, g_.dura, { cresce: g_.area, ritmo: 55, d: dano_(o, g_), lento: 1, arma: .4 }); tocar('pedra'); } },
  },
  vaelgor: {
    investida: { prepara: INVESTIDA.prepara, durante(o, g_, dt, k, i) { correr(o, i.ang, g_.veloc, dt); if (!i.pegou && dist(o, P) < o.r + 16 && !(P.intang > 0)) { i.pegou = 1; afetarHeroi({ empurra: g_.empurra }, o.x, o.y); treme(.2); } }, fim(o, g_, i) { i.pegou = 0; } },
    corte: { prepara(o, g_, i) { ataque(o, 'cone', { ang: i.ang, abre: g_.abre, r: g_.area, aviso: i.tt, junto: 1, d: dano_(o, g_), cor: g_.cor, arte: 'corte', som: 'esquiva', treme: .12 }); } },
    escudo: { prepara(o, g_, i) { ataque(o, 'cone', { ang: i.ang, abre: g_.abre, r: g_.area, aviso: i.tt, dura: .1, uma: 1, d: dano_(o, g_), cor: g_.cor, arte: 'escudo', som: 'pedra', treme: .2, efeito: { empurra: g_.empurra } }); }, durante: (o, g_, dt, k, i) => { if (dist(o, P) > o.r + 26) correr(o, i.ang, g_.veloc, dt); } },
    // quatro golpes seguidos, cada um avisado, sempre andando para cima
    sequencia: { durante(o, g_, dt, k, i) { const u = k * 4 % 1; if (u > .75 && k < .98 && dist(o, P) > o.r + 40) correr(o, i.ang, 260, dt); cada(i, k, 4, j => { i.ang = mirar(o); if (o.gesto) o.gesto.n = ['golpe', 'golpe', 'agarrar', 'girar'][j]; const c = { junto: 1, aviso: .58, d: dano_(o, g_), cor: g_.cor, som: 'esquiva' }; if (j < 2) ataque(o, 'cone', { ang: i.ang + (j ? -.3 : .3), abre: g_.abre, r: g_.area, arte: 'corte', ...c }); if (j == 2) ataque(o, 'linha', { ang: i.ang, comp: 250, larg: 46, dura: .12, uma: 1, arte: 'fenda', ...c }); if (j == 3) ataque(o, 'circulo', { r: g_.area * .95, arte: 'giro', treme: .2, ...c }); }); } },
    ruptura: { ...SALTO_REI, fim(o, g_, i) { SALTO.fim(o); const a = Math.random() * TAU, n = naFase(o, g_.quantas); for (let j = 0; j < n; j++) ataque(o, 'linha', { ang: a + j * TAU / n, comp: g_.comp, larg: 28, aviso: .6, dura: .35, uma: 1, d: dano_(o, g_, .75), cor: g_.cor, arte: 'fissura', som: 'pedra', solto: 1, some: .6 }); } },
    carga: INVESTIDA,
  },
  ignis: {
    martelo: { prepara(o, g_, i) { const d = Math.min(dist(o, P), g_.alcance[1]), [x, y] = [o.x + Math.cos(i.ang) * d, o.y + Math.sin(i.ang) * d]; ataque(o, 'circulo', { x, y, r: g_.area, aviso: i.tt, d: dano_(o, g_), cor: g_.cor, arte: 'sismo', quente: 1, projetil: 'metal', som: 'pedra', treme: .4, apos: a => { poraLava(a.x, a.y); if (o.fase > 1) ondaChoque(o, a, g_); } }); } },
    chuva: { durante(o, g_, dt, k, i) { cada(i, k, naFase(o, g_.quantas), j => cai(o, g_, ...(j % 3 ? [P.x + entre(-190, 190), P.y + entre(-190, 190)] : adiante(.35)), { aviso: 1, arte: 'queda', projetil: 'metal', quente: 1, som: 'pedra', treme: .06 })); } },
    colunas: { golpe(o, g_, i) { const l = naFase(o, g_.leques), a = mirar(o); for (let q = 0; q < l; q++) for (let j = 0, n = naFase(o, g_.quantas); j < n; j++) { const b = a + (q - (l - 1) / 2) * .55, d = o.r + 46 + j * 74; if (Math.abs(o.x + Math.cos(b) * d) < S && Math.abs(o.y + Math.sin(b) * d) < S) cai(o, g_, o.x + Math.cos(b) * d, o.y + Math.sin(b) * d, { aviso: .6 + j * .13, arte: 'coluna', quente: 1, som: 'fogo', some: .6 }); } } },
    ondas: { prepara: (o, g_, i) => aneis(o, g_, i, 'ondaLava'), golpe: () => tocar('fogo') },
    forja: { prepara(o, g_, i) { ataque(o, 'circulo', { r: g_.area, junto: 1, aviso: i.tt, d: dano_(o, g_), cor: g_.cor, arte: 'forja', som: 'fogo', treme: .45, some: .6 }); }, durante(o, g_, dt, k, i) { cada(i, k, 2 + o.fase, j => { const n = 10; for (let q = 0; q < n; q++) lancar_(o, (q + (j % 2) / 2) * TAU / n, 165, dano_(o, g_, .55), { arte: 'metal', fase: q, r: 8 }); tocar('fogo'); }); } },
  },
  observador: {
    feixe: { prepara(o, g_, i) { i.mira = ataque(o, 'linha', { ang: i.ang, comp: g_.comp, larg: g_.area, aviso: i.tt, segue: .65, dura: g_.duracao, junto: 1, d: dano_(o, g_), cor: g_.cor, arte: 'feixeOlho', som: 'raio', some: .3, mexe: (a, dt) => { a.ang += lim(angulo(mirar(o) - a.ang), -naFase(o, g_.giro) * dt, naFase(o, g_.giro) * dt); i.ang = a.ang; } }); }, mira(o, g_) { const i = o.ia; if (i.mira) i.ang = i.mira.ang; } },
    campo: { prepara(o, g_, i) { for (let j = 0; j < naFase(o, g_.quantas); j++) { const [x, y] = j ? dentroArena(P.x + entre(-220, 220), P.y + entre(-220, 220), 60) : adiante(.5); cai(o, g_, x, y, { d: 0, aviso: i.tt, arte: 'portal', apos: a => deixar(o, 'gravidade', a.x, a.y, a.r, g_.dura, { puxa_: g_.puxa, d: dano_(o, g_), arma: .3 }) }); } } },
    mare: MARE_GRAV,
    fendas: { golpe(o, g_, i) { const n = naFase(o, g_.quantas); for (let j = 0; j < n; j++) { const a = Math.random() * Math.PI, d = j ? 45 + j * 22 : 0, b = j * 2.4; risco(o, g_, P.x + Math.cos(b) * d, P.y + Math.sin(b) * d, a, { aviso: .7 + j * .15, dura: .2, arte: 'fenda', som: 'arcano', some: .5 }); } } },
    colapso: { ...COLAPSO, golpe(o, g_, i) { const [x, y] = i.centro; for (let q = 0; q < 12; q++) lancar_({ ...o, x, y }, q * TAU / 12, 150, dano_(o, g_, .5), { arte: 'arcano', cor: g_.cor }); } },
  },
  serafim: {
    laminas: { durante(o, g_, dt, k, i) { cada(i, k, naFase(o, g_.quantas), j => { const l = j % 2 ? 1 : -1, a = mirar(o), c = lim(2 * g_.veloc * Math.sin(.6) / dist(o, P), .5, 2); lancar_(o, a + l * .6, g_.veloc, dano_(o, g_), { arte: 'lamina', cor: g_.cor, curva: -l * c, life: 2.4, r: 13 }); if (o.fase > 1) lancar_(o, a - l * .6, g_.veloc, dano_(o, g_), { arte: 'lamina', cor: g_.cor, curva: l * c, life: 2.4, r: 13 }); tocar('esquiva'); }); } },
    mergulho: { prepara(o, g_, i) { i.alvo = ataque(o, 'circulo', { x: P.x, y: P.y, r: g_.area, aviso: i.tt + g_.duracao, segue: .55, d: dano_(o, g_), cor: g_.cor, arte: 'mergulhoLuz', som: 'pedra', treme: .3 }); }, mira(o, g_, k) { o.alto = Math.max(o.alto || 0, g_.altura * suave(k * 1.6)); }, golpe(o, g_, i) { i.de = [o.x, o.y]; tocar('esquiva'); }, durante(o, g_, dt, k, i) { const a = i.alvo || P; o.x = i.de[0] + (a.x - i.de[0]) * k; o.y = i.de[1] + (a.y - i.de[1]) * k; o.alto = g_.altura * (1 - k * k); }, fim(o) { o.alto = 0; } },
    bombardeio: { golpe(o, g_, i) { i.faixas = Array.from({ length: naFase(o, g_.faixas) }, (_, q) => ({ a: Math.random() * TAU + q * 1.571, x: P.x, y: P.y })); }, durante(o, g_, dt, k, i) { cada(i, k, 7, j => { for (const f of i.faixas) { const d = (j - 3) * 78; cai(o, g_, f.x + Math.cos(f.a) * d, f.y + Math.sin(f.a) * d, { aviso: .85, arte: 'raioCeu', som: 'raio', some: .4 }); } }); } },
    penas: { durante(o, g_, dt, k, i) { cada(i, k, 1 + o.fase, j => { voleio(o, g_, g_.tiros - j % 2, g_.abre * 1.35, { arte: 'pena', life: 2.4, r: 7 }); tocar('esquiva'); }); } },
    tempestade: { golpe(o, g_) { bracos(o, g_, 4, 'feixeLuz'); }, mira(o, g_, k) { o.alto = 40 * suave(k); }, durante(o, g_, dt, k, i) { o.alto = 40; cada(i, k, 9, j => cai(o, { ...g_, area: 42 }, ...(j % 2 ? [P.x + entre(-200, 200), P.y + entre(-200, 200)] : adiante(.3)), { aviso: 1, arte: 'raioCeu', som: 'raio' })); } },
  },
  arquivista: {
    runas: { golpe(o, g_) { const n = naFase(o, g_.quantas); for (let j = 0; j < n; j++) lancar_(o, 0, g_.veloc, dano_(o, g_), { arte: 'runa', dono: o, gira: 3, orbita: 48, fase: j * TAU / n, espera: .5 + j * .34, guia: 1.35, tGuia: 2, life: 4, r: 10, fura: 1 }); tocar('arcano'); } },
    paginas: { durante(o, g_, dt, k, i) { cada(i, k, 2, j => { voleio(o, g_, g_.tiros - j, g_.abre, { arte: 'pagina', fase: j, life: 2.6 }); tocar('esquiva'); }); } },
    // os selos aparecem numa ordem e estouram na mesma ordem
    selos: { golpe(o, g_) { const n = naFase(o, g_.quantas), a = Math.random() * TAU; for (let j = 0; j < n; j++) cai(o, g_, ...(j ? [P.x + Math.cos(a + j * TAU / (n - 1)) * 118, P.y + Math.sin(a + j * TAU / (n - 1)) * 118] : [P.x, P.y]), { aviso: .85 + j * .22, arte: 'selo', som: 'arcano', treme: .06 }); } },
    prisao: { prepara: (o, g_, i) => { const s = Math.random() < .5 ? 1 : -1; cerco(o, g_, i, 'muroRuna', { mexe: (a, dt) => { a.vaos[0] += s * .7 * dt; }, miolo: 'selo' }); } },
    // o livro anota por onde o herói andou e o caminho inteiro estoura, na mesma ordem
    passos: { golpe(o, g_, i) { i.folhas = (o.passos || []).slice(-(6 + o.fase * 2)); }, durante(o, g_, dt, k, i) { cada(i, k, i.folhas.length, j => cai(o, g_, ...i.folhas[j], { aviso: .8, arte: 'selo', som: 'arcano' })); } },
    citacao: { prepara(o, g_, i) { const l = CITAVEIS.filter(q => q != i.citou); i.citou = rnd(l); const [c, h] = i.citou; avisar(o, 'Cita ' + CHEFES[c].nome.split(',')[0]); ataque(o, 'circulo', { r: 60, junto: 1, aviso: i.tt, cor: g_.cor, arte: 'portal' }); }, fim(o, g_, i) { const [c, h] = i.citou, q = golpesDoChefe(c).find(w => w.id == h); preparar(o, { ...q, cor: g_.cor, id: 'citacao', depois: null, gesto: 'conjurar' }); return true; } },
  },
  soberano: {
    laminasSol: { durante(o, g_, dt, k, i) { cada(i, k, g_.ondas, j => { voleio(o, g_, naFase(o, g_.quantas) + j, .42, { arte: 'lamina', cor: g_.cor, r: 13, life: 3 }); tocar('esquiva'); }); } },
    ondasSol: { prepara: (o, g_, i) => aneis(o, g_, i, 'ondaLuz'), golpe: () => tocar('fogo') },
    clarao: { golpe(o, g_, i) { i.centro = [P.x, P.y]; i.a0 = Math.random() * TAU; }, durante(o, g_, dt, k, i) { const n = naFase(o, g_.quantas); cada(i, k, n, j => { const [x, y] = i.centro, b = i.a0 + j * TAU / (n - 1); cai(o, g_, j ? x + Math.cos(b) * 128 : x, j ? y + Math.sin(b) * 128 : y, { aviso: .85, arte: 'raioCeu', som: 'raio', treme: .06 }); }); } },
    luas: { golpe(o, g_) { const n = naFase(o, g_.quantas); for (let j = 0; j < n; j++) lancar_(o, 0, g_.veloc, dano_(o, g_), { arte: 'lua', dono: o, gira: 2.2, orbita: 62, fase: j * TAU / n, espera: .5 + j * .22, curva: j % 2 ? .35 : -.35, life: 4, r: 11 }); tocar('arcano'); } },
    mareLua: MARE_GRAV,
    cortes: { durante(o, g_, dt, k, i) { cada(i, k, naFase(o, g_.quantas), j => risco(o, g_, ...adiante(.25), j * 1.9 + i.ang, { aviso: .7, dura: .18, arte: 'fenda', som: 'esquiva', some: .5 })); } },
    // sol e lua ao mesmo tempo: a cruz de luz abre e os cortes escuros fecham os cantos
    alinhamento: { golpe(o, g_, i) { const a = Math.random() * Math.PI, [x, y] = [P.x, P.y]; for (const q of [0, 1]) { risco(o, g_, x, y, a + q * 1.571, { aviso: .7, dura: .3, arte: 'feixeLuz', cor: '#ffc84a', som: 'raio' }); risco(o, g_, x, y, a + .785 + q * 1.571, { aviso: 1.3, dura: .2, arte: 'fenda', cor: '#7a8aff', som: 'arcano' }); } }, durante(o, g_, dt, k, i) { cada(i, k, 2, j => { if (j) voleio(o, g_, 5, .4, { arte: 'lua', r: 11, life: 3.4 }); }); } },
    coroa: { golpe(o, g_) { bracos(o, g_, 4, 'feixeEclipse'); }, durante(o, g_, dt, k, i) { cada(i, k, 4, j => { if (j) ataque(o, 'anel', { aviso: .1, de: o.r, r: 640, v: 190, larg: 18, dura: 3.2, vaos: [0, 1, 2].map(q => mirar(o) + .7 + q * 2.094), vao: .55, d: dano_(o, g_, .7), continua: 1, chao: 1, cor: j % 2 ? '#ffc84a' : '#8ab0ff', arte: 'ondaLuz', solto: 1 }); }); } },
    ruptura: { ...COLAPSO, golpe(o, g_, i) { const [x, y] = i.centro, n = naFase(o, g_.quantas), a = Math.random() * TAU; for (let j = 0; j < n; j++) ataque(o, 'linha', { x, y, ang: a + j * TAU / n, comp: g_.comp, larg: 28, aviso: .65, dura: .25, uma: 1, d: dano_(o, g_, .7), cor: g_.cor, arte: 'fenda', solto: 1, som: 'arcano' }); } },
    // três avanços seguidos e o golpe final
    sentenca: { durante(o, g_, dt, k, i) { const n = naFase(o, g_.vezes), u = k * n % 1, seg = g_.duracao / n; cada(i, k, n, () => { i.ang = mirar(o); ataque(o, 'linha', { ang: i.ang, comp: g_.veloc * seg * .36 + o.r, larg: o.r * 2, aviso: seg * .62, cor: g_.cor, arte: 'rastro', some: .1 }); if (o.gesto) o.gesto.k = 0; tocar('aviso'); }); if (u > .64) correr(o, i.ang, g_.veloc, dt); }, fim(o, g_, i) { ataque(o, 'circulo', { r: g_.area, aviso: .75, d: dano_(o, g_, 1.2), cor: g_.cor, arte: 'colapso', treme: .5, som: 'pedra', solto: 1 }); } },
  },
};
const CITAVEIS = [['carcereiro', 'atravessam'], ['leviata', 'espinhos'], ['malakor', 'tentaculos'], ['raiz', 'espinheiro'], ['ignis', 'colunas'], ['observador', 'fendas'], ['serafim', 'bombardeio']];
const ACOES_SIMPLES = {
  leque: { prepara: (o, g_, i) => mirarLinha(o, g_, i, 300, 11), golpe: (o, g_, i) => { disparar(o, g_, anguloMira(o, i)); tocar('arcano'); } },
  anel: { golpe(o, g_) { const n = g_.tiros + (o.fase > 1 ? 4 : 0); for (let j = 0; j < n; j++) lancar_(o, j * TAU / n, g_.veloc, dano_(o, g_)); tocar('arcano'); } },
  investida: INVESTIDA,
  invocar: { prepara(o, g_, i) { i.pontos = Array.from({ length: g_.quantos }, (_, j) => { const [x, y] = dentroArena(o.x + Math.cos(j * 2.1) * 80, o.y + Math.sin(j * 2.1) * 80); ataque(o, 'circulo', { x, y, r: 24, aviso: i.tt, cor: g_.cor, arte: 'portal', some: .4 }); return [x, y]; }); }, golpe(o, g_, i) { for (const [x, y] of i.pontos) criarInimigo(rnd(BIOMAS[TORRE.b].inimigos), x, y, { filho: true, surge: .3 }); tocar('arcano'); } },
};
// lava que o martelo do Ignis deixa na sala (até 6 poças)
function poraLava(x, y) { arm.push({ tipo: 'lava', x, y, f: 0, r: 50, chefe: 1 }); const l = arm.filter(a => a.chefe); if (l.length > 6) arm.splice(arm.indexOf(l[0]), 1); }
