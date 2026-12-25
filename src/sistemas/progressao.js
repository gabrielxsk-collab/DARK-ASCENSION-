// ===== Níveis, cartas de melhoria e relíquias =====
const filaMenus = []; const abrirMenu = f => filaMenus.push(f);
const pedirCartas = (titulo, op = {}) => abrirMenu(() => menuCartas(titulo, op));
const pedirReliquia = (titulo, n, minRar) => abrirMenu(() => { const l = sortearReliquias(n, minRar); if (l.length) menuReliquias(titulo, l); else { P.ouro += 25; texto(P, '+25 de ouro', '#ffd76a', 1.4); resume(); } });
function sortearRaridade(min = 0) { const s = P.st.sorte + (P.dif ? .06 : 0) + TORRE.n * .008, pesos = [.52 - s, .28, .13 + s * .5, .055 + s * .35, .015 + s * .15].map(v => Math.max(0, v)); return Math.max(min, sortearPeso([0, 1, 2, 3, 4], i => pesos[i])); }
function subirNivel() { P.xp -= P.need; P.lv++; P.need = Math.round(CONFIG.nivel.base + CONFIG.nivel.passo * (P.lv - 1) + CONFIG.nivel.curva * (P.lv - 1) ** 2); tocar('nivel'); anel(P.x, P.y, 70, '#e8b84a'); pedirCartas('Nível ' + P.lv); }
const ramosAbertos = e => Object.values(P.ramos[e]).filter(v => v > 0).length;
const somaGraus = e => Object.values(P.ramos[e]).reduce((a, b) => a + b, 0);
const avancado = e => Object.values(P.ramos[e]).some(v => v >= 4);
const cartaMagia = e => ({ rar: 2, n: 'Aprender ' + MAGIAS[e].nome, d: MAGIAS[e].desc, tag: 'Nova magia', icone: HABILIDADES[e][0].arte, c: MAGIAS[e].cor, ficha: [e, 0], f: () => aprender(e) });
// única porta de entrada para uma magia; a primeira vira a magia inicial da partida
function aprender(e) { if (!P.afin) P.afin = e; P.magia[e] = 1; P.cd[e] = .3; tocar('reliquia'); avisoTela('Nova magia: ' + MAGIAS[e].nome); }
// relíquia de elemento ou de combo só aparece para quem pode usá-la
const serve = k => { const r = RELIQUIAS[k]; return (!r.magia || aprendida(r.magia)) && (!r.combo || magiasAtivas().length > 1); };
// todas as cartas possíveis neste momento, já respeitando categorias e limites
function cartasPossiveis(minRar = 0) {
  const c = [];
  for (const b of BASICAS) { const n = P.vezes[b.id] || 0; if (n >= (b.max || 6) || b.teto && P.st[b.mod] >= b.teto()) continue; let r = Math.min(2, sortearRaridade(Math.min(2, minRar))); if (b.soRara) r = 2; const v = b.val[r], base = P.st[b.mod];
    c.push({ cat: 1, peso: b.soRara ? .35 : 1, rar: b.soRara ? 3 : r, n: b.nome, d: b.desc(v), tag: 'Básica', icone: b.icone, comp: [b.mostra(base), b.mostra(b.mod == 'recarga' ? Math.min(.5, base + v) : b.teto ? Math.min(b.teto(), base + v) : base + v)], f: () => { P.vezes[b.id] = n + 1; somar({ [b.mod]: v }); } }); }
  if (P.lv >= CONFIG.novaMagia.nivel && minRar < 3) for (const e of magiasNovas()) c.push({ ...cartaMagia(e), cat: 1, peso: CONFIG.novaMagia.peso / magiasNovas().length });
  for (const e of magiasAtivas()) { const m = MAGIAS[e], n = P.magia[e]; if (n < MAX_MAGIA) c.push({ cat: 1, peso: 1.7, rar: [0, 1, 2, 2, 3][n], n: HABILIDADES[e][n].nome, d: HABILIDADES[e][n].desc, tag: 'Habilidade de ' + m.nome, icone: HABILIDADES[e][n].arte, c: m.cor, ficha: [e, n], comp: [`${m.nome} ${n}`, `${m.nome} ${n + 1}`], f: () => { P.magia[e]++; P.cdH[e + n] = .3; avisoTela(HABILIDADES[e][n].nome); } });
    if (P.lv < CONFIG.categoria.especializacao && minRar < 2) continue;
    for (const r in m.ramos) { const g_ = P.ramos[e][r], ramo = m.ramos[r]; if (g_ >= 4 || !g_ && ramosAbertos(e) >= CONFIG.ramosPorEscola) continue; const [nome, desc, cat] = ramo.graus[g_]; if (cat == 3 && (P.lv < CONFIG.categoria.avancada || avancado(e))) continue;
      c.push({ cat, peso: cat == 3 ? 3 : g_ ? 1.7 : .9, rar: cat == 3 ? 4 : g_ ? 3 : 2, n: nome, d: desc, tag: `${ramo.nome} ${g_ + 1}/4`, icone: e, c: m.cor, melhora: `Melhora ${HABILIDADES[e][0].nome} e a magia de ${m.nome}`, comp: [`${ramo.nome} ${g_}`, `${g_ + 1}`], ramo: 1, f: () => { P.ramos[e][r]++; } }); } }
  return c.filter(o => o.rar >= minRar);
}
const sortearCartas = (n = 3, minRar = 0) => sorteio('cartas', () => tirarCartas(n, minRar)), sortearReliquias = (n, minRar = 0) => sorteio('reliquias', () => tirarReliquias(n, minRar));
function tirarCartas(n, minRar) { let c = cartasPossiveis(minRar); if (c.length < n) c = cartasPossiveis(0); const sai = []; while (sai.length < n && c.length) { const o = sortearPeso(c, q => q.peso * (q.cat == 1 ? 1 : 1.15)); sai.push(o); c = c.filter(q => q != o && !(o.ramo && q.ramo && q.icone == o.icone && q.tag == o.tag)); } return sai; }
function ramoAleatorio() { const l = cartasPossiveis(2).filter(c => c.ramo); if (!l.length) return null; const o = rnd(l); o.f(); return `${o.n} (${o.tag})`; }
function tirarReliquias(n, minRar) {
  let l = Object.keys(RELIQUIAS).filter(k => { const r = RELIQUIAS[k]; return !r.chefe && !tem(k) && serve(k) && (!r.trava || META.desbl.includes(r.trava)); }); const sai = [];
  while (sai.length < n && l.length) { const alvo = sortearRaridade(minRar), c = [0, 1, 2, 3, 4].map(d => l.filter(k => RELIQUIAS[k].rar == alvo - d || RELIQUIAS[k].rar == alvo + d && d)).find(q => q.length) || l, k = rnd(c); sai.push(k); l = l.filter(q => q != k); } return sai;
}
function ganharReliquia(k) { P.rel.push(k); const r = RELIQUIAS[k]; if (r.mod) somar(r.mod); if (k == 'tomo') P.trocas += 2; tocar('reliquia'); }
