// ===== Golpes dos inimigos: máquina de estados, escolha do golpe e o que cada um faz =====
// Ciclo: Pursuing ou Positioning (anda) > Telegraphing (prepara e avisa) > Attacking (golpe) > Recovering (fica exposto).
const ESPERA = {};   // listas já calculadas, por família e andar
const tetoGolpes = () => { const c = CONFIG.golpes.juntos; return Math.max(2, Math.round(Math.min(c.max, c.base + (TORRE.n - 1) * c.andar) * aliviar('golpes'))); };
let golpeando = 0, porFamilia = {}, ultimoGolpe = -9;
// lista de golpes já somada com o que muda no elite e com os multiplicadores gerais; uma só por família
function golpesDe(tipo, elite) {
  const c = CONFIG.golpes, id = tipo + (elite ? '!' : '') + TORRE.n; if (ESPERA[id]) return ESPERA[id]; const l = [];
  for (const k in GOLPES[tipo] || {}) { const b = GOLPES[tipo][k], g_ = { ...b, ...(elite ? b.elite : {}), id: k, faz: ACOES[tipo][k] }; if ((g_.andar || 1) > TORRE.n && !elite || g_.morte) continue;
    l.push(ajustarGolpe(g_, c)); }
  return ESPERA[id] = l;
}
function ajustarGolpe(g_, c = CONFIG.golpes) { g_.alcance = [g_.alcance[0], g_.alcance[1] * c.alcance]; g_.preparo = Math.max(g_.preparo * c.preparo, .25); g_.duracao = (g_.duracao || 0) * (g_.fixo ? 1 : c.duracao); g_.area = (g_.area || 0) * c.area; g_.dano = (g_.dano || 0) * c.dano; if (g_.veloc) g_.veloc *= c.veloc; if (g_.tiros) g_.tiros = Math.max(1, Math.round(g_.tiros * c.projeteis)); return g_; }
const QUANDO = {
  visao: o => caminhoLivre(o.x, o.y, P.x, P.y), ferido: o => o.hp < o.max * .75, fraco: o => o.hp < o.max * .45, cabe: () => en.length < tetoVivos(), parado: () => P.parado > .3, cercado: (o, d) => d < 150,
};
const LONGE = new Set(['esqueleto', 'mago']);   // estes mantêm distância em vez de encostar
function interromper(o, forte) {
  const i = o.ia; if (o.boss || !i || !(i.fase == 'prepara' || i.fase == 'golpe') || i.g.pesado && !forte) return false;
  for (const a of ataques) if (a.dono == o && a.t > 0 && !a.solto) a.fim = 1; i.fase = 'recupera'; i.t = .5; i.tt = .5; o.alto = 0; o.sumido = 0; o.gesto = null; o.guarda = 0; return true;
}
// atordoamento com cansaço: golpes seguidos valem cada vez menos e, no limite, param de funcionar por um tempo
function atordoar(o, s) {
  const c = CONFIG.golpes.controle[o.boss ? 'chefe' : o.elite ? 'elite' : 'comum']; if (o.imune > t || o.hp <= 0) return 0; s = Math.min(c.max, s * c.fator * (1 - (o.cansado || 0)));
  o.cansado = Math.min(1, (o.cansado || 0) + s * c.cansa); if (c.imune && o.cansado > .95) { o.imune = t + c.imune; o.cansado = 0; } if (s < .02) return 0;
  o.stun = Math.max(o.stun, s); if (s >= .3) interromper(o, true); return s;
}
// uma decisão por vez: devolve o quanto o inimigo anda neste passo (0 parado, 1 normal, negativo recua)
function passoGolpes(o, dt, d) {
  const i = o.ia || (o.ia = { fase: 'anda', t: 0, tt: 1, rec: {}, pensa: Math.random() * .5 }); for (const k in i.rec) if (i.rec[k] > 0) i.rec[k] -= dt;
  if (i.fase != 'anda') {
    const g_ = i.g; i.t -= dt; const k = lim(1 - i.t / i.tt);
    if (i.fase == 'prepara') { if (o.gesto) o.gesto.k = k; if (g_.faz.mira) g_.faz.mira(o, g_, k); if (i.t > 0) return g_.anda || 0; golpear_(o, g_, i); return 0; }
    if (i.fase == 'golpe') { if (o.gesto) o.gesto.k = k; if (g_.faz.durante) g_.faz.durante(o, g_, dt, k, i); if (i.t > 0) return 0; if (g_.faz.fim && g_.faz.fim(o, g_, i) === true) return 0; if ((i.n = (i.n || 0) + 1) <= (g_.repete || (g_.vezes && g_.chefe && g_.id == 'mergulho' ? naFase(o, g_.vezes) - 1 : 0))) { preparar(o, g_, .7); return 0; } i.n = 0; recuperar(o, g_, i); return 0; }
    if (o.gesto) o.gesto.k = k; if (i.t > 0) return 0; i.fase = 'anda'; o.gesto = null; return 1;
  }
  if ((i.pensa -= dt) <= 0) { i.pensa = entre(...CONFIG.golpes.pensar); const g_ = o.boss ? escolherChefe(o, d, i) : escolherGolpe(o, d, i); if (g_) { if (o.boss) anunciar(o, g_, i); preparar(o, g_, i.emendou ? .85 : 1); return 0; } } if (o.boss) return recuoChefe(o, d);
  i.rodeia = LONGE.has(o.tipo) && d < 240; return i.rodeia ? d < 130 ? -.7 : 0 : 1;
}
function escolherGolpe(o, d, i) {
  if (o.longe || P.morto || t - ultimoGolpe < CONFIG.golpes.ritmo) return null; const teto = tetoGolpes(); if (!o.elite && (golpeando >= teto || (porFamilia[o.tipo] || 0) >= Math.max(2, teto * CONFIG.golpes.familia))) return null;
  let b = null, m = 0; for (const g_ of o.hab) { if (i.rec[g_.id] === undefined) i.rec[g_.id] = entre(...g_.recarga) * Math.random() * .8; if (i.rec[g_.id] > 0 || d - o.r < g_.alcance[0] || d - o.r > g_.alcance[1] || g_.quando && !QUANDO[g_.quando](o, d)) continue; const v = (g_.peso || 1) * (i.ultimo == g_.id ? .45 : 1) * entre(.7, 1.3); if (v > m) { m = v; b = g_; } }
  return b;
}
function preparar(o, g_, pressa = 1) {
  const i = o.ia; i.g = g_; i.fase = 'prepara'; i.t = i.tt = g_.preparo * pressa; i.ultimo = g_.id; i.n1 = 0; if (!o.boss) { golpeando++; porFamilia[o.tipo] = (porFamilia[o.tipo] || 0) + 1; ultimoGolpe = t; }
  i.rec[g_.id] = entre(...g_.recarga) * CONFIG.golpes.recarga / aliviar('golpes') / (1 + (TORRE.n - 1) * CONFIG.escala.cadencia); o.gesto = g_.gesto ? { n: g_.gesto, f: 0, k: 0, cor: g_.cor } : null; i.ang = mirar(o); if (g_.faz.prepara) g_.faz.prepara(o, g_, i);
}
// usa um golpe na hora, sem esperar recarga nem distância (modo de teste)
function usarGolpe(o, id) { const g_ = (o.hab || []).find(q => q.id == id); if (!g_) return false; interromper(o, true); if (o.boss) { for (const a of ataques) if (a.dono == o) a.fim = 1; o.alto = o.sumido = 0; } o.ia = o.ia || { fase: 'anda', t: 0, tt: 1, rec: {}, pensa: 0 }; preparar(o, g_); return true; }
function golpear_(o, g_, i) { i.fase = 'golpe'; i.n1 = 0; i.t = i.tt = Math.max(.01, g_.duracao || .12); if (o.gesto) { o.gesto.f = 1; o.gesto.k = 0; } if (g_.faz.golpe) g_.faz.golpe(o, g_, i); }
function recuperar(o, g_, i) { i.fase = 'recupera'; i.t = i.tt = Math.max(.05, g_.recupera || .3); o.alto = 0; if (o.gesto) { o.gesto.f = 2; o.gesto.k = 0; } if (o.boss) depoisDoGolpe(o, g_, i); }

// --- movimentos que vários golpes usam ---
const correr = (o, ang, v, dt) => { o.x += Math.cos(ang) * v * dt; o.y += Math.sin(ang) * v * dt; };
const frente = (o, d, a = o.ia.ang) => [o.x + Math.cos(a) * d, o.y + Math.sin(a) * d];
// linha no chão mostrando o caminho da investida; o corpo é que machuca
const caminho = (o, g_, i) => ataque(o, 'linha', { ang: i.ang, comp: g_.veloc * g_.duracao + o.r, larg: g_.area + o.r, aviso: i.tt, cor: g_.cor, arte: 'rastro', junto: 0, some: .1 });
const INVESTIDA = { prepara: (o, g_, i) => { caminho(o, g_, i); }, durante: (o, g_, dt, k, i) => correr(o, i.ang, g_.veloc, dt) };
const PANCADA = { prepara(o, g_, i) { const [x, y] = frente(o, Math.min(38, o.r + 20)); ataque(o, 'circulo', { x, y, r: g_.area, aviso: i.tt, d: o.dm * g_.dano, cor: g_.cor, arte: 'sismo', treme: .14, som: 'pedra', apos: g_.choque ? a => ondaChoque(o, a, g_) : null }); } };
const disparar = (o, g_, a, op = {}) => { const n = g_.tiros || 1; for (let j = 0; j < n; j++) tiro(o, a + (j - (n - 1) / 2) * (g_.abre || .2), g_.veloc, { dm: o.dm * g_.dano, ...op }); };
const mirarLinha = (o, g_, i, comp = 400, larg = 7) => { i.mira = ataque(o, 'linha', { ang: i.ang, comp, larg, aviso: i.tt, segue: .7, junto: 1, cor: g_.cor, arte: null, some: 0 }); };
const anguloMira = (o, i) => i.mira ? i.mira.ang : mirar(o);

// salto: sobe, atravessa e cai no círculo que já estava marcado; no ar o corpo não encosta em ninguém
const SALTO = { prepara(o, g_, i) { const d = Math.min(dist(o, P), g_.alcance[1] + o.r), a = i.ang; i.de = [o.x, o.y]; i.ate = [lim(o.x + Math.cos(a) * d, -S + o.r, S - o.r), lim(o.y + Math.sin(a) * d, -S + o.r, S - o.r)]; i.alvo = ataque(o, 'circulo', { x: i.ate[0], y: i.ate[1], r: g_.area, aviso: i.tt + g_.duracao, d: o.dm * g_.dano, cor: g_.cor, arte: g_.pousa || 'sismo', som: 'pedra', treme: o.r > 15 ? .16 : 0, apos: g_.choque ? a_ => ondaChoque(o, a_, g_) : null }); },
  durante(o, g_, dt, k, i) { o.x = i.de[0] + (i.ate[0] - i.de[0]) * k; o.y = i.de[1] + (i.ate[1] - i.de[1]) * k; o.alto = Math.sin(Math.PI * k) * g_.altura; }, fim(o) { o.alto = 0; } };
const ondaChoque = (o, a, g_) => ataque(o, 'anel', { x: a.x, y: a.y, de: g_.area * .7, r: g_.area * 2.8, v: 220, larg: 16, dura: 1.4, d: o.dm * .6, continua: 1, solto: 1, chao: 1, cor: g_.cor, arte: 'choque' });
// área que fica no chão por um tempo
const deixar = (o, tipo, x, y, r, dura, op) => zona(tipo, x, y, r, dura * CONFIG.golpes.duracao, { hostil: 1, ...op });
// ponto em volta do herói, dentro da arena e fora dos obstáculos
const pontoEmVolta = (ang, d, r) => { for (let j = 0; j < 8; j++) { const x = lim(P.x + Math.cos(ang) * d, -S + r + 8, S - r - 8), y = lim(P.y + Math.sin(ang) * d, -S + r + 8, S - r - 8); if (!props.some(q => Math.hypot(q.x - x, q.y - y) < q.r + r)) return [x, y]; ang += .8; } return null; };
// vários pontos: o primeiro no herói, os outros à frente e aos lados dele
const espalhados = (n, d) => Array.from({ length: n || 1 }, (_, j) => { const a = Math.random() * TAU; return j ? [P.x + Math.cos(a) * d, P.y + Math.sin(a) * d] : [P.x + P.vx * .15, P.y + P.vy * .15]; });

const ACOES = {
  slimeP: {
    salto: { ...SALTO, prepara(o, g_, i) { SALTO.prepara(o, g_, i); if (i.alvo) i.alvo.arte = 'gosma'; } }, estouro: {}, divisao: {},
  },
  morcego: {
    investida: INVESTIDA,
    // sobe até sumir da mira, a sombra marca o ponto e ele despenca
    mergulho: { prepara(o, g_, i) { i.alvo = ataque(o, 'circulo', { x: P.x, y: P.y, r: g_.area, aviso: i.tt + g_.duracao, segue: .45, d: o.dm * g_.dano, cor: g_.cor, arte: 'vento' }); i.de = [o.x, o.y]; }, mira(o, g_, k) { o.alto = g_.altura * suave(k); },
      golpe(o, g_, i) { i.de = [o.x, o.y]; tocar('esquiva'); }, durante(o, g_, dt, k, i) { const a = i.alvo || P; o.x = i.de[0] + (a.x - i.de[0]) * k; o.y = i.de[1] + (a.y - i.de[1]) * k; o.alto = g_.altura * (1 - k * k); }, fim(o) { o.alto = 0; } },
    bando: { golpe(o, g_) { for (let j = 0; j < g_.tiros; j++) { const a = mirar(o) + (j - (g_.tiros - 1) / 2) * g_.abre; tiro(o, a, g_.veloc, { dm: o.dm * g_.dano, arte: 'espectro', guia: 1.5, tGuia: 1.6, life: 2.8, fura: 1, fase: j * 2, r: 8 }); } tocar('arcano'); } },
  },
  zumbi: {
    agarrao: { prepara(o, g_, i) { ataque(o, 'cone', { ang: i.ang, abre: g_.abre, r: g_.area, aviso: i.tt, d: o.dm * g_.dano, cor: g_.cor, arte: 'garra', efeito: { preso: g_.preso, por: 'garra' } }); }, durante: (o, g_, dt, k, i) => correr(o, i.ang, 150, dt) },
    pancada: { prepara(o, g_, i) { ataque(o, 'cone', { ang: i.ang, abre: g_.abre, r: g_.area, aviso: i.tt, d: o.dm * g_.dano, cor: g_.cor, arte: 'corte', som: 'pedra', efeito: { empurra: 170 } }); } },
    // corre em zigue-zague, sem conseguir virar direito, e tropeça no fim
    cambaleio: { prepara(o, g_, i) { ataque(o, 'linha', { ang: i.ang, comp: g_.veloc * g_.duracao, larg: g_.area + o.r + 18, aviso: i.tt, cor: g_.cor, arte: 'rastro', some: .1 }); }, durante(o, g_, dt, k, i) { correr(o, i.ang + Math.sin(k * 14) * .55, g_.veloc, dt); i.giroX = Math.sin(k * 14) * .3; } },
  },
  esqueleto: {
    osso: { prepara: (o, g_, i) => mirarLinha(o, g_, i), golpe: (o, g_, i) => { disparar(o, g_, anguloMira(o, i), { arte: 'osso', fase: Math.random() * 6 }); tocar('osso'); } },
    // flechas uma atrás da outra: a primeira vai onde o herói está, as outras abrem para onde ele corre
    flechas: { prepara: (o, g_, i) => mirarLinha(o, g_, i, 420, 11), golpe(o, g_, i) { i.a0 = anguloMira(o, i); i.n1 = 0; const v = P.vx * Math.cos(i.a0 + 1.571) + P.vy * Math.sin(i.a0 + 1.571); i.lado = Math.abs(v) > 40 ? Math.sign(v) : 0; }, durante(o, g_, dt, k, i) { while (i.n1 < g_.tiros && k >= i.n1 / g_.tiros) { const j = i.n1++; tiro(o, i.a0 + (i.lado ? i.lado * j : j - (g_.tiros - 1) / 2) * g_.abre, g_.veloc, { dm: o.dm * g_.dano, arte: 'flecha' }); tocar('osso'); } } },
    ossada: {},
  },
  aranha: {
    teia: { golpe(o, g_) { for (const [x, y] of espalhados(g_.quantas, 95)) arremesso(o, x, y, { r: g_.area, aviso: .75, cor: g_.cor, arte: 'teia', apos: a => { deixar(o, 'teia', a.x, a.y, a.r, g_.dura, { lento: 1, d: 0 }); if (dist(a, P) < a.r) afetarHeroi({ lento: 1.2 }, a.x, a.y); } }); tocar('esquiva'); } },
    salto: SALTO,
    poca: { golpe(o, g_) { for (const [x, y] of espalhados(g_.quantas, 90)) arremesso(o, x, y, { r: g_.area, aviso: .7, d: o.dm * g_.dano, cor: g_.cor, arte: 'gosma', veneno: 1, apos: a => deixar(o, 'peconha', a.x, a.y, a.r, g_.dura, { d: o.dm * g_.dano }) }); } },
  },
  fantasma: {
    // some de lado e reaparece mais perto, sem poder ser empurrado no caminho
    desloca: { golpe(o, g_, i) { i.lado = Math.random() < .5 ? 1 : -1; tocar('esquiva'); }, durante(o, g_, dt, k, i) { o.sumido = Math.sin(Math.PI * k) * .85; correr(o, mirar(o) + i.lado * 1.05 * (1 - k * .5), g_.veloc, dt); }, fim(o) { o.sumido = 0; } },
    alma: { golpe(o, g_) { disparar(o, g_, mirar(o), { arte: 'alma', guia: 1.15, tGuia: 2.2, life: 3.4, fura: 1, r: 10 }); tocar('arcano'); } },
    // desaparece, marca as costas do herói e surge ali com um grito
    assombra: { prepara(o, g_, i) { const p = pontoEmVolta(P.dir + Math.PI + entre(-.5, .5), 34, o.r) || [P.x, P.y]; i.alvo = p; ataque(o, 'circulo', { x: p[0], y: p[1], r: g_.area, aviso: i.tt, d: o.dm * g_.dano, cor: g_.cor, arte: 'grito', som: 'arcano' }); }, mira(o, g_, k) { o.sumido = lim(k * 1.6); }, golpe(o, g_, i) { [o.x, o.y] = i.alvo; o.sumido = .6; }, durante(o, g_, dt, k) { o.sumido = .6 * (1 - k); }, fim(o) { o.sumido = 0; } },
  },
  golem: {
    pancada: PANCADA,
    ondaPedras: { prepara(o, g_, i) { const n = g_.linhas || 1; for (let j = 0; j < n; j++) ataque(o, 'linha', { ang: i.ang + (j - (n - 1) / 2) * .5, comp: g_.comp, larg: g_.area, aviso: i.tt, dura: g_.duracao, uma: 1, d: o.dm * g_.dano, cor: g_.cor, arte: 'pedras', som: 'pedra', treme: .12, frente: 1 }); } },
    armadura: { golpe(o, g_) { o.guarda = g_.duracao; tocar('pedra'); } },
    lascas: { prepara: (o, g_, i) => mirarLinha(o, g_, i, 320, 11), golpe(o, g_, i) { disparar(o, g_, anguloMira(o, i), { arte: 'rocha', r: 11, fase: Math.random() * 6 }); tocar('pedra'); } },
  },
  ogro: {
    pancada: PANCADA,
    investida: { prepara: INVESTIDA.prepara, durante(o, g_, dt, k, i) { INVESTIDA.durante(o, g_, dt, k, i); if (dist(o, P) < o.r + 15 && !(P.intang > 0) && !i.pegou) { i.pegou = 1; afetarHeroi({ empurra: g_.empurra }, o.x, o.y); } if (Math.abs(o.x) > S - o.r - 4 || Math.abs(o.y) > S - o.r - 4 || pedrasEm(o.x, o.y).some(q => dist(q, o) < q.r + o.r + 3)) { i.t = 0; i.bateu = 1; treme(.2); tocar('pedra'); } }, fim(o, g_, i) { i.pegou = 0; if (i.bateu) { i.bateu = 0; o.stun = Math.max(o.stun, .9); } } },   // bater em uma coluna atordoa o próprio ogro
    pedra: { golpe(o, g_) { for (const [x, y] of espalhados(g_.quantas, 100)) arremesso(o, x, y, { r: g_.area, aviso: g_.voo + dist(o, P) * .0006, d: o.dm * g_.dano, cor: g_.cor, arte: 'sismo', projetil: 'rocha', som: 'pedra', treme: .12 }); } },
    choque: SALTO,
  },
  mago: {
    // as esferas nascem girando em volta dele e partem uma de cada vez
    arcano: { golpe(o, g_) { for (let j = 0; j < g_.tiros; j++) tiro(o, 0, g_.veloc, { dm: o.dm * g_.dano, arte: 'arcano', dono: o, gira: 4, orbita: 26, fase: j * TAU / g_.tiros, espera: .35 + j * .28 }); tocar('arcano'); } },
    teleporte: { prepara(o, g_, i) { i.alvo = pontoSurgir(mirar(o) + entre(-1, 1), 240, 330); ataque(o, 'circulo', { x: i.alvo[0], y: i.alvo[1], r: 22, aviso: i.tt + g_.duracao * .5, cor: g_.cor, arte: 'portal' }); if (g_.campo) { const { x, y } = o; ataque(o, 'circulo', { x, y, r: 60, aviso: .9, d: o.dm * .7, cor: g_.cor, arte: 'grito', solto: 1 }); } }, durante(o, g_, dt, k, i) { o.sumido = 1 - Math.abs(k * 2 - 1); if (k > .5 && i.alvo) { [o.x, o.y] = i.alvo; i.alvo = null; } }, fim(o) { o.sumido = 0; } },
    invocar: { prepara(o, g_, i) { i.pontos = Array.from({ length: g_.quantos }, () => { const a = Math.random() * TAU, x = lim(o.x + Math.cos(a) * 55, -S + 30, S - 30), y = lim(o.y + Math.sin(a) * 55, -S + 30, S - 30); ataque(o, 'circulo', { x, y, r: 24, aviso: i.tt, cor: g_.cor, arte: 'portal', some: .4 }); return [x, y]; }); },
      golpe(o, g_, i) { const l = BIOMAS[TORRE.b].inimigos.filter(q => !['mago', 'golem'].includes(q[0])); for (const [x, y] of i.pontos) criarInimigo(rnd(l), x, y, { filho: true, surge: .3 }); tocar('arcano'); } },
    campo: { prepara(o, g_, i) { ataque(o, 'circulo', { x: P.x, y: P.y, r: g_.area, aviso: i.tt, segue: .3, cor: g_.cor, arte: 'portal', d: 0, apos: a => deixar(o, 'sombra', a.x, a.y, a.r, g_.dura, { d: o.dm * g_.dano, lento: 1, puxa_: g_.puxa ? 55 : 0 }) }); } },
  },
  slimeM: {
    divisao: {},
    viscosa: { prepara(o, g_, i) { ataque(o, 'circulo', { r: g_.area, junto: 1, aviso: i.tt, d: o.dm * g_.dano, cor: g_.cor, arte: 'gosma', som: 'veneno', treme: .1, efeito: { lento: 1.2 }, apos: a => { a.junto = 0; for (let j = 0; j < (g_.gotas || 0); j++) tiro(o, j * TAU / g_.gotas, 150, { dm: o.dm * .5, arte: 'gota', life: 1.6 }); } }); } },
    contamina: { golpe(o, g_) { for (const [x, y] of espalhados(g_.quantas, 85)) arremesso(o, x, y, { r: g_.area, aviso: .7, d: o.dm * g_.dano, cor: g_.cor, arte: 'gosma', veneno: 1, efeito: { praga: [g_.praga[0], o.dm * .14] }, apos: a => deixar(o, 'peconha', a.x, a.y, a.r, g_.dura, { d: o.dm * g_.dano, praga: [1.5, o.dm * .1] }) }); } },
    // cura uma parte da vida, uma vez só; fogo, gelo ou um atordoamento cortam a cura
    regenera: { golpe(o, g_, i) { i.curas = (i.curas || 0) + 1; }, durante(o, g_, dt, k, i) { if (o.st.fogo > 0 || o.gelando > 0) { i.t = 0; return; } o.hp = Math.min(o.max, o.hp + o.max * g_.cura * dt / g_.duracao); }, fim(o, g_, i) { i.rec.regenera = i.curas < g_.vezes ? 8 : 1e9; } },
  },
};
// golpes de morte: elites sempre têm; os comuns, só às vezes, para a horda não virar um campo minado
function golpeDeMorte(o) {
  const l = GOLPES[o.tipo]; if (!l || o.mini || o.clone) return; const pega = id => ({ ...l[id], ...(o.elite ? l[id].elite : {}) }), c = CONFIG.golpes, sorte = o.elite || Math.random() < c.morte * Math.min(1, .3 + TORRE.n * .14);
  if (o.tipo == 'slimeP' && sorte) { if (o.elite || Math.random() < .5) { const g_ = pega('divisao'); for (let j = 0; j < g_.quantos; j++) { const a = j * TAU / g_.quantos + Math.random(), q = criarInimigo(BIOMAS[TORRE.b].inimigos.find(q => q[0] == 'slimeP') || ['slimeP', 1], o.x + Math.cos(a) * 14, o.y + Math.sin(a) * 14, { filho: true, mini: 1, surge: .2 }); q.r *= .72; q.hp = q.max *= .4; q.v *= 1.2; } }
    if (o.elite || !o.faz.includes('explode')) { const g_ = pega('estouro'); ataque(o, 'circulo', { r: g_.area * c.area, aviso: g_.preparo, d: o.dm * g_.dano * c.dano, cor: g_.cor, arte: 'gosma', solto: 1, efeito: { lento: 1 } }); } }
  if (o.tipo == 'esqueleto' && sorte && !(o.cong > 0)) { const g_ = pega('ossada'), s = Math.random() * TAU; ataque(o, 'circulo', { r: g_.area * c.area, aviso: g_.preparo, d: o.dm * g_.dano * c.dano, cor: g_.cor, arte: 'ossada', solto: 1, som: 'osso', apos: a => { for (let j = 0; j < g_.lascas; j++) if (hz.length < CONFIG.limites.tiros) hz.push({ x: a.x, y: a.y, vx: Math.cos(s + j * TAU / g_.lascas) * 170, vy: Math.sin(s + j * TAU / g_.lascas) * 170, life: 1.1, dm: o.dm * .5, arte: 'osso', tipo: 'esqueleto' }); } }); }
}
