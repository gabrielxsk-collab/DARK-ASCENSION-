// ===== Hordas: composição, frentes de ataque, pelotões e ondas emendadas =====
// peso de cada classe (leve, médio, pesado, atirador) em cada tipo de onda
const COMPOSICOES = {
  invasao:    { nome: 'Invasão', leve: 5, medio: 3, pesado: 1, atirador: 1.2, frentes: 3, tam: 1 },
  enxame:     { nome: 'Enxame', leve: 9, medio: 1.5, pesado: 0, atirador: .3, frentes: 4, tam: 1.25 },
  muralha:    { nome: 'Muralha', leve: 2, medio: 4, pesado: 3.5, atirador: .5, frentes: 2, tam: .8 },
  artilharia: { nome: 'Artilharia', leve: 4, medio: 2, pesado: .6, atirador: 4, frentes: 3, tam: .9 },
  cerco:      { nome: 'Cerco', leve: 5, medio: 3, pesado: 1, atirador: 1, frentes: 6, tam: 1.1 },
};
const classeDe = tipo => { const b = INIMIGOS[tipo]; return b.faz.includes('atira') ? 'atirador' : b.vida >= 45 ? 'pesado' : b.vida > 25 ? 'medio' : 'leve'; };
const listaInimigos = () => { const b = BIOMAS[TORRE.b]; return TORRE.n % 2 ? b.inimigos : [...b.inimigos, ...b.extra]; };
let tetoAparelho = () => CONFIG.limites.inimigos;   // a cena 3D ajusta conforme o aparelho aguenta
const tetoVivos = () => { const h = CONFIG.horda, t_ = Math.min(tetoAparelho(), Math.round((h.vivosBase + TORRE.n * h.vivosAndar) * aliviar('quantos') * (P.dif ? h.dificil : 1))); return S < 600 ? Math.min(28, t_) : t_; };
function limparHorda() { TORRE.ondas = 0; TORRE.onda = 0; TORRE.totalOndas = 0; TORRE.fila = []; TORRE.tamOnda = 0; TORRE.espera = 0; TORRE.pausaP = 0; TORRE.furia = 1; TORRE.reforco = null; TORRE.mortos = 0; TORRE.previsto = 0; }
function prepararHorda(s) {
  const h = CONFIG.horda, elite = s.tipo == 'elite', pequena = S < 600; limparHorda();
  TORRE.totalOndas = TORRE.ondas = pequena ? 2 : Math.min(h.ondasMax, Math.floor(h.ondas + (andarHorda() - 1) * h.ondaAndar + Math.random() * .8)) + (elite ? h.salaElite.ondas : 0); TORRE.espera = 1.1;
  // o plano inteiro nasce aqui, para a barra da horda saber o total
  const tipos = Object.keys(COMPOSICOES).filter(c => TORRE.n > 1 || c != 'muralha' && c != 'artilharia'); let antes = null; TORRE.plano = Array.from({ length: TORRE.ondas }, (_, i) => { const c = antes = i ? rnd(tipos.filter(q => q != antes)) : 'invasao'; return { c, n: tamanhoOnda(s, COMPOSICOES[c], i) }; }); TORRE.previsto = TORRE.plano.reduce((a, q) => a + q.n, 0);
}
function tamanhoOnda(s, c, i) { const h = CONFIG.horda; return Math.max(4, Math.round((h.base + (andarHorda() - 1) * h.andar + Math.random() * h.sorteio) * c.tam * (1 + i * h.crescer) * aliviar('quantos') * (s.tipo == 'elite' ? h.salaElite.tamanho : 1) * (P.dif ? h.dificil : 1) * regra('horda') * (1 + P.asc * h.ascensao) * (S < 600 ? .5 : 1))); }
function chamarOnda(s) {
  const { c, n } = TORRE.plano[TORRE.onda], comp = COMPOSICOES[c], h = CONFIG.horda; TORRE.onda++; TORRE.ondas--; TORRE.tamOnda = n; TORRE.espera = Math.max(h.esperaMin, h.espera - TORRE.n * .4);
  const frentes = Array.from({ length: comp.frentes }, ((a) => (_, i) => a + i * TAU / comp.frentes + entre(-.35, .35))(Math.random() * TAU)), ultima = !TORRE.ondas;
  const elites = s.tipo == 'elite' || s.guardada ? h.salaElite.elites + (TORRE.n / 4 | 0) : ultima ? h.capitao : 0; let falta = n, f = 0;
  while (falta > 0) { const q = Math.min(falta, Math.round(entre(...h.pelotao))); TORRE.fila.push({ ang: frentes[f++ % frentes.length], q, comp, borda: Math.random() < .4, elite: f <= elites }); falta -= q; }
  if (!emObjetivo()) avisoTela(TORRE.totalOndas > 1 ? `Onda ${TORRE.onda}: ${comp.nome}` : comp.nome); tocar('aviso');
}
function sortearLinha(lista, comp) { const l = lista.filter(q => comp[classeDe(q[0])] > 0), quais = l.length ? l : lista; return sortearPeso(quais, q => q[1] * (comp[classeDe(q[0])] || 1)); }
// um pelotão entra junto, espalhado em volta do seu ponto
function soltarPelotao(p) {
  const lista = listaInimigos(), h = CONFIG.horda, [cx, cy] = p.borda ? pontoBorda(p.ang) : pontoSurgir(p.ang), tema = sortearLinha(lista, p.comp);
  for (let i = 0; i < p.q; i++) { const a = i * 2.4, r = 16 + 17 * Math.sqrt(i), x = lim(cx + Math.cos(a) * r, -S + 30, S - 30), y = lim(cy + Math.sin(a) * r, -S + 30, S - 30); criarInimigo(Math.random() < .6 ? tema : sortearLinha(lista, p.comp), x, y, { surge: .6 + i * .05, elite: p.elite && !i || Math.random() < h.elite + TORRE.n * h.eliteAndar + (temRegra('elite') ? regra('elite') : 0) }); }
}
// do muro da arena, na direção pedida
function pontoBorda(ang) { const c = Math.cos(ang), s = Math.sin(ang), M = S - 60, k = Math.min(c ? (Math.sign(c) * M - P.x) / c : 1e9, s ? (Math.sign(s) * M - P.y) / s : 1e9); if (k < CONFIG.surgir.perto) return pontoSurgir(ang + Math.PI * entre(.7, 1.3)); const d = Math.min(k, 960); let x = P.x + c * d, y = P.y + s * d; for (let i = 0; i < 12 && props.some(q => Math.hypot(q.x - x, q.y - y) < q.r + 24); i++) { x = lim(x + entre(-60, 60), -M, M); y = lim(y + entre(-60, 60), -M, M); } return [x, y]; }
function reaparecer(o) { const [x, y] = pontoSurgir(mirar(o) + Math.PI + entre(-1, 1)); o.x = x; o.y = y; o.surge = .6; o.mira = null; o.prep = o.dash = 0; o.desvio = null; o.ia = o.gesto = null; }
function passoHorda(s, dt) {
  if (TORRE.reforco) { const r = TORRE.reforco, c = chefe(); if (c && (r.t -= dt) <= 0) { r.t = CONFIG.horda.chefe.espera; const f = Math.random() * TAU; if (en.length < CONFIG.horda.chefe.vivos) for (let i = 0; i < 2; i++) TORRE.fila.push({ ang: f + i * Math.PI, q: Math.ceil(r.n / 2), comp: COMPOSICOES.enxame, borda: false }); } }
  else if (TORRE.ondas > 0) { TORRE.espera -= dt; const resta = en.length + TORRE.fila.reduce((a, p) => a + p.q, 0); if (TORRE.espera <= 0 || TORRE.onda && resta <= TORRE.tamOnda * CONFIG.horda.emenda && (TORRE.espera = Math.min(TORRE.espera, .6)) <= 0) if (!TORRE.fila.length) chamarOnda(s); }
  if (TORRE.fila.length && (TORRE.pausaP -= dt) <= 0) { const teto = TORRE.reforco ? CONFIG.horda.chefe.vivos + 12 : tetoVivos(); if (en.length + TORRE.fila[0].q <= teto) { soltarPelotao(TORRE.fila.shift()); TORRE.pausaP = CONFIG.horda.intervalo / (1 + (TORRE.n - 1) * .25); } }
  // os últimos da sala partem para cima: ninguém precisa caçar sobreviventes
  TORRE.furia = !TORRE.reforco && !TORRE.ondas && !TORRE.fila.length && en.length <= 8 ? 1.6 : 1;
}
function prepararReforcos() { const h = CONFIG.horda.chefe; limparHorda(); TORRE.reforco = { t: h.espera * .8, n: Math.round((h.base + TORRE.n * h.andar) * aliviar('quantos') * (P.dif ? CONFIG.horda.dificil : 1)) }; }
const hordaVencida = () => !en.length && !TORRE.ondas && !TORRE.fila.length;
const restaHorda = () => en.length + TORRE.fila.reduce((a, p) => a + p.q, 0) + (TORRE.plano || []).slice(TORRE.onda).reduce((a, q) => a + q.n, 0);
