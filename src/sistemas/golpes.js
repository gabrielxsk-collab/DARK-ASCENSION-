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
  visao: o => caminhoLivre(o.x, o.y, P.x, P.y), ferido: o => o.hp < o.max * .75, cabe: () => en.length < tetoVivos(), parado: () => P.parado > .3, cercado: (o, d) => d < 150,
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
    if (i.fase == 'golpe') { if (o.gesto) o.gesto.k = k; if (g_.faz.durante) g_.faz.durante(o, g_, dt, k, i); if (i.t > 0) return 0; if (g_.faz.fim) g_.faz.fim(o, g_, i); if (g_.repete && (i.n = (i.n || 0) + 1) <= g_.repete) { preparar(o, g_, .7); return 0; } i.n = 0; recuperar(o, g_, i); return 0; }
    if (o.gesto) o.gesto.k = k; if (i.t > 0) return 0; i.fase = 'anda'; o.gesto = null; return 1;
  }
  if ((i.pensa -= dt) <= 0) { i.pensa = entre(...CONFIG.golpes.pensar); const g_ = escolherGolpe(o, d, i); if (g_) { preparar(o, g_); return 0; } }
  i.rodeia = LONGE.has(o.tipo) && d < 240; return i.rodeia ? d < 130 ? -.7 : 0 : 1;
}
function escolherGolpe(o, d, i) {
  if (o.longe || P.morto || t - ultimoGolpe < CONFIG.golpes.ritmo) return null; const teto = tetoGolpes(); if (!o.elite && (golpeando >= teto || (porFamilia[o.tipo] || 0) >= Math.max(2, teto * CONFIG.golpes.familia))) return null;
  let b = null, m = 0; for (const g_ of o.hab) { if (i.rec[g_.id] === undefined) i.rec[g_.id] = entre(...g_.recarga) * Math.random() * .8; if (i.rec[g_.id] > 0 || d - o.r < g_.alcance[0] || d - o.r > g_.alcance[1] || g_.quando && !QUANDO[g_.quando](o, d)) continue; const v = (g_.peso || 1) * (i.ultimo == g_.id ? .45 : 1) * entre(.7, 1.3); if (v > m) { m = v; b = g_; } }
  return b;
}
function preparar(o, g_, pressa = 1) {
  const i = o.ia; i.g = g_; i.fase = 'prepara'; i.t = i.tt = g_.preparo * pressa; i.ultimo = g_.id; golpeando++; porFamilia[o.tipo] = (porFamilia[o.tipo] || 0) + 1; ultimoGolpe = t;
  i.rec[g_.id] = entre(...g_.recarga) * CONFIG.golpes.recarga / (1 + (TORRE.n - 1) * CONFIG.escala.cadencia); o.gesto = g_.gesto ? { n: g_.gesto, f: 0, k: 0, cor: g_.cor } : null; i.ang = mirar(o); if (g_.faz.prepara) g_.faz.prepara(o, g_, i);
}
// usa um golpe na hora, sem esperar recarga nem distância (modo de teste)
function usarGolpe(o, id) { const g_ = (o.hab || []).find(q => q.id == id); if (!g_) return false; interromper(o, true); o.ia = o.ia || { fase: 'anda', t: 0, tt: 1, rec: {}, pensa: 0 }; preparar(o, g_); return true; }
function golpear_(o, g_, i) { i.fase = 'golpe'; i.t = i.tt = Math.max(.01, g_.duracao || .12); if (o.gesto) { o.gesto.f = 1; o.gesto.k = 0; } if (g_.faz.golpe) g_.faz.golpe(o, g_, i); }
function recuperar(o, g_, i) { i.fase = 'recupera'; i.t = i.tt = Math.max(.05, g_.recupera || .3); o.alto = 0; if (o.gesto) { o.gesto.f = 2; o.gesto.k = 0; } }

// --- movimentos que vários golpes usam ---
const correr = (o, ang, v, dt) => { o.x += Math.cos(ang) * v * dt; o.y += Math.sin(ang) * v * dt; };
const frente = (o, d, a = o.ia.ang) => [o.x + Math.cos(a) * d, o.y + Math.sin(a) * d];
// linha no chão mostrando o caminho da investida; o corpo é que machuca
const caminho = (o, g_, i) => ataque(o, 'linha', { ang: i.ang, comp: g_.veloc * g_.duracao + o.r, larg: g_.area + o.r, aviso: i.tt, cor: g_.cor, arte: 'rastro', junto: 0, some: .1 });
const INVESTIDA = { prepara: (o, g_, i) => { caminho(o, g_, i); }, durante: (o, g_, dt, k, i) => correr(o, i.ang, g_.veloc, dt) };
const PANCADA = { prepara(o, g_, i) { const [x, y] = frente(o, Math.min(38, o.r + 20)); ataque(o, 'circulo', { x, y, r: g_.area, aviso: i.tt, d: o.dm * g_.dano, cor: g_.cor, arte: 'sismo', treme: .14, som: 'pedra', apos: g_.choque ? a => ataque(o, 'anel', { x: a.x, y: a.y, de: g_.area * .7, r: g_.area * 2.6, v: 230, larg: 16, dura: 1.2, d: o.dm * .6, continua: 1, solto: 1, chao: 1, cor: g_.cor, arte: 'choque' }) : null }); } };
const disparar = (o, g_, a, op = {}) => { const n = g_.tiros || 1; for (let j = 0; j < n; j++) tiro(o, a + (j - (n - 1) / 2) * (g_.abre || .2), g_.veloc, { dm: o.dm * g_.dano, ...op }); };
const mirarLinha = (o, g_, i, comp = 400, larg = 7) => { i.mira = ataque(o, 'linha', { ang: i.ang, comp, larg, aviso: i.tt, segue: .7, junto: 1, cor: g_.cor, arte: null, some: 0 }); };
const anguloMira = (o, i) => i.mira ? i.mira.ang : mirar(o);

const ACOES = {
  morcego: { investida: INVESTIDA }, aranha: { investida: INVESTIDA },
  esqueleto: { osso: { prepara: (o, g_, i) => mirarLinha(o, g_, i), golpe: (o, g_, i) => { disparar(o, g_, anguloMira(o, i), { arte: 'osso', fase: Math.random() * 6 }); tocar('osso'); } } },
  golem: { pancada: PANCADA, armadura: { golpe(o, g_) { o.guarda = g_.duracao; tocar('pedra'); } } },
  ogro: { pancada: PANCADA },
  mago: {
    arcano: { prepara: (o, g_, i) => mirarLinha(o, g_, i, 340, 7), golpe: (o, g_, i) => { disparar(o, g_, anguloMira(o, i), { arte: 'arcano' }); tocar('arcano'); } },
    invocar: { prepara(o, g_, i) { i.pontos = Array.from({ length: g_.quantos }, () => { const a = Math.random() * TAU, x = lim(o.x + Math.cos(a) * 55, -S + 30, S - 30), y = lim(o.y + Math.sin(a) * 55, -S + 30, S - 30); ataque(o, 'circulo', { x, y, r: 24, aviso: i.tt, cor: g_.cor, arte: 'portal', some: .4 }); return [x, y]; }); },
      golpe(o, g_, i) { const l = BIOMAS[TORRE.b].inimigos.filter(q => !['mago', 'golem'].includes(q[0])); for (const [x, y] of i.pontos) criarInimigo(rnd(l), x, y, { filho: true, surge: .3 }); tocar('arcano'); } },
  },
};
