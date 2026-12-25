// ===== Desafios da Torre: Corrida dos Chefes e Desafio do Dia =====
// Os dois usam o combate, as cartas e as relíquias da torre comum. Recordes e partidas ficam em uma chave própria,
// então um desafio nunca mexe na partida salva da torre.
const CHAVE_DES = 'dark-ascension-desafios', DES0 = () => ({ v: 1, conta: { nome: '', codigo: '', segredo: '' }, torre: { andar: 0, tempo: 0, nivel: 0, magia: '' }, corrida: { tempo: 0, chefes: 0, vitorias: 0 }, dia: { data: '', melhor: 0, tempo: 0, chefes: 0, venceu: 0, recorde: 0, dias: 0 }, runs: { corrida: { quando: 0, dados: null }, dia: { quando: 0, dados: null } } });
function lerDes(d) {
  const s = DES0(); if (!d || typeof d != 'object' || d.v > s.v) return s;
  for (const m of ['conta', 'torre', 'corrida', 'dia']) { for (const k in s[m]) { const v = d[m] && d[m][k]; if (typeof s[m][k] == 'number' ? Number.isFinite(v) && v >= 0 : typeof v == 'string') s[m][k] = v; } if (m == 'torre' || m == 'conta') continue; const r = validarRun(d.runs && d.runs[m]); s.runs[m] = r.dados && r.dados.P.modo != m ? { quando: 0, dados: null } : r; }
  return s;
}
let DES = lerDes(ler(CHAVE_DES)); const salvarDes = () => { guardar(CHAVE_DES, DES); aoSalvar(); };
// junta dois aparelhos: fica o melhor de cada recorde e a partida mais recente
function juntarDes(a, b) {
  const s = DES0(); s.conta = a.conta.segredo ? a.conta : b.conta; s.torre = b.torre.andar > a.torre.andar ? b.torre : a.torre; const menor = (x, y) => x && y ? Math.min(x, y) : x || y; for (const k of ['chefes', 'vitorias']) s.corrida[k] = Math.max(a.corrida[k], b.corrida[k]); s.corrida.tempo = menor(a.corrida.tempo, b.corrida.tempo);
  const [v, n] = a.dia.data > b.dia.data ? [b.dia, a.dia] : [a.dia, b.dia]; s.dia = { ...n }; if (v.data == n.data) { if (v.melhor > n.melhor) for (const k of ['melhor', 'tempo', 'chefes']) s.dia[k] = v[k]; s.dia.venceu = Math.max(v.venceu, n.venceu); } for (const k of ['recorde', 'dias']) s.dia[k] = Math.max(v[k], n[k]);
  for (const m in s.runs) s.runs[m] = b.runs[m].quando > a.runs[m].quando ? b.runs[m] : a.runs[m]; return s;
}

// --- sorteio com semente: o mesmo dia dá sempre a mesma torre, as mesmas cartas e as mesmas relíquias ---
function semente(txt) { let h = 1779033703; for (const c of txt) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = h << 13 | h >>> 19; } return () => { h = h + 0x6D2B79F5 | 0; let x = Math.imul(h ^ h >>> 15, 1 | h); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
function comSemente(txt, f) { const antes = Math.random; Math.random = semente(txt); try { return f(); } finally { Math.random = antes; } }
const doDia = (nome, f) => P && P.modo == 'dia' ? comSemente(`${P.dia}|${nome}`, f) : f();
const sorteio = (nome, f) => { if (!P || P.modo != 'dia') return f(); P.sorteios = (P.sorteios || 0) + 1; return doDia(nome + P.sorteios, f); };

const hoje = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(v => String(v).padStart(2, '0')).join('-'); };
const planoDoDia = data => comSemente(data, () => { const ids = b => Object.keys(REGRAS).filter(k => !REGRAS[k].lei && !!REGRAS[k].boa == b); return { data, magia: rnd(ESCOLAS), biomas: embaralhar(BIOMAS.slice(0, N_BIOMAS).map((_, i) => i)).slice(0, CONFIG.desafios.dia.andares), regras: [rnd(ids(true)), rnd(ids(false))] }; });
const ultimoAndar = () => P.modo ? CONFIG.desafios[P.modo].andares : CONFIG.andares, noFim = () => TORRE.n == ultimoAndar();
const relogio = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const chefeDoAndar = n => CHEFES[biomaDo(n)[n % 2 ? 'guardiao' : 'chefe']].nome;

// chamado logo depois de novaPartida, antes de o primeiro andar nascer
function prepararModo(modo) {
  P.modo = modo; if (modo == 'corrida') { P.mods.push({ ...CONFIG.desafios.corrida.heroi }); recalcular(); P.hp = P.max; } if (modo != 'dia') return; const d = planoDoDia(hoje()); P.dia = d.data; P.biomas = d.biomas; P.regras = d.regras;
  for (const id of d.regras) { const r = REGRAS[id]; if (r.mod) P.mods.push({ ...r.mod }); if (r.ouro) P.ouro += r.ouro; } recalcular(); P.hp = P.max;
}
function comecarDia() { comecar(null, 'dia'); const e = planoDoDia(P.dia).magia; aprender(e); if (temRegra('reliquia')) ganharReliquia(sortearReliquias(1, 1)[0]); salvarRun(); resume(); }
// continuar no meio do dia refaz o andar com os baralhos de eventos e objetivos que ele tinha, para sair igual
function guardarBaralhos(n) { const d = P.baralhos = P.baralhos || {}; d[n] = d[n] || JSON.stringify([P.baralho || null, P.objetivos || null]); [P.baralho, P.objetivos] = JSON.parse(d[n]); }
// corrida: só a antessala, com loja ou fogueira, e a arena do chefe
function gerarCorrida(n) {
  const nova = (x, y, tipo) => ({ k: chaveSala(x, y), x, y, tipo, viz: {}, secretas: {}, vista: false, visitada: false, limpa: !TIPOS_SALA[tipo].luta, sem: Math.random() * 1e6 | 0 });
  const a = nova(0, 0, 'inicio'), b = nova(0, -1, n % 2 ? 'guardiao' : 'chefe'); a.viz.n = b.k; b.viz.s = a.k; return new Map([[a.k, a], [b.k, b]]);
}
// níveis que o herói ganha antes de cada chefe, já que quase não há hordas para dar experiência
function nivelarCorrida(n) { const c = CONFIG.desafios.corrida, alvo = c.nivel + (n - 1) * c.porChefe; while (P.lv < alvo) { P.xp += P.need; subirNivel(); } }

// --- fim: pontos, recordes e fragmentos ---
const chefesVencidos = () => P.guardioes + P.chefes;
function pontosDia(venceu) { const c = CONFIG.desafios.dia.pontos; return Math.round(P.abates * c.abate + chefesVencidos() * c.chefe + (P.perfeitas || 0) * c.perfeita + (P.dificeis || 0) * c.dificil + (venceu ? c.vitoria + Math.max(0, c.limite - t) * c.segundo : 0)); }
function encerrarDesafio(venceu) {
  const m = P.modo, c = CONFIG.desafios[m], n = chefesVencidos(), r = { venceu, chefes: n, tempo: t }; DES.runs[m] = { quando: Date.now(), dados: null }; let frag = n * c.fragChefe + P.abates * .025 + (venceu ? c.fragVitoria : 0);
  if (m == 'corrida') { const q = DES.corrida; r.recorde = venceu ? !q.tempo || t < q.tempo : !q.vitorias && n > q.chefes; if (venceu) { q.vitorias++; q.tempo = q.tempo ? Math.min(q.tempo, t) : t; } q.chefes = Math.max(q.chefes, n); }
  else { const q = DES.dia; r.pontos = pontosDia(venceu); if (q.data != P.dia && P.dia > q.data) { q.data = P.dia; q.melhor = q.venceu = q.tempo = q.chefes = 0; } r.recorde = r.pontos > q.recorde; q.recorde = Math.max(q.recorde, r.pontos); if (q.data == P.dia) { r.doDia = r.pontos > q.melhor; if (r.doDia) { q.melhor = r.pontos; q.tempo = Math.round(t); q.chefes = n; } if (venceu && !q.venceu) { q.venceu = 1; q.dias++; r.primeira = 1; frag += c.fragPrimeira; } } }
  r.frag = Math.round(frag); META.frag += r.frag; META.partidas++; META.abates += P.abates; META.sinergias += P.sinergias; META.guardioes += P.guardioes; r.novas = Object.keys(CONQUISTAS).filter(k => !META.desbl.includes(k) && CONQUISTAS[k].ok(META)); META.desbl.push(...r.novas); salvarMeta(); salvarDes(); avisarRede(); return P.fechada = r;
}
