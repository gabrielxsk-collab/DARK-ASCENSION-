// ===== Progresso, partida em andamento e configurações (localStorage) =====
// As chaves são as mesmas desde a primeira versão: nunca renomear, ou o progresso some.
const CHAVE_META = 'dark-ascension-v1', CHAVE_CFG = 'grimorio-config', CHAVE_BAK = 'dark-ascension-backup', CHAVE_RUN = 'dark-ascension-partida', VERSAO_SAVE = 2;
const META0 = { v: VERSAO_SAVE, quando: 0, frag: 0, melhor: 0, partidas: 0, vitorias: 0, abates: 0, sinergias: 0, guardioes: 0, comp: {}, desbl: [], asc: 0 };
const META = {}, cfg = { musica: .4, efeitos: .7, dano: true, tremor: true, qualidade: 'auto', interface: 1, controles: 'auto' };
let RUN = { quando: 0, dados: null };         // foto do começo do andar atual, para continuar depois
let aoSalvar = () => {};                       // a sincronização entre aparelhos se liga aqui
function ler(chave) { try { const d = JSON.parse(localStorage.getItem(chave)); return d && typeof d == 'object' ? d : null; } catch (e) { return null; } }
function guardar(chave, d) { if (DEPURAR) return true; try { localStorage.setItem(chave, JSON.stringify(d)); return true; } catch (e) { return false; } }
// cada passo leva um save de uma versão para a seguinte; nunca apagar os antigos
const MIGRAR = { 1: d => ({ ...d, v: 2, quando: d.quando || 0 }) };
function lerMeta(d) {
  if (!d || typeof d != 'object') return null; let m = { ...d, v: d.v || 1 }; if (m.v > VERSAO_SAVE) return null; while (m.v < VERSAO_SAVE) m = MIGRAR[m.v](m);
  const s = { ...META0, comp: {}, desbl: [] }; for (const k in META0) if (typeof META0[k] == 'number' && Number.isFinite(m[k]) && m[k] >= 0) s[k] = m[k];
  for (const k in PERMANENTES) if (m.comp && m.comp[k] > 0) s.comp[k] = Math.min(PERMANENTES[k].max, Math.floor(m.comp[k])); if (Array.isArray(m.desbl)) s.desbl = m.desbl.filter(k => CONQUISTAS[k]); s.asc = Math.min(s.asc, CONFIG.ascensao.maxima); return s;
}
function validarRun(r) { const d = r && r.dados; return { quando: +(r && r.quando) || 0, dados: d && d.P && d.n >= 1 && MAGIAS[d.P.afin] && d.P.magia && d.P.ramos && Array.isArray(d.P.rel) && Array.isArray(d.P.mods) ? d : null }; }
Object.assign(META, lerMeta(ler(CHAVE_META)) || lerMeta(ler(CHAVE_BAK)) || { ...META0, comp: {}, desbl: [] }); Object.assign(cfg, ler(CHAVE_CFG)); RUN = validarRun(ler(CHAVE_RUN));
fatorUI = cfg.interface; ajustarUI();
if (!META.melhor) { const velho = ler('grimorio-recorde'); META.melhor = velho && velho.andar || 0; }
const gravar = () => guardar(CHAVE_CFG, cfg);
function salvarMeta() { const antes = ler(CHAVE_META); if (lerMeta(antes)) guardar(CHAVE_BAK, antes); META.quando = Date.now(); guardar(CHAVE_META, META); aoSalvar(); }
// --- partida em andamento: salva sozinha no começo de cada andar ---
function salvarRun() { if (!magiasAtivas().length) return; /* antes da primeira magia não há partida para guardar */ const { acao, morto, ...resto } = P; const foto = { quando: Date.now(), dados: JSON.parse(JSON.stringify({ n: TORRE.n, t, P: resto })) }; if (P.modo) { DES.runs[P.modo] = foto; salvarDes(); avisarRede(); return; } RUN = foto; guardar(CHAVE_RUN, RUN); aoSalvar(); avisarRede(); }
function apagarRun() { if (!RUN.dados) return; RUN = { quando: Date.now(), dados: null }; guardar(CHAVE_RUN, RUN); aoSalvar(); }
function carregarRun(r = RUN) {
  const d = JSON.parse(JSON.stringify(r.dados)); novaPartida(d.P.asc); const base = P; P = { ...base, ...d.P, acao: null, morto: null, pulo: 0, preso: 0, lento: 0, silencio: 0, rel: d.P.rel.filter(k => RELIQUIAS[k]) };
  for (const c of ['folego', 'cansado', 'corre']) delete P[c];   // campos de versões antigas, sem uso
  for (const c of ['magia', 'ramos', 'cd', 'conta']) P[c] = { ...base[c], ...d.P[c] }; if (P.fechada && !P.modo) { P.venceu = 1; P.pago = P.pago || { frag: Math.round((d.n * 4 + P.guardioes * 8 + P.chefes * 14 + P.abates * .025 + 40) * (1 + P.asc * CONFIG.ascensao.fragmentos)), abates: P.abates, sinergias: P.sinergias, guardioes: P.guardioes }; } P.fechada = null; /* partidas antigas que passaram do andar 10 */ const hp = P.hp; recalcular(); P.hp = Math.max(1, Math.min(P.max, hp || P.max)); t = d.t || 0; return d.n;
}
// --- exportar, importar e juntar o progresso de dois aparelhos ---
const vazio = m => !m.partidas && !m.frag && !Object.keys(m.comp).length;
function juntarMeta(a, b) { if (vazio(a) || vazio(b)) return { ...(vazio(a) ? b : a), melhor: Math.max(a.melhor, b.melhor) }; const s = { ...(b.quando > a.quando ? b : a) }; for (const k of ['quando', 'melhor', 'partidas', 'vitorias', 'abates', 'sinergias', 'guardioes', 'asc']) s[k] = Math.max(a[k], b[k]); s.desbl = [...new Set([...a.desbl, ...b.desbl])]; return s; }
const exportar = () => 'DA' + VERSAO_SAVE + '.' + btoa(unescape(encodeURIComponent(JSON.stringify({ meta: META, run: RUN, des: DES }))));
function importar(codigo) {
  const m = /^\s*DA(\d+)\.([\w+/=\s]+)$/.exec(codigo); if (!m) return 'Código inválido. Copie o texto inteiro, começando por DA.'; if (+m[1] > VERSAO_SAVE) return 'Este código é de uma versão mais nova do jogo.';
  let d; try { d = JSON.parse(decodeURIComponent(escape(atob(m[2].replace(/\s/g, ''))))); } catch (e) { return 'Código incompleto. Copie o texto inteiro.'; } const meta = lerMeta(d.meta); if (!meta) return 'Não encontrei progresso neste código.';
  Object.assign(META, meta); salvarMeta(); RUN = { ...validarRun(d.run), quando: Date.now() }; guardar(CHAVE_RUN, RUN); if (d.des) { const conta = DES.conta; DES = lerDes(d.des); if (!temConta()) DES.conta = conta; salvarDes(); } return '';
}
// fecha a partida: soma fragmentos, recordes e conquistas; devolve o resumo
function encerrarPartida(venceu) {
  if (P.modo) return P.fechada || encerrarDesafio(venceu);
  apagarRun(); if (P.fechada) return P.fechada; registrarTorre();
  // quem segue Além do Eclipse fecha a partida duas vezes: na segunda só entra o que veio depois da vitória
  const pago = P.pago || { frag: 0, abates: 0, sinergias: 0, guardioes: 0 }, alem = Math.max(0, TORRE.n - CONFIG.andares), primeira = venceu && !P.venceu; if (venceu) P.venceu = 1;
  const total = Math.round(((TORRE.n - alem) * 4 + alem * CONFIG.alem.frag + P.guardioes * 8 + P.chefes * 14 + P.abates * .025 + (P.venceu ? 40 : 0)) * (1 + P.asc * CONFIG.ascensao.fragmentos)), frag = Math.max(0, total - pago.frag);
  META.frag += frag; if (!P.pago) META.partidas++; META.abates += P.abates - pago.abates; META.sinergias += P.sinergias - pago.sinergias; META.guardioes += P.guardioes - pago.guardioes; P.pago = { frag: total, abates: P.abates, sinergias: P.sinergias, guardioes: P.guardioes };
  const recorde = TORRE.n > META.melhor; META.melhor = Math.max(META.melhor, TORRE.n);
  if (primeira) META.vitorias++;
  const subiu = primeira && P.asc >= META.asc && META.asc < CONFIG.ascensao.maxima; if (subiu) META.asc++;
  const novas = Object.keys(CONQUISTAS).filter(k => !META.desbl.includes(k) && CONQUISTAS[k].ok(META)); META.desbl.push(...novas);
  salvarMeta(); avisarRede(); return P.fechada = { frag, recorde, novas, subiu };
}
